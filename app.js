/* ===== EDITE AQUI ===== */
var CONFIG = {
  loja: "WL Esporte",
  cidade: "Avenida Tarquino Lopes, Posto Ferreira, sala 01 - Pinheiro-MA",
  whatsapp: "556284042528",              // DDI + DDD + número, só dígitos
  grupo: "https://chat.whatsapp.com/KEAR0wBQ5hCATAsuHaT7WE?s=sw&p=i&iam=2",
  misturar: true                         // true = mistura as marcas no catálogo; false = segue a ordem do produtos.json
};
var PRODUTOS = [];  // o catálogo fica no arquivo produtos.json
/* ====================== */

var brl = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); };
var wa = function(msg){ return "https://wa.me/" + CONFIG.whatsapp + (msg ? "?text=" + encodeURIComponent(msg) : ""); };

document.querySelectorAll("[data-store]").forEach(function(e){ e.textContent = CONFIG.loja; });
document.querySelectorAll("[data-city]").forEach(function(e){ e.textContent = CONFIG.cidade; });
document.querySelectorAll("[data-wa]").forEach(function(e){ e.href = wa("Olá! Vim pela página da loja e quero ver as chuteiras disponíveis."); });
document.querySelectorAll("[data-group]").forEach(function(e){ e.href = CONFIG.grupo; });

var tipos = ["Todos"];
var atual = "Todos";
var fEl = document.getElementById("filters"), gEl = document.getElementById("grid");

function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }

function renderFiltros(){
  fEl.hidden = tipos.length <= 2;
  fEl.innerHTML = tipos.map(function(t){
    return '<button class="chip" aria-pressed="' + (t===atual) + '" data-t="' + esc(t) + '">' + esc(t) + '</button>';
  }).join("");
  fEl.querySelectorAll("button").forEach(function(b){
    b.addEventListener("click", function(){ atual = b.getAttribute("data-t"); renderFiltros(); renderGrid(); });
  });
}
function misturar(l){
  if(!CONFIG.misturar) return l;
  var g = {}, ordem = [], out = [];
  l.forEach(function(p){ var m = String(p.marca).toLowerCase(); if(!g[m]){ g[m] = []; ordem.push(m); } g[m].push(p); });
  ordem.forEach(function(m, bi){ g[m].forEach(function(p, k){ out.push({p: p, key: (k + 0.5) / g[m].length, bi: bi}); }); });
  out.sort(function(a, b){ return a.key - b.key || a.bi - b.bi; });
  return out.map(function(o){ return o.p; });
}
function renderGrid(){
  var lista = misturar(PRODUTOS.filter(function(p){ return atual==="Todos" || p.tipo===atual; }));
  if(!lista.length){ gEl.innerHTML = '<p class="empty">Nenhum produto nesta categoria por enquanto.</p>'; return; }
  vis = lista;
  gEl.innerHTML = lista.map(function(p, i){
    var fundo = "linear-gradient(135deg,#00005E,#1A2FD0)";
    var nome = "Chuteira " + p.marca + " " + p.tipo;
    var msg = msgProduto(p);
    return '<article class="card">' +
      '<button type="button" class="thumb" data-i="' + i + '" aria-label="Ampliar foto" style="background:' + fundo + '">' +
        '<span class="tag">Ref. ' + refNum(p) + '</span>' +
        (p.foto ? '<img src="' + p.foto + '" alt="' + esc(nome) + '" loading="lazy">' : '<svg style="color:' + p.cor + '" viewBox="0 0 120 64" aria-hidden="true"><use href="#shoe"/></svg>') +
      '</button>' +
      '<div class="info">' +
        '<h3>' + esc(nome) + '</h3>' +
        '<div class="price"><strong>' + brl(p.preco) + '</strong>' + (p.de ? '<s>' + brl(p.de) + '</s>' : '') + '</div>' +
        '<a class="btn" href="' + wa(msg) + '" target="_blank" rel="noopener">Pedir no WhatsApp</a>' +
      '</div></article>';
  }).join("");
}
var vis = [], cur = 0;
function abs(u){ return new URL(u, location.href).href; }
function msgProduto(p){
  var nome = "Chuteira " + p.marca + " " + p.tipo;
  return "Olá! Tenho interesse na " + nome + " (Ref. " + refNum(p) + ")." + (p.foto ? "\nFoto: " + abs(p.foto) : "") + "\nTem no tamanho ___ ?";
}
var lb = document.getElementById("lb"), lbImg = document.getElementById("lb-img");
function abrir(i){
  cur = (i + vis.length) % vis.length;
  var p = vis[cur], nome = "Chuteira " + p.marca + " " + p.tipo;
  lbImg.src = p.foto || ""; lbImg.alt = nome; lbImg.style.display = p.foto ? "" : "none";
  document.getElementById("lb-t").textContent = nome + " · Ref. " + refNum(p);
  document.getElementById("lb-p").textContent = brl(p.preco);
  document.getElementById("lb-wa").href = wa(msgProduto(p));
  lb.hidden = false; document.body.style.overflow = "hidden";
}
function fechar(){ lb.hidden = true; document.body.style.overflow = ""; }
gEl.addEventListener("click", function(e){ var t = e.target.closest(".thumb"); if(t) abrir(+t.getAttribute("data-i")); });
lb.addEventListener("click", function(e){
  if(e.target === lb || e.target.closest(".lb-x")) fechar();
  else if(e.target.closest(".lb-prev")) abrir(cur - 1);
  else if(e.target.closest(".lb-next")) abrir(cur + 1);
});
document.addEventListener("keydown", function(e){
  if(lb.hidden) return;
  if(e.key === "Escape") fechar(); else if(e.key === "ArrowLeft") abrir(cur - 1); else if(e.key === "ArrowRight") abrir(cur + 1);
});
var tx = 0;
lb.addEventListener("touchstart", function(e){ tx = e.changedTouches[0].clientX; }, {passive: true});
lb.addEventListener("touchend", function(e){ var d = e.changedTouches[0].clientX - tx; if(Math.abs(d) > 60) abrir(cur + (d < 0 ? 1 : -1)); }, {passive: true});
function refNum(p){ return String(p.ref || (PRODUTOS.indexOf(p) + 1)).padStart(2, '0'); }
fetch("produtos.json", {cache: "no-cache"}).then(function(r){ return r.json(); }).then(function(d){
  PRODUTOS = d;
  tipos = ["Todos"].concat(PRODUTOS.map(function(p){ return p.tipo; }).filter(function(t, i, a){ return a.indexOf(t) === i; }));
  renderFiltros(); renderGrid();
}).catch(function(){
  gEl.innerHTML = '<p class="empty">Não foi possível carregar o catálogo agora. Chame a gente no WhatsApp.</p>';
});
