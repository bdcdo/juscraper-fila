// Coleta o estado das issues e PRs pela API REST do GitHub.
// Roda no navegador (sem token, limite de 60 chamadas/hora por IP) e no
// GitHub Actions (scripts/retrato.mjs, com o GITHUB_TOKEN do workflow).
// Traz tudo o que está aberto e tudo o que mudou desde `desde`; cada sincronização
// gasta umas três chamadas.

const API = 'https://api.github.com';

async function paginas(url, headers) {
  const todos = [];
  for (let pagina = 1; pagina <= 20; pagina++) {
    const r = await fetch(url + '&per_page=100&page=' + pagina, { headers });
    if (!r.ok) {
      const resto = r.headers.get('x-ratelimit-remaining');
      const err = new Error(
        r.status === 403 && resto === '0'
          ? 'limite de chamadas da API do GitHub esgotado'
          : 'a API do GitHub respondeu ' + r.status,
      );
      err.status = r.status;
      err.reset = Number(r.headers.get('x-ratelimit-reset')) || 0;
      throw err;
    }
    const lote = await r.json();
    todos.push(...lote);
    if (lote.length < 100) break;
  }
  return todos;
}

function item(i) {
  const n = Math.trunc(i.number);
  const base = { n, ti: i.title, au: i.user?.login || '', c: i.created_at };
  if (i.pull_request) {
    const merged = i.pull_request.merged_at;
    const s = i.state === 'open' ? 'open' : merged ? 'merged' : 'closed';
    return { ...base, t: 'pr', s, x: s === 'open' ? '' : merged || i.closed_at, d: !!i.draft };
  }
  const r = String(i.state_reason || '').toLowerCase();
  const s = i.state === 'open' ? 'open' : r === 'not_planned' || r === 'duplicate' ? 'np' : 'done';
  return { ...base, t: 'issue', s, x: s === 'open' ? '' : i.closed_at, d: false };
}

export async function coletar({ repo, desde, token } = {}) {
  const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const base = API + '/repos/' + repo + '/issues?';
  const [abertos, mexidos] = await Promise.all([
    paginas(base + 'state=open', headers),
    paginas(base + 'state=closed&since=' + desde + 'T00:00:00Z', headers),
  ]);
  const mapa = new Map();
  for (const i of [...abertos, ...mexidos]) {
    if (i.state === 'closed' && !(i.closed_at >= desde)) continue;
    mapa.set(i.number, item(i));
  }
  return {
    gerado_em: new Date().toISOString(),
    itens: [...mapa.values()].sort((a, b) => a.n - b.n),
  };
}
