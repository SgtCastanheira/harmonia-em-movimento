# Harmonia (site da clínica)

Serviço alvo desta suíte: o site institucional **Harmonia em Movimento** (Angular, só front-end).

| Item | Valor |
| --- | --- |
| Projeto Playwright | `Harmonia` (desktop) e `Harmonia-celular` (Pixel 7) |
| Alvo padrão | `http://localhost:4200/` (`ng serve` na raiz do projeto) |
| Alvo publicado | `https://sgtcastanheira.github.io/harmonia-em-movimento/` (`npm run test:publicado`) |
| Autenticação | nenhuma: o site é público e não tem login |
| Dados | nada é criado: o site não tem back-end |

## Limites de segurança desta suíte

- **Só roda contra sistemas nossos.** `playwright.config.ts` recusa qualquer `APP_URL` fora de `localhost`, `127.0.0.1` e do endereço publicado do site. Não aponte para sistemas de terceiros nem para o que não for autorizado por escrito.
- Os testes fazem poucos pedidos GET comuns (o que um navegador faria) e injetam cargas de teste apenas no navegador. Não há varredura em massa, força bruta nem carga.
- O endereço publicado fica no GitHub Pages: respeite os termos da plataforma e não aumente o volume de pedidos.

## Particularidades

- O site publicado mora em um subcaminho (`/harmonia-em-movimento/`). Use caminhos **relativos** (`page.goto('planos-pilates')`, nunca `/planos-pilates`).
- Rota inexistente volta para a página inicial (`path: '**'` redireciona para `''`).
- Seletores estáveis usados pelo Page Object: `app-root h1`, `.goal`, `.rp .pr-more`, `.pw-step h3`, `a.fab` (botão flutuante do WhatsApp) e o botão de nome acessível "Avisos e promoções".
- `ExposicaoPublica` só roda no endereço publicado; no servidor local é pulada.
- Lacuna conhecida registrada com `test.fixme`: cabeçalhos HTTP de segurança, que o GitHub Pages não permite configurar.
