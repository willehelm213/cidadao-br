// ==================== 10. ECONOMIA (CIDADE, ESTADO E PAÍS) + GUIA COMPLETO DE CÁLCULOS E LEIS (v20) ====================
const UF_IBGE_CODE = {
    RO: '11', AC: '12', AM: '13', RR: '14', PA: '15', AP: '16', TO: '17',
    MA: '21', PI: '22', CE: '23', RN: '24', PB: '25', PE: '26', AL: '27',
    SE: '28', BA: '29', MG: '31', ES: '32', RJ: '33', SP: '35',
    PR: '41', SC: '42', RS: '43', MS: '50', MT: '51', GO: '52', DF: '53'
};
const SALARIO_MINIMO_2026 = 1621.00;

let econSeq = 0;
let currentEconScope = 'cidade';
let lastEconBundle = null;

function calcFisherRealRate(selicPct, ipcaPct) {
    const s = Number(selicPct), i = Number(ipcaPct);
    if (!Number.isFinite(s) || !Number.isFinite(i) || i <= -100) return null;
    return Math.round((((1 + s / 100) / (1 + i / 100)) - 1) * 10000) / 100;
}

// Classifica o DNA econômico setorial (VAB IBGE 5938) e explica o impacto prático em empregos e renda
function classifyEconomicProfile(sec, nome = 'A localidade') {
    if (!sec) return null;
    const agro = Number(sec.agro) || 0;
    const ind = Number(sec.ind) || 0;
    const serv = Number(sec.serv) || 0;
    const adm = Number(sec.adm) || 0;

    if (adm >= 35) {
        return {
            tag: '🏛️ Economia Dependente do Setor Público',
            cls: 'warn',
            resumo: `Em ${nome}, ${adm.toFixed(1)}% de toda a riqueza gerada vem da Administração Pública (folha de prefeitura/governo, saúde e educação públicas).`,
            impacto: 'Quando mais de 1/3 da economia depende de salários públicos e repasses (FPM/FUNDEB), o comércio local sente qualquer atraso de folha e há menos vagas privadas qualificadas. A prioridade cívica é fiscalizar concursos/comissionados e cobrar infraestrutura para atrair empresas privadas.'
        };
    }
    if (agro >= 25 && ind >= 14) {
        return {
            tag: '🌾🏭 Potência Agroindustrial & Exportadora',
            cls: 'ok',
            resumo: `${nome} combina base agropecuária forte (${agro.toFixed(1)}%) com parque industrial relevante (${ind.toFixed(1)}%) e serviços de suporte (${serv.toFixed(1)}%).`,
            impacto: 'Gera efeito multiplicador alto: o campo produz, a indústria processa localmente (esmagadoras, frigoríficos, biocombustíveis) e puxa transporte, manutenção, comércio técnico e serviços financeiros — mantendo desemprego baixo, mas exigindo logística e qualificação técnica.'
        };
    }
    if (agro >= 28) {
        return {
            tag: '🌾 Polo de Base Agropecuária Primária',
            cls: 'ok',
            resumo: `A Agropecuária responde diretamente por ${agro.toFixed(1)}% do valor adicionado de ${nome} (média do Brasil: ~7,7%).`,
            impacto: 'A renda gira forte conforme o calendário de safra, preços internacionais em dólar (soja, milho, algodão, pecuária) e crédito rural. O desafio local é agregar indústria e serviços para reter mais empregos urbanos o ano inteiro.'
        };
    }
    if (ind >= 24) {
        return {
            tag: '🏭 Polo Industrial, Agroindustrial & Logístico',
            cls: 'ok',
            resumo: `A Indústria representa ${ind.toFixed(1)}% da riqueza de ${nome} (acima da média estadual/nacional), puxando ${serv.toFixed(1)}% em comércio, transporte e serviços privados, com apenas ${adm.toFixed(1)}% de peso da máquina pública.`,
            impacto: 'Cidades industriais e logísticas (entroncamentos rodoviários/ferroviários e distritos industriais) geram muitos empregos formais CLT em operação, estoque, manutenção, transporte, contabilidade e TI — e arrecadam muito ICMS para o estado. O gargalo costuma ser infraestrutura urbana (trânsito pesado, drenagem, saúde e creches para trabalhadores).'
        };
    }
    if (serv >= 58 && adm >= 16) {
        return {
            tag: '🏛️🏪 Centro Administrativo, Serviços & Comércio Regional',
            cls: 'ok',
            resumo: `Serviços privados (${serv.toFixed(1)}%) e Administração Pública (${adm.toFixed(1)}%) concentram mais de 75% do PIB de ${nome}.`,
            impacto: 'Perfil típico de capitais e sedes administrativas: concentra órgãos públicos, tribunais, hospitais-polo, universidades, bancos e comércio varejista/atacadista. Oferece mais vagas em serviços, escritórios, saúde, ensino e funcionalismo do que em chão de fábrica ou campo.'
        };
    }
    return {
        tag: '🏪 Polo Urbano de Comércio & Serviços Privados',
        cls: 'ok',
        resumo: `Comércio e Serviços Privados lideram com ${serv.toFixed(1)}% da riqueza de ${nome}, seguidos por Indústria (${ind.toFixed(1)}%), Adm. Pública (${adm.toFixed(1)}%) e Agropecuária (${agro.toFixed(1)}%).`,
        impacto: 'O emprego depende diretamente do poder de compra das famílias, do crédito (Selic) e da capacidade da cidade de atender municípios vizinhos em saúde privada, ensino, varejo e prestação de serviços.'
    };
}

