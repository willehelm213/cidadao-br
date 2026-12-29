import fs from 'node:fs';
import path from 'node:path';

/**
 * Extrai a Despesa Total com Pessoal (% da RCL Ajustada e valor em R$) do Poder Executivo
 * de todos os 27 estados/DF e municípios brasileiros via API oficial SICONFI (Tesouro Nacional).
 * Respeita o rate-limit oficial do SICONFI e salva checkpoints incrementais em data/siconfi-rgf.json.
 *
 * Formato por chave (código IBGE 7 dígitos p/ município ou "UF:<SIGLA>" p/ estado/DF):
 *   [pctRclAjustada, valorDtpReais, periodo]  ex.: [44.66, 848857611, "2026Q2"]
 *   null -> ente já consultado em todos os períodos recentes sem RGF homologado (re-tentável com --retry-null)
 *
 * Uso:
 *   node scripts/sync-siconfi-rgf.mjs [--limit=1500] [--retry-null] [--refresh]
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'data', 'siconfi-rgf.json');
const ENTES_LOCAL = path.join(ROOT, 'data', 'siconfi-entes.json');

const args = process.argv.slice(2);
const REFRESH = args.includes('--refresh');
const RETRY_NULL = args.includes('--retry-null');
const maxNew = Number(args.find((a) => a.startsWith('--limit='))?.split('=')[1]) || Infinity;
const DELAY_MS = Number(process.env.SICONFI_DELAY_MS) || 450;
const TIMEOUT_MS = 15000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      const ct = r.headers.get('content-type') || '';
      if (r.status === 429) {
        await r.body?.cancel().catch(() => {});
        if (attempt === retries) return { rateLimited: true };
        console.warn('  [429] Aguardando 25s para respeitar rate-limit do SICONFI...');
        await sleep(25000 * (attempt + 1));
        continue;
      }
      if (!r.ok || !ct.includes('json')) {
        await r.body?.cancel().catch(() => {});
        if (r.status >= 500 && attempt < retries) {
          await sleep(1500 * (attempt + 1));
          continue;
        }
        return null;
      }
      return await r.json();
    } catch (_) {
      if (attempt === retries) return null;
      await sleep(1200 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
delete out['UF:null'];
delete out['UF:undefined'];
delete out['UF:BR'];
delete out['UF:'];

const UF_BY_CODE = {
  '11': 'RO', '12': 'AC', '13': 'AM', '14': 'RR', '15': 'PA', '16': 'AP', '17': 'TO',
  '21': 'MA', '22': 'PI', '23': 'CE', '24': 'RN', '25': 'PB', '26': 'PE', '27': 'AL',
  '28': 'SE', '29': 'BA', '31': 'MG', '32': 'ES', '33': 'RJ', '35': 'SP',
  '41': 'PR', '42': 'SC', '43': 'RS', '50': 'MS', '51': 'MT', '52': 'GO', '53': 'DF'
};

const entesJson = await fetchJson('https://apidatalake.tesouro.gov.br/ords/siconfi/tt/entes', 2);
let targets = [];

if (entesJson && Array.isArray(entesJson.items) && entesJson.items.length >= 5500) {
  targets = entesJson.items
    .filter((e) => (e.esfera === 'M' || e.esfera === 'E' || e.esfera === 'D') && String(e.cod_ibge) !== '5300108')
    .map((e) => ({
      ...e,
      uf: UF_BY_CODE[String(e.cod_ibge).slice(0, 2)] || e.uf || ''
    }))
    .sort((a, b) => {
      // Prioriza: 1) Estados/DF (27 UFs), 2) Capitais e MT, 3) Maior população
      const aSt = a.esfera !== 'M' ? 1 : 0;
      const bSt = b.esfera !== 'M' ? 1 : 0;
      if (aSt !== bSt) return bSt - aSt;
      const aCap = String(a.capital || '').trim() === '1' ? 1 : 0;
      const bCap = String(b.capital || '').trim() === '1' ? 1 : 0;
      if (aCap !== bCap) return bCap - aCap;
      const aMt = a.uf === 'MT' ? 1 : 0;
      const bMt = b.uf === 'MT' ? 1 : 0;
      if (aMt !== bMt) return bMt - aMt;
      return (Number(b.populacao) || 0) - (Number(a.populacao) || 0);
    });
} else if (fs.existsSync(ENTES_LOCAL)) {
  const localMap = JSON.parse(fs.readFileSync(ENTES_LOCAL, 'utf8'));
  targets = Object.keys(localMap)
    .filter((k) => (k.length === 7 || k.length === 2) && k !== '5300108')
    .map((k) => ({
      cod_ibge: Number(k),
      esfera: k.length === 2 ? (k === '53' ? 'D' : 'E') : 'M',
      uf: UF_BY_CODE[k.slice(0, 2)] || '',
      populacao: 60000
    }));
}

// Espelha UF:DF em Brasília (5300108) caso já exista
if (Array.isArray(out['UF:DF']) && out['UF:DF'].length >= 3) {
  out['5300108'] = out['UF:DF'];
}

const validCount = () => Object.values(out).filter((v) => Array.isArray(v) && v.length >= 3).length;
console.log(
  `Entes na fila: ${targets.length} | Com RGF salvo: ${validCount()} | Total chaves: ${Object.keys(out).length}`
);

let processedNew = 0;
for (const ente of targets) {
  if (processedNew >= maxNew) break;
  const key = ente.esfera === 'M' ? String(ente.cod_ibge) : `UF:${ente.uf}`;
  const existing = out[key];
  const hasValid = Array.isArray(existing) && existing.length >= 3;
  const hasNull = existing === null && Object.prototype.hasOwnProperty.call(out, key);

  if (!REFRESH && (hasValid || (hasNull && !RETRY_NULL))) {
    continue;
  }

  const isState = ente.esfera !== 'M';
  // No endpoint /tt/rgf, o Distrito Federal (cod_ibge 53, esfera D em /entes) responde sob co_esfera=E
  const coEsfera = ente.esfera === 'D' ? 'E' : ente.esfera;
  const big = isState || (Number(ente.populacao) || 0) >= 50000;
  const tries = isState
    ? [
        [2026, 'Q', 2, 'RGF'],
        [2026, 'Q', 1, 'RGF'],
        [2025, 'Q', 3, 'RGF'],
        [2024, 'Q', 3, 'RGF']
      ]
    : big
      ? [
          [2026, 'Q', 2, 'RGF'],
          [2026, 'Q', 1, 'RGF'],
          [2025, 'Q', 3, 'RGF'],
          [2025, 'S', 2, 'RGF%20Simplificado'],
          [2024, 'Q', 3, 'RGF']
        ]
      : [
          [2026, 'S', 1, 'RGF%20Simplificado'],
          [2026, 'Q', 2, 'RGF'],
          [2025, 'S', 2, 'RGF%20Simplificado'],
          [2025, 'S', 1, 'RGF%20Simplificado'],
          [2025, 'Q', 3, 'RGF'],
          [2024, 'S', 2, 'RGF%20Simplificado']
        ];

  let rateAborted = false;
  let found = false;
  for (const [yr, per, nr, tipo] of tries) {
    const url =
      `https://apidatalake.tesouro.gov.br/ords/siconfi/tt/rgf?an_exercicio=${yr}` +
      `&in_periodicidade=${per}&nr_periodo=${nr}&co_tipo_demonstrativo=${tipo}` +
      `&no_anexo=RGF-Anexo%2001&co_esfera=${coEsfera}&co_poder=E&id_ente=${ente.cod_ibge}`;
    const j = await fetchJson(url, 2);
    await sleep(DELAY_MS);
    if (j?.rateLimited) {
      rateAborted = true;
      break;
    }
    const items = j?.items || [];
    if (!items.length) continue;
    const pctRow = items.find((x) => x.cod_conta === 'DespesaComPessoalTotal' && /%/.test(x.coluna));
    if (pctRow && pctRow.valor != null && Number.isFinite(Number(pctRow.valor))) {
      const valRow = items.find((x) => x.cod_conta === 'DespesaComPessoalTotal' && x.coluna === 'Valor');
      const pct = Math.round(Number(pctRow.valor) * 100) / 100;
      const dtp = valRow && Number.isFinite(Number(valRow.valor)) ? Math.round(Number(valRow.valor)) : 0;
      const record = [pct, dtp, `${yr}${per}${nr}`];
      out[key] = record;
      if (key === 'UF:DF') {
        out['5300108'] = record;
      }
      found = true;
      break;
    }
  }
  if (rateAborted) {
    console.warn('Rate-limit persistente detectado; salvando progresso acumulado.');
    break;
  }
  if (!found && !isState) {
    out[key] = null;
  }
  processedNew++;
  if (processedNew % 50 === 0) {
    fs.writeFileSync(OUT, JSON.stringify(out) + '\n', 'utf8');
    console.log(`+${processedNew} consultados | Com RGF salvo: ${validCount()} | Chaves: ${Object.keys(out).length}`);
  }
}

fs.writeFileSync(OUT, JSON.stringify(out) + '\n', 'utf8');
console.log(`Salvo ${OUT} | Com RGF: ${validCount()} | Total chaves avaliadas: ${Object.keys(out).length}.`);
