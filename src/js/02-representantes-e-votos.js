// ==================== 4. ABA REPRESENTANTES ====================
const tseCache = {};
let orgaosUfCache = null;
let siconfiCache = null;
let siconfiRgfCache = null;
let partidosTseCache = null;
let cguEmendasCache = null;

function normMunKey(s) {
    return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/['’]/g, '')
        .toUpperCase()
        .replace(/\s+/g, ' ')
        .trim();
}

const GH_DATA_BASE = 'https://willehelm213.github.io/cidadao-br/data';

async function fetchLocalOrGhJson(relPath) {
    const urls = location.protocol === 'file:'
        ? [`${GH_DATA_BASE}/${relPath}`, `./data/${relPath}`]
        : [`./data/${relPath}`, `${GH_DATA_BASE}/${relPath}`];
    for (const u of urls) {
        try {
            const r = await fetch(u);
            if (r.ok) return await r.json();
        } catch (_) {}
    }
    return null;
}

async function getOrgaosUf() {
    if (orgaosUfCache) return orgaosUfCache;
    const j = await fetchLocalOrGhJson('orgaos-uf.json');
    if (j) orgaosUfCache = j;
    return orgaosUfCache || {};
}

async function getSiconfiEntes() {
    if (siconfiCache) return siconfiCache;
    const j = await fetchLocalOrGhJson('siconfi-entes.json');
    if (j) siconfiCache = j;
    return siconfiCache || {};
}

async function getSiconfiRgf() {
    if (siconfiRgfCache) return siconfiRgfCache;
    const j = await fetchLocalOrGhJson('siconfi-rgf.json');
    if (j) siconfiRgfCache = j;
    return siconfiRgfCache || {};
}

async function getPartidosTse() {
    if (partidosTseCache) return partidosTseCache;
    const j = await fetchLocalOrGhJson('partidos-tse.json');
    if (j) partidosTseCache = j;
    return partidosTseCache || {};
}

async function getCguEmendas() {
    if (cguEmendasCache) return cguEmendasCache;
    const j = await fetchLocalOrGhJson('cgu-emendas.json');
    if (j) cguEmendasCache = j;
    return cguEmendasCache || null;
}

function lookupCguEmendaAutor(data, nome) {
    if (!data || !data.autores || !nome) return null;
    const key = normMunKey(nome);
    if (data.autores[key]) return { key, stats: data.autores[key], anos: data.anos || [] };
    const tokens = key.split(/\s+/).filter(t => t.length >= 3);
    if (tokens.length < 2) return null;
    for (const [k, stats] of Object.entries(data.autores)) {
        if (tokens.every(t => k.includes(t))) return { key: k, stats, anos: data.anos || [] };
    }
    return null;
}

async function renderParlCguEmendas(nome, seq) {
    const box = document.querySelector('#modalBody .js-cgu-emenda-box');
    if (!box) return;
    const data = await getCguEmendas();
    if (seq !== modalSeq) return;
    const hit = lookupCguEmendaAutor(data, nome);
    if (!hit) {
        box.innerHTML = '';
        return;
    }
    const [qtd, emp, pago, funcs] = hit.stats;
    const anosStr = (hit.anos || []).join('/');
    box.innerHTML = `
        <div class="insight" style="margin-top:8px;">
            <strong>💸 Emendas Parlamentares (CGU ${esc(anosStr)}):</strong>
            <strong>${qtd}</strong> emenda(s) mapeada(s) • Empenhado: <strong>${fmtCompact(emp)}</strong> • Pago: <strong>${fmtCompact(pago)}</strong>${funcs ? `<br><span style="color:var(--muted)">Áreas principais: ${esc(funcs)}</span>` : ''}
            <div class="btn-wrap" style="margin-top:5px;">
                ${lk('Ver emendas no Portal da Transparência (CGU)', `https://portaldatransparencia.gov.br/emendas/consulta?ordenarPor=autor&direcao=asc`)}
            </div>
        </div>
    `;
}

function fmtCnpj(c) {
    const d = String(c || '').replace(/\D/g, '').padStart(14, '0');
    return d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : String(c || '');
}

async function getTseUf(uf) {
    if (!uf) return null;
    if (tseCache[uf]) return tseCache[uf];
    const j = await fetchLocalOrGhJson(`eleitos/${encodeURIComponent(uf)}.json`);
    if (j) {
        tseCache[uf] = j;
        return j;
    }
    return null;
}

let verSortMode = 'votos', depEstSortMode = 'nome';
let lastLocalList = { ver: [], dep: [], uf: '', mun: '', anoDep: 2026 };

function renderVerItems() {
    const box = $('verItemsBox');
    if (!box) return;
    const q = (($('searchVer')?.value) || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let arr = lastLocalList.ver.map((v, i) => ({ v, posVoto: i + 1 }));
    if (q) arr = arr.filter(({ v }) => norm(v[0] + ' ' + v[1] + ' ' + (v[2] || '')).includes(q));
    if (verSortMode === 'bens') arr.sort((a, b) => (Number(b.v[4]) || 0) - (Number(a.v[4]) || 0));
    else if (verSortMode === 'nome') arr.sort((a, b) => String(a.v[0]).localeCompare(String(b.v[0]), 'pt-BR'));

    const { mun, uf } = lastLocalList;
    box.innerHTML = arr.length ? arr.map(({ v, posVoto }) => `<div class="expense-row" style="cursor:pointer;" data-act="${regAction(() => openLocalEleito('Vereador(a)', v, `${mun}/${uf}`, uf, 2024))}">
        <div>
            <strong>${posVoto}º ${esc(v[0])}</strong>${v[7] ? ' <span class="badge" style="font-size:9px; padding:1px 5px;">Reeleito</span>' : ''}
            <br><span style="color:var(--muted); font-size:11px;">${v[5] ? Number(v[5]).toLocaleString('pt-BR') + ' votos • ' : ''}${v[4] ? 'Patrimônio: ' + fmtCompact(v[4]) : 'Sem bens decl.'}${v[2] ? ' • ' + esc(v[2]) : ''}</span>
        </div>
        <strong style="color:var(--accent); white-space:nowrap;">${esc(v[1])} ›</strong>
    </div>`).join('') : '<div class="subtitle">Nenhum vereador com esse filtro.</div>';
}

function setVerSort(mode, btn) {
    verSortMode = mode;
    btn?.parentElement?.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderVerItems();
}

function renderDepEstItems() {
    const box = $('depEstItemsBox');
    if (!box) return;
    const q = (($('searchDepEst')?.value) || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let arr = [...lastLocalList.dep];
    if (q) arr = arr.filter(dp => norm(dp[0] + ' ' + dp[1] + ' ' + (dp[2] || '')).includes(q));
    if (depEstSortMode === 'bens') arr.sort((a, b) => (Number(b[4]) || 0) - (Number(a[4]) || 0));
    else arr.sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'pt-BR'));

    const { uf, anoDep } = lastLocalList;
    box.innerHTML = arr.length ? arr.map(dp => `<div class="expense-row" style="cursor:pointer;" data-act="${regAction(() => openLocalEleito('Deputado(a) Estadual/Distrital', dp, uf, uf, anoDep))}">
        <div><strong>${esc(dp[0])}</strong>${dp[7] ? ' <span class="badge" style="font-size:9px; padding:1px 5px;">Reeleito</span>' : ''}<br><span style="color:var(--muted); font-size:11px;">${dp[4] ? 'Patrimônio: ' + fmtCompact(dp[4]) : 'Sem bens decl.'}${dp[2] ? ' • ' + esc(dp[2]) : ''}</span></div>
        <strong style="color:var(--accent); white-space:nowrap;">${esc(dp[1])} ›</strong>
    </div>`).join('') : '<div class="subtitle">Nenhum deputado estadual com esse filtro.</div>';
}

function setDepEstSort(mode, btn) {
    depEstSortMode = mode;
    btn?.parentElement?.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderDepEstItems();
}

async function renderLocalRepBox(uf, mun) {
    const box = $('localRepBox');
    if (!uf) { box.innerHTML = 'Selecione seu estado e cidade no topo.'; return; }
    const munId = munMap[mun] || '';
    box.innerHTML = 'Carregando eleitos do TSE (base local) e canais diretos...';

    const [tse, orgaosAll, siconfiAll, rgfAll] = await Promise.all([getTseUf(uf), getOrgaosUf(), getSiconfiEntes(), getSiconfiRgf()]);
    if ($('gUf').value !== uf || $('gMun').value !== mun) return;
    const org = orgaosAll[uf] || {};
    const cnpjMun = munId && siconfiAll[String(munId)] ? fmtCnpj(siconfiAll[String(munId)][0]) : '';
    const rgfUfRow = rgfAll[`UF:${uf}`];

    let html = '';
    if (tse) {
        const munData = mun ? tse.mun?.[normMunKey(mun)] : null;
        const depAtual = tse.depEst26?.length ? tse.depEst26 : (tse.depEst || []);
        const anoEle = tse.gov26 ? 2026 : 2022;
        lastLocalList = { ver: munData?.v || [], dep: depAtual, uf, mun, anoDep: anoEle };

        if (mun && munData) {
            const p = munData.p;
            const vp = munData.vp;
            html += `<div style="margin-bottom:8px;">
                <strong>🏙️ Prefeitura de ${esc(mun)}/${esc(uf)} (TSE 2024):</strong>
                ${cnpjMun ? `<br><span style="color:var(--muted); font-size:11px;">CNPJ oficial (Tesouro): <code>${esc(cnpjMun)}</code></span>` : ''}
                ${p ? `<div class="person-item" style="padding:7px 0;" data-act="${regAction(() => openLocalEleito('Prefeito(a)', p, `${mun}/${uf}`, uf, 2024))}">
                    <div class="avatar-wrap"><div class="avatar-fallback">${esc(initials(p[0]))}</div></div>
                    <div class="person-info">
                        <div class="person-name">${esc(p[0])}</div>
                        <div class="person-meta">Prefeito(a) • ${esc(p[1])}${p[5] ? ' • ' + Number(p[5]).toLocaleString('pt-BR') + ' votos' : ''}${p[4] ? ' • ' + fmtCompact(p[4]) : ''}</div>
                    </div>
                    <span style="color:var(--accent); font-size:12px; font-weight:700;">Raio-X ›</span>
                </div>` : ''}
                ${vp ? `<div style="font-size:12px; color:var(--muted); margin-top:2px;">Vice: <a href="#" class="inline-link" data-act="${regAction(() => openLocalEleito('Vice-Prefeito(a)', vp, `${mun}/${uf}`, uf, 2024))}">${esc(vp[0])} (${esc(vp[1])})</a></div>` : ''}
            </div>`;
            if (munData.v?.length) {
                html += `<details style="margin-bottom:8px;">
                    <summary>Vereadores eleitos de ${esc(mun)} (${munData.v.length}) — filtrar/ordenar</summary>
                    <div class="body">
                        <input type="text" id="searchVer" placeholder="Filtrar vereador por nome, partido ou profissão..." oninput="renderVerItems()">
                        <div class="pill-row">
                            <button class="pill-btn ${verSortMode === 'votos' ? 'active' : ''}" onclick="setVerSort('votos', this)">🗳️ Mais votados</button>
                            <button class="pill-btn ${verSortMode === 'bens' ? 'active' : ''}" onclick="setVerSort('bens', this)">💰 Maior patrimônio</button>
                            <button class="pill-btn ${verSortMode === 'nome' ? 'active' : ''}" onclick="setVerSort('nome', this)">🔤 A–Z</button>
                        </div>
                        <div id="verItemsBox"></div>
                    </div>
                </details>`;
            }
        } else if (mun) {
            html += `<div style="margin-bottom:8px;"><strong>${esc(mun)}/${esc(uf)}:</strong> dados municipais não encontrados na base TSE.</div>`;
        }

        const govAtual = tse.gov26 || tse.gov;
        const viceAtual = tse.gov26 ? tse.vice26 : tse.vice;
        const anoGov = tse.gov26 ? 'TSE 2026 — mandato 2027–2030' : 'TSE 2022';

        if (govAtual) {
            const stFolhaHtml = Array.isArray(rgfUfRow)
                ? `<br><span style="color:var(--muted); font-size:11px;">Folha Executivo Estadual (SICONFI ${esc(rgfUfRow[2])}): <strong>${Number(rgfUfRow[0]).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% da RCL</strong> (teto LRF 49%)</span>`
                : '';
            html += `<div style="margin-bottom:8px;">
                <strong>🏛️ Governo de ${esc(uf)} (${anoGov}):</strong>${stFolhaHtml}
                <div class="person-item" style="padding:7px 0;" data-act="${regAction(() => openLocalEleito('Governador(a)', govAtual, uf, uf, anoEle))}">
                    <div class="avatar-wrap"><div class="avatar-fallback">${esc(initials(govAtual[0]))}</div></div>
                    <div class="person-info">
                        <div class="person-name">${esc(govAtual[0])}</div>
                        <div class="person-meta">Governador(a) • ${esc(govAtual[1])}${govAtual[4] ? ' • Patrimônio: ' + fmtCompact(govAtual[4]) : ''}</div>
                    </div>
                    <span style="color:var(--accent); font-size:12px; font-weight:700;">Raio-X ›</span>
                </div>
                ${viceAtual ? `<div style="font-size:12px; color:var(--muted); margin-top:2px;">Vice: <a href="#" class="inline-link" data-act="${regAction(() => openLocalEleito('Vice-Governador(a)', viceAtual, uf, uf, anoEle))}">${esc(viceAtual[0])} (${esc(viceAtual[1])})</a></div>` : ''}
            </div>`;
        }
        if (depAtual?.length) {
            html += `<details style="margin-bottom:8px;">
                <summary>Deputados Estaduais/Distritais de ${esc(uf)} (${depAtual.length} — ${anoEle})</summary>
                <div class="body">
                    <input type="text" id="searchDepEst" placeholder="Filtrar dep. estadual por nome, partido ou profissão..." oninput="renderDepEstItems()">
                    <div class="pill-row">
                        <button class="pill-btn ${depEstSortMode === 'nome' ? 'active' : ''}" onclick="setDepEstSort('nome', this)">🔤 A–Z</button>
                        <button class="pill-btn ${depEstSortMode === 'bens' ? 'active' : ''}" onclick="setDepEstSort('bens', this)">💰 Maior patrimônio</button>
                    </div>
                    <div id="depEstItemsBox"></div>
                </div>
            </details>`;
        }
    } else {
        html += `<strong>${mun ? `${esc(mun)}/${esc(uf)}` : esc(uf)}:</strong> base local do TSE indisponível.<br>`;
    }

    const tceHost = hostOf(org.tce), mpHost = hostOf(org.mp), alHost = hostOf(org.al);
    const deepLinks = mun ? [
        munId ? lk(`💰 Verbas Federais (${mun})`, `https://portaldatransparencia.gov.br/localidades/${munId}`) : '',
        lk(`📑 Transparência ${mun}`, `https://www.google.com/search?q=${encodeURIComponent(`"portal da transparencia" "${mun}" "${uf}"`)}`),
        lk(`🏛️ Câmara de ${mun}`, `https://www.google.com/search?q=${encodeURIComponent(`camara municipal "${mun}" "${uf}" vereadores sessoes`)}`),
        tceHost ? lk(`⚖️ ${mun} no TCE-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${tceHost} "${mun}"`)}`) : '',
        mpHost ? lk(`🚨 Denunciar no MP-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${mpHost} ouvidoria denuncia`)}`) : '',
        alHost ? lk(`🏛️ Deputados na Assembleia-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${alHost} deputados`)}`) : ''
    ].filter(Boolean).join('') : [
        tceHost ? lk(`⚖️ Ouvidoria TCE-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${tceHost} ouvidoria`)}`) : '',
        mpHost ? lk(`🚨 Denunciar no MP-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${mpHost} ouvidoria denuncia`)}`) : '',
        alHost ? lk(`🏛️ Deputados Assembleia-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${alHost} deputados`)}`) : ''
    ].filter(Boolean).join('');

    html += `<div class="btn-wrap">${deepLinks}</div>`;
    box.innerHTML = html;
    renderVerItems();
    renderDepEstItems();
    renderHubQuickCity(uf, mun, tse, org, cnpjMun, munId);
    renderCamaraMunicipal(uf, mun, tse);
}

