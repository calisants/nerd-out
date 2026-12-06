// Catálogo de hobbies: cada um tem cor, sugestões para explorar e desafios curtos.
// As sugestões são escritas à mão. "Personalizadas" quer dizer: só aparecem as dos
// hobbies que você escolheu, e somem as que você já salvou.
import { cores } from './tema';

export type TipoSugestao = 'tema' | 'receita' | 'projeto' | 'experiencia';

export const NOMES_TIPO: Record<TipoSugestao, string> = {
  tema: 'Tema para estudar',
  receita: 'Receita para testar',
  projeto: 'Projeto para criar',
  experiencia: 'Experiência para viver',
};

export type Sugestao = { id: string; tipo: TipoSugestao; titulo: string; descricao: string };

export type Hobby = {
  id: string;
  nome: string;
  emoji: string;
  cor: string; // fundo clarinho
  corForte: string; // texto, barras e gráfico
  sugestoes: Sugestao[];
  desafios: string[];
  // Registro "Já fiz": poucas perguntas, com as palavras de cada hobby.
  situacoes: Record<Situacao, string>; // ex.: { andamento: 'Lendo', feito: 'Li', parei: 'Abandonei' }
  deNovo: string; // ex.: 'Leria de novo?'
  campos: Campo[]; // 1 ou 2 perguntas próprias do hobby (opcionais)
  // Como contar o que foi feito, no singular e no plural. Ex.: ['livro', 'livros'].
  unidade: [string, string];
};

// Um campo extra para registrar algo que você já fez. Se for link, vira um link clicável.
export type Campo = { chave: string; rotulo: string; exemplo: string; link?: boolean };

// Como está: ainda fazendo, terminou, ou parou no meio.
export type Situacao = 'andamento' | 'feito' | 'parei';

const CAMPO_FONTE: Campo = { chave: 'fonte', rotulo: 'Onde aprendi', exemplo: 'Ex.: livro, vídeo, podcast, site' };

