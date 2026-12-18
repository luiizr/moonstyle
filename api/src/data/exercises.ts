// Biblioteca de exercícios do MoonStyle (conteúdo próprio, em português).
// As fotos ficam em api/public/exercises/<slug>-1.webp (início) e <slug>-2.webp (fim do movimento).

export const MUSCLES = [
  { slug: 'peito', name: 'Peito' },
  { slug: 'costas', name: 'Costas' },
  { slug: 'ombros', name: 'Ombros' },
  { slug: 'trapezio', name: 'Trapézio' },
  { slug: 'biceps', name: 'Bíceps' },
  { slug: 'triceps', name: 'Tríceps' },
  { slug: 'antebraco', name: 'Antebraço' },
  { slug: 'abdomen', name: 'Abdômen' },
  { slug: 'obliquos', name: 'Oblíquos' },
  { slug: 'lombar', name: 'Lombar' },
  { slug: 'quadriceps', name: 'Quadríceps' },
  { slug: 'posterior', name: 'Posterior de coxa' },
  { slug: 'gluteos', name: 'Glúteos' },
  { slug: 'adutores', name: 'Adutores' },
  { slug: 'panturrilha', name: 'Panturrilha' },
] as const;

export type MuscleSlug = (typeof MUSCLES)[number]['slug'];

export const EQUIPMENT = {
  barra: 'Barra',
  halteres: 'Halteres',
  polia: 'Polia',
  maquina: 'Máquina',
  smith: 'Smith',
  'peso-corporal': 'Peso do corpo',
  kettlebell: 'Kettlebell',
  elastico: 'Elástico',
} as const;

export type Equipment = keyof typeof EQUIPMENT;

export type Exercise = {
  slug: string;
  name: string;
  // Nome em inglês: usado para gerar as fotos e para reconhecer fichas importadas.
  en: string;
  primary: MuscleSlug;
  secondary: MuscleSlug[];
  equipment: Equipment;
  steps: string[];
  focus: string;
  // Outros nomes comuns nas fichas de academia.
  aliases?: string[];
};

const e = (
  slug: string,
  name: string,
  en: string,
  primary: MuscleSlug,
  secondary: MuscleSlug[],
  equipment: Equipment,
  steps: string[],
  focus: string,
  aliases: string[] = [],
): Exercise => ({ slug, name, en, primary, secondary, equipment, steps, focus, aliases });

