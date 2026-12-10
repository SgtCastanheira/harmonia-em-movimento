/**
 * O que é "esperado" no site. Qualquer coisa fora destas listas é tratada como achado de segurança.
 * Mudou de propósito (novo parceiro, novo número)? Atualize aqui junto com a mudança.
 */

/** Único número de WhatsApp que os botões podem abrir. */
export const TELEFONE_DA_CLINICA = '5565996386705';

/** Domínios para onde um link clicável pode levar a pessoa. */
export const DOMINIOS_DE_LINK = ['wa.me', 'www.instagram.com', 'www.google.com'];

/** Origens externas que a página carrega sozinha (sem clique). Fontes do Google. */
export const ORIGENS_EXTERNAS_DE_RECURSO = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

/** O único quadro incorporado previsto: o mapa. */
export const PREFIXO_DO_MAPA = 'https://www.google.com/maps';

/** Chave que o site usa no localStorage (avisos já lidos). */
export const CHAVE_DE_AVISOS = 'hm-notices-seen';

/** Arquivos do projeto que nunca podem aparecer no endereço público, e um trecho que denuncia o conteúdo verdadeiro. */
export const ARQUIVOS_INTERNOS: { caminho: string; revela: RegExp }[] = [
  { caminho: '.git/config', revela: /\[core\]|\[remote /i },
  { caminho: '.git/HEAD', revela: /^ref:/m },
  { caminho: '.env', revela: /^[A-Z][A-Z0-9_]*=.+$/m },
  { caminho: 'package.json', revela: /"(dependencies|devDependencies|scripts)"/ },
  { caminho: 'package-lock.json', revela: /"lockfileVersion"/ },
  { caminho: 'angular.json', revela: /"projects"/ },
  { caminho: 'tsconfig.json', revela: /"compilerOptions"/ },
  { caminho: 'src/main.ts', revela: /bootstrapApplication/ },
  { caminho: 'src/app/data/clinic.ts', revela: /export const CLINIC/ },
  { caminho: 'node_modules/.package-lock.json', revela: /"packages"/ },
  { caminho: 'vercel.json', revela: /"(rewrites|routes|headers)"/ },
  { caminho: 'testes-seguranca/package.json', revela: /harmonia-testes-seguranca/ },
];

/** Formatos de segredo que jamais deveriam estar em arquivo publicado. */
export const PADROES_DE_SEGREDO: Record<string, RegExp> = {
  'chave de API do Google': /AIza[0-9A-Za-z_-]{35}/,
  'token do GitHub': /gh[pousr]_[A-Za-z0-9]{36,}/,
  'chave privada': /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  'chave de acesso da AWS': /AKIA[0-9A-Z]{16}/,
  'token do Slack': /xox[baprs]-[A-Za-z0-9-]{10,}/,
  'chave de API no formato sk-': /\bsk-[A-Za-z0-9]{32,}\b/,
  'token JWT': /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  'URL com usuário e senha': /https?:\/\/[^\s/:@]+:[^\s/@]+@/,
  'caminho de pasta do computador de quem desenvolveu': /\/home\/[a-z0-9_-]+\/|[A-Z]:\\Users\\/i,
};

/** Cargas clássicas de injeção. Se uma delas executar ou aparecer como HTML, é falha. */
export const CARGAS_DE_INJECAO = [
  '"><img src=x onerror=window.__pwned=1>',
  '<script>window.__pwned=1</script>',
  "'-window.__pwned=1-'",
  'javascript:window.__pwned=1',
  '{{constructor.constructor("window.__pwned=1")()}}',
  '"><svg onload=window.__pwned=1>',
  '"><iframe srcdoc="<script>parent.__pwned=1</script>">',
];

/** Trechos que, se aparecerem no HTML da página, indicam que a carga foi refletida sem escape. */
export const SINAIS_DE_REFLEXO = ['onerror=window.__pwned', 'onload=window.__pwned', '<script>window.__pwned', 'srcdoc="<script>'];
