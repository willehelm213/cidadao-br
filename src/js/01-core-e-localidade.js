const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const safeUrl = u => {
    const s = String(u || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
};
const toHttps = u => safeUrl(u).replace(/^http:\/\//i, 'https://');
const lk = (t, u) => {
    const url = safeUrl(u);
    return url ? `<a class="btn-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>` : '';
};
const fmtBRL = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtCompact = n => {
    n = Number(n || 0);
    if (n >= 1e9) return 'R$ ' + (n / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' bi';
    if (n >= 1e6) return 'R$ ' + (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi';
    return fmtBRL(n);
};
const initials = name => String(name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('') || '?';

// localStorage seguro
function lsGet(key, fallback = '') {
    try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
}
function lsSet(key, val) {
    try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
}
function lsGetJSON(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function lsSetJSON(key, val) {
    return lsSet(key, JSON.stringify(val));
}

// Estado global
let allDeps = [], allSens = [], munMap = {}, cmpMunMap = {};
let depLimit = 25, modalSeq = 0;
let cityDiag = {};
let natEcon = {};
let cobrancas = lsGetJSON('cid_cob', []);
if (!Array.isArray(cobrancas)) cobrancas = [];
let ufSeq = 0, diagSeq = 0, cmpUfSeq = 0, cmpSeq = 0;
let camStatus = 'carregando', camErro = '', camData = null;
const rascunhos = {};
const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
const apiHealth = {
    camara: { nome: 'Câmara dos Deputados', status: 'carregando', detalhe: 'Consultando...' },
    senado: { nome: 'Senado Federal', status: 'carregando', detalhe: 'Consultando...' },
    ibge:   { nome: 'IBGE (Localidades/Censo)', status: 'carregando', detalhe: 'Consultando...' },
    bcb:    { nome: 'Banco Central (SGS)', status: 'carregando', detalhe: 'Consultando...' },
    siops:  { nome: 'SIOPS (Min. da Saúde — 15%)', status: 'ok', detalhe: 'Consultado ao escolher cidade' },
    siope:  { nome: 'SIOPE (FNDE Educação — 25%)', status: 'ok', detalhe: 'Consultado ao escolher cidade' },
    transferegov: { nome: 'TransfereGov (Emendas Pix / Contas)', status: 'ok', detalhe: 'Consultado ao escolher cidade' }
};

let toastTimer = null;
function showToast(msg) {
    const el = $('appToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function getSignatureLine(includeDoc = true) {
    const n = (lsGet('cid_sig_nome', '') || '').trim();
    const c = (lsGet('cid_sig_contato', '') || '').trim();
    const doc = (lsGet('cid_sig_doc', '') || '').trim();
    const end = (lsGet('cid_sig_end', '') || '').trim();
    const full = lsGet('cid_sig_full', '0') === '1';
    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    const loc = mun && uf ? `${mun}/${uf}` : uf;
    if (!n && !c && !doc && !end) return includeDoc ? 'Requerente (Nome, CPF/RG, endereço e contato):' : 'Nome, cidade/UF e contato:';
    const base = [n, loc, c].filter(Boolean).join(' • ');
    if (includeDoc && full && (doc || end)) {
        const extras = [];
        if (doc) extras.push(`Doc. (CPF/RG): ${doc}`);
        if (end) extras.push(`Endereço: ${end}`);
        return `Requerente: ${[base, ...extras].filter(Boolean).join(' • ')}`;
    }
    return includeDoc ? `Requerente: ${base}` : base;
}

function syncParlSignature() {
    const ta = $('lTxt');
    if (!ta) return;
    const sig = getSignatureLine(false);
    if (!sig || sig.startsWith('Nome,')) return;
    const cur = ta.value || '';
    if (/Nome, cidade e UF:\s*$/.test(cur)) {
        ta.value = cur.replace(/Nome, cidade e UF:\s*$/, `Nome, cidade e UF:\n${sig}`);
        if (typeof montaLotes === 'function') montaLotes();
    } else if (cur.includes('Nome, cidade e UF:\n')) {
        const prev = lsGet('cid_sig_last_parl', '');
        if (prev && cur.endsWith('Nome, cidade e UF:\n' + prev)) {
            ta.value = cur.slice(0, cur.length - prev.length) + sig;
            if (typeof montaLotes === 'function') montaLotes();
        }
    }
    lsSet('cid_sig_last_parl', sig);
}

function saveSignature() {
    lsSet('cid_sig_nome', ($('sigNome')?.value || '').trim());
    lsSet('cid_sig_contato', ($('sigContato')?.value || '').trim());
    lsSet('cid_sig_doc', ($('sigDoc')?.value || '').trim());
    lsSet('cid_sig_end', ($('sigEnd')?.value || '').trim());
    lsSet('cid_sig_full', $('sigFullMode')?.checked ? '1' : '0');
    syncParlSignature();
    montaCobranca();
    montaDireito();
    montaEducacao();
    if (typeof montaAuditoriaCampo === 'function') montaAuditoriaCampo();
}

function updateOnboardHint() {
    const hint = $('onboardHint');
    if (!hint) return;
    const hasBoth = Boolean($('gUf')?.value && $('gMun')?.value);
    hint.style.display = hasBoth ? 'none' : 'block';
}

// Tema
if (lsGet('cid_theme') === 'dark') document.body.classList.add('dark');
function toggleTheme() {
    document.body.classList.toggle('dark');
    lsSet('cid_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

const MOD_TITLES = {
    home: 'Cidadão BR',
    politica: '🏛️ Política & Poder',
    direitos: '⚖️ Direitos',
    convivencia: '🤝 Convivência',
    educacao: '🎓 Educação',
    cuidados: '🏥 Cuidados',
    mural: '📢 Mural Público',
    calc: '🧮 Calculadoras',
    protocolos: '📋 Meus Protocolos',
    auditoria: '🔎 Inconsistências',
    economia: '📈 Economia'
};
let currentModule = 'home';
let suppressHistory = false;
let lastFocusEl = null;

// Delegação segura de eventos (substitui JSON.stringify inline em onclick — AGENTS.md)
const actionRegistry = new Map();
let actionSeq = 0;
function regAction(fn) {
    const id = 'a' + (++actionSeq);
    actionRegistry.set(id, fn);
    if (actionRegistry.size > 4000) {
        const oldest = actionRegistry.keys().next().value;
        actionRegistry.delete(oldest);
    }
    return id;
}
document.addEventListener('click', e => {
    const el = e.target.closest?.('[data-act]');
    if (!el) return;
    const fn = actionRegistry.get(el.getAttribute('data-act'));
    if (fn) {
        if (el.tagName === 'A') e.preventDefault();
        fn(el, e);
    }
});

function imprimirDocumento(titulo, texto) {
    const box = $('printDocBox');
    if (!box) { window.print(); return; }
    box.innerHTML = `<h1 style="font-size:18pt; margin:0 0 8px 0; border-bottom:2px solid #0f172a; padding-bottom:6px;">${esc(titulo)}</h1>` +
        `<div style="font-size:10pt; color:#475569; margin-bottom:18px;">Gerado em ${new Date().toLocaleDateString('pt-BR')} via Cidadão BR</div>` +
        `<div style="white-space:pre-wrap; font-family:serif;">${esc(texto || '')}</div>`;
    document.body.classList.add('printing-doc');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-doc'), 300);
}

function openModalUI() {
    const m = $('appModal');
    const wasOpen = m.classList.contains('open');
    if (!wasOpen) lastFocusEl = document.activeElement;
    m.classList.add('open');
    setTimeout(() => $('btnCloseModal')?.focus(), 30);
    if (!wasOpen && !suppressHistory) {
        try { history.pushState({ mod: currentModule, modal: true }, '', '#' + currentModule); } catch (_) {}
    }
}

function openModule(mod, fromPop = false) {
    currentModule = MOD_TITLES[mod] ? mod : 'home';
    document.querySelectorAll('.module-view').forEach(el => el.classList.remove('active'));
    const target = $('mod-' + currentModule);
    if (target) target.classList.add('active');

    $('headerTitle').textContent = MOD_TITLES[currentModule];
    $('btnBackMenu').classList.toggle('visible', currentModule !== 'home');

    const isPol = currentModule === 'politica';
    $('nav-portal').style.display = isPol ? 'none' : 'flex';
    $('nav-politica').style.display = isPol ? 'flex' : 'none';

    if (!isPol) {
        document.querySelectorAll('#nav-portal .nav-btn').forEach(b => b.classList.remove('active'));
        const activeNav = $('pnav-' + currentModule) || $('pnav-home');
        if (activeNav) activeNav.classList.add('active');
    }
    if (currentModule === 'direitos') montaDireito();
    if (currentModule === 'convivencia') montaConvivencia();
    if (currentModule === 'educacao') { renderEduLinks(); montaEducacao(); }
    if (currentModule === 'mural') renderMural();
    if (currentModule === 'calc') { calcClt(); calcLiq(); calcImp(); calcSva(); calcLuz(); calcParc(); }
    if (currentModule === 'protocolos') renderMinhasCob();
    if (currentModule === 'auditoria') { renderFieldChecklist(); montaAuditoriaCampo(); runContractVerifier(); renderCityAuditPanel(); if (typeof searchCguSancoes === 'function') searchCguSancoes(); }
    if (currentModule === 'economia') { renderEconNationalPanel(); loadLocalAndStateEconomy($('gUf').value, $('gMun').value); }

    if (!fromPop && !suppressHistory) {
        const targetHash = currentModule === 'home' ? '#home' : '#' + currentModule;
        if (location.hash !== targetHash) {
            try { history.pushState({ mod: currentModule, modal: false }, '', targetHash); } catch (_) {}
        }
    }
    window.scrollTo(0, 0);
}

function openProtocolos() {
    openModule('protocolos');
}

function switchTab(name, btn) {
    document.querySelectorAll('#mod-politica .tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('#nav-politica .nav-btn').forEach(el => el.classList.remove('active'));
    $('tab-' + name).classList.add('active');
    if (btn) btn.classList.add('active');
    window.scrollTo(0, 0);
}

function closeModal(fromPop = false) {
    const wasOpen = $('appModal').classList.contains('open');
    modalSeq++;
    $('appModal').classList.remove('open');
    if (wasOpen && lastFocusEl && typeof lastFocusEl.focus === 'function') {
        try { lastFocusEl.focus(); } catch (_) {}
        lastFocusEl = null;
    }
    if (wasOpen && !fromPop && history.state?.modal) {
        try { history.back(); } catch (_) {}
    }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('popstate', e => {
    suppressHistory = true;
    if ($('appModal').classList.contains('open')) {
        closeModal(true);
    }
    const hashMod = (location.hash || '#home').replace(/^#/, '');
    const nextMod = e.state?.mod || (MOD_TITLES[hashMod] ? hashMod : 'home');
    if (nextMod !== currentModule) openModule(nextMod, true);
    suppressHistory = false;
});

// Avatar com fallback automático para iniciais
function avatarHtml(url, nome) {
    const src = toHttps(url);
    const ini = esc(initials(nome));
    if (!src) return `<div class="avatar-wrap"><div class="avatar-fallback">${ini}</div></div>`;
    return `<div class="avatar-wrap"><img src="${esc(src)}" loading="lazy" alt="" data-ini="${ini}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'avatar-fallback',textContent:this.dataset.ini}))"></div>`;
}

// ==================== 1. STATUS GLOBAL DE APIS ====================
function setApiHealth(chave, status, detalhe) {
    apiHealth[chave].status = status;
    apiHealth[chave].detalhe = detalhe;
    atualizarBadgeApis();
}

function atualizarBadgeApis() {
    const st = $('apiStatus');
    const items = Object.values(apiHealth);
    const carregando = items.some(x => x.status === 'carregando');
    const oks = items.filter(x => x.status === 'ok').length;
    const caches = items.filter(x => x.status === 'cache').length;
    const erros = items.filter(x => x.status === 'erro').length;

    const totalApis = items.length;
    if (carregando && oks === 0 && erros === 0) {
        st.textContent = 'Carregando...';
        st.style.background = 'var(--accent-soft)';
        st.style.color = 'var(--accent-text)';
    } else if (erros === 0 && caches === 0 && !carregando) {
        st.textContent = `APIs Online (${totalApis}/${totalApis})`;
        st.style.background = '#dcfce7';
        st.style.color = '#166534';
    } else if (erros === items.length) {
        st.textContent = 'APIs Indisp.';
        st.style.background = '#fee2e2';
        st.style.color = '#991b1b';
    } else {
        st.textContent = erros ? `APIs: ${oks + caches}/${totalApis}` : `APIs: ${oks}/${totalApis} + cache`;
        st.style.background = '#fef3c7';
        st.style.color = '#92400e';
    }

    const camRuim = camStatus !== 'ok';
    $('camAviso').style.display = camRuim || camData ? 'block' : 'none';
    $('camAvisoTxt').textContent = camRuim
        ? `A Câmara não respondeu (${camErro}).`
        : camData ? `Mostrando a lista salva em ${new Date(camData).toLocaleDateString('pt-BR')} (${camErro}).` : '';
}

function openApiStatusModal() {
    modalSeq++;
    $('modalTitle').textContent = 'Status das APIs públicas';
    $('modalSub').textContent = 'Todas as consultas ocorrem direto do seu navegador, sem servidor intermediário.';
    const icon = s => s === 'ok' ? '🟢' : s === 'cache' ? '🟡' : s === 'carregando' ? '⏳' : '🔴';
    $('modalBody').innerHTML = Object.values(apiHealth).map(a =>
        `<div class="expense-row"><div><strong>${icon(a.status)} ${esc(a.nome)}</strong><br><span style="color:var(--muted)">${esc(a.detalhe)}</span></div></div>`
    ).join('') + `<button style="margin-top:10px;" onclick="recarregarApis(this)">Recarregar APIs com falha</button>`;
    openModalUI();
}

async function recarregarApis(btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Recarregando...'; }
    const tarefas = [];
    if (apiHealth.camara.status !== 'ok') tarefas.push(carregarCamara());
    if (apiHealth.senado.status !== 'ok') tarefas.push(carregarSenado());
    if (apiHealth.bcb.status !== 'ok') tarefas.push(loadEcon());
    if (apiHealth.ibge.status !== 'ok' && $('gUf').value) tarefas.push(onUfChange(true));
    await Promise.allSettled(tarefas);
    renderReps();
    openApiStatusModal();
}

// ==================== 2. INICIALIZAÇÃO ====================
async function init() {
    $('lMeuEmail').value = lsGet('cid_meu_email', '');
    if ($('sigNome')) $('sigNome').value = lsGet('cid_sig_nome', '');
    if ($('sigContato')) $('sigContato').value = lsGet('cid_sig_contato', '');
    if ($('sigDoc')) $('sigDoc').value = lsGet('cid_sig_doc', '');
    if ($('sigEnd')) $('sigEnd').value = lsGet('cid_sig_end', '');
    if ($('sigFullMode')) $('sigFullMode').checked = lsGet('cid_sig_full', '0') === '1';
    syncParlSignature();
    renderMinhasCob();
    montaCobranca();
    montaDireito();
    montaEducacao();
    if (typeof montaAuditoriaCampo === 'function') montaAuditoriaCampo();

    let siglas = UFS;
    try {
        const res = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const ufs = await res.json();
        siglas = ufs.map(u => u.sigla).sort();
        setApiHealth('ibge', 'ok', 'Conectado');
    } catch (e) {
        setApiHealth('ibge', 'cache', 'Usando lista reserva de UFs');
    }
    siglas.forEach(x => {
        $('gUf').add(new Option(x, x));
        $('cmpUf').add(new Option(x, x));
    });

    const qParams = new URLSearchParams(location.search || '');
    const qUf = (qParams.get('uf') || '').toUpperCase().trim();
    const qMun = (qParams.get('mun') || '').trim();
    const qTab = (qParams.get('tab') || '').toLowerCase().trim();
    const qMod = (qParams.get('mod') || (location.hash || '').replace(/^#/, '') || '').toLowerCase().trim();

    const savedUf = (qUf && siglas.includes(qUf)) ? qUf : lsGet('cid_uf', '');
    if (savedUf) {
        if (qUf === savedUf) lsSet('cid_uf', qUf);
        $('gUf').value = savedUf;
        await onUfChange(true, qMun);
    }

    if (qMod && MOD_TITLES[qMod] && qMod !== 'home') {
        openModule(qMod, true);
        if (qMod === 'politica' && ['rep', 'diag', 'cobrar', 'temas'].includes(qTab)) {
            const tabIdx = { rep: 0, diag: 1, cobrar: 2, temas: 3 }[qTab];
            switchTab(qTab, document.querySelectorAll('#nav-politica .nav-btn')[tabIdx]);
        }
    }

    await Promise.allSettled([carregarCamara(), carregarSenado(), loadEcon()]);
    renderReps();
}

const CAM_URL = 'https://dadosabertos.camara.leg.br/api/v2/deputados';
async function carregarCamara() {
    const urls = [CAM_URL, CAM_URL + '?ordem=ASC&ordenarPor=nome', CAM_URL];
    camStatus = 'carregando';
    setApiHealth('camara', 'carregando', 'Consultando deputados...');
    for (let i = 0; i < urls.length; i++) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
        try {
            const res = await fetch(urls[i], { headers: { Accept: 'application/json' }, signal: ctl.signal });
            if (!res.ok) throw new Error('erro ' + res.status);
            const dados = (await res.json()).dados || [];
            if (!dados.length) throw new Error('lista vazia');
            allDeps = dados.sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
            camStatus = 'ok'; camData = null; camErro = '';
            lsSetJSON('cid_deps', { t: Date.now(), d: allDeps });
            setApiHealth('camara', 'ok', `${allDeps.length} deputados carregados`);
            return;
        } catch (e) {
            camErro = e.name === 'AbortError' ? 'demorou demais' : e.name === 'TypeError' ? 'conexão bloqueada ou sem internet' : e.message;
        } finally { clearTimeout(t); }
        if (i < urls.length - 1) await new Promise(ok => setTimeout(ok, 1200 * (i + 1)));
    }
    const salvo = lsGetJSON('cid_deps', null);
    if (salvo?.d?.length) {
        allDeps = salvo.d; camData = salvo.t; camStatus = 'ok';
        setApiHealth('camara', 'cache', `Cópia salva de ${new Date(camData).toLocaleDateString('pt-BR')} (${camErro})`);
        return;
    }
    camStatus = 'erro';
    setApiHealth('camara', 'erro', `Indisponível (${camErro})`);
}

async function carregarSenado() {
    setApiHealth('senado', 'carregando', 'Consultando senadores...');
    try {
        const res = await fetch('https://legis.senado.leg.br/dadosabertos/senador/lista/atual.json');
        if (!res.ok) throw new Error('erro ' + res.status);
        const j = await res.json();
        allSens = (j?.ListaParlamentarEmExercicio?.Parlamentares?.Parlamentar || []).map(x => x.IdentificacaoParlamentar || {});
        if (!allSens.length) throw new Error('lista vazia');
        lsSetJSON('cid_sens', { t: Date.now(), d: allSens });
        setApiHealth('senado', 'ok', `${allSens.length} senadores carregados`);
    } catch (e) {
        const salvo = lsGetJSON('cid_sens', null);
        if (salvo?.d?.length) {
            allSens = salvo.d;
            setApiHealth('senado', 'cache', `Cópia salva de ${new Date(salvo.t).toLocaleDateString('pt-BR')}`);
        } else {
            setApiHealth('senado', 'erro', 'Indisponível no momento');
        }
    }
}

async function tentarCamara(btn) {
    btn.disabled = true; btn.textContent = 'Tentando...';
    await carregarCamara();
    btn.disabled = false; btn.textContent = 'Tentar de novo';
    renderReps();
}

// ==================== 3. LOCALIDADE (UF + MUNICÍPIO) ====================
$('gUf').onchange = () => {
    lsSet('cid_uf', $('gUf').value);
    lsSet('cid_mun', '');
    depLimit = 25;
    if ($('lEscopo').value === 'um') {
        $('lEscopo').value = 'uf';
        $('optUm').hidden = true;
        alvo = null;
    }
    onUfChange(false);
};
$('gMun').onchange = () => { lsSet('cid_mun', $('gMun').value); onMunChange(); };

async function onUfChange(restoring, deepLinkMun = '') {
    const uf = $('gUf').value, seq = ++ufSeq;
    $('gMun').length = 1;
    munMap = {};
    if (uf) {
        getTseUf(uf); // Pré-carrega base TSE para busca instantânea no Menu Inicial
        try {
            const res = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const list = await res.json();
            if (seq !== ufSeq) return;
            list.forEach(m => { munMap[m.nome] = m.id; $('gMun').add(new Option(m.nome, m.nome)); });
            setApiHealth('ibge', 'ok', `${list.length} municípios de ${uf}`);
            if (deepLinkMun) {
                const match = Object.keys(munMap).find(m => normMunKey(m) === normMunKey(deepLinkMun));
                if (match) {
                    $('gMun').value = match;
                    lsSet('cid_mun', match);
                }
            } else if (restoring) {
                const savedMun = lsGet('cid_mun', '');
                if (savedMun && munMap[savedMun]) $('gMun').value = savedMun;
            }
        } catch (e) {
            if (seq !== ufSeq) return;
            setApiHealth('ibge', 'erro', 'Falha ao buscar municípios');
        }
    }
    renderReps();
    onMunChange();
}

async function onMunChange() {
    updateOnboardHint();
    const uf = $('gUf').value, mun = $('gMun').value;
    renderLocalRepBox(uf, mun);
    await loadCityDiagnosis(uf, mun);
    await runCityInconsistencyAudit(uf, mun);
    if (typeof loadLocalAndStateEconomy === 'function') loadLocalAndStateEconomy(uf, mun);
    syncParlSignature();
    montaCobranca();
    montaDireito();
    montaConvivencia();
    renderEduLinks();
    montaEducacao();
    if (typeof montaAuditoriaCampo === 'function') montaAuditoriaCampo();
}
