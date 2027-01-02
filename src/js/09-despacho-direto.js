// ==================== 11. CENTRAL DE ENVIO DIRETO EM 1 TOQUE (v21) ====================
// Resolve automaticamente: 1) PARA QUEM enviar, 2) ONDE/QUAL CANAL exato (e-mail preenchido, WhatsApp oficial da Ouvidoria ou formulário direto sem caçar menu), e 3) inicia o cronômetro legal em Meus Protocolos no ato do envio.

const UF_DIRECT_CHANNELS = {
    AC: { mpEmail: 'ouvidoriageral@mpac.mp.br', mpOuv: 'https://www.mpac.mp.br/atendimento-ao-cidadao/ouvidoria/', tceEmail: 'ouvidoria@tceac.tc.br' },
    AL: { mpEmail: 'ouvidoria@mpal.mp.br', tceOuv: 'https://www.tceal.tc.br/ouvidoria' },
    AM: { mpEmail: 'ouvidoria@mpam.mp.br', mpOuv: 'https://www.mpam.mp.br/ouvidoria', tceEmail: 'ouvidoria@tce.am.gov.br' },
    AP: { mpEmail: 'ouvidoria@mpap.mp.br', tceEmail: 'falecom@tce.ap.gov.br' },
    BA: { mpEmail: 'ouvidoria@mpba.mp.br', tceEmail: 'ouvidoria@tce.ba.gov.br', tceOuv: 'https://www.tce.ba.gov.br/ouvidoria' },
    CE: { mpEmail: 'ouvidoria@mpce.mp.br', tceEmail: 'ouvidoria@tce.ce.gov.br', tceOuv: 'https://www.tce.ce.gov.br/ouvidoria/contate-a-ouvidoria' },
    DF: { mpEmail: 'ouvidoria@mpdft.mp.br', mpOuv: 'https://www.mpdft.mp.br/site/ouvidoria/', tceEmail: 'ouvidoria@tc.df.gov.br' },
    ES: { mpEmail: 'ouvidoria@mpes.mp.br', tceEmail: 'ouvidoria@tcees.tc.br', tceOuv: 'https://www.tcees.tc.br/ouvidoria/' },
    GO: { mpEmail: 'ouvidoria@mpgo.mp.br', tceEmail: 'ouvidoria@tce.go.gov.br' },
    MA: { mpEmail: 'ouvidoria@mpma.mp.br', tceEmail: 'ouvidoria@tcema.tc.br' },
    MG: { mpEmail: 'ouvidoria@mpmg.mp.br', mpOuv: 'https://www.mpmg.mp.br/portal/menu/conheca-o-mpmg/ouvidoria/', tceEmail: 'ouvidoria@tce.mg.gov.br', tceOuv: 'https://ouvidoria.tce.mg.gov.br/' },
    MS: { mpEmail: 'ouvidoria@mpms.mp.br', tceEmail: 'ouvidoria@tce.ms.gov.br', tceOuv: 'https://www.tce.ms.gov.br/ouvidoria' },
    MT: { govOuv: 'https://www.ouvidoria.mt.gov.br/', mpEmail: 'ouvidoria@mpmt.mp.br', mpWa: '5565992710792', tceEmail: 'ouvidoria@tce.mt.gov.br', tceOuv: 'https://servicos.tce.mt.gov.br/ouvidoria/incluir/outros', tceTel: '0800-647-2011' },
    PA: { mpEmail: 'ouvidoria@mppa.mp.br', tceEmail: 'ouvidoria@tcepa.tc.br' },
    PB: { mpEmail: 'ouvidoria@mppb.mp.br', mpOuv: 'https://www.mppb.mp.br/index.php/pt/ouvidoria', tceEmail: 'ouvidoria@tce.pb.gov.br' },
    PE: { mpEmail: 'ouvidor@mppe.mp.br', mpOuv: 'https://portal.mppe.mp.br/ouvidoria', mpWa: '5581996790221', tceEmail: 'ouvidoria@tcepe.tc.br', tceOuv: 'https://ouvidoria.tcepe.tc.br/' },
    PI: { mpEmail: 'ouvidoria@mppi.mp.br', tceEmail: 'ouvidoria@tcepi.tc.br', tceOuv: 'https://www.tcepi.tc.br/ouvidoria/' },
    PR: { mpEmail: 'ouvidoriamppr@mppr.mp.br', mpOuv: 'https://mppr.mp.br/ouvidoria', tceEmail: 'ouvidoria@tce.pr.gov.br', tceOuv: 'https://www1.tce.pr.gov.br/ouvidoria/' },
    RJ: { govOuv: 'https://www.rj.gov.br/ouverj/', mpEmail: 'ouvidoria@mprj.mp.br', tceEmail: 'ouv@tcerj.tc.br' },
    RN: { mpEmail: 'ouvidoria@mprn.mp.br', tceEmail: 'ouvidoria@tce.rn.gov.br', tceOuv: 'https://www.tce.rn.gov.br/ouvidoria' },
    RO: { mpEmail: 'ouvidoria@mpro.mp.br', mpOuv: 'https://www.mpro.mp.br/pages/nossos-contatos/ouvidoria/contato', tceEmail: 'ouvidoria@tce.ro.gov.br' },
    RR: { mpEmail: 'ouvidoria@mprr.mp.br' },
    RS: { mpEmail: 'ouvidoria@mprs.mp.br', tceOuv: 'https://tcers.tc.br/cidadao/' },
    SC: { mpEmail: 'ouvidoria@mpsc.mp.br', mpOuv: 'https://www.mpsc.mp.br/ouvidoria' },
    SE: { mpEmail: 'ouvidoria@mpse.mp.br', tceEmail: 'ouvidoria@tce.se.gov.br' },
    SP: { govOuv: 'https://fala.sp.gov.br/', mpEmail: 'ouvidoria@mpsp.mp.br', tceEmail: 'ouvidoria@tce.sp.gov.br', tceOuv: 'https://www.tce.sp.gov.br/ouvidoria' },
    TO: { mpEmail: 'ouvidoria@mpto.mp.br', tceEmail: 'tce@tce.to.gov.br' }
};

// Canais municipais oficiais verificados + memória customizável pelo cidadão para qualquer uma das 5.570 cidades
const KNOWN_CITY_CHANNELS = {
    'MT:RONDONOPOLIS': {
        nome: 'Ouvidoria-Geral da Prefeitura de Rondonópolis',
        email: 'ouvidoria@rondonopolis.mt.gov.br',
        wa: '5566984380857',
        waLabel: '(66) 98438-0857',
        tel: '6634113549',
        telLabel: '(66) 3411-3549',
        url: 'https://www.rondonopolis.mt.gov.br/'
    }
};

// E-mails institucionais verificados de Ouvidoria / e-SIC de Universidades Federais e IFs (além da integração 100% obrigatória via Fala.BR)
const KNOWN_IES_EMAILS = {
    IFMT: { email: 'ouvidoria@ifmt.edu.br', sic: 'sic@ifmt.edu.br', nome: 'IFMT — Instituto Federal de Mato Grosso' },
    UFR: { email: 'sic@ufr.edu.br', nome: 'UFR — Universidade Federal de Rondonópolis' },
    UFMT: { email: 'ouvidoria@ufmt.br', sic: 'sic@ufmt.br', nome: 'UFMT — Universidade Federal de Mato Grosso' }
};

let customCityChannels = lsGetJSON('cid_canais_custom', {});
if (!customCityChannels || typeof customCityChannels !== 'object' || Array.isArray(customCityChannels)) {
    customCityChannels = {};
}

// Guarda o último protocolo disparado por caixa para permitir colar o nº de protocolo na mesma tela
const activeDispatchedProt = {};

function cityChannelKey(uf, mun) {
    if (!uf || !mun) return '';
    return `${String(uf).toUpperCase().trim()}:${normMunKey(mun)}`;
}

function getUfChannelInfo(uf) {
    const u = String(uf || '').toUpperCase().trim();
    if (!u) return {};
    const base = (orgaosUfCache && orgaosUfCache[u]) ? orgaosUfCache[u] : {};
    const direct = UF_DIRECT_CHANNELS[u] || {};
    return { ...base, ...direct };
}

function getCityChannelInfo(uf, mun) {
    const key = cityChannelKey(uf, mun);
    if (!key) return null;
    const known = KNOWN_CITY_CHANNELS[key] || null;
    const custom = customCityChannels[key] || null;
    if (!known && !custom) return null;
    return {
        nome: custom?.nome || known?.nome || `Ouvidoria Municipal de ${mun}/${uf}`,
        email: cleanEmailAddr(custom?.email || known?.email || ''),
        wa: String(custom?.wa || known?.wa || '').replace(/\D/g, ''),
        waLabel: custom?.waLabel || known?.waLabel || '',
        tel: String(custom?.tel || known?.tel || '').replace(/\D/g, ''),
        telLabel: custom?.telLabel || known?.telLabel || '',
        url: safeUrl(custom?.url || known?.url || ''),
        isCustom: Boolean(custom)
    };
}

