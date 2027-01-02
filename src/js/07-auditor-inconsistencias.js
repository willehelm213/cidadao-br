// ==================== 9. RADAR DE INCONSISTÊNCIAS PÚBLICAS (v19) ====================
// Tetos oficiais da Lei nº 14.133/2021 atualizados pelo Decreto nº 12.807, de 29/12/2025 (vigência 2026)
const LICIT_LIMITS_2026 = {
    dispObraEng: 130984.20,     // Art. 75, I (obras, serviços de engenharia e manutenção de veículos)
    dispCompraServ: 65492.11,   // Art. 75, II (compras e outros serviços)
    prontoPagamento: 13098.41,  // Art. 95, § 2º (contrato verbal / pequenas compras)
    aditivoPadraoPct: 25,       // Art. 125 (obras, serviços ou compras)
    aditivoReformaPct: 50       // Art. 125 (reforma de edifício ou de equipamento)
};

let auditSeq = 0;
let auditFilter = 'todas';
let lastAuditFindings = [];
let lastEmendasPix = null;

async function fetchEmendasPixByCnpj(cnpjRaw) {
    const cnpj = String(cnpjRaw || '').replace(/\D/g, '').padStart(14, '0');
    if (cnpj.length !== 14) return null;
    const base = 'https://api.transferegov.gestao.gov.br/transferenciasespeciais';
    try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 9000);
        const r = await fetch(
            `${base}/plano_acao_especial?cnpj_beneficiario_plano_acao=eq.${cnpj}&order=ano_plano_acao.desc&limit=50`,
            { signal: ctl.signal }
        );
        clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const planos = await r.json();
        if (!Array.isArray(planos)) return null;
        if (!planos.length) {
            setApiHealth('transferegov', 'ok', '0 Emendas Pix para este CNPJ');
            return { cnpj, total: 0, valorTotal: 0, valorCusteio: 0, valorInvest: 0, impedidas: [], vencidasSemRelatorio: [], semContaEspecifica: [], inversaoContabil: [], itens: [] };
        }

        const ids = planos.map(p => Number(p.id_plano_acao)).filter(Number.isFinite);
        const idList = ids.join(',');
        const [ptRes, exRes, rgRes, rgnRes] = await Promise.allSettled([
            fetch(`${base}/plano_trabalho_especial?id_plano_acao=in.(${idList})`),
            fetch(`${base}/executor_especial?id_plano_acao=in.(${idList})`),
            fetch(`${base}/relatorio_gestao_especial?id_plano_acao=in.(${idList})`),
            fetch(`${base}/relatorio_gestao_novo_especial?id_plano_acao=in.(${idList})`)
        ]);

        const pts = ptRes.status === 'fulfilled' && ptRes.value.ok ? await ptRes.value.json() : [];
        const exs = exRes.status === 'fulfilled' && exRes.value.ok ? await exRes.value.json() : [];
        const rgs = rgRes.status === 'fulfilled' && rgRes.value.ok ? await rgRes.value.json() : [];
        const rgns = rgnRes.status === 'fulfilled' && rgnRes.value.ok ? await rgnRes.value.json() : [];

        const ptByPlano = new Map();
        (Array.isArray(pts) ? pts : []).forEach(pt => ptByPlano.set(pt.id_plano_acao, pt));
        const exByPlano = new Map();
        (Array.isArray(exs) ? exs : []).forEach(ex => {
            if (!exByPlano.has(ex.id_plano_acao)) exByPlano.set(ex.id_plano_acao, []);
            exByPlano.get(ex.id_plano_acao).push(ex);
        });
        const relSet = new Set([
            ...(Array.isArray(rgs) ? rgs : []).map(x => x.id_plano_acao),
            ...(Array.isArray(rgns) ? rgns : []).map(x => x.id_plano_acao)
        ]);

        const nowMs = Date.now();
        let valorTotal = 0, valorCusteio = 0, valorInvest = 0;
        const impedidas = [];
        const vencidasSemRelatorio = [];
        const semContaEspecifica = [];
        const inversaoContabil = [];

        const itens = planos.map(p => {
            const cust = Number(p.valor_custeio_plano_acao) || 0;
            const inv = Number(p.valor_investimento_plano_acao) || 0;
            const val = cust + inv;
            valorTotal += val;
            valorCusteio += cust;
            valorInvest += inv;

            const pt = ptByPlano.get(p.id_plano_acao) || null;
            const execs = exByPlano.get(p.id_plano_acao) || [];
            const temRelatorio = relSet.has(p.id_plano_acao);
            const objetos = execs.map(e => String(e.objeto_executor || '').trim()).filter(Boolean);
            const objetoTxt = objetos.join(' | ');
            const fimExec = pt?.data_fim_execucao_plano_trabalho ? Date.parse(pt.data_fim_execucao_plano_trabalho) : NaN;
            const prazoVencido = Number.isFinite(fimExec) && fimExec < nowMs;
            const impedida = /IMPEDID/i.test(String(p.situacao_plano_acao || '')) || Boolean(p.motivo_impedimento_plano_acao);
            const contaNaoEsp = execs.some(e => /^n[aã]o$/i.test(String(e.ind_recursos_gerenciados_conta_especifica_executor || '').trim()));
            const pareceEventoEmInvest = inv > 0 && /\b(evento|show|festa|festival|carnaval|reveillon|celebra)\b/i.test(objetoTxt);

            const item = {
                id: p.id_plano_acao,
                codigo: p.codigo_plano_acao || String(p.id_plano_acao),
                ano: p.ano_plano_acao,
                parlamentar: p.nome_parlamentar_emenda_plano_acao || 'N/I',
                area: p.codigo_descricao_areas_politicas_publicas_plano_acao || 'Área não informada',
                situacao: p.situacao_plano_acao || '',
                impedimento: p.motivo_impedimento_plano_acao || '',
                custeio: cust,
                investimento: inv,
                total: val,
                objeto: objetoTxt,
                fimExecStr: Number.isFinite(fimExec) ? new Date(fimExec).toLocaleDateString('pt-BR') : '',
                prazoVencido,
                temRelatorio,
                contaNaoEsp,
                pareceEventoEmInvest
            };

            if (impedida) impedidas.push(item);
            if (prazoVencido && !temRelatorio && !impedida) vencidasSemRelatorio.push(item);
            if (contaNaoEsp) semContaEspecifica.push(item);
            if (pareceEventoEmInvest) inversaoContabil.push(item);
            return item;
        });

        setApiHealth('transferegov', 'ok', `${itens.length} Emendas Pix (${fmtCompact(valorTotal)})`);
        return {
            cnpj,
            total: itens.length,
            valorTotal,
            valorCusteio,
            valorInvest,
            impedidas,
            vencidasSemRelatorio,
            semContaEspecifica,
            inversaoContabil,
            itens
        };
    } catch (_) {
        setApiHealth('transferegov', 'erro', 'TransfereGov indisponível no momento');
        return null;
    }
}

