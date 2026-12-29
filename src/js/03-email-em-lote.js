// ==================== 5. E-MAIL EM LOTE (MOBILE-FIRST RFC 6068) ====================
const MAX_POR_LOTE = 20;
const MAX_MAILTO_LEN = 1800;
let abertos = new Set(lsGetJSON('cid_lotes_abertos', []));
let alvo = null;

function cleanEmailAddr(raw) {
    const s = String(raw || '').trim().toLowerCase().replace(/^mailto:/i, '');
    return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s) ? s : '';
}

function salvarMeuEmail() {
    lsSet('cid_meu_email', $('lMeuEmail').value.trim());
    montaLotes();
}

function onEscopoChange() {
    if ($('lEscopo').value !== 'um') {
        $('optUm').hidden = true;
        alvo = null;
    }
    montaLotes();
}

function contatar(nome, email) {
    const limpo = cleanEmailAddr(email);
    alvo = { nome, email: limpo };
    $('optUm').hidden = false;
    $('optUm').textContent = 'Só ' + nome;
    $('lEscopo').value = 'um';
    closeModal();
    montaLotes();
    openModule('politica');
    switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]);
}

function emailsLote() {
    if ($('lEscopo').value === 'um') {
        const unico = cleanEmailAddr(alvo?.email);
        return unico ? [unico] : [];
    }
    const br = $('lEscopo').value === 'br', uf = $('gUf').value;
    if (!br && !uf) return [];
    const lista = [
        ...allSens.filter(x => br || x.UfParlamentar === uf).map(x => x.EmailParlamentar),
        ...allDeps.filter(x => br || x.siglaUf === uf).map(x => x.email)
    ];
    return [...new Set(lista.map(cleanEmailAddr).filter(Boolean))];
}

function linkLote(grupo) {
    const cleanGrupo = (grupo || []).map(cleanEmailAddr).filter(Boolean);
    const meuEmail = cleanEmailAddr($('lMeuEmail').value);
    const subj = encodeURIComponent($('lAssunto').value || '');
    const body = encodeURIComponent(($('lTxt').value || '').replace(/\r?\n/g, '\r\n'));
    const isIndividual = $('lEscopo').value === 'um' && cleanGrupo.length === 1;

    // RFC 6068 (Android Gmail / iOS Mail): manter @ e vírgulas literais nos destinatários
    if (isIndividual) {
        const ccPart = meuEmail && meuEmail !== cleanGrupo[0] ? `cc=${meuEmail}&` : '';
        return `mailto:${cleanGrupo[0]}?${ccPart}subject=${subj}&body=${body}`;
    }
    const bccPart = cleanGrupo.length ? `bcc=${cleanGrupo.join(',')}&` : '';
    return `mailto:${meuEmail}?${bccPart}subject=${subj}&body=${body}`;
}

function buildGmailComposeUrl(grupo) {
    const cleanGrupo = (grupo || []).map(cleanEmailAddr).filter(Boolean);
    const meuEmail = cleanEmailAddr($('lMeuEmail').value);
    const isIndividual = $('lEscopo').value === 'um' && cleanGrupo.length === 1;
    const params = new URLSearchParams({ view: 'cm', fs: '1' });
    if (isIndividual) {
        params.set('to', cleanGrupo[0]);
        if (meuEmail && meuEmail !== cleanGrupo[0]) params.set('cc', meuEmail);
    } else {
        if (meuEmail) params.set('to', meuEmail);
        if (cleanGrupo.length) params.set('bcc', cleanGrupo.join(','));
    }
    if ($('lAssunto').value) params.set('su', $('lAssunto').value);
    if ($('lTxt').value) params.set('body', $('lTxt').value);
    return `https://mail.google.com/mail/?${params.toString()}`;
}

function abrirMailtoMobile(url) {
    const a = document.createElement('a');
    a.href = url;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 150);
}

function particionarLotes(emails) {
    const limpos = (emails || []).map(cleanEmailAddr).filter(Boolean);
    if (!limpos.length) return [];
    if ($('lEscopo').value === 'um' && limpos.length === 1) return [limpos];

    const baseLen = linkLote([]).length + 4; // "bcc="
    const lotes = [];
    let atual = [];
    let atualLen = baseLen;

    for (const em of limpos) {
        const addLen = em.length + (atual.length ? 1 : 0); // vírgula literal RFC 6068
        if (atual.length > 0 && (atual.length >= MAX_POR_LOTE || atualLen + addLen > MAX_MAILTO_LEN)) {
            lotes.push(atual);
            atual = [em];
            atualLen = baseLen + em.length;
        } else {
            atual.push(em);
            atualLen += addLen;
        }
    }
    if (atual.length) lotes.push(atual);
    return lotes;
}