function setEconScope(scope, btn) {
    currentEconScope = scope;
    document.querySelectorAll('#econScopePills .pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    ['cidade', 'estado', 'pais', 'fluxo'].forEach(k => {
        const el = $('econScope-' + k);
        if (el) el.style.display = k === scope ? 'block' : 'none';
    });
    if (scope === 'pais') renderEconNationalPanel();
    if (scope === 'fluxo') renderEconFlowGuide();
}

function extractSidraSeries(arr, locId) {
    const out = {};
    (Array.isArray(arr) ? arr : []).forEach(v => {
        const sList = v.resultados?.[0]?.series || [];
        const match = sList.find(s => String(s.localidade?.id) === String(locId));
        if (match?.serie) {
            const u = ultimoIBGE(match.serie);
            if (u) out[String(v.id)] = u;
        }
    });
    return out;
}

function fmtTrimestrePnad(cod) {
    const s = String(cod || '');
    return s.length === 6 ? `${Number(s.slice(4))}º tri/${s.slice(0, 4)}` : s;
}

async function loadLocalAndStateEconomy(uf, mun) {
    const seq = ++econSeq;
    renderEconFlowGuide();
    renderEconNationalPanel();

    const cityBox = $('econCityPanel');
    const stateBox = $('econStatePanel');
    if (!uf) {
        if (cityBox) cityBox.innerHTML = 'Selecione seu <strong>Estado (UF)</strong> e <strong>Cidade</strong> no topo para carregar o PIB setorial, empregos, salários e vocação econômica.';
        if (stateBox) stateBox.innerHTML = 'Selecione seu <strong>Estado (UF)</strong> no topo para carregar o PIB estadual, desemprego (PNAD) e renda média.';
        return;
    }

    const ufCode = UF_IBGE_CODE[uf];
    const munId = mun ? munMap[mun] : '';
    if (stateBox) stateBox.innerHTML = `Consultando economia de <strong>${esc(uf)}</strong> no IBGE SIDRA e PNAD Contínua...`;
    if (cityBox) {
        cityBox.innerHTML = munId
            ? `Consultando PIB setorial e mercado formal de <strong>${esc(mun)}/${esc(uf)}</strong> no IBGE...`
            : `Selecione uma <strong>Cidade</strong> de ${esc(uf)} no topo (ou toque na aba <strong>🏛️ Estado (${esc(uf)})</strong> acima).`;
    }

    const locs5938 = `${munId ? `N6[${munId}]|` : ''}N3[${ufCode}]|N1[all]`;
    const [pibRes, desempRes, rendaRes, popUfRes, rgfRes] = await Promise.allSettled([
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/5938/periodos/-3/variaveis/37|497|496|516|520|6574|528|543?localidades=${locs5938}`),
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/4099/periodos/-1/variaveis/4099?localidades=N3[${ufCode}]|N1[all]`),
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/5436/periodos/-1/variaveis/5932?localidades=N3[${ufCode}]|N1[all]`),
        fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93?localidades=N3[${ufCode}]`),
        getSiconfiRgf()
    ]);
    if (seq !== econSeq) return;

    const pibJson = pibRes.status === 'fulfilled' && pibRes.value.ok ? await pibRes.value.json() : [];
    const desJson = desempRes.status === 'fulfilled' && desempRes.value.ok ? await desempRes.value.json() : [];
    const renJson = rendaRes.status === 'fulfilled' && rendaRes.value.ok ? await rendaRes.value.json() : [];
    const popJson = popUfRes.status === 'fulfilled' && popUfRes.value.ok ? await popUfRes.value.json() : [];
    const rgfMap = rgfRes.status === 'fulfilled' ? (rgfRes.value || {}) : {};
    if (seq !== econSeq) return;

    const munS = munId ? extractSidraSeries(pibJson, munId) : {};
    const ufS = extractSidraSeries(pibJson, ufCode);
    const brS = extractSidraSeries(pibJson, '1');
    const desUf = extractSidraSeries(desJson, ufCode)['4099'] || null;
    const desBr = extractSidraSeries(desJson, '1')['4099'] || null;
    const renUf = extractSidraSeries(renJson, ufCode)['5932'] || null;
    const renBr = extractSidraSeries(renJson, '1')['5932'] || null;
    const popUf = extractSidraSeries(popJson, ufCode)['93'] || null;

    lastEconBundle = { uf, mun, munId, munS, ufS, brS, desUf, desBr, renUf, renBr, popUf, rgfUf: rgfMap[`UF:${uf}`] };
    if ($('econScopeBadge')) $('econScopeBadge').textContent = mun ? `${mun}/${uf}` : uf;
    if ($('hubEconTag')) {
        $('hubEconTag').textContent = desUf ? `${uf}: desemp. ${desUf.val.toLocaleString('pt-BR')}%` : 'Cidade · UF · País';
    }

    renderEconCitySection();
    renderEconStateSection();
}

