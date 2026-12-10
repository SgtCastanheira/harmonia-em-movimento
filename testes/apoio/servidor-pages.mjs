// Servidor de arquivos que imita o GitHub Pages, para testar a versão de produção na própria máquina antes de publicar.
//
//   node apoio/servidor-pages.mjs <pasta> [--porta 4173] [--prefixo /harmonia-em-movimento/]
//
// Regras copiadas do GitHub Pages:
//   - arquivo que existe → é servido; pasta → serve a pasta/index.html (e "/pasta" redireciona para "/pasta/");
//   - qualquer outro endereço → 404.html, com status 404;
//   - o site fica num subcaminho, como no endereço publicado;
//   - nenhum cabeçalho de segurança é enviado (o GitHub Pages também não envia), por isso os testes
//     marcados como "fixme" no pacote de segurança continuam marcados.
//
// Escuta só em 127.0.0.1: não fica acessível para outras máquinas da rede.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const args = process.argv.slice(2);
const opcao = (nome, padrao) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : padrao;
};
const raiz = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.');
const porta = Number(opcao('porta', '4173'));
const prefixo = `/${opcao('prefixo', '/harmonia-em-movimento/').replace(/^\/+|\/+$/g, '')}/`;

if (!fs.existsSync(path.join(raiz, 'index.html'))) {
  console.error(`"${raiz}" não tem index.html. Passe a pasta do build (a que o GitHub Pages publicaria).`);
  process.exit(1);
}

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

/** Descobre o que responder para o endereço pedido. */
function resolver(url) {
  const { pathname } = new URL(url, 'http://local');
  if (pathname === prefixo.slice(0, -1)) return { redireciona: prefixo };
  if (!pathname.startsWith(prefixo)) return null;
  let relativo;
  try {
    relativo = decodeURIComponent(pathname.slice(prefixo.length));
  } catch {
    return null;
  }
  const alvo = path.resolve(raiz, relativo);
  if (alvo !== raiz && !alvo.startsWith(raiz + path.sep)) return null; // nunca sai da pasta publicada
  const info = fs.statSync(alvo, { throwIfNoEntry: false });
  if (info?.isDirectory()) {
    if (!pathname.endsWith('/')) return { redireciona: `${pathname}/` };
    const indice = path.join(alvo, 'index.html');
    return fs.existsSync(indice) ? { arquivo: indice } : null;
  }
  return info?.isFile() ? { arquivo: alvo } : null;
}

function enviar(res, status, arquivo, extra = {}) {
  const tipo = TIPOS[path.extname(arquivo).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(status, { 'Content-Type': tipo, 'Cache-Control': 'max-age=600', ...extra });
  fs.createReadStream(arquivo).pipe(res);
}

http
  .createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    const r = resolver(req.url ?? '/');
    if (r?.redireciona) {
      res.writeHead(301, { Location: r.redireciona });
      return res.end();
    }
    if (r?.arquivo) return enviar(res, 200, r.arquivo);
    const pagina404 = path.join(raiz, '404.html');
    if (fs.existsSync(pagina404)) return enviar(res, 404, pagina404);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 — não encontrado');
  })
  .listen(porta, '127.0.0.1', () => {
    console.log(`Servindo ${raiz} em http://127.0.0.1:${porta}${prefixo}`);
  });
