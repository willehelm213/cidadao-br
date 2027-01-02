// ==================== 8. PORTAL DE CIDADANIA (v7): BUSCA, DIREITOS, CONVIVÊNCIA, EDUCAÇÃO, CUIDADOS E MURAL ====================
const SEARCH_INDEX = [
    { k: 'reclamar enviar denuncia ouvidoria email direto 1 toque onde mandar protocolo falabr anatel procon mp tce consumidor', t: '🚀 Envio Direto de Reclamações em 1 Toque (E-mail Preenchido, Ouvidorias, MP, TCE e Reguladores)', d: 'Veja exatamente para quem mandar e despache em 1 toque sem precisar caçar links', go: () => { openModule('politica'); switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]); } },
    { k: 'economia pib emprego renda desemprego estado cidade pais brasil inflacao selic dolar agro industria servicos icms ipva fpm como dinheiro circula', t: '📈 Economia: Cidade, Estado e País (PIB Setorial, Empregos, Renda e Juros)', d: 'Entenda e acompanhe ao vivo o DNA econômico da sua cidade, do seu estado e do Brasil (IBGE + BCB)', go: () => openModule('economia') },
    { k: 'como funciona calculos formulas leis metodologia fontes explicacao regras transparencia', t: '📖 Guia Completo do App: Todos os Cálculos, Fórmulas, Fontes e Leis', d: 'Veja passo a passo como cada conta do aplicativo é feita e qual artigo de lei fundamenta cada regra', go: () => openMethodologyModal() },
    { k: 'inconsistencia auditoria irregularidade obra parada placa superavit falta remedio escola sem professor emenda pix aditivo dispensa licitacao superfaturamento fantasma', t: '🔎 Radar de Inconsistências Públicas (Cidade, Obras, Educação, Saúde e Contratos)', d: 'Cruze 7 APIs oficiais, audite Emendas Pix, inspecione obras/escolas/UBS e cheque limites da Lei 14.133', go: () => openModule('auditoria') },
    { k: 'emenda pix transferencia especial prestacao de contas plano de trabalho impedido transferegov', t: 'Auditoria ao Vivo de Emendas Pix (TransfereGov)', d: 'Veja quem enviou Emendas Pix para sua prefeitura, se há verba travada ou prazo vencido sem prestação de contas', go: () => { openModule('auditoria'); setAuditFilter('infra', document.querySelectorAll('#auditFilterRow .pill-btn')[1]); } },
    { k: 'cnpj empresa punida inidonea lista negra cgu cnep ceis empreiteira corrupcao sancao fornecedor', t: '🚫 Lista Negra da CGU: Consultar CNPJ / Empresa Punida (CNEP & CEIS)', d: 'Cheque se uma empreiteira ou fornecedor está punido pela Lei Anticorrupção ou impedido de licitar', go: () => { openModule('auditoria'); setTimeout(() => $('cguSancaoQuery')?.focus(), 100); } },
    { k: 'aditivo contrato licitacao dispensa fracionamento 25% 50% lei 14133 sobrepreco obra reforma', t: 'Verificador de Aditivos e Dispensas sem Licitação (Lei 14.133/2021)', d: 'Teste valores de placas de obras e contratos contra os tetos legais de 2026', go: () => { openModule('auditoria'); setTimeout(() => $('audContTipo')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); } },
    { k: 'internet celular vivo claro tim oi nio sva fatura cobranca anatel plano wi-fi wifi', t: 'Internet / Celular cobrando SVA ou plano caro', d: 'Modelo de contestação na Anatel (1331) e Consumidor.gov.br', go: () => { openModule('direitos'); $('dirModel').value = 'sva'; montaDireito(); } },
    { k: 'cancelar cancelamento multa fidelidade contrato operadora academia', t: 'Cancelamento negado ou multa abusiva', d: 'Direito de cancelamento simples (CDC + Anatel)', go: () => { openModule('direitos'); $('dirModel').value = 'cancel'; montaDireito(); } },
    { k: 'banco pix tarifa golpe cartao emprestimo bacen registrato negativacao serasa', t: 'Problema bancário, tarifa indevida ou golpe', d: 'Reclamação no Banco Central (Meu BC) e MED do Pix', go: () => { openModule('direitos'); $('dirModel').value = 'banco'; montaDireito(); } },
    { k: 'produto defeito entrega atraso reembolso garantia loja online compra cdc procon', t: 'Produto com defeito ou atraso na entrega', d: 'CDC art. 18 e 49 (7 dias de arrependimento / 30 dias conserto)', go: () => { openModule('direitos'); $('dirModel').value = 'produto'; montaDireito(); } },
    { k: 'trabalho clt salario atrasado demissao rescisao fgts ferias assedio mpt carteira', t: 'Direitos trabalhistas (CLT / MPT)', d: 'Verbas rescisórias, registro, FGTS e denúncia trabalhista', go: () => { openModule('direitos'); $('dirModel').value = 'clt'; montaDireito(); } },
    { k: 'sus remedio exame fila hospital ubs medico plano de saude ans', t: 'Falta de remédio, exame ou fila no SUS', d: 'Ouvidoria do SUS (136), ANS e cobrança oficial', go: () => { openModule('direitos'); $('dirModel').value = 'sus'; montaDireito(); } },
    { k: 'barulho som alto vizinho festa igreja bar perturbacao sossego 22h', t: 'Barulho e perturbação do sossego', d: 'Lei de Contravenções Penais (art. 42) + aviso educado', go: () => { openModule('convivencia'); $('convTipo').value = 'barulho'; montaConvivencia(); } },
    { k: 'lixo entulho calcada terreno baldio mato dengue cachorro animal', t: 'Lixo, entulho, terreno baldio ou calçada', d: 'Código de Posturas, Ouvidoria Municipal e mensagem pronta', go: () => { openModule('convivencia'); $('convTipo').value = 'lixo'; montaConvivencia(); } },
    { k: 'transito garagem vaga estacionamento buraco semaforo rua iluminacao', t: 'Trânsito, garagem bloqueada ou buraco na rua', d: 'CTB, fiscalização municipal e aviso pronto', go: () => { openModule('convivencia'); $('convTipo').value = 'rua'; montaConvivencia(); } },
    { k: 'escola professor aula merenda transporte escolar universidade faculdade ifmt mec diploma', t: 'Fiscalizar Escola, IF ou Universidade', d: 'Canais MEC/Fala.BR, PDDE/PNAE e gerador de cobrança', go: () => openModule('educacao') },
    { k: 'prefeito vereador deputado senador governador presidente eleicao lai camara orcamento', t: 'Política: Representantes, Diagnóstico e LAI', d: 'Consultar deputados/senadores ao vivo, IBGE e cobrar', go: () => openModule('politica') },
    { k: 'emergencia 190 192 193 188 cvv policia samu bombeiro mulher disque 100', t: 'Telefones de Emergência e Cuidados', d: 'Discagem em 1 toque + checklist preventivo', go: () => openModule('cuidados') },
    { k: 'critica denuncia publicar mural card imagem instagram whatsapp reclamar cidade', t: 'Publicar crítica regional (Mural + Card PNG)', d: 'Estruture fatos e gere imagem/texto para divulgar', go: () => openModule('mural') },
    { k: 'calculadora rescisao clt fgts demissao imposto salario sva prejuizo luz energia kwh parcelado juros', t: 'Calculadoras Cidadãs (Salário Líquido, CLT, Imposto, SVA, Luz e Parcelado)', d: '6 calculadoras 100% offline para o seu bolso', go: () => openModule('calc') },
    { k: 'salario liquido clt inss irrf desconto folha vale alimentacao transporte proposta emprego', t: 'Calculadora de Salário Líquido CLT 2026 (INSS + IRRF + Vale)', d: 'Veja quanto cai limpo na conta, isenção IR até R$ 5 mil e pacote com benefícios', go: () => { openModule('calc'); setCalcTab('liq', document.querySelectorAll('#calcPills .pill-btn')[1]); } },
    { k: 'comparar deputados senadores alinhamento bancada votos divergencia plenario senado camara', t: 'Comparador de Votos & Alinhamento (Câmara e Senado)', d: 'Compare deputados ou senadores lado a lado ou com a bancada do seu estado', go: () => { openModule('politica'); switchTab('rep', document.querySelectorAll('#nav-politica .nav-btn')[0]); setTimeout(() => $('cmpDepA')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); } },
    { k: 'folha pessoal lrf 54 rcl cargos comissionados cabide emprego prefeitura siconfi', t: 'Folha de Pessoal (LRF 54%) e Cobrança de Comissionados', d: 'Veja o gasto com pessoal da prefeitura e gere pedido LAI sobre comissionados', go: () => cobrarTemaRapido('f') },
    { k: 'policia abordagem revista juizado pequenas causas advogado defensoria lgpd nome sujo serasa spc', t: 'Polícia, Juizado sem Advogado, Nome Sujo e LGPD', d: 'Direitos em abordagem, Pequenas Causas (até 20 SM) e modelos prontos', go: () => { openModule('direitos'); setDirCat('justica', document.querySelectorAll('#dirPills .pill-btn')[4]); } },
    { k: 'primeiros socorros engasgo avc queimadura farmacia popular remedio gratis golpe pix', t: 'Primeiros Socorros, Farmácia Popular e Anti-Golpes', d: 'Manobra de Heimlich, regra SAMU, remédios gratuitos e proteção', go: () => openModule('cuidados') },
    { k: 'abaixo assinado condominio sindico vazamento obra audiencia publica', t: 'Condomínio, Audiência Pública e Abaixo-Assinado', d: 'Regras de convivência + gerador de abaixo-assinado pronto', go: () => { openModule('convivencia'); $('convTipo').value = 'abaixo'; montaConvivencia(); } },
    { k: 'estagio bolsa auxilio pnaes meia entrada id jovem diploma', t: 'Estágio (Lei 11.788), Auxílios PNAES, Meia-Entrada e IES', d: 'Direitos do estudante + Universidades Públicas e IFs do seu estado', go: () => openModule('educacao') },
    { k: 'votacao votacoes plenario camara senado como votou deputado senador', t: 'Últimas Votações do Plenário (Câmara e Senado)', d: 'Veja como os deputados e senadores do seu estado votaram (Sim/Não)', go: () => { openModule('politica'); switchTab('rep', document.querySelectorAll('#nav-politica .nav-btn')[0]); setVotCasa('camara', document.querySelectorAll('#votCasaPills .pill-btn')[1]); setTimeout(() => $('votacoesBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); } },
    { k: 'ato mesa canetada recesso auxilio moradia cotao privilegio senador boletim administrativo fora do plenario aumento penduricalho teto veto ldo loa contingenciamento corte universidades ifmt', t: '🚨 Radar de "Canetadas" Fora do Plenário (3 Poderes: Mesa, Vetos/Cortes & Teto)', d: 'Veja o feed diário automático (Congresso, Vetos Presidenciais e Judiciário) e cobre os 3 Senadores do seu estado', go: () => { openModule('politica'); switchTab('rep', document.querySelectorAll('#nav-politica .nav-btn')[0]); setVotCasa('fora', document.querySelectorAll('#votCasaPills .pill-btn')[0]); setTimeout(() => $('votCasaPills')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100); } },
    { k: 'veto pec mp jabuti emenda pix lrf stf tce comissionado plano diretor debate lideranca lc 237 como funciona politica', t: 'Entenda o Jogo Político (Cargos, Merdas Comuns e Tradutor)', d: 'Municipal, Estadual, União, Tradutor sem juridiquês e leitura de debates', go: () => { openModule('politica'); switchTab('temas', document.querySelectorAll('#nav-politica .nav-btn')[3]); setPolGuia('trad', document.querySelectorAll('#polGuiaPills .pill-btn')[3]); } }
];

let dynamicSearchActions = [];

function renderGlobalSearch() {
    const q = ($('globalSearch').value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const box = $('globalSearchResults');
    if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
    const termos = q.split(/\s+/).filter(Boolean);
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const hit = hay => termos.every(t => norm(hay).includes(t));

    dynamicSearchActions = [];
    const results = [];

    // 1. Buscar políticos (Prefeito, Vereadores, Governador, Dep. Estaduais, Dep. Federais, Senadores)
    const uf = $('gUf').value, mun = $('gMun').value;
    if (uf && !tseCache[uf]) { getTseUf(uf).then(() => { if ($('globalSearch').value) renderGlobalSearch(); }); }
    const tse = uf ? tseCache[uf] : null;
    if (tse) {
        const md = mun ? tse.mun?.[normMunKey(mun)] : null;
        const anoGov = tse.gov26 ? 2026 : 2022;
        if (md?.p && hit(md.p[0] + ' ' + md.p[1] + ' prefeito')) {
            const idx = dynamicSearchActions.push(() => openLocalEleito('Prefeito(a)', md.p, `${mun}/${uf}`, uf, 2024)) - 1;
            results.push({ t: `👤 ${md.p[0]} (${md.p[1]})`, d: `Prefeito(a) de ${mun}/${uf} — abrir Raio-X TSE`, dyn: idx });
        }
        (md?.v || []).forEach(v => {
            if (results.length < 6 && hit(v[0] + ' ' + v[1] + ' vereador')) {
                const idx = dynamicSearchActions.push(() => openLocalEleito('Vereador(a)', v, `${mun}/${uf}`, uf, 2024)) - 1;
                results.push({ t: `👤 ${v[0]} (${v[1]})`, d: `Vereador(a) de ${mun}/${uf} — abrir Raio-X TSE`, dyn: idx });
            }
        });
        const gov = tse.gov26 || tse.gov;
        if (gov && hit(gov[0] + ' ' + gov[1] + ' governador')) {
            const idx = dynamicSearchActions.push(() => openLocalEleito('Governador(a)', gov, uf, uf, anoGov)) - 1;
            results.push({ t: `👤 ${gov[0]} (${gov[1]})`, d: `Governador(a) de ${uf} — abrir Raio-X TSE`, dyn: idx });
        }
        (tse.depEst26 || tse.depEst || []).forEach(dp => {
            if (results.length < 6 && hit(dp[0] + ' ' + dp[1] + ' deputado estadual')) {
                const idx = dynamicSearchActions.push(() => openLocalEleito('Deputado(a) Estadual', dp, uf, uf, anoGov)) - 1;
                results.push({ t: `👤 ${dp[0]} (${dp[1]})`, d: `Dep. Estadual de ${uf} — abrir Raio-X TSE`, dyn: idx });
            }
        });
    }
    allDeps.forEach(d => {
        if (results.length < 7 && hit(d.nome + ' ' + d.siglaPartido + ' ' + d.siglaUf)) {
            const idx = dynamicSearchActions.push(() => openDeputado(Number(d.id))) - 1;
            results.push({ t: `🏛️ ${d.nome} (${d.siglaPartido}-${d.siglaUf})`, d: 'Dep. Federal — ver Gastos por Mês e Projetos', dyn: idx });
        }
    });
    allSens.forEach((s, si) => {
        if (results.length < 8 && hit(s.NomeParlamentar + ' ' + s.SiglaPartidoParlamentar + ' ' + s.UfParlamentar)) {
            const idx = dynamicSearchActions.push(() => openSenador(si)) - 1;
            results.push({ t: `🏛️ ${s.NomeParlamentar} (${s.SiglaPartidoParlamentar}-${s.UfParlamentar})`, d: 'Senador(a) — ver perfil, gastos e e-mail', dyn: idx });
        }
    });

    // 2. Buscar temas e problemas
    SEARCH_INDEX.forEach((item, ii) => {
        if (results.length < 8 && hit(item.k + ' ' + item.t + ' ' + item.d)) {
            results.push({ t: item.t, d: item.d, idx: ii });
        }
    });

    box.style.display = 'block';
    if (!results.length) {
        box.innerHTML = `<div class="subtitle" style="margin:0;">Nenhum atalho exato. Tente abrir <strong>Direitos</strong>, <strong>Política</strong> ou registrar no <strong>Mural de Críticas</strong>.</div>`;
        return;
    }
    box.innerHTML = results.slice(0, 7).map(m => `
        <div class="search-result-item" onclick="${m.dyn != null ? `execDynSearch(${m.dyn})` : `execGlobalSearch(${m.idx})`}">
            <strong style="font-size:13px; color:var(--accent);">${esc(m.t)} ›</strong>
            <div class="metric-note" style="margin-top:2px;">${esc(m.d)}</div>
        </div>
    `).join('');
}

function execDynSearch(idx) {
    const fn = dynamicSearchActions[idx];
    $('globalSearch').value = '';
    $('globalSearchResults').style.display = 'none';
    if (fn) fn();
}

function execGlobalSearch(idx) {
    const item = SEARCH_INDEX[idx];
    if (!item) return;
    $('globalSearch').value = '';
    $('globalSearchResults').style.display = 'none';
    item.go();
}

// --- MÓDULO DIREITOS ---
const DIR_GUIDES = {
    consumidor: [
        ['Internet/Celular com SVA escondido na fatura', 'Operadoras embutem apps de leitura/jornal/streaming na fatura para pagar menos imposto ou inflar o preço. Se você não contratou, é venda casada/cobrança indevida (CDC art. 39, I e III). Peça adequação na retenção; se negarem, abra reclamação na <strong>Anatel (1331)</strong> e no <strong>Consumidor.gov.br</strong>.'],
        ['Compra online: arrependimento em 7 dias', 'Pelo <strong>CDC art. 49</strong>, toda compra fora da loja física (internet, telefone, app) pode ser cancelada em até <strong>7 dias após o recebimento</strong> com reembolso total — incluindo o frete — sem precisar justificar.'],
        ['Produto com defeito: prazo de 30 dias', 'A loja/fabricante tem até <strong>30 dias</strong> para consertar (CDC art. 18). Passou disso? Você escolhe: produto novo, dinheiro de volta corrigido ou abatimento no preço. Para item essencial (geladeira, celular de trabalho), a troca pode ser exigida de imediato.'],
        ['Cobrança indevida paga: devolução em dobro', 'Pelo <strong>CDC art. 42, parágrafo único</strong>, se você pagou uma cobrança indevida, tem direito à devolução em <strong>dobro</strong> do valor pago a mais, salvo engano justificável.']
    ],
    trabalho: [
        ['Demissão sem justa causa: prazo de pagamento', 'A empresa tem até <strong>10 dias corridos</strong> após o término do contrato para pagar todas as verbas rescisórias (CLT art. 477, §6º). Atrasou? Gera multa de 1 salário a seu favor.'],
        ['Carteira assinada, FGTS e horas extras', 'Confira mensalmente seu FGTS no app oficial e seus depósitos no <strong>Meu INSS (CNIS)</strong>. Trabalho habitual com horário, subordinação e salário sem registro caracteriza vínculo empregatício.'],
        ['Assédio moral ou desvio grave', 'Guarde provas (mensagens, e-mails, datas, testemunhas). Denúncias podem ser feitas de forma sigilosa no <strong>Ministério Público do Trabalho (MPT)</strong> ou na Superintendência do Trabalho.']
    ],
    saude: [
        ['SUS: remédio em falta ou exame travado', 'Peça sempre a negativa ou o protocolo da fila por escrito/digital. Com o protocolo e a receita médica, acione a <strong>Ouvidoria do SUS (136)</strong>, a Secretaria Municipal/Estadual de Saúde ou a <strong>Defensoria Pública</strong> (para casos urgentes).'],
        ['Plano de saúde: prazos máximos da ANS', 'A <strong>RN 566/2022 da ANS</strong> fixa prazos máximos obrigatórios: consultas básicas (7 dias úteis), especialidades (14 dias úteis), exames simples (3 dias úteis) e urgência/emergência (<strong>imediato</strong>). Negativa indevida? Reclame na <strong>ANS</strong>.']
    ],
    moradia: [
        ['Aluguel (Lei do Inquilinato — Lei 8.245/91)', 'Despesas extraordinárias do condomínio (obras estruturais, pintura de fachada, fundo de reserva) são do <strong>proprietário</strong>. Despesas ordinárias (água, limpeza, portaria) são do inquilino. Sempre faça vistoria com fotos na entrada e na saída.'],
        ['Energia elétrica e água: corte e ressarcimento', 'O corte por atraso exige <strong>aviso prévio de 15 dias</strong> e não pode ocorrer às sextas, sábados, domingos, feriados ou vésperas (Lei 14.015/2020). Queimou aparelho por queda/pico de energia? Você tem até <strong>5 anos</strong> para pedir ressarcimento à distribuidora (ANEEL).']
    ],
    justica: [
        ['Juizado Especial Cível (Pequenas Causas — SEM advogado)', 'Para causas de até <strong>20 salários mínimos</strong> (cobrança indevida, produto não entregue, nome sujo indevido, voo cancelado), você pode abrir processo <strong>gratuitamente e sem advogado</strong> no Juizado Especial do seu estado (Lei 9.099/95).'],
        ['Abordagem policial: seus direitos básicos', 'Mantenha calma e mãos visíveis. A busca pessoal exige <strong>fundada suspeita</strong> objetiva (CPP art. 244). Você tem direito a permanecer em silêncio, saber o motivo da abordagem e <strong>filmar agentes públicos</strong> em serviço em local público (desde que sem atrapalhar a ocorrência).'],
        ['Defensoria Pública gratuita', 'Quem não tem condições de pagar advogado tem direito a atendimento jurídico 100% gratuito na <strong>Defensoria Pública</strong> (saúde urgente, família, consumidor, moradia, defesa criminal).']
    ],
    lgpd: [
        ['Nome sujo indevido ou dívida com mais de 5 anos', 'Pelo <strong>CDC art. 43</strong>, nenhuma dívida pode permanecer no SPC/Serasa após <strong>5 anos</strong> do vencimento. Se pagou a dívida, a empresa tem até <strong>5 dias úteis</strong> para limpar seu nome — negativação indevida gera direito a indenização.'],
        ['LGPD (Lei 13.709/2018): pare spam e vazamentos', 'Você tem direito de exigir a <strong>confirmação, correção ou exclusão</strong> dos seus dados pessoais de qualquer empresa (art. 18 LGPD) e bloquear ligações de telemarketing e bancos no portal oficial <strong>Não Me Perturbe</strong>.']
    ]
};

const DIR_MODELS = {
    sva: {
        nome: 'Contestação SVA / Fatura Internet',
        base: 'CDC (Lei 8.078/90, arts. 6º III e 39 I/III) + Regulamento Geral de Direitos do Consumidor de Telecom (Anatel).',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['Anatel Consumidor', 'https://apps.anatel.gov.br/AnatelConsumidor/'], ['Procon (busca local)', 'https://www.google.com/search?q=procon+reclamacao+online']],
        tpl: (alvo, prot, local) => `À ${alvo || '[Nome da Operadora]'} (via Anatel / Consumidor.gov.br) — ${local},\n\nAo analisar o detalhamento da minha fatura, identifiquei cobranças referentes a Serviços de Valor Adicionado (SVAs / aplicativos digitais) que não solicitei e não utilizo, elevando artificialmente o valor do plano.\n\nCom base no Código de Defesa do Consumidor (art. 6º, III e art. 39, I e III) e nas normas da Anatel, solicito:\n1. A remoção imediata de todos os SVAs não solicitados, com adequação da fatura apenas ao serviço de internet/telefonia contratado;\n2. O estorno dos valores cobrados indevidamente.\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nAguardo resposta conclusiva no prazo regulamentar.\n\nNome, CPF e contato:`
    },
    cancel: {
        nome: 'Cancelamento / Multa Abusiva',
        base: 'CDC art. 51 (cláusula abusiva) + Resolução Anatel 632/2014 (cancelamento facilitado e sem multa em caso de má prestação).',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['Anatel Consumidor', 'https://apps.anatel.gov.br/AnatelConsumidor/']],
        tpl: (alvo, prot, local) => `À ${alvo || '[Nome da Empresa]'} — ${local},\n\nSolicitei o cancelamento do serviço contratado e enfrentei recusa, dificuldade injustificada ou cobrança de multa de fidelidade abusiva.\n\nRequeiro o cancelamento imediato sem ônus indevido, com emissão de comprovante de cancelamento e encerramento de cobranças futuras, sob pena de reclamação formal no Procon, Consumidor.gov.br e órgão regulador.\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    },
    banco: {
        nome: 'Reclamação Bancária (Bacen)',
        base: 'CDC + Resolução CMN/Banco Central (tarifas não autorizadas, fraude ou falha no MED/Pix).',
        canais: [['Reclamar no Banco Central', 'https://www.bcb.gov.br/meubc/registrar_reclamacao'], ['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['Registrato (BCB)', 'https://registrato.bcb.gov.br/']],
        tpl: (alvo, prot, local) => `À Instituição Financeira ${alvo || '[Nome do Banco]'} (com cópia ao Banco Central) — ${local},\n\nRegistro contestação formal referente a cobrança/lançamento indevido ou falha na prestação de serviço bancário:\n\nFato observado: (descreva valor, data e ocorrência)\n\nCom base no CDC (art. 14 e art. 42) e nas normas do Banco Central, solicito o estorno imediato do valor e a regularização da conta.\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    },
    produto: {
        nome: 'Produto com Defeito / Atraso (CDC)',
        base: 'CDC arts. 18 (30 dias para sanar vício), 35 (descumprimento de oferta) e 49 (7 dias de arrependimento).',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['Reclame Aqui', 'https://www.reclameaqui.com.br/']],
        tpl: (alvo, prot, local) => `À ${alvo || '[Nome da Loja / Fabricante]'} — ${local},\n\nAdquiri o produto/serviço em [data] (pedido/nota nº [número]), que apresentou defeito ou atraso injustificado na entrega.\n\nCom fundamento no Código de Defesa do Consumidor (arts. 18, 35 e 49), exijo a solução imediata por meio de [troca do produto / entrega imediata / reembolso integral].\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    },
    clt: {
        nome: 'Demanda Trabalhista (CLT / MPT)',
        base: 'CLT (arts. 459, 477 §6º) e Constituição Federal (art. 7º).',
        canais: [['Denúncia no MPT', 'https://mpt.mp.br/pgt/servicos/servico-denuncie'], ['Carteira de Trabalho Digital', 'https://www.gov.br/pt-br/servicos/obter-a-carteira-de-trabalho']],
        tpl: (alvo, prot, local) => `Relato formal de irregularidade trabalhista — ${local}\n\nEmpregador/Empresa: ${alvo || '[Nome da Empresa]'}\nFato observado (salário/verbas rescisórias/FGTS/condições de trabalho): (descreva datas, valores e provas)\n${prot ? `Protocolo/registro anterior: ${prot}\n` : ''}\nSolicito providências de fiscalização e garantia dos direitos previstos na CLT.\n\nNome e contato (ou solicitação de sigilo no MPT):`
    },
    sus: {
        nome: 'Cobrança Saúde (SUS / Plano)',
        base: 'Constituição (art. 196), Lei 8.080/90 (SUS) e RN 566/2022 (ANS).',
        canais: [['Ouvidoria SUS (136)', 'https://ouvprod01.saude.gov.br/ouvidor/CadastroDemandaPortal.do'], ['ANS (Planos de Saúde)', 'https://www.gov.br/ans/pt-br/canais_atendimento/canais-de-atendimento-ao-consumidor'], ['Fala.BR', 'https://falabr.cgu.gov.br/']],
        tpl: (alvo, prot, local) => `À Ouvidoria de Saúde (${alvo || 'Secretaria de Saúde / SUS / Plano'}) — ${local},\n\nCom base no art. 196 da Constituição Federal e na Carta dos Direitos dos Usuários da Saúde, registro pedido urgente referente a [falta de medicamento / demora em exame ou consulta / negativa de cobertura]:\n\nPaciente / Situação: (descreva o pedido médico e a data)\n${prot ? `Protocolo anterior: ${prot}\n` : ''}\nSolicito previsão concreta de atendimento e resposta formal.\n\nNome e contato:`
    },
    negativacao: {
        nome: 'Negativação Indevida / Nome Sujo',
        base: 'CDC art. 43 (prazo máximo de 5 anos e exclusão em até 5 dias úteis após pagamento) + Súmula 548 STJ.',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['Serasa Limpa Nome', 'https://www.serasa.com.br/'], ['Reclame Aqui', 'https://www.reclameaqui.com.br/']],
        tpl: (alvo, prot, local) => `À ${alvo || '[Nome da Empresa / Credor]'} — ${local},\n\nConstatei restrição/negativação em meu CPF nos cadastros de proteção ao crédito (SPC/Serasa) referente a [dívida inexistente / já quitada em __/__/____ / prescrita há mais de 5 anos].\n\nCom base no art. 43 do CDC e na Súmula 548 do STJ, exijo a baixa imediata do apontamento em até 48 horas e declaração de inexistência de débito, sob pena de ação no Juizado Especial Cível.\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    },
    energia: {
        nome: 'Ressarcimento Energia (ANEEL)',
        base: 'Resolução Normativa ANEEL 1.000/2021 (PID — Ressarcimento de Danos Elétricos, prazo de até 5 anos).',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['ANEEL (Reclamação)', 'https://www.gov.br/aneel/pt-br/canais_atendimento/reclame-da-distribuidora']],
        tpl: (alvo, prot, local) => `À Distribuidora de Energia ${alvo || '[Nome da Distribuidora]'} — ${local},\n\nCom base na Resolução Normativa ANEEL nº 1.000/2021, solicito ressarcimento de danos elétricos ocorridos na Unidade Consumidora nº [informe] em [data e horário aproximado] após oscilação/queda de energia.\n\nEquipamento(s) danificado(s): [descreva marca, modelo e defeito]\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nAguardo vistoria/análise e resposta nos prazos regulamentares da ANEEL.\n\nNome, CPF e contato:`
    },
    voo: {
        nome: 'Atraso / Cancelamento Voo ou Ônibus',
        base: 'Resolução ANAC nº 400/2016 (assistência gratuita: 1h comunicação, 2h alimentação, 4h hospedagem + reacomodação ou reembolso integral).',
        canais: [['Consumidor.gov.br', 'https://www.consumidor.gov.br/'], ['ANAC', 'https://www.gov.br/anac/pt-br'], ['ANTT (Ônibus)', 'https://www.gov.br/antt/pt-br']],
        tpl: (alvo, prot, local) => `À ${alvo || '[Companhia Aérea / Viação]'} — ${local},\n\nMeu voo/viagem nº [número] previsto para [data/hora] sofreu [atraso superior a 4h / cancelamento / preterição de embarque], sem a devida assistência material prevista na Resolução ANAC nº 400/2016 e no CDC.\n\nRequeiro [reembolso integral / ressarcimento das despesas comprovadas com alimentação/hospedagem/transporte no valor de R$ ___].\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    },
    lgpd: {
        nome: 'Exclusão de Dados / Parar Spam (LGPD)',
        base: 'Lei Geral de Proteção de Dados — Lei 13.709/2018, art. 18 (direito de revogação do consentimento e eliminação de dados).',
        canais: [['Não Me Perturbe', 'https://www.naomeperturbe.com.br/'], ['ANPD (Denúncia LGPD)', 'https://www.gov.br/anpd/pt-br/canais_atendimento'], ['Consumidor.gov.br', 'https://www.consumidor.gov.br/']],
        tpl: (alvo, prot, local) => `Ao Encarregado de Dados (DPO) da ${alvo || '[Nome da Empresa]'} — ${local},\n\nCom fundamento no art. 18 da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), requeiro:\n1. A imediata cessação de ligações, SMS, WhatsApp e e-mails promocionais para meus contatos;\n2. A revogação de qualquer consentimento e a eliminação dos meus dados pessoais de suas bases de marketing, com confirmação por escrito em até 15 dias.\n${prot ? `\nProtocolo anterior: ${prot}\n` : ''}\nNome, CPF e contato:`
    }
};

function setDirCat(cat, btn) {
    document.querySelectorAll('#dirPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const items = DIR_GUIDES[cat] || [];
    $('dirGuidesBox').innerHTML = items.map(([t, b], i) =>
        `<details ${i === 0 ? 'open' : ''}><summary>${esc(t)}</summary><div class="body">${b}</div></details>`
    ).join('');
}

function montaDireito() {
    const k = $('dirModel')?.value || 'sva';
    const m = DIR_MODELS[k];
    if (!m) return;
    const uf = $('gUf').value, mun = $('gMun').value;
    const local = mun && uf ? `${mun}/${uf}` : (uf || 'Brasil');
    const alvo = ($('dirAlvo').value || '').trim();
    const prot = ($('dirProtAnt').value || '').trim();
    $('dirBaseBox').innerHTML = `<div class="insight"><strong>Base legal:</strong> ${esc(m.base)}</div>`;
    $('dirTxt').value = m.tpl(alvo, prot, local).replace(/Nome, CPF e contato:|Nome e contato.*$/m, getSignatureLine(true));
    if (typeof renderDireitosDispatch === 'function') renderDireitosDispatch();
}

async function copiarESalvarDireito() {
    const txt = $('dirTxt').value;
    const m = DIR_MODELS[$('dirModel').value];
    const alvo = ($('dirAlvo').value || '').trim() || m.nome;
    const salvou = addCob(`Direitos • ${alvo}`, txt, 'ouv');
    const ok = await copiar(txt);
    $('btnDirSave').textContent = salvou ? (ok ? 'Copiado e salvo!' : 'Salvo nos protocolos!') : (ok ? 'Copiado!' : 'Já estava salvo');
    setTimeout(() => $('btnDirSave').textContent = '📋 Só copiar e salvar', 2200);
}

// --- MÓDULO CONVIVÊNCIA ---
function montaConvivencia() {
    const tipo = $('convTipo')?.value || 'barulho';
    const local = ($('convLocal')?.value || '').trim() || ($('gMun').value ? `${$('gMun').value}/${$('gUf').value}` : '[Local/Endereço]');
    const tpls = {
        barulho: `Olá, tudo bem? Gostaria de pedir sua compreensão em relação ao volume do som/barulho vindo de ${local}. Está atrapalhando bastante o descanso/estudo aqui por perto. Se puder reduzir o volume, agradeço muito!`,
        lixo: `À Ouvidoria / Fiscalização de Posturas (${local}),\n\nRegistro ocorrência de descarte irregular de lixo/entulho ou terreno baldio sem manutenção em ${local}, gerando risco sanitário (dengue/pragas) e prejuízo à passagem de pedestres.\n\nSolicito vistoria, notificação do responsável e limpeza conforme o Código de Posturas municipal.`,
        vaga: `Olá! Só avisando de forma rápida: o veículo estacionado em ${local} está bloqueando a passagem/garagem. Se puder manobrar assim que possível, agradeço demais!`,
        rua: `À Secretaria de Obras / Trânsito (${local}),\n\nSolicito providências para manutenção urgente em ${local} (iluminação pública / buraco na via / sinalização). O problema compromete a segurança de moradores, motoristas e pedestres.\n\nPeço número de protocolo e previsão de atendimento.`,
        obra: `Olá, tudo bem? Notei uma infiltração/vazamento (ou resíduo de obra) vindo de ${local} que está afetando aqui. Podemos combinar um horário para verificar juntos e resolver da melhor forma antes que aumente o prejuízo? Obrigado!`,
        pet: `Olá! Tudo bem? Gostaria de pedir uma força sobre o cuidado com os animais em ${local} (recolhimento de dejetos / uso de guia / latidos contínuos). Assim mantemos o espaço limpo e tranquilo para todos os moradores. Valeu pela compreensão!`,
        cond: `Ao Síndico / Administração do Condomínio (${local}),\n\nRegistro formalmente ocorrência para constar no livro de ocorrências:\n• Data e horário: [informe]\n• Fato objetivo: [descreva sem ataques pessoais]\n\nSolicito mediação e aplicação do regimento interno para restabelecer a boa convivência.`,
        abaixo: `ABAIXO-ASSINADO DOS MORADORES DE ${local.toUpperCase()}\n\nÀ Prefeitura Municipal / Câmara de Vereadores (com cópia ao Ministério Público),\n\nNós, moradores e cidadãos abaixo assinados, vimos requerer providências urgentes quanto a: [DESCREVA O PROBLEMA OBJETIVO EM ${local} — ex.: pavimentação, iluminação, transporte, segurança ou saneamento].\n\nDiante do impacto direto à saúde e segurança da comunidade, solicitamos resposta formal com prazo e cronograma de execução.\n\nData: ${new Date().toLocaleDateString('pt-BR')}\n\nNome completo | Documento (RG/CPF) | Endereço | Assinatura:\n1. _____________________________________________\n2. _____________________________________________\n3. _____________________________________________`
    };
    $('convTxt').value = tpls[tipo] || '';
    if (typeof renderConvivenciaDispatch === 'function') renderConvivenciaDispatch();
}

async function copiarConv() {
    const ok = await copiar($('convTxt').value);
    $('btnConvCop').textContent = ok ? 'Copiado!' : 'Copie manualmente';
    setTimeout(() => $('btnConvCop').textContent = '📋 Copiar mensagem', 2000);
}

function waTexto(txt) {
    window.open('https://wa.me/?text=' + encodeURIComponent(txt || ''), '_blank', 'noopener,noreferrer');
}

// --- MÓDULO EDUCAÇÃO & UNIVERSIDADES ---
let iesUfCache = null;
async function getIesUf() {
    if (iesUfCache) return iesUfCache;
    const j = await fetchLocalOrGhJson('ies-uf.json');
    if (j) iesUfCache = j;
    return iesUfCache || {};
}

async function renderEduLinks() {
    const uf = $('gUf').value, mun = $('gMun').value;
    const links = [
        ['Fala.BR (MEC / IFs / Federais)', 'https://falabr.cgu.gov.br/'],
        ['e-MEC (Consultar Faculdades)', 'https://emec.mec.gov.br/'],
        ['QEdu (Notas e Escolas)', 'https://qedu.org.br/'],
        ['SIOPE (Verba da Educação)', 'https://www.gov.br/fnde/pt-br/assuntos/sistemas/siope'],
        ['PDDE Interativo / FNDE', 'https://www.gov.br/fnde/pt-br']
    ];
    if (mun && uf) {
        links.push([`Secretaria Educação ${mun}`, `https://www.google.com/search?q=${encodeURIComponent(`secretaria educacao ouvidoria ${mun} ${uf}`)}`]);
    }
    $('eduLinksBox').innerHTML = links.map(([t, u]) => lk(t, u)).join('');

    const iesBox = $('eduIesBox');
    if (!iesBox) return;
    if (!uf) { iesBox.innerHTML = '<div class="subtitle">Selecione seu estado no topo para listar as Universidades Públicas e Institutos Federais da sua região.</div>'; return; }
    const allIes = await getIesUf();
    const list = allIes[uf] || [];
    if (!list.length) { iesBox.innerHTML = ''; return; }
    iesBox.innerHTML = `
        <details open>
            <summary>🏛️ Universidades Públicas e IFs de ${esc(uf)} (${list.length})</summary>
            <div class="body">
                ${list.map(([sigla, nome, url]) => `
                    <div class="expense-row">
                        <div><strong>${esc(sigla)}</strong> — ${esc(nome)}<br><a class="inline-link" href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">Site oficial ↗</a></div>
                        <button class="outline" style="width:auto; margin:0; padding:5px 9px; font-size:11px;" data-act="${regAction(() => { $('eduInst').value = `${sigla} - ${nome}`; montaEducacao(); $('eduTxt').scrollIntoView({ behavior: 'smooth', block: 'center' }); })}">Cobrar</button>
                    </div>
                `).join('')}
            </div>
        </details>
    `;
}