// Função pura de cruzamento de inconsistências na esfera pública (testada em tests/app.test.mjs)
function detectCityInconsistencies(diag, emendas = null, ctx = {}) {
    const out = [];
    if (!diag || !diag.nome) return out;
    const isDf = Boolean(ctx.isDf);
    const tetoLrf = isDf ? 49 : 54;
    const prudLrf = isDf ? 46.55 : 51.3;
    const alertaLrf = isDf ? 44.1 : 48.6;

    // 1. Caixa Cheio (Superávit) vs. Déficit grave de Saneamento/Água
    if (diag.saldo != null && diag.saldo > 0) {
        const faltaEsg = diag.esg != null ? Math.max(0, 100 - diag.esg) : 0;
        const faltaAgua = diag.agua != null ? Math.max(0, 100 - diag.agua) : 0;
        if (faltaEsg >= 15 || faltaAgua >= 8) {
            const semEsgHab = diag.pop && faltaEsg > 0 ? Math.round(diag.pop * (faltaEsg / 100)) : 0;
            out.push({
                id: 'caixa_vs_saneamento',
                cat: 'infra',
                sev: faltaEsg >= 30 ? 'alert' : 'warn',
                titulo: 'Caixa com Superávit × Moradores sem Saneamento Básico',
                fato: `Em ${diag.nome}, o caixa fechou com superávit de ${fmtCompact(diag.saldo)} (${diag.saldoAno || 'IBGE'}), mas ${faltaEsg >= 15 ? `${faltaEsg.toFixed(1)}% da cidade${semEsgHab ? ` (~${semEsgHab.toLocaleString('pt-BR')} pessoas)` : ''} segue sem esgoto adequado` : `${faltaAgua.toFixed(1)}% segue sem rede geral de água`}.`,
                porque: 'Desmonta a desculpa comum de "falta de verba": sobrou dinheiro no orçamento anual enquanto metas obrigatórias do Marco do Saneamento (Lei 14.026/2020: 99% água e 90% esgoto até 2033) permanecem atrasadas.',
                temaCob: 'a',
                perguntaExtra: `Considerando o superávit orçamentário de ${fmtCompact(diag.saldo)} (${diag.saldoAno}) frente ao déficit de saneamento (água ${diag.agua ?? '--'}% / esgoto ${diag.esg ?? '--'}%), qual a destinação financeira dada ao saldo positivo e quais contratos/obras de saneamento estão em execução por bairro?`
            });
        }
    }

    // 2. Saúde cumpre o piso global (>=15%), mas faltam remédios (<4%) ou investimentos (<3%)
    if (diag.saudePct != null) {
        if (diag.saudePct < 15) {
            out.push({
                id: 'saude_abaixo_piso',
                cat: 'saude',
                sev: 'alert',
                titulo: 'Aplicação em Saúde ABAIXO do Piso Constitucional de 15%',
                fato: `${diag.nome} declarou apenas ${diag.saudePct.toFixed(2)}% em Saúde no SIOPS (${diag.saudeAno}), abaixo do mínimo legal de 15% (LC 141/2012).`,
                porque: 'Descumprimento de piso constitucional é irregularidade grave sujeita a rejeição de contas no TCE, intervenção e ação do Ministério Público.',
                temaCob: 's',
                perguntaExtra: `Diante do índice de ${diag.saudePct.toFixed(2)}% no SIOPS ${diag.saudeAno} (abaixo do piso de 15% da LC 141/2012), qual o plano imediato de recomposição orçamentária do Fundo Municipal de Saúde?`
            });
        } else if ((diag.saudeRemedios != null && diag.saudeRemedios < 4) || (diag.saudeInvest != null && diag.saudeInvest < 2.5)) {
            out.push({
                id: 'saude_papel_vs_ponta',
                cat: 'saude',
                sev: 'warn',
                titulo: 'Saúde "Verde no Papel" × Migalha para Remédios e Equipamentos',
                fato: `O município aplica ${diag.saudePct.toFixed(1)}% em Saúde (cumpre os 15%), porém apenas ${diag.saudeRemedios != null ? diag.saudeRemedios.toFixed(1) + '% vai para medicamentos' : ''}${diag.saudeRemedios != null && diag.saudeInvest != null ? ' e ' : ''}${diag.saudeInvest != null ? diag.saudeInvest.toFixed(1) + '% para obras/equipamentos' : ''} (SIOPS ${diag.saudeAno}).`,
                porque: 'Explica por que falta remédio básico ou aparelho na UBS mesmo quando a prefeitura anuncia recorde de gastos em saúde: quase todo o recurso morre na estrutura meio, restando fração mínima para insumos na ponta.',
                temaCob: 's',
                perguntaExtra: `Embora o gasto total em Saúde seja de ${diag.saudePct.toFixed(1)}% (SIOPS ${diag.saudeAno}), apenas ${diag.saudeRemedios ?? '--'}% foi destinado a medicamentos e ${diag.saudeInvest ?? '--'}% a investimentos. Solicito a relação de medicamentos da RENAME atualmente em falta nas UBS e os maiores contratos de custeio do Fundo de Saúde.`
            });
        }

        if (diag.saudeTerceiros != null && diag.saudeTerceiros >= 15) {
            out.push({
                id: 'saude_terceirizacao_alta',
                cat: 'saude',
                sev: 'warn',
                titulo: 'Alta Fatia da Saúde Drenada por Terceirizados PJ',
                fato: `${diag.saudeTerceiros.toFixed(1)}% de todo o orçamento da Saúde de ${diag.nome} está concentrado em serviços de terceiros/PJ (SIOPS ${diag.saudeAno}).`,
                porque: 'Contratos altos com empresas terceirizadas/OS para plantões e gestão exigem fiscalização rigorosa de escala real (CNES) vs. valores pagos para evitar plantões fantasmas ou sobrepreço.',
                temaCob: 's',
                perguntaExtra: `Com ${diag.saudeTerceiros.toFixed(1)}% da Saúde comprometidos com serviços de terceiros PJ (SIOPS ${diag.saudeAno}), solicito a lista das empresas/OS contratadas, valores pagos nos últimos 12 meses e onde são publicadas as escalas nominais de plantão.`
            });
        }
    }

    // 3. Educação: abaixo do piso OU gasto alto com IDEB baixo
    if (diag.educPct != null && diag.educPct < 25) {
        out.push({
            id: 'educ_abaixo_piso',
            cat: 'educ',
            sev: 'alert',
            titulo: 'Educação ABAIXO do Mínimo Constitucional de 25%',
            fato: `${diag.nome} aplicou ${diag.educPct.toFixed(2)}% em Educação (SIOPE ${diag.educAno}), violando o piso de 25% do Art. 212 da Constituição Federal.`,
            porque: 'Retira dinheiro carimbado das escolas públicas e configura infração constitucional passível de representação imediata ao TCE e MP.',
            temaCob: 'd',
            perguntaExtra: `Considerando a aplicação de ${diag.educPct.toFixed(2)}% no SIOPE ${diag.educAno} (abaixo dos 25% do Art. 212 da CF), solicito justificativa contábil oficial e cronograma de compensação.`
        });
    } else {
        const idebIniVal = diag.idebIni?.val ?? null;
        const idebFinVal = diag.idebFin?.val ?? null;
        if ((diag.educPct == null || diag.educPct >= 25) && ((idebIniVal != null && idebIniVal < 5.5) || (idebFinVal != null && idebFinVal < 4.8))) {
            out.push({
                id: 'educ_verba_vs_ideb',
                cat: 'educ',
                sev: 'warn',
                titulo: 'Dinheiro da Educação Gasto × Nota do IDEB Abaixo da Meta',
                fato: `${diag.educPct != null ? `Apesar de aplicar ${diag.educPct.toFixed(1)}% em Educação (SIOPE ${diag.educAno}), o ` : 'O '}IDEB da rede em ${diag.nome} está em ${idebIniVal ?? '--'} (anos iniciais) e ${idebFinVal ?? '--'} (anos finais), abaixo da referência nacional de 6,0.`,
                porque: 'Quando o orçamento obrigatório é gasto mas o aprendizado trava, é sinal clássico para auditar se a verba está indo para infraestrutura das salas e professores ou sendo diluída em contratos-meio/kits caros.',
                temaCob: 'd',
                perguntaExtra: `Diante do IDEB de ${idebIniVal ?? '--'} (anos iniciais) e ${idebFinVal ?? '--'} (anos finais) frente à aplicação de ${diag.educPct != null ? diag.educPct.toFixed(1) + '%' : 'recursos do MDE'}, solicito os maiores contratos da Secretaria de Educação nos últimos 12 meses, a lista de escolas com obras/climatização pendentes e o déficit atual de professores.`
            });
        }
    }

    if (diag.educFundeb != null && diag.educFundeb < 70) {
        out.push({
            id: 'fundeb_abaixo_70',
            cat: 'educ',
            sev: 'alert',
            titulo: 'FUNDEB Abaixo do Piso Legal de 70% para Professores',
            fato: `Apenas ${diag.educFundeb.toFixed(2)}% do FUNDEB foi destinado à remuneração dos profissionais da educação básica (piso constitucional: 70% — Art. 212-A CF).`,
            porque: 'Verba carimbada de valorização docente não está chegando aos professores conforme manda a Constituição.',
            temaCob: 'd',
            perguntaExtra: `Com o indicador FUNDEB em ${diag.educFundeb.toFixed(2)}% (abaixo do mínimo de 70% do Art. 212-A da CF), onde está retido o saldo do fundo e qual a previsão de pagamento/valorização do magistério?`
        });
    }

    // 4. Arrecadação per capita alta vs. indicadores sociais críticos
    if (diag.pcVal != null && diag.pcVal >= 5000) {
        const mortVal = diag.mortInf?.val ?? null;
        if ((mortVal != null && mortVal > 13) || (diag.esg != null && diag.esg < 75)) {
            out.push({
                id: 'cidade_rica_entrega_baixa',
                cat: 'fiscal',
                sev: 'warn',
                titulo: 'Orçamento de Cidade Rica × Indicadores Vitais Baixos',
                fato: `${diag.nome} arrecada ${fmtBRL(diag.pcVal)} por habitante/ano, mas registra ${mortVal != null && mortVal > 13 ? `mortalidade infantil de ${mortVal} por mil nascidos` : `apenas ${diag.esg}% de esgoto adequado`}.`,
                porque: 'Mostra baixa eficiência na conversão de impostos em bem-estar real: o município tem capacidade financeira muito acima da média, mas falha na entrega básica.',
                temaCob: 'o',
                perguntaExtra: `Com receita per capita de ${fmtBRL(diag.pcVal)}/hab, solicito o demonstrativo de investimentos executados versus despesas correntes/publicidade e os indicadores de resultado das secretarias.`
            });
        }
    }

    // 5. Folha de Pessoal LRF (Alerta / Prudencial / Estouro)
    if (diag.rgfPct != null && diag.rgfPct >= alertaLrf) {
        const estourou = diag.rgfPct > tetoLrf;
        const prud = diag.rgfPct >= prudLrf;
        out.push({
            id: 'folha_lrf_pressao',
            cat: 'fiscal',
            sev: estourou ? 'alert' : 'warn',
            titulo: estourou
                ? `Folha de Pessoal ESTOUROU o Teto da LRF (${diag.rgfPct.toFixed(2)}% > ${tetoLrf}%)`
                : prud
                  ? `Folha Atingiu o Limite Prudencial (${diag.rgfPct.toFixed(2)}% ≥ ${prudLrf.toLocaleString('pt-BR')}%)`
                  : `Folha de Pessoal em Zona de Alerta Fiscal (${diag.rgfPct.toFixed(2)}%)`,
            fato: `A Despesa Total com Pessoal está em ${diag.rgfPct.toFixed(2)}% da Receita Corrente Líquida no SICONFI (${diag.rgfPer})${diag.rgfDtp ? ` — ${fmtCompact(diag.rgfDtp)}` : ''}.`,
            porque: estourou
                ? 'A Constituição (art. 169) e a LRF (art. 23) obrigam corte imediato de pelo menos 20% dos cargos em comissão e funções de confiança!'
                : 'Folha inchada suga a capacidade de investimento em obras/manutenção e exige auditoria imediata da quantidade de cargos comissionados.',
            temaCob: 'f',
            perguntaExtra: `Com a Despesa com Pessoal em ${diag.rgfPct.toFixed(2)}% da RCL (SICONFI ${diag.rgfPer}), solicito a relação nominal completa e atualizada de todos os cargos em comissão e contratações temporárias, com lotação, atribuições e remuneração.`
        });
    }

    // 6. Emendas Pix (TransfereGov) — Prazo vencido sem relatório, Impedidas, Sem Conta Específica, Inversão Contábil
    if (emendas && emendas.total > 0) {
        if (emendas.vencidasSemRelatorio.length > 0) {
            const somaVenc = emendas.vencidasSemRelatorio.reduce((s, x) => s + x.total, 0);
            const listaCod = emendas.vencidasSemRelatorio.slice(0, 4).map(x => `${x.codigo} (${x.parlamentar}, ${fmtCompact(x.total)}, fim ${x.fimExecStr})`).join('; ');
            out.push({
                id: 'emenda_pix_sem_relatorio',
                cat: 'infra',
                sev: 'alert',
                titulo: `${emendas.vencidasSemRelatorio.length} Emenda(s) Pix com Prazo Vencido e SEM Relatório de Gestão`,
                fato: `Somam ${fmtCompact(somaVenc)} recebidos via Transferência Especial com prazo de execução já encerrado e nenhum Relatório de Gestão registrado no TransfereGov: ${listaCod}.`,
                porque: 'Pela decisão do STF na ADPF 854 e normas do TCU, prefeituras são obrigadas a prestar contas do resultado físico e financeiro das Emendas Pix. Prazo vencido sem relatório é alerta máximo para cobrar notas fiscais e entrega da obra/serviço.',
                temaCob: 'o',
                perguntaExtra: `No sistema federal TransfereGov constam Transferências Especiais (Emendas Pix) com prazo de execução encerrado e sem Relatório de Gestão homologado (${listaCod}). Solicito cópia integral dos processos de execução, notas fiscais, extratos bancários e comprovação de entrega física.`
            });
        }

        if (emendas.impedidas.length > 0) {
            const somaImp = emendas.impedidas.reduce((s, x) => s + x.total, 0);
            const listaImp = emendas.impedidas.slice(0, 3).map(x => `${x.codigo} (${x.parlamentar}, ${fmtCompact(x.total)} — ${x.impedimento || 'Impedida'})`).join('; ');
            out.push({
                id: 'emenda_pix_impedida',
                cat: 'infra',
                sev: 'warn',
                titulo: `${fmtCompact(somaImp)} em Emenda(s) Pix Travada(s) / Impedida(s)`,
                fato: `${emendas.impedidas.length} plano(s) de ação de ${diag.nome} constam como IMPEDIDOS no TransfereGov: ${listaImp}.`,
                porque: 'Verba federal indicada para a cidade ficou travada por falha técnica, falta de documentação ou perda de prazo na análise do plano de trabalho.',
                temaCob: 'o',
                perguntaExtra: `Quais providências a Prefeitura adotou para sanar o impedimento técnico das Transferências Especiais travadas no TransfereGov (${listaImp}) e evitar a perda definitiva de ${fmtCompact(somaImp)}?`
            });
        }

        if (emendas.inversaoContabil.length > 0) {
            const exInv = emendas.inversaoContabil[0];
            out.push({
                id: 'emenda_pix_evento_investimento',
                cat: 'infra',
                sev: 'alert',
                titulo: 'Possível Inversão Contábil: Evento/Festa Lançado como "Investimento"',
                fato: `O plano ${exInv.codigo} (${exInv.parlamentar}) registra ${fmtCompact(exInv.investimento)} como despesa de capital (investimento) para o objeto: "${exInv.objeto}".`,
                porque: 'Pela Lei 4.320/1964 (art. 12, § 4º), eventos/shows festivos são despesas de custeio corrente, não investimento permanente de capital (que o Art. 166-A, § 5º da CF exige em no mínimo 70% das Emendas Pix). Vale acionar o TCE/TCU para auditar a classificação.',
                temaCob: 'o',
                perguntaExtra: `No plano de ação ${exInv.codigo} do TransfereGov, o objeto "${exInv.objeto}" foi classificado como despesa de Investimento (${fmtCompact(exInv.investimento)}). Solicito o parecer técnico-contábil que fundamentou essa classificação frente ao art. 12, § 4º da Lei 4.320/1964 e ao art. 166-A, § 5º da CF.`
            });
        } else if (emendas.valorTotal > 0) {
            const pctInv = (emendas.valorInvest / emendas.valorTotal) * 100;
            if (pctInv < 70) {
                out.push({
                    id: 'emenda_pix_baixo_investimento',
                    cat: 'infra',
                    sev: 'warn',
                    titulo: `Emendas Pix com Apenas ${pctInv.toFixed(0)}% em Obras/Equipamentos (Piso CF: 70%)`,
                    fato: `Do total de ${fmtCompact(emendas.valorTotal)} em Emendas Pix mapeadas para ${diag.nome}, ${fmtCompact(emendas.valorCusteio)} (${(100 - pctInv).toFixed(0)}%) foram para custeio e só ${fmtCompact(emendas.valorInvest)} (${pctInv.toFixed(0)}%) para investimentos.`,
                    porque: 'O Art. 166-A, § 5º da Constituição Federal determina que pelo menos 70% das transferências especiais sejam aplicadas em despesas de capital (obras e equipamentos permanentes), não em custeio do dia a dia.',
                    temaCob: 'o',
                    perguntaExtra: `Considerando que apenas ${pctInv.toFixed(1)}% das Transferências Especiais de ${diag.nome} no TransfereGov estão alocadas em investimento (abaixo da diretriz de 70% em capital do Art. 166-A, § 5º da CF), solicito o demonstrativo consolidado de aplicação em obras e equipamentos.`
                });
            }
        }

        if (emendas.semContaEspecifica.length > 0) {
            out.push({
                id: 'emenda_pix_sem_conta_especifica',
                cat: 'fiscal',
                sev: 'warn',
                titulo: `${emendas.semContaEspecifica.length} Emenda(s) Pix Declaradas Fora de Conta Específica`,
                fato: `Executores declararam no TransfereGov que os recursos não são gerenciados em conta bancária específica (${emendas.semContaEspecifica.slice(0, 3).map(x => x.codigo).join(', ')}).`,
                porque: 'Misturar verba federal com outras contas dificulta rastrear para qual fornecedor o dinheiro saiu — contrariando o dever de rastreabilidade total fixado pelo STF (ADPF 854) e TCU.',
                temaCob: 'o',
                perguntaExtra: `Por qual razão os planos de ação ${emendas.semContaEspecifica.slice(0, 4).map(x => x.codigo).join(', ')} constam no TransfereGov com indicador de conta específica = "Não", e onde estão publicados os extratos bancários integrais dessas movimentações?`
            });
        }
    }

    return out;
}

