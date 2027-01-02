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
    '\n;globalThis.__exports = { esc, safeUrl, toHttps, normMunKey, ibgeSlug, fmtCnpj, cleanEmailAddr, linkLote, buildGmailComposeUrl, particionarLotes, calcClt, calcImp, calcParc, calcInss2026, calcIrrf2026, calcLiq, normVoteGroup, normSenadoVote, majorityVoteForUf, buildCityShareUrl, detectCityInconsistencies, auditPublicContract, LICIT_LIMITS_2026, calcFisherRealRate, classifyEconomicProfile, extractSidraSeries, openMethodologyModal, UF_DIRECT_CHANNELS, resolveComplaintTargets, buildDirectMailtoUrl, buildDirectGmailUrl, registrarEnvioDireto, cobrancas, getSignatureLine, saveSignature, montaCobranca, lookupCguSancao, lookupCguEmendaAutor, getStateSenatorsEmails, filterRadarCanetadas };';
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

test('Radar de Inconsistências Públicas (v19): cruzamento de APIs, Emendas Pix e limites da Lei 14.133/2021', () => {
  // 1. Cruzamento de contradições entre Caixa, Saúde, Educação, Folha e Emendas Pix
  const diagMock = {
    nome: 'Rondonópolis/MT',
    pop: 268155,
    saldo: 134700000,
    saldoAno: '2025',
    esg: 80.0,
    agua: 97.5,
    saudePct: 24.21,
    saudeAno: '2025',
    saudeRemedios: 1.2,
    saudeInvest: 1.9,
    saudeTerceiros: 16.4,
    educPct: 26.33,
    educAno: '2025',
    educFundeb: 82.43,
    idebIni: { val: 5.2, ano: '2023' },
    idebFin: { val: 4.6, ano: '2023' },
    rgfPct: 49.8,
    rgfPer: '2026Q2'
  };
  const emendasMock = {
    total: 3,
    valorTotal: 2775000,
    valorCusteio: 2475000,
    valorInvest: 300000,
    vencidasSemRelatorio: [{ codigo: '09032025-086412', parlamentar: 'José Medeiros', total: 1237500, fimExecStr: '18/08/2026' }],
    impedidas: [{ codigo: '09032025-078600', parlamentar: 'José Medeiros', total: 990000, impedimento: 'Falta de análise conclusiva' }],
    semContaEspecifica: [{ codigo: '09032023-032938' }],
    inversaoContabil: [{ codigo: '09032023-032938', parlamentar: 'Rosa Neide', investimento: 300000, objeto: 'Evento Celebra Rondonopolis' }]
  };

  const achados = api.detectCityInconsistencies(diagMock, emendasMock, { isDf: false });
  const ids = new Set(achados.map((x) => x.id));
  assert.ok(ids.has('caixa_vs_saneamento'), 'Deve detectar Superávit × déficit de esgoto');
  assert.ok(ids.has('saude_papel_vs_ponta'), 'Deve detectar Saúde >= 15% com baixa fatia para remédios/investimento');
  assert.ok(ids.has('saude_terceirizacao_alta'), 'Deve detectar alta terceirização PJ na Saúde');
  assert.ok(ids.has('educ_verba_vs_ideb'), 'Deve detectar Educação >= 25% com IDEB abaixo da meta');
  assert.ok(ids.has('folha_lrf_pressao'), 'Deve detectar Folha LRF em faixa de alerta');
  assert.ok(ids.has('emenda_pix_sem_relatorio'), 'Deve detectar Emenda Pix vencida sem Relatório de Gestão');
  assert.ok(ids.has('emenda_pix_impedida'), 'Deve detectar Emenda Pix impedida/travada');
  assert.ok(ids.has('emenda_pix_evento_investimento'), 'Deve detectar evento festivo classificado como investimento');
  assert.ok(ids.has('emenda_pix_sem_conta_especifica'), 'Deve detectar recurso fora de conta específica');

  // 2. Verificador matemático da Lei 14.133/2021 + Decreto 12.807/2025
  assert.equal(api.LICIT_LIMITS_2026.dispObraEng, 130984.20);
  assert.equal(api.LICIT_LIMITS_2026.dispCompraServ, 65492.11);

  const aditEstouro = api.auditPublicContract('obra25', 1000000, 1380000, 1);
  assert.equal(aditEstouro.estourou, true);
  assert.equal(Math.round(aditEstouro.pct), 38);
  assert.equal(aditEstouro.excesso, 130000);

  const reformaOk = api.auditPublicContract('reforma50', 1000000, 1450000, 1);
  assert.equal(reformaOk.estourou, false);

  const fracionamento = api.auditPublicContract('disp_compra', 65000, 92000, 3);
  assert.equal(fracionamento.estourou, true);
  assert.equal(fracionamento.fracionamento, true);
});

