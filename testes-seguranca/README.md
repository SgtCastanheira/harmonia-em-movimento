# Testes de segurança — Harmonia em Movimento

Suíte Playwright (TypeScript) que verifica a segurança do **site da Harmonia**. Segue uma estrutura de
suíte E2E corporativa: `.feature` em português (Gherkin) como fonte dos cenários, uma spec por feature,
Page Object, fixtures e documentação por serviço.

Convenções adotadas: organização em `features/ specs/ pages/ fixtures/`; "um `.feature` funcional ↔ uma spec
de mesmo nome"; seletores centralizados no Page Object; testes independentes; limitações documentadas com
`test.skip`/`test.fixme`.
O site é público e sem login, então não há autenticação nem criação de dados.

## Como rodar

```bash
# 1. servidor local, na raiz do projeto
ng serve --port 4200

# 2. nesta pasta
npm install
npm test                  # servidor local
npm run test:publicado    # site publicado no GitHub Pages
npm run relatorio         # abre o relatório HTML do último teste
```

Usa o Google Chrome instalado (`channel: 'chrome'`); não baixa navegador.

## O que é verificado

| Spec | O que cobre |
| --- | --- |
| `LinksExternos` | `rel="noopener"`, HTTPS, domínios permitidos, número do WhatsApp, `window.opener` |
| `InjecaoPorUrl` | XSS refletido por consulta, fragmento e caminho; redirecionamento aberto; âncoras malformadas |
| `PrivacidadeDados` | origens externas, conteúdo misto, formulários, iframe, cookies, localStorage |
| `ServiceWorker` | escopo, conteúdo do cache, respostas de erro, uso sem internet |
| `ExposicaoPublica` | arquivos internos, mapas de código, segredos, HTTPS/HSTS, política de referência |

Detalhes e limites em [`docs/automation/services/Harmonia.md`](docs/automation/services/Harmonia.md).
