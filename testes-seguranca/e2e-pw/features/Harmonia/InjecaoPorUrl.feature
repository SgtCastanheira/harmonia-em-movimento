# language: pt
Funcionalidade: Resistência a injeção pelo endereço
  Texto malicioso colocado na URL (consulta, fragmento ou caminho) nunca pode executar nem aparecer como HTML.

  Esquema do Cenário: Cargas de injeção na consulta e no fragmento
    Quando alguém abre o site com a carga "<carga>" em ?q=, utm_source= e #fragmento
    Então nenhum diálogo abre, nenhum script roda e nenhum erro de JavaScript acontece
    E a carga não aparece como HTML na página

  Esquema do Cenário: Cargas de injeção no caminho
    Quando alguém abre um caminho inexistente que contém a carga "<carga>"
    Então o site volta para a página inicial sem refletir o texto

  Cenário: Parâmetros de redirecionamento são ignorados
    Quando alguém abre o site com ?next=, ?redirect=, ?returnUrl= e ?url= apontando para outro endereço
    Então a pessoa continua no site e nenhum pedido sai para o endereço informado

  Esquema do Cenário: Âncoras com caracteres de seletor
    Quando alguém abre o site com o fragmento "<ancora>"
    Então a página carrega normalmente, sem erro de JavaScript