function buildDirectMailtoUrl(toEmails, subject, body, ccEmail = '') {
    const list = (Array.isArray(toEmails) ? toEmails : [toEmails]).map(cleanEmailAddr).filter(Boolean);
    if (!list.length) return '';
    const cc = cleanEmailAddr(ccEmail || ($('lMeuEmail')?.value || ''));
    const ccFiltered = cc && !list.includes(cc) ? `cc=${cc}&` : '';
    const subjEnc = encodeURIComponent(String(subject || '').trim());
    let cleanBody = String(body || '').replace(/\r?\n/g, '\r\n');
    let bodyEnc = encodeURIComponent(cleanBody);
    // Limite seguro para apps nativos de celular (Android/iOS) não abortarem o intent mailto:
    if (bodyEnc.length > 1600) {
        cleanBody = cleanBody.slice(0, 1050) + '\r\n\r\n[Texto completo já copiado na área de transferência — cole se desejar]';
        bodyEnc = encodeURIComponent(cleanBody);
    }
    return `mailto:${list.join(',')}?${ccFiltered}subject=${subjEnc}&body=${bodyEnc}`;
}

function buildDirectGmailUrl(toEmails, subject, body, ccEmail = '') {
    const list = (Array.isArray(toEmails) ? toEmails : [toEmails]).map(cleanEmailAddr).filter(Boolean);
    if (!list.length) return '';
    const cc = cleanEmailAddr(ccEmail || ($('lMeuEmail')?.value || ''));
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: list.join(',') });
    if (cc && !list.includes(cc)) params.set('cc', cc);
    if (subject) params.set('su', String(subject).trim());
    if (body) params.set('body', String(body));
    return `https://mail.google.com/mail/?${params.toString()}`;
}

