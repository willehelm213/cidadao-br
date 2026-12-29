import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { buildSingleFileHtml } from '../scripts/build.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);

function loadAppSandbox() {
  assert.ok(scriptMatch, 'Bloco <script> principal deve existir em index.html');
  const elements = new Map();
  const makeEl = (id) => ({
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    hidden: false,
    disabled: false,
    length: 0,
    options: [],
    style: {},
    dataset: {},
    classList: {
      _s: new Set(),
      add(c) {
        this._s.add(c);
      },
      remove(c) {
        this._s.delete(c);
      },
      toggle(c, force) {
        if (force === undefined) {
          if (this._s.has(c)) {
            this._s.delete(c);
            return false;
          }
          this._s.add(c);
          return true;
        }
        if (force) this._s.add(c);
        else this._s.delete(c);
        return Boolean(force);
      },
      contains(c) {
        return this._s.has(c);
      }
    },
    add(opt) {
      this.options.push(opt);
      this.length = this.options.length;
    },
    prepend() {},
    appendChild() {},
    remove() {},
    focus() {},
    click() {},
    select() {},
    scrollIntoView() {},
    querySelectorAll() {
      return [];
    }
  });
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl(id));
    return elements.get(id);
  };

  const store = new Map();
  const sandbox = {
    console,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    JSON,
    Promise,
    URL,
    URLSearchParams,
    AbortController,
    encodeURIComponent,
    decodeURIComponent,
    parseFloat,
    parseInt,
    setTimeout: () => 1,
    clearTimeout: () => {},
    Option: function (t, v) {
      this.text = t;
      this.value = v;
    },
    Blob: class {},
    FileReader: class {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    },
    navigator: { clipboard: { writeText: async () => {} } },
    location: {
      protocol: 'https:',
      search: '',
      hash: '#home',
      href: 'https://willehelm213.github.io/cidadao-br/'
    },
    history: { state: null, pushState() {}, back() {} },
    fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }),
    document: {
      body: makeEl('body'),
      activeElement: null,
      getElementById: getEl,
      querySelector: () => makeEl('qs'),
      querySelectorAll: () => [],
      createElement: (tag) => makeEl(tag),
      addEventListener() {},
      execCommand: () => true
    },
    window: {
      scrollTo() {},
      open() {},
      print() {},
      addEventListener() {}
    }
  };
  // Evita disparo assíncrono de init() durante testes unitários puros
  const code =
    scriptMatch[1].replace(/\binit\(\);\s*$/, '') +
    '\n;globalThis.__exports = { esc, safeUrl, toHttps, normMunKey, ibgeSlug, fmtCnpj, cleanEmailAddr, linkLote, buildGmailComposeUrl, particionarLotes, calcClt, calcParc, calcInss2026, calcIrrf2026, calcLiq, normVoteGroup, normSenadoVote, majorityVoteForUf, buildCityShareUrl };';
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return { api: sandbox.__exports, getEl };
}

const { api, getEl } = loadAppSandbox();

test('Segurança XSS: esc() neutraliza caracteres HTML perigosos', () => {
  const payload = `<img src=x onerror="alert('xss')">&`;
  const escaped = api.esc(payload);
  assert.ok(!escaped.includes('<') && !escaped.includes('>') && !escaped.includes('"'));
  assert.ok(escaped.includes('&#60;') && escaped.includes('&#38;'));
});

