import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const TIMEOUT = Number(process.env.LINK_CHECK_TIMEOUT_MS) || 10000;
const STRICT = process.argv.includes('--strict');

const orgaos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'orgaos-uf.json'), 'utf8'));
const ies = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'ies-uf.json'), 'utf8'));

const targets = [];
for (const [uf, map] of Object.entries(orgaos)) {
    for (const [tipo, url] of Object.entries(map)) {
        if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
            targets.push({ label: `orgaos:${uf}.${tipo}`, url });
        }
    }
}
for (const [uf, list] of Object.entries(ies)) {
    for (const [sigla, , url] of list) {
        targets.push({ label: `ies:${uf}.${sigla}`, url });
    }
}

async function checkOne({ label, url }) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
        const res = await fetch(url, {
            method: 'GET',
            redirect: 'follow',
            signal: ctl.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) CidadaoBR-LinkCheck/1.0'
            }
        });
        // 403 em portais .gov.br/.tc.br/.mp.br frequentemente é WAF anti-bot; 404/5xx é quebra real
        const ok = res.status < 400 || (!STRICT && res.status === 403);
        await res.body?.cancel().catch(() => {});
        return { label, url, ok, status: res.status };
    } catch (err) {
        return { label, url, ok: false, status: err.cause?.code || err.name || 'ERR' };
    } finally {
        clearTimeout(timer);
    }
}

const CONCURRENCY = 16;
const results = [];
for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const chunk = targets.slice(i, i + CONCURRENCY);
    results.push(...(await Promise.all(chunk.map(checkOne))));
}

const bad = results.filter(r => !r.ok);
console.log(`Auditados: ${results.length} links | OK/WAF: ${results.length - bad.length} | Falhas: ${bad.length}`);
for (const b of bad) {
    console.warn(`  [WARN] ${b.label} (${b.status}) -> ${b.url}`);
}
if (STRICT && bad.length > 0) process.exit(1);
