// ==================== 7. ABA COBRAR + PRAZOS + .ICS + BACKUP ====================
const Q_ESF = {
    m: { quem: 'Prefeito(a) e Secretaria Municipal', fisc: 'Câmara de Vereadores, TCE e MP Estadual' },
    e: { quem: 'Governador(a) e Secretaria Estadual', fisc: 'Assembleia Legislativa, TCE e MP Estadual' },
    n: { quem: 'Presidência e Ministério responsável', fisc: 'Congresso Nacional, TCU e MP Federal' }
};
const P_TEMAS = {
    s: {
        nome: 'Saúde',
        base: 'Piso mínimo: 15% municípios e 12% estados (LC 141/2012).',
        q: '1. Execução orçamentária em saúde: valores empenhados, liquidados e pagos no último exercício encerrado, percentual apurado frente ao piso constitucional e link/identificador do demonstrativo (RREO/SIOPS);\n2. Filas de espera (consultas, exames e cirurgias): quantidade total de pacientes aguardando, discriminada por especialidade/procedimento, unidade/regulador, tempo médio e tempo máximo de espera;\n3. Estoque de medicamentos básicos (REMUME/atenção primária): relação dos itens com status atual (em estoque, abaixo do mínimo ou zerado) e data do último inventário.'
    },
    d: {
        nome: 'Educação',
        base: 'Piso mínimo: 25% municípios/estados e 18% União (Art. 212 CF) e 70% FUNDEB (Art. 212-A CF).',
        q: '1. Execução orçamentária em MDE e FUNDEB: valores empenhados, liquidados e pagos no último exercício, percentuais apurados no SIOPE/RREO e saldo remanescente;\n2. Vagas e quadro docente: fila atual de espera por creche/escola (por bairro/etapa) e déficit atual de professores efetivos versus temporários;\n3. Infraestrutura e contratos: lista de unidades com obras, reformas ou climatização pendentes, com número de contrato, valor pago e prazo previsto.'
    },
    a: {
        nome: 'Saneamento e Esgoto',
        base: 'Marco Legal do Saneamento (Lei 14.026/2020 — metas 99% água e 90% esgoto) e Art. 225 CF.',
        q: '1. Cobertura atual e déficit por bairro: índices oficiais de atendimento de água tratada, coleta e tratamento de esgoto;\n2. Obras e investimentos contratados: relação dos contratos de expansão de rede (nº do contrato, empresa, valor original, aditivos, valor pago e percentual físico executado);\n3. Cronograma de universalização e metas contratuais pactuadas com a concessionária/autarquia (SNIS/SINISA).'
    },
    o: {
        nome: 'Orçamento e Obras',
        base: 'Transparência obrigatória (LC 101/2000, art. 48) e Lei de Licitações (Lei 14.133/2021).',
        q: '1. Obras paralisadas ou atrasadas: relação completa com objeto, localização, nº do contrato, CNPJ da empresa executora, valor original, soma de aditivos, valor já liquidado/pago e motivo oficial da paralisação (art. 115, § 5º da Lei 14.133/2021);\n2. Dispensas e inexigibilidades dos últimos 12 meses: relação por objeto/fornecedor com valor acumulado no exercício;\n3. Novo cronograma físico-financeiro de entrega e identificação do fiscal de cada contrato.'
    },
    f: {
        nome: 'Folha de Pessoal e Comissionados (LRF)',
        base: 'Lei de Responsabilidade Fiscal (LC 101/2000, arts. 19 a 23 — teto de 54% da RCL na Prefeitura e 49% no Estado) e Art. 37 CF.',
        q: '1. Despesa Total com Pessoal (DTP) e Receita Corrente Líquida (RCL): percentual apurado no último RGF/SICONFI e demonstrativo detalhado;\n2. Quadro de pessoal ativo: quantitativo discriminado entre servidores efetivos, temporários e cargos em comissão/funções de confiança;\n3. Relação nominal e link direto no Portal da Transparência contendo cargo, lotação física, ato de nomeação e remuneração bruta.'
    },
    p: {
        nome: 'Segurança Pública',
        base: 'Polícias Civil/Militar (Estado), PF/PRF (União), Guarda Municipal (Município) — Art. 144 CF.',
        q: '1. Efetivo operacional ativo na região (previsto versus lotado) e distribuição por turno/batalhão ou guarda;\n2. Execução orçamentária em segurança (empenhado, liquidado e pago no último exercício) em equipamentos, viaturas e videomonitoramento;\n3. Indicadores trimestrais de ocorrências e plano de ação preventivo para os pontos críticos.'
    },
    t: {
        nome: 'Transporte e Mobilidade',
        base: 'Política Nacional de Mobilidade Urbana (Lei 12.587/2012) e Lei de Concessões (Lei 8.987/1995).',
        q: '1. Planilha tarifária e subsídios públicos: composição do custo da tarifa e valores totais repassados à(s) operadora(s) nos últimos 12 meses;\n2. Frota e cumprimento de horários: idade média da frota, percentual de viagens cumpridas/atrasadas e veículos com acessibilidade PCD operante;\n3. Relação de autuações/glosas aplicadas por descumprimento contratual no último exercício.'
    }
};