// --- MÓDULO 7: CALCULADORAS CIDADÃS ---
function setCalcTab(tab, btn) {
    document.querySelectorAll('#calcPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    ['clt', 'liq', 'imp', 'sva', 'luz', 'parc'].forEach(k => { $('calc-' + k).style.display = k === tab ? 'block' : 'none'; });
    if (tab === 'clt') calcClt();
    if (tab === 'liq') calcLiq();
    if (tab === 'imp') calcImp();
    if (tab === 'sva') calcSva();
    if (tab === 'luz') calcLuz();
    if (tab === 'parc') calcParc();
}

function calcInss2026(bruto) {
    // Tabela progressiva oficial INSS 2026 (teto R$ 8.475,55)
    const faixas = [
        [1621.00, 0.075],
        [2902.84, 0.09],
        [4354.27, 0.12],
        [8475.55, 0.14]
    ];
    let rest = Math.min(Math.max(0, bruto), 8475.55);
    let ant = 0, total = 0;
    for (const [lim, aliq] of faixas) {
        if (bruto <= ant) break;
        const fatia = Math.max(0, Math.min(rest, lim) - ant);
        total += fatia * aliq;
        ant = lim;
    }
    return Math.round(total * 100) / 100;
}

function calcIrrf2026(bruto, inss, deps) {
    // Lei de isenção efetiva até R$ 5.000 e redutor gradual até R$ 7.350 (vigência 2026)
    if (bruto <= 5000) return { valor: 0, nota: 'Isento (renda até R$ 5.000)' };
    const dedLegal = inss + Math.max(0, deps) * 189.59;
    const dedUsada = Math.max(dedLegal, 607.20); // Desconto simplificado mensal R$ 607,20 se mais vantajoso
    const base = Math.max(0, bruto - dedUsada);
    let imp = 0;
    if (base <= 2428.80) imp = 0;
    else if (base <= 2826.65) imp = base * 0.075 - 182.16;
    else if (base <= 3751.05) imp = base * 0.15 - 394.16;
    else if (base <= 4664.68) imp = base * 0.225 - 675.49;
    else imp = base * 0.275 - 908.73;
    imp = Math.max(0, imp);

    let nota = dedUsada > dedLegal ? 'Desc. simplificado' : 'Tabela progressiva';
    if (bruto <= 7350 && imp > 0) {
        const redutor = Math.max(0, 978.62 - 0.133145 * bruto);
        imp = Math.max(0, imp - redutor);
        nota = 'Redutor gradual (até R$ 7.350)';
    }
    return { valor: Math.round(imp * 100) / 100, nota };
}

function calcLiq() {
    const bruto = Math.max(0, Number($('liqBruto')?.value) || 0);
    const vale = Math.max(0, Number($('liqVale')?.value) || 0);
    const deps = Math.max(0, Math.round(Number($('liqDeps')?.value) || 0));
    const vtCusto = Math.max(0, Number($('liqVtCusto')?.value) || 0);
    const outros = Math.max(0, Number($('liqOutros')?.value) || 0);

    const inss = calcInss2026(bruto);
    const irrfObj = calcIrrf2026(bruto, inss, deps);
    const vtDesc = vtCusto > 0 ? Math.min(bruto * 0.06, vtCusto) : 0;
    const totalDesc = inss + irrfObj.valor + vtDesc + outros;
    const liqConta = Math.max(0, bruto - totalDesc);
    const pacoteTotal = liqConta + vale;
    const fgtsMes = bruto * 0.08;
    const aliqEfetiva = bruto > 0 ? ((inss + irrfObj.valor) / bruto) * 100 : 0;

    $('liqRes').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Líquido na conta</div><div class="metric-value" style="color:var(--yes)">${fmtBRL(liqConta)}</div><div class="metric-note">INSS+IR efetivo: ${aliqEfetiva.toFixed(1)}%</div></div>
            <div class="metric-box"><div class="metric-label">Pacote (Líquido + Vale)</div><div class="metric-value">${fmtBRL(pacoteTotal)}</div><div class="metric-note">Vale isento: ${fmtBRL(vale)}</div></div>
        </div>
        <div class="expense-row"><span>Salário bruto registrado</span><strong>${fmtBRL(bruto)}</strong></div>
        <div class="expense-row"><span>(-) INSS progressivo 2026</span><strong style="color:var(--no)">- ${fmtBRL(inss)}</strong></div>
        <div class="expense-row"><span>(-) IRRF 2026 <span style="color:var(--muted)">(${esc(irrfObj.nota)})</span></span><strong style="color:${irrfObj.valor > 0 ? 'var(--no)' : 'var(--yes)'}">${irrfObj.valor > 0 ? '- ' + fmtBRL(irrfObj.valor) : 'R$ 0,00'}</strong></div>
        ${vtDesc > 0 ? `<div class="expense-row"><span>(-) Vale-Transporte (teto 6%)</span><strong style="color:var(--no)">- ${fmtBRL(vtDesc)}</strong></div>` : ''}
        ${outros > 0 ? `<div class="expense-row"><span>(-) Outros descontos</span><strong style="color:var(--no)">- ${fmtBRL(outros)}</strong></div>` : ''}
        <div class="expense-row"><span>(+) FGTS depositado pela empresa (8%)</span><strong style="color:var(--accent)">${fmtBRL(fgtsMes)}/mês</strong></div>
        <details style="margin-top:8px;">
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>INSS Progressivo 2026 (EC 103/2019, art. 28):</strong> calculado faixa por faixa (não aplica a alíquota cheia sobre tudo!): <code>7,5%</code> até R$ 1.621,00 + <code>9%</code> de R$ 1.621,01 a R$ 2.902,84 + <code>12%</code> de R$ 2.902,85 a R$ 4.354,27 + <code>14%</code> até o teto previdenciário de R$ 8.475,55 = <strong>${fmtBRL(inss)}</strong>.<br>
                • <strong>IRRF 2026:</strong> isenção efetiva total até <strong>R$ 5.000,00</strong> mensais. Entre R$ 5.000,01 e R$ 7.350,00 aplica o redutor gradual linear <code>max(0; 978,62 − 0,133145 × Bruto)</code>. O sistema compara automaticamente a dedução legal (<code>INSS + R$ 189,59 × dependentes</code>) com o desconto simplificado mensal de <code>R$ 607,20</code> e usa o mais vantajoso para você.<br>
                • <strong>Vale-Transporte (Lei 7.418/1985, art. 4º, parágrafo único):</strong> desconto limitado a <code>min(6% × Salário Bruto; custo do VT entregue)</code>.<br>
                • <strong>FGTS (Lei 8.036/1990, art. 15):</strong> <code>8% × Bruto</code> pago pela empresa em conta vinculada (não é descontado do seu salário) e <strong>Vale-Alimentação/Refeição (CLT art. 457, § 2º)</strong> não sofre incidência de INSS nem IRRF.
            </div>
        </details>
    `;
}

function calcClt() {
    const sal = Math.max(0, Number($('cltSal')?.value) || 0);
    const meses = Math.max(1, Math.round(Number($('cltMeses')?.value) || 0));
    const dias = Math.min(31, Math.max(0, Math.round(Number($('cltDias')?.value) || 0)));
    const semJC = $('cltTipo')?.value === 'sem';
    const anos = Math.floor(meses / 12);
    const saldoSal = (sal / 30) * dias;
    const avisoDias = semJC ? Math.min(90, 30 + anos * 3) : 0;
    const avisoVal = semJC ? (sal / 30) * avisoDias : 0;
    const mProp = (meses % 12) || 12;
    const ferias = (sal * (mProp / 12)) * (4 / 3);
    const dec13 = sal * (mProp / 12);
    const fgtsAcum = sal * 0.08 * meses;
    const multaFgts = semJC ? fgtsAcum * 0.40 : 0;
    const total = saldoSal + avisoVal + ferias + dec13 + (semJC ? fgtsAcum + multaFgts : 0);

    $('cltRes').innerHTML = `
        <div class="insight ok"><strong>Estimativa bruta total: ${fmtBRL(total)}</strong><br><span style="color:var(--muted)">Valores aproximados antes de descontos de INSS/IRRF (prazo legal de pagamento: até 10 dias corridos — CLT art. 477, § 6º).</span></div>
        <div class="expense-row"><span>Saldo de salário (${dias}d)</span><strong>${fmtBRL(saldoSal)}</strong></div>
        <div class="expense-row"><span>Aviso prévio indenizado (${avisoDias}d)</span><strong>${fmtBRL(avisoVal)}</strong></div>
        <div class="expense-row"><span>Férias proporcionais + 1/3</span><strong>${fmtBRL(ferias)}</strong></div>
        <div class="expense-row"><span>13º proporcional</span><strong>${fmtBRL(dec13)}</strong></div>
        <div class="expense-row"><span>FGTS estimado (${meses}m)${semJC ? ' + Multa 40%' : ' (retido)'}</span><strong>${semJC ? fmtBRL(fgtsAcum + multaFgts) : fmtBRL(fgtsAcum) + ' (não saca)'}</strong></div>
        <details style="margin-top:8px;">
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>Saldo de Salário (CLT art. 64):</strong> <code>(${fmtBRL(sal)} ÷ 30) × ${dias} dias = ${fmtBRL(saldoSal)}</code>.<br>
                • <strong>Aviso Prévio Proporcional (Lei 12.506/2011):</strong> na dispensa sem justa causa, <code>30 dias + (3 dias × ${anos} ano(s) completo(s)) = ${avisoDias} dias</code> (teto 90 dias). No pedido de demissão não há aviso indenizado a receber.<br>
                • <strong>Férias + 1/3 Constitucional (Art. 7º, XVII CF e CLT art. 146):</strong> <code>(${fmtBRL(sal)} × ${mProp}/12) × 4/3 = ${fmtBRL(ferias)}</code>.<br>
                • <strong>13º Proporcional (Lei 4.090/1962):</strong> <code>${fmtBRL(sal)} × ${mProp}/12 = ${fmtBRL(dec13)}</code> (fração ≥ 15 dias no mês conta como 1/12 inteiro).<br>
                • <strong>FGTS + Multa Rescisória (Lei 8.036/1990, arts. 15 e 18, § 1º):</strong> saldo estimado <code>8% × ${fmtBRL(sal)} × ${meses}m = ${fmtBRL(fgtsAcum)}</code>${semJC ? ` + multa de <code>40% = ${fmtBRL(multaFgts)}</code> liberados para saque` : ' (no pedido de demissão o saldo continua na sua conta do FGTS, sem multa de 40%)'}.
            </div>
        </details>
    `;
}

function calcImp() {
    const sal = Math.max(0, Number($('impSal')?.value) || 0);
    const anual = sal * 12;
    const impAno = anual * 0.33; // Carga tributária média Brasil (consumo + renda)
    const depSal = 46366.19;
    const auxMoradiaSen = 10400.00; // Ato da Mesa do Senado Dez/2026 (vigência 01/02/2027)
    const cotaoMaxSen = 56700.00;   // Teto CEAPS reajustado (+7,35%, vigência 01/02/2027)
    const pacoteMax = depSal + auxMoradiaSen + cotaoMaxSen;
    const mult = sal > 0 ? (depSal / sal).toFixed(1) : '--';
    const multPac = sal > 0 ? (pacoteMax / sal).toFixed(1) : '--';
    $('impRes').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Imposto est. / ano (~33%)</div><div class="metric-value">${fmtBRL(impAno)}</div><div class="metric-note">~149 dias/ano (IBPT)</div></div>
            <div class="metric-box"><div class="metric-label">Subsídio Parlamentar</div><div class="metric-value">${mult}x o seu</div><div class="metric-note">Salário base: R$ 46.366,19</div></div>
            <div class="metric-box"><div class="metric-label">Pacote Real (c/ Verbas)</div><div class="metric-value">${multPac}x o seu</div><div class="metric-note">Até ~R$ 113,5k/mês (fora gabinete)</div></div>
        </div>
        <div class="insight">Com uma renda de <strong>${fmtBRL(sal)}/mês</strong>, cerca de <strong>${fmtBRL(impAno / 12)}/mês</strong> (embutido em comida, energia, internet, combustível e folha) vai para o Estado. Enquanto o salário oficial (subsídio) de um parlamentar federal é <strong>R$ 46.366,19</strong>, somando Auxílio-Moradia (até <strong>R$ 10.400/mês</strong> no Senado a partir de fev/2027) e teto da Cota Parlamentar (até <strong>R$ 56.700/mês</strong>), o pacote chega a <strong>${fmtBRL(pacoteMax)}/mês</strong> — sem contar a Verba de Gabinete (assessores).</div>
        <details>
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>Carga Tributária Média (~33% do PIB — Tesouro Nacional / OCDE):</strong> soma estimada de tributos sobre o consumo embutidos nos preços (ICMS, ISS, PIS/COFINS, IPI — cuja exibição na nota fiscal é obrigatória pela <strong>Lei 12.741/2012</strong>) + encargos sobre renda e folha: <code>${fmtBRL(anual)} × 0,33 = ${fmtBRL(impAno)}/ano</code>.<br>
                • <strong>Subsídio Parlamentar Federal (R$ 46.366,19):</strong> valor vigente fixado pelo <strong>Decreto Legislativo nº 172/2022</strong> (última parcela em fev/2025), equivalente ao teto constitucional (<strong>Art. 37, XI da CF</strong> — Ministros do STF).<br>
                • <strong>Verbas Indenizatórias Fora do Teto (Ato da Mesa do Senado Dez/2026 — vigência fev/2027):</strong> Auxílio-Moradia reajustado de R$ 5.500 para <strong>R$ 10.400/mês</strong> (~90% IPCA desde 2015) e Cota Parlamentar (CEAPS) reajustada em +7,35% (teto de até <strong>R$ 56.700/mês</strong> conforme a UF), além da Verba de Gabinete que paga assessores. Por terem natureza indenizatória/administrativa, não entram no teto salarial do Art. 37, XI e frequentemente são alteradas por Ato da Mesa sem votação nominal em Plenário.
            </div>
        </details>
    `;
}

function calcSva() {
    const tot = Math.max(0, Number($('svaTotal')?.value) || 0);
    const sva = Math.max(0, Number($('svaValor')?.value) || 0);
    const pct = tot > 0 ? Math.round((sva / tot) * 100) : 0;
    $('svaRes').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Peso do SVA na fatura</div><div class="metric-value" style="color:var(--no)">${pct}%</div><div class="metric-note">${fmtBRL(sva)} / mês</div></div>
            <div class="metric-box"><div class="metric-label">Prejuízo em 1 ano</div><div class="metric-value" style="color:var(--no)">${fmtBRL(sva * 12)}</div><div class="metric-note">Em dobro (CDC): ${fmtBRL(sva * 24)}</div></div>
        </div>
        <details>
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>Fórmula:</strong> <code>Peso = (${fmtBRL(sva)} ÷ ${fmtBRL(tot)}) × 100 = ${pct}%</code>; acumulado anual <code>12 × ${fmtBRL(sva)} = ${fmtBRL(sva * 12)}</code>.<br>
                • <strong>Por que aparece na conta?</strong> Operadoras costumam embutir "Serviços de Valor Adicionado" (revistas, audiobooks, cursos, antivírus — <strong>Lei 9.472/1997, art. 61</strong>) para pagar menos ICMS ou empurrar serviços extras.<br>
                • <strong>Seu Direito (CDC — Lei 8.078/1990, art. 39, I e III + art. 42, parágrafo único):</strong> é proibida venda casada ou cobrança por serviço não solicitado; o valor pago indevidamente deve ser devolvido <strong>em dobro</strong> acrescido de correção e juros (12m em dobro = <strong>${fmtBRL(sva * 24)}</strong>), além do direito à readequação da oferta (Resolução Anatel 632/2014 / RGC).
            </div>
        </details>
        <button onclick="openModule('direitos'); $('dirModel').value='sva'; montaDireito();">📝 Gerar contestação na Anatel / Consumidor.gov</button>
    `;
}

function calcLuz() {
    const w = Math.max(0, Number($('luzWatts')?.value) || 0);
    const h = Math.max(0, Number($('luzHoras')?.value) || 0);
    const tar = Math.max(0, Number($('luzTarifa')?.value) || 0);
    const kwhDia = (w * h) / 1000;
    const kwhMes = kwhDia * 30;
    const rsMes = kwhMes * tar;
    $('luzRes').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Custo por mês</div><div class="metric-value">${fmtBRL(rsMes)}</div><div class="metric-note">${kwhMes.toFixed(1)} kWh/mês</div></div>
            <div class="metric-box"><div class="metric-label">Custo por ano</div><div class="metric-value">${fmtBRL(rsMes * 12)}</div><div class="metric-note">${fmtBRL(kwhDia * tar)}/dia</div></div>
        </div>
        <div class="insight">Referência rápida: chuveiro elétrico (~5500W), ar-condicionado (~1000–1400W), PC gamer (~350W), geladeira (~150W média).</div>
        <details>
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>Fórmula Física de Energia:</strong> <code>Consumo Mensal (kWh) = (${w} W × ${h} h/dia × 30 dias) ÷ 1.000 = ${kwhMes.toFixed(2)} kWh</code>. Custo = <code>${kwhMes.toFixed(2)} × R$ ${tar.toFixed(2)} = ${fmtBRL(rsMes)}</code>.<br>
                • <strong>O que compõe a Tarifa na conta:</strong> Tarifa de Energia (TE) + Uso do Sistema de Distribuição (TUSD) + Bandeira Tarifária + Tributos (ICMS, PIS/COFINS) + Contribuição de Iluminação Pública (COSIP — <strong>Art. 149-A da CF</strong>).<br>
                • <strong>Seus Direitos (Resolução Normativa ANEEL nº 1.000/2021):</strong> ressarcimento gratuito de aparelhos elétricos queimados por oscilação da rede (prazo de até 90 dias para pedir — arts. 609 a 622) e Tarifa Social de Energia Elétrica (desconto de até 65% para inscritos no CadÚnico — <strong>Lei 12.212/2010</strong>).
            </div>
        </details>
    `;
}

function calcParc() {
    const vista = Math.max(0, Number($('parcVista')?.value) || 0);
    const n = Math.max(1, Math.round(Number($('parcQtd')?.value) || 1));
    const p = Math.max(0, Number($('parcVal')?.value) || 0);
    const total = n * p;
    const diff = total - vista;
    const pct = vista > 0 ? (diff / vista) * 100 : 0;
    // Estima taxa mensal aproximada por busca binária (Price)
    let lo = 0, hi = 0.5;
    if (diff > 0.01 && vista > 0) {
        for (let it = 0; it < 35; it++) {
            const mid = (lo + hi) / 2;
            const pv = p * (1 - Math.pow(1 + mid, -n)) / mid;
            if (pv > vista) lo = mid; else hi = mid;
        }
    }
    const taxaMes = diff > 0.01 && vista > 0 ? ((lo + hi) / 2) * 100 : 0;
    const cls = diff > 0 ? (pct > 15 ? 'alert' : 'warn') : 'ok';
    $('parcRes').innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Total parcelado</div><div class="metric-value">${fmtBRL(total)}</div><div class="metric-note">${n}x de ${fmtBRL(p)}</div></div>
            <div class="metric-box"><div class="metric-label">Juros embutidos</div><div class="metric-value" style="color:${diff > 0 ? 'var(--no)' : 'var(--yes)'}">${diff > 0 ? '+' + fmtBRL(diff) : 'Sem juros'}</div><div class="metric-note">${diff > 0 ? `${pct.toFixed(1)}% a mais (~${taxaMes.toFixed(2)}% a.m.)` : 'Mesmo preço à vista'}</div></div>
        </div>
        <div class="insight ${cls}">${diff > 0 ? `Você paga <strong>${fmtBRL(diff)}</strong> só de juros (equivalente a ~<strong>${taxaMes.toFixed(2)}% ao mês</strong> ou <strong>${((Math.pow(1 + taxaMes / 100, 12) - 1) * 100).toFixed(1)}% ao ano</strong>). Se puder negociar desconto à vista, geralmente vale muito mais.` : 'Parcelamento sem juros reais em relação ao preço à vista.'}</div>
        <details>
            <summary>📐 Como este cálculo é feito + Base Legal</summary>
            <div class="body">
                • <strong>Equação da Tabela Price (Valor Presente):</strong> encontramos a taxa mensal exata <code>i</code> (por busca binária de 35 iterações) que satisfaz <code>Preço à Vista = Parcela × [1 − (1 + i)^(−n)] ÷ i</code>, e convertemos para taxa anual composta por <code>((1 + i)^12 − 1) × 100</code>.<br>
                • <strong>Seus Direitos no Crédito (CDC — Lei 8.078/1990, art. 52 e Resolução CMN 3.517/2007):</strong> toda loja ou banco é obrigado a informar previamente o <strong>CET (Custo Efetivo Total)</strong> com taxas, seguros e IOF, e o <strong>§ 2º do art. 52 do CDC</strong> garante seu direito à <strong>liquidação antecipada de parcelas com redução proporcional dos juros</strong>!
            </div>
        </details>
    `;
}

function montaEducacao() {
    const tipo = $('eduTipo')?.value || 'prof';
    const inst = ($('eduInst')?.value || '').trim() || '[Nome da Escola / IF / Universidade]';
    const uf = $('gUf').value, mun = $('gMun').value;
    const local = mun && uf ? `${mun}/${uf}` : (uf || '[Cidade/UF]');
    const tpls = {
        prof: `À Direção / Secretaria de Educação / Reitoria (${inst} — ${local}),\n\nRegistro solicitação formal referente à falta recorrente de professores/aulas na disciplina/turma [informe]. Com base no art. 205 e art. 206 da Constituição Federal (garantia de padrão de qualidade e carga horária mínima prevista na LDB — Lei 9.394/96), peço:\n1. Previsão oficial de reposição das aulas e contratação/alocação docente;\n2. Número de protocolo e prazo de resposta.`,
        infra: `À Direção / Ouvidoria (${inst} — ${local}),\n\nSolicito providências sobre problemas de infraestrutura em ${inst} (salas, climatização, banheiros, laboratórios, acessibilidade ou internet): [descreva o problema específico].\n\nPeço informação sobre o cronograma de manutenção e os recursos destinados (PDDE / orçamento do campus) no prazo legal.`,
        merenda: `À Secretaria de Educação / Conselho de Alimentação Escolar (CAE) — ${local},\n\nCom base na Lei 11.947/2009 (PNAE) e no direito ao transporte escolar regular, solicito fiscalização e providências em ${inst} devido a: [descreva falhas na merenda ou transporte].\n\nSolicito resposta conclusiva e protocolo.`,
        verba: `À Ouvidoria / e-SIC (${inst} — ${local}),\n\nCom base na Lei de Acesso à Informação (Lei 12.527/2011), solicito no prazo legal de 20 dias:\n1. Detalhamento dos recursos recebidos e executados por ${inst} no último ano (manutenção, obras, laboratórios e assistência estudantil);\n2. Critérios e situação atual dos editais de auxílios estudantis (se aplicável).`,
        auxilio: `À Pró-Reitoria de Assistência Estudantil / Direção (${inst} — ${local}),\n\nCom base na Lei 12.527/2011 (LAI) e na Política Nacional de Assistência Estudantil (PNAES), solicito informações claras sobre o edital/pagamento de auxílio estudantil ou bolsa:\n1. Cronograma oficial de pagamento e motivo de eventuais atrasos;\n2. Critérios de seleção e lista de recursos disponíveis para o semestre atual.`,
        estagio: `À Coordenação de Estágios / Empresa Concedente (${inst} — ${local}),\n\nCom base na Lei do Estágio (Lei nº 11.788/2008), registro solicitação de adequação quanto a [carga horária acima de 6h/dia ou 30h/semana / ausência de recesso remunerado de 30 dias / desvio de função sem supervisão].\n\nSolicito regularização formal conforme o Termo de Compromisso de Estágio.`,
        priv: `À Instituição de Ensino ${inst} (${local}) — com cópia ao Procon / MEC,\n\nCom base no Código de Defesa do Consumidor e na Lei 9.870/1999 (art. 6º, que proíbe a retenção de documentos escolares/acadêmicos ou penalidades pedagógicas por inadimplência), solicito a regularização imediata da seguinte situação: [descreva].\n\nAguardo solução em até 5 dias úteis.`
    };
    $('eduTxt').value = (tpls[tipo] || '') + '\n\n' + getSignatureLine(false);
    if (typeof renderEducacaoDispatch === 'function') renderEducacaoDispatch();
}

const EDU_CHECK_LIST = [
    ['e_prof', 'Todas as disciplinas estão com professor regular (sem aulas vagas recorrentes)'],
    ['e_agua', 'Bebedouros com água potável/filtrada e banheiros limpos e funcionando'],
    ['e_lab', 'Laboratórios, biblioteca e internet funcionam para os alunos'],
    ['e_acess', 'Prédio tem acessibilidade (rampas, banheiros adaptados) e climatização adequada'],
    ['e_merenda', 'Merenda / Restaurante Universitário e transporte escolar operam regularmente'],
    ['e_transp', 'Conselho Escolar / Grêmio / CA-DCE e prestação de contas do PDDE/auxílios são acessíveis']
];
let eduCheckState = lsGetJSON('cid_edu_check', {});

function renderEduChecklist() {
    if (!$('eduChecklist')) return;
    $('eduChecklist').innerHTML = EDU_CHECK_LIST.map(([id, label]) => `
        <label class="check-item" style="cursor:pointer;">
            <input type="checkbox" ${eduCheckState[id] ? 'checked' : ''} onchange="toggleEduCheck('${id}', this.checked)">
            <span style="${eduCheckState[id] ? 'text-decoration:line-through; color:var(--muted);' : ''}">${esc(label)}</span>
        </label>
    `).join('');
}

function toggleEduCheck(id, val) {
    eduCheckState[id] = val;
    lsSetJSON('cid_edu_check', eduCheckState);
    renderEduChecklist();
}

async function copiarESalvarEdu() {
    const txt = $('eduTxt').value;
    const inst = ($('eduInst').value || '').trim() || 'Educação';
    const isLai = $('eduTipo').value === 'verba';
    const salvou = addCob(`Educação • ${inst}`, txt, isLai ? 'lai' : 'ouv');
    const ok = await copiar(txt);
    $('btnEduSave').textContent = salvou ? (ok ? 'Copiado e salvo!' : 'Salvo nos protocolos!') : (ok ? 'Copiado!' : 'Já estava salvo');
    setTimeout(() => $('btnEduSave').textContent = '📋 Só copiar e salvar', 2200);
}

// --- MÓDULO CUIDADOS (CHECKLIST) ---
const CUIDADOS_LIST = [
    ['c_reg', 'Consultei meu CPF no Registrato (Banco Central) para checar contas/chaves Pix desconhecidas'],
    ['c_2fa', 'Ativei verificação em 2 etapas (2FA) no WhatsApp, Gov.br e e-mail principal'],
    ['c_fatura', 'Revisei faturas de internet, celular e banco para cortar SVAs e tarifas escondidas'],
    ['c_gov', 'Minha conta Gov.br está no nível Prata ou Ouro (libera Fala.BR, Meu SUS, Carteira Digital)'],
    ['c_sus', 'Tenho meus exames/vacinas e cartão do SUS acessíveis no Meu SUS Digital'],
    ['c_nmp', 'Cadastrei meu número no Não Me Perturbe para bloquear telemarketing e bancos'],
    ['c_pix', 'Ajustei limites de Pix noturno no app do banco para reduzir risco em roubo/golpe'],
    ['c_inss', 'Conferi meu extrato CNIS no Meu INSS e depósitos de FGTS no app oficial'],
    ['c_serasa', 'Verifiquei meu CPF no Serasa/SPC para checar se há cobrança indevida'],
    ['c_emerg', 'Salvei contatos de emergência e o Cidadão BR na tela inicial do celular']
];
let cuidadosState = lsGetJSON('cid_cuidados', {});

function renderCuidadosChecklist() {
    $('cuidadosChecklist').innerHTML = CUIDADOS_LIST.map(([id, label]) => `
        <label class="check-item" style="cursor:pointer;">
            <input type="checkbox" ${cuidadosState[id] ? 'checked' : ''} onchange="toggleCuidado('${id}', this.checked)">
            <span style="${cuidadosState[id] ? 'text-decoration:line-through; color:var(--muted);' : ''}">${esc(label)}</span>
        </label>
    `).join('');
}

function toggleCuidado(id, val) {
    cuidadosState[id] = val;
    lsSetJSON('cid_cuidados', cuidadosState);
    renderCuidadosChecklist();
}

// --- MÓDULO MURAL DE CRÍTICAS PÚBLICAS ---
let muralCriticas = lsGetJSON('cid_mural', []);
if (!Array.isArray(muralCriticas)) muralCriticas = [];
let muralFilter = 'todas';

function enviarParaMural(cat, alvo, fato) {
    openModule('mural');
    if (cat) $('mCat').value = cat;
    if (alvo) $('mAlvo').value = alvo;
    if (fato) $('mFato').value = fato.slice(0, 600);
    $('mTitulo').focus();
}

function publicarCritica() {
    const cat = $('mCat').value;
    const alvo = ($('mAlvo').value || '').trim() || 'Serviço Público / Local';
    const titulo = ($('mTitulo').value || '').trim();
    const fato = ($('mFato').value || '').trim();
    const pedido = ($('mPedido').value || '').trim();
    if (!titulo || !fato) {
        modalSeq++;
        $('modalTitle').textContent = 'Preencha título e fato';
        $('modalSub').textContent = '';
        $('modalBody').innerHTML = '<div class="insight warn">Escreva pelo menos um <strong>título curto</strong> e o <strong>fato objetivo</strong> antes de salvar.</div>';
        openModalUI();
        return;
    }
    const uf = $('gUf').value, mun = $('gMun').value;
    const local = mun && uf ? `${mun}/${uf}` : (uf || 'Brasil');
    muralCriticas.unshift({ id: Date.now(), cat, alvo, local, titulo, fato, pedido, data: Date.now() });
    lsSetJSON('cid_mural', muralCriticas);
    $('mTitulo').value = '';
    $('mFato').value = '';
    $('mPedido').value = '';
    renderMural();
}

function setMuralFilter(f, btn) {
    muralFilter = f;
    document.querySelectorAll('#muralFilterRow .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMural();
}

function textoPublicoCritica(c) {
    const dt = new Date(c.data).toLocaleDateString('pt-BR');
    return `📢 COBRANÇA CIDADÃ — ${c.cat}\n📍 ${c.local} | Alvo: ${c.alvo} (${dt})\n\n${c.titulo.toUpperCase()}\n\nFato: ${c.fato}` +
        (c.pedido ? `\n\nO que precisa ser feito: ${c.pedido}` : '') +
        `\n\n#CidadaoBR #Fiscalizacao #${c.local.replace(/[^a-zA-Z0-9]/g, '')}`;
}

function renderMural() {
    $('muralCount').textContent = muralCriticas.length;
    $('muralDot').textContent = muralCriticas.length;
    $('muralDot').style.display = muralCriticas.length ? 'inline-block' : 'none';
    if ($('hubMuralTag')) $('hubMuralTag').textContent = muralCriticas.length ? `${muralCriticas.length} salva(s) · Card PNG` : 'Público · Card PNG';

    const list = muralFilter === 'todas' ? muralCriticas : muralCriticas.filter(c => c.cat === muralFilter);
    const box = $('muralListBox');
    if (!list.length) {
        box.innerHTML = '<div class="subtitle">Nenhuma crítica registrada nesta categoria ainda. Use o formulário acima para estruturar sua cobrança pública.</div>';
        return;
    }
    box.innerHTML = list.map(c => {
        const idx = muralCriticas.indexOf(c);
        return `
            <div class="crit-card">
                <div class="crit-meta">
                    <span><strong>${esc(c.cat)}</strong> • ${esc(c.alvo)}</span>
                    <span>${esc(c.local)} • ${new Date(c.data).toLocaleDateString('pt-BR')}</span>
                </div>
                <div class="crit-title">${esc(c.titulo)}</div>
                <div class="crit-body">${esc(c.fato)}${c.pedido ? `\n\nSolucao esperada: ${esc(c.pedido)}` : ''}</div>
                <div class="btn-wrap">
                    <button onclick="baixarCardCritica(${idx})">🖼️ Baixar Card PNG</button>
                    <button class="wa" onclick="waTexto(textoPublicoCritica(muralCriticas[${idx}]))">WhatsApp</button>
                    <button class="outline" onclick="copiarCritica(${idx}, this)">Copiar texto</button>
                    <button class="outline" onclick="criticaParaCobranca(${idx})">📋 Virar Cobrança</button>
                    <button class="danger" onclick="apagarCritica(${idx})">Apagar</button>
                </div>
            </div>
        `;
    }).join('');
}

async function copiarCritica(idx, btn) {
    const c = muralCriticas[idx]; if (!c) return;
    const ok = await copiar(textoPublicoCritica(c));
    btn.textContent = ok ? 'Copiado!' : 'Erro ao copiar';
    setTimeout(() => btn.textContent = 'Copiar texto', 1800);
}

function apagarCritica(idx) {
    muralCriticas.splice(idx, 1);
    lsSetJSON('cid_mural', muralCriticas);
    renderMural();
}

function criticaParaCobranca(idx) {
    const c = muralCriticas[idx]; if (!c) return;
    const txt = `À Ouvidoria / Órgão Responsável (${c.alvo} — ${c.local}),\n\nCom base na Lei 13.460/2017 e na Lei de Acesso à Informação (Lei 12.527/2011), registro cobrança formal referente a: ${c.titulo}.\n\nFato observado:\n${c.fato}` + (c.pedido ? `\n\nProvidência solicitada:\n${c.pedido}` : '') + `\n\nSolicito número de protocolo e resposta conclusiva no prazo legal.\n\nNome e contato:`;
    addCob(`Mural • ${c.titulo.slice(0, 32)}`, txt, 'ouv');
    openProtocolos();
}

function baixarCardCritica(idx) {
    const c = muralCriticas[idx]; if (!c) return;
    const isStory = ($('mCardFmt')?.value || 'sq') === 'st';
    const theme = $('mCardTheme')?.value || 'dark';
    const W = 1080, H = isStory ? 1920 : 1080;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');

    const palettes = {
        dark:  { bg1: '#0f172a', bg2: '#1e293b', bar: '#0284c7', tag: '#38bdf8', meta: '#94a3b8', title: '#f8fafc', body: '#e2e8f0', div: '#334155', box: '#0c4a6e', boxT: '#bae6fd', boxB: '#ffffff', foot: '#64748b' },
        alert: { bg1: '#450a0a', bg2: '#1e1b2e', bar: '#dc2626', tag: '#fca5a5', meta: '#fda4af', title: '#ffffff', body: '#fee2e2', div: '#7f1d1d', box: '#7f1d1d', boxT: '#fecaca', boxB: '#ffffff', foot: '#fca5a5' },
        light: { bg1: '#f8fafc', bg2: '#e2e8f0', bar: '#0284c7', tag: '#0369a1', meta: '#475569', title: '#0f172a', body: '#1e293b', div: '#cbd5e1', box: '#e0f2fe', boxT: '#0369a1', boxB: '#0f172a', foot: '#64748b' }
    };
    const P = palettes[theme] || palettes.dark;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, P.bg1);
    grad.addColorStop(1, P.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = P.bar;
    ctx.fillRect(0, 0, W, 22);

    const topY = isStory ? 220 : 95;
    ctx.fillStyle = P.tag;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`📢 COBRANÇA CIDADÃ  •  ${c.cat.toUpperCase()}`, 70, topY);

    ctx.fillStyle = P.meta;
    ctx.font = '600 26px sans-serif';
    ctx.fillText(`📍 ${c.local}   |   Alvo: ${c.alvo}   |   ${new Date(c.data).toLocaleDateString('pt-BR')}`, 70, topY + 52);

    const drawWrap = (text, x, y, maxW, lineH, maxLines) => {
        const words = String(text || '').split(/\s+/);
        let line = '', count = 0;
        for (let i = 0; i < words.length; i++) {
            const test = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxW && line) {
                count++;
                if (count >= maxLines) { ctx.fillText(line + '...', x, y); return y + lineH; }
                ctx.fillText(line, x, y);
                line = words[i];
                y += lineH;
            } else {
                line = test;
            }
        }
        if (line) { ctx.fillText(line, x, y); y += lineH; }
        return y;
    };

    ctx.fillStyle = P.title;
    ctx.font = isStory ? '800 58px sans-serif' : '800 50px sans-serif';
    let y = drawWrap(c.titulo, 70, topY + 150, 940, isStory ? 72 : 62, 4);

    ctx.fillStyle = P.div;
    ctx.fillRect(70, y + 12, 940, 3);
    y += 72;

    ctx.fillStyle = P.body;
    ctx.font = isStory ? '400 36px sans-serif' : '400 32px sans-serif';
    y = drawWrap(c.fato, 70, y, 940, isStory ? 54 : 46, isStory ? 16 : 9);

    if (c.pedido) {
        y += 30;
        ctx.fillStyle = P.box;
        ctx.fillRect(70, y - 34, 940, 140);
        ctx.fillStyle = P.boxT;
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('SOLUÇÃO ESPERADA:', 94, y + 6);
        ctx.fillStyle = P.boxB;
        ctx.font = '500 28px sans-serif';
        drawWrap(c.pedido, 94, y + 48, 892, 38, 2);
    }

    ctx.fillStyle = P.foot;
    ctx.font = '600 24px sans-serif';
    ctx.fillText('Gerado no Cidadão BR — willehelm213.github.io/cidadao-br', 70, H - 60);

    cv.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cidadao-br-${isStory ? 'story' : 'card'}-${c.id}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
}

