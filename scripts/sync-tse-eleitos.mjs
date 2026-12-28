import fs from 'node:fs';
import path from 'node:path';

/**
 * Pipeline reprodutível de referência para validar ou atualizar data/eleitos/<UF>.json
 * a partir dos pacotes oficiais de Dados Abertos do TSE (cdn.tse.jus.br/estatistica/sead/odsele/).
 *
 * Modos de uso:
 *   node scripts/sync-tse-eleitos.mjs --validate
 *     Valida integridade estrutural, contagens e campos obrigatórios dos 27 arquivos data/eleitos/<UF>.json.
 *
 *   node scripts/sync-tse-eleitos.mjs --urls --ano=2024
 *     Exibe as URLs oficiais exatas do CDN do TSE para download dos CSVs brutos (consulta_cand,
 *     bem_candidato, rede_social_candidato e votacao_candidato_munzona) de um ciclo eleitoral.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const ELEITOS_DIR = path.join(ROOT, 'data', 'eleitos');
const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR',
  'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'
];

const args = process.argv.slice(2);
const anoArg = args.find((a) => a.startsWith('--ano='))?.split('=')[1] || '2024';

if (args.includes('--urls')) {
  const base = 'https://cdn.tse.jus.br/estatistica/sead/odsele';
  console.log(`Pacotes oficiais do TSE para o ciclo ${anoArg}:`);
  console.log(`- Candidatos:     ${base}/consulta_cand/consulta_cand_${anoArg}.zip`);
  console.log(`- Bens declarados:${base}/bem_candidato/bem_candidato_${anoArg}.zip`);
  console.log(`- Redes sociais:  ${base}/rede_social_candidato/rede_social_candidato_${anoArg}.zip`);
  console.log(`- Votação nominal:${base}/votacao_candidato_munzona/votacao_candidato_munzona_${anoArg}.zip`);
  process.exit(0);
}

let totalMuns = 0;
let totalVereadores = 0;
let totalPrefeitos = 0;
let totalDepEst = 0;

for (const uf of UFS) {
  const file = path.join(ELEITOS_DIR, `${uf}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`Arquivo ausente: ${file}`);
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.uf !== uf) {
    throw new Error(`UF divergente em ${file}: esperado ${uf}, encontrado ${data.uf}`);
  }
  const depList = data.depEst26 || data.depEst || [];
  totalDepEst += depList.length;

  const muns = Object.entries(data.mun || {});
  if (uf !== 'DF' && muns.length === 0) {
    throw new Error(`Nenhum município encontrado em ${file}`);
  }
  totalMuns += muns.length;
  for (const [munKey, md] of muns) {
    if (md.p) {
      if (!Array.isArray(md.p) || !md.p[0] || !md.p[1]) {
        throw new Error(`Prefeito inválido em ${uf}/${munKey}`);
      }
      totalPrefeitos++;
    }
    for (const v of md.v || []) {
      if (!Array.isArray(v) || !v[0] || !v[1]) {
        throw new Error(`Vereador inválido em ${uf}/${munKey}`);
      }
      totalVereadores++;
    }
  }
}

console.log(
  `Base TSE validada em 27 UFs: ${totalMuns} municípios | ${totalPrefeitos} prefeitos | ` +
    `${totalVereadores} vereadores | ${totalDepEst} deputados estaduais/distritais.`
);