function renderCamaraMunicipal(uf, mun, tse) {
    const card = $('camMunCard');
    if (!card) return;
    const md = (uf && mun && tse) ? tse.mun?.[normMunKey(mun)] : null;
    if (!md || !md.v?.length) { card.style.display = 'none'; return; }
    card.style.display = 'block';

    const vers = md.v;
    const prefPt = md.p?.[1] || '';
    const porPt = {};
    vers.forEach(v => { porPt[v[1]] = (porPt[v[1]] || 0) + 1; });
    const pts = Object.entries(porPt).sort((a, b) => b[1] - a[1]);
    const maxC = pts[0]?.[1] || 1;
    const bensList = vers.filter(v => Number(v[4]) > 0).sort((a, b) => b[4] - a[4]);
    const mediaBens = bensList.length ? bensList.reduce((a, v) => a + v[4], 0) / bensList.length : 0;

    $('camMunBox').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Total de Vereadores</div><div class="metric-value">${vers.length}</div><div class="metric-note">${pts.length} partidos</div></div>
            <div class="metric-box"><div class="metric-label">Patrimônio Médio (TSE)</div><div class="metric-value">${mediaBens ? fmtCompact(mediaBens) : '--'}</div><div class="metric-note">${bensList.length} declararam bens</div></div>
        </div>
        <h3>Cadeiras por partido em ${esc(mun)}/${esc(uf)}</h3>
        ${pts.map(([pt, n]) => {
            const pct = Math.max(6, Math.round((n / maxC) * 100));
            const tag = pt === prefPt ? ' (partido do Prefeito)' : '';
            return `<div style="margin-bottom:6px;">
                <div style="display:flex; justify-content:space-between; font-size:12px;">
                    <span><strong>${esc(pt)}</strong><span style="color:var(--muted); font-size:11px;">${tag}</span></span>
                    <strong>${n} (${Math.round((n / vers.length) * 100)}%)</strong>
                </div>
                <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
            </div>`;
        }).join('')}
        ${bensList.length ? `<h3 style="margin-top:12px;">Top 5 maiores patrimônios na Câmara</h3>` + bensList.slice(0, 5).map(v => `
            <div class="expense-row" style="cursor:pointer;" data-act="${regAction(() => openLocalEleito('Vereador(a)', v, `${mun}/${uf}`, uf, 2024))}">
                <div><strong>${esc(v[0])}</strong> <span style="color:var(--muted)">(${esc(v[1])})</span></div>
                <strong style="color:var(--accent)">${fmtCompact(v[4])} ›</strong>
            </div>
        `).join('') : ''}
    `;
}

function hostOf(u) {
    try { return new URL(u).hostname; } catch (_) { return ''; }
}

function renderHubQuickCity(uf, mun, tse, org, cnpjMun, munId) {
    const card = $('hubQuickCityCard');
    if (!card || !uf) { if (card) card.style.display = 'none'; return; }
    card.style.display = 'block';
    $('hubQuickCityTitle').textContent = `⚡ Consulta Rápida — ${mun ? mun + '/' + uf : uf}`;
    const munData = mun && tse ? tse.mun?.[normMunKey(mun)] : null;
    const govAtual = tse ? (tse.gov26 || tse.gov) : null;
    let lines = [];
    if (munData?.p) lines.push(`<strong>Prefeito(a):</strong> ${esc(munData.p[0])} (${esc(munData.p[1])}) • <strong>${munData.v?.length || 0}</strong> vereadores`);
    if (govAtual) lines.push(`<strong>Governador(a):</strong> ${esc(govAtual[0])} (${esc(govAtual[1])})`);
    if (cnpjMun) lines.push(`<strong>CNPJ Prefeitura:</strong> <code>${esc(cnpjMun)}</code>`);

    const slug = ibgeSlug(mun);
    const tceHost = hostOf(org.tce);
    const mpHost = hostOf(org.mp);
    const cityLinks = mun ? [
        munId ? lk(`💰 Verbas Federais de ${mun}`, `https://portaldatransparencia.gov.br/localidades/${munId}`) : '',
        lk(`📊 Painel IBGE de ${mun}`, `https://cidades.ibge.gov.br/brasil/${uf.toLowerCase()}/${slug}/panorama`),
        lk(`📑 Contratos e Licitações (${mun})`, `https://www.google.com/search?q=${encodeURIComponent(`"portal da transparencia" contratos licitacoes "${mun}" "${uf}"`)}`),
        lk(`🏛️ Câmara Municipal (${mun})`, `https://www.google.com/search?q=${encodeURIComponent(`camara municipal "${mun}" "${uf}" vereadores sessoes`)}`),
        tceHost ? lk(`⚖️ ${mun} no TCE-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${tceHost} "${mun}"`)}`) : '',
        mpHost ? lk(`🚨 Denunciar no MP-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${mpHost} ouvidoria denuncia`)}`) : ''
    ].filter(Boolean).join('') : [
        tceHost ? lk(`⚖️ Ouvidoria TCE-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${tceHost} ouvidoria`)}`) : '',
        mpHost ? lk(`🚨 Denunciar no MP-${uf}`, `https://www.google.com/search?q=${encodeURIComponent(`site:${mpHost} ouvidoria denuncia`)}`) : ''
    ].filter(Boolean).join('');

    $('hubQuickCityBody').innerHTML = (lines.length ? lines.join('<br>') : 'Selecione sua cidade acima para abrir atalhos filtrados direto na sua cidade.') +
        `<div class="btn-wrap" style="margin-top:6px;">${cityLinks}</div>`;
}

function socialLabel(u) {
    const s = String(u || '').toLowerCase();
    if (s.includes('instagram.com')) return '📸 Instagram oficial';
    if (s.includes('facebook.com') || s.includes('fb.com')) return '📘 Facebook oficial';
    if (s.includes('youtube.com') || s.includes('youtu.be')) return '▶️ YouTube oficial';
    if (s.includes('twitter.com') || s.includes('x.com')) return '𝕏 X / Twitter';
    if (s.includes('tiktok.com')) return '🎵 TikTok oficial';
    return '🌐 Site / Rede oficial';
}