function buildDirectWaUrl(phoneDigits, text) {
    const cleanPhone = String(phoneDigits || '').replace(/\D/g, '');
    if (!cleanPhone) return '';
    const normalized = cleanPhone.length <= 11 ? '55' + cleanPhone : cleanPhone;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(String(text || ''))}`;
}

function registrarEnvioDireto(nomeProt, txt, prazoTipo = 'ouv') {
    const texto = String(txt || '').trim();
    if (!texto) return -1;
    let idx = cobrancas.findIndex(c => c.txt === texto);
    if (idx === -1) {
        cobrancas.unshift({
            nome: nomeProt || 'Reclamação Cidadã',
            txt: texto,
            tipo: prazoTipo || '',
            data: Date.now(),
            envio: Date.now(),
            prot: '',
            ok: false
        });
        idx = 0;
    } else if (!cobrancas[idx].envio) {
        cobrancas[idx].envio = Date.now();
    }
    lsSetJSON('cid_cob', cobrancas);
    renderMinhasCob();
    return idx;
}

function detectEducationInstitutionTarget(instRaw, eduTipo, uf, mun) {
    const raw = String(instRaw || '').trim();
    const norm = raw.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (eduTipo === 'priv' || /\b(FACULDADE|PARTICULAR|PRIVAD|ANHANGUERA|ESTACIO|UNOPAR|PITAGORAS|KROTON|COGNA|UNIP|PUC|MACKENZIE|UNINOVE|UNINTER|UNICESUMAR)\b/.test(norm)) {
        return { kind: 'privada', sigla: raw || 'Instituição Privada', orgaoFalaBr: 'Ministério da Educação (MEC / SERES)' };
    }

    // Checa lista oficial ies-uf.json quando carregada + padrão nacional de IFs e Federais
    const iesList = (iesUfCache && uf && Array.isArray(iesUfCache[uf])) ? iesUfCache[uf] : [];
    for (const [sigla, nome, url] of iesList) {
        const sNorm = String(sigla || '').toUpperCase();
        const nNorm = String(nome || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (norm && (norm.includes(sNorm) || (nNorm && norm.includes(nNorm)))) {
            const isEstadual = /\b(ESTADUAL|UNEMAT|USP|UNICAMP|UNESP|UERJ|UENF|UECE|UEPB|UEPG|UEM|UEL|UNIOESTE|UEMA|UEPA|UEA|UERR|UEMS|UEG|UNEB|UEFS|UESB|UESC|UEMG|UNIMONTES|UDESC|UERGS)\b/.test(sNorm + ' ' + nNorm);
            return {
                kind: isEstadual ? 'estadual' : 'federal',
                sigla,
                nomeCompleto: `${sigla} — ${nome}`,
                site: url,
                knownEmail: KNOWN_IES_EMAILS[sNorm]?.email || KNOWN_IES_EMAILS[sNorm]?.sic || ''
            };
        }
    }

    const fedMatch = norm.match(/\b(IFMT|UFR|UFMT|IF[A-Z]{2,4}|UF[A-Z]{1,5}|UNB|UTFPR|CEFET(?:-?[A-Z]{2})?|UNIFESP|UNIRIO|FURG|UNIR|UNILA|UNILAB|UFERSA|UFVJM|UFTM|UNIFAL|UNIFEI|UFABC)\b/);
    if (fedMatch || /\b(INSTITUTO FEDERAL|UNIVERSIDADE FEDERAL|COLEGIO PEDRO II)\b/.test(norm)) {
        const sig = fedMatch ? fedMatch[1] : 'Instituição Federal de Ensino';
        return {
            kind: 'federal',
            sigla: sig,
            nomeCompleto: KNOWN_IES_EMAILS[sig]?.nome || raw || sig,
            knownEmail: KNOWN_IES_EMAILS[sig]?.email || KNOWN_IES_EMAILS[sig]?.sic || ''
        };
    }

    if (/\b(ESCOLA ESTADUAL|COLEGIO ESTADUAL|E\.?\s*E\.?\s|UNEMAT|UNIVERSIDADE ESTADUAL|SEDUC)\b/.test(norm)) {
        return { kind: 'estadual', sigla: raw || `Rede Estadual (${uf || 'UF'})` };
    }

    if (/\b(ESCOLA MUNICIPAL|CRECHE|CMEI|EMEI|EMEF|SEMED)\b/.test(norm) || (mun && !raw)) {
        return { kind: 'municipal', sigla: raw || `Rede Municipal (${mun || 'Município'})` };
    }

    // Se o tipo for auxílio/estágio sem nome preenchido, padrão mais comum é IF/Universidade via Fala.BR
    if (eduTipo === 'auxilio' || eduTipo === 'verba') {
        return { kind: 'federal', sigla: raw || 'IF / Universidade Federal (ou Secretaria)', nomeCompleto: raw || 'Instituição Pública de Ensino', knownEmail: '' };
    }

    return { kind: 'municipal', sigla: raw || (mun ? `Rede de Ensino em ${mun}/${uf}` : 'Secretaria de Educação / Instituição') };
}

// Função pura e determinística (exportada para tests/app.test.mjs) que resolve destinatário, e-mails, WhatsApp, portal exato e roteiro em 3 passos
function resolveComplaintTargets(ctx = {}) {
    const mod = ctx.mod || 'politica';
    const uf = String(ctx.uf || $('gUf')?.value || '').toUpperCase().trim();
    const mun = String(ctx.mun || $('gMun')?.value || '').trim();
    const localStr = mun && uf ? `${mun}/${uf}` : (uf || 'Brasil');
    const ufInfo = getUfChannelInfo(uf);
    const cityInfo = getCityChannelInfo(uf, mun);
    const emails = [];
    const escalationEmails = [];
    const telefones = [];
    const extras = [];
    let destinatario = '';
    let prazoTipo = 'ouv';
    let assunto = '';
    let whatsapp = null;
    let portalPrincipal = null;
    let portalSecundario = null;
    let allowCustomCity = false;

    const addEmail = (rotulo, addr) => {
        const clean = cleanEmailAddr(addr);
        if (clean && !emails.some(e => e.email === clean)) emails.push({ rotulo, email: clean });
    };
    const addEscEmail = (rotulo, addr) => {
        const clean = cleanEmailAddr(addr);
        if (clean && !emails.some(e => e.email === clean) && !escalationEmails.some(e => e.email === clean)) {
            escalationEmails.push({ rotulo, email: clean });
        }
    };
    const addTel = (rotulo, num) => {
        const clean = String(num || '').replace(/[^\d+]/g, '');
        if (clean && !telefones.some(t => t.num === clean)) telefones.push({ rotulo, num: clean, display: String(num) });
    };

    // ==================== 1. POLÍTICA & AUDITORIA PÚBLICA ====================
    if (mod === 'politica' || mod === 'auditoria') {
        const esf = ctx.esf || 'm';
        const tipo = ctx.tipo || 'lai';
        const temaNome = ctx.temaNome || 'Fiscalização Pública';
        prazoTipo = tipo === 'lai' ? 'lai' : 'ouv';
        const prefixo = tipo === 'lai' ? '[Pedido LAI - Lei 12.527/2011]' : tipo === 'mp' ? '[Notícia de Fato / Representação Cidadã]' : '[Ouvidoria - Lei 13.460/2017]';
        assunto = `${prefixo} ${temaNome} — ${esf === 'n' ? 'União' : localStr}`;

        if (tipo === 'mp') {
            if (esf === 'n') {
                destinatario = 'Ministério Público Federal (MPF) + Ouvidoria do TCU';
                portalPrincipal = {
                    nome: 'MPF Serviços (Notícia de Fato Federal)',
                    url: 'https://www.mpf.mp.br/servicos',
                    passos: [
                        'Texto copiado e protocolo salvo automaticamente no seu aparelho.',
                        'Na página do MPF Serviços, toque em "Denúncia / Representação (Sala de Atendimento ao Cidadão)".',
                        'Cole o texto já fundamentado, envie (pode pedir sigilo) e anote o nº gerado.'
                    ]
                };
                portalSecundario = { nome: 'Ouvidoria TCU (Verba Federal / Emendas)', url: 'https://portal.tcu.gov.br/ouvidoria' };
                addEmail('Ouvidoria Nacional do MP (CNMP)', 'ouvidoria@cnmp.mp.br');
                addTel('Ouvidoria TCU', '0800-644-1500');
            } else {
                destinatario = uf ? `Ministério Público (${uf}) e Tribunal de Contas (TCE-${uf})` : 'Ministério Público Estadual e Tribunal de Contas (TCE)';
                if (ufInfo.mpEmail) addEmail(`Ouvidoria MP-${uf}`, ufInfo.mpEmail);
                if (ufInfo.tceEmail) addEmail(`Ouvidoria TCE-${uf}`, ufInfo.tceEmail);
                if (ufInfo.mpWa) whatsapp = { rotulo: `WhatsApp Oficial Ouvidoria MP-${uf}`, num: ufInfo.mpWa };
                addTel(`MP (${uf || 'Nacional'})`, '127');
                if (ufInfo.tceTel) addTel(`Ouvidoria TCE-${uf}`, ufInfo.tceTel);

                const mpUrl = ufInfo.mpOuv || ufInfo.mp || 'https://www.cnmp.mp.br/portal/ouvidoria';
                const tceUrl = ufInfo.tceOuv || ufInfo.tce || 'https://portal.tcu.gov.br/ouvidoria';
                portalPrincipal = {
                    nome: uf ? `Ouvidoria / Denúncia MP-${uf}` : 'Portal do Ministério Público',
                    url: mpUrl,
                    passos: [
                        'Texto copiado e registro salvo nos seus Protocolos.',
                        ufInfo.mpEmail
                            ? `Mais rápido: use o botão "✉️ Enviar por E-mail em 1 Toque" acima (já vai endereçado para ${ufInfo.mpEmail}${ufInfo.tceEmail ? ' e ' + ufInfo.tceEmail : ''})!`
                            : `No portal do MP${uf ? '-' + uf : ''}, acesse "Ouvidoria / Registrar Manifestação ou Notícia de Fato".`,
                        'Cole o texto pronto, anexe fotos/documentos se tiver e guarde o número de protocolo.'
                    ]
                };
                portalSecundario = { nome: uf ? `Ouvidoria TCE-${uf}` : 'Tribunal de Contas', url: tceUrl };
            }
        } else if (esf === 'n') {
            destinatario = 'Fala.BR — Controladoria-Geral da União (Governo Federal)';
            portalPrincipal = {
                nome: 'Fala.BR (Plataforma Oficial LAI & Ouvidoria Federal)',
                url: 'https://falabr.cgu.gov.br/web/home',
                passos: [
                    `Texto copiado e cronômetro legal de ${prazoTipo === 'lai' ? '20 dias (LAI)' : '30 dias (Ouvidoria)'} iniciado!`,
                    `No Fala.BR, toque em "${prazoTipo === 'lai' ? 'Acesso à Informação' : 'Reclamação ou Denúncia'}" (login Gov.br) e selecione o Ministério responsável (${temaNome}).`,
                    'Cole o texto pronto no campo da solicitação e salve o nº de protocolo abaixo.'
                ]
            };
            portalSecundario = { nome: 'Ouvidoria TCU', url: 'https://portal.tcu.gov.br/ouvidoria' };
            addTel('Ouvidoria Federal (Fala.BR)', '162');
        } else if (esf === 'e') {
            destinatario = uf ? `Ouvidoria-Geral / e-SIC do Estado (${uf}) + Fiscalização MP/TCE-${uf}` : 'Ouvidoria-Geral / e-SIC do Governo Estadual';
            const govUrl = ufInfo.govOuv || 'https://falabr.cgu.gov.br/web/home';
            portalPrincipal = {
                nome: ufInfo.govOuv ? `Ouvidoria Oficial do Governo de ${uf}` : `Fala.BR / Portal Estadual ${uf || ''}`.trim(),
                url: govUrl,
                passos: [
                    `Texto copiado e prazo legal de ${prazoTipo === 'lai' ? '20 dias (LAI)' : '30 dias'} ativado automaticamente.`,
                    ufInfo.govOuv
                        ? `Na Ouvidoria de ${uf}, escolha "${prazoTipo === 'lai' ? 'Pedido de Acesso à Informação (e-SIC)' : 'Reclamação / Ouvidoria'}".`
                        : 'Muitos estados usam o próprio Fala.BR (esfera Estadual) ou o link e-SIC no topo do portal do estado.',
                    'Cole o texto já copiado e registre o protocolo gerado.'
                ]
            };
            if (ufInfo.gov && ufInfo.gov !== govUrl) portalSecundario = { nome: `Portal do Governo ${uf}`, url: ufInfo.gov };
            if (ufInfo.mpEmail) addEmail(`Cópia / Fiscalização MP-${uf}`, ufInfo.mpEmail);
            if (ufInfo.tceEmail) addEmail(`Cópia / Fiscalização TCE-${uf}`, ufInfo.tceEmail);
            addTel('Ouvidoria Pública', '162');
            addTel(`Ministério Público`, '127');
        } else {
            // Esfera Municipal ('m'): pedido LAI/Ouvidoria vai direto à Prefeitura; MP/TCE ficam como escalonamento separado (evita abrir protocolo paralelo desnecessário no TCE antes de cobrar o executor)
            allowCustomCity = Boolean(uf && mun);
            destinatario = mun && uf
                ? (cityInfo ? `${cityInfo.nome} (${mun}/${uf})` : `Prefeitura Municipal de ${mun}/${uf} (Ouvidoria / e-SIC)`)
                : 'Ouvidoria / e-SIC da Prefeitura Municipal';

            if (cityInfo?.email) addEmail(`Ouvidoria Prefeitura de ${mun}`, cityInfo.email);
            if (ufInfo.mpEmail) addEscEmail(`Escalar p/ MP-${uf}`, ufInfo.mpEmail);
            if (ufInfo.tceEmail) addEscEmail(`Escalar p/ TCE-${uf}`, ufInfo.tceEmail);

            if (cityInfo?.wa) {
                whatsapp = { rotulo: `WhatsApp Oficial Ouvidoria ${mun}${cityInfo.waLabel ? ' ' + cityInfo.waLabel : ''}`, num: cityInfo.wa };
            } else if (ufInfo.mpWa) {
                whatsapp = { rotulo: `WhatsApp Ouvidoria MP-${uf}`, num: ufInfo.mpWa };
            }
            if (cityInfo?.tel) addTel(`Ouvidoria ${mun}`, cityInfo.telLabel || cityInfo.tel);
            addTel('Ministério Público', '127');
            if (ufInfo.tceTel) addTel(`TCE-${uf}`, ufInfo.tceTel);

            if (cityInfo?.url) {
                portalPrincipal = {
                    nome: `Portal / Ouvidoria de ${mun}`,
                    url: cityInfo.url,
                    passos: [
                        `Texto copiado e prazo legal de ${prazoTipo === 'lai' ? '20 dias (LAI)' : '30 dias'} iniciado nos seus Protocolos.`,
                        cityInfo.email
                            ? `Mais fácil: toque em "✉️ Enviar por E-mail em 1 Toque" acima para mandar direto para ${cityInfo.email} sem precisar caçar formulário!`
                            : `No portal de ${mun}, abra "Ouvidoria / e-SIC" e escolha "${prazoTipo === 'lai' ? 'Acesso à Informação' : 'Reclamação'}".`,
                        'Cole o texto pronto e salve o número do protocolo.'
                    ]
                };
            } else {
                portalPrincipal = {
                    nome: 'Fala.BR (Municípios Integrados à CGU)',
                    url: 'https://falabr.cgu.gov.br/web/home',
                    passos: [
                        `Texto copiado e prazo legal de ${prazoTipo === 'lai' ? '20 dias (LAI)' : '30 dias'} iniciado nos seus Protocolos.`,
                        mun
                            ? `No Fala.BR, escolha "${prazoTipo === 'lai' ? 'Acesso à Informação' : 'Ouvidoria'}" e digite "Prefeitura de ${mun}" — ou envie direto por e-mail ao MP-${uf}/TCE-${uf} acima se a prefeitura dificultar o acesso!`
                            : 'Selecione sua cidade no topo ou pesquise sua prefeitura dentro do Fala.BR.',
                        'Se sua prefeitura tiver e-mail próprio de Ouvidoria, toque em "⚙️ Salvar Ouvidoria da Cidade" abaixo uma única vez para liberar envio em 1 toque!'
                    ]
                };
            }
            if (ufInfo.tceOuv || ufInfo.tce) {
                portalSecundario = { nome: `Fiscalização TCE-${uf}`, url: ufInfo.tceOuv || ufInfo.tce };
            }
        }

        if (Array.isArray(ctx.refLinks)) {
            ctx.refLinks.forEach(([lbl, u]) => { if (lbl && safeUrl(u)) extras.push([lbl, u]); });
        }
        return { destinatario, prazoTipo, assunto, emails, escalationEmails, whatsapp, telefones, portalPrincipal, portalSecundario, extras, allowCustomCity, uf, mun };
    }

    // ==================== 2. DIREITOS DO DIA A DIA (REGULADORES OFICIAIS) ====================
    if (mod === 'direitos') {
        const k = ctx.dirModel || 'sva';
        const alvo = String(ctx.alvo || '').trim();
        const alvoEmail = cleanEmailAddr(alvo);
        if (alvoEmail) addEmail('E-mail informado da Empresa / DPO', alvoEmail);
        prazoTipo = 'ouv';
        assunto = `Reclamação Formal (${(DIR_MODELS[k]?.nome || 'Direitos do Consumidor')}) — ${alvo || localStr}`;

        const REG_MAP = {
            sva: {
                dest: `Anatel Consumidor + Consumidor.gov.br${alvo ? ` (contra ${alvo})` : ''}`,
                p1: {
                    nome: 'Anatel Consumidor (Formulário Oficial)',
                    url: 'https://apps.anatel.gov.br/AnatelConsumidor/',
                    passos: [
                        'Texto copiado e protocolo salvo! A operadora é obrigada pela Anatel a responder em até 10 dias corridos.',
                        `No Anatel Consumidor, faça login Gov.br → toque em "Registrar Solicitação" → Operadora "${alvo || 'sua operadora'}" → Motivo "Cobrança".`,
                        'Cole o texto pronto, anexe o PDF da fatura com SVA e anote o protocolo da Anatel.'
                    ]
                },
                p2: { nome: 'Consumidor.gov.br (Senacon)', url: 'https://www.consumidor.gov.br/pages/principal/?160000' },
                tels: [['Anatel', '1331'], ['Procon', '151']]
            },
            cancel: {
                dest: `Anatel Consumidor / Consumidor.gov.br${alvo ? ` (contra ${alvo})` : ''}`,
                p1: {
                    nome: 'Consumidor.gov.br (Cancelamento Oficial)',
                    url: 'https://www.consumidor.gov.br/pages/principal/?160000',
                    passos: [
                        'Texto copiado e prazo salvo automaticamente.',
                        `No Consumidor.gov.br, busque "${alvo || 'a empresa/operadora'}", entre com Gov.br e clique em "Registrar Reclamação".`,
                        'Cole o texto exigindo cancelamento imediato sem multa abusiva (se for telecom, protocole também na Anatel abaixo!).'
                    ]
                },
                p2: { nome: 'Anatel Consumidor (se for Internet/TV/Celular)', url: 'https://apps.anatel.gov.br/AnatelConsumidor/' },
                tels: [['Anatel', '1331'], ['Procon', '151']]
            },
            banco: {
                dest: `Banco Central do Brasil — Meu BC${alvo ? ` (contra ${alvo})` : ''}`,
                p1: {
                    nome: 'Banco Central — Registrar Reclamação (Meu BC)',
                    url: 'https://www.bcb.gov.br/meubc/registrar_reclamacao',
                    passos: [
                        'Texto copiado e prazo salvo! Reclamação no Bacen entra no ranking oficial de supervisão bancária.',
                        `Na página do Meu BC, toque em "Iniciar" (conta Gov.br) e selecione o banco/instituição "${alvo || 'reclamado'}".`,
                        'Cole o texto pronto, informe o protocolo do SAC do banco (se tiver) e salve o protocolo do Bacen.'
                    ]
                },
                p2: { nome: 'Consumidor.gov.br (Estorno Rápido)', url: 'https://www.consumidor.gov.br/pages/principal/?160000' },
                tels: [['Banco Central', '145'], ['Procon', '151']],
                ext: [['Registrato (Checar Contas/Pix no CPF)', 'https://registrato.bcb.gov.br/']]
            },
            negativacao: {
                dest: `Consumidor.gov.br (Senacon / MJSP)${alvo ? ` — contra ${alvo}` : ''}`,
                p1: {
                    nome: 'Consumidor.gov.br (Baixa de Restrição / CDC art. 43)',
                    url: 'https://www.consumidor.gov.br/pages/principal/?160000',
                    passos: [
                        'Texto copiado e prazo salvo nos seus Protocolos.',
                        `No Consumidor.gov.br, pesquise "${alvo || 'a empresa credora'}" e toque em "Registrar Reclamação" (login Gov.br).`,
                        'Cole o texto exigindo a baixa em 5 dias úteis (Súmula 548 STJ) e anexe comprovante de pagamento ou print da dívida prescrita (+5 anos).'
                    ]
                },
                p2: { nome: 'Consultar CPF no Serasa', url: 'https://www.serasa.com.br/' },
                tels: [['Procon', '151']]
            },
            produto: {
                dest: `Consumidor.gov.br (Plataforma Oficial do Governo)${alvo ? ` — contra ${alvo}` : ''}`,
                p1: {
                    nome: 'Consumidor.gov.br (Troca / Reembolso CDC)',
                    url: 'https://www.consumidor.gov.br/pages/principal/?160000',
                    passos: [
                        'Texto copiado e prazo salvo! ~80% dos casos no Consumidor.gov.br são resolvidos em até 10 dias.',
                        `Busque "${alvo || 'a loja ou fabricante'}" no Consumidor.gov.br e clique em "Registrar Reclamação".`,
                        'Cole o texto fundamentado nos arts. 18, 35 e 49 do CDC e anexe foto da nota fiscal/pedido.'
                    ]
                },
                p2: { nome: 'Reclame Aqui (Pressão Pública)', url: 'https://www.reclameaqui.com.br/' },
                tels: [['Procon', '151']]
            },
            energia: {
                dest: `Distribuidora via Consumidor.gov.br + Agência ANEEL${alvo ? ` (${alvo})` : ''}`,
                p1: {
                    nome: 'ANEEL — Reclamação / Ressarcimento de Danos (REN 1.000)',
                    url: 'https://www.gov.br/aneel/pt-br/canais_atendimento/reclame-da-distribuidora',
                    passos: [
                        'Texto copiado e prazo salvo!',
                        `1º) Se ainda não pediu na distribuidora (${alvo || 'ex: Energisa/Enel/Equatorial'}), registre o "Pedido de Ressarcimento de Danos Elétricos" com o nº da Unidade Consumidora; 2º) Com o protocolo ou recusa, registre na ANEEL no botão acima.`,
                        'Cole o texto pronto citando a REN ANEEL 1.000/2021.'
                    ]
                },
                p2: { nome: 'Consumidor.gov.br (Distribuidora)', url: 'https://www.consumidor.gov.br/pages/principal/?160000' },
                tels: [['ANEEL', '167'], ['Procon', '151']]
            },
            voo: {
                dest: `Companhia via Consumidor.gov.br (ANAC) ou Ouvidoria ANTT${alvo ? ` (${alvo})` : ''}`,
                p1: {
                    nome: 'Consumidor.gov.br (Canal Oficial Aéreas / ANAC)',
                    url: 'https://www.consumidor.gov.br/pages/principal/?160000',
                    passos: [
                        'Texto copiado e prazo salvo!',
                        `Para voo (Latam, Gol, Azul): busque "${alvo || 'a companhia aérea'}" no Consumidor.gov.br (canal monitorado pela ANAC). Para ônibus interestadual: use o botão da ANTT (166) abaixo.`,
                        'Cole o texto citando a Resolução ANAC 400/2016 e anexe cartão de embarque e recibos de gastos.'
                    ]
                },
                p2: { nome: 'ANTT — Ouvidoria Ônibus Interestadual', url: 'https://www.gov.br/antt/pt-br/canais_atendimento/ouvidoria' },
                tels: [['ANTT (Ônibus)', '166'], ['ANAC', '163']]
            },
            clt: {
                dest: `Ministério Público do Trabalho (MPT)${alvo ? ` — Empregador: ${alvo}` : ''}`,
                p1: {
                    nome: 'MPT — Formulário Oficial de Denúncia Trabalhista',
                    url: 'https://mpt.mp.br/pgt/servicos/servico-denuncie',
                    passos: [
                        'Texto copiado e registro salvo no seu aparelho.',
                        `Na página do MPT, selecione seu Estado (${uf || 'UF'}) e marque a opção de SIGILO se você ainda estiver trabalhando na empresa.`,
                        'Cole o relato com nome/CNPJ do empregador, datas e valores devidos.'
                    ]
                },
                p2: { nome: 'Fala.BR → Ministério do Trabalho (Fiscalização)', url: 'https://falabr.cgu.gov.br/web/home' },
                tels: [['Alô Trabalho (MTE)', '158']]
            },
            sus: {
                dest: `Ouvidoria-Geral do SUS (136) / ANS + Promotoria da Saúde${uf ? ` (MP-${uf})` : ''}`,
                p1: {
                    nome: 'Ouvidoria-Geral do SUS (Formulário Direto)',
                    url: 'https://ouvprod01.saude.gov.br/ouvidor/CadastroDemandaPortal.do',
                    passos: [
                        'Texto copiado e prazo salvo!',
                        'Se for SUS (UBS/Hospital/Remédio): cole direto no formulário da Ouvidoria do SUS que abriu (ou envie por e-mail em 1 toque ao Ministério Público acima!).',
                        'Se for Plano de Saúde privado: use o botão "ANS (Planos de Saúde)" abaixo para abrir uma NIP (resolve negativas em 5 a 10 dias úteis).'
                    ]
                },
                p2: { nome: 'ANS — Reclamar de Plano de Saúde (NIP)', url: 'https://www.gov.br/ans/pt-br/canais_atendimento/canais-de-atendimento-ao-consumidor' },
                tels: [['Ouvidoria SUS', '136'], ['ANS (Planos)', '0800-701-9656'], ['MP', '127']]
            },
            lgpd: {
                dest: `Encarregado de Dados (DPO) + ANPD & Não Me Perturbe${alvo ? ` (${alvo})` : ''}`,
                p1: {
                    nome: 'ANPD — Petição de Titular / Denúncia LGPD',
                    url: 'https://www.gov.br/anpd/pt-br/canais_atendimento',
                    passos: [
                        'Texto copiado e protocolo salvo!',
                        'Para cortar telemarketing de bancos e operadoras na hora: cadastre seu telefone no botão "Não Me Perturbe" abaixo.',
                        'Para exigir exclusão formal dos seus dados (art. 18 LGPD): envie à empresa pelo Consumidor.gov.br ou protocole Petição de Titular na ANPD.'
                    ]
                },
                p2: { nome: 'Não Me Perturbe (Bloquear Ligações)', url: 'https://www.naomeperturbe.com.br/' },
                tels: [['Procon', '151']]
            }
        };

        const cfg = REG_MAP[k] || REG_MAP.produto;
        destinatario = cfg.dest;
        portalPrincipal = cfg.p1;
        portalSecundario = cfg.p2 || null;
        (cfg.tels || []).forEach(([r, n]) => addTel(r, n));
        (cfg.ext || []).forEach(pair => extras.push(pair));

        if (k === 'sus') {
            if (cityInfo?.email) addEmail(`Ouvidoria Municipal (${mun})`, cityInfo.email);
            if (ufInfo.mpEmail) addEmail(`Promotoria da Saúde (MP-${uf})`, ufInfo.mpEmail);
            if (ufInfo.def) extras.push([`Defensoria Pública ${uf} (Urgência)`, ufInfo.def]);
        }
        return { destinatario, prazoTipo, assunto, emails, whatsapp, telefones, portalPrincipal, portalSecundario, extras, allowCustomCity: false, uf, mun };
    }

    // ==================== 3. EDUCAÇÃO & UNIVERSIDADES ====================
    if (mod === 'educacao') {
        const eduTipo = ctx.eduTipo || 'prof';
        const inst = String(ctx.inst || '').trim();
        prazoTipo = (eduTipo === 'verba' || eduTipo === 'auxilio') ? 'lai' : 'ouv';
        const det = detectEducationInstitutionTarget(inst, eduTipo, uf, mun);
        assunto = `[${prazoTipo === 'lai' ? 'LAI - Lei 12.527/2011' : 'Cobrança Educacional'}] ${det.sigla} — ${localStr}`;

        if (det.kind === 'federal') {
            destinatario = `Fala.BR (CGU/MEC) → Órgão: ${det.nomeCompleto || det.sigla}`;
            if (det.knownEmail) addEmail(`Ouvidoria / e-SIC ${det.sigla}`, det.knownEmail);
            portalPrincipal = {
                nome: `Fala.BR → Enviar direto para ${det.sigla}`,
                url: 'https://falabr.cgu.gov.br/web/home',
                passos: [
                    `Texto copiado e cronômetro legal de ${prazoTipo === 'lai' ? '20 dias (LAI)' : '30 dias (Ouvidoria)'} iniciado!`,
                    `No Fala.BR, toque em "${prazoTipo === 'lai' ? 'Acesso à Informação' : 'Reclamação / Ouvidoria'}" e no campo "Órgão destinatário" digite "${det.sigla}".`,
                    'Cole o texto pronto, envie e guarde o nº de protocolo (toda Reitoria Federal é obrigada por lei a responder no Fala.BR!).'
                ]
            };
            if (det.site) portalSecundario = { nome: `Portal Oficial ${det.sigla}`, url: det.site };
            addTel('Fala.BR (CGU)', '162');
        } else if (det.kind === 'privada') {
            destinatario = `Consumidor.gov.br / Procon + Supervisão MEC (Fala.BR) — ${det.sigla}`;
            portalPrincipal = {
                nome: 'Consumidor.gov.br (Contra Cobrança / Retenção de Documento)',
                url: 'https://www.consumidor.gov.br/pages/principal/?160000',
                passos: [
                    'Texto copiado e protocolo salvo!',
                    `Busque o grupo/faculdade "${inst || 'da instituição'}" no Consumidor.gov.br (ou acione o Procon no 151).`,
                    'Se retiveram histórico/diploma ou cobraram 1ª via de diploma (ilegal — Lei 9.870/99 art. 6º), denuncie também ao MEC (SERES) pelo botão Fala.BR abaixo!'
                ]
            };
            portalSecundario = { nome: 'Fala.BR → Denunciar ao MEC (SERES)', url: 'https://falabr.cgu.gov.br/web/home' };
            extras.push(['Consultar Regularidade no e-MEC', 'https://emec.mec.gov.br/']);
            addTel('Procon', '151');
            addTel('MEC', '0800-616161');
        } else if (det.kind === 'estadual') {
            destinatario = uf ? `Secretaria Estadual de Educação (Ouvidoria ${uf}) + Promotoria da Educação (MP-${uf})` : 'Ouvidoria Estadual de Educação + Ministério Público';
            if (ufInfo.mpEmail) addEmail(`Promotoria da Educação (MP-${uf})`, ufInfo.mpEmail);
            if (ufInfo.mpWa) whatsapp = { rotulo: `WhatsApp Ouvidoria MP-${uf}`, num: ufInfo.mpWa };
            portalPrincipal = {
                nome: ufInfo.govOuv ? `Ouvidoria do Estado de ${uf} (SEDUC)` : `Fala.BR / Ouvidoria Estadual ${uf || ''}`.trim(),
                url: ufInfo.govOuv || ufInfo.gov || 'https://falabr.cgu.gov.br/web/home',
                passos: [
                    `Texto copiado e prazo de ${prazoTipo === 'lai' ? '20 dias' : '30 dias'} iniciado!`,
                    `Registre na Ouvidoria Estadual selecionando a Secretaria de Educação (SEDUC), ou toque em "✉️ Enviar por E-mail ao MP-${uf || 'Estadual'}" acima para acionar a Promotoria da Educação.`,
                    'Cole o texto com o nome da escola/turma e salve o protocolo.'
                ]
            };
            addTel('Ministério Público', '127');
        } else {
            // Rede Municipal / Geral
            allowCustomCity = Boolean(uf && mun);
            destinatario = mun && uf
                ? `Secretaria / Ouvidoria Municipal de ${mun} + Promotoria da Educação (MP-${uf})`
                : 'Secretaria Municipal de Educação + Ministério Público';
            if (cityInfo?.email) addEmail(`Ouvidoria Prefeitura de ${mun}`, cityInfo.email);
            if (ufInfo.mpEmail) addEmail(`Promotoria da Educação (MP-${uf})`, ufInfo.mpEmail);
            if (cityInfo?.wa) whatsapp = { rotulo: `WhatsApp Oficial Ouvidoria ${mun}`, num: cityInfo.wa };
            portalPrincipal = {
                nome: cityInfo?.url ? `Ouvidoria Municipal de ${mun}` : (ufInfo.mpOuv ? `Ouvidoria MP-${uf} (Educação)` : 'Fala.BR (Ouvidorias Públicas)'),
                url: cityInfo?.url || ufInfo.mpOuv || ufInfo.mp || 'https://falabr.cgu.gov.br/web/home',
                passos: [
                    `Texto copiado e prazo de ${prazoTipo === 'lai' ? '20 dias' : '30 dias'} iniciado!`,
                    cityInfo?.email || ufInfo.mpEmail
                        ? 'Toque em "✉️ Enviar por E-mail em 1 Toque" acima para despachar direto à Ouvidoria / Promotoria da Educação já preenchido!'
                        : 'Protocole na Ouvidoria da Prefeitura ou na Promotoria da Educação do Ministério Público.',
                    'Informe sempre o nome exato da escola/creche e a série afetada.'
                ]
            };
            addTel('Ministério Público', '127');
            addTel('MEC / FNDE', '0800-616161');
        }
        return { destinatario, prazoTipo, assunto, emails, escalationEmails, whatsapp, telefones, portalPrincipal, portalSecundario, extras, allowCustomCity, uf, mun };
    }

    // ==================== 4. CONVIVÊNCIA & POSTURAS URBANAS ====================
    const convTipo = ctx.convTipo || 'barulho';
    const isPublico = convTipo === 'lixo' || convTipo === 'rua' || convTipo === 'abaixo';
    if (isPublico) {
        allowCustomCity = Boolean(uf && mun);
        prazoTipo = 'ouv';
        const rotuloTema = convTipo === 'lixo' ? 'Fiscalização de Posturas / Limpeza Urbana' : convTipo === 'rua' ? 'Manutenção Viária / Iluminação Pública' : 'Abaixo-Assinado Comunitário';
        assunto = `[${rotuloTema}] Solicitação de Providências — ${localStr}`;
        destinatario = mun && uf
            ? `Ouvidoria / Fiscalização de Posturas de ${mun}${convTipo === 'abaixo' ? ` + Câmara e MP-${uf}` : ''}`
            : 'Ouvidoria / Secretaria de Obras e Posturas da Prefeitura';

        if (cityInfo?.email) addEmail(`Ouvidoria Prefeitura de ${mun}`, cityInfo.email);
        if (convTipo === 'abaixo' && ufInfo.mpEmail) addEmail(`Cópia ao MP-${uf}`, ufInfo.mpEmail);
        if (cityInfo?.wa) whatsapp = { rotulo: `WhatsApp Oficial Ouvidoria ${mun}`, num: cityInfo.wa };
        if (cityInfo?.tel) addTel(`Ouvidoria ${mun}`, cityInfo.telLabel || cityInfo.tel);
        if (convTipo === 'abaixo') addTel('Ministério Público', '127');

        portalPrincipal = {
            nome: cityInfo?.url ? `Ouvidoria da Prefeitura de ${mun}` : 'Fala.BR / Ouvidoria Municipal',
            url: cityInfo?.url || 'https://falabr.cgu.gov.br/web/home',
            passos: [
                'Texto copiado e protocolo salvo em Meus Protocolos (prazo de 30 dias da Lei 13.460/2017).',
                cityInfo?.email || cityInfo?.wa
                    ? `Envie direto em 1 toque pelo E-mail ou WhatsApp Oficial da Ouvidoria de ${mun} nos botões acima (anexe foto do local!).`
                    : 'Abra a Ouvidoria da Prefeitura, escolha "Posturas / Obras / Limpeza Urbana", cole o texto e anexe foto com ponto de referência.',
                convTipo === 'abaixo'
                    ? 'No abaixo-assinado, imprima em PDF para colher assinaturas ou protocole a lista digital na Prefeitura, Câmara e MP.'
                    : 'Guarde o número de protocolo: se a prefeitura ignorar por 30 dias, encaminhe ao MP.'
            ]
        };
        return { destinatario, prazoTipo, assunto, emails, whatsapp, telefones, portalPrincipal, portalSecundario: null, extras, allowCustomCity, uf, mun };
    }

    // Aviso interpessoal (vizinho, síndico, garagem, pet, obra vizinha)
    prazoTipo = '';
    destinatario = convTipo === 'cond'
        ? 'Síndico / Administradora / Livro de Ocorrências do Condomínio'
        : '1º Contato Direto Amigável (Vizinho / Síndico) • Se persistir: Posturas da Prefeitura ou 190';
    addTel('PM (Flagrante / Abuso)', '190');
    if (convTipo === 'pet') addTel('Polícia Civil (Maus-Tratos)', '197');
    if (cityInfo?.wa) whatsapp = { rotulo: `Escalar p/ WhatsApp Ouvidoria ${mun} (Posturas)`, num: cityInfo.wa };
    if (cityInfo?.email) addEmail(`Escalar p/ Ouvidoria Prefeitura (${mun})`, cityInfo.email);
    return {
        destinatario,
        prazoTipo,
        assunto: `Registro de Ocorrência de Convivência — ${localStr}`,
        emails,
        whatsapp,
        telefones,
        portalPrincipal: null,
        portalSecundario: null,
        extras,
        allowCustomCity: false,
        uf,
        mun,
        dicaInterpessoal: 'Mande primeiro pelo botão verde de WhatsApp abaixo de forma calma e focada no fato (isso resolve a maioria dos casos e serve de prova de boa-fé caso precise acionar o Síndico, a Fiscalização de Posturas ou o 190).'
    };
}

function openConfigCityChannelModal(uf, mun, onSaved) {
    if (!uf || !mun) {
        showToast('Selecione seu Estado (UF) e Cidade no topo primeiro.');
        return;
    }
    const key = cityChannelKey(uf, mun);
    const cur = getCityChannelInfo(uf, mun) || {};
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`ouvidoria e-sic prefeitura "${mun}" "${uf}" email telefone`)}`;

    modalSeq++;
    $('modalTitle').textContent = `⚙️ Ouvidoria de ${mun}/${uf}`;
    $('modalSub').textContent = 'Salve uma única vez o contato oficial da sua prefeitura para enviar reclamações municipais em 1 toque (fica salvo no seu aparelho).';
    $('modalBody').innerHTML = `
        <div class="btn-wrap" style="margin-top:0; margin-bottom:10px;">
            <a class="btn-link" href="${esc(searchUrl)}" target="_blank" rel="noopener noreferrer">🔎 Pesquisar contato oficial da Ouvidoria de ${esc(mun)} ↗</a>
        </div>
        <input type="email" id="cfgCityEmail" value="${esc(cur.email || '')}" placeholder="E-mail da Ouvidoria / e-SIC (ex: ouvidoria@cidade.gov.br)">
        <input type="url" id="cfgCityUrl" value="${esc(cur.url || '')}" placeholder="Link direto da Ouvidoria / e-SIC (https://...)">
        <input type="tel" id="cfgCityWa" value="${esc(cur.wa || '')}" placeholder="WhatsApp oficial da Ouvidoria c/ DDD (opcional)">
        <div class="btn-row">
            <button id="btnSaveCityCh">💾 Salvar canal da cidade</button>
            ${cur.isCustom ? '<button class="danger" id="btnClearCityCh" style="flex:0.55;">Restaurar</button>' : ''}
        </div>
    `;
    const saveBtn = document.getElementById('btnSaveCityCh');
    if (saveBtn) {
        saveBtn.onclick = () => {
            const em = cleanEmailAddr(document.getElementById('cfgCityEmail')?.value || '');
            const url = safeUrl(document.getElementById('cfgCityUrl')?.value || '');
            const wa = String(document.getElementById('cfgCityWa')?.value || '').replace(/\D/g, '');
            if (!em && !url && !wa) {
                delete customCityChannels[key];
            } else {
                customCityChannels[key] = {
                    nome: `Ouvidoria Municipal de ${mun}`,
                    email: em,
                    url,
                    wa
                };
            }
            lsSetJSON('cid_canais_custom', customCityChannels);
            closeModal();
            showToast(`✅ Canal de ${mun}/${uf} salvo para envio em 1 toque!`);
            if (typeof onSaved === 'function') onSaved();
            refreshAllDispatchCards();
        };
    }
    const clearBtn = document.getElementById('btnClearCityCh');
    if (clearBtn) {
        clearBtn.onclick = () => {
            delete customCityChannels[key];
            lsSetJSON('cid_canais_custom', customCityChannels);
            closeModal();
            showToast('Canal restaurado ao padrão.');
            if (typeof onSaved === 'function') onSaved();
            refreshAllDispatchCards();
        };
    }
    openModalUI();
}

