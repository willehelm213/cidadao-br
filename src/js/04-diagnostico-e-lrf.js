// ==================== 6. ABA DIAGNÓSTICO (CIDADE + COMPARADOR + BCB) ====================
function ultimoIBGE(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const invalidos = new Set(['-', '...', '..', 'X', 'x', '']);
    const anos = Object.keys(obj).filter(k => {
        const raw = obj[k];
        if (raw === null || raw === undefined) return false;
        const s = String(raw).trim();
        return !invalidos.has(s) && Number.isFinite(Number(s));
    }).sort();
    if (!anos.length) return null;
    const ano = anos[anos.length - 1];
    return { ano, val: Number(obj[ano]) };
}

async function fetchSiopsSaude(munId) {
    const mun6 = String(munId || '').slice(0, 6);
    if (mun6.length !== 6) return null;
    const parseNum = s => {
        const n = parseFloat(String(s || '').replace(/[^\d,.-]/g, '').replace(',', '.'));
        return Number.isFinite(n) ? n : null;
    };
    for (const ano of [2025, 2024]) {
        try {
            const r = await fetch(`https://siops-consulta-publica-api.saude.gov.br/v1/indicador/municipal/${mun6}/${ano}/2`);
            if (!r.ok) continue;
            const arr = await r.json();
            const get = num => (arr || []).find(x => String(x.numero_indicador) === num);
            const i32 = get('3.2');
            if (i32 && i32.indicador_calculado) {
                const val = parseNum(i32.indicador_calculado);
                if (val !== null) {
                    setApiHealth('siops', 'ok', `${mun6}: ${val.toFixed(1)}% (${ano})`);
                    return {
                        ano: String(ano),
                        val,
                        aplicado: Number(i32.numerador) || null,
                        perCapita: parseNum(get('2.1')?.indicador_calculado),
                        pessoal: parseNum(get('2.2')?.indicador_calculado),
                        remedios: parseNum(get('2.3')?.indicador_calculado),
                        terceiros: parseNum(get('2.4')?.indicador_calculado),
                        invest: parseNum(get('2.5')?.indicador_calculado),
                        transf: parseNum(get('3.1')?.indicador_calculado)
                    };
                }
            }
        } catch (_) {}
    }
    setApiHealth('siops', 'cache', 'Sem dado recente p/ esta cidade');
    return null;
}

async function fetchSiopeEduc(uf, munId) {
    const mun6 = String(munId || '').slice(0, 6);
    if (!uf || mun6.length !== 6) return null;
    for (const ano of [2025, 2024]) {
        try {
            const url = `https://www.fnde.gov.br/olinda-ide/servico/DADOS_ABERTOS_SIOPE/versao/v1/odata/Indicadores_Siope(Ano_Consulta=${ano},Num_Peri=6,Sig_UF='${encodeURIComponent(uf)}')?$filter=COD_MUNI%20eq%20${mun6}%20and%20(COD_EXIB%20eq%20'1.1'%20or%20COD_EXIB%20eq%20'1.2')&$format=json`;
            const r = await fetch(url);
            if (!r.ok) continue;
            const j = await r.json();
            const rows = j?.value || [];
            const r11 = rows.find(x => x.COD_EXIB === '1.1');
            const r12 = rows.find(x => x.COD_EXIB === '1.2');
            if (r11 && r11.VAL_INDI != null) {
                const num = parseFloat(String(r11.VAL_INDI).replace(',', '.'));
                const fundeb = r12 && r12.VAL_INDI != null ? parseFloat(String(r12.VAL_INDI).replace(',', '.')) : null;
                if (Number.isFinite(num)) {
                    setApiHealth('siope', 'ok', `${mun6}: ${num.toFixed(1)}% (${ano})`);
                    return { ano: String(ano), val: num, fundeb: Number.isFinite(fundeb) ? fundeb : null };
                }
            }
        } catch (_) {}
    }
    setApiHealth('siope', 'cache', 'Sem dado recente p/ esta cidade');
    return null;
}

async function fetchCityData(munId, uf = '') {
    const indIds = '47001|60045|29749|29751|60030|29171|78187|78192|30279|29765|29763|60036';
    const [popRes, indRes, aguaRes, saudeRes, educRes, rgfRes] = await Promise.allSettled([
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93?localidades=N6[${munId}]`),
        fetch(`https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/${indIds}/resultados/${munId}`),
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/6803/periodos/2022/variaveis/1000381?localidades=N6[${munId}]&classificacao=1821[72144]`),
        fetchSiopsSaude(munId),
        uf ? fetchSiopeEduc(uf, munId) : Promise.resolve(null),
        getSiconfiRgf()
    ]);

    let pop = 0, popAno = '2022', rec = null, desp = null, pib = null, escPct = null, esgPct = null;
    let idebIni = null, idebFin = null, mortInf = null, salMed = null, ocup = null, ocupPct = null, agua = null;

    if (popRes.status === 'fulfilled' && popRes.value.ok) {
        const j = await popRes.value.json();
        const rawPop = j?.[0]?.resultados?.[0]?.series?.[0]?.serie?.['2022'];
        pop = Number.isFinite(Number(rawPop)) ? parseInt(rawPop, 10) : 0;
    }
    if (aguaRes.status === 'fulfilled' && aguaRes.value.ok) {
        const j = await aguaRes.value.json();
        const rawAg = j?.[0]?.resultados?.[0]?.series?.[0]?.serie?.['2022'];
        if (Number.isFinite(Number(rawAg))) agua = Number(rawAg);
    }
    if (indRes.status === 'fulfilled' && indRes.value.ok) {
        const arr = await indRes.value.json();
        (arr || []).forEach(it => {
            const u = ultimoIBGE(it.res?.[0]?.res);
            if (!u) return;
            if (it.id === 29171 && u.val > 0) { pop = Math.round(u.val); popAno = u.ano; }
            if (it.id === 29749) rec = u;
            if (it.id === 29751) desp = u;
            if (it.id === 47001) pib = u;
            if (it.id === 60045) escPct = u;
            if (it.id === 60030) esgPct = u;
            if (it.id === 78187) idebIni = u;
            if (it.id === 78192) idebFin = u;
            if (it.id === 30279) mortInf = u;
            if (it.id === 29765) salMed = u;
            if (it.id === 29763) ocup = u;
            if (it.id === 60036) ocupPct = u;
        });
    }
    const saude = saudeRes.status === 'fulfilled' ? saudeRes.value : null;
    const educ = educRes.status === 'fulfilled' ? educRes.value : null;
    const rgfMap = rgfRes.status === 'fulfilled' ? (rgfRes.value || {}) : {};
    const rgfRow = rgfMap[String(munId)];
    const rgfUfRow = uf ? rgfMap[`UF:${uf}`] : null;
    const rgf = Array.isArray(rgfRow) ? { pct: Number(rgfRow[0]), dtp: Number(rgfRow[1]) || 0, per: String(rgfRow[2] || '') } : null;
    const rgfUf = Array.isArray(rgfUfRow) ? { pct: Number(rgfUfRow[0]), dtp: Number(rgfUfRow[1]) || 0, per: String(rgfUfRow[2] || '') } : null;
    return { pop, popAno, rec, desp, pib, escPct, esgPct, agua, idebIni, idebFin, mortInf, salMed, ocup, ocupPct, saude, educ, rgf, rgfUf };
}