function openLocalEleito(cargo, rec, local, uf, anoEle) {
    if (!rec) return;
    modalSeq++;
    const [nome, partido, ocup, edu, bens, votos, nr, reeleito, sq, sgUe, redes] = rec;
    const ano = Number(anoEle) || (cargo.includes('Prefeito') || cargo.includes('Vereador') ? 2024 : 2026);
    const cdDiv = ano === 2024 ? '2045202024' : '2045202026';
    const tsePerfilUrl = (sq && sgUe)
        ? `https://divulgacandcontas.tse.jus.br/divulga/#/candidato/${ano}/${cdDiv}/${encodeURIComponent(sgUe)}/${encodeURIComponent(sq)}`
        : '';
    const redesHtml = (Array.isArray(redes) ? redes : []).map(u => lk(socialLabel(u), u)).join('');

    $('modalTitle').textContent = nome || 'Eleito(a)';
    $('modalSub').textContent = `${cargo} • ${partido || 'S/P'}${nr ? ' • Nº ' + nr : ''} • ${local}${reeleito ? ' • Reeleito(a)' : ''}`;
    $('modalBody').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Partido / Nº Urna</div><div class="metric-value">${esc(partido || 'S/P')}${nr ? ' · ' + esc(nr) : ''}</div><div class="metric-note">${reeleito ? 'Reeleito(a)' : 'Novo mandato / Eleito(a)'}</div></div>
            <div class="metric-box"><div class="metric-label">Patrimônio (TSE)</div><div class="metric-value">${bens ? fmtCompact(bens) : 'Não declarado'}</div><div class="metric-note">${bens ? fmtBRL(bens) : ''}</div></div>
            ${votos ? `<div class="metric-box"><div class="metric-label">Votos Recebidos</div><div class="metric-value">${Number(votos).toLocaleString('pt-BR')}</div><div class="metric-note">Eleição ${ano}</div></div>` : ''}
            <div class="metric-box"><div class="metric-label">Ocupação (TSE)</div><div class="metric-value" style="font-size:13px;">${esc(ocup || 'N/I')}</div></div>
            <div class="metric-box"><div class="metric-label">Escolaridade</div><div class="metric-value" style="font-size:13px;">${esc(edu || 'N/I')}</div></div>
        </div>
        <h3>Links diretos do perfil (sem precisar procurar)</h3>
        <div class="btn-wrap" style="margin-bottom:10px;">
            ${tsePerfilUrl ? lk('📄 Perfil exato no TSE (Bens, Doadores e Contas)', tsePerfilUrl) : ''}
            ${redesHtml}
        </div>
        <div class="btn-wrap">
            <button onclick="closeModal(); openModule('politica'); switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]);">📣 Cobrar via LAI / Ouvidoria</button>
            ${lk('🔍 Processos / Atuação (Google)', `https://www.google.com/search?q=${encodeURIComponent(`"${nome}" ${cargo} ${local}`)}`)}
        </div>
    `;
    openModalUI();
}

async function renderPartidos() {
    const n = {};
    allDeps.forEach(d => { const p = d.siglaPartido || 'S/P'; (n[p] ??= [0, 0])[0]++; });
    allSens.forEach(x => { const p = x.SiglaPartidoParlamentar || 'S/P'; (n[p] ??= [0, 0])[1]++; });
    const ptse = await getPartidosTse();
    const L = Object.entries(n).sort((a, b) => (b[1][0] + b[1][1]) - (a[1][0] + a[1][1]));
    $('partBox').innerHTML = L.length
        ? L.map(([p, [d, s]]) => {
            const info = ptse[p] || ptse[p.toUpperCase()];
            const extra = info ? `<br><span style="color:var(--muted); font-size:11px;">Nº ${esc(info[0])} • ${esc(info[1])}</span>` : '';
            return `<div class="expense-row"><div><strong>${esc(p)}</strong>${extra}</div><span style="white-space:nowrap">${d} dep. • ${s} sen.</span></div>`;
        }).join('')
        : 'Listas indisponíveis.';
}

function ibgeSlug(mun) {
    return String(mun || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/['’]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function renderMetas() {
    const uf = $('gUf').value, mun = $('gMun').value, v = cityDiag;
    const M = [
        ['Água tratada (rede geral)', '99% até 2033', 'Lei 14.026/2020', 'Água limpa reduz doenças e internações.', v.agua != null ? `${v.agua.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% com ligação à rede geral (IBGE Censo 2022)` : ''],
        ['Esgoto coletado e tratado', '90% até 2033', 'Lei 14.026/2020', 'Protege rios, saúde pública e valoriza os bairros.', v.esg != null ? `${v.esg}% de esgotamento “adequado” (IBGE ${v.esgAno}). Critério de referência.` : ''],
        ['Escola obrigatória (4 a 17 anos)', '100% na escola', 'Constituição, art. 208', 'Vaga em creche/escola pública é direito exigível (inclusive via MP/Defensoria).', v.esc != null ? `${v.esc}% de 6–14 anos (IBGE ${v.escAno})` : ''],
        ['Saúde (piso constitucional)', 'Município 15% · Estado 12%', 'LC 141/2012', 'Percentual mínimo dos impostos que precisa ir para o SUS.', v.saudePct != null ? `${v.saudePct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% aplicado (SIOPS ${v.saudeAno}) — ${v.saudePct >= 15 ? 'cumprindo' : 'ABAIXO DO PISO!'}` : ''],
        ['Educação (piso constitucional)', 'Município/Estado 25% · União 18%', 'Constituição, art. 212', 'Percentual mínimo dos impostos para manter escolas e ensino.', v.educPct != null ? `${v.educPct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% aplicado (SIOPE ${v.educAno}) — ${v.educPct >= 25 ? 'cumprindo' : 'ABAIXO DO PISO!'}` : ''],
        ['FUNDEB (salários da educação)', 'Mínimo de 70%', 'EC 108/2020 (Novo FUNDEB)', 'Garante que a maior parte do fundo vá para professores e profissionais da educação.', v.educFundeb != null ? `${v.educFundeb.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% aplicado (SIOPE ${v.educAno}) — ${v.educFundeb >= 70 ? 'cumprindo' : 'ABAIXO DO PISO!'}` : ''],
        ['Limite de gastos com folha (pessoal)', 'Máx. 54% da RCL (Prefeitura)', 'LRF — LC 101/2000, art. 20', 'Evita que a prefeitura torre todo o orçamento em salários e comissionados e zere investimentos.', v.rgfPct != null ? `${v.rgfPct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% da RCL na Prefeitura (SICONFI ${v.rgfPer}) — ${v.rgfPct <= 48.6 ? 'dentro da margem legal' : v.rgfPct <= 51.3 ? 'EM ALERTA (>48,6%)' : v.rgfPct <= 54 ? 'LIMITE PRUDENCIAL (>51,3%)!' : 'ESTOUROU O TETO (54%)!'}` : 'Consulte o RGF no SICONFI ou TCE'],
        ['Contas públicas equilibradas', 'Não gastar mais do que arrecada', 'LRF — LC 101/2000', 'Déficit repetido gera dívida, atraso de fornecedor e corte em serviços.', v.saldo != null ? `${v.saldo >= 0 ? 'Superávit' : 'Déficit'} de ${fmtCompact(Math.abs(v.saldo))} (${v.saldoAno})` : ''],
        ['Transparência em tempo real', 'Contratos, notas e salários online', 'LC 131/2009 e Lei 12.527/2011', 'Todo gasto público deve estar aberto na internet sem exigir cadastro ou justificativa.', 'Se faltar dado no portal, protocole LAI'],
        ['Prazo obrigatório de resposta', '20d (LAI) · 30d (Ouvidoria)', 'Leis 12.527/2011 e 13.460/2017', 'Órgão público não pode te ignorar — sem resposta cabe recurso (art. 15) e denúncia ao MP/TCE.', 'Acompanhe prazos na aba Contato'],
        ['Atendimento na Saúde (SUS / Planos)', 'Acesso universal · Prazos ANS', 'Lei 8.080/90 e RN 566/2022 ANS', 'SUS garante atendimento gratuito; planos têm teto de 7d úteis (básica), 14d (especialista) e imediato (urgência).', 'Reclame no 136 (SUS) ou ANS'],
        ['Inflação (IPCA 12 meses)', '3% (banda de 1,5% a 4,5%)', 'Conselho Monetário Nacional', 'Acima da banda, seu salário perde valor rápido no supermercado e no aluguel.', $('vIpca').textContent.includes('--') ? '' : $('vIpca').textContent]
    ];
    $('metasBox').innerHTML = M.map(([t, m, b, pq, hoje]) =>
        `<div class="list-item"><strong>${esc(t)}: ${esc(m)}</strong><br><span style="color:var(--muted); font-size:11px;">Base legal: ${esc(b)}</span><br>${esc(pq)}<br><span style="color:var(--accent)"><strong>Hoje:</strong> ${esc(hoje || 'selecione sua cidade no topo ou consulte os links abaixo')}</span></div>`
    ).join('');
    const slug = ibgeSlug(mun);
    const L = [
        ['IBGE Cidades', mun && uf ? `https://cidades.ibge.gov.br/brasil/${uf.toLowerCase()}/${slug}/panorama` : 'https://cidades.ibge.gov.br'],
        ['Saneamento (SINISA)', 'https://www.gov.br/cidades/pt-br/acesso-a-informacao/acoes-e-programas/saneamento/sinisa'],
        ['Gasto em saúde (SIOPS)', 'https://www.gov.br/saude/pt-br/acesso-a-informacao/siops'],
        ['Gasto em educação (SIOPE)', 'https://www.gov.br/fnde/pt-br/assuntos/sistemas/siope'],
        ['Contas (SICONFI)', 'https://siconfi.tesouro.gov.br']
    ];
    $('diagLinks').innerHTML = L.map(([t, u]) => lk(t, u)).join('');
}

function renderReps() {
    renderPartidos();
    renderMetas();
    const uf = $('gUf').value;
    $('repSub').textContent = uf ? `Mostrando representantes federais em exercício por ${uf} e canais locais.` : 'Escolha seu estado e cidade acima para filtrar.';

    const sBox = $('senListBox');
    if (!uf) { sBox.innerHTML = 'Selecione seu estado acima.'; }
    else {
        const sens = allSens.filter(s => s.UfParlamentar === uf);
        sBox.innerHTML = sens.length ? sens.map(s => `
            <div class="person-item" onclick="openSenador(${allSens.indexOf(s)})">
                ${avatarHtml(s.UrlFotoParlamentar, s.NomeParlamentar)}
                <div class="person-info">
                    <div class="person-name">${esc(s.NomeParlamentar)}</div>
                    <div class="person-meta">Senador(a) • ${esc(s.SiglaPartidoParlamentar || 'S/P')} - ${esc(uf)}</div>
                </div>
                <span style="color:var(--accent); font-size:12px; font-weight:700;">Raio-X ›</span>
            </div>
        `).join('') : '<div class="subtitle">Lista do Senado indisponível no momento.</div>';
    }

    renderDeps();
    populateVoteComparatorSelects();
    montaLotes();
}

function renderDeps() {
    const uf = $('gUf').value;
    const q = ($('searchDep').value || '').toLowerCase().trim();
    const dBox = $('depListBox');
    const more = $('moreDepsBtn');

    if (!uf) { dBox.innerHTML = 'Selecione seu estado acima.'; more.style.display = 'none'; return; }
    if (camStatus !== 'ok') {
        dBox.innerHTML = camStatus === 'erro' ? 'Lista da Câmara indisponível no momento. Tente recarregar o app.' : 'Carregando deputados...';
        more.style.display = 'none'; return;
    }
    const list = allDeps.filter(d =>
        d.siglaUf === uf &&
        (!q || (d.nome || '').toLowerCase().includes(q) || (d.siglaPartido || '').toLowerCase().includes(q))
    );
    more.style.display = list.length > depLimit ? 'block' : 'none';

    dBox.innerHTML = list.length ? list.slice(0, depLimit).map(d => `
        <div class="person-item" onclick="openDeputado(${Number(d.id)})">
            ${avatarHtml(d.urlFoto, d.nome)}
            <div class="person-info">
                <div class="person-name">${esc(d.nome)}</div>
                <div class="person-meta">Dep. Federal • ${esc(d.siglaPartido || 'S/P')} - ${esc(d.siglaUf)}</div>
            </div>
            <span style="color:var(--accent); font-size:12px; font-weight:700;">Raio-X ›</span>
        </div>
    `).join('') : '<div class="subtitle">Nenhum deputado encontrado com esse filtro.</div>';
}

function btnContato(nome, email) {
    if (!email) return;
    const b = document.createElement('button');
    b.textContent = 'Contato por e-mail';
    b.onclick = () => contatar(nome, email);
    $('modalBody').prepend(b);
}

function openSenador(i) {
    const x = allSens[i]; if (!x) return;
    const c = x.CodigoParlamentar;
    const emSeq = ++modalSeq;
    $('modalTitle').textContent = x.NomeParlamentar || 'Senador(a)';
    $('modalSub').textContent = `Senador(a) • ${x.SiglaPartidoParlamentar || 'S/P'}-${x.UfParlamentar || ''}` + (x.EmailParlamentar ? ` • ${x.EmailParlamentar}` : '');
    const perfUrl = c ? `https://www25.senado.leg.br/web/senadores/senador/-/perfil/${encodeURIComponent(c)}` : (x.UrlPaginaParlamentar || 'https://www25.senado.leg.br/web/senadores');
    $('modalBody').innerHTML = `
        <div class="js-cgu-emenda-box"></div>
        <div class="subtabs">
            <button class="subtab-btn active" id="stSenV" onclick="loadSenVotos('${esc(c || '')}')">Votos</button>
            <button class="subtab-btn" id="stSenC" onclick="loadSenComissoes('${esc(c || '')}')">Comissões</button>
        </div>
        <div id="senMBody">Carregando...</div>
        <h3>Links diretos do perfil (Senado)</h3>
        <div class="btn-wrap" style="margin-top:6px;">
            ${lk('📄 Perfil exato no Senado', perfUrl)}
            ${c ? lk('💰 Gastos e Gabinete (CEAPS)', `https://www6g.senado.leg.br/transparencia/sen/${encodeURIComponent(c)}/`) : ''}
            ${c ? lk('📜 Projetos (Matérias)', `${perfUrl}/materias`) : ''}
            ${c ? lk('🗳️ Histórico de Votações', `${perfUrl}/votacoes`) : ''}
        </div>
    `;
    btnContato(x.NomeParlamentar, x.EmailParlamentar);
    openModalUI();
    renderParlCguEmendas(x.NomeParlamentar, emSeq);
    if (c) loadSenVotos(String(c));
    else $('senMBody').innerHTML = '<div class="subtitle">Código parlamentar indisponível.</div>';
}

async function loadSenComissoes(cod) {
    const seq = ++modalSeq;
    ['stSenV', 'stSenC'].forEach(x => $(x)?.classList.toggle('active', x === 'stSenC'));
    $('senMBody').innerHTML = 'Consultando comissões em exercício no Senado...';
    if (!cod) { $('senMBody').innerHTML = '<div class="subtitle">Código indisponível.</div>'; return; }
    try {
        const r = await fetch(`https://legis.senado.leg.br/dadosabertos/senador/${encodeURIComponent(cod)}/comissoes.json`);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        if (seq !== modalSeq) return;
        const raw = j?.MembroComissaoParlamentar?.Parlamentar?.MembroComissoes?.Comissao || [];
        const arr = (Array.isArray(raw) ? raw : [raw]).filter(x => !x.DataFim);
        $('senMBody').innerHTML = arr.length
            ? arr.slice(0, 15).map(cm => `<div class="list-item"><strong>${esc(cm.IdentificacaoComissao?.SiglaComissao || '')}</strong> — ${esc(cm.IdentificacaoComissao?.NomeComissao || '')}<br><span style="color:var(--muted); font-size:11px;">${esc(cm.DescricaoParticipacao || 'Membro')}</span></div>`).join('')
            : '<div class="subtitle">Nenhuma comissão ativa listada.</div>';
    } catch (_) {
        if (seq !== modalSeq) return;
        $('senMBody').innerHTML = '<div class="subtitle">Não foi possível carregar as comissões do Senado agora.</div>';
    }
}

async function loadSenVotos(cod) {
    const seq = ++modalSeq;
    ['stSenV', 'stSenC'].forEach(x => $(x)?.classList.toggle('active', x === 'stSenV'));
    $('senMBody').innerHTML = 'Consultando últimas votações nominais do Plenário do Senado...';
    if (!cod) { $('senMBody').innerHTML = '<div class="subtitle">Código indisponível.</div>'; return; }
    try {
        const nominais = await getRecentSenadoVotes();
        if (seq !== modalSeq) return;
        if (!nominais.length) {
            $('senMBody').innerHTML = '<div class="subtitle">Nenhuma votação nominal recente retornada pelo Senado no momento.</div>';
            return;
        }
        const sCod = String(cod);
        let presencas = 0;
        nominais.forEach(v => { if (v.byDep.has(sCod)) presencas++; });
        $('senMBody').innerHTML = `
            <div class="insight"><strong>Participação recente no Senado:</strong> registrou voto nominal em <strong>${presencas} de ${nominais.length}</strong> pautas abertas recentes. Toque em qualquer votação para abrir a matéria completa.</div>
            ${nominais.map((v, idx) => {
                const voto = v.byDep.get(sCod) || '';
                const rawInfo = v.rawBySen.get(sCod);
                const ausLabel = (!voto && rawInfo?.raw) ? `⚪ ${esc(rawInfo.raw)}` : '';
                return `<div class="expense-row" style="cursor:pointer; align-items:center;" data-act="${regAction(() => openVotacaoSenado(idx))}">
                    <div style="flex:1; min-width:0;">
                        <strong>${esc(v.dt)}</strong>${v.materia ? ` • <strong>${esc(v.materia)}</strong>` : ''}<br>
                        <span style="color:var(--muted)">${esc(v.desc.slice(0, 120))}${v.desc.length > 120 ? '...' : ''}</span>
                    </div>
                    <div style="flex-shrink:0;">${voto ? renderVoteChip(voto) : (ausLabel ? `<span class="sem-chip">${ausLabel}</span>` : renderVoteChip(''))}</div>
                </div>`;
            }).join('')}
        `;
    } catch (_) {
        if (seq !== modalSeq) return;
        $('senMBody').innerHTML = '<div class="subtitle">Erro ao consultar votos nominais no Senado.</div>';
    }
}

function openDeputado(id) {
    const d = allDeps.find(x => x.id === id);
    if (!d) return;
    const emSeq = ++modalSeq;
    $('modalTitle').textContent = d.nome;
    $('modalSub').textContent = `Deputado(a) Federal • ${d.siglaPartido || 'S/P'}-${d.siglaUf}` + (d.email ? ` • ${d.email}` : '');
    $('modalBody').innerHTML = `
        <div class="js-cgu-emenda-box"></div>
        <div class="subtabs">
            <button class="subtab-btn active" id="stG" onclick="loadDepGastos(${id})">Gastos/Mês</button>
            <button class="subtab-btn" id="stV" onclick="loadDepVotos(${id})">Votos</button>
            <button class="subtab-btn" id="stP" onclick="loadDepProps(${id})">Projetos</button>
            <button class="subtab-btn" id="stO" onclick="loadDepOrgaos(${id})">Comissões</button>
        </div>
        <div id="depMBody">Carregando...</div>
        <h3>Links diretos do perfil (Câmara)</h3>
        <div class="btn-wrap" style="margin-top:6px;">
            ${lk('📄 Perfil oficial na Câmara', `https://www.camara.leg.br/deputados/${id}`)}
            ${lk('👥 Verba de Gabinete e Equipe', `https://www.camara.leg.br/deputados/${id}/verba-gabinete`)}
            ${lk('📘 Biografia', `https://www.camara.leg.br/deputados/${id}/biografia`)}
        </div>
    `;
    btnContato(d.nome, d.email);
    openModalUI();
    renderParlCguEmendas(d.nome, emSeq);
    loadDepGastos(id);
}

async function loadDepOrgaos(id) {
    const seq = ++modalSeq;
    ['stG', 'stV', 'stP', 'stO'].forEach(x => $(x)?.classList.toggle('active', x === 'stO'));
    $('depMBody').innerHTML = 'Consultando comissões e órgãos na Câmara...';
    try {
        const res = await fetch(`https://dadosabertos.camara.leg.br/api/v2/deputados/${id}/orgaos?itens=30&ordem=DESC&ordenarPor=dataInicio`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        if (seq !== modalSeq) return;
        const list = (j.dados || []).filter(o => !o.dataFim);
        $('depMBody').innerHTML = list.length ? list.map(o => `
            <div class="list-item">
                <strong>${esc(o.siglaOrgao || '')}</strong> — ${esc(o.nomeOrgao || '')}<br>
                <span style="color:var(--muted); font-size:11px;">${esc(o.titulo || 'Membro')} • desde ${esc((o.dataInicio || '').slice(0, 10))}</span>
            </div>
        `).join('') : '<div class="subtitle">Nenhuma comissão ativa encontrada.</div>';
    } catch (_) {
        if (seq !== modalSeq) return;
        $('depMBody').innerHTML = '<div class="subtitle">Erro ao consultar comissões.</div>';
    }
}

let votCasaMode = 'camara';
function setVotCasa(mode, btn) {
    votCasaMode = mode === 'senado' ? 'senado' : mode === 'fora' ? 'fora' : 'camara';
    document.querySelectorAll('#votCasaPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const isFora = votCasaMode === 'fora';
    if ($('votPlenarioPane')) $('votPlenarioPane').style.display = isFora ? 'none' : 'block';
    if ($('votForaPane')) $('votForaPane').style.display = isFora ? 'block' : 'none';
    if (isFora) {
        renderRadarCanetadas();
    } else {
        loadVotacoesAtivas($('btnLoadVot'));
    }
}

function loadVotacoesAtivas(btn) {
    return votCasaMode === 'senado' ? loadVotacoesSenado(btn) : loadVotacoesCamara(btn);
}

async function loadVotacoesSenado(btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Consultando Senado...'; }
    const box = $('votacoesBox');
    try {
        const list = await getRecentSenadoVotes();
        if (!list.length) { box.innerHTML = 'Nenhuma votação nominal recente encontrada no Senado.'; return; }
        box.innerHTML = list.map((v, idx) => {
            const resBadge = v.resultado === 'A' ? '<span class="sem-chip ok" style="font-size:10px; padding:2px 6px;">Aprovado</span>'
                : v.resultado === 'R' ? '<span class="sem-chip alert" style="font-size:10px; padding:2px 6px;">Rejeitado</span>' : '';
            return `<div class="list-item" style="cursor:pointer;" data-act="${regAction(() => openVotacaoSenado(idx))}">
                <strong>${esc(v.dt)}</strong> • SENADO${v.materia ? ` • <strong>${esc(v.materia)}</strong>` : ''} ${resBadge}<br>
                <span>${esc(v.desc.slice(0, 140))}${v.desc.length > 140 ? '...' : ''}</span><br>
                <span style="color:var(--accent); font-size:11px; font-weight:700;">Ver votos dos 3 senadores do meu estado ›</span>
            </div>`;
        }).join('');
    } catch (_) {
        box.innerHTML = 'Não foi possível consultar as votações do Senado agora.';
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Atualizar votações'; }
    }
}

function openVotacaoSenado(idx) {
    const v = senadoVotesCache?.[idx];
    if (!v) return;
    modalSeq++;
    const uf = $('gUf').value;
    $('modalTitle').textContent = `${v.materia || 'Votação no Senado'} (${v.dt})`;
    $('modalSub').textContent = v.desc;
    const matUrl = v.codMateria ? `https://www25.senado.leg.br/web/atividade/materias/-/materia/${encodeURIComponent(v.codMateria)}` : '';
    const tot = {};
    v.byDep.forEach(grp => { tot[grp] = (tot[grp] || 0) + 1; });
    const resumoBr = Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<strong>${esc(k)}:</strong> ${n}`).join(' • ');
    const resTxt = v.resultado === 'A' ? '🟢 Aprovado' : v.resultado === 'R' ? '🔴 Rejeitado' : 'Registrado';

    const allRows = [...v.rawBySen.values()];
    const doUf = uf ? allRows.filter(x => x.uf === uf) : allRows;

    $('modalBody').innerHTML = `
        ${matUrl ? `<div class="insight"><strong>📜 Matéria votada: ${esc(v.materia || 'Senado Federal')}</strong> (${resTxt})
            <div class="btn-wrap" style="margin-top:6px;">
                ${lk('Ler matéria oficial no Senado', matUrl)}
                ${lk('Entender no Google', `https://www.google.com/search?q=${encodeURIComponent(`${v.materia || v.desc.slice(0, 60)} senado federal o que e`)}`)}
            </div>
        </div>` : ''}
        <div class="insight"><strong>Placar Senado (${v.byDep.size} votos nominais):</strong><br>${resumoBr || 'Sem votos nominais'}</div>
        <h3>${uf ? `Como votaram os Senadores de ${esc(uf)} (${doUf.length})` : `Senadores listados (${doUf.length})`}</h3>
        ${doUf.length ? doUf.map(s => `
            <div class="expense-row">
                <div><strong>${esc(s.nome)}</strong><br><span style="color:var(--muted)">${esc(s.partido)}-${esc(s.uf)}</span></div>
                <div>${s.grp ? renderVoteChip(s.grp) : `<span class="sem-chip">⚪ ${esc(s.raw || 'Ausente')}</span>`}</div>
            </div>
        `).join('') : '<div class="subtitle">Nenhum senador deste estado listado nesta sessão.</div>'}
    `;
    openModalUI();
}

async function loadVotacoesCamara(btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Consultando Plenário...'; }
    const box = $('votacoesBox');
    try {
        const res = await fetch('https://dadosabertos.camara.leg.br/api/v2/votacoes?idOrgao=180&ordem=DESC&ordenarPor=dataHoraRegistro&itens=12');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const list = (await res.json()).dados || [];
        if (!list.length) { box.innerHTML = 'Nenhuma votação recente encontrada.'; return; }
        box.innerHTML = list.map(v => {
            const dt = (v.data || '').split('-').reverse().join('/');
            const desc = v.descricao || v.proposicaoObjeto || 'Votação em Plenário';
            return `<div class="list-item" style="cursor:pointer;" data-act="${regAction(() => openVotacaoVotos(v.id, desc.slice(0, 140), dt))}">
                <strong>${esc(dt)}</strong> • ${esc(v.siglaOrgao || 'PLEN')}<br>
                <span>${esc(desc.slice(0, 140))}${desc.length > 140 ? '...' : ''}</span><br>
                <span style="color:var(--accent); font-size:11px; font-weight:700;">Ver votos do meu estado ›</span>
            </div>`;
        }).join('');
    } catch (_) {
        box.innerHTML = 'Não foi possível consultar as votações da Câmara agora.';
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Atualizar votações'; }
    }
}

async function openVotacaoVotos(id, desc, dt) {
    const seq = ++modalSeq;
    const uf = $('gUf').value;
    $('modalTitle').textContent = `Votação (${dt})`;
    $('modalSub').textContent = desc;
    $('modalBody').innerHTML = 'Buscando projeto votado e votos nominais na Câmara...';
    openModalUI();
    try {
        const [detRes, votRes] = await Promise.allSettled([
            fetch(`https://dadosabertos.camara.leg.br/api/v2/votacoes/${encodeURIComponent(id)}`),
            fetch(`https://dadosabertos.camara.leg.br/api/v2/votacoes/${encodeURIComponent(id)}/votos`)
        ]);
        if (seq !== modalSeq) return;

        let propHtml = '';
        if (detRes.status === 'fulfilled' && detRes.value.ok) {
            const det = (await detRes.value.json()).dados || {};
            const props = [...(det.objetosPossiveis || []), ...(det.proposicoesAfetadas || [])];
            const seenP = new Set();
            const uniq = props.filter(p => p?.id && !seenP.has(p.id) && seenP.add(p.id));
            if (uniq.length) {
                propHtml = `<div class="insight"><strong>📜 O que estava sendo votado:</strong>` + uniq.slice(0, 3).map(p => {
                    const ficha = `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${encodeURIComponent(p.id)}`;
                    return `<div style="margin-top:6px;">
                        <strong>${esc(p.siglaTipo || '')} ${esc(p.numero || '')}/${esc(p.ano || '')}</strong><br>
                        <span style="color:var(--muted)">${esc(p.ementa || 'Sem ementa detalhada na API.')}</span>
                        <div class="btn-wrap" style="margin-top:4px;">
                            ${lk('Ler projeto completo na Câmara', ficha)}
                            ${lk('Entender no Google', `https://www.google.com/search?q=${encodeURIComponent(`${p.siglaTipo || ''} ${p.numero || ''}/${p.ano || ''} camara dos deputados o que e`)}`)}
                        </div>
                    </div>`;
                }).join('') + `</div>`;
            }
        }

        const votos = (votRes.status === 'fulfilled' && votRes.value.ok) ? ((await votRes.value.json()).dados || []) : [];
        if (!votos.length) {
            $('modalBody').innerHTML = propHtml + '<div class="insight warn">Esta foi uma <strong>votação simbólica</strong> (o presidente da Câmara aprovou sem registrar o voto nominal de cada deputado no painel).</div>';
            return;
        }
        const tot = {};
        votos.forEach(v => { const t = v.tipoVoto || 'Outro'; tot[t] = (tot[t] || 0) + 1; });
        const resumoBr = Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<strong>${esc(k)}:</strong> ${n}`).join(' • ');
        const doUf = uf ? votos.filter(v => v.deputado_?.siglaUf === uf) : votos;
        const badgeVoto = tv => {
            const s = (tv || '').toLowerCase();
            if (s.includes('sim')) return '<span class="sem-chip ok">🟢 Sim</span>';
            if (s.includes('não') || s.includes('nao')) return '<span class="sem-chip alert">🔴 Não</span>';
            return `<span class="sem-chip warn">🟡 ${esc(tv)}</span>`;
        };
        $('modalBody').innerHTML = propHtml + `
            <div class="insight"><strong>Placar Brasil (${votos.length} votos):</strong><br>${resumoBr}</div>
            <h3>${uf ? `Como votou ${uf} (${doUf.length} deputados)` : `Votos registrados (${doUf.length})`}</h3>
            ${doUf.length ? doUf.slice(0, 60).map(v => `
                <div class="expense-row">
                    <div><strong>${esc(v.deputado_?.nome || '')}</strong><br><span style="color:var(--muted)">${esc(v.deputado_?.siglaPartido || '')}-${esc(v.deputado_?.siglaUf || '')}</span></div>
                    <div>${badgeVoto(v.tipoVoto)}</div>
                </div>
            `).join('') : '<div class="subtitle">Nenhum deputado do seu estado registrou voto nominal nesta votação.</div>'}
        `;
    } catch (_) {
        if (seq !== modalSeq) return;
        $('modalBody').innerHTML = '<div class="subtitle">Erro ao carregar detalhes da votação.</div>';
    }
}

let nominalVotesCache = null;
let nominalVotesPromise = null;
let senadoVotesCache = null;
let senadoVotesPromise = null;
let cmpCasaMode = 'camara';
let voteCmpSeq = 0;

function normSenadoVote(voto, descVoto = '') {
    const s = String(voto || '').toUpperCase().trim();
    if (!s) return { grp: '', raw: '' };
    if (s === 'SIM') return { grp: 'Sim', raw: 'Sim' };
    if (s === 'NÃO' || s === 'NAO') return { grp: 'Não', raw: 'Não' };
    if (s.includes('OBSTRU') || s === 'P-OD') return { grp: 'Obstrução', raw: 'Obstrução' };
    if (s.includes('ABSTEN')) return { grp: 'Abstenção', raw: 'Abstenção' };
    if (s.includes('PRESIDENTE') || s.includes('ART. 51') || s.includes('ART 51')) return { grp: 'Art. 17', raw: 'Presidente' };
    if (s === 'P-NRV') return { grp: '', raw: 'Presente (não votou)' };
    return { grp: '', raw: descVoto || voto };
}

async function getRecentSenadoVotes(force = false) {
    if (!force && senadoVotesCache) return senadoVotesCache;
    if (!force && senadoVotesPromise) return senadoVotesPromise;
    senadoVotesPromise = (async () => {
        const fmtYmd = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
        const collected = [];
        for (const win of [[0, 60], [61, 150]]) {
            const end = new Date(Date.now() - win[0] * 864e5);
            const start = new Date(Date.now() - win[1] * 864e5);
            const r = await fetch(`https://legis.senado.leg.br/dadosabertos/plenario/lista/votacao/${fmtYmd(start)}/${fmtYmd(end)}.json`, {
                headers: { Accept: 'application/json' }
            });
            if (!r.ok) continue;
            const j = await r.json();
            const rawVots = j?.ListaVotacoes?.Votacoes?.Votacao || [];
            const arr = Array.isArray(rawVots) ? rawVots : (rawVots ? [rawVots] : []);
            collected.push(...arr);
            const openOnes = collected.filter(v => v && v.Secreta !== 'S' && v.Votos?.VotoParlamentar);
            if (openOnes.length >= 8) break;
        }
        const parsed = [];
        const seen = new Set();
        for (const v of collected.reverse()) {
            const key = String(v?.CodigoSessaoVotacao || v?.CodigoVotacaoSve || '');
            if (!key || seen.has(key) || v.Secreta === 'S') continue;
            const rawParls = v.Votos?.VotoParlamentar;
            const parls = Array.isArray(rawParls) ? rawParls : (rawParls ? [rawParls] : []);
            if (!parls.length) continue;
            seen.add(key);

            const byDep = new Map();
            const rawBySen = new Map();
            const byUf = {};
            for (const p of parls) {
                const cod = String(p.CodigoParlamentar || '').trim();
                const uf = String(p.SiglaUF || '').trim();
                const { grp, raw } = normSenadoVote(p.Voto, p.DescricaoVoto);
                if (!cod) continue;
                rawBySen.set(cod, { nome: p.NomeParlamentar || '', partido: p.SiglaPartido || 'S/P', uf, grp, raw });
                if (grp) byDep.set(cod, grp);
                if (uf && (grp === 'Sim' || grp === 'Não' || grp === 'Obstrução')) {
                    (byUf[uf] ??= {})[grp] = (byUf[uf][grp] || 0) + 1;
                }
            }
            if (!byDep.size) continue;
            const dt = String(v.DataSessao || '').split('-').reverse().join('/');
            const materia = v.DescricaoIdentificacaoMateria || (v.SiglaMateria ? `${v.SiglaMateria} ${v.NumeroMateria || ''}/${v.AnoMateria || ''}` : '');
            const desc = v.DescricaoVotacao || materia || 'Votação nominal no Senado';
            parsed.push({
                id: key,
                dt,
                materia,
                codMateria: v.CodigoMateria || '',
                resultado: v.Resultado || '',
                desc,
                totalVotos: byDep.size,
                byDep,
                rawBySen,
                byUf
            });
            if (parsed.length >= 12) break;
        }
        if (parsed.length) senadoVotesCache = parsed;
        return parsed;
    })();
    try {
        return await senadoVotesPromise;
    } finally {
        senadoVotesPromise = null;
    }
}

function setCmpCasa(mode, btn) {
    cmpCasaMode = mode === 'senado' ? 'senado' : 'camara';
    document.querySelectorAll('#cmpCasaPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    populateVoteComparatorSelects();
    $('voteCmpBox').innerHTML = `Escolha um(a) ${cmpCasaMode === 'senado' ? 'Senador(a)' : 'Deputado(a)'} acima e toque em "Comparar votos nominais ao vivo".`;
}

function normVoteGroup(tv) {
    const s = String(tv || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (!s) return '';
    if (s.includes('sim')) return 'Sim';
    if (s.includes('nao')) return 'Não';
    if (s.includes('obstru')) return 'Obstrução';
    if (s.includes('absten')) return 'Abstenção';
    if (s.includes('art. 17') || s.includes('presidente')) return 'Art. 17';
    return String(tv).trim();
}

function renderVoteChip(v) {
    if (!v) return '<span class="sem-chip">⚪ Ausente</span>';
    if (v === 'Sim') return '<span class="sem-chip ok">🟢 Sim</span>';
    if (v === 'Não') return '<span class="sem-chip alert">🔴 Não</span>';
    return `<span class="sem-chip warn">🟡 ${esc(v)}</span>`;
}

async function getRecentNominalVotes(force = false) {
    if (!force && nominalVotesCache) return nominalVotesCache;
    if (!force && nominalVotesPromise) return nominalVotesPromise;
    nominalVotesPromise = (async () => {
        const res = await fetch('https://dadosabertos.camara.leg.br/api/v2/votacoes?idOrgao=180&ordem=DESC&ordenarPor=dataHoraRegistro&itens=22');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const rawList = (await res.json()).dados || [];
        const checks = await Promise.allSettled(
            rawList.map(async v => {
                const vr = await fetch(`https://dadosabertos.camara.leg.br/api/v2/votacoes/${encodeURIComponent(v.id)}/votos`);
                if (!vr.ok) return null;
                const votos = (await vr.json()).dados || [];
                if (!votos.length) return null;
                const byDep = new Map();
                const byUf = {};
                for (const item of votos) {
                    const depId = Number(item.deputado_?.id);
                    const uf = item.deputado_?.siglaUf || '';
                    const grp = normVoteGroup(item.tipoVoto);
                    if (depId && grp) byDep.set(depId, grp);
                    if (uf && (grp === 'Sim' || grp === 'Não' || grp === 'Obstrução')) {
                        (byUf[uf] ??= {})[grp] = ((byUf[uf][grp] || 0) + 1);
                    }
                }
                const dt = (v.data || '').split('-').reverse().join('/');
                const desc = v.descricao || v.proposicaoObjeto || 'Votação nominal em Plenário';
                return { id: v.id, dt, desc, totalVotos: votos.length, byDep, byUf };
            })
        );
        const nominais = checks
            .filter(r => r.status === 'fulfilled' && r.value)
            .map(r => r.value)
            .slice(0, 12);
        if (nominais.length) nominalVotesCache = nominais;
        return nominais;
    })();
    try {
        return await nominalVotesPromise;
    } finally {
        nominalVotesPromise = null;
    }
}

async function loadDepVotos(id) {
    const seq = ++modalSeq;
    ['stG', 'stV', 'stP', 'stO'].forEach(x => $(x)?.classList.toggle('active', x === 'stV'));
    $('depMBody').innerHTML = 'Consultando como este(a) deputado(a) votou nas últimas votações nominais do Plenário...';
    try {
        const nominais = await getRecentNominalVotes();
        if (seq !== modalSeq) return;
        if (!nominais.length) {
            $('depMBody').innerHTML = '<div class="subtitle">Nenhuma votação nominal recente retornada pela Câmara no momento.</div>';
            return;
        }
        const depId = Number(id);
        let presencas = 0;
        nominais.forEach(v => { if (v.byDep.has(depId)) presencas++; });
        $('depMBody').innerHTML = `
            <div class="insight"><strong>Participação recente:</strong> registrou voto em <strong>${presencas} de ${nominais.length}</strong> votações nominais recentes do Plenário. Toque em uma pauta para ver o projeto completo.</div>
            ${nominais.map(v => {
                const voto = v.byDep.get(depId) || '';
                return `<div class="expense-row" style="cursor:pointer; align-items:center;" data-act="${regAction(() => openVotacaoVotos(v.id, v.desc.slice(0, 140), v.dt))}">
                    <div style="flex:1; min-width:0;">
                        <strong>${esc(v.dt)}</strong><br>
                        <span style="color:var(--muted)">${esc(v.desc.slice(0, 125))}${v.desc.length > 125 ? '...' : ''}</span>
                    </div>
                    <div style="flex-shrink:0;">${renderVoteChip(voto)}</div>
                </div>`;
            }).join('')}
        `;
    } catch (_) {
        if (seq !== modalSeq) return;
        $('depMBody').innerHTML = '<div class="subtitle">Erro ao consultar votos nominais na Câmara.</div>';
    }
}

function populateVoteComparatorSelects() {
    const selA = $('cmpDepA'), selB = $('cmpDepB'), escopo = $('cmpDepEscopo')?.value || 'uf';
    if (!selA || !selB) return;
    const prevA = selA.value, prevB = selB.value || '__uf__';
    const uf = $('gUf')?.value || '';
    const isSen = cmpCasaMode === 'senado';
    const cargoLbl = isSen ? 'Senador(a)' : 'Deputado(a)';
    const pool = isSen
        ? ((escopo === 'uf' && uf) ? allSens.filter(s => s.UfParlamentar === uf) : allSens)
            .map(s => ({ id: String(s.CodigoParlamentar || ''), nome: s.NomeParlamentar || '', partido: s.SiglaPartidoParlamentar || 'S/P', uf: s.UfParlamentar || '' }))
            .filter(s => s.id)
        : ((escopo === 'uf' && uf) ? allDeps.filter(d => d.siglaUf === uf) : allDeps)
            .map(d => ({ id: String(d.id), nome: d.nome || '', partido: d.siglaPartido || 'S/P', uf: d.siglaUf || '' }));

    selA.length = 0;
    selB.length = 0;
    if (!pool.length) {
        selA.add(new Option(escopo === 'uf' && !uf ? 'Selecione seu Estado (UF) no topo primeiro' : `Aguardando lista (${isSen ? 'Senado' : 'Câmara'})...`, ''));
        selB.add(new Option('🏛️ Maioria da Bancada do Estado (UF)', '__uf__'));
        return;
    }
    selA.add(new Option(`Escolha o(a) 1º ${cargoLbl} (${escopo === 'uf' && uf ? uf : 'Brasil'})`, ''));
    selB.add(new Option(`🏛️ Maioria da Bancada do Estado (${uf || 'UF do 1º'})`, '__uf__'));
    pool.forEach(p => {
        const lbl = `${p.nome} (${p.partido}-${p.uf})`;
        selA.add(new Option(lbl, p.id));
        selB.add(new Option(lbl, p.id));
    });
    if (prevA && [...selA.options].some(o => o.value === prevA)) selA.value = prevA;
    else if (pool[0]) selA.value = pool[0].id;

    if (prevB && [...selB.options].some(o => o.value === prevB)) selB.value = prevB;
    else selB.value = '__uf__';
}

function majorityVoteForUf(byUfObj) {
    if (!byUfObj) return '';
    const entries = Object.entries(byUfObj).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return '';
    if (entries.length > 1 && entries[0][1] === entries[1][1]) return 'Empate';
    return entries[0][0];
}

async function runVoteComparison(btn) {
    const isSen = cmpCasaMode === 'senado';
    const rawIdA = ($('cmpDepA')?.value || '').trim();
    const valB = $('cmpDepB')?.value || '__uf__';
    const box = $('voteCmpBox');
    if (!rawIdA) {
        box.innerHTML = `<div class="insight warn">Selecione pelo menos o(a) <strong>1º ${isSen ? 'Senador(a)' : 'Deputado(a)'}</strong> para comparar.</div>`;
        return;
    }
    const findParl = idStr => {
        if (isSen) {
            const s = allSens.find(x => String(x.CodigoParlamentar) === String(idStr));
            return s ? { key: String(s.CodigoParlamentar), nome: s.NomeParlamentar, siglaPartido: s.SiglaPartidoParlamentar, siglaUf: s.UfParlamentar } : null;
        }
        const d = allDeps.find(x => String(x.id) === String(idStr));
        return d ? { key: Number(d.id), nome: d.nome, siglaPartido: d.siglaPartido, siglaUf: d.siglaUf } : null;
    };
    const depA = findParl(rawIdA);
    if (!depA) return;
    const isBench = valB === '__uf__';
    const depB = !isBench ? findParl(valB) : null;
    if (!isBench && (!depB || String(depB.key) === String(depA.key))) {
        box.innerHTML = `<div class="insight warn">Escolha um(a) <strong>2º ${isSen ? 'Senador(a)' : 'Deputado(a)'} diferente</strong> ou compare com a <strong>Maioria da Bancada do Estado</strong>.</div>`;
        return;
    }

    const seq = ++voteCmpSeq;
    const casaNome = isSen ? 'Senado' : 'Câmara';
    if (btn) { btn.disabled = true; btn.textContent = 'Cruzando votos nominais...'; }
    box.innerHTML = `Buscando últimas votações nominais do Plenário (${casaNome})...`;
    try {
        const nominais = isSen ? await getRecentSenadoVotes() : await getRecentNominalVotes();
        if (seq !== voteCmpSeq) return;
        if (!nominais.length) {
            box.innerHTML = `<div class="subtitle">Nenhuma votação nominal recente disponível na API (${casaNome}) agora.</div>`;
            return;
        }
        const targetUf = $('gUf').value || depA.siglaUf;
        const labelA = `${depA.nome} (${depA.siglaPartido || 'S/P'}-${depA.siglaUf})`;
        const labelB = isBench ? `Maioria ${targetUf}` : `${depB.nome} (${depB.siglaPartido || 'S/P'}-${depB.siglaUf})`;

        let ambosVotaram = 0, iguais = 0, presA = 0, presB = 0;
        const rowsHtml = nominais.map((v, idx) => {
            const vA = v.byDep.get(depA.key) || '';
            const vB = isBench ? majorityVoteForUf(v.byUf[targetUf]) : (v.byDep.get(depB.key) || '');
            if (vA) presA++;
            if (vB && vB !== 'Empate') presB++;
            let rel = '⚪ Sem par';
            if (vA && vB && vB !== 'Empate' && vA !== 'Art. 17' && vB !== 'Art. 17') {
                ambosVotaram++;
                if (vA === vB) { iguais++; rel = '🟰 Igual'; }
                else rel = '⚡ Divergiu';
            }
            const openFn = isSen ? () => openVotacaoSenado(idx) : () => openVotacaoVotos(v.id, v.desc.slice(0, 140), v.dt);
            const pautaTit = v.materia ? `${v.dt} • ${v.materia}` : v.dt;
            return `<tr style="cursor:pointer;" data-act="${regAction(openFn)}">
                <td><strong>${esc(pautaTit)}</strong><br><span style="color:var(--muted); font-size:11px;">${esc(v.desc.slice(0, 78))}${v.desc.length > 78 ? '...' : ''}</span></td>
                <td>${renderVoteChip(vA)}</td>
                <td>${vB === 'Empate' ? '<span class="sem-chip warn">⚖️ Empate</span>' : renderVoteChip(vB)}<br><span style="font-size:10px; color:var(--muted);">${rel}</span></td>
            </tr>`;
        }).join('');

        const pct = ambosVotaram > 0 ? Math.round((iguais / ambosVotaram) * 100) : null;
        const cls = pct == null ? '' : (pct >= 70 ? 'ok' : pct >= 40 ? 'warn' : 'alert');
        const resumoWa = `⚖️ *COMPARATIVO DE VOTOS (${casaNome.toUpperCase()}) — CIDADÃO BR*\n• ${labelA}\n• vs. ${labelB}\n📊 Alinhamento: *${pct != null ? pct + '%' : 'S/D'}* (${iguais}/${ambosVotaram} votações iguais em ${nominais.length} sessões nominais recentes)\n• Presença nominal: ${depA.nome} (${presA}/${nominais.length})${!isBench ? ` | ${depB.nome} (${presB}/${nominais.length})` : ''}\n\nConfira ao vivo: ${buildCityShareUrl('politica', 'rep')}`;

        box.innerHTML = `
            <div class="insight ${cls}">
                <strong>${pct != null ? `${pct}% de alinhamento` : 'Sem interseção de votos nominais'}</strong> entre <strong>${esc(labelA)}</strong> e <strong>${esc(labelB)}</strong> (${esc(casaNome)}).<br>
                Votaram igual em <strong>${iguais} de ${ambosVotaram}</strong> pautas com registro simultâneo (presença nominal de ${esc(depA.nome)}: <strong>${presA}/${nominais.length}</strong>${!isBench ? ` • ${esc(depB.nome)}: <strong>${presB}/${nominais.length}</strong>` : ''}).
                <div class="btn-wrap">
                    <button class="wa" data-act="${regAction(() => waTexto(resumoWa))}">📲 Compartilhar no WhatsApp</button>
                </div>
            </div>
            <table class="cmp-table">
                <thead>
                    <tr><th>Pauta (toque p/ ler)</th><th>${esc(depA.nome.split(' ')[0])}</th><th>${esc(isBench ? `Bancada ${targetUf}` : depB.nome.split(' ')[0])}</th></tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        `;
    } catch (_) {
        if (seq !== voteCmpSeq) return;
        box.innerHTML = `<div class="subtitle">Não foi possível consultar os votos nominais (${esc(casaNome)}) agora.</div>`;
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Atualizar comparativo'; }
    }
}

// ==================== RADAR DE "CANETADAS" FORA DO PLENÁRIO (v24/v25) ====================
let radarCanetadasCache = null;
let radarCanetadasFilter = 'all';

async function getRadarCanetadas() {
    if (radarCanetadasCache) return radarCanetadasCache;
    const j = await fetchLocalOrGhJson('radar-canetadas.json');
    if (j) radarCanetadasCache = j;
    return radarCanetadasCache || null;
}

function filterRadarCanetadas(alertas, filter = 'all') {
    const arr = Array.isArray(alertas) ? alertas : [];
    if (filter === 'jud') return arr.filter(a => a.casa === 'jud');
    if (filter === 'exec') return arr.filter(a => a.casa === 'exec');
    if (filter === 'congresso') return arr.filter(a => a.casa !== 'jud' && a.casa !== 'exec');
    return arr;
}

function setRadarCanetadasFilter(filter, btn) {
    radarCanetadasFilter = filter || 'all';
    document.querySelectorAll('#radarAutoPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderRadarCanetadas();
}

async function renderRadarCanetadas() {
    const box = $('radarAutoList');
    const meta = $('radarAutoMeta');
    if (!box) return;
    const data = await getRadarCanetadas();
    if (!data || !Array.isArray(data.alertas) || !data.alertas.length) {
        box.innerHTML = '<div class="insight warn">Radar diário temporariamente indisponível offline. Use os links oficiais abaixo ou toque em "Carregar resoluções internas".</div>';
        return;
    }
    if (meta && data.updatedAt) {
        const dt = new Date(data.updatedAt);
        if (!Number.isNaN(dt.getTime())) {
            meta.textContent = `🤖 ${dt.toLocaleDateString('pt-BR')}`;
        }
    }
    const items = filterRadarCanetadas(data.alertas, radarCanetadasFilter);
    if (!items.length) {
        box.innerHTML = '<div class="subtitle">Nenhum alerta recente nesta categoria.</div>';
        return;
    }
    box.innerHTML = items.slice(0, 8).map(a => {
        const dtBr = String(a.data || '').split('-').reverse().join('/');
        const u = safeUrl(a.url);
        return `<div class="list-item">
            <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:3px;">
                <span class="sem-chip ${a.casa === 'jud' ? 'warn' : 'alert'}" style="font-size:10px; padding:2px 6px;">${esc(a.cat || '🏛️ Alerta')}</span>
                <span style="color:var(--muted); font-size:11px;">${esc(dtBr)} • ${esc(a.fonte || '')}</span>
            </div>
            <strong>${esc(a.titulo || '')}</strong>
            <div class="btn-wrap" style="margin-top:5px;">
                ${u ? lk('Ler matéria / fonte', u) : ''}
                <button class="outline" style="width:auto; margin:0; padding:4px 9px; font-size:11px;" data-act="${regAction(() => cobrarSenadoresAtoMesa(a.titulo, dtBr))}">📣 Cobrar Senadores</button>
            </div>
        </div>`;
    }).join('');
}

function getStateSenatorsEmails(sensList, uf) {
    const u = String(uf || '').toUpperCase().trim();
    if (!u || !Array.isArray(sensList)) return { uf: u, senators: [], emails: [] };
    const senators = sensList.filter(s => String(s?.UfParlamentar || '').toUpperCase().trim() === u);
    const emails = senators
        .map(s => cleanEmailAddr(s?.EmailParlamentar || ''))
        .filter((e, i, arr) => e && arr.indexOf(e) === i);
    return { uf: u, senators, emails };
}

function cobrarSenadoresAtoMesa(customTema = '', customData = '') {
    const uf = $('gUf')?.value || '';
    const mun = $('gMun')?.value || '';
    if (!uf) {
        modalSeq++;
        $('modalTitle').textContent = 'Escolha seu Estado primeiro';
        $('modalSub').textContent = 'Selecione sua UF no seletor do topo para identificar automaticamente seus 3 Senadores.';
        $('modalBody').innerHTML = '<div class="insight warn">Sem a UF selecionada, o app não sabe quais são os <strong>3 Senadores</strong> que representam o seu estado. Selecione seu estado lá em cima e toque novamente.</div>';
        openModalUI();
        return;
    }
    const { senators, emails } = getStateSenatorsEmails(allSens, uf);
    const local = mun ? `${mun}/${uf}` : uf;
    const temaFoco = String(customTema || '').trim();
    const assunto = temaFoco
        ? `Cobrança de eleitor(a) de ${uf}: ${temaFoco.slice(0, 85)}`
        : `Pedido de posicionamento e revogação do Ato da Mesa (Auxílio-Moradia e Cota Parlamentar) — ${uf}`;
    const corpo = temaFoco
        ? `Excelentíssimos(as) Senadores(as) representantes de ${uf},

Como eleitor(a) de ${local}, solicito posicionamento público formal deste mandato sobre o tema recente monitorado no Radar Cidadão (${customData || 'recente'}):
"${temaFoco}"

Peço que Vossa Excelência informe objetivamente:
1. Qual é a sua posição oficial sobre esse assunto e sobre o uso de recursos públicos / verbas fora do teto constitucional;
2. Se apoiará requerimento ou projeto para submeter decisões de benefícios e verbas parlamentares à votação nominal aberta em Plenário, com transparência total ao contribuinte.

Aguardo resposta oficial deste mandato.

${getSignatureLine(false)}`
        : `Excelentíssimos(as) Senadores(as) representantes de ${uf},

Como eleitor(a) de ${local}, venho solicitar posicionamento público formal sobre o Ato Administrativo da Mesa Diretora do Senado (publicado em dezembro de 2026, com vigência prevista para 1º de fevereiro de 2027), que autorizou sem votação nominal em Plenário:
1. O reajuste de aproximadamente 90% no Auxílio-Moradia (de R$ 5.500 para R$ 10.400/mês);
2. O reajuste de 7,35% na Cota Parlamentar (CEAPS) e ampliação de despesas custeadas com recursos públicos (como serviços de IA e nuvem).

Peço que Vossa Excelência informe objetivamente:
• Se concorda ou discorda desse reajuste decidido por ato administrativo durante o recesso;
• Se irá assinar ou apoiar requerimento para suspender/revogar o ato e submeter qualquer reajuste de verbas parlamentares à votação nominal aberta em Plenário;
• Se pretende abrir mão do valor adicional caso a medida entre em vigor.

Aguardo resposta oficial deste mandato.

${getSignatureLine(false)}`;

    const mailtoUrl = typeof buildDirectMailtoUrl === 'function' ? buildDirectMailtoUrl(emails, assunto, corpo) : '';
    const gmailUrl = typeof buildDirectGmailUrl === 'function' ? buildDirectGmailUrl(emails, assunto, corpo) : '';
    const senHtml = senators.length
        ? senators.map(s => `<div class="expense-row"><div><strong>${esc(s.NomeParlamentar)}</strong> <span style="color:var(--muted)">(${esc(s.SiglaPartidoParlamentar || 'S/P')}-${esc(uf)})</span></div><span style="font-size:11px; color:var(--muted);">${esc(s.EmailParlamentar || 'Sem e-mail na API')}</span></div>`).join('')
        : '<div class="insight warn">A lista de senadores ainda está carregando ou indisponível. Tente recarregar a página.</div>';

    modalSeq++;
    $('modalTitle').textContent = `📣 Cobrar os 3 Senadores de ${uf}`;
    $('modalSub').textContent = 'Pressão direta e nominal contra reajustes decididos fora do Plenário.';
    $('modalBody').innerHTML = `
        <div class="insight">
            <strong>Destinatários (${senators.length} Senadores de ${esc(uf)}):</strong>
            <div style="margin-top:6px;">${senHtml}</div>
        </div>
        <textarea class="js-ato-mesa-txt" rows="10" aria-label="Mensagem aos senadores">${esc(corpo)}</textarea>
        <div class="btn-wrap" style="margin-top:8px;">
            ${mailtoUrl ? `<a class="btn-link" href="${esc(mailtoUrl)}" data-act="${regAction(() => { if (typeof registrarEnvioDireto === 'function') registrarEnvioDireto(`Senadores ${uf} • Ato da Mesa`, document.querySelector('#modalBody .js-ato-mesa-txt')?.value || corpo, 'ouv'); })}">📧 Enviar E-mail aos 3 Senadores</a>` : ''}
            ${gmailUrl ? `<a class="btn-link" href="${esc(gmailUrl)}" target="_blank" rel="noopener noreferrer" data-act="${regAction(() => { if (typeof registrarEnvioDireto === 'function') registrarEnvioDireto(`Senadores ${uf} • Ato da Mesa`, document.querySelector('#modalBody .js-ato-mesa-txt')?.value || corpo, 'ouv'); })}">🌐 Abrir no Gmail Web ↗</a>` : ''}
            <button class="outline" data-act="${regAction(async () => { const txt = document.querySelector('#modalBody .js-ato-mesa-txt')?.value || corpo; await copiar(txt); if (typeof registrarEnvioDireto === 'function') registrarEnvioDireto(`Senadores ${uf} • Ato da Mesa`, txt, 'ouv'); })}">📋 Copiar e salvar protocolo</button>
            <button class="wa" data-act="${regAction(() => waTexto(`🚨 *VOCÊ SABIA?* O Senado autorizou por *Ato da Mesa* (sem votação nominal em Plenário) aumento de 90% no Auxílio-Moradia (R$ 5,5 mil → R$ 10,4 mil/mês) e +7,35% no Cotão a partir de fev/2027.\n\nCobre os 3 Senadores de ${uf} em 1 toque pelo Cidadão BR:\n${buildCityShareUrl('politica', 'rep')}`))}">📲 Mobilizar WhatsApp</button>
        </div>
    `;
    openModalUI();
}

async function loadAtosForaPlenario(btn) {
    const box = $('atosMesaBox');
    if (!box) return;
    if (btn) { btn.disabled = true; btn.textContent = 'Consultando Câmara e Senado...'; }
    box.innerHTML = 'Buscando Resoluções Internas recentes na Câmara (PRC) e no Senado (PRS)...';
    const curYear = new Date().getFullYear();
    const prevYear = curYear - 1;

    const fetchCamPrc = async ano => {
        const r = await fetch(`https://dadosabertos.camara.leg.br/api/v2/proposicoes?siglaTipo=PRC&ano=${ano}&ordem=DESC&ordenarPor=id&itens=6`);
        if (!r.ok) return [];
        return ((await r.json()).dados || []).map(p => ({
            casa: 'CÂMARA',
            sigla: `PRC ${p.numero}/${p.ano}`,
            dt: String(p.ano || ano),
            ementa: p.ementa || 'Projeto de Resolução da Câmara (regra interna / mesa / estrutura).',
            url: `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${encodeURIComponent(p.id)}`
        }));
    };
    const fetchSenPrs = async ano => {
        const r = await fetch(`https://legis.senado.leg.br/dadosabertos/materia/pesquisa/lista?sigla=PRS&ano=${ano}`, { headers: { Accept: 'application/json' } });
        if (!r.ok) return [];
        const j = await r.json();
        const raw = j?.PesquisaBasicaMateria?.Materias?.Materia || [];
        const arr = Array.isArray(raw) ? raw : (raw ? [raw] : []);
        return arr.slice(-6).reverse().map(m => ({
            casa: 'SENADO',
            sigla: m.DescricaoIdentificacao || `PRS/${ano}`,
            dt: String(m.Data || '').split('-').reverse().join('/'),
            ementa: m.Ementa || 'Projeto de Resolução do Senado (regimento / norma interna).',
            url: m.Codigo ? `https://www25.senado.leg.br/web/atividade/materias/-/materia/${encodeURIComponent(m.Codigo)}` : 'https://www12.senado.leg.br/transparencia'
        }));
    };

    try {
        let [camRes, senRes] = await Promise.allSettled([fetchCamPrc(curYear), fetchSenPrs(curYear)]);
        let camList = camRes.status === 'fulfilled' ? camRes.value : [];
        let senList = senRes.status === 'fulfilled' ? senRes.value : [];
        if (camList.length < 3) {
            try { camList = [...camList, ...(await fetchCamPrc(prevYear))].slice(0, 6); } catch (_) {}
        }
        if (senList.length < 3) {
            try { senList = [...senList, ...(await fetchSenPrs(prevYear))].slice(0, 6); } catch (_) {}
        }
        const all = [...senList.slice(0, 5), ...camList.slice(0, 5)];
        if (!all.length) {
            box.innerHTML = '<div class="subtitle">Nenhuma resolução interna retornada agora. Use os links oficiais acima (Transparência Senado, Legislação Câmara e DOU).</div>';
            return;
        }
        box.innerHTML = `
            <div class="subtitle" style="margin-bottom:6px;">Resoluções internas recentes que alteram regimento, estrutura, benefícios ou despesas das Casas:</div>
            ${all.map(item => `
                <div class="list-item">
                    <strong>${esc(item.casa)} • ${esc(item.sigla)}</strong>${item.dt ? ` <span style="color:var(--muted); font-size:11px;">(${esc(item.dt)})</span>` : ''}<br>
                    <span>${esc(item.ementa.slice(0, 175))}${item.ementa.length > 175 ? '...' : ''}</span><br>
                    <a class="inline-link" href="${esc(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">Ler íntegra oficial ↗</a>
                </div>
            `).join('')}
        `;
    } catch (_) {
        box.innerHTML = '<div class="subtitle">Erro ao consultar resoluções internas agora.</div>';
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Atualizar resoluções internas'; }
    }
}

const MESES_PT = ['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

async function loadDepGastos(id, anoSel, mesSel) {
    const seq = ++modalSeq;
    ['stG', 'stV', 'stP', 'stO'].forEach(x => $(x)?.classList.toggle('active', x === 'stG'));
    const curYear = new Date().getFullYear();
    const ano = Number(anoSel) || curYear;
    const mes = Number(mesSel) || 0;

    const filterHtml = `
        <div class="btn-row" style="margin-bottom:8px;">
            <select id="depAnoSel" style="margin:0; flex:0.45;" onchange="loadDepGastos(${id}, this.value, $('depMesSel').value)">
                ${[curYear, curYear - 1, curYear - 2].map(y => `<option value="${y}" ${y === ano ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
            <select id="depMesSel" style="margin:0; flex:1;" onchange="loadDepGastos(${id}, $('depAnoSel').value, this.value)">
                <option value="0" ${mes === 0 ? 'selected' : ''}>Todos os meses (resumo mensal)</option>
                ${MESES_PT.slice(1).map((m, idx) => `<option value="${idx + 1}" ${mes === idx + 1 ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
        </div>
        <div id="depGastosContent">Consultando cota parlamentar (${mes ? MESES_PT[mes] + '/' : ''}${ano})...</div>
    `;
    $('depMBody').innerHTML = filterHtml;

    try {
        let list = [];
        const baseQ = `https://dadosabertos.camara.leg.br/api/v2/deputados/${id}/despesas?ano=${ano}${mes ? `&mes=${mes}` : ''}&itens=100&ordem=DESC&ordenarPor=mes`;
        // Busca até 3 páginas (300 lançamentos) quando for visão anual para somar todos os meses com precisão
        const maxPages = mes ? 2 : 4;
        for (let pg = 1; pg <= maxPages; pg++) {
            const res = await fetch(`${baseQ}&pagina=${pg}`);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const j = await res.json();
            if (seq !== modalSeq) return;
            const d = j.dados || [];
            list.push(...d);
            if (d.length < 100) break;
        }

        const box = $('depGastosContent');
        if (!list.length) {
            box.innerHTML = `<div class="subtitle">Nenhuma despesa registrada em ${mes ? MESES_PT[mes] + '/' : ''}${ano}. Tente outro mês ou ano acima.</div>`;
            return;
        }

        const total = list.reduce((a, x) => a + (Number(x.valorLiquido) || 0), 0);

        // Agrupamento por mês (quando visão anual)
        let mensalHtml = '';
        if (!mes) {
            const porMes = {};
            list.forEach(e => {
                const m = Number(e.mes) || 0;
                if (!m) return;
                porMes[m] = (porMes[m] || 0) + (Number(e.valorLiquido) || 0);
            });
            const mesesOrd = Object.entries(porMes).sort((a, b) => Number(b[0]) - Number(a[0]));
            const maxVal = Math.max(...mesesOrd.map(([, v]) => v), 1);
            mensalHtml = `
                <div class="insight">
                    <strong>Total em ${ano} (${list.length} notas):</strong> ${fmtBRL(total)}
                    <div class="subtitle" style="margin:4px 0 6px 0;">Toque em um mês para ver as notas fiscais daquele mês:</div>
                    ${mesesOrd.map(([m, val]) => {
                        const pct = Math.max(3, Math.round((val / maxVal) * 100));
                        return `<div class="month-row" onclick="loadDepGastos(${id}, ${ano}, ${m})">
                            <div style="display:flex; justify-content:space-between; gap:8px; font-size:12px;">
                                <strong>${MESES_PT[Number(m)]}/${ano}</strong><strong>${fmtBRL(val)} ›</strong>
                            </div>
                            <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
                        </div>`;
                    }).join('')}
                </div>
            `;
        }

        const porCat = {};
        list.forEach(e => {
            const k = e.tipoDespesa || 'Outros';
            porCat[k] = (porCat[k] || 0) + (Number(e.valorLiquido) || 0);
        });
        const topCats = Object.entries(porCat).sort((a, b) => b[1] - a[1]);

        const catHtml = `
            <div class="insight">
                <strong>${mes ? `Total em ${MESES_PT[mes]}/${ano} (${list.length} notas):` : 'Principais categorias no ano:'}</strong> ${mes ? fmtBRL(total) : ''}
                ${topCats.slice(0, 5).map(([cat, val]) => {
                    const pct = total > 0 ? Math.max(2, Math.round((val / total) * 100)) : 0;
                    return `<div style="margin-top:6px;">
                        <div style="display:flex; justify-content:space-between; gap:8px; font-size:11px;">
                            <span>${esc(cat)}</span><strong>${fmtBRL(val)} (${pct}%)</strong>
                        </div>
                        <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
                    </div>`;
                }).join('')}
            </div>
        `;

        const itensHtml = mes ? ('<h3>Notas de ' + MESES_PT[mes] + '/' + ano + '</h3>' + list.map(e => {
            const docUrl = safeUrl(e.urlDocumento);
            return `<div class="expense-row">
                <div>
                    <strong>${esc(e.tipoDespesa)}</strong><br>
                    <span style="color:var(--muted)">${esc(e.nomeFornecedor || 'N/I')} • ${esc(e.dataDocumento || '')}</span>
                    ${docUrl ? `<br><a class="inline-link" href="${esc(docUrl)}" target="_blank" rel="noopener noreferrer">Ver nota fiscal ↗</a>` : ''}
                </div>
                <div style="font-weight:700; white-space:nowrap">${fmtBRL(e.valorLiquido)}</div>
            </div>`;
        }).join('')) : '';

        box.innerHTML = mensalHtml + catHtml + itensHtml;
    } catch (e) {
        if (seq !== modalSeq) return;
        $('depMBody').innerHTML = filterHtml + '<div class="subtitle">Erro ao consultar a Câmara.</div>';
    }
}

async function loadDepProps(id) {
    const seq = ++modalSeq;
    ['stG', 'stV', 'stP', 'stO'].forEach(x => $(x)?.classList.toggle('active', x === 'stP'));
    $('depMBody').innerHTML = 'Consultando projetos de lei...';
    try {
        const res = await fetch(`https://dadosabertos.camara.leg.br/api/v2/proposicoes?idDeputadoAutor=${id}&siglaTipo=PL,PEC,PLP&ordem=DESC&ordenarPor=id&itens=10`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        if (seq !== modalSeq) return;
        const list = j.dados || [];
        $('depMBody').innerHTML = list.length ? list.map(p => {
            const ficha = p.id ? `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${encodeURIComponent(p.id)}` : '';
            return `<div class="list-item">
                <strong>${esc(p.siglaTipo)} ${esc(p.numero)}/${esc(p.ano)}</strong>
                ${ficha ? ` • <a class="inline-link" href="${esc(ficha)}" target="_blank" rel="noopener noreferrer">Tramitação ↗</a>` : ''}
                <br>${esc(p.ementa || '')}
            </div>`;
        }).join('') : '<div class="subtitle">Nenhum PL/PEC/PLP encontrado.</div>';
    } catch (e) {
        if (seq !== modalSeq) return;
        $('depMBody').innerHTML = '<div class="subtitle">Erro ao consultar projetos.</div>';
    }
}

async function copiar(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch (e) {
        const t = document.createElement('textarea');
        t.value = txt; document.body.appendChild(t); t.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) {}
        t.remove();
        return ok;
    }
}
