# language: pt
Funcionalidade: Service worker seguro
  O service worker permite instalar o site como aplicativo e abri-lo com internet instável, sem virar um ponto de ataque.

  Cenário: Escopo restrito ao site
    Então o service worker controla somente o endereço do site

  Cenário: Cache só com conteúdo do próprio site
    Então o cache guarda apenas respostas GET da mesma origem

  Cenário: Respostas de erro não são guardadas
    Quando o site pede um arquivo que não existe e recebe 404
    Então essa resposta não fica no cache

  Cenário: Páginas visitadas abrem sem internet
    Dado que a pessoa já visitou o site
    Quando a internet cai e ela recarrega a página
    Então o site abre normalmente

  Cenário: Rotas ainda não visitadas também abrem sem internet
    Dado que a pessoa visitou só a página inicial
    Quando a internet cai e ela abre a página de planos
    Então o site abre normalmente