function cobrarTemaRapido(temaCod) {
    $('cEsf').value = 'm';
    $('cTipo').value = 'lai';
    $('cTema').value = temaCod;
    montaCobranca();
    openModule('politica');
    switchTab('cobrar', document.querySelectorAll('#nav-politica .nav-btn')[2]);
    setTimeout(() => $('cTxt')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
}

async function loadCityDiagnosis(uf, mun) {
    const box = $('cityDiagBox');
    const seq = ++diagSeq;
    cityDiag = {};
    montaCobranca();
    renderMetas();

    if (!uf || !mun) {
        $('diagCityBadge').textContent = '--';
        $('cmpDetails').style.display = 'none';
        box.innerHTML = 'Selecione seu estado e cidade no topo para calcular orçamento per capita, pisos constitucionais e déficits.';
        return;
    }
    const munId = munMap[mun];
    $('diagCityBadge').textContent = `${mun}/${uf}`;
    $('cmpDetails').style.display = 'block';
    box.innerHTML = 'Calculando diagnóstico oficial a partir da API do IBGE...';

    try {
        const d = await fetchCityData(munId, uf);
        if (seq !== diagSeq) return;

        const { pop, popAno, rec, desp, pib, escPct, esgPct, agua, idebIni, idebFin, mortInf, salMed, ocup, ocupPct, saude, educ, rgf, rgfUf } = d;
        const insights = [];
        const resumoCob = [];
        if (pop) resumoCob.push(`População (${popAno}): ${pop.toLocaleString('pt-BR')} hab. (IBGE)`);
        if (agua != null) resumoCob.push(`Água rede geral (2022): ${agua.toFixed(1)}%`);
        if (idebIni || idebFin) resumoCob.push(`IDEB: ${idebIni ? idebIni.val : '--'} (iniciais) / ${idebFin ? idebFin.val : '--'} (finais)`);

        if (saude) {
            const ok = saude.val >= 15;
            resumoCob.push(`Saúde aplicada (SIOPS ${saude.ano}): ${saude.val.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% (piso 15%)`);
            const detS = [
                saude.perCapita != null ? `Gasto/hab: <strong>${fmtBRL(saude.perCapita)}</strong>` : '',
                saude.pessoal != null ? `Pessoal: <strong>${saude.pessoal.toFixed(1)}%</strong>` : '',
                saude.remedios != null ? `Remédios: <strong>${saude.remedios.toFixed(1)}%</strong>` : '',
                saude.terceiros != null ? `Terceirizados PJ: <strong>${saude.terceiros.toFixed(1)}%</strong>` : '',
                saude.invest != null ? `Obras/Equip.: <strong>${saude.invest.toFixed(1)}%</strong>` : ''
            ].filter(Boolean).join(' • ');
            const alertaRem = (saude.remedios != null && saude.remedios < 5) ? ` Atenção: só <strong>${saude.remedios.toFixed(1)}%</strong> foi gasto em remédios${saude.invest != null && saude.invest < 5 ? ` e <strong>${saude.invest.toFixed(1)}%</strong> em obras/equipamentos` : ''}.` : '';
            const acaoS = ok
                ? `<strong>Na prática:</strong> A prefeitura cumpre o mínimo de 15% no papel.${alertaRem} Se faltar remédio na UBS ou houver fila de exame, cobre detalhamento dos contratos e estoques via LAI.`
                : `<strong>ALERTA GRAVE:</strong> A prefeitura gastou ABAIXO do piso legal de 15% (LC 141/2012) — isso é irregularidade denunciável direto ao TCE e ao Ministério Público!`;
            insights.push(`<div class="insight ${ok ? 'ok' : 'alert'}"><strong>🏥 Saúde (SIOPS ${esc(saude.ano)}): ${saude.val.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%</strong>${saude.aplicado ? ` (${fmtCompact(saude.aplicado)})` : ''}<br>${detS ? detS + '<br>' : ''}${acaoS}<div class="btn-wrap"><button class="outline" onclick="cobrarTemaRapido('s')">📣 Cobrar Saúde via LAI</button></div></div>`);
        }
        if (educ) {
            const ok = educ.val >= 25;
            resumoCob.push(`Educação aplicada (SIOPE ${educ.ano}): ${educ.val.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% (piso 25%)`);
            const fTxt = educ.fundeb != null ? ` Do FUNDEB, <strong>${educ.fundeb.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</strong> foi para salários (piso 70%).` : '';
            const acaoE = ok
                ? `<strong>Na prática:</strong> Cumpre o piso de 25% no papel.${fTxt} Se faltam vagas em creche, ventilador/ar ou reforma na escola, cobre onde foi investido o restante da verba.`
                : `<strong>ALERTA GRAVE:</strong> Aplicação ABAIXO dos 25% exigidos pela Constituição (Art. 212) — cabe denúncia imediata ao TCE e MP!`;
            insights.push(`<div class="insight ${ok ? 'ok' : 'alert'}"><strong>🎓 Educação (SIOPE ${esc(educ.ano)}): ${educ.val.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%</strong><br>${acaoE}<div class="btn-wrap"><button class="outline" onclick="cobrarTemaRapido('d')">📣 Cobrar Educação via LAI</button></div></div>`);
        }

        let orcPerCapita = '--', pcVal = null;
        if (rec && pop) {
            pcVal = rec.val / pop;
            orcPerCapita = fmtBRL(pcVal) + '/hab';
            resumoCob.push(`Receita Bruta (${rec.ano}): ${fmtCompact(rec.val)} (${orcPerCapita})`);
        }

        let saldo = null, saldoAno = '';
        if (rec && desp) {
            if (rec.ano === desp.ano) {
                saldo = rec.val - desp.val;
                saldoAno = rec.ano;
                const cls = saldo >= 0 ? 'ok' : 'alert';
                const expSaldo = saldo >= 0
                    ? `<strong>Na prática:</strong> Entrou <strong>${fmtCompact(Math.abs(saldo))} a mais</strong> do que saiu no ano. Dinheiro em caixa existe — não aceite desculpa genérica de "falta de verba" para buraco, escola ou remédio sem exigir os contratos.`
                    : `<strong>Na prática:</strong> A prefeitura gastou <strong>${fmtCompact(Math.abs(saldo))} a mais</strong> do que arrecadou — risco de atraso a fornecedores, corte em serviços e aumento de IPTU/taxas.`;
                insights.push(`<div class="insight ${cls}"><strong>💰 Caixa da Prefeitura (${esc(rec.ano)}):</strong> ${saldo >= 0 ? 'Superávit' : 'Déficit'} de <strong>${fmtCompact(Math.abs(saldo))}</strong> (Receitas: ${fmtCompact(rec.val)} vs. Despesas: ${fmtCompact(desp.val)}).<br>${expSaldo}<div class="btn-wrap"><button class="outline" onclick="cobrarTemaRapido('o')">📣 Cobrar Orçamento/Obras</button></div></div>`);
            } else {
                insights.push(`<div class="insight"><strong>Orçamento (anos diferentes no IBGE):</strong> Receita (${esc(rec.ano)}): <strong>${fmtCompact(rec.val)}</strong> • Despesa (${esc(desp.ano)}): <strong>${fmtCompact(desp.val)}</strong>.</div>`);
            }
        }

        if (esgPct && pop) {
            const faltaPct = Math.max(0, 100 - esgPct.val);
            const semEsgoto = Math.round(pop * (faltaPct / 100));
            resumoCob.push(`Esgoto adequado: ${esgPct.val}% (${esgPct.ano})`);
            if (faltaPct > 5) {
                insights.push(`<div class="insight warn"><strong>🚰 Saneamento (${esc(esgPct.ano)}):</strong> ${faltaPct.toFixed(1)}% da cidade (~<strong>${semEsgoto.toLocaleString('pt-BR')} moradores</strong>) ainda sem esgoto adequado.<br><strong>Impacto:</strong> aumenta doenças, polui córregos e desvaloriza os bairros. Pela Lei 14.026/2020, a cidade precisa chegar a 90% de esgoto e 99% de água até 2033.<div class="btn-wrap"><button class="outline" onclick="cobrarTemaRapido('a')">📣 Cobrar Saneamento via LAI</button></div></div>`);
            } else {
                insights.push(`<div class="insight ok"><strong>🚰 Saneamento:</strong> ${esgPct.val}% de cobertura adequada de esgoto (IBGE ${esc(esgPct.ano)}).</div>`);
            }
        }
        if (escPct) {
            resumoCob.push(`Escolarização 6-14a: ${escPct.val}% (${escPct.ano})`);
        }

        const isDf = uf === 'DF' || String(munId) === '5300108';
        const tetoLrf = isDf ? 49 : 54;
        const prudLrf = isDf ? 46.55 : 51.3;
        const alertaLrf = isDf ? 44.1 : 48.6;
        const enteLbl = isDf ? 'Governo do DF' : 'Prefeitura';
        if (rgf) {
            resumoCob.push(`Folha de Pessoal ${enteLbl} (SICONFI ${rgf.per}): ${rgf.pct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% da RCL (teto LRF ${tetoLrf}%)`);
            const clsRgf = rgf.pct > tetoLrf ? 'alert' : rgf.pct >= alertaLrf ? 'warn' : 'ok';
            const statusRgf = rgf.pct > tetoLrf
                ? `<strong>ALERTA GRAVE — TETO ESTOURADO:</strong> O Executivo ultrapassou o limite máximo de <strong>${tetoLrf}%</strong> da LRF (LC 101/2000, art. 20) — fica obrigado a cortar pelo menos 1/3 do excesso nos dois quadrimestres seguintes (começando por cargos comissionados) sob pena de bloqueio de transferências!`
                : rgf.pct >= prudLrf
                    ? `<strong>LIMITE PRUDENCIAL ATINGIDO (≥ ${prudLrf.toLocaleString('pt-BR')}%):</strong> Pela LRF (art. 22, parágrafo único), o Executivo está <strong>proibido por lei</strong> de dar reajustes, criar cargos, contratar pessoal (salvo reposição essencial em saúde/educação) ou pagar hora extra.`
                    : rgf.pct >= alertaLrf
                        ? `<strong>FAIXA DE ALERTA DO TC (≥ ${alertaLrf.toLocaleString('pt-BR')}%):</strong> A folha já entrou na zona amarela de alerta fiscal. Vale fiscalizar de perto o número de cargos comissionados e contratações temporárias.`
                        : `<strong>Na prática:</strong> A folha está dentro da margem legal da LRF (abaixo do alerta de ${alertaLrf.toLocaleString('pt-BR')}% e do teto de ${tetoLrf}%). Isso significa que há <strong>fôlego orçamentário</strong> para investir em obras, saúde e manutenção — e ainda assim vale cobrar a lista de comissionados.`;
            const ufRef = (!isDf && rgfUf) ? ` (Referência Governo ${esc(uf)}: ${rgfUf.pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% / teto estadual 49%).` : '';
            insights.push(`<div class="insight ${clsRgf}"><strong>💼 Folha de Pessoal — LRF (SICONFI ${esc(rgf.per)}): ${rgf.pct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% da RCL</strong>${rgf.dtp ? ` (${fmtCompact(rgf.dtp)} em 12m)` : ''}<br>Limites (${enteLbl}): Alerta <strong>${alertaLrf.toLocaleString('pt-BR')}%</strong> • Prudencial <strong>${prudLrf.toLocaleString('pt-BR')}%</strong> • Máximo Legal <strong>${tetoLrf},0%</strong>.${ufRef}<br>${statusRgf}<div class="btn-wrap"><button class="outline" onclick="cobrarTemaRapido('f')">📣 Cobrar Folha e Comissionados via LAI</button></div></div>`);
        }

        if (pop > 0 && pop <= 65000) {
            insights.push(`<div class="insight warn"><strong>⚖️ Atenção — Cidade com até 65 mil habitantes (LC 237/2026):</strong><br>Com <strong>${pop.toLocaleString('pt-BR')} moradores</strong>, ${esc(mun)} entra na regra da <strong>LC 237/2026</strong>, que dispensou municípios de até 65 mil hab. de comprovar certidões em dia e prestação de contas anterior para receber transferências voluntárias e emendas da União. <strong>O TCE e o MP continuam fiscalizando</strong>, mas a vigilância do cidadão sobre convênios e obras paradas fica ainda mais decisiva.<div class="btn-wrap">${lk('Verbas Federais / Emendas na CGU', `https://portaldatransparencia.gov.br/localidades/${munId}`)}<button class="outline" onclick="cobrarTemaRapido('o')">📣 Cobrar Convênios via LAI</button></div></div>`);
        }

        cityDiag = {
            nome: `${mun}/${uf}`, pop, popAno, pcVal, rec, desp, pib,
            esg: esgPct?.val, esgAno: esgPct?.ano,
            agua,
            esc: escPct?.val, escAno: escPct?.ano,
            idebIni, idebFin, mortInf, salMed, ocup, ocupPct,
            saudePct: saude?.val, saudeAno: saude?.ano,
            saudeRemedios: saude?.remedios, saudeInvest: saude?.invest, saudeTerceiros: saude?.terceiros,
            educPct: educ?.val, educAno: educ?.ano, educFundeb: educ?.fundeb,
            rgfPct: rgf?.pct, rgfDtp: rgf?.dtp, rgfPer: rgf?.per,
            saldo, saldoAno,
            resumo: resumoCob.join('; ')
        };
        renderMetas();

        const chips = [];
        if (saude) chips.push(`<span class="sem-chip ${saude.val >= 15 ? 'ok' : 'alert'}">${saude.val >= 15 ? '🟢' : '🔴'} Saúde ${saude.val.toFixed(1)}%</span>`);
        if (educ) chips.push(`<span class="sem-chip ${educ.val >= 25 ? 'ok' : 'alert'}">${educ.val >= 25 ? '🟢' : '🔴'} Educação ${educ.val.toFixed(1)}%</span>`);
        if (educ?.fundeb != null) chips.push(`<span class="sem-chip ${educ.fundeb >= 70 ? 'ok' : 'alert'}">${educ.fundeb >= 70 ? '🟢' : '🔴'} FUNDEB ${educ.fundeb.toFixed(1)}%</span>`);
        if (rgf) chips.push(`<span class="sem-chip ${rgf.pct > tetoLrf ? 'alert' : rgf.pct >= alertaLrf ? 'warn' : 'ok'}">${rgf.pct > tetoLrf ? '🔴' : rgf.pct >= alertaLrf ? '🟡' : '🟢'} Folha ${rgf.pct.toFixed(1)}%</span>`);
        if (agua != null) chips.push(`<span class="sem-chip ${agua >= 95 ? 'ok' : agua >= 80 ? 'warn' : 'alert'}">${agua >= 95 ? '🟢' : agua >= 80 ? '🟡' : '🔴'} Água ${agua.toFixed(0)}%</span>`);
        if (esgPct) chips.push(`<span class="sem-chip ${esgPct.val >= 85 ? 'ok' : esgPct.val >= 60 ? 'warn' : 'alert'}">${esgPct.val >= 85 ? '🟢' : esgPct.val >= 60 ? '🟡' : '🔴'} Esgoto ${esgPct.val.toFixed(0)}%</span>`);
        if (saldo != null) chips.push(`<span class="sem-chip ${saldo >= 0 ? 'ok' : 'alert'}">${saldo >= 0 ? '🟢 Superávit' : '🔴 Déficit'}</span>`);

        box.innerHTML = `
            ${chips.length ? `<div class="semaforo-row">${chips.join('')}</div>
            <details style="margin-bottom:10px;">
                <summary>📐 Como cada porcentagem é calculada e qual é a lei?</summary>
                <div class="body">
                    • <strong>Saúde (SIOPS ind. 3.2 — LC 141/2012, art. 7º):</strong> <code>Despesas em Ações e Serviços Públicos de Saúde ÷ Receita de Impostos e Transferências Constitucionais × 100</code>. Piso mínimo: <strong>15%</strong> nos municípios (12% nos estados). Os subindicadores <code>2.1 a 2.5</code> medem gasto/habitante e fatias de pessoal, remédios, terceirizados PJ e investimentos.<br>
                    • <strong>Educação (SIOPE ind. 1.1 — Art. 212 da CF):</strong> <code>Gasto em Manutenção e Desenvolvimento do Ensino (MDE) ÷ Receita Resultante de Impostos × 100</code>. Piso mínimo: <strong>25%</strong> em municípios e estados (18% na União).<br>
                    • <strong>FUNDEB (SIOPE ind. 1.2 — Art. 212-A, XI da CF e Lei 14.113/2020):</strong> <code>Remuneração dos Profissionais da Educação Básica ÷ Receita Anual do FUNDEB × 100</code>. Piso mínimo: <strong>70%</strong>.<br>
                    • <strong>Folha LRF (SICONFI RGF Anexo 01 — LC 101/2000, arts. 19–23):</strong> <code>Despesa Total com Pessoal nos últimos 12 meses (DTP) ÷ Receita Corrente Líquida Ajustada (RCL) × 100</code>. Na Prefeitura: Alerta <strong>48,6%</strong> · Prudencial <strong>51,3%</strong> · Teto <strong>54,0%</strong> (no Estado/DF: 44,1% · 46,55% · 49,0%).<br>
                    • <strong>Receita/hab & Caixa (IBGE Pesquisas 29749 e 29751):</strong> <code>Receita Bruta ÷ População</code> e <code>Saldo = Receitas Realizadas − Despesas Empenhadas</code>.<br>
                    • <strong>Água e Esgoto (IBGE Censo 2022 / Marco Legal Lei 14.026/2020, art. 11-B):</strong> metas obrigatórias de universalização até 31/12/2033: <strong>99%</strong> de água potável e <strong>90%</strong> de coleta e tratamento de esgoto.
                </div>
            </details>` : ''}
            <div class="metrics">
                <div class="metric-box"><div class="metric-label">População (${esc(popAno)})</div><div class="metric-value">${pop ? pop.toLocaleString('pt-BR') : '--'}</div></div>
                <div class="metric-box"><div class="metric-label">Receita / Habitante</div><div class="metric-value">${orcPerCapita}</div><div class="metric-note">${rec ? 'Base ' + esc(rec.ano) : ''}</div></div>
                <div class="metric-box"><div class="metric-label">PIB per capita</div><div class="metric-value">${pib ? fmtBRL(pib.val) : '--'}</div><div class="metric-note">${pib ? esc(pib.ano) : ''}</div></div>
                <div class="metric-box"><div class="metric-label">Salário Médio Formal</div><div class="metric-value">${salMed ? salMed.val.toLocaleString('pt-BR') + ' SM' : '--'}</div><div class="metric-note">${ocup ? ocup.val.toLocaleString('pt-BR') + ' empregos' : (ocupPct ? ocupPct.val + '% ocup.' : '')}</div></div>
                <div class="metric-box"><div class="metric-label">Água (Rede Geral)</div><div class="metric-value">${agua != null ? agua.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '--'}</div><div class="metric-note">Meta 99% (Censo 2022)</div></div>
                <div class="metric-box"><div class="metric-label">Esgoto Adequado</div><div class="metric-value">${esgPct ? esgPct.val + '%' : '--'}</div><div class="metric-note">${esgPct ? 'Meta 90% (' + esc(esgPct.ano) + ')' : ''}</div></div>
                <div class="metric-box"><div class="metric-label">IDEB (Inic. / Finais)</div><div class="metric-value">${idebIni ? idebIni.val : '--'} / ${idebFin ? idebFin.val : '--'}</div><div class="metric-note">${idebIni ? esc(idebIni.ano) : ''}</div></div>
                <div class="metric-box"><div class="metric-label">Mortalidade Infantil</div><div class="metric-value">${mortInf ? mortInf.val.toLocaleString('pt-BR') : '--'}</div><div class="metric-note">${mortInf ? 'por mil nasc. (' + esc(mortInf.ano) + ')' : ''}</div></div>
            </div>
            <div class="btn-row" style="margin-bottom:10px;">
                <button onclick="baixarCardCidade()">🖼️ Card PNG</button>
                <button class="wa" onclick="compartilharDiagWa()">📲 WhatsApp</button>
                <button class="outline" style="flex:0.65;" onclick="copiarLinkCidade()">🔗 Link</button>
                <button class="outline" style="flex:0.55;" onclick="window.print()">🖨️ PDF</button>
            </div>
            ${insights.join('')}
        `;

        if ($('cmpMun').value) runCityCompare();
    } catch (e) {
        if (seq !== diagSeq) return;
        box.innerHTML = '<div class="subtitle">Não foi possível carregar os dados do IBGE para esta cidade.</div>';
    }
}

function buildCityShareUrl(mod = 'politica', tab = 'diag') {
    const base = 'https://willehelm213.github.io/cidadao-br/';
    const uf = $('gUf')?.value || '';
    const mun = $('gMun')?.value || '';
    const params = new URLSearchParams();
    if (uf) params.set('uf', uf);
    if (mun) params.set('mun', mun);
    if (mod === 'politica' && tab) params.set('tab', tab);
    const qs = params.toString();
    const hash = mod && mod !== 'home' ? '#' + mod : '';
    return base + (qs ? '?' + qs : '') + hash;
}

async function copiarLinkCidade() {
    const url = buildCityShareUrl('politica', 'diag');
    const ok = await copiar(url);
    showToast(ok ? '🔗 Link direto da cidade copiado!' : 'Link: ' + url);
}

function textoResumoCidade() {
    const v = cityDiag;
    if (!v || !v.nome) return '';
    const uf = $('gUf').value, mun = $('gMun').value;
    const md = tseCache[uf]?.mun?.[normMunKey(mun)];
    const pref = md?.p ? `${md.p[0]} (${md.p[1]})` : 'N/I';
    const L = [
        `📊 *RAIO-X OFICIAL — ${v.nome}*`,
        `👤 Prefeito(a): ${pref}${md?.v?.length ? ` • ${md.v.length} vereadores` : ''}`,
        v.pop ? `👥 População (${v.popAno}): ${v.pop.toLocaleString('pt-BR')} hab.` : '',
        v.pcVal ? `💰 Receita/hab: ${fmtBRL(v.pcVal)} (${v.rec?.ano || ''})` : '',
        v.saldo != null ? `🏦 Caixa (${v.saldoAno}): ${v.saldo >= 0 ? 'Superávit' : 'Déficit'} de ${fmtCompact(Math.abs(v.saldo))}` : '',
        v.saudePct != null ? `🏥 Saúde (SIOPS ${v.saudeAno}): ${v.saudePct.toFixed(1)}% (piso 15%)` : '',
        v.educPct != null ? `🎓 Educação (SIOPE ${v.educAno}): ${v.educPct.toFixed(1)}% (piso 25%)${v.educFundeb != null ? ` • FUNDEB ${v.educFundeb.toFixed(1)}%` : ''}` : '',
        v.rgfPct != null ? `💼 Folha LRF (SICONFI ${v.rgfPer}): ${v.rgfPct.toFixed(1)}% da RCL (teto 54%)` : '',
        v.agua != null || v.esg != null ? `🚰 Água: ${v.agua != null ? v.agua.toFixed(1) + '%' : '--'} • Esgoto: ${v.esg != null ? v.esg + '%' : '--'}` : '',
        v.idebIni || v.idebFin ? `📘 IDEB: ${v.idebIni ? v.idebIni.val : '--'} (inic.) / ${v.idebFin ? v.idebFin.val : '--'} (finais)` : '',
        `\nFontes: IBGE · SIOPS · SIOPE · SICONFI · TSE\nRaio-X direto desta cidade: ${buildCityShareUrl('politica', 'diag')}`
    ];
    return L.filter(Boolean).join('\n');
}

function compartilharDiagWa() {
    const t = textoResumoCidade();
    if (!t) return;
    waTexto(t);
}

function baixarCardCidade() {
    const v = cityDiag;
    if (!v || !v.nome) return;
    const uf = $('gUf').value, mun = $('gMun').value;
    const md = tseCache[uf]?.mun?.[normMunKey(mun)];
    const pref = md?.p ? `${md.p[0]} (${md.p[1]})` : '--';

    const W = 1080, H = 1350;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, W, 22);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('🇧🇷 RAIO-X OFICIAL DA CIDADE  •  CIDADÃO BR', 70, 95);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px sans-serif';
    ctx.fillText(v.nome, 70, 175);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 28px sans-serif';
    ctx.fillText(`Prefeito(a): ${pref}${md?.v?.length ? `  •  ${md.v.length} Vereadores` : ''}`, 70, 225);

    const boxes = [
        ['POPULAÇÃO (' + (v.popAno || '2022') + ')', v.pop ? v.pop.toLocaleString('pt-BR') + ' hab.' : '--', '#38bdf8'],
        ['RECEITA / HABITANTE', v.pcVal ? fmtBRL(v.pcVal) : '--', '#38bdf8'],
        ['CAIXA DA PREFEITURA', v.saldo != null ? (v.saldo >= 0 ? '+ ' : '- ') + fmtCompact(Math.abs(v.saldo)) : '--', v.saldo == null ? '#94a3b8' : (v.saldo >= 0 ? '#4ade80' : '#f87171')],
        ['PIB PER CAPITA', v.pib ? fmtBRL(v.pib.val) : '--', '#38bdf8'],
        ['SAÚDE (PISO 15%)', v.saudePct != null ? v.saudePct.toFixed(1) + '%' : '--', v.saudePct == null ? '#94a3b8' : (v.saudePct >= 15 ? '#4ade80' : '#f87171')],
        ['EDUCAÇÃO (PISO 25%)', v.educPct != null ? v.educPct.toFixed(1) + '%' : '--', v.educPct == null ? '#94a3b8' : (v.educPct >= 25 ? '#4ade80' : '#f87171')],
        ['FUNDEB PROF. (PISO 70%)', v.educFundeb != null ? v.educFundeb.toFixed(1) + '%' : '--', v.educFundeb == null ? '#94a3b8' : (v.educFundeb >= 70 ? '#4ade80' : '#f87171')],
        ['FOLHA LRF (TETO 54%)', v.rgfPct != null ? v.rgfPct.toFixed(1) + '%' : '--', v.rgfPct == null ? '#94a3b8' : (v.rgfPct > 54 ? '#f87171' : v.rgfPct >= 48.6 ? '#fbbf24' : '#4ade80')],
        ['IDEB (INIC. / FINAIS)', (v.idebIni ? v.idebIni.val : '--') + '  /  ' + (v.idebFin ? v.idebFin.val : '--'), '#38bdf8'],
        ['ÁGUA / ESGOTO (99%/90%)', (v.agua != null ? v.agua.toFixed(0) + '%' : '--') + ' / ' + (v.esg != null ? v.esg + '%' : '--'), (v.agua != null && v.agua >= 95 && v.esg != null && v.esg >= 85) ? '#4ade80' : '#fbbf24']
    ];

    boxes.forEach(([lbl, val, col], idx) => {
        const colIdx = idx % 2, rowIdx = Math.floor(idx / 2);
        const bx = 70 + colIdx * 485, by = 280 + rowIdx * 175;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(bx, by, 455, 150);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, 455, 150);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 21px sans-serif';
        ctx.fillText(lbl, bx + 24, by + 48);

        ctx.fillStyle = col;
        ctx.font = '900 42px sans-serif';
        ctx.fillText(String(val), bx + 24, by + 112);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 23px sans-serif';
    ctx.fillText('Fontes oficiais: IBGE • SIOPS (Min. Saúde) • SIOPE (FNDE) • TSE', 70, 1225);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('willehelm213.github.io/cidadao-br', 70, 1270);

    cv.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `raio-x-${ibgeSlug(mun || 'cidade')}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('🖼️ Raio-X PNG da cidade baixado!');
    }, 'image/png');
}

$('cmpUf').onchange = async () => {
    const uf = $('cmpUf').value, seq = ++cmpUfSeq;
    $('cmpMun').length = 1;
    cmpMunMap = {};
    $('cmpBox').innerHTML = 'Escolha a cidade para comparar.';
    if (!uf) return;
    try {
        const list = await (await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`)).json();
        if (seq !== cmpUfSeq) return;
        list.forEach(m => { cmpMunMap[m.nome] = m.id; $('cmpMun').add(new Option(m.nome, m.nome)); });
    } catch (e) {
        if (seq !== cmpUfSeq) return;
        $('cmpBox').innerHTML = 'Erro ao carregar municípios para comparação.';
    }
};

