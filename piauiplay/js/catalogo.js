// ============================================================
//  CATÁLOGO DO PIAUÍ PLAY
//  Para adicionar um título, copie um bloco { ... }, cole no fim
//  da lista e troque os dados. Campos:
//
//  slug     → identificador único, sem acento e sem espaço (vira o link)
//  tipo     → "filme" ou "doc"
//  youtube  → o código do vídeo. No link https://www.youtube.com/watch?v=AbC123xyz
//             o código é AbC123xyz. Para Vimeo, use  vimeo: "123456789"
//  capa     → imagem vertical do cartaz (coloque o arquivo na pasta img/).
//             Se ficar vazio, o site usa a miniatura do YouTube.
//  fundo    → imagem larga para o topo da página (opcional; usa a capa se vazio)
//  destaque → true no título que aparece no topo da página inicial
//
//  Os títulos abaixo são EXEMPLOS baseados no seu Figma.
//  Troque pelos vídeos reais quando tiver os links.
// ============================================================
window.CATALOGO = [
  {
    slug: "serra-da-capivara",
    tipo: "doc",
    titulo: "Serra da Capivara: Berço da Humanidade",
    ano: 2023,
    duracao: "52min",
    direcao: "A definir",
    descricao: "Explore o Parque Nacional Serra da Capivara, Patrimônio Mundial da UNESCO, lar das pinturas rupestres mais antigas das Américas. Um mergulho em 50.000 anos de história humana no Piauí.",
    tags: ["História", "Arqueologia", "Natureza"],
    youtube: "",
    capa: "img/serra-da-capivara.jpg",
    fundo: "img/serra-da-capivara-fundo.jpg",
    destaque: true
  },
  {
    slug: "raizes-do-cerrado",
    tipo: "filme",
    titulo: "Raízes do Cerrado",
    ano: 2023,
    duracao: "1h 42min",
    direcao: "Ricardo Moura",
    descricao: "Uma família de agricultores do interior do Piauí luta para manter suas tradições enquanto enfrenta a seca e a modernização do campo. Filmado inteiramente nas cidades de Picos e Campo Maior.",
    tags: ["Drama", "Sertão", "Família"],
    youtube: "",
    capa: "img/raizes-do-cerrado.jpg",
    fundo: "img/raizes-do-cerrado-fundo.jpg"
  },
  {
    slug: "delta",
    tipo: "filme",
    titulo: "Delta",
    ano: 2022,
    duracao: "1h 58min",
    direcao: "A definir",
    descricao: "Entre os canais e igarapés do Delta do Parnaíba, um pescador e sua filha precisam decidir entre ficar ou partir quando a vida no rio começa a mudar.",
    tags: ["Drama", "Litoral"],
    youtube: "",
    capa: "img/delta.jpg"
  },
  {
    slug: "o-ultimo-vaqueiro",
    tipo: "filme",
    titulo: "O Último Vaqueiro",
    ano: 2022,
    duracao: "2h 05min",
    direcao: "A definir",
    descricao: "No sertão piauiense, um velho vaqueiro encara sua última grande vaquejada enquanto tenta passar o ofício para um neto que sonha com a cidade.",
    tags: ["Drama", "Sertão", "Tradição"],
    youtube: "",
    capa: "img/o-ultimo-vaqueiro.jpg"
  },
  {
    slug: "teresina-blues",
    tipo: "filme",
    titulo: "Teresina Blues",
    ano: 2024,
    duracao: "1h 35min",
    direcao: "A definir",
    descricao: "Sob o calor de Teresina, um músico em crise reencontra a cidade e a si mesmo nas noites da capital mais quente do Brasil.",
    tags: ["Drama", "Música", "Cidade"],
    youtube: "",
    capa: "img/teresina-blues.jpg"
  },
  {
    slug: "entre-pedras-e-estrelas",
    tipo: "filme",
    titulo: "Entre Pedras e Estrelas",
    ano: 2023,
    duracao: "1h 52min",
    direcao: "A definir",
    descricao: "Uma astrônoma volta à terra natal, perto de Sete Cidades, e descobre que as formações de pedra guardam histórias que nenhum telescópio alcança.",
    tags: ["Aventura", "Mistério"],
    youtube: "",
    capa: "img/entre-pedras-e-estrelas.jpg"
  },
  {
    slug: "veredas-do-parnaiba",
    tipo: "filme",
    titulo: "Veredas do Parnaíba",
    ano: 2023,
    duracao: "1h 48min",
    direcao: "A definir",
    descricao: "Uma viagem de barco pelo rio Parnaíba une três desconhecidos e revela o Piauí que corre entre as margens.",
    tags: ["Drama", "Viagem"],
    youtube: "",
    capa: "img/veredas-do-parnaiba.jpg"
  },
  {
    slug: "delta-do-parnaiba",
    tipo: "doc",
    titulo: "Delta do Parnaíba: Paraíso das Águas",
    ano: 2022,
    duracao: "48min",
    direcao: "A definir",
    descricao: "O único delta em mar aberto das Américas, suas dunas, ilhas e as comunidades que vivem do ritmo das marés.",
    tags: ["Natureza", "Litoral"],
    youtube: "",
    capa: "img/delta-do-parnaiba.jpg"
  },
  {
    slug: "vaqueiros-do-piaui",
    tipo: "doc",
    titulo: "Vaqueiros do Piauí: Uma Tradição",
    ano: 2023,
    duracao: "55min",
    direcao: "A definir",
    descricao: "Gibão, aboio e coragem: o cotidiano dos vaqueiros que mantêm viva uma das tradições mais fortes do sertão.",
    tags: ["Cultura", "Sertão"],
    youtube: "",
    capa: "img/vaqueiros-do-piaui.jpg"
  },
  {
    slug: "sabores-do-piaui",
    tipo: "doc",
    titulo: "Sabores do Piauí",
    ano: 2024,
    duracao: "44min",
    direcao: "A definir",
    descricao: "Da cajuína à maria-isabel: uma viagem pela cozinha piauiense e pelas pessoas que a preparam.",
    tags: ["Gastronomia", "Cultura"],
    youtube: "",
    capa: "img/sabores-do-piaui.jpg"
  },
  {
    slug: "arte-rupestre",
    tipo: "doc",
    titulo: "Arte Rupestre: Memórias na Pedra",
    ano: 2023,
    duracao: "61min",
    direcao: "A definir",
    descricao: "Pesquisadores e guias revelam o que as pinturas rupestres do Piauí contam sobre os primeiros habitantes do continente.",
    tags: ["História", "Arqueologia"],
    youtube: "",
    capa: "img/arte-rupestre.jpg"
  },
  {
    slug: "teresina-capital-do-sol",
    tipo: "doc",
    titulo: "Teresina: A Capital do Sol",
    ano: 2023,
    duracao: "38min",
    direcao: "A definir",
    descricao: "A primeira capital planejada do Brasil, entre dois rios, contada por quem vive suas ruas, feiras e encontros.",
    tags: ["Cidade", "Cultura"],
    youtube: "",
    capa: "img/teresina-capital-do-sol.jpg"
  }
];