function chaveCob() {
    return [$('cEsf').value, $('cTipo').value, $('cTema').value, $('gUf').value, $('gMun').value].join('|');
}
$('cTxt').oninput = () => { rascunhos[chaveCob()] = $('cTxt').value; };

function montaCobranca() {
    const esf = Q_ESF[$('cEsf')?.value] ? $('cEsf').value : 'm';
    const tipo = $('cTipo')?.value || 'lai';
    const p = P_TEMAS[$('cTema')?.value] || P_TEMAS.s;
    const uf = $('gUf').value, mun = $('gMun').value;
    const local = esf === 'n' ? 'Brasil' : esf === 'e' ? (uf || '[Seu Estado]') : (mun && uf ? `${mun}/${uf}` : '[Sua Cidade/UF]');
    const dadosExtra = (esf === 'm' && cityDiag.resumo) ? `\n\nDados oficiais de referência (IBGE): ${cityDiag.resumo}.` : '';

    $('cQuemBox').innerHTML = `<div class="insight"><strong>Quem executa:</strong> ${Q_ESF[esf].quem}<br><strong>Quem fiscaliza:</strong> ${Q_ESF[esf].fisc}<br>${p.base}</div>`;

    const sig = getSignatureLine(true);
    const hojeBr = new Date().toLocaleDateString('pt-BR');
    let txt = '';
    if (tipo === 'lai') {
        txt = `À autoridade responsável (${Q_ESF[esf].quem}) - ${local},\n\nCom base na Lei de Acesso à Informação (Lei nº 12.527/2011), solicito os seguintes dados sobre ${p.nome} em formato aberto/estruturado (planilha CSV/XLSX ou PDF pesquisável — art. 8º, § 3º, III), com indicação expressa da data de corte (posição mais recente disponível até ${hojeBr}):\n\n${p.q}${dadosExtra}\n\nSolicito resposta no prazo legal de até 20 dias (prorrogáveis por mais 10 mediante justificativa expressa, art. 11). Em caso de negativa, parcial ou total, peço a fundamentação legal e a indicação da instância recursal (arts. 11, § 4º e 15).\n\n${sig}`;
    } else if (tipo === 'ouv') {
        txt = `À Ouvidoria (${Q_ESF[esf].quem}) - ${local},\n\nCom base na Lei nº 13.460/2017 (Código de Defesa do Usuário de Serviços Públicos), registro reclamação/pedido de providências sobre ${p.nome}:\n\n${p.q}${dadosExtra}\n\nSituação observada: (descreva local, data e fato objetivo)\n\nSolicito número de protocolo e resposta conclusiva no prazo legal de 30 dias (art. 16).\n\n${sig}`;
    } else {
        txt = `Ao Ministério Público / Tribunal de Contas (${Q_ESF[esf].fisc}) - ${local},\n\nApresento notícia de fato / representação cidadã sobre ${p.nome} (órgão fiscalizado: ${Q_ESF[esf].quem}), solicitando apuração quanto aos pontos abaixo:\n\n${p.q}${dadosExtra}\n\nFatos/protocolo anterior: (descreva evidências ou protocolo LAI sem resposta)\n\n${sig}`;
    }
    $('cTxt').value = rascunhos[chaveCob()] ?? txt;
    if (typeof renderPoliticaDispatch === 'function') renderPoliticaDispatch();
}