$('cmpMun').onchange = () => runCityCompare();

async function runCityCompare() {
    const uf2 = $('cmpUf').value, mun2 = $('cmpMun').value;
    if (!uf2 || !mun2 || !cityDiag.nome) return;
    const seq = ++cmpSeq;
    $('cmpBox').innerHTML = 'Carregando dados para comparação...';
    try {
        const d2 = await fetchCityData(cmpMunMap[mun2], uf2);
        if (seq !== cmpSeq) return;
        const pc2 = (d2.rec && d2.pop) ? fmtBRL(d2.rec.val / d2.pop) : '--';
        const pc1 = cityDiag.pcVal ? fmtBRL(cityDiag.pcVal) : '--';
        $('cmpBox').innerHTML = `
            <table class="cmp-table">
                <thead>
                    <tr><th>Indicador</th><th>${esc(cityDiag.nome)}</th><th>${esc(mun2)}/${esc(uf2)}</th></tr>
                </thead>
                <tbody>
                    <tr><td>População</td><td>${cityDiag.pop ? cityDiag.pop.toLocaleString('pt-BR') : '--'}</td><td>${d2.pop ? d2.pop.toLocaleString('pt-BR') : '--'}</td></tr>
                    <tr><td>Receita/hab</td><td>${pc1}</td><td>${pc2}</td></tr>
                    <tr><td>PIB per capita</td><td>${cityDiag.pib ? fmtBRL(cityDiag.pib.val) : '--'}</td><td>${d2.pib ? fmtBRL(d2.pib.val) : '--'}</td></tr>
                    <tr><td>Salário médio</td><td>${cityDiag.salMed ? cityDiag.salMed.val + ' SM' : '--'}</td><td>${d2.salMed ? d2.salMed.val + ' SM' : '--'}</td></tr>
                    <tr><td>Água (rede geral)</td><td>${cityDiag.agua != null ? cityDiag.agua.toFixed(1) + '%' : '--'}</td><td>${d2.agua != null ? d2.agua.toFixed(1) + '%' : '--'}</td></tr>
                    <tr><td>Esgoto adequado</td><td>${cityDiag.esg != null ? cityDiag.esg + '%' : '--'}</td><td>${d2.esgPct ? d2.esgPct.val + '%' : '--'}</td></tr>
                    <tr><td>IDEB (Inic/Fin)</td><td>${cityDiag.idebIni ? cityDiag.idebIni.val : '--'} / ${cityDiag.idebFin ? cityDiag.idebFin.val : '--'}</td><td>${d2.idebIni ? d2.idebIni.val : '--'} / ${d2.idebFin ? d2.idebFin.val : '--'}</td></tr>
                    <tr><td>Saúde (SIOPS)</td><td>${cityDiag.saudePct != null ? cityDiag.saudePct.toFixed(1) + '%' : '--'}</td><td>${d2.saude ? d2.saude.val.toFixed(1) + '%' : '--'}</td></tr>
                    <tr><td>Educação (SIOPE)</td><td>${cityDiag.educPct != null ? cityDiag.educPct.toFixed(1) + '%' : '--'}</td><td>${d2.educ ? d2.educ.val.toFixed(1) + '%' : '--'}</td></tr>
                    <tr><td>Folha LRF (teto 54%)</td><td>${cityDiag.rgfPct != null ? cityDiag.rgfPct.toFixed(1) + '%' : '--'}</td><td>${d2.rgf ? d2.rgf.pct.toFixed(1) + '%' : '--'}</td></tr>
                </tbody>
            </table>
        `;
    } catch (e) {
        if (seq !== cmpSeq) return;
        $('cmpBox').innerHTML = 'Não foi possível carregar os dados dessa cidade.';
    }
}

