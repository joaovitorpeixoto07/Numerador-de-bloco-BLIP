# Numerar Blocos BLiP

Este projeto contém um script Node.js para numerar blocos de fluxo exportados do BLiP em formato JSON.

## Como usar

1. Coloque o arquivo `fluxo.json` no mesmo diretório do script.
2. Execute:

```bash
node numerarBlocos.js
```

O arquivo gerado será `fluxo-numerado.json`.

### Opções

- `--input <arquivo>`: arquivo JSON de entrada (padrão: `fluxo.json`).
- `--output <arquivo>`: arquivo JSON de saída (padrão: `fluxo-numerado.json`).
- `--reset`: remove numeração existente antes de renumerar.
- `--dry-run`: mostra quantos blocos seriam numerados sem gravar o arquivo.
- `--help` ou `-h`: exibe a ajuda.

### Exemplos

```bash
node numerarBlocos.js --input fluxo.json --output fluxo-numerado.json
node numerarBlocos.js --reset
node numerarBlocos.js --dry-run
```

## Scripts úteis

```bash
npm run start
npm run number
npm run dry-run
```

## Observações

- O script detecta automaticamente o formato de exportação do BLiP e numerará os blocos pelo campo `$title`.
- Se o arquivo de saída já existir, um backup `fluxo-numerado.json.bak` será criado automaticamente.
