const PRODUTOS = [
  { slug:'operacao-nome-limpo', nome:'Operação Nome Limpo', cat:'dinheiro', catNome:'Dinheiro', preco:'R$ 39', destaque:true,
    desc:'Entenda sua negativação, negocie com segurança e evite golpes: Serasa, SPC, prescrição e passo a passo.',
    link:'https://go.hotmart.com/U108924482A' },
  { slug:'salario-sem-sumico', nome:'Salário Sem Sumiço', cat:'dinheiro', catNome:'Dinheiro', preco:'R$ 27,90', destaque:true,
    desc:'Descubra para onde seu salário vai: vazamentos no Pix, envelopes digitais e quanto você pode gastar por dia.',
    link:'https://go.hotmart.com/T108923849O' },
  { slug:'foto-de-milhoes', nome:'Foto de Milhões com Seu Celular', cat:'negocio', catNome:'Negócio & mídia', preco:'R$ 47,90', destaque:true,
    desc:'Luz, composição e edição gratuita para suas fotos parecerem profissionais, só com o celular que você já tem.',
    link:'https://go.hotmart.com/D108924677G' },
  { slug:'estudo-reverso', nome:'Estudo Reverso: Passe Sem Decorar Tudo', cat:'estudo', catNome:'Estudo & carreira', preco:'R$ 67', destaque:true,
    desc:'Estude pelas questões: índice de remissão, caderno de erros e revisão 1-7-30 para fixar de verdade.',
    link:'https://go.hotmart.com/L108924297X' },
  { slug:'modo-caverna-21d', nome:'Modo Caverna 21D', cat:'vida', catNome:'Vida prática', preco:'R$ 29',
    desc:'21 dias para reduzir o tempo de tela e recuperar foco, com plano diário simples e sem radicalismo.',
    link:'https://go.hotmart.com/Y108923590H' },
  { slug:'geladeira-inteligente', nome:'Geladeira Inteligente', cat:'vida', catNome:'Vida prática', preco:'R$ 29,90',
    desc:'Estoque, validade e lista de compras sob controle para parar de jogar comida (e dinheiro) fora.',
    link:'https://go.hotmart.com/Y108923665C' },
  { slug:'do-sofa-aos-5km', nome:'Do Sofá aos 5km Sem Morrer', cat:'vida', catNome:'Vida prática', preco:'R$ 37',
    desc:'Plano de 8 semanas, 24 treinos de caminhada e corrida, para sair do sofá no seu ritmo.',
    link:'https://go.hotmart.com/P108923726Q' },
  { slug:'casa-em-ordem', nome:'Casa em Ordem, Sem Faxina Infinita', cat:'vida', catNome:'Vida prática', preco:'R$ 37,90',
    desc:'Rotina de 15 minutos por dia, zonas da casa e destralhe em 7 dias. Casa em ordem sem fim de semana perdido.',
    link:'https://go.hotmart.com/M108924148K' },
  { slug:'radar-anti-cilada', nome:'Radar Anti-Cilada', cat:'dinheiro', catNome:'Dinheiro', preco:'R$ 47',
    desc:'Antes de dar lance em leilão de imóvel: edital, matrícula, dívidas, custo total e teto de lance.',
    link:'https://go.hotmart.com/S108924004O' },
  { slug:'a-mente-do-vencedor', nome:'A Mente do Vencedor', cat:'estudo', catNome:'Estudo & carreira', preco:'R$ 34,90',
    desc:'O livro para sair da procrastinação e construir hábitos que duram, sem motivação vazia.',
    link:'https://go.hotmart.com/B82943383C' },
  { slug:'meu-planner-oab', nome:'Meu Planner OAB', cat:'estudo', catNome:'Estudo & carreira', preco:'R$ 97',
    desc:'Sistema de estudo reverso para a 1ª fase: 1.509 questões FGV comentadas + 100 inéditas, com simulados.',
    link:'https://go.hotmart.com/I103620756P' },
  { slug:'kit-negocio-organizado', nome:'Kit Negócio Organizado', cat:'negocio', catNome:'Negócio & mídia', preco:'R$ 47',
    desc:'Para quem vende pelo WhatsApp: clientes, orçamentos, serviços e recebimentos numa planilha só.',
    link:'https://go.hotmart.com/I108920930O' },
  { slug:'bastidor-pronto', nome:'Bastidor Pronto', cat:'negocio', catNome:'Negócio & mídia', preco:'R$ 197',
    desc:'Escalas, checklist e roteiro do culto para a igreja inteira: da recepção à transmissão.',
    link:'https://go.hotmart.com/S108923478O' },
];

function card(p) {
  return `<article class="card" data-cat="${p.cat}">
    <a href="${p.link}" target="_blank" rel="noopener"><img src="../capas/${p.slug}.jpg" alt="Capa de ${p.nome}" loading="lazy" width="800" height="800"></a>
    <div class="card-corpo">
      <span class="card-cat">${p.catNome}</span>
      <h3>${p.nome}</h3>
      <p>${p.desc}</p>
      <div class="card-rodape">
        <span class="preco">${p.preco}<small>acesso imediato</small></span>
        <a class="btn btn-gold" href="${p.link}" target="_blank" rel="noopener">Quero este</a>
      </div>
    </div>
  </article>`;
}

document.getElementById('grid-destaques').innerHTML = PRODUTOS.filter(p => p.destaque).map(card).join('');
document.getElementById('grid-todos').innerHTML = PRODUTOS.map(card).join('');

document.querySelectorAll('.filtro').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtro').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    const cat = btn.dataset.cat;
    let visiveis = 0;
    document.querySelectorAll('#grid-todos .card').forEach(c => {
      const mostrar = cat === 'todos' || c.dataset.cat === cat;
      c.style.display = mostrar ? '' : 'none';
      if (mostrar) visiveis++;
    });
    document.getElementById('vazio').hidden = visiveis > 0;
  });
});