function fmtDataBR(d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
}

async function fetchBCB(serie) {
    let url;
    if (serie === 432) {
        const hoje = new Date();
        const inicio = new Date(Date.now() - 45 * 864e5);
        url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json&dataInicial=${fmtDataBR(inicio)}&dataFinal=${fmtDataBR(hoje)}`;
    } else {
        url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${serie}/dados/ultimos/1?formato=json`;
    }
    const r = await fetch(url);
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j) && j.length ? j[j.length - 1] : null;
}

async function loadEcon() {
    setApiHealth('bcb', 'carregando', 'Consultando indicadores...');
    const [selic, ipca, dolar, desemp, divida, ibc, endiv, inad] = await Promise.allSettled([
        fetchBCB(432), fetchBCB(13522), fetchBCB(1), fetchBCB(24369), fetchBCB(13762),
        fetchBCB(24364), fetchBCB(29037), fetchBCB(21082)
    ]);
    const getV = r => (r.status === 'fulfilled' && r.value) ? r.value : null;
    const s = getV(selic), i = getV(ipca), d = getV(dolar), u = getV(desemp), dv = getV(divida);
    const ibcV = getV(ibc), endV = getV(endiv), inaV = getV(inad);
    const loadedCount = [s, i, d, u, dv].filter(Boolean).length;

    if (loadedCount === 5) setApiHealth('bcb', 'ok', 'Séries SGS do Banco Central atualizadas');
    else if (loadedCount > 0) setApiHealth('bcb', 'cache', `${loadedCount}/5 séries principais disponíveis`);
    else setApiHealth('bcb', 'erro', 'Banco Central indisponível');

    let jrNum = null;
    if (s && i) {
        const sVal = Number(s.valor), iVal = Number(i.valor);
        jrNum = (((1 + sVal / 100) / (1 + iVal / 100)) - 1) * 100;
    }
    natEcon = { selic: s, ipca: i, dolar: d, desemp: u, divida: dv, ibc: ibcV, endiv: endV, inad: inaV, juroReal: jrNum };

    if (s) { $('vSelic').textContent = Number(s.valor).toLocaleString('pt-BR') + '%'; $('dSelic').textContent = s.data; }
    if (i) { $('vIpca').textContent = Number(i.valor).toLocaleString('pt-BR') + '%'; $('dIpca').textContent = i.data; }
    if (d) { $('vDolar').textContent = 'R$ ' + Number(d.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); $('dDolar').textContent = d.data; }
    if (u) { $('vDesemp').textContent = Number(u.valor).toLocaleString('pt-BR') + '%'; $('dDesemp').textContent = u.data; }
    if (dv) { $('vDivida').textContent = Number(dv.valor).toLocaleString('pt-BR') + '%'; $('dDivida').textContent = dv.data; }

    const notes = [];
    if (s && i && jrNum != null) {
        const sVal = Number(s.valor), iVal = Number(i.valor);
        const jrStr = jrNum.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        $('vJuroReal').textContent = jrStr + '%';
        notes.push(`<div class="insight ${sVal >= 11 ? 'warn' : 'ok'}"><strong>💳 Selic (${sVal.toLocaleString('pt-BR')}%) & Juro Real de Fisher (${jrStr}%):</strong><br><strong>No seu bolso:</strong> Com a Selic ${sVal >= 11 ? 'alta' : 'moderada'}, <strong>financiamento de moto/carro, empréstimo e rotativo do cartão ficam caríssimos</strong> — evite parcelar com juros! Por outro lado, dinheiro guardado em <strong>Tesouro Selic ou CDB 100% CDI</strong> rende muito acima da inflação.<br><span class="metric-note">Fórmula de Fisher: <code>((1 + Selic) ÷ (1 + IPCA) − 1) × 100</code></span></div>`);
        notes.push(`<div class="insight ${iVal > 4.5 ? 'alert' : ''}"><strong>🛒 Inflação — IPCA (${iVal.toLocaleString('pt-BR')}% em 12 meses):</strong><br><strong>No seu bolso:</strong> Se o seu salário não subiu pelo menos <strong>${iVal.toLocaleString('pt-BR')}%</strong> no último ano, você perdeu poder de compra no mercado e no aluguel. Use esse número para negociar reajuste salarial!</div>`);
    }
    if (d) {
        const dVal = Number(d.valor);
        notes.push(`<div class="insight"><strong>💵 Dólar (R$ ${dVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}):</strong><br><strong>No seu bolso:</strong> Puxa o preço de <strong>combustível, pão/trigo, carne, peças de PC/celular e eletrônicos</strong>. Quando dispara, compras importadas e fretes encarecem em semanas.</div>`);
    }
    if (u) {
        notes.push(`<div class="insight"><strong>💼 Desocupação (${Number(u.valor).toLocaleString('pt-BR')}%):</strong><br><strong>No seu bolso:</strong> Mede o aquecimento do mercado de trabalho — desemprego mais baixo facilita negociar salário ou trocar de emprego; mais alto exige reserva de emergência maior.</div>`);
    }
    if (dv) {
        notes.push(`<div class="insight warn"><strong>🏛️ Dívida Pública (${Number(dv.valor).toLocaleString('pt-BR')}% do PIB):</strong><br><strong>Por que importa:</strong> Dívida alta + Selic alta significa que uma fatia gigante do seu imposto vai só para pagar juros da dívida federal, sobrando menos para estradas, saúde e universidades.</div>`);
    }
    notes.push(`<button class="outline" onclick="openModule('economia')">📈 Abrir Painel de Economia (Cidade, Estado e País) ›</button>`);
    $('econInsights').innerHTML = notes.join('');
    if (typeof renderEconNationalPanel === 'function') renderEconNationalPanel();
    renderMetas();
}