function renderDirectDispatchCard(boxEl, plan, opts = {}) {
    if (!boxEl || !plan) return;
    const boxKey = boxEl.id || 'modalDispatch';
    const getTxt = typeof opts.getText === 'function' ? opts.getText : () => '';
    const protLabel = opts.protLabel || plan.assunto || 'Reclamação Cidadã';
    const prazoBadge = plan.prazoTipo === 'lai' ? '⏱️ Prazo LAI: 20+10d' : plan.prazoTipo === 'ouv' ? '⏱️ Prazo: 30d' : '💬 Aviso Direto';

    const primaryBtns = [];

    // 1. E-mail Direto Já Preenchido (1 Toque!)
    if (plan.emails.length > 0) {
        const allAddrs = plan.emails.map(e => e.email);
        const labelDest = plan.emails.length === 1
            ? `${plan.emails[0].rotulo} (${plan.emails[0].email})`
            : `${plan.emails.map(e => e.rotulo).join(' + ')}`;

        const actMail = regAction(async () => {
            const txt = getTxt();
            await copiar(txt);
            if (plan.prazoTipo) {
                activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
            }
            const href = buildDirectMailtoUrl(allAddrs, plan.assunto, txt);
            if (href) abrirMailtoMobile(href);
            showToast('✉️ Abrindo seu e-mail já preenchido + prazo ativado!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });

        const actGmail = regAction(async () => {
            const txt = getTxt();
            await copiar(txt);
            if (plan.prazoTipo) {
                activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
            }
            const gUrl = buildDirectGmailUrl(allAddrs, plan.assunto, txt);
            if (gUrl) window.open(gUrl, '_blank', 'noopener,noreferrer');
            showToast('🌐 Abrindo Gmail já preenchido + prazo ativado!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });

        primaryBtns.push(`<button class="dispatch-btn-mail" data-act="${actMail}">✉️ Enviar por E-mail em 1 Toque → ${esc(labelDest)}</button>`);

        // Se houver mais de 1 e-mail oficial (ex.: Prefeitura + MP + TCE), oferece também envio individual + Gmail Web
        if (plan.emails.length > 1) {
            const indivBtns = plan.emails.map(e => {
                const actOne = regAction(async () => {
                    const txt = getTxt();
                    await copiar(txt);
                    if (plan.prazoTipo) activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
                    abrirMailtoMobile(buildDirectMailtoUrl([e.email], plan.assunto, txt));
                    renderDirectDispatchCard(boxEl, plan, opts);
                });
                return `<button class="outline" style="font-size:11.5px; padding:7px 9px;" data-act="${actOne}">✉️ Só ${esc(e.rotulo)}</button>`;
            }).join('');
            primaryBtns.push(`<div class="btn-row" style="margin:0;">${indivBtns}<button class="outline" style="font-size:11.5px; padding:7px 9px;" data-act="${actGmail}">🌐 Gmail Web</button></div>`);
        } else {
            primaryBtns.push(`<button class="outline" style="font-size:12px; padding:8px 10px;" data-act="${actGmail}">🌐 Enviar pelo Gmail Web (${esc(plan.emails[0].email)})</button>`);
        }
    }

    // 2. WhatsApp Oficial da Ouvidoria (1 Toque!)
    if (plan.whatsapp && plan.whatsapp.num) {
        const actWa = regAction(async () => {
            const txt = getTxt();
            await copiar(txt);
            if (plan.prazoTipo) {
                activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
            }
            window.open(buildDirectWaUrl(plan.whatsapp.num, txt), '_blank', 'noopener,noreferrer');
            showToast('📲 Abrindo WhatsApp Oficial da Ouvidoria + prazo salvo!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });
        primaryBtns.push(`<button class="wa" data-act="${actWa}">📲 ${esc(plan.whatsapp.rotulo)} (Já Preenchido)</button>`);
    }

    // 3. Portal Oficial Direto (1 Toque: Copia + Salva Prazo + Abre Formulário Exato)
    if (plan.portalPrincipal && safeUrl(plan.portalPrincipal.url)) {
        const p1 = plan.portalPrincipal;
        const actPortal = regAction(async () => {
            const txt = getTxt();
            const ok = await copiar(txt);
            if (plan.prazoTipo) {
                activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
            }
            window.open(safeUrl(p1.url), '_blank', 'noopener,noreferrer');
            showToast(ok ? '🚀 Texto copiado e prazo ativado! Agora é só colar no formulário.' : '🚀 Formulário aberto e prazo ativado!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });
        primaryBtns.push(`<button class="dispatch-btn-portal" data-act="${actPortal}">🚀 Copiar + Abrir ${esc(p1.nome)} ↗</button>`);
    }

    if (plan.portalSecundario && safeUrl(plan.portalSecundario.url)) {
        const p2 = plan.portalSecundario;
        const actP2 = regAction(async () => {
            const txt = getTxt();
            await copiar(txt);
            if (plan.prazoTipo) {
                activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
            }
            window.open(safeUrl(p2.url), '_blank', 'noopener,noreferrer');
            showToast('📋 Texto copiado + canal alternativo aberto!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });
        primaryBtns.push(`<button class="outline" style="font-size:12px; padding:8px 10px;" data-act="${actP2}">📋 Copiar + Abrir ${esc(p2.nome)} ↗</button>`);
    }

    // 4. Escalonamento separado para MP / TCE (quando o pedido principal é LAI/Ouvidoria ao executor, evitando ruído de mandar os 3 no mesmo Para:)
    if (Array.isArray(plan.escalationEmails) && plan.escalationEmails.length) {
        const escBtns = plan.escalationEmails.map(e => {
            const actEsc = regAction(async () => {
                const txt = getTxt();
                await copiar(txt);
                if (plan.prazoTipo) activeDispatchedProt[boxKey] = registrarEnvioDireto(protLabel, txt, plan.prazoTipo);
                abrirMailtoMobile(buildDirectMailtoUrl([e.email], plan.assunto, txt));
                showToast(`⚖️ Abrindo e-mail para ${e.rotulo} (inclua identificação completa se o TCE/MP pedir)`);
                renderDirectDispatchCard(boxEl, plan, opts);
            });
            return `<button class="outline" style="font-size:11.5px; padding:7px 9px;" data-act="${actEsc}">⚖️ ${esc(e.rotulo)}</button>`;
        }).join('');
        primaryBtns.push(`<div class="metric-note" style="margin-top:2px;">Se a Prefeitura ignorar ou negar (ou se quiser enviar cópia separada ao controle externo):</div><div class="btn-row" style="margin:0;">${escBtns}</div>`);
    }

    // Barra pós-disparo para salvar o nº do protocolo sem trocar de tela
    let protInlineHtml = '';
    const savedIdx = activeDispatchedProt[boxKey];
    if (savedIdx != null && cobrancas[savedIdx]) {
        const curProt = cobrancas[savedIdx].prot || '';
        const actSaveProt = regAction(() => {
            const inp = boxEl.querySelector('.js-inline-prot-in');
            if (!inp || !cobrancas[savedIdx]) return;
            cobrancas[savedIdx].prot = inp.value.trim();
            lsSetJSON('cid_cob', cobrancas);
            renderMinhasCob();
            showToast('✅ Número de protocolo salvo em Meus Protocolos!');
            renderDirectDispatchCard(boxEl, plan, opts);
        });
        protInlineHtml = `
            <div class="dispatch-prot-inline">
                <strong>✅ Cronômetro legal ativado em Meus Protocolos!</strong>${curProt ? ` Protocolo salvo: <code>${esc(curProt)}</code>` : ' Assim que o site/e-mail gerar o número do protocolo, cole aqui:'}
                <div class="btn-row" style="margin-top:5px; margin-bottom:0;">
                    <input type="text" class="js-inline-prot-in" value="${esc(curProt)}" placeholder="Nº do protocolo recebido (opcional)" style="margin:0; flex:1;">
                    <button style="width:auto; margin:0; padding:7px 12px; font-size:12px;" data-act="${actSaveProt}">Salvar nº</button>
                </div>
            </div>
        `;
    }

    // Roteiro guiado de 3 passos (elimina a dúvida de onde clicar lá dentro)
    let stepsHtml = '';
    if (plan.portalPrincipal && Array.isArray(plan.portalPrincipal.passos) && plan.portalPrincipal.passos.length) {
        stepsHtml = `
            <div class="dispatch-steps">
                <strong>🧭 Roteiro sem erro (3 passos):</strong>
                <ol>${plan.portalPrincipal.passos.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
            </div>
        `;
    } else if (plan.dicaInterpessoal) {
        stepsHtml = `<div class="dispatch-steps">${esc(plan.dicaInterpessoal)}</div>`;
    }

    // Chips inferiores: Telefones 1-toque + Links auxiliares de verificação + Configurar Ouvidoria da Cidade
    const metaChips = [];
    plan.telefones.forEach(t => {
        metaChips.push(`<a class="btn-link" href="tel:${esc(t.num)}">📞 ${esc(t.rotulo)}: ${esc(t.display)}</a>`);
    });
    plan.extras.forEach(([lbl, u]) => {
        const su = safeUrl(u);
        if (su) metaChips.push(`<a class="btn-link" href="${esc(su)}" target="_blank" rel="noopener noreferrer">🔎 ${esc(lbl)} ↗</a>`);
    });
    if (plan.allowCustomCity && plan.uf && plan.mun) {
        const hasCityCh = Boolean(getCityChannelInfo(plan.uf, plan.mun)?.email);
        const actCfg = regAction(() => openConfigCityChannelModal(plan.uf, plan.mun));
        metaChips.push(`<button class="outline" data-act="${actCfg}">⚙️ ${hasCityCh ? `Editar Ouvidoria de ${esc(plan.mun)}` : `Salvar e-mail da Ouvidoria de ${esc(plan.mun)}`}</button>`);
    }

    boxEl.innerHTML = `
        <div class="dispatch-card">
            <div class="dispatch-head">
                <div>
                    <div class="dispatch-kicker">🚀 Envio Fácil em 1 Toque — Para quem mandar:</div>
                    <div class="dispatch-target">${esc(plan.destinatario)}</div>
                </div>
                <span class="badge">${esc(prazoBadge)}</span>
            </div>
            ${protInlineHtml}
            ${primaryBtns.length ? `<div class="dispatch-grid">${primaryBtns.join('')}</div>` : ''}
            ${stepsHtml}
            ${metaChips.length ? `<div class="btn-wrap" style="margin-top:4px;">${metaChips.join('')}</div>` : ''}
        </div>
    `;
}

// ==================== CONECTORES DOS 5 GERADORES DO APP ====================
function renderPoliticaDispatch() {
    const box = $('cCanaisBox');
    if (!box) return;
    const esf = $('cEsf')?.value || 'm';
    const tipo = $('cTipo')?.value || 'lai';
    const temaKey = $('cTema')?.value || 's';
    const temaNome = P_TEMAS[temaKey]?.nome || 'Fiscalização';
    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    const munId = munMap[mun] || '';
    const refLinks = [];
    if (munId) refLinks.push(['Verbas Federais na Cidade (CGU)', `https://portaldatransparencia.gov.br/localidades/${munId}`]);

    const plan = resolveComplaintTargets({ mod: 'politica', esf, tipo, temaNome, uf, mun, refLinks });
    const local = esf === 'n' ? 'Brasil' : (mun || uf || 'Local');
    renderDirectDispatchCard(box, plan, {
        getText: () => $('cTxt')?.value || '',
        protLabel: `${temaNome} • ${local} (${tipo.toUpperCase()})`
    });
}

function renderDireitosDispatch() {
    const box = $('dirCanaisBox');
    if (!box) return;
    const dirModel = $('dirModel')?.value || 'sva';
    const alvo = ($('dirAlvo')?.value || '').trim();
    const mNome = DIR_MODELS[dirModel]?.nome || 'Direitos';
    const plan = resolveComplaintTargets({ mod: 'direitos', dirModel, alvo });
    renderDirectDispatchCard(box, plan, {
        getText: () => $('dirTxt')?.value || '',
        protLabel: `Direitos • ${alvo || mNome}`
    });
}

function renderEducacaoDispatch() {
    const box = $('eduDispatchBox');
    if (!box) return;
    const eduTipo = $('eduTipo')?.value || 'prof';
    const inst = ($('eduInst')?.value || '').trim();
    const plan = resolveComplaintTargets({ mod: 'educacao', eduTipo, inst });
    renderDirectDispatchCard(box, plan, {
        getText: () => $('eduTxt')?.value || '',
        protLabel: `Educação • ${inst || 'Ensino'}`
    });
}

function renderConvivenciaDispatch() {
    const box = $('convDispatchBox');
    if (!box) return;
    const convTipo = $('convTipo')?.value || 'barulho';
    const local = ($('convLocal')?.value || '').trim() || ($('gMun')?.value || 'Comunidade');
    const plan = resolveComplaintTargets({ mod: 'convivencia', convTipo });
    renderDirectDispatchCard(box, plan, {
        getText: () => $('convTxt')?.value || '',
        protLabel: `Comunidade • ${local}`
    });
}

function renderAuditoriaCampoDispatch() {
    const box = $('fieldLinksBox');
    if (!box) return;
    const sec = FIELD_SECTORS[currentFieldSector] || FIELD_SECTORS.obras;
    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    const munId = munMap[mun] || '';
    const marcados = sec.flags.filter(([id]) => fieldChecked[id]);
    // Se marcou 2+ indícios ou crime/cobrança por fora/fracionamento, prioriza MP/TCE direto; caso contrário, LAI + cópia MP/TCE
    const grave = marcados.length >= 2 || fieldChecked.sa_cobranca || fieldChecked.ct_frac || fieldChecked.ob_inacabada;
    const refLinks = [];
    if (currentFieldSector === 'saude') refLinks.push(['CNES (Conferir Escala Médica)', 'https://cnes.datasus.gov.br/']);
    if (currentFieldSector === 'educ') refLinks.push(['QEdu (Censo e Notas da Escola)', 'https://qedu.org.br/']);
    if (currentFieldSector === 'obras' || currentFieldSector === 'contratos') {
        refLinks.push(['PNCP (Contratos Nacionais)', 'https://pncp.gov.br/app/editais']);
        if (munId) refLinks.push(['Verbas Federais (CGU)', `https://portaldatransparencia.gov.br/localidades/${munId}`]);
    }
    const local = ($('fieldLocal')?.value || '').trim() || (mun || 'Local');
    const plan = resolveComplaintTargets({
        mod: 'auditoria',
        esf: 'm',
        tipo: grave ? 'mp' : 'lai',
        temaNome: `Auditoria Cidadã (${sec.nome})`,
        uf,
        mun,
        refLinks
    });
    renderDirectDispatchCard(box, plan, {
        getText: () => $('fieldTxt')?.value || '',
        protLabel: `Auditoria • ${sec.nome.split(' ')[0]} (${local})`
    });
}

function refreshAllDispatchCards() {
    renderPoliticaDispatch();
    renderDireitosDispatch();
    renderEducacaoDispatch();
    renderConvivenciaDispatch();
    renderAuditoriaCampoDispatch();
}

// Modal de Despacho Rápido em 1 Toque (usado direto nos cartões do Radar de Inconsistências e Verificador de Contratos sem forçar troca de aba!)
function openQuickDispatchModal(spec = {}) {
    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    const esf = spec.esf || 'm';
    const tipo = spec.tipo || 'mp';
    const temaKey = spec.temaCob || 'o';
    const p = P_TEMAS[temaKey] || P_TEMAS.o;
    const local = esf === 'n' ? 'Brasil' : esf === 'e' ? (uf || '[Seu Estado]') : (mun && uf ? `${mun}/${uf}` : '[Sua Cidade/UF]');
    const sig = getSignatureLine(true);

    const cab = tipo === 'mp'
        ? `Ao Ministério Público / Tribunal de Contas (${Q_ESF[esf].fisc}) - ${local},`
        : `À autoridade responsável (${Q_ESF[esf].quem}) - ${local},`;
    const corpoLei = tipo === 'mp'
        ? `Apresento notícia de fato / representação cidadã sobre ${p.nome} (responsabilidade: ${Q_ESF[esf].quem}), solicitando apuração quanto aos dados oficiais abaixo:`
        : `Com base na Lei de Acesso à Informação (Lei 12.527/2011), solicito resposta formal no prazo legal de até 20 dias sobre ${p.nome}:`;

    const textoInicial = spec.textoPronto || [
        cab,
        '',
        corpoLei,
        '',
        spec.fato ? `• Fato apurado em bases públicas oficiais: ${spec.fato}` : '',
        spec.pergunta ? `• Pedido / Questão objetiva: ${spec.pergunta}` : p.q,
        '',
        `Base legal de referência: ${p.base}`,
        '',
        sig
    ].filter(x => x !== null && x !== undefined).join('\n').replace(/\n{3,}/g, '\n\n');

    modalSeq++;
    $('modalTitle').textContent = spec.tituloModal || '🚀 Enviar Cobrança / Denúncia em 1 Toque';
    $('modalSub').textContent = 'Revise se quiser e envie direto por E-mail já preenchido, WhatsApp oficial da Ouvidoria ou Formulário do Órgão.';
    $('modalBody').innerHTML = `
        <textarea class="js-quick-dispatch-txt" rows="8" aria-label="Texto pronto para envio">${esc(textoInicial)}</textarea>
        <div class="js-quick-dispatch-box"></div>
    `;
    const modalBoxEl = document.querySelector('#modalBody .js-quick-dispatch-box');
    const getModalTxt = () => document.querySelector('#modalBody .js-quick-dispatch-txt')?.value || textoInicial;
    const plan = resolveComplaintTargets({
        mod: 'auditoria',
        esf,
        tipo,
        temaNome: spec.temaNome || p.nome,
        uf,
        mun
    });
    renderDirectDispatchCard(modalBoxEl, plan, {
        getText: getModalTxt,
        protLabel: spec.protLabel || `${p.nome} • ${mun || uf || 'Fiscalização'} (${tipo.toUpperCase()})`
    });
    openModalUI();
}

// ==================== BOOT GLOBAL DO APLICATIVO ====================
setPolGuia('mun', document.querySelector('#polGuiaPills .pill-btn'));
setDirCat('consumidor', document.querySelector('#dirPills .pill-btn'));
montaDireito();
montaConvivencia();
renderEduLinks();
montaEducacao();
renderEduChecklist();
renderCuidadosChecklist();
renderMural();
renderFieldChecklist();
montaAuditoriaCampo();
runContractVerifier();
renderEconFlowGuide();
updateOnboardHint();
getOrgaosUf().then(() => refreshAllDispatchCards());
getIesUf().then(() => renderEducacaoDispatch());
if (typeof renderRadarCanetadas === 'function') renderRadarCanetadas();
const initHash = (location.hash || '').replace(/^#/, '');
openModule(MOD_TITLES[initHash] ? initHash : 'home', true);

if ('serviceWorker' in navigator && /^https?:$/i.test(location.protocol)) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

init();
