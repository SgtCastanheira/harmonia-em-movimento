# language: pt
Funcionalidade: Links externos seguros
  Todo botão que leva a pessoa para fora do site (WhatsApp, Instagram, mapa) precisa ser previsível
  e não pode dar à página de destino nenhum controle sobre o site.

  Cenário: Os links da página inicial são seguros
    Dado que a pessoa abre a página inicial e explora o guia de objetivos e os avisos
    Então todo link externo usa HTTPS, está na lista de domínios permitidos, abre em nova aba e tem rel="noopener"
    E nenhum link usa javascript:, data: ou outro esquema perigoso

  Cenário: Os links da página de planos são seguros
    Dado que a pessoa escolhe cada um dos planos prontos
    Então todo link externo do resumo do plano cumpre as mesmas regras

  Cenário: Os botões do WhatsApp só abrem a conversa com a clínica
    Dado que existem botões do WhatsApp em várias partes do site
    Então todos apontam para o número da clínica
    E levam uma mensagem pré-preenchida curta, sem endereço de site dentro

  Cenário: A aba aberta por um link externo não controla o site
    Quando a pessoa toca no botão flutuante do WhatsApp
    Então a nova aba abre sem acesso à janela de origem (window.opener vazio)
