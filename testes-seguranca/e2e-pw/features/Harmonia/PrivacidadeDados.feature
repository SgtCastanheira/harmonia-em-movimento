# language: pt
Funcionalidade: Privacidade e dados da pessoa
  O site é só vitrine e porta de entrada para o WhatsApp: não coleta dados, não rastreia e fala apenas com quem precisa.

  Cenário: Só o próprio site e as fontes do Google são contatados
    Quando a pessoa percorre cada página até o fim
    Então os pedidos da página saem apenas para o próprio site e para as fontes do Google

  Cenário: Nada trafega sem HTTPS
    Dado que o site está publicado em HTTPS
    Então nenhum pedido usa HTTP simples (conteúdo misto)

  Cenário: Não há formulário
    Então nenhuma página tem campos para digitar dados pessoais

  Cenário: O único quadro incorporado é o mapa
    Então existe um único iframe, do Google Maps, com título descritivo

  Cenário: Nenhum cookie próprio
    Quando a pessoa usa o site e abre os avisos
    Então o site não grava cookies

  Cenário: O armazenamento local guarda só os avisos lidos
    Quando a pessoa abre o diálogo de avisos
    Então o localStorage contém somente a lista de identificadores de avisos já vistos
    E não há sessionStorage nem bancos IndexedDB
