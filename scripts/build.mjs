import fs from 'node:fs';
import path from 'node:path';

/**
 * Empacotador Single-File determinístico do Cidadão BR (zero dependências).
 * Concatena src/shell.html + src/styles.css + src/body.html + src/js/*.js
 * gerando o artefato único index.html compatível com GitHub Pages, PWA e file:// (.zip).
 *
 * Uso:
 *   node scripts/build.mjs          # Gera index.html a partir de src/
 *   node scripts/build.mjs --check  # Verifica se index.html está 100% sincronizado com src/
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'index.html');

function readLf(filePath) {
  return fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '');
}

export function buildSingleFileHtml() {
  const shell = readLf(path.join(SRC, 'shell.html'));
  const styles = readLf(path.join(SRC, 'styles.css'));
  const body = readLf(path.join(SRC, 'body.html'));

  const jsDir = path.join(SRC, 'js');
  const jsFiles = fs
    .readdirSync(jsDir)
    .filter((f) => f.endsWith('.js'))
    .sort();

  if (!jsFiles.length) {
    throw new Error('Nenhum módulo JS encontrado em src/js/');
  }

  const scripts = jsFiles.map((f) => readLf(path.join(jsDir, f))).join('\n\n');

  const html =
    shell
      .replace('/*__INJECT_STYLES__*/', () => styles)
      .replace('<!--__INJECT_BODY__-->', () => body)
      .replace('/*__INJECT_SCRIPTS__*/', () => scripts) + '\n';

  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const checkOnly = process.argv.includes('--check');
  const built = buildSingleFileHtml();

  if (checkOnly) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
    if (current !== built) {
      console.error(
        'ERRO: index.html está dessincronizado com src/. Execute "node scripts/build.mjs" para atualizar.'
      );
      process.exit(1);
    }
    console.log(`OK: index.html está 100% sincronizado com src/ (${built.length} bytes).`);
  } else {
    fs.writeFileSync(OUT, built, 'utf8');
    console.log(`Gerado index.html a partir de src/ (${built.length} bytes).`);
  }
}