test('Economia em 3 Níveis & Metodologia Transparente (v20): Fisher, perfil setorial IBGE e memória de cálculo', () => {
  // 1. Equação Exata de Fisher: Selic 13.25% e IPCA 4.50% -> ((1.1325 / 1.045) - 1) * 100 = 8.37% (e não 8.75%)
  assert.equal(api.calcFisherRealRate(13.25, 4.5), 8.37);

  // 2. Classificação de DNA Econômico Setorial (IBGE SIDRA 5938)
  const rondonopolis = api.classifyEconomicProfile(
    { agro: 4.05, ind: 28.59, serv: 55.7, adm: 11.66 },
    'Rondonópolis/MT'
  );
  assert.ok(rondonopolis.tag.includes('Industrial'));

  const matoGrosso = api.classifyEconomicProfile(
    { agro: 37.98, ind: 15.3, serv: 34.84, adm: 11.89 },
    'Estado de MT'
  );
  assert.ok(matoGrosso.tag.includes('Agroindustrial'));

  const cuiaba = api.classifyEconomicProfile(
    { agro: 0.17, ind: 18.86, serv: 63.2, adm: 17.78 },
    'Cuiabá/MT'
  );
  assert.ok(cuiaba.tag.includes('Administrativo'));

  const munDependente = api.classifyEconomicProfile(
    { agro: 12, ind: 6, serv: 34, adm: 48 },
    'Município Pequeno'
  );
  assert.equal(munDependente.cls, 'warn');
  assert.ok(munDependente.tag.includes('Dependente do Setor Público'));

  // 3. Extração de série SIDRA multi-nível
  const mockSidra = [
    {
      id: 37,
      resultados: [
        {
          series: [
            { localidade: { id: '5107602' }, serie: { '2022': '15869902', '2023': '16568250' } },
            { localidade: { id: '51' }, serie: { '2023': '273008586' } }
          ]
        }
      ]
    }
  ];
  const ext = api.extractSidraSeries(mockSidra, '5107602');
  assert.equal(ext['37'].ano, '2023');
  assert.equal(ext['37'].val, 16568250);

  // 4. Enciclopédia global de cálculos e leis + memória de cálculo inline nas calculadoras
  api.openMethodologyModal();
  assert.ok(getEl('modalTitle').textContent.includes('Cálculos, Fontes e Leis'));
  assert.ok(getEl('modalBody').innerHTML.includes('Lei 14.133/2021'));
  assert.ok(getEl('liqRes').innerHTML.includes('Como este cálculo é feito + Base Legal'));
  assert.ok(getEl('cltRes').innerHTML.includes('Lei 12.506/2011'));
});

