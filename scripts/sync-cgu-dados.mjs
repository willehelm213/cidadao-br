import fs from 'node:fs';
import path from 'node:path';

/**
 * Sincroniza dados públicos oficiais da API do Portal da Transparência (CGU):
 * 1) data/cgu-sancoes.json — Cadastro Nacional de Empresas Punidas (CNEP — Lei Anticorrupção)
 *    e Cadastro de Empresas Inidôneas e Suspensas (CEIS — Lei 14.133/2021).
 * 2) data/cgu-emendas.json — Resumo de Emendas Parlamentares por autor (empenhado, pago e áreas).
 *
 * Requer variável de ambiente CGU_API_KEY (nunca gravar chave em código ou JSON!).
 * Uso:
 *   CGU_API_KEY=... node scripts/sync-cgu-dados.mjs [--cnep-pages=120] [--ceis-pages=120] [--emendas-pages=80]
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_SANCOES = path.join(ROOT, 'data', 'cgu-sancoes.json');
const OUT_EMENDAS = path.join(ROOT, 'data', 'cgu-emendas.json');

const API_KEY = (process.env.CGU_API_KEY || '').trim();
if (!API_KEY) {
  console.error('Erro: defina a variável de ambiente CGU_API_KEY antes de executar.');
  process.exit(1);
}

const args = process.argv.slice(2);
const argNum = (name, def) => {
  const found = args.find((a) => a.startsWith(`--${name}=`));
  const v = found ? Number(found.split('=')[1]) : NaN;
  return Number.isFinite(v) && v > 0 ? v : def;
};

const CNEP_MAX_PAGES = argNum('cnep-pages', 120);
const CEIS_MAX_PAGES = argNum('ceis-pages', 120);
const EMENDAS_MAX_PAGES = argNum('emendas-pages', 120);
const DELAY_MS = Number(process.env.CGU_DELAY_MS) || 260;
const BASE = 'https://api.portaldatransparencia.gov.br/api-de-dados';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const normKey = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();

const parseBrVal = (s) => {
  const clean = String(s || '0').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
  const n = Number(clean);
  return Number.isFinite(n) ? n : 0;
};

async function fetchPage(endpoint, params = {}, retries = 3) {
  const qs = new URLSearchParams(params).toString();
  const url = `${BASE}/${endpoint}?${qs}`;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(url, {
        signal: ctl.signal,
        headers: {
          'chave-api-dados': API_KEY,
          Accept: 'application/json',
          'User-Agent': 'CidadaoBR-ETL/1.0'
        }
      });
      if (r.status === 429) {
        await r.body?.cancel().catch(() => {});
        console.warn(`  [429] ${endpoint} p.${params.pagina}: aguardando 20s...`);
        await sleep(20000 * (attempt + 1));
        continue;
      }
      if (!r.ok) {
        await r.body?.cancel().catch(() => {});
        if (r.status >= 500 && attempt < retries) {
          await sleep(1500 * (attempt + 1));
          continue;
        }
        return null;
      }
      const j = await r.json();
      return Array.isArray(j) ? j : [];
    } catch (_) {
      if (attempt === retries) return null;
      await sleep(1200 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

// 1. Coleta CNEP + CEIS (Lista Negra de Empresas Punidas e Inidôneas)
const sancoesMap = {};
let totalCnep = 0;
let totalCeis = 0;

function addSancao(row, origem) {
  const cnpjRaw = row?.sancionado?.codigoFormatado || row?.pessoa?.cnpjFormatado || row?.pessoa?.cpfFormatado || '';
  const doc = String(cnpjRaw).replace(/\D/g, '');
  if (doc.length !== 14) return; // Foco em CNPJs de empresas contratáveis pelo poder público
  const nome = String(row?.sancionado?.nome || row?.pessoa?.nome || '').trim().slice(0, 120);
  if (!nome) return;
  const tipo = String(row?.tipoSancao?.descricaoResumida || row?.tipoSancao?.descricaoPortal || origem).trim().slice(0, 90);
  const fim = String(row?.dataFimSancao || 'Sem informação').trim();
  const orgao = String(row?.orgaoSancionador?.nome || row?.fonteSancao?.nomeExibicao || '').trim().slice(0, 90);
  const uf = String(row?.orgaoSancionador?.siglaUf || '').trim().slice(0, 4);
  const multa = String(row?.valorMulta || '').trim();
  const fund = String(row?.fundamentacao?.[0]?.codigo || row?.fundamentacao?.[0]?.descricao || '').trim().slice(0, 130);

  // Prioriza CNEP (Lei Anticorrupção) se o mesmo CNPJ aparecer em ambos
  if (!sancoesMap[doc] || (origem === 'CNEP' && sancoesMap[doc][1] !== 'CNEP')) {
    sancoesMap[doc] = [nome, origem, tipo, fim, orgao, uf, multa, fund];
  }
}

console.log(`Coletando CNEP (até ${CNEP_MAX_PAGES} páginas)...`);
for (let p = 1; p <= CNEP_MAX_PAGES; p++) {
  const rows = await fetchPage('cnep', { pagina: String(p) });
  await sleep(DELAY_MS);
  if (!rows || !rows.length) break;
  for (const row of rows) {
    addSancao(row, 'CNEP');
    totalCnep++;
  }
  if (rows.length < 15) break;
}

console.log(`Coletando CEIS (até ${CEIS_MAX_PAGES} páginas)...`);
for (let p = 1; p <= CEIS_MAX_PAGES; p++) {
  const rows = await fetchPage('ceis', { pagina: String(p) });
  await sleep(DELAY_MS);
  if (!rows || !rows.length) break;
  for (const row of rows) {
    addSancao(row, 'CEIS');
    totalCeis++;
  }
  if (rows.length < 15) break;
}

const hoje = new Date().toISOString().slice(0, 10);
const sancoesPayload = {
  atualizadoEm: hoje,
  totalCnep,
  totalCeis,
  cnpjsUnicos: Object.keys(sancoesMap).length,
  itens: sancoesMap
};
fs.writeFileSync(OUT_SANCOES, JSON.stringify(sancoesPayload) + '\n', 'utf8');
console.log(`Salvo ${OUT_SANCOES} | ${sancoesPayload.cnpjsUnicos} CNPJs únicos (CNEP: ${totalCnep}, CEIS: ${totalCeis})`);

// 2. Coleta Emendas Parlamentares (2025 e 2026) agregadas por autor
const autoresAgg = {};
const anosAlvo = [2025, 2026];
let totalEmendasRows = 0;

for (const ano of anosAlvo) {
  console.log(`Coletando Emendas Parlamentares ${ano} (até ${EMENDAS_MAX_PAGES} páginas)...`);
  for (let p = 1; p <= EMENDAS_MAX_PAGES; p++) {
    const rows = await fetchPage('emendas', { ano: String(ano), pagina: String(p) });
    await sleep(DELAY_MS);
    if (!rows || !rows.length) break;
    for (const row of rows) {
      const autorKey = normKey(row.nomeAutor || row.autor || '');
      if (!autorKey) continue;
      if (!autoresAgg[autorKey]) {
        autoresAgg[autorKey] = { qtd: 0, emp: 0, pago: 0, funcs: {} };
      }
      const a = autoresAgg[autorKey];
      a.qtd += 1;
      a.emp += parseBrVal(row.valorEmpenhado);
      a.pago += parseBrVal(row.valorPago) + parseBrVal(row.valorRestoPago);
      const fn = String(row.funcao || '').trim();
      if (fn && fn !== 'Múltiplo') a.funcs[fn] = (a.funcs[fn] || 0) + 1;
      totalEmendasRows++;
    }
    if (rows.length < 15) break;
  }
}

const autoresCompact = {};
for (const [k, v] of Object.entries(autoresAgg)) {
  const topFuncs = Object.entries(v.funcs)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([f]) => f)
    .join(', ');
  autoresCompact[k] = [v.qtd, Math.round(v.emp), Math.round(v.pago), topFuncs];
}

const emendasPayload = {
  atualizadoEm: hoje,
  anos: anosAlvo,
  totalEmendas: totalEmendasRows,
  autores: autoresCompact
};
fs.writeFileSync(OUT_EMENDAS, JSON.stringify(emendasPayload) + '\n', 'utf8');
console.log(
  `Salvo ${OUT_EMENDAS} | ${Object.keys(autoresCompact).length} autores (${totalEmendasRows} emendas agregadas)`
);
