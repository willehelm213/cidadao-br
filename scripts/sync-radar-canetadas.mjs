#!/usr/bin/env node
/**
 * Robô Diário — Radar de "Canetadas" Fora do Plenário (Cidadão BR v25).
 * Varre fontes oficiais e feeds públicos sem bloqueio de CORS (GitHub Actions),
 * deduplica manchetes sobre o mesmo fato, prioriza fontes oficiais/nacionais e
 * grava `data/radar-canetadas.json` consumido automaticamente pelo app.
 *
 * Uso: node scripts/sync-radar-canetadas.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = path.join(ROOT, 'data', 'radar-canetadas.json');

const PRIORITY_SOURCES = [
  'agencia senado', 'agencia camara', 'agencia brasil', 'g1', 'estadao', 'folha de s.paulo',
  'uol', 'o globo', 'poder360', 'cnn brasil', 'metropoles', 'congresso em foco', 'bbc',
  'valor economico', 'correio braziliense', 'infomoney', 'veja', 'exame', 'gazeta do povo',
  'terra', 'r7', 'band', 'sbt', 'carta capital', 'revista oeste', 'jota', 'conjur'
];

const STOPWORDS = new Set([
  'a', 'o', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'para', 'por',
  'com', 'sem', 'que', 'se', 'ao', 'aos', 'as', 'os', 'um', 'uma', 'sobre', 'apos', 'entre',
  'ate', 'mais', 'menos', 'como', 'pode', 'podem', 'diz', 'segundo', 'partir', 'ano', 'mes',
  'mil', 'reais', 'senado', 'camara', 'congresso', 'brasil'
]);

const IMPACT_RE = /\b(aux[ií]lio|cota parlamentar|ceap|ceaps|ato da mesa|mesa diretora|reajuste|aumento|subs[ií]dio|verba de gabinete|penduricalh|acima do teto|teto constitucional|fundo eleitoral|emenda pix|or[cç]amento secreto|recesso|indenizat[oó]ri|isen[cç][aã]o|aposentadoria|privil[eé]gio|benef[ií]cio|licen[cç]a-pr[eê]mio|imposto|lrf)\b/i;

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function normStr(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s) {
  return new Set(normStr(s).split(' ').filter((w) => w.length >= 3 && !STOPWORDS.has(w)));
}

function jaccard(aSet, bSet) {
  if (!aSet.size || !bSet.size) return 0;
  let inter = 0;
  for (const w of aSet) if (bSet.has(w)) inter++;
  return inter / (aSet.size + bSet.size - inter);
}

function sourceRank(src) {
  const n = normStr(src);
  const idx = PRIORITY_SOURCES.findIndex((p) => n.includes(p));
  return idx === -1 ? 999 : idx;
}

function classifyItem(titulo, origem) {
  const t = normStr(titulo);
  if (/penduricalh|stf|cnj|judiciari|juiz|desembargador|promotor|licenca premio|acima do teto/.test(t)) {
    return { cat: '⚖️ Judiciário / Teto', casa: 'jud' };
  }
  if (/\b(veta|vetou|veto presidencial|veto de lula|veto do presidente|veto ao|veto a |contingenci|bloqueio de verb|corte de verb|decreto presidencial|medida provisoria|planalto|lula veta|governo bloqueia|governo corta|ldo|loa)\b/.test(t)) {
    return { cat: '🇧🇷 Executivo / Vetos', casa: 'exec' };
  }
  if (/emenda pix|orcamento secreto|fundo eleitoral|isencao|tributo|imposto|lrf/.test(t)) {
    return { cat: '💸 Orçamento / Emendas', casa: 'orc' };
  }
  if (/senado|senador|alcolumbre|ceaps/.test(t) || normStr(origem).includes('senado')) {
    return { cat: '🏛️ Senado / Mesa', casa: 'senado' };
  }
  if (/camara|deputado|ceap|motta/.test(t) || normStr(origem).includes('camara')) {
    return { cat: '🏛️ Câmara / Mesa', casa: 'camara' };
  }
  return { cat: '🏛️ Congresso / Atos', casa: 'congresso' };
}

function parseRssXml(xml, fallbackSource) {
  const items = [];
  for (const m of String(xml || '').matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const b = m[1];
    const get = (tag) => {
      const hit = b.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
      return hit ? decodeEntities(hit[1]) : '';
    };
    let titulo = get('title');
    const fonteRaw = get('source') || fallbackSource;
    const link = get('link');
    const pubRaw = get('pubDate');
    if (!titulo || !link) continue;
    // Remove sufixo " - Nome do Veículo" do Google News
    if (fonteRaw && titulo.endsWith(` - ${fonteRaw}`)) {
      titulo = titulo.slice(0, -(` - ${fonteRaw}`.length)).trim();
    } else {
      const dashIdx = titulo.lastIndexOf(' - ');
      if (dashIdx > 25 && titulo.length - dashIdx < 45) {
        titulo = titulo.slice(0, dashIdx).trim();
      }
    }
    const ts = pubRaw ? Date.parse(pubRaw) : NaN;
    if (!Number.isFinite(ts)) continue;
    const dtIso = new Date(ts).toISOString().slice(0, 10);
    items.push({ titulo, fonte: fonteRaw || 'Fonte Oficial', link, ts, dtIso });
  }
  return items;
}

async function fetchText(url, accept = 'application/rss+xml, application/xml, text/xml') {
  const r = await fetch(url, {
    headers: { Accept: accept, 'User-Agent': 'CidadaoBR-Radar/25 (+https://github.com/willehelm213/cidadao-br)' },
    signal: AbortSignal.timeout(12000)
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

async function fetchResolucoes() {
  const curYear = new Date().getFullYear();
  const prevYear = curYear - 1;
  const out = [];

  const loadSen = async (ano) => {
    try {
      const txt = await fetchText(
        `https://legis.senado.leg.br/dadosabertos/materia/pesquisa/lista?sigla=PRS&ano=${ano}`,
        'application/json'
      );
      const j = JSON.parse(txt);
      const raw = j?.PesquisaBasicaMateria?.Materias?.Materia || [];
      const arr = Array.isArray(raw) ? raw : raw ? [raw] : [];
      return arr.slice(-5).reverse().map((m) => ({
        casa: 'SENADO',
        sigla: m.DescricaoIdentificacao || `PRS/${ano}`,
        data: String(m.Data || '').slice(0, 10),
        ementa: decodeEntities(m.Ementa || 'Projeto de Resolução do Senado').slice(0, 190),
        url: m.Codigo
          ? `https://www25.senado.leg.br/web/atividade/materias/-/materia/${encodeURIComponent(m.Codigo)}`
          : 'https://www12.senado.leg.br/transparencia'
      }));
    } catch {
      return [];
    }
  };

  const loadCam = async (ano) => {
    try {
      const txt = await fetchText(
        `https://dadosabertos.camara.leg.br/api/v2/proposicoes?siglaTipo=PRC&ano=${ano}&ordem=DESC&ordenarPor=id&itens=5`,
        'application/json'
      );
      const j = JSON.parse(txt);
      return (j.dados || []).map((p) => ({
        casa: 'CÂMARA',
        sigla: `PRC ${p.numero}/${p.ano}`,
        data: String(p.ano || ano),
        ementa: decodeEntities(p.ementa || 'Projeto de Resolução da Câmara').slice(0, 190),
        url: `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${encodeURIComponent(p.id)}`
      }));
    } catch {
      return [];
    }
  };

  let sen = await loadSen(curYear);
  if (sen.length < 3) sen = [...sen, ...(await loadSen(prevYear))].slice(0, 4);
  let cam = await loadCam(curYear);
  if (cam.length < 3) cam = [...cam, ...(await loadCam(prevYear))].slice(0, 4);

  out.push(...sen, ...cam);
  return out;
}

function deduplicateAlerts(rawItems) {
  // Prioriza fontes de referência nacional dentro de janelas de 5 dias (evita blogs locais duplicados)
  const sorted = [...rawItems].sort((a, b) => {
    const dayDiff = Math.floor(b.ts / 86400000) - Math.floor(a.ts / 86400000);
    if (Math.abs(dayDiff) > 4) return b.ts - a.ts;
    const rankDiff = sourceRank(a.fonte) - sourceRank(b.fonte);
    if (rankDiff !== 0) return rankDiff;
    return b.ts - a.ts;
  });

  const kept = [];
  const countByBucket = { exec: 0, jud: 0, cong: 0 };
  for (const item of sorted) {
    const toks = tokenize(item.titulo);
    const dup = kept.some((k) => {
      if (k.link === item.link) return true;
      const sameWeek = Math.abs(k._ts - item.ts) <= 5 * 86400000;
      const jac = jaccard(k._toks, toks);
      if (jac >= 0.26) return true;
      if (sameWeek) {
        let shared = 0;
        for (const w of toks) if (k._toks.has(w)) shared++;
        if (shared >= 2) return true;
      }
      return false;
    });
    if (dup) continue;
    const { cat, casa } = classifyItem(item.titulo, item.fonte);
    const bucket = casa === 'exec' ? 'exec' : casa === 'jud' ? 'jud' : 'cong';
    if (countByBucket[bucket] >= 6) continue;
    countByBucket[bucket]++;
    kept.push({
      titulo: item.titulo.slice(0, 180),
      fonte: item.fonte.slice(0, 45),
      data: item.dtIso,
      cat,
      casa,
      url: item.link,
      _ts: item.ts,
      _toks: toks
    });
    if (kept.length >= 16) break;
  }

  return kept
    .sort((a, b) => b._ts - a._ts)
    .map(({ _ts, _toks, ...clean }) => clean);
}

async function main() {
  const feeds = [
    {
      name: 'Congresso — Atos da Mesa, Auxílios & Cotão',
      url: 'https://news.google.com/rss/search?q=(%22ato+da+mesa%22+OR+%22auxilio-moradia%22+OR+%22cota+parlamentar%22+OR+%22verba+de+gabinete%22+OR+%22auxilio-mudanca%22+OR+%22fundo+eleitoral%22)+(senado+OR+camara+OR+congresso)+when:45d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
      requireImpact: false
    },
    {
      name: 'Teto Constitucional, Penduricalhos & Emendas',
      url: 'https://news.google.com/rss/search?q=(%22penduricalho%22+OR+%22penduricalhos%22+OR+%22acima+do+teto%22+OR+%22emenda+pix%22+OR+%22auxilio-saude%22)+(congresso+OR+senado+OR+camara+OR+stf+OR+cnj+OR+tcu)+when:45d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
      requireImpact: false
    },
    {
      name: 'Executivo — Vetos Presidenciais, LDO/LOA & Cortes',
      url: 'https://news.google.com/rss/search?q=(%22veta%22+OR+%22vetou%22+OR+%22veto+presidencial%22+OR+%22contingenciamento%22+OR+%22bloqueio+de+verbas%22)+(%22LDO%22+OR+%22LOA%22+OR+%22universidades%22+OR+%22institutos+federais%22+OR+%22orcamento%22+OR+%22educacao%22+OR+%22saude%22)+when:45d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
      requireImpact: false
    },
    {
      name: 'Agência Senado (Oficial)',
      url: 'https://www12.senado.leg.br/noticias/feed/todasnoticias/RSS',
      requireImpact: true
    }
  ];

  const allRaw = [];
  let fontesOk = 0;

  for (let i = 0; i < feeds.length; i++) {
    const f = feeds[i];
    if (i > 0) await new Promise((r) => setTimeout(r, 2800));
    try {
      const xml = await fetchText(f.url);
      const parsed = parseRssXml(xml, f.name);
      const filtered = f.requireImpact ? parsed.filter((x) => IMPACT_RE.test(x.titulo)) : parsed;
      allRaw.push(...filtered);
      fontesOk++;
      console.log(`[OK] ${f.name}: ${parsed.length} itens (${filtered.length} selecionados)`);
    } catch (err) {
      console.warn(`[WARN] ${f.name}: ${err.message}`);
    }
  }

  const alertas = deduplicateAlerts(allRaw);
  const resolucoes = await fetchResolucoes();
  console.log(`[OK] Resoluções internas oficiais (PRS/PRC): ${resolucoes.length}`);

  if (!alertas.length && !resolucoes.length) {
    console.error('Nenhuma fonte retornou dados válidos; mantendo arquivo anterior.');
    process.exit(1);
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    fontesAtivas: fontesOk + (resolucoes.length ? 2 : 0),
    alertas,
    resolucoes
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Salvo ${OUT_FILE}: ${alertas.length} alertas deduplicados + ${resolucoes.length} resoluções.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