export const EXERCISES: Exercise[] = [
  // Peito
  e('supino-reto-barra', 'Supino reto com barra', 'flat barbell bench press', 'peito', ['triceps', 'ombros'], 'barra', [
    'Deite no banco com os olhos abaixo da barra e os pés firmes no chão.',
    'Segure a barra um pouco mais aberto que os ombros e desça até tocar o meio do peito.',
    'Empurre para cima sem tirar os ombros e o quadril do banco.',
  ], 'Peitoral maior inteiro, com ajuda do tríceps e da parte da frente do ombro.', ['supino reto', 'supino']),
  e('supino-inclinado-barra', 'Supino inclinado com barra', 'incline barbell bench press', 'peito', ['ombros', 'triceps'], 'barra', [
    'Ajuste o banco entre 30° e 45° e deite com a barra alinhada aos olhos.',
    'Desça a barra com controle até a parte de cima do peito.',
    'Empurre de volta até estender os braços.',
  ], 'Parte de cima do peitoral (porção clavicular) e frente do ombro.', ['supino inclinado']),
  e('supino-declinado-barra', 'Supino declinado com barra', 'decline barbell bench press', 'peito', ['triceps'], 'barra', [
    'Prenda as pernas no apoio do banco declinado.',
    'Desça a barra até a parte de baixo do peito.',
    'Empurre para cima mantendo os cotovelos levemente fechados.',
  ], 'Parte de baixo do peitoral.', ['supino declinado']),
  e('supino-reto-halteres', 'Supino reto com halteres', 'flat dumbbell bench press', 'peito', ['triceps', 'ombros'], 'halteres', [
    'Deite no banco com um halter em cada mão na altura do peito.',
    'Empurre os halteres para cima, aproximando-os no topo.',
    'Desça devagar até sentir o peito alongar.',
  ], 'Peitoral maior, com amplitude maior que a barra.', ['supino com halteres']),
  e('supino-inclinado-halteres', 'Supino inclinado com halteres', 'incline dumbbell bench press', 'peito', ['ombros', 'triceps'], 'halteres', [
    'Banco entre 30° e 45°, halteres na altura do peito.',
    'Empurre para cima e para dentro.',
    'Desça com controle até a linha do peito.',
  ], 'Parte de cima do peitoral.', ['supino inclinado halter']),
  e('crucifixo-halteres', 'Crucifixo com halteres', 'flat dumbbell fly', 'peito', ['ombros'], 'halteres', [
    'Deite com os halteres acima do peito e os cotovelos levemente dobrados.',
    'Abra os braços em arco até sentir o peito alongar.',
    'Feche os braços no mesmo arco, como se abraçasse uma árvore.',
  ], 'Peitoral maior, principalmente no alongamento.', ['crucifixo', 'crucifixo reto']),
  e('crucifixo-inclinado', 'Crucifixo inclinado com halteres', 'incline dumbbell fly', 'peito', ['ombros'], 'halteres', [
    'Banco inclinado, halteres acima do peito.',
    'Abra em arco com cotovelos levemente dobrados.',
    'Volte apertando o peito no topo.',
  ], 'Parte de cima do peitoral.'),
  e('crossover', 'Crossover na polia', 'standing cable crossover chest fly', 'peito', ['ombros'], 'polia', [
    'Fique no meio das polias altas, um passo à frente, tronco levemente inclinado.',
    'Traga as mãos para baixo e para frente até se cruzarem.',
    'Volte devagar até sentir o peito alongar.',
  ], 'Peitoral, com ênfase na parte de baixo e no centro.', ['cross over', 'crucifixo na polia']),
  e('peck-deck', 'Voador (peck deck)', 'pec deck machine fly', 'peito', ['ombros'], 'maquina', [
    'Sente com as costas apoiadas e os braços nas alavancas, na altura do peito.',
    'Junte as alavancas à frente apertando o peito.',
    'Volte com controle sem deixar o peso bater.',
  ], 'Centro do peitoral.', ['voador', 'peck deck', 'fly']),
  e('flexao', 'Flexão de braço', 'push-up', 'peito', ['triceps', 'ombros', 'abdomen'], 'peso-corporal', [
    'Mãos no chão um pouco mais abertas que os ombros, corpo reto da cabeça aos pés.',
    'Desça o peito até quase encostar no chão.',
    'Empurre de volta sem deixar o quadril cair.',
  ], 'Peitoral e tríceps, com o abdômen segurando o corpo reto.', ['flexão']),
  e('supino-maquina', 'Supino na máquina', 'seated chest press machine', 'peito', ['triceps', 'ombros'], 'maquina', [
    'Ajuste o banco para as pegadas ficarem na altura do meio do peito.',
    'Empurre até estender os braços sem travar os cotovelos.',
    'Volte devagar.',
  ], 'Peitoral maior, com trajetória guiada.', ['chest press']),
  e('mergulho-paralelas', 'Mergulho nas paralelas', 'chest dips on parallel bars', 'peito', ['triceps', 'ombros'], 'peso-corporal', [
    'Apoie-se nas barras com os braços estendidos e o tronco levemente inclinado à frente.',
    'Desça dobrando os cotovelos até os ombros ficarem na linha dos cotovelos.',
    'Empurre de volta para cima.',
  ], 'Parte de baixo do peitoral e tríceps.', ['paralelas', 'dips']),

  // Costas
  e('puxada-frontal', 'Puxada frontal', 'lat pulldown wide grip', 'costas', ['biceps'], 'polia', [
    'Sente com as coxas presas e segure a barra mais aberto que os ombros.',
    'Puxe a barra até a parte de cima do peito levando os cotovelos para baixo.',
    'Volte devagar até estender os braços.',
  ], 'Dorsais (latíssimo do dorso), que dão a largura das costas.', ['pulldown', 'puxada alta', 'puxada pela frente']),
  e('puxada-triangulo', 'Puxada com triângulo', 'close grip lat pulldown with v-bar', 'costas', ['biceps'], 'polia', [
    'Encaixe o triângulo na polia alta e sente com o tronco reto.',
    'Puxe até a parte de cima do peito, cotovelos rentes ao corpo.',
    'Estenda os braços com controle.',
  ], 'Dorsais, com ênfase na parte de baixo.', ['puxada supinada', 'puxada fechada']),
  e('barra-fixa', 'Barra fixa', 'pull-up', 'costas', ['biceps', 'antebraco'], 'peso-corporal', [
    'Segure a barra com as palmas para frente, um pouco mais aberto que os ombros.',
    'Puxe o corpo até o queixo passar a barra.',
    'Desça até estender os braços.',
  ], 'Dorsais e bíceps.', ['pull up', 'barra']),
  e('remada-curvada', 'Remada curvada com barra', 'bent over barbell row', 'costas', ['biceps', 'lombar', 'trapezio'], 'barra', [
    'Incline o tronco à frente com as costas retas e joelhos levemente dobrados.',
    'Puxe a barra até o umbigo levando os cotovelos para trás.',
    'Desça a barra com controle.',
  ], 'Meio das costas (romboides e dorsais).', ['remada curvada']),
  e('remada-baixa', 'Remada baixa na polia', 'seated cable row', 'costas', ['biceps', 'trapezio'], 'polia', [
    'Sente com os pés apoiados e o tronco reto.',
    'Puxe o triângulo até o abdômen, juntando as escápulas.',
    'Estenda os braços sem curvar as costas.',
  ], 'Meio das costas e dorsais.', ['remada sentada', 'remada baixa']),
  e('remada-unilateral', 'Remada unilateral com halter', 'one arm dumbbell row', 'costas', ['biceps'], 'halteres', [
    'Apoie um joelho e uma mão no banco, costas retas.',
    'Puxe o halter até o quadril, cotovelo perto do corpo.',
    'Desça até estender o braço.',
  ], 'Dorsal de um lado por vez.', ['serrote', 'remada serrote']),
  e('remada-cavalinho', 'Remada cavalinho', 't-bar row', 'costas', ['biceps', 'trapezio'], 'barra', [
    'Fique sobre a barra com o tronco inclinado e as costas retas.',
    'Puxe a pegada até o peito.',
    'Desça com controle.',
  ], 'Meio das costas, espessura.', ['t-bar', 'remada t']),
  e('remada-maquina', 'Remada na máquina', 'seated machine row', 'costas', ['biceps'], 'maquina', [
    'Apoie o peito no suporte e segure as pegadas.',
    'Puxe levando os cotovelos para trás.',
    'Volte devagar.',
  ], 'Meio das costas, sem sobrecarregar a lombar.', ['remada articulada']),
  e('pulldown-braco-reto', 'Pulldown com braços estendidos', 'straight arm cable pulldown', 'costas', ['triceps'], 'polia', [
    'De pé em frente à polia alta, braços estendidos segurando a barra.',
    'Leve a barra até as coxas sem dobrar os cotovelos.',
    'Volte até a altura dos olhos.',
  ], 'Dorsais isolados.', ['pullover na polia']),
  e('pullover-halter', 'Pullover com halter', 'dumbbell pullover on bench', 'costas', ['peito', 'triceps'], 'halteres', [
    'Deite atravessado no banco segurando um halter acima do peito.',
    'Leve o halter para trás da cabeça com os braços quase retos.',
    'Volte até acima do peito.',
  ], 'Dorsais e peitoral.', ['pullover']),

  // Ombros e trapézio
  e('desenvolvimento-halteres', 'Desenvolvimento com halteres', 'seated dumbbell shoulder press', 'ombros', ['triceps'], 'halteres', [
    'Sente com as costas apoiadas e halteres na altura das orelhas.',
    'Empurre para cima até quase juntar os halteres.',
    'Desça até a altura das orelhas.',
  ], 'Deltoide (frente e lateral do ombro).', ['desenvolvimento']),
  e('desenvolvimento-barra', 'Desenvolvimento com barra', 'standing barbell overhead press', 'ombros', ['triceps', 'abdomen'], 'barra', [
    'Em pé, barra apoiada na frente dos ombros.',
    'Empurre a barra acima da cabeça, passando perto do rosto.',
    'Desça até a frente dos ombros.',
  ], 'Deltoide anterior e lateral.', ['desenvolvimento militar', 'press militar']),
  e('desenvolvimento-maquina', 'Desenvolvimento na máquina', 'machine shoulder press', 'ombros', ['triceps'], 'maquina', [
    'Ajuste o banco para as pegadas ficarem na altura dos ombros.',
    'Empurre para cima sem travar os cotovelos.',
    'Volte devagar.',
  ], 'Deltoide, com trajetória guiada.'),
  e('elevacao-lateral', 'Elevação lateral', 'dumbbell lateral raise', 'ombros', ['trapezio'], 'halteres', [
    'Em pé, halteres ao lado do corpo e cotovelos levemente dobrados.',
    'Eleve os braços para os lados até a altura dos ombros.',
    'Desça devagar.',
  ], 'Deltoide lateral, que dá a largura dos ombros.', ['elevação lateral']),
  e('elevacao-lateral-polia', 'Elevação lateral na polia', 'single arm cable lateral raise', 'ombros', [], 'polia', [
    'De lado para a polia baixa, segure a pegada com a mão de fora.',
    'Eleve o braço até a altura do ombro.',
    'Desça com controle.',
  ], 'Deltoide lateral, com tensão constante.'),
  e('elevacao-frontal', 'Elevação frontal', 'dumbbell front raise', 'ombros', ['peito'], 'halteres', [
    'Em pé, halteres na frente das coxas.',
    'Eleve os braços à frente até a altura dos ombros.',
    'Desça devagar.',
  ], 'Deltoide anterior (frente do ombro).', ['elevação frontal']),
  e('crucifixo-inverso', 'Crucifixo inverso', 'reverse pec deck rear delt fly', 'ombros', ['trapezio', 'costas'], 'maquina', [
    'Sente de frente para o encosto do voador, pegadas à frente.',
    'Abra os braços para trás até a linha do corpo.',
    'Volte devagar.',
  ], 'Deltoide posterior (parte de trás do ombro).', ['voador invertido', 'crucifixo invertido']),
  e('face-pull', 'Face pull', 'cable face pull with rope', 'ombros', ['trapezio'], 'polia', [
    'Corda na polia alta, na altura do rosto.',
    'Puxe a corda em direção ao rosto abrindo as mãos.',
    'Estenda os braços com controle.',
  ], 'Deltoide posterior e músculos que estabilizam o ombro.'),
  e('remada-alta', 'Remada alta', 'barbell upright row', 'ombros', ['trapezio'], 'barra', [
    'Em pé, barra na frente das coxas, mãos na largura dos ombros.',
    'Puxe a barra até a altura do peito, cotovelos acima das mãos.',
    'Desça devagar.',
  ], 'Deltoide lateral e trapézio.'),
  e('encolhimento-halteres', 'Encolhimento com halteres', 'dumbbell shrug', 'trapezio', ['antebraco'], 'halteres', [
    'Em pé, halteres ao lado do corpo.',
    'Suba os ombros em direção às orelhas.',
    'Segure um segundo e desça.',
  ], 'Trapézio superior.', ['encolhimento']),
  e('encolhimento-barra', 'Encolhimento com barra', 'barbell shrug', 'trapezio', ['antebraco'], 'barra', [
    'Em pé, barra na frente das coxas.',
    'Suba os ombros sem dobrar os cotovelos.',
    'Desça devagar.',
  ], 'Trapézio superior.'),

  // Bíceps
  e('rosca-direta', 'Rosca direta com barra', 'standing barbell curl', 'biceps', ['antebraco'], 'barra', [
    'Em pé, barra com as palmas para frente, cotovelos colados ao corpo.',
    'Suba a barra dobrando só os cotovelos.',
    'Desça até estender os braços.',
  ], 'Bíceps braquial.', ['rosca direta', 'rosca barra']),
  e('rosca-alternada', 'Rosca alternada com halteres', 'alternating dumbbell curl', 'biceps', ['antebraco'], 'halteres', [
    'Em pé, halteres ao lado do corpo.',
    'Suba um halter girando a palma para cima.',
    'Desça e alterne o braço.',
  ], 'Bíceps, um braço por vez.', ['rosca alternada']),
  e('rosca-martelo', 'Rosca martelo', 'dumbbell hammer curl', 'biceps', ['antebraco'], 'halteres', [
    'Em pé, halteres com as palmas viradas para o corpo.',
    'Suba sem girar o punho.',
    'Desça com controle.',
  ], 'Braquial e braquiorradial (lateral do braço e antebraço).', ['martelo']),
  e('rosca-scott', 'Rosca Scott', 'ez bar preacher curl', 'biceps', [], 'barra', [
    'Apoie a parte de trás dos braços no banco Scott.',
    'Suba a barra até perto dos ombros.',
    'Desça até quase estender os braços.',
  ], 'Bíceps isolado, principalmente a parte de baixo.', ['scott']),
  e('rosca-concentrada', 'Rosca concentrada', 'seated concentration curl', 'biceps', [], 'halteres', [
    'Sentado, apoie o cotovelo na parte de dentro da coxa.',
    'Suba o halter até o ombro.',
    'Desça devagar.',
  ], 'Pico do bíceps.'),
  e('rosca-polia', 'Rosca na polia', 'standing cable biceps curl', 'biceps', ['antebraco'], 'polia', [
    'De frente para a polia baixa, barra com palmas para cima.',
    'Suba dobrando os cotovelos.',
    'Desça com controle.',
  ], 'Bíceps com tensão constante.', ['rosca no cabo']),
  e('rosca-inclinada', 'Rosca inclinada com halteres', 'incline dumbbell curl', 'biceps', [], 'halteres', [
    'Sente no banco inclinado com os braços pendurados.',
    'Suba os halteres sem mover os cotovelos.',
    'Desça até estender.',
  ], 'Cabeça longa do bíceps, com bom alongamento.'),

  // Tríceps
  e('triceps-corda', 'Tríceps na polia com corda', 'cable triceps pushdown with rope', 'triceps', [], 'polia', [
    'De frente para a polia alta, cotovelos colados ao corpo.',
    'Estenda os braços abrindo a corda embaixo.',
    'Volte até 90° devagar.',
  ], 'Cabeça lateral do tríceps, com ênfase no fim do movimento.', ['tríceps corda', 'triceps corda']),
  e('triceps-barra', 'Tríceps na polia com barra', 'cable triceps pushdown with straight bar', 'triceps', [], 'polia', [
    'Segure a barra com as palmas para baixo, cotovelos fixos.',
    'Empurre até estender os braços.',
    'Volte devagar.',
  ], 'Tríceps inteiro.', ['tríceps pulley', 'triceps pulley', 'tríceps polia']),
  e('triceps-frances', 'Tríceps francês com halter', 'seated overhead dumbbell triceps extension', 'triceps', [], 'halteres', [
    'Sentado, segure um halter com as duas mãos acima da cabeça.',
    'Desça o halter atrás da cabeça dobrando os cotovelos.',
    'Estenda os braços de volta.',
  ], 'Cabeça longa do tríceps.', ['francês', 'tríceps francês']),
  e('triceps-testa', 'Tríceps testa', 'lying ez bar skull crusher', 'triceps', [], 'barra', [
    'Deite no banco segurando a barra acima do peito.',
    'Desça a barra até perto da testa dobrando só os cotovelos.',
    'Estenda os braços de volta.',
  ], 'Tríceps inteiro, principalmente a cabeça longa.', ['testa']),
  e('triceps-coice', 'Tríceps coice', 'dumbbell triceps kickback', 'triceps', [], 'halteres', [
    'Incline o tronco com o braço colado ao corpo e o cotovelo a 90°.',
    'Estenda o braço para trás.',
    'Volte a 90°.',
  ], 'Cabeça lateral do tríceps.', ['coice']),
  e('mergulho-banco', 'Mergulho no banco', 'bench dips', 'triceps', ['peito', 'ombros'], 'peso-corporal', [
    'Mãos na beira do banco atrás do corpo, pernas à frente.',
    'Desça dobrando os cotovelos até 90°.',
    'Empurre de volta.',
  ], 'Tríceps com o próprio peso.', ['tríceps banco']),
  e('supino-fechado', 'Supino fechado', 'close grip barbell bench press', 'triceps', ['peito', 'ombros'], 'barra', [
    'Deite no banco e segure a barra na largura dos ombros.',
    'Desça até a parte de baixo do peito com cotovelos perto do corpo.',
    'Empurre para cima.',
  ], 'Tríceps com ajuda do peitoral.'),

  // Antebraço
  e('rosca-punho', 'Rosca de punho', 'seated barbell wrist curl', 'antebraco', [], 'barra', [
    'Sentado, antebraços apoiados nas coxas, palmas para cima.',
    'Dobre os punhos subindo a barra.',
    'Desça devagar.',
  ], 'Flexores do antebraço.', ['flexão de punho']),
  e('rosca-inversa', 'Rosca inversa', 'reverse grip barbell curl', 'antebraco', ['biceps'], 'barra', [
    'Em pé, segure a barra com as palmas para baixo.',
    'Suba dobrando os cotovelos.',
    'Desça com controle.',
  ], 'Extensores do antebraço e braquiorradial.'),
  e('farmer-walk', 'Caminhada do fazendeiro', 'farmers walk carrying heavy dumbbells', 'antebraco', ['trapezio', 'abdomen'], 'halteres', [
    'Pegue halteres pesados, um em cada mão.',
    'Caminhe com o tronco reto e passos curtos.',
    'Segure pelo tempo ou distância combinados.',
  ], 'Pegada (antebraço), trapézio e abdômen.', ['farmer walk']),

  // Abdômen, oblíquos e lombar
  e('abdominal-supra', 'Abdominal supra', 'crunch on floor', 'abdomen', [], 'peso-corporal', [
    'Deite com os joelhos dobrados e mãos atrás da cabeça.',
    'Suba o tronco tirando as escápulas do chão.',
    'Desça devagar.',
  ], 'Reto do abdômen, parte de cima.', ['abdominal', 'crunch']),
  e('abdominal-infra', 'Abdominal infra (elevação de pernas)', 'lying leg raise', 'abdomen', [], 'peso-corporal', [
    'Deite com as pernas estendidas e mãos ao lado do corpo.',
    'Suba as pernas até 90°.',
    'Desça sem encostar os pés no chão.',
  ], 'Reto do abdômen, parte de baixo.', ['elevação de pernas', 'infra']),
  e('prancha', 'Prancha', 'forearm plank', 'abdomen', ['obliquos', 'ombros'], 'peso-corporal', [
    'Apoie os antebraços e as pontas dos pés no chão.',
    'Mantenha o corpo reto, sem subir ou cair o quadril.',
    'Segure pelo tempo combinado.',
  ], 'Abdômen inteiro, de forma isométrica.', ['prancha frontal']),
  e('abdominal-polia', 'Abdominal na polia', 'kneeling cable crunch', 'abdomen', [], 'polia', [
    'Ajoelhado de frente para a polia alta, corda atrás da cabeça.',
    'Enrole o tronco levando os cotovelos aos joelhos.',
    'Volte devagar.',
  ], 'Reto do abdômen com carga.'),
  e('elevacao-pernas-barra', 'Elevação de pernas na barra', 'hanging leg raise', 'abdomen', ['obliquos', 'antebraco'], 'peso-corporal', [
    'Pendure-se na barra com os braços estendidos.',
    'Suba as pernas até a altura do quadril ou mais.',
    'Desça sem balançar.',
  ], 'Parte de baixo do abdômen.'),
  e('roda-abdominal', 'Roda abdominal', 'ab wheel rollout', 'abdomen', ['ombros', 'lombar'], 'peso-corporal', [
    'Ajoelhado, segure a roda à frente dos joelhos.',
    'Role para frente esticando o corpo sem arquear as costas.',
    'Volte puxando com o abdômen.',
  ], 'Abdômen inteiro, muito intenso.'),
  e('prancha-lateral', 'Prancha lateral', 'side plank', 'obliquos', ['abdomen'], 'peso-corporal', [
    'Deite de lado apoiado no antebraço.',
    'Suba o quadril deixando o corpo reto.',
    'Segure e troque de lado.',
  ], 'Oblíquos.'),
  e('abdominal-bicicleta', 'Abdominal bicicleta', 'bicycle crunch', 'obliquos', ['abdomen'], 'peso-corporal', [
    'Deite com as mãos atrás da cabeça e pernas suspensas.',
    'Leve o cotovelo em direção ao joelho oposto, alternando.',
    'Mantenha o ritmo controlado.',
  ], 'Oblíquos e reto do abdômen.', ['bicicleta']),
  e('russian-twist', 'Rotação russa', 'russian twist with dumbbell', 'obliquos', ['abdomen'], 'halteres', [
    'Sentado, tronco inclinado para trás e pés suspensos.',
    'Gire o tronco levando o peso de um lado ao outro.',
    'Mantenha as costas retas.',
  ], 'Oblíquos.', ['russian twist']),
  e('hiperextensao', 'Hiperextensão lombar', 'back extension on roman chair', 'lombar', ['gluteos', 'posterior'], 'peso-corporal', [
    'Apoie o quadril no banco romano com os pés presos.',
    'Desça o tronco com as costas retas.',
    'Suba até alinhar o corpo.',
  ], 'Eretores da espinha (lombar) e glúteos.', ['extensão lombar', 'banco romano']),
  e('levantamento-terra', 'Levantamento terra', 'conventional barbell deadlift', 'lombar', ['gluteos', 'posterior', 'costas', 'trapezio'], 'barra', [
    'Pés na largura do quadril, barra encostada nas canelas.',
    'Com as costas retas, suba empurrando o chão até ficar de pé.',
    'Desça a barra rente às pernas.',
  ], 'Corpo inteiro de trás: lombar, glúteos, posterior e costas.', ['terra', 'deadlift']),

  // Pernas
  e('agachamento-livre', 'Agachamento livre', 'barbell back squat', 'quadriceps', ['gluteos', 'posterior', 'lombar'], 'barra', [
    'Barra apoiada no trapézio, pés na largura dos ombros.',
    'Desça como se fosse sentar, joelhos na direção dos pés.',
    'Suba empurrando o chão com o peito aberto.',
  ], 'Quadríceps e glúteos.', ['agachamento']),
  e('agachamento-frontal', 'Agachamento frontal', 'barbell front squat', 'quadriceps', ['gluteos', 'abdomen'], 'barra', [
    'Barra apoiada na frente dos ombros, cotovelos altos.',
    'Desça com o tronco bem reto.',
    'Suba empurrando o chão.',
  ], 'Quadríceps, com menos carga na lombar.'),
  e('agachamento-smith', 'Agachamento no Smith', 'smith machine squat', 'quadriceps', ['gluteos'], 'smith', [
    'Barra do Smith no trapézio, pés um pouco à frente.',
    'Desça até as coxas ficarem paralelas ao chão.',
    'Suba empurrando o chão.',
  ], 'Quadríceps e glúteos, com trajetória guiada.', ['smith']),
  e('agachamento-goblet', 'Agachamento goblet', 'goblet squat with dumbbell', 'quadriceps', ['gluteos', 'abdomen'], 'halteres', [
    'Segure um halter na frente do peito.',
    'Agache mantendo o tronco reto.',
    'Suba empurrando o chão.',
  ], 'Quadríceps e glúteos; ótimo para aprender o agachamento.', ['goblet']),
  e('hack', 'Agachamento hack', 'hack squat machine', 'quadriceps', ['gluteos'], 'maquina', [
    'Costas apoiadas na máquina e ombros sob os apoios.',
    'Desça até os joelhos ficarem a 90°.',
    'Suba sem travar os joelhos.',
  ], 'Quadríceps.', ['hack squat']),
  e('leg-press', 'Leg press 45°', '45 degree leg press machine', 'quadriceps', ['gluteos', 'posterior'], 'maquina', [
    'Sente com as costas apoiadas e os pés na plataforma na largura dos ombros.',
    'Desça a plataforma até os joelhos formarem 90°.',
    'Empurre sem travar os joelhos.',
  ], 'Quadríceps e glúteos.', ['leg press', 'leg 45']),
  e('cadeira-extensora', 'Cadeira extensora', 'leg extension machine', 'quadriceps', [], 'maquina', [
    'Sente com o apoio sobre o tornozelo.',
    'Estenda as pernas até ficarem retas.',
    'Desça devagar.',
  ], 'Quadríceps isolado.', ['extensora', 'cadeira extensora']),
  e('afundo', 'Afundo com halteres', 'dumbbell walking lunge', 'quadriceps', ['gluteos', 'posterior'], 'halteres', [
    'Em pé, halteres ao lado do corpo.',
    'Dê um passo à frente e desça até o joelho de trás quase tocar o chão.',
    'Volte e troque de perna.',
  ], 'Quadríceps e glúteos.', ['passada', 'avanço', 'lunge']),
  e('bulgaro', 'Agachamento búlgaro', 'bulgarian split squat with dumbbells', 'quadriceps', ['gluteos'], 'halteres', [
    'Pé de trás apoiado num banco, halteres nas mãos.',
    'Desça até a coxa da frente ficar paralela ao chão.',
    'Suba e troque de perna depois da série.',
  ], 'Quadríceps e glúteo de uma perna por vez.', ['búlgaro']),
  e('stiff', 'Stiff', 'barbell stiff leg romanian deadlift', 'posterior', ['gluteos', 'lombar'], 'barra', [
    'Em pé, barra na frente das coxas, joelhos levemente dobrados.',
    'Desça a barra rente às pernas levando o quadril para trás.',
    'Suba apertando o glúteo.',
  ], 'Posterior de coxa e glúteos, com bom alongamento.', ['terra romeno', 'rdl']),
  e('mesa-flexora', 'Mesa flexora', 'lying leg curl machine', 'posterior', ['panturrilha'], 'maquina', [
    'Deite de bruços com o apoio acima dos calcanhares.',
    'Dobre os joelhos trazendo o apoio até o glúteo.',
    'Desça devagar.',
  ], 'Posterior de coxa isolado.', ['flexora', 'mesa flexora']),
  e('cadeira-flexora', 'Cadeira flexora', 'seated leg curl machine', 'posterior', [], 'maquina', [
    'Sente com o apoio atrás dos tornozelos e as coxas presas.',
    'Dobre os joelhos puxando o apoio para baixo.',
    'Volte devagar.',
  ], 'Posterior de coxa isolado.'),
  e('elevacao-pelvica', 'Elevação pélvica', 'barbell hip thrust', 'gluteos', ['posterior'], 'barra', [
    'Costas apoiadas no banco e barra sobre o quadril.',
    'Suba o quadril até o corpo ficar reto dos ombros aos joelhos.',
    'Aperte o glúteo no topo e desça.',
  ], 'Glúteo máximo.', ['hip thrust', 'elevação de quadril']),
  e('gluteo-polia', 'Glúteo na polia (coice)', 'cable glute kickback', 'gluteos', ['posterior'], 'polia', [
    'Tornozeleira na polia baixa, mãos apoiadas.',
    'Leve a perna para trás e para cima.',
    'Volte devagar.',
  ], 'Glúteo máximo.', ['coice na polia', 'kickback']),
  e('abdutora', 'Cadeira abdutora', 'hip abduction machine', 'gluteos', [], 'maquina', [
    'Sente com os apoios do lado de fora dos joelhos.',
    'Abra as pernas empurrando os apoios.',
    'Feche devagar.',
  ], 'Glúteo médio (lateral do quadril).', ['abdutora', 'abdução']),
  e('adutora', 'Cadeira adutora', 'hip adduction machine', 'adutores', [], 'maquina', [
    'Sente com os apoios do lado de dentro dos joelhos.',
    'Feche as pernas apertando os apoios.',
    'Abra devagar.',
  ], 'Adutores (parte de dentro da coxa).', ['adutora', 'adução']),
  e('sumo', 'Agachamento sumô', 'sumo squat with dumbbell', 'adutores', ['gluteos', 'quadriceps'], 'halteres', [
    'Pés bem abertos e pontas viradas para fora, halter entre as pernas.',
    'Desça mantendo o tronco reto.',
    'Suba apertando glúteos e parte interna da coxa.',
  ], 'Adutores, glúteos e quadríceps.', ['sumô']),
  e('panturrilha-em-pe', 'Panturrilha em pé', 'standing calf raise machine', 'panturrilha', [], 'maquina', [
    'Ombros sob os apoios e pontas dos pés na plataforma.',
    'Suba na ponta dos pés o máximo possível.',
    'Desça até alongar o calcanhar.',
  ], 'Gastrocnêmio (batata da perna).', ['panturrilha', 'gêmeos']),
  e('panturrilha-sentado', 'Panturrilha sentado', 'seated calf raise machine', 'panturrilha', [], 'maquina', [
    'Sente com o apoio sobre os joelhos e pontas dos pés na plataforma.',
    'Suba os calcanhares.',
    'Desça até alongar.',
  ], 'Sóleo (parte de baixo da panturrilha).', ['sóleo']),
  e('panturrilha-leg', 'Panturrilha no leg press', 'calf press on leg press machine', 'panturrilha', [], 'maquina', [
    'No leg press, apoie só as pontas dos pés na plataforma.',
    'Empurre esticando os tornozelos.',
    'Volte até alongar.',
  ], 'Panturrilha inteira.'),

  // Corpo inteiro / funcional
  e('kettlebell-swing', 'Swing com kettlebell', 'two hand kettlebell swing', 'gluteos', ['posterior', 'lombar', 'ombros'], 'kettlebell', [
    'Pés um pouco mais abertos que o quadril, kettlebell entre as pernas.',
    'Empurre o quadril à frente levando o peso até a altura do peito.',
    'Deixe o peso descer entre as pernas e repita.',
  ], 'Glúteos e posterior, com explosão.', ['swing']),
  e('burpee', 'Burpee', 'burpee', 'quadriceps', ['peito', 'ombros', 'abdomen'], 'peso-corporal', [
    'Agache e apoie as mãos no chão.',
    'Jogue as pernas para trás, faça uma flexão e volte as pernas.',
    'Salte com os braços para cima.',
  ], 'Corpo inteiro e condicionamento.'),
  e('remada-elastico', 'Remada com elástico', 'standing resistance band row', 'costas', ['biceps'], 'elastico', [
    'Prenda o elástico à frente, na altura do peito.',
    'Puxe levando os cotovelos para trás.',
    'Volte devagar.',
  ], 'Meio das costas; ótimo para treinar em casa.'),
];

export function findMuscle(slug: string) {
  return MUSCLES.find((m) => m.slug === slug);
}
