(function(){
"use strict";
var C = window.CARDAPIO, R = C.restaurante;
var $ = function(id){ return document.getElementById(id); };
var money = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); };
var esc = function(s){ return String(s||"").replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

/* ---------- cabeçalho / infos ---------- */
document.title = R.nome + " — Cardápio Digital" + (C.demoMode ? " · Demonstração Ascensão" : "");
$("brandName").textContent = R.nome.split("").join(" ");
$("brandNote").textContent = R.complemento + " · Recife";
$("heroCaption").textContent = R.bairro;
$("promoBar").textContent = R.promo || "";
$("metaTime").textContent = "Entrega " + R.tempoEntrega;
$("metaFee").textContent = "Taxa " + money(R.taxaEntrega) + " · mínimo " + money(R.pedidoMinimo);
$("infoName").textContent = R.nome;
$("infoAddr").textContent = R.endereco;
$("infoHours").textContent = R.horario;
$("infoInsta").textContent = R.instagram || "";
if(!C.demoMode){ $("demoBar").style.display = "none"; }
$("demoNote").hidden = !C.demoMode;

function statusAberto(){
  var now = new Date(), h = now.getHours() + now.getMinutes()/60, el = $("openStatus");
  var aberto = h >= R.abre && h < R.fecha;
  el.textContent = aberto ? "● Aberto agora · " + R.horario : "● Fechado agora · " + R.horario;
  el.className = "status " + (aberto ? "open" : "closed");
}
statusAberto(); setInterval(statusAberto, 60000);

/* ---------- cardápio ---------- */
var categoriaAtiva = "Todos", busca = "";
var chipsEl = $("chips");
["Todos"].concat(C.categorias).forEach(function(cat){
  var b = document.createElement("button");
  b.type = "button"; b.className = "chip" + (cat === "Todos" ? " active" : "");
  b.textContent = cat; b.setAttribute("role","tab");
  b.onclick = function(){
    categoriaAtiva = cat;
    chipsEl.querySelectorAll(".chip").forEach(function(x){ x.classList.toggle("active", x === b); });
    renderMenu();
  };
  chipsEl.appendChild(b);
});
$("searchInput").addEventListener("input", function(e){ busca = e.target.value.trim().toLowerCase(); renderMenu(); });

function renderMenu(){
  var html = "", algum = false;
  C.categorias.forEach(function(cat){
    if(categoriaAtiva !== "Todos" && categoriaAtiva !== cat) return;
    var itens = C.itens.filter(function(i){
      return i.cat === cat && (!busca ||
        (i.nome + " " + i.desc).toLowerCase().indexOf(busca) !== -1);
    });
    if(!itens.length) return;
    algum = true;
    html += '<div class="cat-title reveal in"><h2>' + esc(cat) + '</h2></div>';
    itens.forEach(function(i){
      var badges = (i.selos||[]).map(function(s){ return '<span class="badge">' + esc(s) + '</span>'; }).join("");
      var foto = i.foto
        ? '<img src="' + esc(i.foto) + '" alt="' + esc(i.nome) + '" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;no-photo&quot;>' + esc(i.nome.charAt(0)) + '</span>\'">'
        : '<span class="no-photo">' + esc(i.nome.charAt(0)) + '</span>';
      html += '<button type="button" class="item reveal in" data-item="' + esc(i.id) + '">' +
        '<span>' + (badges ? '<span class="badges">' + badges + '</span>' : '') +
        '<h3>' + esc(i.nome) + '</h3><span class="desc" style="display:block">' + esc(i.desc) + '</span>' +
        '<span class="price">' + money(i.preco) + '</span><span class="add-hint">Adicionar +</span></span>' +
        foto + '</button>';
    });
  });
  $("menuList").innerHTML = html;
  $("emptyState").hidden = algum;
  $("menuList").querySelectorAll("[data-item]").forEach(function(el){
    el.onclick = function(){ abrirItem(el.getAttribute("data-item")); };
  });
}

/* ---------- carrinho ---------- */
var cart = [];
try { cart = JSON.parse(localStorage.getItem("cardapio-cart") || "[]"); } catch(e){ cart = []; }
var modo = "entrega";

function salvar(){ try{ localStorage.setItem("cardapio-cart", JSON.stringify(cart)); }catch(e){} }
function subtotal(){ return cart.reduce(function(s,l){ return s + l.total; }, 0); }
function taxa(){
  if(modo === "retirada" || !cart.length) return 0;
  return subtotal() >= R.freteGratisAcimaDe ? 0 : R.taxaEntrega;
}
function qtdTotal(){ return cart.reduce(function(s,l){ return s + l.qtd; }, 0); }

function renderCart(){
  var n = qtdTotal();
  $("cartCountTop").textContent = n;
  $("cartBar").hidden = n === 0;
  $("cartBarLabel").textContent = "Ver pedido · " + n + (n === 1 ? " item" : " itens");
  $("cartBarTotal").textContent = money(subtotal() + taxa());

  $("cartEmpty").style.display = cart.length ? "none" : "block";
  $("checkoutForm").style.display = cart.length ? "block" : "none";
  $("cartItems").innerHTML = cart.map(function(l, idx){
    var det = [];
    if(l.extras.length) det.push(l.extras.map(function(x){ return x.nome; }).join(", "));
    if(l.nota) det.push("“" + l.nota + "”");
    return '<div class="cart-line"><div><strong>' + esc(l.nome) + '</strong>' +
      (det.length ? '<div class="line-desc">' + esc(det.join(" · ")) + '</div>' : '') +
      '<div class="line-qty" style="margin-top:.5rem">' +
      '<button type="button" data-dec="' + idx + '" aria-label="Diminuir">−</button><span>' + l.qtd + '</span>' +
      '<button type="button" data-inc="' + idx + '" aria-label="Aumentar">+</button></div></div>' +
      '<span class="line-price">' + money(l.total) + '</span></div>';
  }).join("");
  $("cartItems").querySelectorAll("[data-inc]").forEach(function(b){
    b.onclick = function(){ var l = cart[+b.getAttribute("data-inc")]; l.qtd++; l.total = l.unit * l.qtd; salvar(); renderCart(); };
  });
  $("cartItems").querySelectorAll("[data-dec]").forEach(function(b){
    b.onclick = function(){
      var i = +b.getAttribute("data-dec"), l = cart[i];
      l.qtd--; if(l.qtd <= 0) cart.splice(i,1); else l.total = l.unit * l.qtd;
      salvar(); renderCart();
    };
  });

  var sub = subtotal(), fee = taxa();
  $("tSub").textContent = money(sub);
  $("tFeeLabel").textContent = modo === "retirada" ? "Retirada no local" : "Entrega";
  $("tFee").textContent = fee === 0 ? "Grátis" : money(fee);
  $("tTotal").textContent = money(sub + fee);
  var falta = R.pedidoMinimo - sub;
  $("minNote").textContent = (cart.length && falta > 0)
    ? "Pedido mínimo de " + money(R.pedidoMinimo) + " — faltam " + money(falta) + "." : "";
  $("sendOrder").disabled = !cart.length || falta > 0;
}

/* ---------- modal do item ---------- */
var itemAtual = null, qtdAtual = 1;
function extrasSelecionados(){
  return Array.prototype.slice.call(document.querySelectorAll("#itemExtras input:checked"))
    .map(function(inp){ return { nome: inp.getAttribute("data-nome"), preco: +inp.getAttribute("data-preco") }; });
}
function atualizarAdd(){
  var unit = itemAtual.preco + extrasSelecionados().reduce(function(s,x){ return s + x.preco; }, 0);
  $("qtyVal").textContent = qtdAtual;
  $("addTotal").textContent = money(unit * qtdAtual);
}
function abrirItem(id){
  itemAtual = C.itens.filter(function(i){ return i.id === id; })[0];
  if(!itemAtual) return;
  qtdAtual = 1;
  $("itemCat").textContent = itemAtual.cat;
  $("itemName").textContent = itemAtual.nome;
  $("itemDesc").textContent = itemAtual.desc;
  $("itemNote").value = "";
  var fig = $("itemFigure"), img = $("itemImg");
  if(itemAtual.foto){ fig.style.display = "block"; img.src = itemAtual.foto; img.alt = itemAtual.nome; }
  else fig.style.display = "none";
  $("itemExtras").innerHTML = (itemAtual.extras && itemAtual.extras.length)
    ? '<p class="eyebrow" style="margin:1.2rem 0 .2rem">Adicionais</p>' + itemAtual.extras.map(function(x){
        return '<label class="extra"><span>' + esc(x.nome) +
          (x.preco ? ' <small>+ ' + money(x.preco) + '</small>' : ' <small>grátis</small>') +
          '</span><input type="checkbox" data-nome="' + esc(x.nome) + '" data-preco="' + x.preco + '"></label>';
      }).join("")
    : "";
  $("itemExtras").querySelectorAll("input").forEach(function(inp){ inp.onchange = atualizarAdd; });
  atualizarAdd();
  mostrar("itemOverlay");
}
$("qtyMinus").onclick = function(){ if(qtdAtual > 1){ qtdAtual--; atualizarAdd(); } };
$("qtyPlus").onclick = function(){ qtdAtual++; atualizarAdd(); };
$("addItem").onclick = function(){
  var extras = extrasSelecionados();
  var unit = itemAtual.preco + extras.reduce(function(s,x){ return s + x.preco; }, 0);
  cart.push({ id:itemAtual.id, nome:itemAtual.nome, extras:extras,
    nota:$("itemNote").value.trim(), qtd:qtdAtual, unit:unit, total:unit*qtdAtual });
  salvar(); renderCart(); fechar("itemOverlay");
  toast(itemAtual.nome + " adicionado ao pedido ✓");
};

/* ---------- overlays / toast ---------- */
function mostrar(id){ $(id).hidden = false; document.body.style.overflow = "hidden"; }
function fechar(id){ $(id).hidden = true; document.body.style.overflow = ""; }
document.querySelectorAll(".overlay").forEach(function(ov){
  ov.addEventListener("click", function(e){ if(e.target === ov) fechar(ov.id); });
  ov.querySelectorAll("[data-close]").forEach(function(b){ b.onclick = function(){ fechar(ov.id); }; });
});
document.addEventListener("keydown", function(e){
  if(e.key === "Escape") document.querySelectorAll(".overlay:not([hidden])").forEach(function(ov){ fechar(ov.id); });
});
var toastTimer;
function toast(msg){
  var t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
$("cartBar").onclick = function(){ renderCart(); mostrar("cartOverlay"); };
$("openCartTop").onclick = function(){ renderCart(); mostrar("cartOverlay"); };

/* ---------- checkout ---------- */
document.querySelectorAll(".segmented button").forEach(function(b){
  b.onclick = function(){
    modo = b.getAttribute("data-mode");
    document.querySelectorAll(".segmented button").forEach(function(x){ x.classList.toggle("active", x === b); });
    $("addrField").style.display = modo === "entrega" ? "block" : "none";
    renderCart();
  };
});
$("payMethod").onchange = function(e){ $("changeField").hidden = e.target.value !== "Dinheiro"; };

function montarMensagem(){
  var nome = $("custName").value.trim(), linhas = [];
  linhas.push("Olá, " + R.nome + "! Quero fazer um pedido pelo cardápio digital:");
  linhas.push("");
  cart.forEach(function(l){
    linhas.push(l.qtd + "x " + l.nome + " — " + money(l.total));
    l.extras.forEach(function(x){ linhas.push("   + " + x.nome + (x.preco ? " (" + money(x.preco) + ")" : "")); });
    if(l.nota) linhas.push("   Obs.: " + l.nota);
  });
  linhas.push("");
  linhas.push("Subtotal: " + money(subtotal()));
  linhas.push((modo === "entrega" ? "Entrega: " : "Retirada: ") + (taxa() === 0 ? "grátis" : money(taxa())));
  linhas.push("*Total: " + money(subtotal() + taxa()) + "*");
  linhas.push("");
  if(nome) linhas.push("Nome: " + nome);
  if(modo === "entrega") linhas.push("Endereço: " + $("custAddr").value.trim());
  else linhas.push("Vou retirar no local.");
  var pag = $("payMethod").value;
  linhas.push("Pagamento: " + pag + (pag === "Dinheiro" && $("custChange").value.trim()
    ? " (troco para R$ " + $("custChange").value.trim() + ")" : ""));
  if($("orderNote").value.trim()) linhas.push("Observação: " + $("orderNote").value.trim());
  return linhas.join("\n");
}

$("sendOrder").onclick = function(){
  if(!$("custName").value.trim()){ toast("Informe seu nome para enviar."); $("custName").focus(); return; }
  if(modo === "entrega" && !$("custAddr").value.trim()){ toast("Informe o endereço de entrega."); $("custAddr").focus(); return; }
  var msg = montarMensagem();
  if(C.demoMode){
    $("previewText").textContent = msg;
    fechar("cartOverlay"); mostrar("previewOverlay");
  } else {
    window.open("https://wa.me/" + R.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
  }
};
$("copyPreview").onclick = function(){
  var txt = $("previewText").textContent;
  if(navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ toast("Mensagem copiada ✓"); });
  else toast("Selecione o texto para copiar.");
};

/* ---------- reveals ---------- */
var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add("in"); });
},{threshold:.12}) : null;
document.querySelectorAll(".how,.info,.steps li").forEach(function(el){
  el.classList.add("reveal"); if(io) io.observe(el); else el.classList.add("in");
});

renderMenu(); renderCart();
})();