function montaLotes() {
    const em = emailsLote(), box = $('lBotoes');
    box.innerHTML = '';
    const isIndividual = $('lEscopo').value === 'um';
    const semUf = $('lEscopo').value === 'uf' && !$('gUf').value;
    const falta = isIndividual
        ? []
        : [camStatus === 'erro' ? 'deputados (Câmara fora do ar)' : '', !allSens.length ? 'senadores (Senado não carregou)' : ''].filter(Boolean);
    const lotes = particionarLotes(em);
    const bodyMuitoLongo = linkLote([]).length > 1450;

    $('lResumo').textContent = semUf
        ? 'Escolha seu estado no topo, ou selecione "Brasil inteiro".'
        : isIndividual
          ? (em.length ? `Envio individual direto para ${alvo?.nome || em[0]} (${em[0]}).` : 'Parlamentar selecionado sem e-mail cadastrado.')
          : `${em.length} e-mail(s) em ${lotes.length} lote(s) em CCO (compatível com Gmail/Mail no celular).` +
            (falta.length ? ` Faltam: ${falta.join(' e ')}.` : '') +
            (bodyMuitoLongo ? ' Aviso: mensagem longa; se o app do celular cortar o final, toque em "Copiar mensagem" e cole.' : '') +
            (em.length > 400 ? ' Provedores limitam envios por dia: se bloquear, continue amanhã.' : '');

    let temMarcado = false;
    lotes.forEach((grupo, i) => {
        const chave = grupo.join(',');
        if (abertos.has(chave)) temMarcado = true;
        const b = document.createElement('button');
        const rotulo = () => {
            const pref = abertos.has(chave) ? '✓ ' : '✉️ ';
            b.textContent = isIndividual && lotes.length === 1
                ? `${pref}Enviar para ${alvo?.nome || grupo[0]}`
                : `${pref}Lote ${i + 1} (${grupo.length})`;
        };
        rotulo();
        b.onclick = () => {
            abertos.add(chave);
            lsSetJSON('cid_lotes_abertos', [...abertos]);
            $('lResetBox').style.display = 'flex';
            rotulo();
            abrirMailtoMobile(linkLote(grupo));
        };
        box.appendChild(b);
    });
    $('lResetBox').style.display = temMarcado ? 'flex' : 'none';
}

function abrirLoteGmailWeb() {
    const lotes = particionarLotes(emailsLote());
    if (!lotes.length) {
        showToast('Selecione ao menos um destinatário ou estado primeiro.');
        return;
    }
    const pendente = lotes.find(g => !abertos.has(g.join(','))) || lotes[0];
    window.open(buildGmailComposeUrl(pendente), '_blank', 'noopener,noreferrer');
}

async function compartilharEmailMobile() {
    const assunto = ($('lAssunto').value || '').trim();
    const texto = ($('lTxt').value || '').trim();
    const emails = emailsLote();
    const pacote = `${assunto ? assunto + '\n\n' : ''}${texto}${emails.length === 1 ? '\n\nDestinatário: ' + emails[0] : ''}`;
    if (navigator.share) {
        try {
            await navigator.share({ title: assunto || 'Cobrança Parlamentar — Cidadão BR', text: texto });
            return;
        } catch (_) {}
    }
    const ok = await copiar(pacote);
    showToast(ok ? '📋 Assunto e mensagem copiados para colar no seu app!' : 'Não foi possível compartilhar.');
}

function limparLotesAbertos() {
    abertos = new Set();
    lsSetJSON('cid_lotes_abertos', []);
    montaLotes();
}

async function copiarLote(oque, btn) {
    const txt = oque === 'emails'
        ? emailsLote().join(', ')
        : oque === 'assunto'
          ? $('lAssunto').value
          : $('lTxt').value;
    const antes = btn.textContent;
    btn.textContent = !txt ? 'Nada para copiar' : (await copiar(txt)) ? 'Copiado!' : 'Não foi possível copiar';
    setTimeout(() => { btn.textContent = antes; }, 2000);
}