function addCob(nome, txt, tipo = '') {
    if (cobrancas.some(c => c.txt === txt)) return false;
    cobrancas.unshift({ nome, txt, tipo, data: Date.now(), envio: null, prot: '', ok: false });
    lsSetJSON('cid_cob', cobrancas);
    renderMinhasCob();
    return true;
}

async function copiarESalvarCob() {
    const txt = $('cTxt').value;
    const esf = $('cEsf').value, tipo = $('cTipo').value.toUpperCase(), p = P_TEMAS[$('cTema').value].nome;
    const local = esf === 'n' ? 'Brasil' : ($('gMun').value || $('gUf').value || 'Local');
    const salvouNovo = addCob(`${p} • ${local} (${tipo})`, txt, tipo.toLowerCase());
    const copiou = await copiar(txt);
    $('btnCopiarCob').textContent = salvouNovo
        ? (copiou ? 'Copiado e salvo!' : 'Salvo (copie manualmente)')
        : (copiou ? 'Copiado! (já estava salvo)' : 'Já estava salvo');
    setTimeout(() => $('btnCopiarCob').textContent = '📋 Só copiar e salvar', 2200);
}

function mobilizarWa() {
    const t = 'Vamos cobrar transparência juntos! Envie este pedido em seu nome:\n\n' + $('cTxt').value;
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener,noreferrer');
}

function tipoCob(c) {
    return c.tipo || (c.txt.includes('12.527') ? 'lai' : c.txt.includes('13.460') ? 'ouv' : '');
}