function renderSectorBarsHtml(title, sec, refUf, refBr) {
    if (!sec || (sec.agro == null && sec.ind == null && sec.serv == null)) return '';
    const rows = [
        ['🏪 Comércio, Logística & Serviços Privados', sec.serv, refUf?.serv, refBr?.serv, '#0284c7'],
        ['🏭 Indústria, Energia & Construção', sec.ind, refUf?.ind, refBr?.ind, '#7c3aed'],
        ['🌾 Agropecuária (Campo)', sec.agro, refUf?.agro, refBr?.agro, '#16a34a'],
        ['🏛️ Administração, Saúde e Educação Públicas', sec.adm, refUf?.adm, refBr?.adm, '#d97706']
    ];
    return `
        <h3>DNA Econômico — De onde vem a riqueza (${esc(sec.ano || 'IBGE')})</h3>
        ${rows.map(([lbl, val, vUf, vBr, col]) => {
            if (val == null) return '';
            const cmpParts = [];
            if (vUf != null) cmpParts.push(`UF: ${vUf.toFixed(1)}%`);
            if (vBr != null) cmpParts.push(`BR: ${vBr.toFixed(1)}%`);
            return `
                <div style="margin-bottom:8px;">
                    <div style="display:flex; justify-content:space-between; gap:8px; font-size:12px;">
                        <span><strong>${lbl}</strong></span>
                        <strong>${val.toFixed(1)}%</strong>
                    </div>
                    <div class="cat-bar-bg" style="height:8px;"><div class="cat-bar-fill" style="width:${Math.min(100, val)}%; background:${col};"></div></div>
                    ${cmpParts.length ? `<div class="metric-note">Comparativo: ${cmpParts.join(' • ')}</div>` : ''}
                </div>
            `;
        }).join('')}
    `;
}

function renderEconCitySection() {
    const box = $('econCityPanel');
    if (!box) return;
    const b = lastEconBundle;
    if (!b || !b.mun || !b.munId) {
        box.className = 'insight';
        box.innerHTML = 'Selecione sua <strong>Cidade</strong> no topo para carregar o PIB, a divisão por setores, empregos formais e salários do município.';
        return;
    }

    const ms = b.munS, us = b.ufS, bs = b.brS;
    const pibReais = ms['37'] ? ms['37'].val * 1000 : null; // Variável 37 está em Mil Reais
    const pibAno = ms['37']?.ano || '';
    const impProdReais = ms['543'] ? ms['543'].val * 1000 : null;
    const partUf = ms['497']?.val ?? null;
    const partBr = ms['496']?.val ?? null;

    const secMun = {
        ano: ms['516']?.ano || ms['6574']?.ano || '',
        agro: ms['516']?.val ?? null,
        ind: ms['520']?.val ?? null,
        serv: ms['6574']?.val ?? null,
        adm: ms['528']?.val ?? null
    };
    const secUf = { agro: us['516']?.val ?? null, ind: us['520']?.val ?? null, serv: us['6574']?.val ?? null, adm: us['528']?.val ?? null };
    const secBr = { agro: bs['516']?.val ?? null, ind: bs['520']?.val ?? null, serv: bs['6574']?.val ?? null, adm: bs['528']?.val ?? null };

    const perfil = secMun.serv != null ? classifyEconomicProfile(secMun, `${b.mun}/${b.uf}`) : null;
    const salSm = cityDiag?.salMed?.val ?? null;
    const salReaisEst = salSm != null ? salSm * SALARIO_MINIMO_2026 : null;
    const ocup = cityDiag?.ocup?.val ?? null;
    const pibPc = cityDiag?.pib?.val ?? (pibReais && cityDiag?.pop ? pibReais / cityDiag.pop : null);

    box.className = '';
    box.innerHTML = `
        ${perfil ? `<div class="insight ${perfil.cls}"><strong>${esc(perfil.tag)}</strong><br>${esc(perfil.resumo)}<br><br><strong>O que isso significa para quem mora e trabalha aqui:</strong> ${esc(perfil.impacto)}</div>` : ''}
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">PIB de ${esc(b.mun)} (${esc(pibAno)})</div><div class="metric-value">${pibReais ? fmtCompact(pibReais) : '--'}</div><div class="metric-note">${partUf != null ? `${partUf.toLocaleString('pt-BR')}% do PIB de ${esc(b.uf)}` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">PIB per capita</div><div class="metric-value">${pibPc ? fmtBRL(pibPc) : '--'}</div><div class="metric-note">${partBr != null ? `${partBr.toLocaleString('pt-BR')}% do PIB do Brasil` : 'Riqueza gerada / hab.'}</div></div>
            <div class="metric-box"><div class="metric-label">Empregos Formais (CEMPRE)</div><div class="metric-value">${ocup ? ocup.toLocaleString('pt-BR') : '--'}</div><div class="metric-note">${cityDiag?.ocup?.ano ? 'Base IBGE ' + esc(cityDiag.ocup.ano) : 'Pessoal ocupado'}</div></div>
            <div class="metric-box"><div class="metric-label">Salário Médio Formal</div><div class="metric-value">${salSm != null ? salSm.toLocaleString('pt-BR') + ' SM' : '--'}</div><div class="metric-note">${salReaisEst ? `~${fmtBRL(salReaisEst)} em SM 2026` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">Impostos s/ Produtos</div><div class="metric-value">${impProdReais ? fmtCompact(impProdReais) : '--'}</div><div class="metric-note">${ms['543']?.ano ? `ICMS/IPI/ISS líq. (${esc(ms['543'].ano)})` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">Orçamento da Prefeitura</div><div class="metric-value">${cityDiag?.rec ? fmtCompact(cityDiag.rec.val) : '--'}</div><div class="metric-note">${cityDiag?.pcVal ? fmtBRL(cityDiag.pcVal) + '/hab' : ''}</div></div>
        </div>
        ${renderSectorBarsHtml(b.mun, secMun, secUf, secBr)}
        <details style="margin-top:8px;">
            <summary>📐 Como o PIB e o Salário da Cidade são calculados (IBGE)?</summary>
            <div class="body">
                • <strong>PIB Municipal (IBGE SIDRA Tabela 5938):</strong> <code>PIB = Valor Adicionado Bruto (Agropecuária + Indústria + Serviços Privados + Administração Pública) + Impostos Líquidos de Subsídios sobre Produtos</code>. Atenção: PIB alto per capita não significa que todo morador ganha esse valor — mede toda a produção econômica (inclusive grandes indústrias/exportadoras) dividida pela população.<br>
                • <strong>Salário Médio Formal (IBGE CEMPRE ind. 29765):</strong> medido pelo IBGE em múltiplos do Salário Mínimo oficial sobre todos os trabalhadores formais registrados nas empresas e órgãos atuantes no município (convertido acima pela referência do SM 2026 de <code>R$ 1.621,00</code>).<br>
                • <strong>Peso da Administração Pública (var. 528):</strong> mede o quanto a economia local depende dos gastos com saúde, educação e folha pública versus o motor privado.
            </div>
        </details>
    `;
}

