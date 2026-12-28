import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);

function loadAppSandbox() {
    assert.ok(scriptMatch, 'Bloco <script> principal deve existir em index.html');
    const elements = new Map();
    const makeEl = id => ({
        id,
        value: '',
        textContent: '',
        innerHTML: '',
        hidden: false,
        disabled: false,
        length: 0,
        style: {},
        dataset: {},
        classList: {
            _s: new Set(),
            add(c) { this._s.add(c); },
            remove(c) { this._s.delete(c); },
            toggle(c, force) {
                if (force === undefined) {
                    if (this._s.has(c)) { this._s.delete(c); return false; }
                    this._s.add(c); return true;
                }
                if (force) this._s.add(c); else this._s.delete(c);
                return Boolean(force);
            },
            contains(c) { return this._s.has(c); }
        },
        add() {},
        prepend() {},
        appendChild() {},
        remove() {},
        focus() {},
        click() {},
        select() {},
        scrollIntoView() {},
        querySelectorAll() { return []; }
    });
    const getEl = id => {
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
        AbortController,
        encodeURIComponent,
        decodeURIComponent,
        parseFloat,
        parseInt,
        setTimeout: () => 1,
        clearTimeout: () => {},
        Option: function (t, v) { this.text = t; this.value = v; },
        Blob: class {},
        FileReader: class {},
        localStorage: {
            getItem: k => (store.has(k) ? store.get(k) : null),
            setItem: (k, v) => store.set(k, String(v))
        },
        navigator: { clipboard: { writeText: async () => {} } },
        location: { protocol: 'https:', hash: '#home', href: 'https://willehelm213.github.io/cidadao-br/' },
        history: { state: null, pushState() {}, back() {} },
        fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }),
        document: {
            body: makeEl('body'),
            activeElement: null,
            getElementById: getEl,
            querySelector: () => makeEl('qs'),
            querySelectorAll: () => [],
            createElement: tag => makeEl(tag),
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
    const code = scriptMatch[1].replace(/\binit\(\);\s*$/, '') +
        '\n;globalThis.__exports = { esc, safeUrl, toHttps, normMunKey, ibgeSlug, fmtCnpj, particionarLotes, calcClt, calcParc };';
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
    assert.equal(api.safeUrl('https://www.camara.leg.br/deputados/1'), 'https://www.camara.leg.br/deputados/1');
    assert.equal(api.toHttps('http://www2.ifam.edu.br'), 'https://www2.ifam.edu.br');
});

test('Normalização geográfica e CNPJ: normMunKey(), ibgeSlug() e fmtCnpj()', () => {
    assert.equal(api.normMunKey('Rondonópolis'), 'RONDONOPOLIS');
    assert.equal(api.normMunKey("Santa Bárbara d'Oeste"), 'SANTA BARBARA DOESTE');
    assert.equal(api.ibgeSlug("Santa Bárbara d'Oeste"), 'santa-barbara-doeste');
    assert.equal(api.fmtCnpj('03347127000170'), '03.347.127/0001-70');
});

test('Particionamento de e-mails em lote: respeita limite de 20 destinatários e tamanho de URL mailto', () => {
    getEl('lMeuEmail').value = 'cidadao@exemplo.com';
    getEl('lAssunto').value = 'Cobrança';
    getEl('lTxt').value = 'Texto curto';
    const emails = Array.from({ length: 45 }, (_, i) => `dep${i + 1}@camara.leg.br`);
    const lotes = api.particionarLotes(emails);
    assert.equal(lotes.length, 3);
    assert.equal(lotes[0].length, 20);
    assert.equal(lotes[1].length, 20);
    assert.equal(lotes[2].length, 5);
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

test('Integridade do DOM, Acessibilidade WCAG e ausência de padrões inseguros', () => {
    const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
    const jsRefs = [...new Set([...scriptMatch[1].matchAll(/\$\('([^']+)'\)/g)].map(m => m[1]))];
    const missing = jsRefs.filter(id => !htmlIds.has(id));
    assert.deepEqual(missing, [], `IDs referenciados no JS ausentes no HTML: ${missing.join(', ')}`);

    assert.ok(!/onclick="[^"]*JSON\.stringify/.test(html), 'Não deve existir JSON.stringify inline em onclick');
    assert.ok(html.includes('role="dialog"') && html.includes('aria-modal="true"'), 'Modal deve ter atributos ARIA de diálogo');
});