async function runCityInconsistencyAudit(uf, mun) {
    const seq = ++auditSeq;
    lastAuditFindings = [];
    lastEmendasPix = null;
    updateAuditBadges();

    if (!uf || !mun) {
        renderCityAuditPanel();
        return;
    }

    const munId = munMap[mun];
    const siconfiAll = await getSiconfiEntes();
    const cnpj = munId && siconfiAll[String(munId)] ? siconfiAll[String(munId)][0] : '';
    const emendas = cnpj ? await fetchEmendasPixByCnpj(cnpj) : null;
    if (seq !== auditSeq) return;

    lastEmendasPix = emendas;
    lastAuditFindings = detectCityInconsistencies(cityDiag, emendas, { isDf: uf === 'DF' || String(munId) === '5300108' });
    updateAuditBadges();
    renderCityAuditPanel();
}

function updateAuditBadges() {
    const n = lastAuditFindings.length;
    const graves = lastAuditFindings.filter(x => x.sev === 'alert').length;
    if ($('hubAuditTag')) {
        $('hubAuditTag').textContent = n > 0
            ? `${graves ? '🚨' : '⚠️'} ${n} achado(s) na cidade`
            : '7 APIs · Auditoria';
    }
    const callout = $('diagAuditCallout');
    if (callout) {
        if (!cityDiag?.nome) {
            callout.style.display = 'none';
            callout.innerHTML = '';
        } else {
            callout.style.display = 'block';
            callout.innerHTML = n > 0
                ? `<div class="insight ${graves ? 'alert' : 'warn'}"><strong>🔎 Radar detectou ${n} inconsistência(s) nos dados cruzados de ${esc(cityDiag.nome)}${graves ? ` (${graves} crítica)` : ''}:</strong> contradições entre caixa, pisos, entrega real ou Emendas Pix.<div class="btn-wrap"><button onclick="openModule('auditoria')">🔎 Abrir Radar de Inconsistências ›</button></div></div>`
                : `<div class="insight ok"><strong>🔎 Radar de Inconsistências:</strong> nenhuma contradição macro automática disparou nos indicadores cruzados. Use a <strong>Auditoria de Campo</strong> para fiscalizar obras, escolas, UBS e contratos específicos.<div class="btn-wrap"><button class="outline" onclick="openModule('auditoria')">🔎 Abrir Auditoria de Campo & Contratos ›</button></div></div>`;
        }
    }
}

