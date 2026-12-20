/* ============================================================
   CONFIGURAÇÃO DO RESTAURANTE — troque só este arquivo por cliente
   Ascensão Empreendedora · Cardápio Digital Premium (reutilizável)
   1) nome, slogan, bairro, horário
   2) whatsapp: DDI+DDD+número, só dígitos (ex.: 5581999999999)
   3) demoMode: true = mostra a prévia da mensagem (não envia nada)
                false = abre o WhatsApp do restaurante com o pedido
   4) itens: nome, descrição, preço, foto (URL), selos e adicionais
   ============================================================ */
window.CARDAPIO = {
  demoMode: true,
  restaurante: {
    nome: "BRASA",
    complemento: "Cozinha contemporânea",
    slogan: "Fogo baixo, sabor alto.",
    bairro: "Boa Viagem · Recife — PE",
    endereco: "Av. Conselheiro Aguiar, 0000 — Boa Viagem, Recife/PE",
    horario: "Ter a Dom · 11h30 às 22h30",
    abre: 11.5, fecha: 22.5, // para o selo Aberto/Fechado (hora decimal)
    whatsapp: "5581999999999",
    instagram: "@brasa.recife",
    taxaEntrega: 8.9,
    pedidoMinimo: 35,
    tempoEntrega: "35–50 min",
    promo: "Frete grátis em pedidos acima de R$ 120 · código BRASA120",
    freteGratisAcimaDe: 120
  },
  categorias: ["Entradas", "Principais", "Sobremesas", "Bebidas"],
  itens: [
    { id:"burrata", cat:"Entradas", nome:"Burrata & tomate confit", desc:"Burrata cremosa, tomate confit, pesto de manjericão e torrada de fermentação natural.", preco:46, foto:"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=640&q=80", selos:["Vegetariano"], extras:[{nome:"Torrada extra",preco:8},{nome:"Presunto cru",preco:16}] },
    { id:"tartare", cat:"Entradas", nome:"Tartare de filé", desc:"Filé picado na faca, gema curada, alcaparras, mostarda Dijon e chips de mandioca.", preco:58, foto:"https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=640&q=80", selos:["Mais pedido"], extras:[{nome:"Chips extra",preco:9}] },
    { id:"ceviche", cat:"Entradas", nome:"Ceviche de peixe branco", desc:"Peixe do dia, leite de tigre de maracujá, cebola roxa, coentro e milho crocante.", preco:52, foto:"https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=640&q=80", selos:["Leve"], extras:[{nome:"Pimenta dedo-de-moça",preco:0}] },
    { id:"ancho", cat:"Principais", nome:"Ancho na brasa", desc:"300 g de ancho maturado, manteiga de ervas, batata rústica e farofa de castanha.", preco:98, foto:"https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=640&q=80", selos:["Assinatura da casa"], extras:[{nome:"Molho chimichurri",preco:7},{nome:"Legumes na brasa",preco:18},{nome:"Arroz biro-biro",preco:16}] },
    { id:"risoto", cat:"Principais", nome:"Risoto de camarão", desc:"Arroz arbóreo, camarões salteados, limão-siciliano, parmesão e azeite de ervas.", preco:89, foto:"https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=640&q=80", selos:["Mais pedido"], extras:[{nome:"Camarão extra (4 un.)",preco:24},{nome:"Parmesão extra",preco:9}] },
    { id:"salmao", cat:"Principais", nome:"Salmão & purê de couve-flor", desc:"Salmão grelhado, purê sedoso de couve-flor, aspargos e beurre blanc.", preco:92, foto:"https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=640&q=80", selos:["Leve"], extras:[{nome:"Aspargos extra",preco:14}] },
    { id:"massa", cat:"Principais", nome:"Tagliatelle al pomodoro", desc:"Massa fresca da casa, molho de tomate San Marzano, burrata e manjericão.", preco:64, foto:"https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=640&q=80", selos:["Vegetariano"], extras:[{nome:"Burrata extra",preco:18},{nome:"Frango grelhado",preco:19}] },
    { id:"burger", cat:"Principais", nome:"Brasa Burger", desc:"Blend 180 g na brasa, queijo coalho, maionese defumada e brioche da casa. Acompanha fritas.", preco:49, foto:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=640&q=80", selos:[], extras:[{nome:"Bacon crocante",preco:9},{nome:"Ovo caipira",preco:6},{nome:"Fritas extra",preco:14}] },
    { id:"cheesecake", cat:"Sobremesas", nome:"Cheesecake de frutas vermelhas", desc:"Base crocante de castanha, creme leve e calda artesanal de frutas vermelhas.", preco:32, foto:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=640&q=80", selos:["Mais pedido"], extras:[{nome:"Sorvete de baunilha",preco:12}] },
    { id:"brownie", cat:"Sobremesas", nome:"Brownie & flor de sal", desc:"Brownie de chocolate 70%, caramelo salgado e sorvete de creme.", preco:34, foto:"https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=640&q=80", selos:[], extras:[{nome:"Sorvete extra",preco:12}] },
    { id:"suco", cat:"Bebidas", nome:"Suco de maracujá & hortelã", desc:"Natural, feito na hora. 400 ml.", preco:16, foto:"https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=640&q=80", selos:["Natural"], extras:[{nome:"Sem açúcar",preco:0}] },
    { id:"soda", cat:"Bebidas", nome:"Soda italiana de maçã verde", desc:"Xarope artesanal, água gaseificada e limão. 400 ml.", preco:18, foto:"https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=640&q=80", selos:[], extras:[] },
    { id:"agua", cat:"Bebidas", nome:"Água mineral com gás", desc:"Garrafa 500 ml, gelada.", preco:8, foto:"", selos:[], extras:[] }
  ]
};