test('Central de Envio Direto em 1 Toque (v21): resolução automática de destinatário, e-mail preenchido, reguladores e IFs/Federais', () => {
  // 1. Cobertura 27/27 dos e-mails oficiais de Ouvidoria do Ministério Público
  const allUfs = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
  for (const uf of allUfs) {
    assert.ok(
      api.cleanEmailAddr(api.UF_DIRECT_CHANNELS[uf]?.mpEmail),
      `UF ${uf} deve possuir e-mail institucional verificado do MP`
    );
  }

  // 2. Denúncia MP/TCE em MT resolve e-mail MPMT + TCE-MT + WhatsApp oficial
  const planMpMt = api.resolveComplaintTargets({
    mod: 'politica',
    esf: 'm',
    tipo: 'mp',
    temaNome: 'Orçamento e Obras',
    uf: 'MT',
    mun: 'Rondonópolis'
  });
  const mpAddrs = planMpMt.emails.map((e) => e.email);
  assert.ok(mpAddrs.includes('ouvidoria@mpmt.mp.br'));
  assert.ok(mpAddrs.includes('ouvidoria@tce.mt.gov.br'));
  assert.equal(planMpMt.whatsapp?.num, '5565992710792');

  // 3. Cobrança Municipal LAI em Rondonópolis envia principal SÓ à Prefeitura e separa MP/TCE em escalationEmails
  const planMunRoo = api.resolveComplaintTargets({
    mod: 'politica',
    esf: 'm',
    tipo: 'lai',
    temaNome: 'Saúde',
    uf: 'MT',
    mun: 'Rondonópolis'
  });
  assert.equal(planMunRoo.prazoTipo, 'lai');
  assert.equal(planMunRoo.emails.length, 1);
  assert.equal(planMunRoo.emails[0].email, 'ouvidoria@rondonopolis.mt.gov.br');
  assert.ok(planMunRoo.escalationEmails.some((e) => e.email === 'ouvidoria@mpmt.mp.br'));
  assert.ok(planMunRoo.escalationEmails.some((e) => e.email === 'ouvidoria@tce.mt.gov.br'));
  assert.equal(planMunRoo.whatsapp?.num, '5566984380857');
  assert.equal(api.UF_DIRECT_CHANNELS.MT.tceOuv, 'https://servicos.tce.mt.gov.br/ouvidoria/incluir/outros');

  // 3b. Assinatura completa (CPF/RG + endereço) + LAI estruturada (CSV/XLSX + data de corte + instância recursal)
  getEl('gUf').value = 'MT';
  getEl('gMun').value = 'Rondonópolis';
  getEl('sigNome').value = 'Guilherme Teste';
  getEl('sigContato').value = 'teste@exemplo.com';
  getEl('sigDoc').value = '000.000.000-00';
  getEl('sigEnd').value = 'Centro, Rondonópolis/MT';
  getEl('sigFullMode').checked = true;
  api.saveSignature();
  const fullSig = api.getSignatureLine(true);
  assert.ok(fullSig.includes('000.000.000-00') && fullSig.includes('Centro, Rondonópolis/MT'));
  getEl('cEsf').value = 'm';
  getEl('cTipo').value = 'lai';
  getEl('cTema').value = 's';
  api.montaCobranca();
  assert.ok(getEl('cTxt').value.includes('CSV/XLSX') && getEl('cTxt').value.includes('instância recursal'));

  // 4. Direitos do Dia a Dia: roteamento exato para Anatel (1331), Meu BC (145) e MPT
  const planSva = api.resolveComplaintTargets({ mod: 'direitos', dirModel: 'sva', alvo: 'Vivo' });
  assert.ok(planSva.portalPrincipal.url.includes('apps.anatel.gov.br/AnatelConsumidor'));
  assert.ok(planSva.telefones.some((t) => t.num === '1331'));

  const planBanco = api.resolveComplaintTargets({ mod: 'direitos', dirModel: 'banco', alvo: 'Banco X' });
  assert.ok(planBanco.portalPrincipal.url.includes('bcb.gov.br/meubc/registrar_reclamacao'));
  assert.ok(planBanco.telefones.some((t) => t.num === '145'));

  const planClt = api.resolveComplaintTargets({ mod: 'direitos', dirModel: 'clt', alvo: 'Empresa Y', uf: 'MT' });
  assert.ok(planClt.portalPrincipal.url.includes('mpt.mp.br/pgt/servicos/servico-denuncie'));

  // 5. Educação: detecção automática de IFMT / Universidade Federal -> Fala.BR com nome do órgão + e-mail institucional
  const planIfmt = api.resolveComplaintTargets({
    mod: 'educacao',
    eduTipo: 'verba',
    inst: 'IFMT Campus Rondonópolis',
    uf: 'MT',
    mun: 'Rondonópolis'
  });
  assert.equal(planIfmt.prazoTipo, 'lai');
  assert.ok(planIfmt.destinatario.includes('IFMT'));
  assert.ok(planIfmt.portalPrincipal.url.includes('falabr.cgu.gov.br'));
  assert.ok(planIfmt.emails.some((e) => e.email === 'ouvidoria@ifmt.edu.br'));

  // 6. Mailto RFC 6068 direto + ativação automática do cronômetro em Meus Protocolos no ato do envio
  const mailHref = api.buildDirectMailtoUrl(
    ['ouvidoria@mpmt.mp.br', 'ouvidoria@tce.mt.gov.br'],
    'Denúncia Obra Parada',
    'Corpo formal da representação',
    'cidadao@teste.com'
  );
  assert.ok(
    mailHref.startsWith('mailto:ouvidoria@mpmt.mp.br,ouvidoria@tce.mt.gov.br?cc=cidadao@teste.com&subject='),
    `Mailto direto deve manter vírgula literal RFC 6068: ${mailHref}`
  );
  const gmailDirect = api.buildDirectGmailUrl(['ouvidoria@mpmt.mp.br'], 'Assunto', 'Corpo');
  assert.ok(gmailDirect.includes('mail.google.com/mail/?') && gmailDirect.includes('to=ouvidoria%40mpmt.mp.br'));

  const idxProt = api.registrarEnvioDireto('Teste Envio Direto', 'Texto único de protocolo v21', 'lai');
  assert.equal(idxProt, 0);
  assert.ok(Number(api.cobrancas[0].envio) > 0, 'registrarEnvioDireto deve iniciar o cronômetro legal imediatamente');
});

