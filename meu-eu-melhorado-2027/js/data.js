/* Meu Eu Melhorado 2027 — catálogo de metas e produtos recomendados */
(function () {
  "use strict";

  var VITRINE = "https://macksuelgomes.github.io/vitrine-ascensao/";

  var GOALS = {
    corrida: {
      icon: "➤",
      name: "Corrida e sair do sedentarismo",
      short: "Corrida",
      desc: "Do primeiro passo aos primeiros quilômetros, com progressão e descanso.",
      detailLabel: "Qual é o seu alvo?",
      detailPlaceholder: "Ex.: correr 5 km sem parar",
      levels: [
        { id: "zero", label: "Estou parado(a)", factor: 0.55 },
        { id: "caminhada", label: "Caminho às vezes", factor: 0.8 },
        { id: "corre-pouco", label: "Já corro um pouco", factor: 1.1 },
        { id: "corre", label: "Corro com frequência", factor: 1.45 }
      ],
      offers: [
        { name: "Do Sofá aos 5km", price: "R$ 37", why: "O passo a passo completo para sair do sofá e completar seus primeiros 5 km." }
      ]
    },
    forca: {
      icon: "⬢",
      name: "Força e corpo forte",
      short: "Força",
      desc: "Treinos progressivos com recuperação respeitada, em casa ou na academia.",
      detailLabel: "Qual é o seu alvo?",
      detailPlaceholder: "Ex.: ficar mais forte e firme",
      levels: [
        { id: "zero", label: "Nunca treinei", factor: 0.6 },
        { id: "voltei", label: "Já treinei, voltei agora", factor: 0.85 },
        { id: "treino", label: "Treino toda semana", factor: 1.15 },
        { id: "avancado", label: "Treino pesado", factor: 1.45 }
      ],
      offers: [
        { name: "Do Sofá aos 5km", price: "R$ 37", why: "Condicionamento e fôlego para acompanhar seu treino de força." }
      ]
    },
    leitura: {
      icon: "❧",
      name: "Leitura",
      short: "Leitura",
      desc: "Páginas por dia que viram livros por mês, sem forçar a barra.",
      detailLabel: "O que você quer ler?",
      detailPlaceholder: "Ex.: terminar um livro por mês",
      levels: [
        { id: "quase-nunca", label: "Quase nunca leio", factor: 0.6 },
        { id: "as-vezes", label: "Leio às vezes", factor: 0.9 },
        { id: "toda-semana", label: "Leio toda semana", factor: 1.25 },
        { id: "todo-dia", label: "Leio todo dia", factor: 1.6 }
      ],
      offers: [
        { name: "A Mente do Vencedor", price: "R$ 34,90", why: "O livro para começar sua nova fase de leitura com a cabeça no lugar." },
        { name: "Estudo Reverso", price: "R$ 67", why: "Método para ler, reter e aplicar o que você estuda." }
      ]
    },
    foco: {
      icon: "◎",
      name: "Foco e estudos",
      short: "Foco",
      desc: "Blocos de concentração que crescem semana a semana, sem distração.",
      detailLabel: "Em que você quer focar?",
      detailPlaceholder: "Ex.: estudar para a prova / concurso",
      levels: [
        { id: "distraido", label: "Me distraio fácil", factor: 0.6 },
        { id: "medio", label: "Foco por uns 25 min", factor: 0.9 },
        { id: "bom", label: "Foco por 1 hora", factor: 1.25 },
        { id: "intenso", label: "Quero foco intenso", factor: 1.6 }
      ],
      offers: [
        { name: "Estudo Reverso", price: "R$ 67", why: "O método completo para transformar foco em resultado nos estudos." },
        { name: "Modo Caverna 21D", price: "R$ 29", why: "21 dias de imersão para quem quer foco intenso de verdade." },
        { name: "A Mente do Vencedor", price: "R$ 34,90", why: "Mentalidade para sustentar a disciplina quando a motivação some." }
      ]
    },
    curso: {
      icon: "✎",
      name: "Curso novo",
      short: "Curso novo",
      desc: "Um curso começado e terminado, aula a aula, no seu ritmo.",
      detailLabel: "Qual curso ou habilidade?",
      detailPlaceholder: "Ex.: inglês / Excel / programação",
      levels: [
        { id: "zero", label: "Começando do zero", factor: 0.7 },
        { id: "basico", label: "Sei o básico", factor: 1 },
        { id: "intermediario", label: "Já estou no meio", factor: 1.3 }
      ],
      offers: [
        { name: "Estudo Reverso", price: "R$ 67", why: "Aprenda qualquer curso mais rápido, retendo o conteúdo." }
      ]
    },
    hobby: {
      icon: "✿",
      name: "Hobby e criação",
      short: "Hobby",
      desc: "Tempo protegido toda semana para o que você ama fazer.",
      detailLabel: "Qual hobby você quer tirar do papel?",
      detailPlaceholder: "Ex.: fotografia / violão / desenho / cozinhar",
      levels: [
        { id: "sonho", label: "Ainda é só um sonho", factor: 0.7 },
        { id: "comecando", label: "Estou começando", factor: 1 },
        { id: "pratico", label: "Já pratico", factor: 1.3 }
      ],
      offers: [
        { name: "Foto de Milhões", price: "R$ 47,90", why: "Se o seu hobby é foto ou conteúdo, aprenda a fotografar com o celular como profissional." },
        { name: "Geladeira Inteligente", price: "R$ 29,90", why: "Se o seu hobby é cozinhar, organize a geladeira e nunca mais desperdice comida." },
        { name: "Casa em Ordem", price: "R$ 37,90", why: "Um canto organizado para o seu hobby caber na rotina." }
      ]
    },
    financeiro: {
      icon: "⬣",
      name: "Liberdade financeira",
      short: "Liberdade financeira",
      desc: "Sair do CLT ou construir renda própria, fase a fase, com missão diária concreta.",
      detailLabel: "O que você sabe fazer ou quer vender?",
      detailPlaceholder: "Ex.: bolos / design / aulas / serviços",
      levels: [
        { id: "clt", label: "Sou CLT", factor: 1 },
        { id: "autonomo", label: "Sou autônomo(a)", factor: 1.1 },
        { id: "sem-renda", label: "Estou sem renda", factor: 0.9 }
      ],
      offers: [
        { name: "Salário Sem Sumiço", price: "R$ 27,90", why: "Organize o dinheiro que entra e pare de ver o salário sumir." },
        { name: "Operação Nome Limpo", price: "R$ 39", why: "O caminho para sair das dívidas e limpar o nome." },
        { name: "Kit Negócio Organizado", price: "R$ 47", why: "Estruture seu negócio próprio com organização desde o primeiro cliente." }
      ]
    }
  };

  var FINANCE_PHASES = [
    {
      name: "Fase 1 · Organizar o dinheiro",
      tasks: [
        "Liste todos os gastos fixos do mês, sem esquecer nenhum",
        "Anote cada gasto de hoje, por menor que seja",
        "Cancele ou pause uma assinatura que você não usa",
        "Separe uma conta ou envelope só para a renda extra",
        "Some quanto entrou e quanto saiu nos últimos 30 dias",
        "Defina um valor fixo para guardar toda semana, mesmo pequeno",
        "Liste suas dívidas: valor, vencimento e juros de cada uma",
        "Escolha um vazamento de dinheiro para cortar esta semana"
      ]
    },
    {
      name: "Fase 2 · Construir uma oferta vendável",
      tasks: [
        "Escreva em uma frase o que você vende e para quem",
        "Liste 10 pessoas que poderiam precisar do que você oferece",
        "Monte um preço simples para a primeira versão da oferta",
        "Crie uma página ou perfil só para divulgar a oferta",
        "Peça opinião da oferta para 3 pessoas de confiança",
        "Prepare 3 fotos ou exemplos do seu trabalho",
        "Escreva a mensagem de apresentação da sua oferta",
        "Defina como o cliente paga e como você entrega"
      ]
    },
    {
      name: "Fase 3 · Primeiros clientes",
      tasks: [
        "Apresente sua oferta para 5 pessoas hoje",
        "Publique um conteúdo mostrando seu trabalho",
        "Responda todas as mensagens de interessados",
        "Ofereça uma primeira entrega com preço de entrada",
        "Peça indicação para quem já conhece seu trabalho",
        "Anote cada objeção que ouvir e prepare a resposta",
        "Faça follow-up com quem demonstrou interesse",
        "Entregue com capricho e peça um depoimento"
      ]
    },
    {
      name: "Fase 4 · Renda recorrente",
      tasks: [
        "Transforme clientes avulsos em plano mensal",
        "Revise seus preços com base no que já entregou",
        "Crie uma oferta complementar para clientes atuais",
        "Organize a agenda da semana por prioridade de renda",
        "Separe o dinheiro do negócio do dinheiro pessoal",
        "Anote o que mais vendeu e dobre o esforço nisso",
        "Peça depoimentos e publique as provas do seu trabalho",
        "Planeje o próximo degrau: mais clientes ou ticket maior"
      ]
    }
  ];

  window.MEM_DATA = { VITRINE: VITRINE, GOALS: GOALS, FINANCE_PHASES: FINANCE_PHASES };
})();
