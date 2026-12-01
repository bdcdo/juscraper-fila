// Gera o retrato que a página mostra antes da sincronização ao vivo.
// Uso: node scripts/retrato.mjs [saida]   (padrão: dados/retrato.json)
// Com GITHUB_TOKEN ou GH_TOKEN no ambiente, usa o limite autenticado da API.
import fs from 'node:fs';
import path from 'node:path';
import { coletar } from '../coleta.js';

const raiz = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const plano = JSON.parse(fs.readFileSync(path.join(raiz, 'plano.json'), 'utf8'));
const saida = process.argv[2] || path.join(raiz, 'dados', 'retrato.json');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const snap = await coletar({ repo: plano.repo, desde: plano.desde, token });
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.writeFileSync(saida, JSON.stringify(snap) + '\n');
console.log(`${snap.itens.length} itens gravados em ${saida}`);