test('Integração CGU Portal da Transparência (v23): Lista Negra CNEP/CEIS e Emendas Parlamentares por autor', () => {
  const sancoesPath = path.join(ROOT, 'data', 'cgu-sancoes.json');
  const emendasPath = path.join(ROOT, 'data', 'cgu-emendas.json');
  assert.ok(fs.existsSync(sancoesPath), 'data/cgu-sancoes.json deve existir');
  assert.ok(fs.existsSync(emendasPath), 'data/cgu-emendas.json deve existir');

  const sancoes = JSON.parse(fs.readFileSync(sancoesPath, 'utf8'));
  const emendas = JSON.parse(fs.readFileSync(emendasPath, 'utf8'));
  assert.ok(Object.keys(sancoes.itens || {}).length > 100, 'Base CNEP/CEIS deve conter centenas de CNPJs oficiais');
  assert.ok(Object.keys(emendas.autores || {}).length > 10, 'Base de Emendas CGU deve conter autores agregados');

  const [sampleCnpj, sampleRec] = Object.entries(sancoes.itens)[0];
  const hitByCnpj = api.lookupCguSancao(sancoes, api.fmtCnpj(sampleCnpj));
  assert.equal(hitByCnpj.length, 1);
  assert.equal(hitByCnpj[0].cnpj, sampleCnpj);
  assert.equal(hitByCnpj[0].rec[0], sampleRec[0]);

  const [sampleAutor] = Object.keys(emendas.autores);
  const hitAutor = api.lookupCguEmendaAutor(emendas, sampleAutor.toLowerCase());
  assert.ok(hitAutor && Array.isArray(hitAutor.stats) && hitAutor.stats[0] >= 1);
});

test('Radar de Canetadas Fora do Plenário (v24/v25): robô diário JSON, filtro por categoria, 3 senadores e Pacote Real', () => {
  const radarPath = path.join(ROOT, 'data', 'radar-canetadas.json');
  assert.ok(fs.existsSync(radarPath), 'data/radar-canetadas.json deve existir');
  const radar = JSON.parse(fs.readFileSync(radarPath, 'utf8'));
  assert.ok(Array.isArray(radar.alertas) && radar.alertas.length >= 3, 'Radar deve conter alertas deduplicados');
  assert.ok(Array.isArray(radar.resolucoes) && radar.resolucoes.length >= 2, 'Radar deve conter resoluções PRC/PRS');
  assert.ok(radar.alertas.every((a) => /^https:\/\//.test(a.url)), 'Todos os alertas do radar devem ter URL HTTPS');

  const onlyJud = api.filterRadarCanetadas(radar.alertas, 'jud');
  const onlyExec = api.filterRadarCanetadas(radar.alertas, 'exec');
  const onlyCong = api.filterRadarCanetadas(radar.alertas, 'congresso');
  assert.equal(onlyJud.length + onlyExec.length + onlyCong.length, radar.alertas.length);
  assert.ok(onlyExec.length >= 1, 'Radar diário deve monitorar Vetos Presidenciais / Cortes do Executivo');

  const mockSens = [
    { NomeParlamentar: 'Senador A', UfParlamentar: 'MT', EmailParlamentar: 'sen.a@senado.leg.br' },
    { NomeParlamentar: 'Senador B', UfParlamentar: 'MT', EmailParlamentar: 'sen.b@senado.leg.br' },
    { NomeParlamentar: 'Senador C', UfParlamentar: 'MT', EmailParlamentar: 'sen.c@senado.leg.br' },
    { NomeParlamentar: 'Senador D', UfParlamentar: 'SP', EmailParlamentar: 'sen.d@senado.leg.br' }
  ];
  const resMt = api.getStateSenatorsEmails(mockSens, 'mt');
  assert.equal(resMt.uf, 'MT');
  assert.equal(resMt.senators.length, 3);
  assert.deepEqual(resMt.emails, ['sen.a@senado.leg.br', 'sen.b@senado.leg.br', 'sen.c@senado.leg.br']);

  getEl('impSal').value = '3000';
  api.calcImp();
  const impHtml = getEl('impRes').innerHTML;
  assert.ok(impHtml.includes('Pacote Real (c/ Verbas)'), 'calcImp deve exibir o Pacote Real com Auxílio-Moradia e Cotão');
  assert.ok(impHtml.includes('10.400'), 'calcImp deve refletir o Auxílio-Moradia de R$ 10.400/mês');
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
