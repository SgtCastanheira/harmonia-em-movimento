// Auditoria com o Lighthouse: desempenho, acessibilidade, boas práticas e SEO, em celular e computador.
//
//   npm run desempenho                                   → site publicado
//   APP_URL=http://localhost:4173/ npm run desempenho    → build de produção servido na sua máquina
//   RODADAS=1 npm run desempenho                         → uma rodada só (o padrão são 3; vale a mediana)
//
// Importante: o servidor de desenvolvimento (ng serve) não serve para medir desempenho, porque entrega
// o código sem minificar. Para medir o que vai ao ar, use o site publicado ou um build de produção.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { chromium } from 'playwright';

const ALVOS_PERMITIDOS = ['localhost', '127.0.0.1', 'sgtcastanheira.github.io'];
const base = (process.env.APP_URL || 'https://sgtcastanheira.github.io/harmonia-em-movimento/').replace(/\/?$/, '/');
if (!ALVOS_PERMITIDOS.includes(new URL(base).hostname)) {
  console.error(`APP_URL "${base}" não é um alvo autorizado. Permitidos: ${ALVOS_PERMITIDOS.join(', ')}.`);
  process.exit(1);
}

const RODADAS = Math.max(1, Number(process.env.RODADAS || 3));
const PAGINAS = [
  { nome: 'inicio', caminho: '' },
  { nome: 'planos', caminho: 'planos-pilates/' },
];
const PERFIS = [
  { nome: 'celular', config: undefined },
  { nome: 'computador', config: desktopConfig },
];
const CATEGORIAS = ['performance', 'accessibility', 'best-practices', 'seo'];
const NOMES = { performance: 'Desempenho', accessibility: 'Acessibilidade', 'best-practices': 'Boas práticas', seo: 'SEO' };

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.join(aqui, '..', 'relatorios', 'lighthouse');
fs.mkdirSync(saida, { recursive: true });

const chromePath = process.env.CHROME_PATH || chromium.executablePath();
const mediana = lista => [...lista].sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score)[Math.floor(lista.length / 2)];
const nota = lhr => Object.fromEntries(CATEGORIAS.map(c => [c, Math.round((lhr.categories[c].score ?? 0) * 100)]));
const ms = v => (v == null ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v)} ms`);

async function rodar(url, config) {
  const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  try {
    return await lighthouse(url, { port: chrome.port, output: ['html', 'json'], logLevel: 'error', onlyCategories: CATEGORIAS }, config);
  } finally {
    await chrome.kill();
  }
}

const resumo = [];
for (const pagina of PAGINAS) {
  for (const perfil of PERFIS) {
    const url = base + pagina.caminho;
    const rodadas = [];
    for (let i = 0; i < RODADAS; i++) {
      const r = await rodar(url, perfil.config);
      if (r?.lhr?.runtimeError) throw new Error(`${url}: ${r.lhr.runtimeError.message}`);
      rodadas.push(r);
    }
    const escolhida = mediana(rodadas);
    const { lhr, report } = escolhida;
    const arquivo = path.join(saida, `${pagina.nome}-${perfil.nome}`);
    fs.writeFileSync(`${arquivo}.html`, report[0]);
    fs.writeFileSync(`${arquivo}.json`, report[1]);

    const a = lhr.audits;
    const notas = nota(lhr);
    const falhas = Object.values(a)
      .filter(x => x.score !== null && x.score < 0.9 && !['manual', 'notApplicable', 'informative'].includes(x.scoreDisplayMode))
      .map(x => ({
        id: x.id,
        titulo: x.title,
        nota: x.score,
        economiaMs: x.details?.overallSavingsMs ?? 0,
        economiaKiB: Math.round((x.details?.overallSavingsBytes ?? 0) / 1024),
        valor: x.displayValue ?? '',
      }));
    resumo.push({ pagina: pagina.nome, perfil: perfil.nome, notas, falhas, rodadas: rodadas.map(r => Math.round(r.lhr.categories.performance.score * 100)) });

    console.log(`\n=== ${pagina.nome} · ${perfil.nome} · ${url}`);
    console.log(`    notas: ${CATEGORIAS.map(c => `${NOMES[c]} ${notas[c]}`).join(' · ')}   (desempenho nas ${RODADAS} rodada(s): ${resumo.at(-1).rodadas.join(', ')})`);
    console.log(
      `    FCP ${ms(a['first-contentful-paint'].numericValue)} · LCP ${ms(a['largest-contentful-paint'].numericValue)} · TBT ${ms(a['total-blocking-time'].numericValue)} · CLS ${(a['cumulative-layout-shift'].numericValue ?? 0).toFixed(3)} · SI ${ms(a['speed-index'].numericValue)}`,
    );
    console.log(`    peso total: ${Math.round((a['total-byte-weight'].numericValue ?? 0) / 1024)} KiB · requisições: ${a['network-requests']?.details?.items?.length ?? '—'}`);
    const ordenadas = falhas.sort((x, y) => y.economiaMs - x.economiaMs || x.nota - y.nota);
    if (ordenadas.length) console.log('    o que o Lighthouse aponta:');
    for (const f of ordenadas.slice(0, 14)) {
      const ganho = f.economiaMs || f.economiaKiB ? ` [economia ${f.economiaMs ? ms(f.economiaMs) : ''}${f.economiaMs && f.economiaKiB ? ' / ' : ''}${f.economiaKiB ? `${f.economiaKiB} KiB` : ''}]` : '';
      console.log(`      - ${f.titulo}${f.valor ? ` (${f.valor})` : ''}${ganho}`);
    }
  }
}

fs.writeFileSync(path.join(saida, 'resumo.json'), JSON.stringify({ base, rodadas: RODADAS, resumo }, null, 2));
console.log(`\nRelatórios completos (HTML e JSON) em: ${saida}`);
