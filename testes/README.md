# Testes — Harmonia em Movimento

Testes automatizados do **site da Harmonia** (Playwright + TypeScript). Cobrem segurança, acessibilidade,
funcionamento, layout em várias telas, busca (SEO), instalação como aplicativo e desempenho.
O site é público e sem login: não há autenticação nem criação de dados.

## Como rodar

```bash
# 1. servidor local, na raiz do projeto
ng serve --port 4200

# 2. nesta pasta
npm install
npm test                       # tudo, no servidor local (Chrome no computador e no celular)
npm run test:publicado         # tudo, no site publicado no GitHub Pages
npx playwright test seguranca  # só uma pasta
npx playwright test --project=desktop-firefox funcional   # um navegador específico
npm run relatorio              # abre o relatório HTML da última rodada
npm run typecheck              # confere os tipos dos testes
```

Desempenho (Lighthouse) é um script à parte, porque o servidor de desenvolvimento não serve para medir
velocidade (entrega o código sem minificar). Meça o site publicado ou o build de produção:

```bash
npm run desempenho                                                    # site publicado, 3 rodadas por página e perfil
APP_URL=http://127.0.0.1:4173/harmonia-em-movimento/ npm run desempenho   # build de produção servido na sua máquina
```

Os relatórios completos ficam em `relatorios/lighthouse/`; as capturas de tela do teste de layout, em
`relatorios/capturas/`.

## Testar o build de produção antes de publicar

O `ng serve` difere do site publicado: o código vai sem minificar e qualquer endereço devolve o mesmo `index.html`.
Para conferir o que vai ao ar sem tocar na hospedagem, sirva a pasta que será publicada (a que tem `index.html`,
`404.html` e `planos-pilates/index.html`) com um servidor que se comporta como o GitHub Pages: subcaminho
`/harmonia-em-movimento/`, `404.html` com status 404, redirecionamento de `/pasta` para `/pasta/` e nenhum
cabeçalho de segurança.

```bash
npm run servir -- <pasta-publicável>                                      # porta 4173
APP_URL=http://127.0.0.1:4173/harmonia-em-movimento/ npm test             # a suíte inteira nesse build
```

## O que cada pasta verifica

| Pasta | O que cobre |
| --- | --- |
| `seguranca/` | links externos (`rel="noopener"`, HTTPS, domínios e número do WhatsApp), injeção por endereço (XSS refletido, redirecionamento aberto, âncoras malformadas), privacidade (origens externas, cookies, armazenamento, formulários), service worker (cache, erros, sem internet), exposição pública (arquivos internos, segredos, HTTPS/HSTS) |
| `acessibilidade/` | varredura automática com axe-core (WCAG 2.0/2.1/2.2 A e AA) em cada tela e estado; uso só com teclado (foco visível, ordem, diálogos, menu, cartões); zoom de 400 % e espaçamento de texto |
| `funcional/` | menu e âncoras, histórico do navegador, guia de objetivos, cartões de especialidade, planos prontos e as 22 combinações do assistente, avisos, galeria, dúvidas, instalação do app (os dois caminhos), rolagem até as seções (inclusive link aberto com a página ainda curta), saúde da página (console limpo, nenhum arquivo do site faltando) |
| `responsivo/` | 12 larguras de janela (320 a 1920 px) nas duas páginas: sem rolagem lateral, nada fora da tela, imagens inteiras, texto legível, área mínima de toque; aparelho de celular em pé e deitado |
| `seo/` | título, descrição, títulos h1–h6, dados de compartilhamento (Open Graph e Twitter), JSON-LD, sitemap, robots, página sem JavaScript |
| `pwa/` | manifesto, ícones, service worker e uso sem internet |
| `desempenho/` | `lighthouse.mjs`: notas e métricas em celular e computador |
| `apoio/` | `site.ts` (abre páginas, coleta links, rola, mede), `alvos.ts` (dados fixos dos testes) e `servidor-pages.mjs` (serve um build como o GitHub Pages serve) |

## Navegadores

| Projeto | Navegador | Pastas |
| --- | --- | --- |
| `desktop-chrome` | Chromium, 1440×900 | todas |
| `celular-chrome` | Chromium emulando um Pixel 7 | todas |
| `desktop-firefox` | Firefox | `funcional/` e `responsivo/` |
| `iphone-safari` | WebKit emulando um iPhone 14 | `funcional/` e `responsivo/` |

Axe, teclado, service worker e instalação dependem de recursos do Chrome, por isso só rodam nele.

## Limites e regras

- **Só o próprio site.** `playwright.config.ts` recusa qualquer endereço fora de `localhost`, `127.0.0.1` e do
  site publicado. Há sondagem de caminhos sensíveis e injeção de cargas de teste, que nunca devem apontar para terceiros.
- **Sem teste de carga ou de estresse.** O site publicado fica na hospedagem gratuita do GitHub Pages; o
  Lighthouse faz poucas visitas, e nada aqui gera tráfego em volume.
- **Os destinos externos não são acessados.** Links para WhatsApp, Instagram e Google são conferidos pelo
  endereço; quando um teste abre a janela, a requisição é interceptada.
- **Cabeçalhos de segurança de resposta** (CSP, `nosniff`, `frame-ancestors`, `Permissions-Policy`) não podem ser
  definidos no GitHub Pages. Estão como `test.fixme` em `seguranca/exposicao-publica.spec.ts`: passam a valer
  quando o site for servido por uma hospedagem que permita configurá-los.
- **Datas fixas.** Testes que dependem de validade dos avisos fixam o relógio, então dão o mesmo resultado em qualquer dia.
- **Recomendações não reprovam.** O que passa do mínimo exigido mas fica abaixo do ideal (por exemplo, áreas de
  toque entre 24 e 44 px) aparece como anotação no relatório, não como falha.