test('Segurança de URLs: safeUrl() e toHttps() bloqueiam javascript: e data:', () => {
  assert.equal(api.safeUrl('javascript:alert(1)'), '');
  assert.equal(api.safeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(
    api.safeUrl('https://www.camara.leg.br/deputados/1'),
    'https://www.camara.leg.br/deputados/1'
  );
  assert.equal(api.toHttps('http://www2.ifam.edu.br'), 'https://www2.ifam.edu.br');
});

test('Normalização geográfica e CNPJ: normMunKey(), ibgeSlug() e fmtCnpj()', () => {
  assert.equal(api.normMunKey('Rondonópolis'), 'RONDONOPOLIS');
  assert.equal(api.normMunKey("Santa Bárbara d'Oeste"), 'SANTA BARBARA DOESTE');
  assert.equal(api.ibgeSlug("Santa Bárbara d'Oeste"), 'santa-barbara-doeste');
  assert.equal(api.fmtCnpj('03347127000170'), '03.347.127/0001-70');
});

test('E-mail Mobile RFC 6068 (individual e lote CCO): vírgulas literais, modo individual em Para e fallback Gmail', () => {
  assert.equal(api.cleanEmailAddr('  Dep.Teste@Camara.LEG.br '), 'dep.teste@camara.leg.br');
  assert.equal(api.cleanEmailAddr('invalido-sem-arroba'), '');

  getEl('lEscopo').value = 'uf';
  getEl('lMeuEmail').value = 'cidadao@exemplo.com';
  getEl('lAssunto').value = 'Cobrança';
  getEl('lTxt').value = 'Texto curto';

  const emails = Array.from({ length: 45 }, (_, i) => `dep${i + 1}@camara.leg.br`);
  const lotes = api.particionarLotes(emails);
  assert.equal(lotes.length, 3);
  assert.equal(lotes[0].length, 20);
  assert.equal(lotes[1].length, 20);
  assert.equal(lotes[2].length, 5);

  const batchHref = api.linkLote(['dep1@camara.leg.br', 'dep2@senado.leg.br']);
  assert.ok(
    batchHref.startsWith('mailto:cidadao@exemplo.com?bcc=dep1@camara.leg.br,dep2@senado.leg.br&'),
    `Formato RFC 6068 mobile inválido para CCO: ${batchHref}`
  );
  assert.ok(!batchHref.includes('%2C'), 'Vírgulas de destinatários CCO não podem ser codificadas como %2C');

  // Modo individual ('um'): destinatário vai direto no campo Para (To:)
  getEl('lEscopo').value = 'um';
  const singleHref = api.linkLote(['senador@senado.leg.br']);
  assert.ok(
    singleHref.startsWith('mailto:senador@senado.leg.br?cc=cidadao@exemplo.com&subject='),
    `Modo individual deve preencher Para diretamente: ${singleHref}`
  );

  const gmailUrl = api.buildGmailComposeUrl(['senador@senado.leg.br']);
  assert.ok(gmailUrl.startsWith('https://mail.google.com/mail/?'));
  assert.ok(gmailUrl.includes('to=senador%40senado.leg.br'));
});

test('Calculadoras Cidadãs: Rescisão CLT e Juros de Parcelamento (Price)', () => {
  getEl('cltSal').value = '3000';
  getEl('cltMeses').value = '24';
  getEl('cltDias').value = '10';
  getEl('cltTipo').value = 'sem';
  api.calcClt();
  assert.ok(getEl('cltRes').innerHTML.includes('Aviso prévio indenizado (36d)'));
  assert.ok(getEl('cltRes').innerHTML.includes('+ Multa 40%'));

  getEl('parcVista').value = '1000';
  getEl('parcQtd').value = '10';
  getEl('parcVal').value = '120';
  api.calcParc();
  assert.ok(getEl('parcRes').innerHTML.includes('20.0% a mais'));
});

test('Calculadora Salário Líquido CLT 2026: INSS progressivo, isenção até R$ 5 mil e redutor', () => {
  // 1621 * 0.075 + (1900 - 1621) * 0.09 = 121.575 + 25.11 = 146.685 -> 146.69
  assert.equal(api.calcInss2026(1900), 146.69);
  // Teto INSS 2026 (R$ 8.475,55) não cresce acima do teto
  assert.equal(api.calcInss2026(8475.55), api.calcInss2026(15000));

  // Isenção total até R$ 5.000
  assert.equal(api.calcIrrf2026(1900, 146.69, 0).valor, 0);
  assert.equal(api.calcIrrf2026(5000, api.calcInss2026(5000), 0).valor, 0);

  // Faixa de transição (5000..7350) aplica redutor gradual
  const ir6000 = api.calcIrrf2026(6000, api.calcInss2026(6000), 0);
  assert.ok(ir6000.valor > 0 && ir6000.nota.includes('Redutor'));

  // Renderização completa de proposta ex.: R$ 1.900 + R$ 600 de vale
  getEl('liqBruto').value = '1900';
  getEl('liqVale').value = '600';
  getEl('liqDeps').value = '0';
  getEl('liqVtCusto').value = '0';
  getEl('liqOutros').value = '0';
  api.calcLiq();
  assert.ok(getEl('liqRes').innerHTML.includes('Isento (renda até R$ 5.000)'));
});

test('Comparador de Votações e Base LRF SICONFI: normalização de votos e integridade de siconfi-rgf.json', () => {
  assert.equal(api.normVoteGroup('Sim'), 'Sim');
  assert.equal(api.normVoteGroup('Não'), 'Não');
  assert.equal(api.normVoteGroup('Obstrução'), 'Obstrução');
  assert.equal(api.majorityVoteForUf({ Sim: 5, Não: 2 }), 'Sim');
  assert.equal(api.majorityVoteForUf({ Sim: 3, Não: 3 }), 'Empate');

  const rgfPath = path.join(ROOT, 'data', 'siconfi-rgf.json');
  assert.ok(fs.existsSync(rgfPath), 'data/siconfi-rgf.json deve existir');
  const rgf = JSON.parse(fs.readFileSync(rgfPath, 'utf8'));
  assert.ok(Array.isArray(rgf['5107602']), 'Rondonópolis (5107602) deve estar presente na base LRF');
  assert.equal(typeof rgf['5107602'][0], 'number');
  assert.ok(Array.isArray(rgf['UF:MT']), 'Governo de MT (UF:MT) deve estar presente na base LRF');
  assert.ok(Array.isArray(rgf['UF:DF']), 'Governo do DF (UF:DF) deve estar presente na base LRF');
  assert.ok(Array.isArray(rgf['5300108']), 'Brasília (5300108) deve estar presente na base LRF');
  const allUfs = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
  const missingUfs = allUfs.filter((u) => !Array.isArray(rgf[`UF:${u}`]));
  assert.deepEqual(missingUfs, [], `Todas as 27 UFs devem ter RGF salvo; ausentes: ${missingUfs.join(', ')}`);
});

test('Arquitetura modular src/ -> index.html: artefato single-file 100% sincronizado', () => {
  const built = buildSingleFileHtml();
  assert.equal(
    html.replace(/\r\n/g, '\n'),
    built,
    'index.html deve corresponder exatamente à saída de scripts/build.mjs'
  );
});

test('Senado Federal e Deep-Links de Cidade (v17): normSenadoVote() e buildCityShareUrl()', () => {
  assert.equal(api.normSenadoVote('Sim').grp, 'Sim');
  assert.equal(api.normSenadoVote('Não').grp, 'Não');
  assert.equal(api.normSenadoVote('P-OD').grp, 'Obstrução');
  assert.equal(api.normSenadoVote('AP', 'Atividade parlamentar').grp, '');
  assert.equal(api.normSenadoVote('AP', 'Atividade parlamentar').raw, 'Atividade parlamentar');

  getEl('gUf').value = 'MT';
  getEl('gMun').value = 'Rondonópolis';
  const shareUrl = api.buildCityShareUrl('politica', 'diag');
  assert.ok(shareUrl.includes('uf=MT'));
  assert.ok(shareUrl.includes('tab=diag#politica'));
});

test('Integridade do DOM, Acessibilidade WCAG e ausência de padrões inseguros', () => {
  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  const jsRefs = [...new Set([...scriptMatch[1].matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]))];
  const missing = jsRefs.filter((id) => !htmlIds.has(id));
  assert.deepEqual(missing, [], `IDs referenciados no JS ausentes no HTML: ${missing.join(', ')}`);

  assert.ok(!/onclick="[^"]*JSON\.stringify/.test(html), 'Não deve existir JSON.stringify inline em onclick');
  assert.ok(
    html.includes('role="dialog"') && html.includes('aria-modal="true"'),
    'Modal deve ter atributos ARIA de diálogo'
  );
});