let protFilterMode = 'todos';
function setProtFilter(mode, btn) {
    protFilterMode = mode;
    document.querySelectorAll('#protFilterRow .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMinhasCob();
}

function isCobVencida(c) {
    if (c.ok || !c.envio) return false;
    const t = tipoCob(c);
    const p = t === 'lai' ? 20 : t === 'ouv' ? 30 : 0;
    return p > 0 && Date.now() > (c.envio + p * 864e5);
}

function renderMinhasCob() {
    const abertas = cobrancas.filter(c => !c.ok).length;
    const vencidas = cobrancas.filter(isCobVencida).length;
    $('cobCount').textContent = cobrancas.length;
    if ($('protModCount')) $('protModCount').textContent = cobrancas.length;
    $('cobDot').textContent = abertas;
    $('cobDot').style.display = abertas ? 'inline-block' : 'none';
    if ($('hubProtSummary')) {
        $('hubProtSummary').textContent = cobrancas.length
            ? `${abertas} aberto(s)${vencidas ? ` (${vencidas} vencido!)` : ''} de ${cobrancas.length} salvo(s).`
            : 'Acompanhe seus prazos de LAI, Ouvidoria, Anatel e Procon.';
    }
    if ($('hubProtTag')) {
        $('hubProtTag').textContent = vencidas ? `🚨 ${vencidas} vencido(s)` : (abertas ? `${abertas} em aberto` : 'Prazos & .ics');
    }

    const box = $('minhasCobBox');
    if (!cobrancas.length) { box.innerHTML = '<div class="subtitle">Nenhum protocolo salvo ainda. Gere um pedido em Política, Direitos ou Educação e toque em "Copiar e salvar".</div>'; return; }

    const fmtD = t => new Date(t).toLocaleDateString('pt-BR');
    const addD = (t, d) => t + d * 864e5;
    const filtered = cobrancas.filter(c => {
        if (protFilterMode === 'abertos') return !c.ok;
        if (protFilterMode === 'vencidos') return isCobVencida(c);
        if (protFilterMode === 'ok') return Boolean(c.ok);
        return true;
    });
    if (!filtered.length) { box.innerHTML = '<div class="subtitle">Nenhum protocolo neste filtro.</div>'; return; }

    box.innerHTML = filtered.map(c => {
        const i = cobrancas.indexOf(c);
        const tipo = tipoCob(c);
        const isLai = tipo === 'lai';
        const prazo = isLai ? [20, 30] : tipo === 'ouv' ? [30, 60] : null;
        let st = 'Sem prazo fixo.', cls = '', barHtml = '';
        if (prazo) {
            if (!c.envio) st = 'Toque em <strong>"Enviei hoje"</strong> quando protocolar para ativar o cronômetro legal.';
            else {
                const decorridos = Math.max(0, Math.floor((Date.now() - c.envio) / 864e5));
                const restam = prazo[0] - decorridos;
                const pct = Math.min(100, Math.round((decorridos / prazo[0]) * 100));
                const barCol = Date.now() > addD(c.envio, prazo[1]) ? 'var(--no)' : Date.now() > addD(c.envio, prazo[0]) ? 'var(--warn)' : 'var(--yes)';
                barHtml = `<div class="prog-bg"><div class="prog-fill" style="width:${pct}%; background:${barCol};"></div></div>`;
                st = `Enviado em ${fmtD(c.envio)} • Prazo: <strong>${fmtD(addD(c.envio, prazo[0]))}</strong> (${restam >= 0 ? `faltam ${restam}d` : `atrasado há ${Math.abs(restam)}d`}; limite máx.: ${fmtD(addD(c.envio, prazo[1]))}).`;
                if (Date.now() > addD(c.envio, prazo[1])) { st += ' <strong>🚨 Prazo máximo estourado! Acione MP/TCE/Recurso.</strong>'; cls = 'alert'; }
                else if (Date.now() > addD(c.envio, prazo[0])) { st += ' <strong>⚠️ Prazo inicial vencido!</strong>'; cls = 'warn'; }
            }
        }
        if (c.ok) { st = '✓ Respondida / Resolvida'; cls = 'ok'; barHtml = ''; }
        return `
            <div class="insight ${cls}">
                <strong>${esc(c.nome)}</strong><br>${st}${barHtml}${c.prot ? `<strong>Protocolo:</strong> <code>${esc(c.prot)}</code>` : ''}
                <div class="btn-wrap">
                    ${!c.envio && !c.ok ? `<button onclick="cobAcao(${i},'envio')">Enviei hoje</button>` : ''}
                    ${c.envio && prazo && !c.ok ? `<button class="outline" onclick="baixarIcs(${i})">📅 Agenda (.ics)</button>` : ''}
                    <button class="outline" onclick="cobAcao(${i},'ver')">Ver / Editar</button>
                    <button class="outline" onclick="cobAcao(${i},'prot')">Nº Protocolo</button>
                    ${isLai && !c.ok ? `<button class="warn" onclick="cobAcao(${i},'rec')">Gerar Recurso</button>` : ''}
                    <button class="outline" onclick="cobAcao(${i},'ok')">${c.ok ? 'Reabrir' : '✓ Respondida'}</button>
                    <button class="danger" onclick="cobAcao(${i},'del')">Apagar</button>
                </div>
            </div>
        `;
    }).join('');
}

function cobAcao(i, acao) {
    const c = cobrancas[i];
    if (!c) return;
    if (acao === 'envio') {
        c.envio = Date.now();
    } else if (acao === 'ver') {
        modalSeq++;
        $('modalTitle').textContent = c.nome;
        $('modalSub').textContent = c.prot ? `Protocolo: ${c.prot}` : 'Texto salvo da cobrança';
        $('modalBody').innerHTML = `
            <textarea id="verT" rows="10">${esc(c.txt)}</textarea>
            <div class="btn-row">
                <button id="btnVerCop">Copiar texto</button>
                <button class="outline" id="btnVerSave">Salvar edição</button>
            </div>
        `;
        $('btnVerCop').onclick = async () => {
            $('btnVerCop').textContent = (await copiar($('verT').value)) ? 'Copiado!' : 'Copie manualmente';
            setTimeout(() => { if ($('btnVerCop')) $('btnVerCop').textContent = 'Copiar texto'; }, 1800);
        };
        $('btnVerSave').onclick = () => {
            c.txt = $('verT').value;
            lsSetJSON('cid_cob', cobrancas);
            renderMinhasCob();
            closeModal();
        };
        openModalUI();
        return;
    } else if (acao === 'prot') {
        modalSeq++;
        $('modalTitle').textContent = 'Número do protocolo';
        $('modalSub').textContent = c.nome;
        $('modalBody').innerHTML = `
            <input type="text" id="protIn" value="${esc(c.prot || '')}" placeholder="Ex.: 23546.001234/2026-11">
            <button id="btnSaveProt">Salvar protocolo</button>
        `;
        $('btnSaveProt').onclick = () => {
            c.prot = $('protIn').value.trim();
            lsSetJSON('cid_cob', cobrancas);
            renderMinhasCob();
            closeModal();
        };
        openModalUI();
        setTimeout(() => $('protIn')?.focus(), 50);
        return;
    } else if (acao === 'ok') {
        c.ok = !c.ok;
    } else if (acao === 'del') {
        modalSeq++;
        $('modalTitle').textContent = 'Apagar cobrança?';
        $('modalSub').textContent = c.nome;
        $('modalBody').innerHTML = `<button class="danger" id="btnApagar">Sim, apagar</button>`;
        $('btnApagar').onclick = () => {
            const idx = cobrancas.indexOf(c);
            if (idx > -1) cobrancas.splice(idx, 1);
            lsSetJSON('cid_cob', cobrancas);
            renderMinhasCob();
            closeModal();
        };
        openModalUI();
        return;
    } else if (acao === 'rec') {
        modalSeq++;
        const txt = `Apresento RECURSO / RECLAMAÇÃO (Lei 12.527/2011, art. 15) por ausência de resposta ou negativa ao pedido abaixo.\n\nProtocolo: ${c.prot || '(informe)'}\n\nPedido original:\n${c.txt}\n\nRequeiro a entrega imediata da informação.`;
        $('modalTitle').textContent = 'Recurso (Art. 15 LAI)';
        $('modalSub').textContent = 'Copie e protocole na autoridade superior ou no MP/TC.';
        $('modalBody').innerHTML = `<textarea id="recT" rows="9">${esc(txt)}</textarea><button id="btnCopRec">Copiar recurso</button>`;
        $('btnCopRec').onclick = async () => {
            $('btnCopRec').textContent = (await copiar($('recT').value)) ? 'Copiado!' : 'Copie manualmente';
        };
        openModalUI();
        return;
    }
    lsSetJSON('cid_cob', cobrancas);
    renderMinhasCob();
}

function baixarArquivo(nome, conteudo, mime) {
    const blob = new Blob([conteudo], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function baixarIcs(i) {
    const c = cobrancas[i];
    if (!c || !c.envio) return;
    const tipo = tipoCob(c);
    const prazo = tipo === 'lai' ? [20, 30] : tipo === 'ouv' ? [30, 60] : null;
    if (!prazo) return;

    const fmtIcsDate = ms => {
        const d = new Date(ms);
        return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    };
    const escIcs = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const desc = escIcs(`Protocolo: ${c.prot || 'não informado'}\n\n${c.txt.slice(0, 500)}`);

    const mkEvt = (dias, rotulo) => {
        const dtStart = fmtIcsDate(c.envio + dias * 864e5);
        const dtEnd = fmtIcsDate(c.envio + (dias + 1) * 864e5);
        return [
            'BEGIN:VEVENT',
            `UID:cidadaobr-${c.data}-${dias}@local`,
            `DTSTAMP:${stamp}`,
            `DTSTART;VALUE=DATE:${dtStart}`,
            `DTEND;VALUE=DATE:${dtEnd}`,
            `SUMMARY:${escIcs(`[Cidadão BR] ${rotulo}: ${c.nome}`)}`,
            `DESCRIPTION:${desc}`,
            'END:VEVENT'
        ].join('\r\n');
    };

    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Cidadao BR//Fiscalizacao//PT',
        mkEvt(prazo[0], `Prazo inicial (${prazo[0]}d)`),
        mkEvt(prazo[1], `Prazo final prorrogado (${prazo[1]}d)`),
        'END:VCALENDAR'
    ].join('\r\n');

    baixarArquivo(`prazo-${tipo}-${c.data}.ics`, ics, 'text/calendar;charset=utf-8');
}

function exportarTudo() {
    const payload = {
        app: 'Cidadão BR Backup Completo',
        versao: 22,
        exportadoEm: new Date().toISOString(),
        uf: lsGet('cid_uf', ''),
        mun: lsGet('cid_mun', ''),
        sigNome: lsGet('cid_sig_nome', ''),
        sigContato: lsGet('cid_sig_contato', ''),
        sigDoc: lsGet('cid_sig_doc', ''),
        sigEnd: lsGet('cid_sig_end', ''),
        sigFull: lsGet('cid_sig_full', '0'),
        cobrancas,
        criticas: muralCriticas,
        cuidados: cuidadosState,
        eduCheck: eduCheckState,
        canaisCustom: typeof customCityChannels === 'object' ? customCityChannels : {}
    };
    baixarArquivo(`cidadao-br-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showToast('💾 Backup completo exportado!');
}

function exportarCobs() { exportarTudo(); }

function importarCobs(input) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            const lista = Array.isArray(parsed) ? parsed : parsed.cobrancas;
            if (!Array.isArray(lista)) throw new Error('Formato inválido');
            let novos = 0;
            lista.forEach(item => {
                if (item && typeof item.txt === 'string' && !cobrancas.some(c => c.txt === item.txt && c.data === item.data)) {
                    cobrancas.push({
                        nome: String(item.nome || 'Cobrança importada'),
                        txt: item.txt,
                        tipo: String(item.tipo || ''),
                        data: Number(item.data) || Date.now(),
                        envio: item.envio ? Number(item.envio) : null,
                        prot: String(item.prot || ''),
                        ok: Boolean(item.ok)
                    });
                    novos++;
                }
            });
            if (Array.isArray(parsed.criticas)) {
                parsed.criticas.forEach(cr => {
                    if (cr && cr.titulo && cr.fato && !muralCriticas.some(x => x.id === cr.id)) muralCriticas.push(cr);
                });
                muralCriticas.sort((a, b) => (b.data || 0) - (a.data || 0));
                lsSetJSON('cid_mural', muralCriticas);
                renderMural();
            }
            if (parsed.cuidados && typeof parsed.cuidados === 'object') {
                cuidadosState = { ...cuidadosState, ...parsed.cuidados };
                lsSetJSON('cid_cuidados', cuidadosState);
                renderCuidadosChecklist();
            }
            if (parsed.eduCheck && typeof parsed.eduCheck === 'object') {
                eduCheckState = { ...eduCheckState, ...parsed.eduCheck };
                lsSetJSON('cid_edu_check', eduCheckState);
                renderEduChecklist();
            }
            if (parsed.canaisCustom && typeof parsed.canaisCustom === 'object' && !Array.isArray(parsed.canaisCustom) && typeof customCityChannels === 'object') {
                customCityChannels = { ...customCityChannels, ...parsed.canaisCustom };
                lsSetJSON('cid_canais_custom', customCityChannels);
                if (typeof refreshAllDispatchCards === 'function') refreshAllDispatchCards();
            }
            cobrancas.sort((a, b) => (b.data || 0) - (a.data || 0));
            lsSetJSON('cid_cob', cobrancas);
            renderMinhasCob();
            showToast(`📂 Backup importado (${novos} novos protocolos)`);
            modalSeq++;
            $('modalTitle').textContent = 'Backup importado';
            $('modalSub').textContent = '';
            $('modalBody').innerHTML = `<div class="insight ok">${novos} cobrança(s) importada(s) com sucesso.</div>`;
            openModalUI();
        } catch (e) {
            modalSeq++;
            $('modalTitle').textContent = 'Erro ao importar';
            $('modalSub').textContent = '';
            $('modalBody').innerHTML = `<div class="insight alert">O arquivo selecionado não é um backup válido do Cidadão BR.</div>`;
            openModalUI();
        } finally {
            input.value = '';
        }
    };
    reader.readAsText(file);
}