function setAuditFilter(f, btn) {
    auditFilter = f;
    document.querySelectorAll('#auditFilterRow .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderCityAuditPanel();
}

function cobrarInconsistenciaDetectada(finding) {
    if (!finding) return;
    $('cEsf').value = 'm';
    $('cTipo').value = finding.sev === 'alert' ? 'mp' : 'lai';
    $('cTema').value = finding.temaCob || 'o';
    delete rascunhos[chaveCob()];
    montaCobranca();
    if (finding.perguntaExtra) {
        $('cTxt').value = $('cTxt').value.replace(
            P_TEMAS[$('cTema').value].q,
            `${P_TEMAS[$('cTema').value].q}\n\nInconsistência específica apurada em bases oficiais:\n• ${finding.fato}\n• Pergunta objetiva: ${finding.perguntaExtra}`
        );
        rascunhos[chaveCob()] = $('cTxt').value;
    }
    openModule('politica');
    switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]);
    setTimeout(() => $('cTxt')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
}

function renderCityAuditPanel() {
    const box = $('cityAuditBox');
    const emBox = $('emendasPixBox');
    if (!box) return;

    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    if (!uf || !mun || !cityDiag?.nome) {
        if ($('auditCityBadge')) $('auditCityBadge').textContent = '--';
        box.className = 'insight';
        box.innerHTML = 'Selecione seu <strong>Estado (UF)</strong> e <strong>Cidade</strong> no topo para cruzar automaticamente IBGE, Saúde (SIOPS), Educação (SIOPE), Folha (SICONFI) e Emendas Pix (TransfereGov).';
        if (emBox) emBox.innerHTML = '';
        return;
    }

    if ($('auditCityBadge')) $('auditCityBadge').textContent = cityDiag.nome;
    const list = auditFilter === 'todas' ? lastAuditFindings : lastAuditFindings.filter(x => x.cat === auditFilter);

    if (!lastAuditFindings.length) {
        box.className = 'insight ok';
        box.innerHTML = `<strong>✅ Nenhuma inconsistência macro detectada automaticamente em ${esc(cityDiag.nome)}.</strong><br>Os pisos e cruzamentos gerais não dispararam alerta. Use os cartões abaixo para auditar <strong>obras na rua, escolas, UBS e contratos/aditivos</strong>.`;
    } else if (!list.length) {
        box.className = 'insight';
        box.innerHTML = `Nenhuma inconsistência nesta categoria específica (${lastAuditFindings.length} encontrada(s) no total — toque em <strong>Todas</strong>).`;
    } else {
        box.className = '';
        box.innerHTML = list.map(f => {
            const actQuick = regAction(() => openQuickDispatchModal({
                tituloModal: `🚀 Enviar Cobrança: ${f.titulo}`,
                esf: 'm',
                tipo: f.sev === 'alert' ? 'mp' : 'lai',
                temaCob: f.temaCob || 'o',
                temaNome: f.titulo,
                fato: f.fato,
                pergunta: f.perguntaExtra,
                protLabel: `Radar • ${f.titulo.slice(0, 34)}`
            }));
            const actCob = regAction(() => cobrarInconsistenciaDetectada(f));
            const actMur = regAction(() => {
                const catMap = { infra: 'Cidade / Infra', educ: 'Educação / Universidade', saude: 'Saúde / SUS', fiscal: 'Política / Órgão' };
                enviarParaMural(catMap[f.cat] || 'Política / Órgão', `Prefeitura de ${cityDiag.nome}`, `${f.fato}\n\nPor que cobrar: ${f.porque}`);
                $('mTitulo').value = f.titulo;
            });
            return `
                <div class="insight ${f.sev === 'alert' ? 'alert' : 'warn'}">
                    <strong>${f.sev === 'alert' ? '🚨' : '⚠️'} ${esc(f.titulo)}</strong><br>
                    <strong>O que os dados mostram:</strong> ${esc(f.fato)}<br>
                    <strong>Por que é inconsistência:</strong> ${esc(f.porque)}
                    <div class="btn-wrap">
                        <button data-act="${actQuick}">🚀 ${f.sev === 'alert' ? 'Enviar ao MP/TCE Agora (1 Toque)' : 'Enviar LAI Agora (1 Toque)'}</button>
                        <button class="outline" data-act="${actCob}">✏️ Personalizar</button>
                        <button class="outline" data-act="${actMur}">📢 Mural</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    if (emBox) {
        const em = lastEmendasPix;
        if (!em) {
            emBox.innerHTML = '';
        } else if (em.total === 0) {
            emBox.innerHTML = `<div class="subtitle">TransfereGov (CNPJ ${esc(fmtCnpj(em.cnpj))}): nenhuma Transferência Especial ("Emenda Pix") registrada para a prefeitura.</div>`;
        } else {
            const rows = em.itens.slice(0, 15).map(it => {
                const tags = [];
                if (/IMPEDID/i.test(it.situacao) || it.impedimento) tags.push('<span class="sem-chip alert">🔴 Impedida</span>');
                else if (it.prazoVencido && !it.temRelatorio) tags.push('<span class="sem-chip alert">🚨 Prazo vencido s/ relatório</span>');
                else if (it.temRelatorio) tags.push('<span class="sem-chip ok">🟢 Com relatório</span>');
                else tags.push(`<span class="sem-chip">${esc(it.situacao || 'Em execução')}</span>`);
                if (it.contaNaoEsp) tags.push('<span class="sem-chip warn">⚠️ S/ conta específica</span>');
                if (it.pareceEventoEmInvest) tags.push('<span class="sem-chip alert">🚨 Evento em Investimento</span>');
                return `
                    <div class="list-item">
                        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                            <strong>${esc(String(it.ano))} • ${esc(it.parlamentar)}</strong>
                            <strong style="color:var(--accent);">${fmtBRL(it.total)}</strong>
                        </div>
                        <div class="metric-note">Plano <code>${esc(it.codigo)}</code> • ${esc(it.area)} • Invest.: ${fmtCompact(it.investimento)} | Custeio: ${fmtCompact(it.custeio)}${it.fimExecStr ? ` • Fim exec.: ${esc(it.fimExecStr)}` : ''}</div>
                        ${it.objeto ? `<div style="font-size:12px; margin-top:3px;"><strong>Objeto declarado:</strong> ${esc(it.objeto)}</div>` : ''}
                        ${it.impedimento ? `<div style="font-size:11.5px; color:var(--no); margin-top:2px;"><strong>Motivo do bloqueio:</strong> ${esc(it.impedimento)}</div>` : ''}
                        <div class="semaforo-row" style="margin:5px 0 0 0;">${tags.join('')}</div>
                    </div>
                `;
            }).join('');
            emBox.innerHTML = `
                <details>
                    <summary>💸 Raio-X das Emendas Pix da Prefeitura (${em.total} planos • ${fmtCompact(em.valorTotal)})</summary>
                    <div class="body">
                        <div class="subtitle" style="margin-top:0;">Fonte ao vivo: <strong>TransfereGov</strong> (CNPJ ${esc(fmtCnpj(em.cnpj))}). Confira se o objeto declarado abaixo realmente foi entregue na sua cidade!</div>
                        ${rows}
                    </div>
                </details>
            `;
        }
    }
}

// ==================== AUDITORIA DE CAMPO (6 SETORES DO DIA A DIA) ====================
const FIELD_SECTORS = {
    obras: {
        nome: 'Infraestrutura & Obras Públicas',
        muralCat: 'Cidade / Infra',
        orgao: 'Secretaria Municipal de Obras / Infraestrutura e Fiscalização do TCE',
        flags: [
            ['ob_placa', 'Obra pública sem placa visível contendo valor do contrato, CNPJ da empreiteira, engenheiro (ART) e data de início/entrega', 'Lei 14.133/2021 (art. 94 — publicidade obrigatória) e Art. 37 da Constituição Federal'],
            ['ob_parada', 'Obra paralisada, abandonada ou em ritmo tartaruga além do prazo prometido', 'Lei 14.133/2021 (art. 115, § 5º — dever de divulgar motivo de paralisação) e fiscalização do TCE'],
            ['ob_qualidade', 'Asfalto novo já esfarelando/abrindo buraco, calçada cedendo ou infiltração poucos meses após entrega', 'Código Civil (art. 618 — garantia obrigatória de 5 anos da empreiteira) e Lei 14.133/2021 (art. 140, § 6º)'],
            ['ob_aditivo', 'Reforma ou obra que encareceu repetidas vezes por aditivos sem mudança clara no projeto', 'Lei 14.133/2021 (art. 125 — limite de 25% p/ obras e 50% p/ reforma)'],
            ['ob_inacabada', 'Obra "inaugurada" com festa/placa mas ainda inacabada ou fechada ao público', 'Art. 37 CF (princípios da moralidade e eficiência) e Lei de Improbidade (Lei 8.429/1992)']
        ],
        perguntas: [
            'Qual o número do contrato/licitação, CNPJ da empresa executora, valor original e soma já paga (empenhada e liquidada) até a presente data?',
            'Onde estão publicados os boletins de medição assinados pelo fiscal do contrato e o cronograma atualizado de entrega?',
            'Caso haja defeito precoce ou paralisação, a empreiteira já foi notificada para reparo gratuito na garantia legal de 5 anos (art. 618 do Código Civil)?'
        ]
    },
    educ: {
        nome: 'Educação, Escolas & Campus',
        muralCat: 'Educação / Universidade',
        orgao: 'Secretaria de Educação / Reitoria, Conselho Escolar e Promotoria da Educação (MP)',
        flags: [
            ['ed_prof', 'Turmas ficando sem aula / falta recorrente de professores no semestre letivo', 'Constituição Federal (arts. 205 e 206, VII) e LDB (Lei 9.394/1996 — mínimo de 200 dias letivos e 800h)'],
            ['ed_infra', 'Salas sem ventilação/climatização, goteiras, fiação exposta ou banheiros interditados apesar dos repasses de manutenção (PDDE)', 'LDB (art. 4º, IX — padrões mínimos de qualidade de ensino) e Resolução FNDE do PDDE'],
            ['ed_merenda', 'Merenda escolar rala, faltando itens básicos ou sem cardápio assinado por nutricionista no mural', 'Lei nº 11.947/2009 (PNAE — controle pelo Conselho de Alimentação Escolar / CAE)'],
            ['ed_transp', 'Ônibus/van escolar superlotado, quebrando na estrada, sem cinto de segurança ou atrasando constantemente', 'Código de Trânsito Brasileiro (arts. 136 a 139 — inspeção semestral e requisitos de transporte escolar)'],
            ['ed_lab', 'Laboratórios, computadores, livros ou quadra existentes mas trancados/sem uso pelos estudantes', 'Princípio da eficiência administrativa (Art. 37 CF) e prestação de contas do PDDE/campus']
        ],
        perguntas: [
            'Quanto a unidade recebeu e executou nos últimos 12 meses via PDDE, PNAE (merenda) e orçamento próprio de manutenção?',
            'Qual o quadro previsto versus efetivo de professores lotados na unidade e o cronograma oficial de reposição das aulas não dadas?',
            'Quais atas recentes do Conselho Escolar / CAE aprovaram a aplicação dos recursos e onde podem ser consultadas?'
        ]
    },
    saude: {
        nome: 'Saúde, UBS & Hospitais (SUS)',
        muralCat: 'Saúde / SUS',
        orgao: 'Secretaria de Saúde, Conselho de Saúde, Ouvidoria SUS (136) e MP',
        flags: [
            ['sa_rem', 'Falta de medicamentos básicos gratuitos na farmácia da UBS/posto enquanto o orçamento da saúde está ativo', 'Lei 8.080/1990 (art. 6º, I, d — assistência terapêutica integral / RENAME)'],
            ['sa_escala', 'Médico ou profissional consta na escala/CNES da unidade, mas não está presente no horário de plantão', 'Portaria MS/CNES, Art. 37 CF e dever de transparência da escala nominal de plantão'],
            ['sa_equip', 'Aparelho médico/odontológico comprado mas encaixotado, sem insumo ou quebrado há meses', 'Lei 8.080/1990 e fiscalização patrimonial do Tribunal de Contas (dano ao erário por ociosidade)'],
            ['sa_fila', 'Fila de exame, especialista ou cirurgia sem transparência de posição nem previsão de atendimento', 'Lei 12.527/2011 (LAI) e Carta dos Direitos dos Usuários da Saúde'],
            ['sa_cobranca', 'Tentativa de cobrança "por fora" para furar fila ou realizar procedimento coberto pelo SUS', 'Art. 196 CF (gratuidade universal do SUS) e crime de concussão/corrupção — denúncia imediata ao MP!']
        ],
        perguntas: [
            'Qual a escala nominal oficial (nome, cargo, carga horária e registro de ponto) dos profissionais lotados nesta unidade de saúde (comparativo CNES × frequência real)?',
            'Qual o estoque atual, a data da última compra e o número da licitação/ata dos medicamentos e insumos em falta?',
            'Qual o critério de regulação e o tempo médio atual de espera na fila para os exames/consultas pendentes?'
        ]
    },
    transp: {
        nome: 'Transporte, Trânsito & Iluminação',
        muralCat: 'Transporte',
        orgao: 'Secretaria de Transporte/Trânsito, Concessionária e Agência Reguladora',
        flags: [
            ['tr_luz', 'Postes apagados / rua às escuras há semanas mesmo com cobrança mensal da taxa de iluminação (COSIP/CIP) na conta de luz', 'Art. 149-A da Constituição Federal (destinação vinculada da COSIP) e Lei 13.460/2017'],
            ['tr_onibus', 'Ônibus cortando horários, superlotado ou sem elevador PCD funcionando, apesar de contrato/subsídio público', 'Lei 12.587/2012 (Mobilidade Urbana) e Lei 8.987/1995 (serviço adequado na concessão)'],
            ['tr_buraco', 'Cratera/buraco perigoso, bueiro aberto ou semáforo apagado sem sinalização causando acidentes e danos', 'Art. 37, § 6º da CF e CTB art. 1º, § 3º (responsabilidade objetiva do ente de trânsito por omissão)'],
            ['tr_acess', 'Calçada pública ou prédio oficial sem rampa de acessibilidade ou bloqueando cadeirantes/pedestres', 'Estatuto da Pessoa com Deficiência (Lei 13.146/2015, arts. 53 a 60)']
        ],
        perguntas: [
            'Quanto foi arrecadado com a COSIP/CIP (iluminação pública) no último exercício, qual empresa detém o contrato de manutenção e qual o prazo contratual de troca de lâmpadas?',
            'Qual o valor de subsídio público repassado à concessionária de transporte coletivo e quantas autuações por descumprimento de horário/frota foram aplicadas neste ano?',
            'Qual o cronograma de reparo viário e acessibilidade para o trecho apontado?'
        ]
    },
    contratos: {
        nome: 'Licitações, Contratos & Comissionados',
        muralCat: 'Política / Órgão',
        orgao: 'Controladoria Interna, Câmara/Assembleia, Tribunal de Contas (TCE/TCU) e MP',
        flags: [
            ['ct_frac', 'Várias compras/dispensas pequenas seguidas para o mesmo tipo de serviço no mesmo ano (fugindo de licitação)', 'Lei 14.133/2021 (art. 75, § 1º — vedação expressa ao fracionamento de despesa)'],
            ['ct_emp', 'Empresa recém-criada, em endereço residencial incompatível ou de ramo estranho ganhando contratos altos', 'Lei 14.133/2021 (arts. 62 a 70 — habilitação técnica e econômico-financeira) e auditoria do TCE'],
            ['ct_comis', 'Excesso de cargos comissionados/assessores em tarefas meramente burocráticas ou suspeita de servidor "fantasma"', 'Art. 37, II e V da CF (comissionados restritos a direção, chefia e assessoramento — Tema 1010 STF)'],
            ['ct_portal', 'Portal da Transparência fora do ar, desatualizado ou escondendo íntegra de contratos, notas fiscais e salários', 'Lei da Transparência (LC 131/2009 — tempo real) e LAI (Lei 12.527/2011, art. 8º)']
        ],
        perguntas: [
            'Solicito a íntegra do processo administrativo/licitatório, pesquisa prévia de preços de mercado, notas de empenho, notas fiscais e comprovantes de entrega/medição do contrato questionado.',
            'Qual a relação nominal dos servidores comissionados e temporários do setor, com respectiva portaria, local físico de trabalho, horário e controle de frequência?'
        ]
    },
    agua: {
        nome: 'Água, Esgoto, Drenagem & Lixo',
        muralCat: 'Cidade / Infra',
        orgao: 'Concessionária/DAE, Secretaria de Meio Ambiente, Agência Reguladora e MP',
        flags: [
            ['ag_taxa', 'Cobrança de tarifa de esgoto na fatura de imóvel onde não existe rede coletora/tratamento disponível', 'CDC (art. 39, V e art. 42 — cobrança indevida por serviço não prestado) e Lei 11.445/2007'],
            ['ag_esgoto', 'Vazamento de esgoto a céu aberto na rua ou despejo direto em córrego/rio urbano', 'Lei de Crimes Ambientais (Lei 9.605/1998, art. 54) e Marco do Saneamento (Lei 14.026/2020)'],
            ['ag_lixo', 'Caminhão de coleta de lixo falhando rotas regularmente enquanto o contrato milionário de limpeza segue pago', 'Lei 14.133/2021 (fiscalização contratual e glosa por serviço não executado)'],
            ['ag_alaga', 'Alagamento recorrente por bueiros entupidos ou obra sem drenagem pluvial adequada', 'Estatuto da Cidade (Lei 10.257/2001) e dever municipal de manutenção da drenagem urbana']
        ],
        perguntas: [
            'Qual o valor mensal pago à empresa de limpeza urbana/saneamento, como é feita a medição por rota/peso (GPS/ticket de balança) e houve glosa (desconto) pelas falhas no bairro?',
            'Qual o prazo técnico e número de protocolo para reparo definitivo da rede de água/esgoto/drenagem no endereço informado?'
        ]
    }
};

let currentFieldSector = 'obras';
let fieldChecked = {};

function setFieldSector(sec, btn) {
    if (!FIELD_SECTORS[sec]) return;
    currentFieldSector = sec;
    document.querySelectorAll('#fieldSectorPills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderFieldChecklist();
    montaAuditoriaCampo();
}

function renderFieldChecklist() {
    const box = $('fieldFlagsBox');
    if (!box) return;
    const sec = FIELD_SECTORS[currentFieldSector];
    box.innerHTML = sec.flags.map(([id, label, lei]) => `
        <label class="check-item" style="cursor:pointer;">
            <input type="checkbox" ${fieldChecked[id] ? 'checked' : ''} onchange="toggleFieldFlag('${id}', this.checked)">
            <span><strong>${esc(label)}</strong><br><span class="metric-note">Base legal: ${esc(lei)}</span></span>
        </label>
    `).join('');
}

function toggleFieldFlag(id, checked) {
    fieldChecked[id] = Boolean(checked);
    montaAuditoriaCampo();
}

function montaAuditoriaCampo() {
    if (!$('fieldTxt')) return;
    const sec = FIELD_SECTORS[currentFieldSector];
    const uf = $('gUf')?.value || '', mun = $('gMun')?.value || '';
    const munId = munMap[mun] || '';
    const cidadeStr = mun && uf ? `${mun}/${uf}` : (uf || '[Sua Cidade/UF]');
    const local = ($('fieldLocal')?.value || '').trim() || `[Informe o local/órgão em ${cidadeStr}]`;
    const detalhe = ($('fieldDetalhe')?.value || '').trim();

    const marcados = sec.flags.filter(([id]) => fieldChecked[id]);
    const leis = [...new Set(marcados.map(([, , lei]) => lei))];

    if ($('fieldDiagBox')) {
        $('fieldDiagBox').innerHTML = marcados.length
            ? `<div class="insight ${marcados.length >= 2 ? 'alert' : 'warn'}"><strong>⚖️ ${marcados.length} indício(s) de inconsistência selecionado(s) em ${esc(sec.nome)}:</strong><br>Órgãos para acionar: <strong>${esc(sec.orgao)}</strong>.</div>`
            : `<div class="insight">Marque acima um ou mais sinais observados no local para montar automaticamente a fundamentação legal.</div>`;
    }

    const itensFato = marcados.length
        ? marcados.map(([, lbl], i) => `${i + 1}. ${lbl};`).join('\n')
        : '1. [Marque os sinais acima ou descreva a inconsistência observada];';
    const baseTxt = leis.length ? leis.join(' | ') : 'Lei de Acesso à Informação (Lei 12.527/2011), Lei 13.460/2017 e Art. 37 da Constituição Federal';
    const pergs = sec.perguntas.map((q, i) => `${i + 1}. ${q}`).join('\n');

    $('fieldTxt').value =
        `PEDIDO DE AUDITORIA E INFORMAÇÕES PÚBLICAS — ${sec.nome.toUpperCase()}\n` +
        `Destinatário: ${sec.orgao} (${cidadeStr})\n` +
        `Local / Alvo vistoriado: ${local}${detalhe ? `\nReferência / Detalhe: ${detalhe}` : ''}\n\n` +
        `Com fundamento no Art. 37 da Constituição Federal, na Lei nº 12.527/2011 (LAI) e em: ${baseTxt}, registro os seguintes indícios objetivos de inconsistência verificados presencialmente:\n\n` +
        `${itensFato}\n\n` +
        `Diante disso, requeiro resposta formal e documental no prazo legal (20 dias pela LAI), contendo:\n` +
        `${pergs}\n\n` +
        `${getSignatureLine(true)}`;

    if (typeof renderAuditoriaCampoDispatch === 'function') renderAuditoriaCampoDispatch();
}

async function copiarESalvarAuditoriaCampo() {
    const sec = FIELD_SECTORS[currentFieldSector];
    const local = ($('fieldLocal')?.value || '').trim() || ($('gMun')?.value || 'Local');
    const txt = $('fieldTxt').value;
    const salvou = addCob(`Auditoria • ${sec.nome.split(' ')[0]} (${local})`, txt, 'lai');
    const ok = await copiar(txt);
    $('btnFieldSave').textContent = salvou ? (ok ? 'Copiado e salvo (20d)!' : 'Salvo nos protocolos!') : (ok ? 'Copiado!' : 'Já estava salvo');
    setTimeout(() => { if ($('btnFieldSave')) $('btnFieldSave').textContent = '📋 Só copiar e salvar'; }, 2200);
}

function levarAuditoriaAoMural() {
    const sec = FIELD_SECTORS[currentFieldSector];
    const local = ($('fieldLocal')?.value || '').trim() || ($('gMun')?.value || 'Órgão Público');
    const marcados = sec.flags.filter(([id]) => fieldChecked[id]).map(([, lbl]) => '• ' + lbl).join('\n');
    enviarParaMural(sec.muralCat, local, marcados || $('fieldTxt').value);
    $('mTitulo').value = `Inconsistência em ${sec.nome}: ${local}`.slice(0, 90);
}

// ==================== VERIFICADOR MATEMÁTICO DE CONTRATOS (LEI 14.133/2021) ====================
function auditPublicContract(tipo, valOrig, valAtual, qtdNoAno = 1) {
    const orig = Math.max(0, Number(valOrig) || 0);
    const atual = Math.max(0, Number(valAtual) || orig);
    const qtd = Math.max(1, Math.round(Number(qtdNoAno) || 1));

    if (tipo === 'disp_obra' || tipo === 'disp_compra') {
        const teto = tipo === 'disp_obra' ? LICIT_LIMITS_2026.dispObraEng : LICIT_LIMITS_2026.dispCompraServ;
        const ramo = tipo === 'disp_obra' ? 'obras/serviços de engenharia ou manutenção de veículos (Art. 75, I)' : 'compras e outros serviços (Art. 75, II)';
        const somaAvaliada = Math.max(orig, atual);
        const excesso = somaAvaliada - teto;
        const estourou = excesso > 0.009;
        const fracionamento = qtd >= 2 && estourou;
        const alertaProximo = !estourou && somaAvaliada >= teto * 0.85 && qtd >= 2;
        return {
            modo: 'dispensa',
            teto,
            ramo,
            valorAvaliado: somaAvaliada,
            excesso: Math.max(0, excesso),
            estourou,
            fracionamento,
            alertaProximo,
            severity: estourou ? 'alert' : alertaProximo ? 'warn' : 'ok'
        };
    }

    const limPct = tipo === 'reforma50' ? LICIT_LIMITS_2026.aditivoReformaPct : LICIT_LIMITS_2026.aditivoPadraoPct;
    const diff = atual - orig;
    const pct = orig > 0 ? (diff / orig) * 100 : 0;
    const maxPermitido = orig * (1 + limPct / 100);
    const excesso = Math.max(0, atual - maxPermitido);
    const estourou = orig > 0 && pct > limPct + 0.001;
    const alertaAlto = !estourou && orig > 0 && pct >= limPct * 0.8;
    return {
        modo: 'aditivo',
        limPct,
        orig,
        atual,
        diff,
        pct,
        maxPermitido,
        excesso,
        estourou,
        alertaAlto,
        severity: estourou ? 'alert' : alertaAlto ? 'warn' : 'ok'
    };
}

function runContractVerifier() {
    const box = $('audContRes');
    if (!box) return;
    const tipo = $('audContTipo')?.value || 'obra25';
    const orig = Number($('audValOrig')?.value) || 0;
    const atual = Number($('audValAtual')?.value) || 0;
    const qtd = Number($('audQtdCont')?.value) || 1;
    const obj = ($('audObjCont')?.value || '').trim() || 'Contrato / Compra Pública';
    const r = auditPublicContract(tipo, orig, atual, qtd);

    let msgHtml = '';
    let perguntaCob = '';
    if (r.modo === 'dispensa') {
        msgHtml = r.estourou
            ? `<strong>🚨 ACIMA DO TETO DE DISPENSA SEM LICITAÇÃO${r.fracionamento ? ' (INDÍCIO DE FRACIONAMENTO ILEGAL!)' : ''}:</strong><br>O valor avaliado de <strong>${fmtBRL(r.valorAvaliado)}</strong> ultrapassa em <strong>${fmtBRL(r.excesso)}</strong> o limite legal de <strong>${fmtBRL(r.teto)}</strong> para ${r.ramo} (Lei 14.133/2021 + Decreto 12.807/2025).${r.fracionamento ? ' Somar 2 ou mais compras diretas do mesmo ramo no mesmo ano acima do teto configura <strong>fracionamento ilegal de despesa (art. 75, § 1º)</strong> para fugir de licitação!' : ''}`
            : r.alertaProximo
              ? `<strong>⚠️ Atenção ao Somatório Anual (Fracionamento — art. 75, § 1º):</strong> Com ${qtd} contratações somando <strong>${fmtBRL(r.valorAvaliado)}</strong> (perto do teto de ${fmtBRL(r.teto)}), verifique no Portal da Transparência se não há outras notas do mesmo ramo na mesma secretaria no ano.`
              : `<strong>✅ Dentro do limite formal de dispensa por valor (${fmtBRL(r.teto)}):</strong> ainda assim, a lei exige pesquisa de preços de mercado (art. 23) e, preferencialmente, aviso público de 3 dias úteis para propostas adicionais (art. 75, § 3º).`;
        perguntaCob = `Referente a "${obj}" (dispensa de licitação no valor/somatório de ${fmtBRL(r.valorAvaliado)}, frente ao teto de ${fmtBRL(r.teto)} do art. 75 da Lei 14.133/2021 atualizado pelo Decreto 12.807/2025): solicito cópia do processo de dispensa, pesquisa de preços, justificativa da escolha do fornecedor e o somatório anual gasto pela unidade gestora no mesmo ramo de atividade (art. 75, § 1º).`;
    } else {
        msgHtml = r.estourou
            ? `<strong>🚨 ESTOUROU O LIMITE LEGAL DE ADITIVO (${r.pct.toFixed(1)}% > ${r.limPct}%):</strong><br>O contrato subiu de <strong>${fmtBRL(r.orig)}</strong> para <strong>${fmtBRL(r.atual)}</strong> (+${fmtBRL(r.diff)}). O máximo permitido pelo <strong>art. 125 da Lei 14.133/2021</strong> (${r.limPct}%) seria <strong>${fmtBRL(r.maxPermitido)}</strong> — há um excesso de <strong>${fmtBRL(r.excesso)}</strong> que exige auditoria rigorosa do TCE!`
            : r.alertaAlto
              ? `<strong>⚠️ Aditivo elevado (+${r.pct.toFixed(1)}%, próximo ao teto de ${r.limPct}%):</strong> embora formalmente abaixo do limite máximo (${fmtBRL(r.maxPermitido)}), vale pedir via LAI a planilha de justificativa técnica para conferir se não houve "jogo de planilha".`
              : `<strong>✅ Variação de ${r.pct >= 0 ? '+' : ''}${r.pct.toFixed(1)}% (dentro do limite legal de ${r.limPct}% do art. 125 da Lei 14.133/2021).</strong> Teto máximo com aditivo: ${fmtBRL(r.maxPermitido)}.`;
        perguntaCob = `Referente ao contrato "${obj}" (valor original ${fmtBRL(r.orig)}, elevado para ${fmtBRL(r.atual)} — acréscimo de ${r.pct.toFixed(1)}% frente ao limite de ${r.limPct}% do art. 125 da Lei 14.133/2021): solicito cópia dos termos aditivos, pareceres técnicos/jurídicos que justificaram o acréscimo e boletins de medição.`;
    }

    const actQuick = regAction(() => openQuickDispatchModal({
        tituloModal: r.estourou ? '🚀 Representar ao TCE / MP em 1 Toque' : '🚀 Pedir Processo do Contrato via LAI',
        esf: 'm',
        tipo: r.estourou ? 'mp' : 'lai',
        temaCob: 'o',
        temaNome: `Auditoria de Contrato (${obj})`,
        pergunta: perguntaCob,
        protLabel: `Contrato • ${obj.slice(0, 32)}`
    }));
    const actId = regAction(() => {
        $('cEsf').value = 'm';
        $('cTipo').value = r.estourou ? 'mp' : 'lai';
        $('cTema').value = 'o';
        delete rascunhos[chaveCob()];
        montaCobranca();
        $('cTxt').value = $('cTxt').value.replace(P_TEMAS.o.q, `${P_TEMAS.o.q}\n\nContrato / despesa auditada:\n• ${perguntaCob}`);
        rascunhos[chaveCob()] = $('cTxt').value;
        openModule('politica');
        switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]);
        setTimeout(() => $('cTxt')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    });

    box.innerHTML = `
        <div class="metrics">
            <div class="metric-box">
                <div class="metric-label">${r.modo === 'dispensa' ? 'Teto Legal 2026' : `Teto Legal (+${r.limPct}%)`}</div>
                <div class="metric-value">${fmtBRL(r.modo === 'dispensa' ? r.teto : r.maxPermitido)}</div>
                <div class="metric-note">Lei 14.133/21 · Dec. 12.807/25</div>
            </div>
            <div class="metric-box">
                <div class="metric-label">${r.modo === 'dispensa' ? 'Diferença p/ o Teto' : 'Acréscimo Apurado'}</div>
                <div class="metric-value" style="color:${r.estourou ? 'var(--no)' : r.severity === 'warn' ? 'var(--warn)' : 'var(--yes)'}">
                    ${r.modo === 'dispensa' ? (r.estourou ? '+' + fmtBRL(r.excesso) : 'OK') : `${r.pct >= 0 ? '+' : ''}${r.pct.toFixed(1)}%`}
                </div>
                <div class="metric-note">${r.modo === 'dispensa' ? `Avaliado: ${fmtBRL(r.valorAvaliado)}` : (r.diff >= 0 ? `+${fmtBRL(r.diff)}` : fmtBRL(r.diff))}</div>
            </div>
        </div>
        <div class="insight ${r.severity}">
            ${msgHtml}
            <div class="btn-wrap">
                <button data-act="${actQuick}">🚀 ${r.estourou ? 'Enviar ao TCE / MP em 1 Toque' : 'Enviar LAI em 1 Toque'}</button>
                <button class="outline" data-act="${actId}">✏️ Personalizar na Aba Cobrar</button>
            </div>
        </div>
    `;
}

// ==================== CONSULTA LISTA NEGRA DA CGU (CNEP & CEIS — v23) ====================
let cguSancoesCache = null;

async function getCguSancoes() {
    if (cguSancoesCache) return cguSancoesCache;
    const j = await fetchLocalOrGhJson('cgu-sancoes.json');
    if (j && j.itens) {
        cguSancoesCache = j;
        if ($('cguSancoesBadge')) {
            $('cguSancoesBadge').textContent = `${Number(j.cnpjsUnicos || Object.keys(j.itens).length).toLocaleString('pt-BR')} CNPJs`;
        }
    }
    return cguSancoesCache;
}

function lookupCguSancao(data, queryRaw) {
    if (!data || !data.itens) return [];
    const q = String(queryRaw || '').trim();
    if (!q) return [];
    const digits = q.replace(/\D/g, '');
    if (digits.length === 14 && data.itens[digits]) {
        return [{ cnpj: digits, rec: data.itens[digits] }];
    }
    const qNorm = normMunKey(q);
    if (digits.length < 4 && qNorm.length < 3) return [];
    const hits = [];
    for (const [cnpj, rec] of Object.entries(data.itens)) {
        if ((digits.length >= 4 && cnpj.includes(digits)) || (qNorm.length >= 3 && normMunKey(rec[0]).includes(qNorm))) {
            hits.push({ cnpj, rec });
            if (hits.length >= 10) break;
        }
    }
    return hits;
}

async function searchCguSancoes() {
    const box = $('cguSancaoRes');
    if (!box) return;
    const q = ($('cguSancaoQuery')?.value || '').trim();
    const data = await getCguSancoes();
    if (!data) {
        box.innerHTML = '<div class="subtitle">Base local da CGU ainda indisponível. Consulte direto em <a class="inline-link" href="https://portaldatransparencia.gov.br/sancoes/consulta" target="_blank" rel="noopener noreferrer">Portal da Transparência (CGU) ↗</a>.</div>';
        return;
    }
    if (!q) {
        box.innerHTML = `<div class="subtitle">Base sincronizada da CGU em <strong>${esc(data.atualizadoEm || '')}</strong> (${Number(data.cnpjsUnicos || 0).toLocaleString('pt-BR')} CNPJs únicos — CNEP Lei Anticorrupção + CEIS). Digite um CNPJ ou razão social acima para checar.</div>`;
        return;
    }
    const digits = q.replace(/\D/g, '');
    const hits = lookupCguSancao(data, q);
    const liveUrl = digits.length >= 11
        ? `https://portaldatransparencia.gov.br/sancoes/consulta?cpfCnpj=${encodeURIComponent(digits)}`
        : 'https://portaldatransparencia.gov.br/sancoes/consulta';

    if (!hits.length) {
        box.innerHTML = `
            <div class="insight ok">
                <strong>✅ Nenhum registro encontrado na base local da CGU para "${esc(q)}".</strong><br>
                Para confirmação integral em tempo real (incluindo sanções estaduais/municipais mais antigas), confira no portal oficial:
                <div class="btn-wrap" style="margin-top:6px;">${lk('Conferir no Portal da Transparência (CGU)', liveUrl)}</div>
            </div>
        `;
        return;
    }

    box.innerHTML = hits.map(({ cnpj, rec }) => {
        const [nome, origem, tipo, fim, orgao, uf, multa, fund] = rec;
        const cnpjFmt = fmtCnpj(cnpj);
        const isCnep = origem === 'CNEP';
        const actDen = regAction(() => openQuickDispatchModal({
            tituloModal: `🚨 Denunciar Contratação de Empresa Punida (${origem})`,
            esf: 'm',
            tipo: 'mp',
            temaCob: 'o',
            temaNome: `Empresa Punida na CGU — ${nome}`,
            fato: `A empresa ${nome} (CNPJ ${cnpjFmt}) consta na base oficial da Controladoria-Geral da União (${origem} — ${tipo}${fim && fim !== 'Sem informação' ? `, fim previsto: ${fim}` : ''}; órgão sancionador: ${orgao || 'CGU'}${uf ? '/' + uf : ''}${multa ? `; multa: R$ ${multa}` : ''}).`,
            pergunta: `Solicito verificação imediata quanto à existência de contratos ativos, pagamentos ou participação em licitações envolvendo a empresa sancionada ${nome} (CNPJ ${cnpjFmt}), frente à ${fund || 'Lei nº 12.846/2013 (Lei Anticorrupção) e art. 156 da Lei nº 14.133/2021'}.`,
            protLabel: `CGU ${origem} • ${nome.slice(0, 28)}`
        }));
        return `
            <div class="insight ${isCnep ? 'alert' : 'warn'}">
                <div style="display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap; align-items:center;">
                    <strong>${isCnep ? '🔴' : '🟠'} ${esc(nome)}</strong>
                    <span class="sem-chip ${isCnep ? 'alert' : 'warn'}">${esc(origem)}</span>
                </div>
                <div class="metric-note" style="margin-top:3px;">
                    <strong>CNPJ:</strong> <code>${esc(cnpjFmt)}</code> • <strong>Sanção:</strong> ${esc(tipo)}<br>
                    <strong>Órgão:</strong> ${esc(orgao || 'CGU')}${uf ? ` (${esc(uf)})` : ''} • <strong>Fim da sanção:</strong> ${esc(fim || 'Sem informação')}${multa ? ` • <strong>Multa:</strong> R$ ${esc(multa)}` : ''}
                    ${fund ? `<br><strong>Base legal:</strong> ${esc(fund)}` : ''}
                </div>
                <div class="btn-wrap" style="margin-top:6px;">
                    <button data-act="${actDen}">🚀 Denunciar ao MP / TCE (1 Toque)</button>
                    ${lk('Ver ficha na CGU', `https://portaldatransparencia.gov.br/sancoes/consulta?cpfCnpj=${encodeURIComponent(cnpj)}`)}
                </div>
            </div>
        `;
    }).join('');
}
