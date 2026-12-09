export const CLINIC = {
  name: 'Harmonia em Movimento',
  legalName: 'Harmonia em Movimento Saúde Ltda.',
  cnpj: '39.941.706/0001-93',
  crefito: 'RE-1669-MT',
  slogan: 'Saúde que inspira',
  phone: '(65) 99638-6705',
  whatsapp: '5565996386705',
  instagram: 'https://www.instagram.com/hmoviment/',
  instagramUser: '@hmoviment',
  linkBio: 'https://beacons.ai/hmoviment',
  address: {
    line1: 'Rua Jaburu, Quadra 33, nº 11, Sala 01',
    line2: 'CPA IV · Morada da Serra, Cuiabá–MT',
    cep: '78058-150',
    reference: 'Em frente à Assembleia de Deus',
  },
  mapsQuery: 'Harmonia em Movimento, Rua Jaburu, Quadra 33, 11, CPA IV, Cuiabá MT',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Harmonia em Movimento, Rua Jaburu, Quadra 33, 11, CPA IV, Cuiabá MT'),
};

export function whatsappLink(message = 'Olá! Gostaria de agendar um atendimento na Harmonia em Movimento.'): string {
  return `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const NAV: { label: string; fragment?: string; route: string }[] = [
  { label: 'A Clínica', fragment: 'clinica', route: '/' },
  { label: 'Especialidades', fragment: 'especialidades', route: '/' },
  { label: 'Pilates', fragment: 'pilates', route: '/' },
  { label: 'Planos', route: '/planos-pilates' },
  { label: 'Estrutura', fragment: 'estrutura', route: '/' },
  { label: 'Convênios', fragment: 'convenios', route: '/' },
  { label: 'Localização', fragment: 'localizacao', route: '/' },
];

export interface Service {
  id: string; tag: string; name: string; icon: string; image: string; pos: string; summary: string; details: string[]; message: string;
}

export const SERVICES: Service[] = [
  {
    id: 'fisioterapia', pos: '50% 30%', image: 'images/fisio-atendimento.jpg', tag: 'Reabilitação', name: 'Fisioterapia', icon: 'healing',
    summary: 'Cuidado com a mobilidade e a função, para idosos, atletas e quem busca se recuperar.',
    details: ['Fisioterapia ortopédica', 'Fisioterapia respiratória', 'Atendimento a idosos e atletas', 'Consulte a disponibilidade de atendimento domiciliar'],
    message: 'Olá! Gostaria de saber mais sobre a Fisioterapia.',
  },
  {
    id: 'pilates', pos: '50% 35%', image: 'images/pilates-reformer.jpg', tag: 'Movimento', name: 'Pilates', icon: 'self_improvement',
    summary: 'Força, mobilidade, consciência corporal e qualidade do movimento, para vários perfis.',
    details: ['Pilates tradicional (aparelhos)', 'Pilates clínico', 'MAT Pilates / Pilates solo', 'MAT Pilates Kids'],
    message: 'Olá! Gostaria de saber mais sobre o Pilates.',
  },
  {
    id: 'psicologia', pos: '40% 50%', image: 'images/psicologia-sessao.jpg', tag: 'Saúde Emocional', name: 'Psicologia', icon: 'psychology',
    summary: 'Um espaço de escuta e acolhimento para cuidar das emoções, das relações e dos desafios do dia a dia.',
    details: ['Acolhimento e escuta', 'Converse com a equipe sobre horários, público atendido e disponibilidade'],
    message: 'Olá! Gostaria de saber mais sobre o atendimento de Psicologia.',
  },
  {
    id: 'massoterapia', pos: '50% 50%', image: 'images/massagem-costas.jpg', tag: 'Bem-estar', name: 'Massoterapia', icon: 'spa',
    summary: 'Um momento de cuidado corporal, com técnicas de relaxamento e atenção às tensões da rotina.',
    details: ['Massagem relaxante e craniofacial', 'Pedras quentes e bambu', 'Ventosaterapia', 'Liberação miofascial'],
    message: 'Olá! Gostaria de saber mais sobre a Massoterapia.',
  },
];

export interface Goal { label: string; sub: string; icon: string; serviceId: string; hint: string; }
export const GOALS: Goal[] = [
  { label: 'Dor ou Lesão', sub: 'Fisioterapia', icon: 'personal_injury', serviceId: 'fisioterapia', hint: 'A fisioterapia avalia sua condição e orienta o acompanhamento.' },
  { label: 'Recuperação / Pós-Operatório', sub: 'Fisioterapia', icon: 'accessibility_new', serviceId: 'fisioterapia', hint: 'Reabilitação conduzida a partir da avaliação individual.' },
  { label: 'Fortalecer e Ganhar Mobilidade', sub: 'Pilates', icon: 'fitness_center', serviceId: 'pilates', hint: 'O Pilates trabalha força, mobilidade e controle do corpo.' },
  { label: 'Criança', sub: 'MAT Pilates Kids', icon: 'child_care', serviceId: 'pilates', hint: 'O MAT Pilates Kids usa exercícios lúdicos e de baixo impacto.' },
  { label: 'Gestante', sub: 'Pilates', icon: 'pregnant_woman', serviceId: 'pilates', hint: 'O Pilates atende gestantes, com exercícios definidos conforme avaliação.' },
  { label: 'Ansiedade e Emoções', sub: 'Psicologia', icon: 'favorite', serviceId: 'psicologia', hint: 'A psicologia oferece escuta e acolhimento.' },
  { label: 'Relaxar e Aliviar Tensões', sub: 'Massoterapia', icon: 'spa', serviceId: 'massoterapia', hint: 'A massoterapia ajuda no relaxamento e nas tensões da rotina.' },
  { label: 'Ainda Não Sei', sub: 'A equipe orienta você', icon: 'help_outline', serviceId: 'geral', hint: 'Sem problema: conte sua situação e a equipe indica o melhor caminho.' },
];

export type ModId = 'classico' | 'clinico' | 'mat' | 'kids';
export interface Modality { id: ModId; name: string; image: string; pos: string; text: string; ideal: string; how: string[]; }
export const MODALITIES: Record<ModId, Modality> = {
  classico: { id: 'classico', name: 'Pilates Clássico', image: 'images/pilates-instrutor.jpg', pos: '50% 30%', text: 'Exercícios com aparelhos e acessórios para trabalhar força, mobilidade e postura.', ideal: 'Quem quer condicionamento, postura e consciência corporal', how: ['Aulas nos aparelhos do estúdio', 'Progressão no seu ritmo', 'Acompanhamento do instrutor'] },
  clinico: { id: 'clinico', name: 'Pilates Clínico', image: 'images/fisioterapia.jpg', pos: '70% 50%', text: 'Integra o olhar da fisioterapia ao Pilates, com exercícios orientados pela avaliação.', ideal: 'Quem tem dor, lesão, limitação ou está em recuperação', how: ['Avaliação individual', 'Exercícios adaptados às suas necessidades', 'Conduzido com olhar fisioterapêutico'] },
  mat: { id: 'mat', name: 'Mat Pilates', image: 'images/ig-aula.jpg', pos: '50% 45%', text: 'Prática no solo, com o peso do corpo e acessórios, para equilíbrio, estabilidade e controle.', ideal: 'Quem busca praticar com regularidade e constância', how: ['Aulas no solo, com acessórios', 'Foco em controle e estabilidade', 'Opção de 1×, 2× ou 3× por semana'] },
  kids: { id: 'kids', name: 'Mat Pilates Kids', image: 'images/kids.jpg', pos: '50% 20%', text: 'Exercícios lúdicos e de baixo impacto, adaptados à idade e ao ritmo de cada criança.', ideal: 'Crianças, para coordenação, equilíbrio e postura', how: ['Atividades lúdicas', 'Baixo impacto', 'Orientação profissional e adaptação individual'] },
};

export interface Profile { id: string; label: string; sub: string; icon: string; plans: { mod: ModId; freqs: number[] }[]; }
export const PROFILES: Profile[] = [
  { id: 'individual', label: 'Individual', sub: '1 pessoa', icon: 'person', plans: [{ mod: 'classico', freqs: [1, 2] }, { mod: 'clinico', freqs: [1, 2] }, { mod: 'mat', freqs: [1, 2, 3] }] },
  { id: 'kids', label: 'Kids', sub: 'Crianças', icon: 'child_care', plans: [{ mod: 'kids', freqs: [1, 2, 3] }] },
  { id: 'casal', label: 'Casal', sub: '2 pessoas', icon: 'group', plans: [{ mod: 'classico', freqs: [1, 2] }, { mod: 'mat', freqs: [1, 2] }] },
  { id: 'familia3', label: 'Família', sub: '3 pessoas', icon: 'diversity_3', plans: [{ mod: 'classico', freqs: [1, 2] }, { mod: 'mat', freqs: [1, 2] }] },
  { id: 'familia4', label: 'Família', sub: '4 pessoas', icon: 'groups', plans: [{ mod: 'classico', freqs: [1, 2] }, { mod: 'mat', freqs: [1, 2] }] },
];

export function planMessage(profile: Profile, mod: ModId, freq: number): string {
  const who = profile.id.startsWith('familia') ? `Família (${profile.sub})` : profile.label;
  return `Olá! Quero montar meu plano de Pilates: ${MODALITIES[mod].name}, perfil ${who}, ${freq}× por semana. Gostaria de saber valores e horários disponíveis.`;
}

export const PILATES_MODES = [
  { name: 'Pilates tradicional', text: 'Exercícios com aparelhos e acessórios, com foco no fortalecimento, na mobilidade e na consciência corporal.' },
  { name: 'Pilates clínico', text: 'Integra o olhar da fisioterapia aos princípios do Pilates, com exercícios orientados pela avaliação.' },
  { name: 'MAT Pilates · Pilates solo', text: 'Prática no solo, com o peso do corpo e acessórios, para trabalhar controle, estabilidade e movimento.' },
  { name: 'MAT Pilates Kids', text: 'Exercícios lúdicos e de baixo impacto, adaptados à idade e ao ritmo de cada criança.' },
];

export const AUDIENCES = ['Crianças', 'Atletas', 'Gestantes', 'Adultos', 'Idosos'];

export const GALLERY = [
  { caption: 'Fachada e entrada', src: 'images/ig-fachada.jpg' },
  { caption: 'Atendimento nos aparelhos', src: 'images/ig-cadillac.jpg' },
  { caption: 'Recepção', src: 'images/recepcao.jpg' },
  { caption: 'Consultório multidisciplinar', src: 'images/consultorio.jpg' },
  { caption: 'Estúdio de Pilates', src: 'images/estudio.jpg' },
  { caption: 'Pilates completo', src: 'images/pilates-completo.jpg' },
  { caption: 'Cantinho do café', src: 'images/cafe.jpg' },
  { caption: 'Fisioterapia e terapias manuais', src: 'images/fisioterapia.jpg' },
  { caption: 'Massoterapia', src: 'images/massoterapia.jpg' },
];

export const STEPS = [
  { icon: 'chat', title: 'Conte o que Você Precisa', text: 'Entre em contato pelo WhatsApp e diga qual serviço procura ou qual é a sua principal necessidade.' },
  { icon: 'event_available', title: 'Encontre Seu Horário', text: 'Nossa equipe informa a disponibilidade, os valores e as orientações para o seu atendimento.' },
  { icon: 'person_search', title: 'Receba um Olhar Individual', text: 'O profissional avalia suas necessidades e orienta os próximos passos do acompanhamento.' },
];

export const PARTNERS = [
  { title: 'Parcerias vigentes', icon: 'handshake', items: [
    { name: 'Grupo Saga', logo: '', text: 'Para colaboradores e dependentes.' },
    { name: 'SINDESPPEN', logo: '', text: 'Para agentes penais e dependentes.' },
  ]},
  { title: 'Convênio', icon: 'badge', items: [{ name: 'SBE', logo: '', text: 'Atendimento mediante apresentação da guia.' }] },
  { title: 'Plataformas de bem-estar', icon: 'loyalty', items: [
    { name: 'TotalPass', logo: '', text: 'Para quem tem plano ativo na plataforma. Consulte a disponibilidade.' },
    { name: 'Wellhub', logo: '', text: 'Para quem tem plano ativo na plataforma. Consulte a disponibilidade.' },
  ] },
];

export const FAQ = [
  { q: 'Como Faço para Agendar?', a: 'Pelo WhatsApp (65) 99638-6705. Nossa equipe informa horários, valores e orientações.' },
  { q: 'Preciso Saber Qual Especialidade Procurar?', a: 'Não. Conte sua necessidade e a equipe indica o atendimento mais adequado. Você também pode usar o guia "Qual atendimento combina com você?".' },
  { q: 'O Pilates É Apenas para Idosos?', a: 'Não. Atendemos crianças, atletas, gestantes, adultos e idosos, com a modalidade definida conforme a avaliação.' },
  { q: 'Quais Convênios e Parcerias São Aceitos?', a: 'Grupo Saga, SINDESPPEN, SBE (mediante guia), TotalPass e Wellhub. Os critérios variam conforme a parceria e a modalidade.' },
  { q: 'Posso Repor uma Aula de Pilates?', a: 'Sim. Avise com pelo menos 2 horas de antecedência. A reposição ocorre dentro do período vigente, conforme a disponibilidade da clínica.' },
  { q: 'E Se Eu Precisar Me Afastar por Motivo de Saúde?', a: 'Converse com a equipe para que ela avalie seu caso e oriente sobre o plano.' },
];

export const IG_HIGHLIGHTS = [
  { label: 'Pilates', icon: 'self_improvement' }, { label: 'Fisioterapia', icon: 'healing' }, { label: 'Massoterapia', icon: 'spa' },
  { label: 'A Clínica', icon: 'apartment' }, { label: 'Psicologia', icon: 'psychology' }, { label: 'Parcerias', icon: 'handshake' },
  { label: 'Equipe', icon: 'groups' }, { label: 'Nutrição', icon: 'eco' }, { label: 'Agende', icon: 'event_available' }, { label: 'Entre Elas', icon: 'favorite' },
];

/** Horários de funcionamento (dias 0 = domingo ... 6 = sábado). */
export const HOURS: { day: number; label: string; slots: [number, number][] }[] = [
  { day: 1, label: 'Segunda-feira', slots: [[8, 12], [14, 21]] },
  { day: 2, label: 'Terça-feira', slots: [[8, 12], [14, 21]] },
  { day: 3, label: 'Quarta-feira', slots: [[8, 12], [14, 21]] },
  { day: 4, label: 'Quinta-feira', slots: [[8, 12], [14, 21]] },
  { day: 5, label: 'Sexta-feira', slots: [[8, 12], [14, 21]] },
  { day: 6, label: 'Sábado', slots: [[8, 12]] },
  { day: 0, label: 'Domingo', slots: [] },
];

// Conteúdo de exemplo: substituir por dados reais da clínica antes de publicar.
export const TESTIMONIALS = [
  { name: 'Nome do paciente', role: 'Pilates', text: 'Espaço reservado para um depoimento real de paciente.' },
  { name: 'Nome do paciente', role: 'Fisioterapia', text: 'Espaço reservado para um depoimento real de paciente.' },
  { name: 'Nome do paciente', role: 'Massoterapia', text: 'Espaço reservado para um depoimento real de paciente.' },
];

/** Logos exibidos no carrossel. Para trocar/adicionar, coloque o arquivo em public/logos e preencha `logo`. */
export const PARTNER_LOGOS: { name: string; logo: string }[] = [
  { name: 'Grupo Saga', logo: 'logos/saga.png' },
  { name: 'SINDSPPEN', logo: 'logos/sindsppen.png' },
  { name: 'SBE · Sociedade Beneficente Evangélica', logo: 'logos/sbe.png' },
  { name: 'TotalPass', logo: 'logos/totalpass.svg' },
  { name: 'Wellhub', logo: 'logos/wellhub.png' },
];

/** Fotos e artes usadas na maquete do Instagram. */
export const IG_TILES = ['images/hero.jpg', 'images/ig-cadillac.jpg', 'images/massoterapia.jpg', 'images/estudio.jpg', 'images/consultorio.jpg', 'images/fisioterapia.jpg',
  'images/pilates-completo.jpg', 'images/massoterapia.jpg', 'images/recepcao.jpg', 'images/fisioterapia.jpg', 'images/consultorio.jpg', 'images/ig-bolas.jpg'];

/**
 * Avisos e promoções do sininho do cabeçalho.
 * Para publicar algo novo: acrescente um item abaixo (o mais recente primeiro).
 * - type: 'aviso' ou 'promocao'
 * - image: opcional, em public/images/avisos/ (formato retrato 4:5 funciona melhor)
 * - until: último dia em que o aviso aparece (AAAA-MM-DD); depois disso ele some sozinho
 * - cta: opcional, botão que abre o WhatsApp com a mensagem indicada
 */
export interface Notice {
  id: string; type: 'aviso' | 'promocao'; title: string; text: string; image?: string; alt?: string;
  until: string; cta?: { label: string; message: string };
}
export const NOTICES: Notice[] = [
  {
    id: 'recesso-2026', type: 'aviso', title: 'Comunicado de Recesso',
    text: 'Do dia 23/12 (quarta-feira) até o dia 10/01 (domingo) estaremos em recesso. Retorno: 11/01 (segunda-feira).',
    image: 'images/avisos/recesso.jpg', alt: 'Comunicado de recesso: de 23/12 a 10/01. Retorno em 11/01, segunda-feira.',
    until: '2027-01-10',
    cta: { label: 'Falar com a Equipe', message: 'Olá! Vi o comunicado de recesso e gostaria de agendar meu atendimento para o retorno.' },
  },
];

/** Planos prontos da página de Planos (combinações mais simples para quem não quer montar). */
export const READY_PLANS: { title: string; mod: ModId; prof: string; freq: number; note: string; image?: string; pos?: string }[] = [
  { title: 'Para Começar', mod: 'classico', prof: 'individual', freq: 1, note: 'Uma aula por semana nos aparelhos, para conhecer o Pilates.' },
  { title: 'Constância', mod: 'mat', prof: 'individual', freq: 2, note: 'Duas aulas por semana no solo, para criar o hábito.' },
  { title: 'Com Olhar Clínico', mod: 'clinico', prof: 'individual', freq: 2, note: 'Exercícios orientados pela avaliação da fisioterapia.' },
  { title: 'Para os Pequenos', mod: 'kids', prof: 'kids', freq: 2, note: 'Atividades lúdicas, no ritmo de cada criança.' },
  { title: 'Em Dupla', mod: 'classico', prof: 'casal', freq: 2, note: 'Pilates em casal, com horários combinados.', image: 'images/casal.jpg', pos: '50% 12%' },
  { title: 'Em Família', mod: 'mat', prof: 'familia4', freq: 2, note: 'Toda a família no mesmo plano.', image: 'images/familia.jpg', pos: '50% 28%' },
];