function exportarMural() {
    baixarArquivo(`cidadao-br-mural-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'Cidadão BR Mural', criticas: muralCriticas }, null, 2), 'application/json');
}

function importarMural(input) {
    const file = input.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
        try {
            const j = JSON.parse(String(r.result || '{}'));
            const arr = Array.isArray(j) ? j : j.criticas;
            if (!Array.isArray(arr)) throw new Error('inválido');
            let n = 0;
            arr.forEach(item => {
                if (item && item.titulo && item.fato && !muralCriticas.some(x => x.id === item.id)) {
                    muralCriticas.push(item); n++;
                }
            });
            muralCriticas.sort((a, b) => (b.data || 0) - (a.data || 0));
            lsSetJSON('cid_mural', muralCriticas);
            renderMural();
        } catch (_) {} finally { input.value = ''; }
    };
    r.readAsText(file);
}

// --- GUIA INTERATIVO DO JOGO POLÍTICO (TAB TEMAS — v11) ---
const POL_GUIA = {
    mun: [
        ['Prefeito e Vice-Prefeito (Executivo da Cidade)',
         '<strong>Onde fica:</strong> Prefeitura (Paço Municipal).<br><strong>Como entra:</strong> Eleição direta a cada 4 anos (2º turno só em cidades com +200 mil eleitores; até 1 reeleição seguida).<br><strong>O que faz:</strong> Comanda todo o orçamento municipal, licitações, asfalto, ônibus urbano, lixo, iluminação, creches/ensino fundamental, UBS/UPA, alvarás e IPTU.<br><strong>Merdas comuns:</strong> "Emergência fabricada" para dispensar licitação; aditivo infinito em obra; cabide de comissionados para comprar a Câmara; maquiagem/show pré-eleição; canetada no Plano Diretor para valorizar terreno de aliado.<br><strong>Como cobrar:</strong> Portal da Transparência da Prefeitura (5 maiores contratos + folha), e-SIC/LAI, denúncia documentada ao MPE e TCE.'],
        ['Vereadores (Câmara Municipal)',
         '<strong>Onde fica:</strong> Câmara Municipal.<br><strong>Como entra:</strong> Eleição proporcional a cada 4 anos (em cidades pequenas/médias, 1% a 2% dos votos já elegem; sem limite de reeleição).<br><strong>O que faz:</strong> Vota leis locais e o orçamento — e sua <strong>função principal é fiscalizar o Prefeito</strong> (CPI, contas do TCE, cassação).<br><strong>Merdas comuns:</strong> Virar "despachante" do Prefeito em troca de 10–30 cargos comissionados; votar autoaumento salarial em sessão relâmpago; criar leis inúteis (nome de rua) enquanto engaveta CPI.<br><strong>Como cobrar:</strong> Assistir às sessões (YouTube/presencial), conferir voto pelo nome e expor print na base eleitoral dele.'],
        ['Secretários e Cargos Comissionados (sem concurso)',
         '<strong>Como entra:</strong> Livre nomeação do Prefeito (muitos indicados por vereadores).<br><strong>O que faz:</strong> Tocam compras reais de remédios, merenda, lixo e asfalto, assinando termos de referência e liquidações.<br><strong>Merdas comuns:</strong> Direcionar edital para empresa combinada; atestar entrega que não existiu; manter funcionários fantasmas.<br><strong>Como cobrar:</strong> Pedir via LAI quem assinou o contrato/liquidação e encaminhar nome + documento ao MPE e TCE.<br><br><em>Nota: Não existe Judiciário Municipal — juízes, promotores e defensores pertencem ao Estado.</em>'],
        ['Cidades Pequenas vs. Médias vs. Grandes (~90% são pequenas)',
         '• <strong>Pequenas (até 65 mil hab. — ~90% do Brasil, +5 mil cidades, ~74 mi de pessoas):</strong> sobrevivem de FPM e emendas; a Prefeitura costuma ser o maior empregador (dependência política forte). Pela <strong>LC 237/2026</strong>, o Congresso dispensou cidades de até 65 mil hab. de comprovar regularidade fiscal/prestação anterior para receber transferências voluntárias/emendas (TCE/TCU seguem existindo, mas caiu a trava automática).<br><br>• <strong>Médias / Polos (65k–300k, ex.: Rondonópolis):</strong> receita própria + ICMS/IPVA altos, orçamentos de centenas de milhões a R$ 1+ bi, contratos pesados de lixo, asfalto, saúde e transporte.<br><br>• <strong>Grandes / Capitais (+300k):</strong> orçamentos bilionários, 2º turno obrigatório, mas burocracia gigante e cartelização de serviços.'],
        ['As 6 "merdas" clássicas no Municipal (radar rápido)',
         '1. <strong>Aditivo infinito:</strong> ganha barato e dobra o valor da obra depois.<br>2. <strong>Emergência fabricada:</strong> deixa faltar remédio/caminhão de propósito para contratar sem licitação.<br>3. <strong>Cabide de comissionados:</strong> 10–30 cargos por vereador da base para matar fiscalização.<br>4. <strong>Autoaumento salarial:</strong> reajuste próprio em votação relâmpago.<br>5. <strong>Maquiagem pré-eleição:</strong> asfalto "casca de ovo" e show caro em ano eleitoral.<br>6. <strong>Canetada no Plano Diretor:</strong> transforma área rural barata de aliado em loteamento urbano.']
    ],
    est: [
        ['Governador e Vice-Governador',
         '<strong>O que faz:</strong> Comanda PM, Polícia Civil e Bombeiros, Ensino Médio, hospitais regionais, presídios, estradas estaduais e arrecada ICMS/IPVA (obrigado a repassar 25% do ICMS e 50% do IPVA aos municípios).<br><strong>Merdas comuns:</strong> Bilhões em isenção opaca de ICMS para grupos amigos; terceirizar hospitais para OSs sem controle; fatiar obras de estradas; comprar a Assembleia com emendas e cargos.<br><strong>Como cobrar:</strong> Portal da Transparência do Estado, TCE, LAI estadual e MPE (ou MPF se houver verba federal).'],
        ['Deputados Estaduais (Assembleia Legislativa)',
         '<strong>O que faz:</strong> Leis estaduais, orçamento do Estado, emendas para o interior, fiscalizam o Governador e <strong>indicam parte dos conselheiros do TCE</strong>.<br><strong>Merdas comuns:</strong> Virar base submissa em troca de emendas/secretarias; criar auxílios/verbas indenizatórias; indicar ex-deputados aliados para vagas vitalícias no TCE.<br><strong>Como cobrar:</strong> Acompanhar votações nominais e gastos na Assembleia e cobrar os deputados votados na sua cidade.'],
        ['Conselheiros do TCE (Tribunal de Contas do Estado)',
         '<strong>Como entra:</strong> Maioria por <strong>indicação política</strong> (Governador e Assembleia — vitalício até 75 anos).<br><strong>O que faz:</strong> Auditam contas do Governador e de <strong>todos os Prefeitos</strong>; podem suspender licitações, multar e rejeitar contas (Ficha Limpa). <em>Não prendem — enviam indícios de crime ao MPE.</em><br><strong>Merdas comuns:</strong> Pegar leve com aliados que os indicaram, aprovar contas "com ressalvas" infinitas ou atrasar julgamento.<br><strong>Como cobrar:</strong> Ouvidoria e painéis do TCE + pressão via MPE/imprensa.'],
        ['Juízes/TJ, Promotores (MPE) e Defensoria Pública',
         '• <strong>Juízes/TJ:</strong> 1ª instância (concurso); no TJ, 20% entram pelo Quinto Constitucional (indicação política). Abusos/lentidão → <strong>CNJ</strong>.<br>• <strong>Promotores (MPE / GAECO):</strong> Concurso, independentes do Governador/Prefeito; investigam corrupção, firmam TACs e denunciam à Justiça. Omissão/abuso → <strong>CNMP</strong>.<br>• <strong>Defensoria Pública:</strong> Advogados gratuitos para baixa renda (saúde, família, criminal, consumidor).']
    ],
    uni: [
        ['Presidente, Ministros e os 2 Palcos de Brasília',
         '<strong>O que faz:</strong> Orçamento federal, PF, Receita, INSS, Bolsa Família, Universidades Federais, BRs, bancos públicos e indicações para STF/STJ/PGR/BC.<br><strong>Os 2 palcos reais:</strong> <em>Palco 1 (Plenário/Redes)</em> = gritos e cortes de 30s que raramente mudam voto. <em>Palco 2 (Bastidores, ter–qui)</em> = quem manda de verdade são os <strong>Presidentes da Câmara e Senado</strong> (controlam a pauta), <strong>Colégio de Líderes</strong>, <strong>Relatores</strong> e o <strong>Centrão</strong> (bloco pivô que troca votos por cargos e emendas).'],
        ['Deputados Federais (513) e Senadores (81)',
         '• <strong>Deputados (4 anos):</strong> Leis nacionais, orçamento, bilhões em emendas e abertura de impeachment. Merdas: autoaumento salarial (R$ 46.366,19), fundo eleitoral bilionário, "jabutis", votação simbólica/madrugada.<br>• <strong>Senadores (3 por UF — mandato de 8 anos):</strong> Revisam leis, sabatinam indicados (STF, PGR, BC) e julgam impeachment de Presidente e Ministros do STF. Como são só 3 por estado, pressão concentrada pesa muito.<br>• <strong>Manobra "Ato da Mesa no Recesso":</strong> aumentos de <em>auxílio-moradia</em> (ex.: R$ 5,5 mil → R$ 10,4 mil/mês no Senado em dez/2026), cota parlamentar (CEAP/CEAPS) e benefícios internos muitas vezes são assinados pela Presidência/Mesa Diretora em boletim administrativo, sem votação nominal em Plenário — evitando desgaste individual no painel.'],
        ['STF (11 Ministros), Cortes Superiores e Controle (PF, MPF, CGU, TCU)',
         '• <strong>STF:</strong> Indicados pelo Presidente + sabatina no Senado (até 75 anos). Guardiões da Constituição; críticas comuns: ativismo judicial, decisões monocráticas travando leis e pedidos de vista longos. O freio formal sobre o STF é o <strong>Senado Federal</strong>.<br>• <strong>PF / MPF / CGU / TCU:</strong> Servidores concursados, mas a cúpula (PGR, Diretor da PF, Ministro da CGU e Ministros do TCU) tem forte indicação política. Denúncias: Ouvidoria MPF, Fala.BR (CGU) e Ouvidoria TCU.'],
        ['Teoria dos Jogos no Congresso (incentivos reais)',
         '• <strong>Presidente/Base:</strong> quer aprovação, entrega e reeleição.<br>• <strong>Oposição:</strong> quer enfraquecer o governo e gerar cortes de rede.<br>• <strong>Centrão/Fisiológicos:</strong> maximizam cargos e emendas.<br>• <strong>Dilema do Prisioneiro:</strong> reformas difíceis custam voto no curto prazo; sabotar permite culpar o adversário.<br>• <strong>Benefício concentrado vs. custo espalhado:</strong> grandes setores financiam ambos os lados; direita e esquerda brigam na TV mas votam juntas em fundo eleitoral, emendas e blindagens.']
    ],
    trad: [
        ['Tradutor sem juridiquês (Sanção, Veto, PEC, LC, MP, Ato da Mesa)',
         '• <strong>Sanção vs. Veto:</strong> Congresso aprova → Presidente assina (sanciona) ou barra (veta). Maioria absoluta no Congresso <strong>derruba o veto</strong> e vira lei mesmo contra o Presidente.<br>• <strong>Lei Ordinária / LC / PEC / MP:</strong> <em>Ordinária</em> = maioria simples. <em>LC</em> = maioria absoluta (ex.: LRF). <em>PEC</em> = muda a Constituição (3/5 em 2 turnos nas 2 Casas). <em>MP</em> = decreto imediato do Presidente válido por até 120 dias.<br>• <strong>Ato da Mesa / Boletim Administrativo:</strong> canetada administrativa assinada pelo Presidente ou Mesa Diretora da Câmara/Senado que altera auxílios, cotas e regras internas <em>sem passar por votação nominal em Plenário</em>.<br>• <strong>Emenda Pix:</strong> dinheiro federal que parlamentar manda direto para prefeitura sem convênio detalhado prévio.<br>• <strong>LRF:</strong> o "limite do cartão" dos governos (receita vs. despesa e teto de folha).<br>• <strong>Fundo Eleitoral (pós-2015):</strong> após o STF proibir doação empresarial, o poder concentrou nos caciques que distribuem o FEFC.'],
        ['A Tradução Brutal: 3 perguntas para ler qualquer debate',
         '95% de qualquer discurso político complexo se desmonta com 3 perguntas objetivas:<br><br><strong>1. De onde sai o dinheiro?</strong> (imposto novo, corte em outra área ou dívida/inflação)<br><strong>2. Para quem vai o dinheiro ou o poder?</strong> (qual grupo, empresa ou cargo lucra)<br><strong>3. Quem paga o pato se der errado?</strong> (sem punição, o abuso vira regra)'],
        ['Cobrança Simétrica vs. "Passar Pano" Tribal',
         'Defender um lado político cegamente é cair em viés intragrupo + <em>sunk cost</em> emocional. Todos os espectros erram e devem ser medidos por <strong>métricas objetivas</strong> (saúde, educação, saneamento, segurança, contas públicas e poder de compra) — nunca por torcida.<br><br><strong>Armadilhas comuns nas redes:</strong> culpar o Presidente por escola estadual (competência do Governador) ou aceitar transferência de culpa na inflação de alimentos (que depende de safra, câmbio, frete, juros e impostos).'],
        ['Como construir liderança real (de onde você está)',
         '<strong>1. Vire o "tradutor" da realidade:</strong> quem traduz lei, contrato e orçamento em português simples, com dados e sem histeria, ganha autoridade natural rápido.<br><strong>2. Comece no seu raio de alavanca:</strong> bairro, escola/universidade, trabalho e cidade — quase ninguém fiscaliza com método.<br><strong>3. Independência financeira primeiro:</strong> quem entra na política precisando de cargo ou favor vira refém de cacique no primeiro mês; autonomia permite dizer "não".']
    ]
};

function setPolGuia(tab, btn) {
    document.querySelectorAll('#polGuiaPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const items = POL_GUIA[tab] || [];
    $('polGuiaBox').innerHTML = items.map(([t, b], i) =>
        `<details ${i === 0 ? 'open' : ''}><summary>${esc(t)}</summary><div class="body">${b}</div></details>`
    ).join('');
}