function renderEconStateSection() {
    const box = $('econStatePanel');
    if (!box) return;
    const b = lastEconBundle;
    if (!b || !b.uf) {
        box.className = 'insight';
        box.innerHTML = 'Selecione seu <strong>Estado (UF)</strong> no topo.';
        return;
    }

    const us = b.ufS, bs = b.brS;
    const pibUfReais = us['37'] ? us['37'].val * 1000 : null;
    const pibUfAno = us['37']?.ano || '';
    const partBr = us['496']?.val ?? null;
    const pibUfPc = pibUfReais && b.popUf?.val ? pibUfReais / b.popUf.val : null;

    const secUf = {
        ano: us['516']?.ano || '',
        agro: us['516']?.val ?? null,
        ind: us['520']?.val ?? null,
        serv: us['6574']?.val ?? null,
        adm: us['528']?.val ?? null
    };
    const secBr = { agro: bs['516']?.val ?? null, ind: bs['520']?.val ?? null, serv: bs['6574']?.val ?? null, adm: bs['528']?.val ?? null };
    const perfilUf = secUf.serv != null ? classifyEconomicProfile(secUf, `Estado de ${b.uf}`) : null;
    const rgfUf = Array.isArray(b.rgfUf) ? b.rgfUf : null;

    const diffDesemp = b.desUf && b.desBr ? (b.desUf.val - b.desBr.val) : null;
    const diffRenda = b.renUf && b.renBr ? (b.renUf.val - b.renBr.val) : null;

    box.className = '';
    box.innerHTML = `
        ${perfilUf ? `<div class="insight ${perfilUf.cls}"><strong>${esc(perfilUf.tag)} — ${esc(b.uf)}</strong><br>${esc(perfilUf.resumo)}</div>` : ''}
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">PIB de ${esc(b.uf)} (${esc(pibUfAno)})</div><div class="metric-value">${pibUfReais ? fmtCompact(pibUfReais) : '--'}</div><div class="metric-note">${partBr != null ? `${partBr.toLocaleString('pt-BR')}% do PIB Nacional` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">PIB Estadual / hab.</div><div class="metric-value">${pibUfPc ? fmtBRL(pibUfPc) : '--'}</div><div class="metric-note">${b.popUf ? `${b.popUf.val.toLocaleString('pt-BR')} hab. (Censo)` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">Desemprego em ${esc(b.uf)} (PNAD)</div><div class="metric-value" style="color:${b.desUf && b.desUf.val <= 5.5 ? 'var(--yes)' : 'var(--warn)'}">${b.desUf ? b.desUf.val.toLocaleString('pt-BR') + '%' : '--'}</div><div class="metric-note">${b.desUf ? `${fmtTrimestrePnad(b.desUf.ano)} (BR: ${b.desBr ? b.desBr.val.toLocaleString('pt-BR') + '%' : '--'})` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">Renda Média Real (${esc(b.uf)})</div><div class="metric-value">${b.renUf ? fmtBRL(b.renUf.val) : '--'}</div><div class="metric-note">${b.renBr ? `Média Brasil: ${fmtBRL(b.renBr.val)}` : ''}</div></div>
            <div class="metric-box"><div class="metric-label">Folha Governo ${esc(b.uf)} (LRF)</div><div class="metric-value" style="color:${rgfUf && rgfUf[0] > 49 ? 'var(--no)' : rgfUf && rgfUf[0] >= 44.1 ? 'var(--warn)' : 'var(--yes)'}">${rgfUf ? Number(rgfUf[0]).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%' : '--'}</div><div class="metric-note">${rgfUf ? `Teto estadual: 49% (${esc(rgfUf[2])})` : 'SICONFI RGF'}</div></div>
            <div class="metric-box"><div class="metric-label">Impostos Gerados (${esc(b.uf)})</div><div class="metric-value">${us['543'] ? fmtCompact(us['543'].val * 1000) : '--'}</div><div class="metric-note">${us['543']?.ano ? `ICMS/IPI líq. (${esc(us['543'].ano)})` : ''}</div></div>
        </div>
        ${b.desUf && b.renUf ? `
            <div class="insight ${diffDesemp != null && diffDesemp <= 0 ? 'ok' : 'warn'}">
                <strong>💼 Mercado de Trabalho em ${esc(b.uf)} vs. Brasil (${esc(fmtTrimestrePnad(b.desUf.ano))}):</strong><br>
                A taxa de desocupação estadual está em <strong>${b.desUf.val.toLocaleString('pt-BR')}%</strong> (${diffDesemp <= 0 ? `${Math.abs(diffDesemp).toFixed(1)} p.p. menor que a média nacional` : `${diffDesemp.toFixed(1)} p.p. acima da média nacional`}) e o rendimento médio habitual do trabalhador é <strong>${fmtBRL(b.renUf.val)}/mês</strong> (${diffRenda >= 0 ? `+${fmtBRL(diffRenda)} acima` : `${fmtBRL(Math.abs(diffRenda))} abaixo`} da média brasileira de ${fmtBRL(b.renBr.val)}).
            </div>
        ` : ''}
        ${renderSectorBarsHtml(b.uf, secUf, null, secBr)}
        <details style="margin-top:8px;">
            <summary>📐 Como o Desemprego e a Renda Estadual são medidos (PNAD Contínua)?</summary>
            <div class="body">
                • <strong>Taxa de Desocupação (IBGE Agregado 4099):</strong> <code>(Pessoas desocupadas que procuraram trabalho ativamente ÷ Força de Trabalho Total de 14 anos ou mais) × 100</code>. Quem não procurou emprego no período não entra como desocupado (fica fora da força de trabalho).<br>
                • <strong>Rendimento Médio Real Habitual (IBGE Agregado 5436, var. 5932):</strong> média mensal deflacionada pelo IPCA/INPC de todos os trabalhos (CLT, autônomos/CNPJ, estatutários e informais) na UF.<br>
                • <strong>Folha do Executivo Estadual (LC 101/2000, art. 20, II, c):</strong> nos Estados e no DF o limite máximo da LRF para o Poder Executivo é de <strong>49,0% da RCL</strong> (Alerta em 44,1% e Prudencial em 46,55%).
            </div>
        </details>
    `;
}

