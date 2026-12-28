import fs from 'node:fs';
import path from 'node:path';

/**
 * Regenera data/siconfi-entes.json a partir da API oficial do Tesouro Nacional (SICONFI).
 * Uso: node scripts/sync-siconfi-entes.mjs
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'data', 'siconfi-entes.json');

const res = await fetch('https://apidatalake.tesouro.gov.br/ords/siconfi/tt/entes');
if (!res.ok) {
  throw new Error(`Falha ao consultar SICONFI /entes: HTTP ${res.status}`);
}
const json = await res.json();
const items = json.items || [];
if (items.length < 5500) {
  throw new Error(`Quantidade inesperada de entes retornada: ${items.length}`);
}

const map = {};
for (const it of items) {
  const id = String(it.cod_ibge || '').trim();
  const cnpj = String(it.cnpj || '').replace(/\D/g, '');
  const regiao = String(it.regiao || '').trim();
  if (id && cnpj) {
    map[id] = [cnpj, regiao];
  }
}

fs.writeFileSync(OUT, JSON.stringify(map) + '\n', 'utf8');
console.log(`Gerado ${OUT} com ${Object.keys(map).length} entes oficiais.`);
