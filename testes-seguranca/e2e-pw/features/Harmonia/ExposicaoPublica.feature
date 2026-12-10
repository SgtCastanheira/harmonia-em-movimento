# language: pt
Funcionalidade: O que o site publicado revela
  Só o necessário para a visita pode estar no endereço público.

  Cenário: Arquivos internos do projeto não estão publicados
    Então .git, .env, package.json, angular.json e o código-fonte devolvem erro 404

  Cenário: Mapas de código-fonte não estão publicados
    Então nenhum arquivo .map do site é acessível

  Cenário: Sem segredos nos arquivos publicados
    Então HTML, scripts, estilos, manifesto e service worker não contêm chaves, tokens, senhas em URL nem caminhos do computador de quem desenvolveu

  Cenário: HTTPS obrigatório
    Então o endereço HTTP redireciona para HTTPS
    E a hospedagem envia HSTS com validade de pelo menos 180 dias

  Cenário: Política de referência declarada
    Então o HTML declara quanto da URL é enviado a sites externos

  Cenário: Cabeçalhos de segurança do servidor (lacuna conhecida)
    Então o servidor deveria enviar CSP, nosniff, frame-ancestors e Permissions-Policy
    # A hospedagem atual (GitHub Pages) não permite configurar cabeçalhos: registrado como test.fixme.
