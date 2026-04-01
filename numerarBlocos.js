const fs = require('fs');
const path = require('path');

const defaultInput = 'fluxo.json';
const defaultOutput = 'fluxo-numerado.json';

function printHelp() {
  console.log(`
Uso:
  node numerarBlocos.js [--input <arquivo>] [--output <arquivo>] [--reset] [--dry-run]

Opções:
  --input <arquivo>   Arquivo JSON de entrada (padrão: fluxo.json)
  --output <arquivo>  Arquivo JSON de saída (padrão: fluxo-numerado.json)
  --reset             Remove numeração existente antes de renumerar
  --dry-run           Mostra o que seria alterado sem gravar o arquivo
  --help, -h          Exibe esta ajuda

Detalhe:
  A numeração seguirá o formato "1.0", "2.0", "3.0", etc.
`);
}

function parseArgs(argv) {
  const options = {
    input: defaultInput,
    output: defaultOutput,
    reset: false,
    dryRun: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
      case '--input':
        options.input = argv[++index] || options.input;
        break;
      case '--output':
        options.output = argv[++index] || options.output;
        break;
      case '--reset':
        options.reset = true;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      default:
        console.error(`Opção inválida: ${arg}`);
        printHelp();
        process.exit(1);
    }
  }

  return options;
}

function hasNumberPrefix(title) {
  return /^\s*\d+(?:[\.\d]*)\s*[-–—:]\s*/.test(title);
}

function stripNumberPrefix(title) {
  return title.replace(/^\s*\d+(?:[\.\d]*)\s*[-–—:]\s*/, '').trim();
}

function formatTitle(number, text) {
  return `${number}.0 - ${text}`;
}

function getBlockEntries(data) {
  if (data && typeof data === 'object') {
    if (data.flow && typeof data.flow === 'object') {
      return Object.entries(data.flow);
    }

    const directBlocks = Object.entries(data).filter(
      ([, value]) => value && typeof value === 'object' && '$title' in value,
    );

    if (directBlocks.length > 0) {
      return directBlocks;
    }
  }

  return [];
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const inputFile = path.resolve(process.cwd(), options.input);
  const outputFile = path.resolve(process.cwd(), options.output);

  try {
    const rawData = fs.readFileSync(inputFile, 'utf8');
    const fluxo = JSON.parse(rawData);
    const blockEntries = getBlockEntries(fluxo);

    if (blockEntries.length === 0) {
      console.warn('⚠️  Nenhum bloco com $title encontrado para numerar. Verifique o formato do JSON.');
      process.exit(0);
    }

    let currentNumber = 1;
    let renamed = 0;
    let skipped = 0;

    for (const [blockId, bloco] of blockEntries) {
      if (!bloco || typeof bloco !== 'object' || !('$title' in bloco)) {
        continue;
      }

      const originalTitle = String(bloco.$title).trim();
      const alreadyNumbered = hasNumberPrefix(originalTitle);
      const baseTitle = options.reset || !alreadyNumbered
        ? stripNumberPrefix(originalTitle)
        : originalTitle;

      if (!options.reset && alreadyNumbered) {
        skipped += 1;
        continue;
      }

      const newTitle = formatTitle(currentNumber, baseTitle || originalTitle);
      bloco.$title = newTitle;
      currentNumber += 1;
      renamed += 1;
    }

    if (renamed === 0) {
      console.log('ℹ️  Nenhuma alteração foi feita. Use --reset para renumerar títulos existentes.');
      process.exit(0);
    }

    if (options.dryRun) {
      console.log(`🔎 Dry run completo. ${renamed} bloco(s) seriam numerados.`);
      if (skipped > 0) {
        console.log(`ℹ️  ${skipped} bloco(s) já tinham numeração e foram mantidos.`);
      }
      process.exit(0);
    }

    if (fs.existsSync(outputFile)) {
      const backupPath = `${outputFile}.bak`;
      if (!fs.existsSync(backupPath)) {
        fs.copyFileSync(outputFile, backupPath);
        console.log(`💾 Backup do arquivo de saída criado em: ${backupPath}`);
      }
    }

    fs.writeFileSync(outputFile, JSON.stringify(fluxo, null, 2) + '\n', 'utf8');
    console.log(`✅ Sucesso! ${renamed} bloco(s) numerado(s).`);
    if (skipped > 0) {
      console.log(`ℹ️  ${skipped} bloco(s) já tinham numeração e foram mantidos.`);
    }
    console.log(`Arquivo salvo como: ${outputFile}`);
  } catch (error) {
    console.error('❌ Ocorreu um erro ao processar o arquivo:', error.message);
    process.exit(1);
  }
}

main();