export const HOBBIES: Hobby[] = [
  {
    id: 'leitura',
    nome: 'Livros',
    emoji: '📚',
    cor: cores.lilas,
    corForte: cores.lilasForte,
    situacoes: { andamento: 'Lendo', feito: 'Li', parei: 'Abandonei' },
    deNovo: 'Leria de novo?',
    campos: [{ chave: 'autor', rotulo: 'Autor(a)', exemplo: 'Ex.: Clarice Lispector' }],
    unidade: ['livro', 'livros'],
    sugestoes: [
      {
        id: 'lei-1',
        tipo: 'tema',
        titulo: 'O realismo mágico latino-americano',
        descricao:
          'Comece por "Cem anos de solidão", de Gabriel García Márquez, e veja como o fantástico entra no dia a dia.',
      },
      {
        id: 'lei-2',
        tipo: 'tema',
        titulo: 'Clarice Lispector além de "A hora da estrela"',
        descricao: 'Leia um conto de "Laços de família" e repare no momento de virada de cada personagem.',
      },
      {
        id: 'lei-3',
        tipo: 'experiencia',
        titulo: 'Visitar um sebo sem lista',
        descricao: 'Vá a um sebo e leve o primeiro livro cuja primeira frase te prender.',
      },
      {
        id: 'lei-4',
        tipo: 'projeto',
        titulo: 'Montar um caderno de citações',
        descricao: 'Separe um caderno só para frases favoritas, com o livro e a página de cada uma.',
      },
      {
        id: 'lei-5',
        tipo: 'tema',
        titulo: 'Como nasceu o romance policial',
        descricao:
          'Leia "Os assassinatos da Rua Morgue", de Edgar Allan Poe (1841), considerado o primeiro conto de detetive.',
      },
      {
        id: 'lei-6',
        tipo: 'experiencia',
        titulo: 'Ler um livro curto num dia só',
        descricao: 'Escolha um livro com menos de 120 páginas e termine no mesmo dia, sem celular por perto.',
      },
    ],
    desafios: [
      'Leia 10 páginas agora',
      'Anote uma frase que te marcou',
      'Leia por 15 minutos sem o celular por perto',
      'Escreva em 3 linhas o que aconteceu no último capítulo',
    ],
  },
  {
    id: 'series',
    nome: 'Séries e filmes',
    emoji: '🎬',
    cor: cores.rosa,
    corForte: cores.rosaForte,
    situacoes: { andamento: 'Assistindo', feito: 'Assisti', parei: 'Abandonei' },
    deNovo: 'Assistiria de novo?',
    campos: [{ chave: 'onde', rotulo: 'Onde assisti', exemplo: 'Ex.: cinema, Netflix, Mubi' }],
    unidade: ['filme ou série', 'filmes e séries'],
    sugestoes: [
      {
        id: 'ser-1',
        tipo: 'tema',
        titulo: 'A estética de Sofia Coppola',
        descricao: 'Assista "Encontros e desencontros" e "Maria Antonieta" e repare nas cores, na solidão e na música.',
      },
      {
        id: 'ser-2',
        tipo: 'tema',
        titulo: 'As diretoras do cinema francês',
        descricao: 'Conheça Agnès Varda, uma das principais vozes da Nouvelle Vague, começando por "Cléo das 5 às 7".',
      },
      {
        id: 'ser-3',
        tipo: 'tema',
        titulo: 'O que é o "efeito Kuleshov"',
        descricao: 'Descubra o experimento de montagem que mostra como a ordem das cenas muda o que sentimos.',
      },
      {
        id: 'ser-4',
        tipo: 'experiencia',
        titulo: 'Sessão de cinema em casa com tema',
        descricao: 'Escolha dois filmes do mesmo diretor e assista num fim de semana, um por dia.',
      },
      {
        id: 'ser-5',
        tipo: 'projeto',
        titulo: 'Diário de filmes com nota e uma frase',
        descricao: 'Para cada filme visto, anote a data, uma nota de 1 a 5 e uma frase sobre ele.',
      },
      {
        id: 'ser-6',
        tipo: 'tema',
        titulo: 'Como funciona a trilha sonora de um filme',
        descricao: 'Assista uma cena favorita sem som e depois com som, e anote o que mudou.',
      },
    ],
    desafios: [
      'Assista a um curta-metragem em vez de rolar o feed',
      'Pesquise quem dirigiu a última série que você viu',
      'Anote a cena mais bonita do último filme que assistiu',
      'Descubra em que cidade foi gravada sua série favorita',
    ],
  },
  {
    id: 'culinaria',
    nome: 'Culinária',
    emoji: '🍳',
    cor: cores.laranja,
    corForte: cores.laranjaForte,
    unidade: ['receita', 'receitas'],
    situacoes: { andamento: 'Testando', feito: 'Fiz', parei: 'Não deu certo' },
    deNovo: 'Faria de novo?',
    campos: [{ chave: 'link', rotulo: 'Link da receita', exemplo: 'https://…', link: true }],
    sugestoes: [
      {
        id: 'cul-1',
        tipo: 'receita',
        titulo: 'Pão de fermentação natural',
        descricao: 'Comece pelo fermento: farinha e água, alimentado todo dia por cerca de uma semana.',
      },
      {
        id: 'cul-2',
        tipo: 'tema',
        titulo: 'A origem do matcha',
        descricao: 'Descubra como o chá verde em pó virou parte da cerimônia do chá no Japão.',
      },
      {
        id: 'cul-3',
        tipo: 'receita',
        titulo: 'Moqueca capixaba',
        descricao: 'Feita na panela de barro, com urucum e sem dendê nem leite de coco, ao contrário da baiana.',
      },
      {
        id: 'cul-4',
        tipo: 'tema',
        titulo: 'O que é a reação de Maillard',
        descricao: 'Entenda por que a carne e o pão douram e ficam com aquele cheiro bom.',
      },
      {
        id: 'cul-5',
        tipo: 'projeto',
        titulo: 'Caderno de receitas da família',
        descricao: 'Peça uma receita para alguém da família e escreva junto com a história dela.',
      },
      {
        id: 'cul-6',
        tipo: 'experiencia',
        titulo: 'Cozinhar um prato de outro país',
        descricao: 'Escolha um país que você nunca visitou e faça um prato típico de lá.',
      },
    ],
    desafios: [
      'Escolha uma receita para fazer esta semana',
      'Descubra de que país vem seu prato favorito',
      'Cozinhe algo usando só o que já tem em casa',
      'Prove um tempero que você nunca usou',
    ],
  },
  {
    id: 'mitologia',
    nome: 'Mitologia',
    emoji: '⚡',
    cor: cores.amarelo,
    corForte: cores.amareloForte,
    situacoes: { andamento: 'Estudando', feito: 'Estudei', parei: 'Parei' },
    deNovo: 'Estudaria mais sobre isso?',
    campos: [CAMPO_FONTE],
    unidade: ['mito', 'mitos'],
    sugestoes: [
      {
        id: 'mit-1',
        tipo: 'tema',
        titulo: 'As deusas da mitologia grega',
        descricao: 'Compare Atena, Ártemis e Deméter: o que cada uma protegia e quais mitos contam sobre elas.',
      },
      {
        id: 'mit-2',
        tipo: 'tema',
        titulo: 'Os orixás e suas histórias',
        descricao: 'Conheça os mitos iorubás que chegaram ao Brasil, como os de Iemanjá, Oxum e Xangô.',
      },
      {
        id: 'mit-3',
        tipo: 'tema',
        titulo: 'Ragnarök, o fim do mundo nórdico',
        descricao: 'Leia como os mitos nórdicos imaginavam a batalha final entre deuses e gigantes.',
      },
      {
        id: 'mit-4',
        tipo: 'tema',
        titulo: 'Lendas do folclore brasileiro',
        descricao: 'Pesquise a origem do Saci, da Iara e do Curupira, e de que povos vêm essas histórias.',
      },
      {
        id: 'mit-5',
        tipo: 'projeto',
        titulo: 'Árvore genealógica dos deuses do Olimpo',
        descricao: 'Desenhe quem é filho de quem, começando por Cronos e Reia.',
      },
      {
        id: 'mit-6',
        tipo: 'tema',
        titulo: 'O mito de Osíris no Egito antigo',
        descricao: 'Descubra a história de morte e renascimento que explicava as cheias do rio Nilo.',
      },
    ],
    desafios: [
      'Leia um mito curto e conte para alguém',
      'Descubra qual deus grego tem o seu signo ou profissão ligada a ele',
      'Pesquise uma lenda da sua cidade ou estado',
      'Anote uma palavra do dia a dia que vem de um mito (ex.: "pânico" vem de Pã)',
    ],
  },
  {
    id: 'historia',
    nome: 'História',
    emoji: '🏛️',
    cor: cores.azul,
    corForte: cores.azulForte,
    situacoes: { andamento: 'Estudando', feito: 'Estudei', parei: 'Parei' },
    deNovo: 'Estudaria mais sobre isso?',
    campos: [CAMPO_FONTE],
    unidade: ['tema', 'temas'],
    sugestoes: [
      {
        id: 'his-1',
        tipo: 'tema',
        titulo: 'A história do salto alto',
        descricao:
          'Descubra por que o salto alto foi usado primeiro por cavaleiros persas e depois por homens da corte europeia.',
      },
      {
        id: 'his-2',
        tipo: 'tema',
        titulo: 'A origem dos perfumes',
        descricao: 'Do Egito antigo às casas de Grasse, na França: como os perfumes eram feitos e usados.',
      },
      {
        id: 'his-3',
        tipo: 'tema',
        titulo: 'A Revolta da Vacina (1904)',
        descricao: 'Entenda por que o Rio de Janeiro parou contra a vacinação obrigatória.',
      },
      {
        id: 'his-4',
        tipo: 'experiencia',
        titulo: 'Visitar um museu da sua cidade',
        descricao: 'Escolha uma única sala e fique nela pelo menos 20 minutos.',
      },
      {
        id: 'his-5',
        tipo: 'tema',
        titulo: 'A Biblioteca de Alexandria',
        descricao: 'Descubra o que se sabe de verdade sobre ela e quais histórias são mito.',
      },
      {
        id: 'his-6',
        tipo: 'projeto',
        titulo: 'Linha do tempo da sua família',
        descricao: 'Pergunte datas a parentes e monte uma linha do tempo com fatos históricos ao lado.',
      },
    ],
    desafios: [
      'Descubra o que aconteceu no mundo no dia em que você nasceu',
      'Pesquise a história do nome da sua rua',
      'Leia sobre um objeto do dia a dia e quando ele foi inventado',
      'Assista a um vídeo curto sobre um período histórico que você não conhece',
    ],
  },
  {
    id: 'arte',
    nome: 'Arte',
    emoji: '🎨',
    cor: cores.menta,
    corForte: cores.mentaForte,
    unidade: ['obra', 'obras'],
    situacoes: { andamento: 'Fazendo', feito: 'Terminei', parei: 'Parei' },
    deNovo: 'Faria de novo?',
    campos: [{ chave: 'material', rotulo: 'Material usado', exemplo: 'Ex.: aquarela, lápis de cor' }],
    sugestoes: [
      {
        id: 'art-1',
        tipo: 'tema',
        titulo: 'Movimentos artísticos do século XX',
        descricao: 'Compare cubismo, surrealismo e pop art, com uma obra famosa de cada.',
      },
      {
        id: 'art-2',
        tipo: 'tema',
        titulo: 'Tarsila do Amaral e o Abaporu',
        descricao: 'Descubra como o quadro de 1928 inspirou o Manifesto Antropófago.',
      },
      {
        id: 'art-3',
        tipo: 'projeto',
        titulo: 'Desenhar a mesma xícara 7 dias',
        descricao: 'Um desenho por dia do mesmo objeto, e no fim compare o primeiro com o último.',
      },
      {
        id: 'art-4',
        tipo: 'tema',
        titulo: 'O que é o chiaroscuro',
        descricao: 'Veja como Caravaggio usava luz e sombra fortes para dar drama às cenas.',
      },
      {
        id: 'art-5',
        tipo: 'experiencia',
        titulo: 'Passeio só para olhar arte de rua',
        descricao: 'Caminhe por um bairro e fotografe os grafites e murais que encontrar.',
      },
      {
        id: 'art-6',
        tipo: 'projeto',
        titulo: 'Colagem com revistas velhas',
        descricao: 'Faça uma colagem com um tema só, como "cores do outono" ou "rostos".',
      },
    ],
    desafios: [
      'Desenhe algo que está na sua frente por 5 minutos',
      'Escolha uma pintura famosa e descubra a história dela',
      'Tire uma foto pensando na composição, não no assunto',
      'Pinte ou rabisque usando só três cores',
    ],
  },
  {
    id: 'musica',
    nome: 'Música',
    emoji: '🎵',
    cor: cores.verde,
    corForte: cores.verdeForte,
    situacoes: { andamento: 'Ouvindo', feito: 'Ouvi', parei: 'Parei' },
    deNovo: 'Ouviria de novo?',
    campos: [{ chave: 'artista', rotulo: 'Artista', exemplo: 'Ex.: Milton Nascimento' }],
    unidade: ['descoberta', 'descobertas'],
    sugestoes: [
      {
        id: 'mus-1',
        tipo: 'tema',
        titulo: 'Como nasceu a bossa nova',
        descricao: 'Ouça "Chega de saudade" na voz de João Gilberto (1958) e repare na batida do violão.',
      },
      {
        id: 'mus-2',
        tipo: 'tema',
        titulo: 'O Clube da Esquina',
        descricao: 'Conheça o disco de 1972 de Milton Nascimento e Lô Borges e os músicos de Minas.',
      },
      {
        id: 'mus-3',
        tipo: 'experiencia',
        titulo: 'Ouvir um álbum inteiro, na ordem',
        descricao: 'Do começo ao fim, sem pular faixa e sem fazer outra coisa ao mesmo tempo.',
      },
      {
        id: 'mus-4',
        tipo: 'projeto',
        titulo: 'Aprender três acordes no violão ou ukulele',
        descricao: 'Com Dó, Sol e Lá menor dá para tocar muitas músicas simples.',
      },
      {
        id: 'mus-5',
        tipo: 'tema',
        titulo: 'O que é música modal',
        descricao: 'Ouça "So What", de Miles Davis, e descubra por que ela soa diferente.',
      },
      {
        id: 'mus-6',
        tipo: 'projeto',
        titulo: 'Playlist com história',
        descricao: 'Monte uma playlist de 10 músicas em que cada uma lembra um momento da sua vida.',
      },
    ],
    desafios: [
      'Ouça uma música de um país que você não conhece',
      'Descubra quem compôs sua música favorita',
      'Ouça uma música prestando atenção só no baixo',
      'Cante ou cantarole uma música inteira de memória',
    ],
  },
  {
    id: 'manuais',
    nome: 'Atividades manuais',
    emoji: '🧶',
    cor: cores.vinho,
    corForte: cores.vinhoForte,
    unidade: ['projeto', 'projetos'],
    situacoes: { andamento: 'Fazendo', feito: 'Terminei', parei: 'Parei' },
    deNovo: 'Faria de novo?',
    campos: [{ chave: 'material', rotulo: 'Material usado', exemplo: 'Ex.: linha de algodão, agulha 3,5 mm' }],
    sugestoes: [
      {
        id: 'man-1',
        tipo: 'projeto',
        titulo: 'Primeiro quadradinho de crochê',
        descricao: 'Aprenda o ponto baixo e faça um quadrado de 10 por 10 centímetros.',
      },
      {
        id: 'man-2',
        tipo: 'projeto',
        titulo: 'Bordado livre com nome',
        descricao: 'Borde seu nome ou uma palavra num pano de prato usando ponto atrás.',
      },
      {
        id: 'man-3',
        tipo: 'projeto',
        titulo: 'Origami de grou (tsuru)',
        descricao: 'No Japão, há a tradição de dobrar mil tsurus para fazer um pedido.',
      },
      {
        id: 'man-4',
        tipo: 'tema',
        titulo: 'O que é kintsugi',
        descricao: 'Descubra a técnica japonesa de consertar cerâmica quebrada com ouro.',
      },
      {
        id: 'man-5',
        tipo: 'experiencia',
        titulo: 'Fazer uma oficina de cerâmica',
        descricao: 'Procure uma aula avulsa de modelagem ou torno na sua cidade.',
      },
      {
        id: 'man-6',
        tipo: 'projeto',
        titulo: 'Caderno costurado à mão',
        descricao: 'Dobre folhas, faça furos e costure com linha encerada para ter um caderno seu.',
      },
    ],
    desafios: [
      'Dobre um origami simples agora',
      'Separe os materiais para um projeto manual',
      'Assista a um tutorial curto de um ponto de crochê ou bordado',
      'Conserte algo que está guardado esperando conserto',
    ],
  },
  {
    id: 'ia',
    nome: 'Engenheira de IA',
    emoji: '🤖',
    cor: cores.indigo,
    corForte: cores.indigoForte,
    unidade: ['app ou projeto', 'apps e projetos'],
    situacoes: { andamento: 'Criando', feito: 'Criei', parei: 'Parei' },
    deNovo: 'Faria de novo?',
    campos: [
      { chave: 'link', rotulo: 'Link do app', exemplo: 'Ex.: https://calisants.github.io/nerd-out/', link: true },
      { chave: 'ferramentas', rotulo: 'Ferramentas usadas', exemplo: 'Ex.: Claude, Expo, Supabase' },
    ],
    sugestoes: [
      {
        id: 'ia-1',
        tipo: 'projeto',
        titulo: 'Um app que resolve um incômodo seu',
        descricao:
          'Escreva o problema numa frase (ex.: "esqueço de beber água") e só depois peça para a IA te ajudar a criar o app.',
      },
      {
        id: 'ia-2',
        tipo: 'tema',
        titulo: 'O que faz um pedido (prompt) ser bom',
        descricao:
          'Peça a mesma coisa duas vezes: uma curta e outra com contexto, um exemplo e o formato da resposta. Compare.',
      },
      {
        id: 'ia-3',
        tipo: 'tema',
        titulo: 'Como um modelo de linguagem escreve',
        descricao:
          'Ele escreve prevendo o próximo pedaço de texto (token). O vídeo "Large Language Models explained briefly", do canal 3Blue1Brown, mostra isso com desenhos.',
      },
      {
        id: 'ia-4',
        tipo: 'tema',
        titulo: 'Por que a IA às vezes inventa coisas',
        descricao: 'Entenda o que são "alucinações" e crie o hábito de conferir datas, nomes e números em outra fonte.',
      },
      {
        id: 'ia-5',
        tipo: 'tema',
        titulo: 'Ada Lovelace e o primeiro programa',
        descricao:
          'Em 1843 ela publicou notas sobre a Máquina Analítica de Charles Babbage, com um passo a passo para calcular números de Bernoulli.',
      },
      {
        id: 'ia-6',
        tipo: 'tema',
        titulo: 'Alan Turing e o "jogo da imitação"',
        descricao:
          'Leia sobre o artigo de 1950 em que ele perguntou "as máquinas podem pensar?" e propôs um teste para isso.',
      },
      {
        id: 'ia-7',
        tipo: 'projeto',
        titulo: 'Um quiz sobre outro hobby seu',
        descricao:
          'Crie com a IA um joguinho de perguntas, por exemplo sobre mitologia grega ou sobre livros que você leu.',
      },
      {
        id: 'ia-8',
        tipo: 'experiencia',
        titulo: 'Pedir para a IA explicar um código linha por linha',
        descricao: 'Escolha um arquivo pequeno de um app que você criou e pergunte o que cada parte faz.',
      },
    ],
    desafios: [
      'Anote uma ideia de app para algo que te incomoda no dia a dia',
      'Peça para a IA explicar um conceito como se você tivesse 10 anos',
      'Confira uma resposta da IA em outra fonte',
      'Mude uma cor ou um texto num app que você criou',
      'Descubra o que significa uma destas siglas: API, LLM ou RAG',
    ],
  },
];

export const HOBBY_POR_ID: Record<string, Hobby> = Object.fromEntries(HOBBIES.map((h) => [h.id, h]));

export function hobby(id: string): Hobby {
  return HOBBY_POR_ID[id] ?? HOBBIES[0];
}

export function sugestaoPorId(id: string): { sugestao: Sugestao; hobby: Hobby } | null {
  for (const h of HOBBIES) {
    const s = h.sugestoes.find((x) => x.id === id);
    if (s) return { sugestao: s, hobby: h };
  }
  return null;
}