function renderEconNationalPanel() {
    const box = $('econCountryPanel');
    if (!box) return;
    const e = natEcon || {};
    const fmtSgs = (obj, suf = '%') => obj ? Number(obj.valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + suf : '--';
    const jr = e.juroReal != null ? e.juroReal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%' : '--';
    const pibBr = lastEconBundle?.brS?.['37'] ? fmtCompact(lastEconBundle.brS['37'].val * 1000) : 'R$ 10,94 tri';

    box.innerHTML = `
        <div class="metrics">
            <div class="metric-box"><div class="metric-label">Meta Selic (BCB 432)</div><div class="metric-value">${fmtSgs(e.selic)}</div><div class="metric-note">${esc(e.selic?.data || 'Juro básico a.a.')}</div></div>
            <div class="metric-box"><div class="metric-label">Inflação IPCA 12m (13522)</div><div class="metric-value">${fmtSgs(e.ipca)}</div><div class="metric-note">${esc(e.ipca?.data || 'Meta CMN: 3,0% ±1,5')}</div></div>
            <div class="metric-box"><div class="metric-label">Juro Real (Fisher)</div><div class="metric-value">${jr}</div><div class="metric-note">Selic descontado o IPCA</div></div>
            <div class="metric-box"><div class="metric-label">Dólar PTAX (BCB 1)</div><div class="metric-value">${e.dolar ? 'R$ ' + Number(e.dolar.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'R$ --'}</div><div class="metric-note">${esc(e.dolar?.data || 'Câmbio oficial')}</div></div>
            <div class="metric-box"><div class="metric-label">Desocupação Brasil (24369)</div><div class="metric-value">${fmtSgs(e.desemp)}</div><div class="metric-note">${esc(e.desemp?.data || 'PNAD Contínua')}</div></div>
            <div class="metric-box"><div class="metric-label">Dívida Bruta / PIB (13762)</div><div class="metric-value">${fmtSgs(e.divida)}</div><div class="metric-note">${esc(e.divida?.data || 'DBGG (% do PIB)')}</div></div>
            <div class="metric-box"><div class="metric-label">Endividamento Famílias</div><div class="metric-value">${fmtSgs(e.endiv)}</div><div class="metric-note">${esc(e.endiv?.data || '% da renda 12m (29037)')}</div></div>
            <div class="metric-box"><div class="metric-label">Inadimplência PF (&gt;90d)</div><div class="metric-value">${fmtSgs(e.inad)}</div><div class="metric-note">${esc(e.inad?.data || 'Série BCB 21082')}</div></div>
        </div>
        <div class="insight">
            <strong>🇧🇷 Leitura Integrada do País (PIB Nominal ${esc(pibBr)}${e.ibc ? ` • Índice IBC-Br: ${Number(e.ibc.valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}` : ''}):</strong><br>
            • <strong>Juros × Inflação:</strong> o Banco Central sobe a <strong>Selic</strong> quando a inflação (<strong>IPCA</strong>) foge da meta de <strong>3,0%</strong> (teto de tolerância <strong>4,5%</strong> — Decreto 11.550/2023). Selic alta freia consumo parcelado e encarece a rolagem da <strong>Dívida Pública</strong>, mas premia quem poupa em renda fixa.<br>
            • <strong>Endividamento × Inadimplência:</strong> <em>Endividamento</em> mede quantos % da renda anual das famílias estão comprometidos com empréstimos/financiamentos; <em>Inadimplência</em> mede a fatia de crédito em atraso acima de 90 dias (quando sobe, bancos travam crédito e exigem juros maiores).
        </div>
        <details>
            <summary>📐 Fórmulas Exatas e Séries Oficiais do Banco Central (SGS)</summary>
            <div class="body">
                • <strong>Equação Exata de Fisher (Juro Real ex-post):</strong> muitos erram fazendo apenas <code>Selic − IPCA</code>. A fórmula financeira exata usada no app é <code>[(1 + Selic/100) ÷ (1 + IPCA/100) − 1] × 100</code>.<br>
                • <strong>Códigos SGS auditáveis em <code>api.bcb.gov.br</code>:</strong> <code>432</code> (Meta Selic COPOM), <code>13522</code> (IPCA acumulado 12m IBGE), <code>1</code> (Dólar PTAX venda), <code>24369</code> (Desocupação PNAD), <code>13762</code> (Dívida Bruta do Governo Geral % PIB), <code>24364</code> (IBC-Br dessazonalizado), <code>29037</code> (Endividamento das famílias com o SFN) e <code>21082</code> (Inadimplência da carteira de crédito PF).
            </div>
        </details>
    `;
}

function renderEconFlowGuide() {
    const box = $('econFlowGuide');
    if (!box || box.dataset.ready === '1') return;
    box.dataset.ready = '1';
    box.innerHTML = `
        <details open>
            <summary>1. Por que a economia muda tanto de uma cidade para outra?</summary>
            <div class="body">
                Toda cidade tem duas camadas: a <strong>economia de base (exportadora)</strong> — que traz dinheiro <em>de fora</em> para dentro da cidade — e a <strong>economia local</strong> (mercado, padaria, barbearia, oficina) que faz esse dinheiro girar lá dentro.<br><br>
                • <strong>Polo Agroindustrial/Logístico (ex.: Rondonópolis, Sorriso, Rio Verde):</strong> indústrias de esmagamento, terminais ferroviários/rodoviários e insumos vendem para o mundo inteiro. Isso injeta bilhões novos e puxa vagas técnicas em operação, estoque, transporte, mecânica, contabilidade e TI.<br>
                • <strong>Capital Administrativa e de Serviços (ex.: Cuiabá, Brasília, capitais):</strong> concentra sedes do Governo, Assembleia, Tribunais, universidades e hospitais-polo. O dinheiro entra via orçamento público estadual/federal e consumo de moradores de cidades vizinhas que vão buscar serviços especializados.<br>
                • <strong>Municípios Pequenos Dependentes de FPM (maioria das ~5 mil cidades até 50 mil hab.):</strong> pouca indústria própria; a prefeitura e as aposentadorias do INSS são os maiores empregadores. Se o FPM cai ou a folha incha com comissionados, a cidade trava.
            </div>
        </details>
        <details>
            <summary>2. Para onde vai cada imposto que você paga e como ele volta?</summary>
            <div class="body">
                • <strong>Fica 100% na sua Prefeitura (Art. 156 CF):</strong> <strong>IPTU</strong> (imóveis urbanos), <strong>ISS</strong> (qualquer serviço prestado: oficina, internet local, faculdade, médico, banco) e <strong>ITBI</strong> (compra de imóvel).<br>
                • <strong>Vai para o Estado, mas parte volta para a sua Cidade (Arts. 155 e 158 CF):</strong>
                  <br>— <strong>ICMS</strong> (embutido em mercadorias, luz, combustível e telecom): <strong>75%</strong> fica com o Governo do Estado e <strong>25% volta para as Prefeituras</strong> (pelo menos 65% desse retorno é proporcional ao <em>Valor Adicionado Fiscal</em> — por isso cidades industriais/exportadoras recebem muito mais cota-parte de ICMS!).
                  <br>— <strong>IPVA</strong> (veículos): <strong>50% Estado</strong> e <strong>50% Prefeitura</strong> onde o veículo está emplacado!<br>
                • <strong>Vai para Brasília (União), mas retorna em fundos (Arts. 153 e 159 CF):</strong> <strong>IR</strong>, <strong>IPI</strong>, <strong>PIS/COFINS</strong> e <strong>INSS</strong>. Parte do IR + IPI abastece o <strong>FPM</strong> (Fundo de Participação dos Municípios) e o <strong>FPE</strong> (Estados), além dos repasses carimbados do <strong>SUS</strong>, <strong>FUNDEB</strong> e <strong>Emendas Parlamentares</strong>.
            </div>
        </details>
        <details>
            <summary>3. Como acompanhar a economia sem cair em narrativa política?</summary>
            <div class="body">
                Olhe sempre <strong>4 números juntos</strong> em vez de um número isolado:<br>
                <strong>1. Renda Real vs. IPCA:</strong> seu salário subiu acima do IPCA de 12 meses? Se não, você empobreceu mesmo com aumento nominal.<br>
                <strong>2. Desocupação + Salário Médio Formal:</strong> emprego crescendo com salário médio caindo indica vagas precarizadas; ambos subindo indicam crescimento saudável.<br>
                <strong>3. Juro Real (Selic vs. IPCA) + Dívida/PIB:</strong> quando o governo gasta mal e a dívida/PIB dispara, o mercado cobra juros maiores e a Selic demora a cair — encarecendo crédito para todo mundo.<br>
                <strong>4. Superávit + Investimento Real na Cidade:</strong> caixa cheio sem obra entregue ou sem remédio não é "boa gestão" — é omissão administrativa.
            </div>
        </details>
        <div class="btn-wrap">
            <a class="btn-link" href="https://www.bcb.gov.br/estatisticas" target="_blank" rel="noopener noreferrer">Banco Central (SGS) ↗</a>
            <a class="btn-link" href="https://cidades.ibge.gov.br/" target="_blank" rel="noopener noreferrer">IBGE Cidades ↗</a>
            <a class="btn-link" href="https://sidra.ibge.gov.br/" target="_blank" rel="noopener noreferrer">IBGE SIDRA ↗</a>
            <a class="btn-link" href="https://www.tesourotransparente.gov.br/" target="_blank" rel="noopener noreferrer">Tesouro Transparente ↗</a>
            <a class="btn-link" href="https://siconfi.tesouro.gov.br/" target="_blank" rel="noopener noreferrer">SICONFI Contas ↗</a>
        </div>
    `;
}

// ==================== ENCICLOPÉDIA GLOBAL: EXPLICAÇÕES DE TODOS OS CÁLCULOS, FONTES E LEIS ====================
function openMethodologyModal() {
    modalSeq++;
    $('modalTitle').textContent = '📖 Guia Completo: Cálculos, Fontes e Leis';
    $('modalSub').textContent = 'Transparência total sobre como cada número, alerta e modelo jurídico do Cidadão BR funciona.';
    $('modalBody').innerHTML = `
        <div class="insight ok">
            <strong>Princípio Zero Números Inventados:</strong> nenhum indicador fiscal, populacional, eleitoral ou econômico é "chutado". Tudo vem ao vivo de <strong>7 APIs oficiais (.gov.br)</strong> ou das bases públicas auditáveis em <code>data/</code> (TSE e Tesouro Nacional), com fórmulas matemáticas determinísticas no seu próprio navegador.
        </div>

        <details open>
            <summary>🧮 1. Fórmulas das 6 Calculadoras Cidadãs</summary>
            <div class="body">
                • <strong>Salário Líquido CLT 2026:</strong> INSS progressivo por fatias (<code>7,5%</code> até R$ 1.621; <code>9%</code> até R$ 2.902,84; <code>12%</code> até R$ 4.354,27; <code>14%</code> até o teto de R$ 8.475,55 — EC 103/2019). IRRF 2026 com isenção até R$ 5.000, redutor linear <code>978,62 − 0,133145 × Bruto</code> até R$ 7.350 e escolha automática entre deduções legais (<code>INSS + R$ 189,59/dep</code>) e desconto simplificado (<code>R$ 607,20</code>). Vale-Transporte limitado a <code>6%</code> do bruto (Lei 7.418/1985).<br><br>
                • <strong>Rescisão CLT:</strong> Saldo <code>(Salário/30 × dias)</code> + Aviso Prévio Indenizado <code>30 + 3d/ano completo até 90d</code> (Lei 12.506/2011) + Férias prop. acrescidas de <code>1/3</code> (Art. 7º, XVII CF) + 13º prop. (Lei 4.090/1962) + FGTS <code>8%/mês</code> acrescido de multa de <code>40%</code> na dispensa sem justa causa (Lei 8.036/1990, art. 18, § 1º).<br><br>
                • <strong>Imposto & Subsídio:</strong> carga média brasileira de <code>~33%</code> sobre renda/consumo (Lei 12.741/2012) comparada ao subsídio parlamentar federal de <code>R$ 46.366,19</code> (Dec. Legislativo 172/2022 / teto Art. 37, XI CF).<br><br>
                • <strong>SVA em Faturas:</strong> perda anual <code>12 × SVA</code> e repetição do indébito <strong>em dobro</strong> (<code>24 × SVA</code> em 1 ano — CDC art. 39, III e art. 42, parágrafo único).<br><br>
                • <strong>Conta de Luz (kWh):</strong> <code>(Watts × Horas/dia × 30) ÷ 1.000 × Tarifa</code> (direitos de ressarcimento na REN ANEEL 1.000/2021 e Tarifa Social Lei 12.212/2010).<br><br>
                • <strong>Juros de Parcelamento (Tabela Price):</strong> busca binária da taxa mensal <code>i</code> em <code>PV = PMT × [1 − (1 + i)^(−n)] ÷ i</code> e direito ao CET e desconto na antecipação (CDC art. 52, § 2º).
            </div>
        </details>

        <details>
            <summary>📊 2. Pisos Constitucionais, LRF e Diagnóstico da Cidade</summary>
            <div class="body">
                • <strong>Saúde (LC 141/2012):</strong> mínimo de <strong>15%</strong> dos impostos/transferências nos Municípios e <strong>12%</strong> nos Estados (fonte ao vivo: API SIOPS/Ministério da Saúde, ind. 3.2 e 2.1–2.5).<br>
                • <strong>Educação (Art. 212 CF) & FUNDEB (Art. 212-A CF / Lei 14.113/2020):</strong> mínimo de <strong>25%</strong> em MDE (Municípios/Estados, 18% União) e mínimo de <strong>70%</strong> do FUNDEB na remuneração dos profissionais da educação (fonte ao vivo: API SIOPE/FNDE, ind. 1.1 e 1.2).<br>
                • <strong>Folha de Pessoal — LRF (LC 101/2000, arts. 19 a 23):</strong> no Executivo Municipal o teto é <strong>54,0% da RCL</strong> (Alerta 48,6% · Prudencial 51,3%); no Executivo Estadual e no DF o teto é <strong>49,0% da RCL</strong> (Alerta 44,1% · Prudencial 46,55% — fonte: SICONFI/Tesouro Nacional, RGF Anexo 01).<br>
                • <strong>Saneamento Básico (Lei 14.026/2020, art. 11-B):</strong> universalização obrigatória de <strong>99%</strong> de água potável e <strong>90%</strong> de coleta/tratamento de esgoto até 2033.<br>
                • <strong>LC 237/2026 (cidades até 65 mil hab.):</strong> flexibilizou exigências de adimplência/prestação de contas anterior para recebimento de transferências voluntárias da União, sem extinguir a fiscalização de TCEs, TCU e MP.
            </div>
        </details>

        <details>
            <summary>🔎 3. Radar de Inconsistências, Emendas Pix e Licitações</summary>
            <div class="body">
                • <strong>Emendas Pix (TransfereGov — Art. 166-A da CF e ADPF 854/STF):</strong> audita planos de ação pelo CNPJ oficial da prefeitura, checando: 1) mínimo constitucional de <strong>70% em despesas de capital/investimento</strong> (Art. 166-A, § 5º CF); 2) vedação de classificar eventos/festas como investimento permanente (Lei 4.320/1964, art. 12, § 4º); 3) gestão em conta bancária específica rastreável; 4) entrega de Relatório de Gestão após o fim da vigência.<br><br>
                • <strong>Limites de Licitações e Contratos (Lei 14.133/2021 + Decreto 12.807/2025 — vigência 2026):</strong>
                  <br>— Aditivos contratuais (art. 125): até <strong>25%</strong> para obras, serviços e compras; até <strong>50%</strong> para reforma de edifício ou equipamento.
                  <br>— Dispensa de licitação por valor (art. 75, I e II): até <strong>R$ 130.984,20</strong> para obras, serviços de engenharia e manutenção de veículos; até <strong>R$ 65.492,11</strong> para compras e demais serviços (vedado fracionar várias compras no mesmo ano para escapar da licitação — art. 75, § 1º).
                  <br>— Garantia legal de obras públicas: <strong>5 anos</strong> pela solidez e segurança da obra (Código Civil art. 618 e Lei 14.133/2021 art. 140, § 6º).
            </div>
        </details>

        <details>
            <summary>📈 4. Economia (Cidade, Estado e País)</summary>
            <div class="body">
                • <strong>PIB e Setores (IBGE SIDRA Tabela 5938):</strong> decompõe o Valor Adicionado Bruto da cidade, do estado e do país em Agropecuária (var. 516), Indústria (520), Serviços Privados (6574) e Administração Pública (528), além dos impostos líquidos sobre produtos (543) e participação na UF (497) e no Brasil (496).<br>
                • <strong>Trabalho Estadual (PNAD Contínua 4099 e 5436):</strong> taxa trimestral de desocupação e rendimento médio real habitual de todos os trabalhos na UF comparados à média nacional.<br>
                • <strong>Macroeconomia Nacional (BCB SGS):</strong> Equação Exata de Fisher <code>((1 + Selic) ÷ (1 + IPCA) − 1) × 100</code>, Câmbio PTAX, Dívida Bruta/PIB, IBC-Br, Endividamento e Inadimplência das famílias.
            </div>
        </details>

        <details>
            <summary>⚖️ 5. Leis do Cotidiano, Prazos e Privacidade</summary>
            <div class="body">
                • <strong>LAI (Lei 12.527/2011):</strong> qualquer cidadão pode exigir dados públicos sem precisar justificar o motivo (art. 10); prazo de <strong>20 dias + 10 dias</strong> (art. 11) e Recurso em <strong>10 dias</strong> (art. 15).<br>
                • <strong>Ouvidorias (Lei 13.460/2017):</strong> prazo máximo de <strong>30 + 30 dias</strong>.<br>
                • <strong>Juizado Especial Cível (Lei 9.099/1995, art. 9º):</strong> causas cíveis de até <strong>20 salários mínimos</strong> são gratuitas em 1ª instância e não exigem advogado.<br>
                • <strong>Perturbação do Sossego (Decreto-Lei 3.688/1941 — LCP art. 42):</strong> vale em qualquer horário do dia ou da noite (não existe "liberado até as 22h").<br>
                • <strong>Educação e Estágio:</strong> proibida retenção de documentos escolares por inadimplência (Lei 9.870/1999, art. 6º); 1ª via de diploma gratuita (Portaria MEC 1.095/2018); jornada máxima de estágio de 6h/dia e 30h/semana com recesso remunerado de 30 dias (Lei 11.788/2008).<br>
                • <strong>Privacidade e Código Aberto:</strong> 100% <em>client-side</em>, zero cookies de rastreamento e zero servidores intermediários.
            </div>
        </details>
    `;
    openModalUI();
}

// Inicialização dos módulos do Portal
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
const initHash = (location.hash || '').replace(/^#/, '');
openModule(MOD_TITLES[initHash] ? initHash : 'home', true);

if ('serviceWorker' in navigator && /^https?:$/i.test(location.protocol)) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

init();
