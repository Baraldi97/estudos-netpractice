/* topo.js: desenhos animados para as cenas das aulas.

   NP.Topo.criar(container, def) desenha uma topologia em SVG e devolve uma API
   para destacar máquinas e fios e mover um pacote salto a salto.
     def = { largura, altura, rotulo,
             nos: [{id, tipo:'host'|'router'|'switch'|'internet', nome, x, y, sub}],
             enlaces: [[idA, idB, rotulo?]] }   rotulo: texto sobre o fio (a sub-rede, por exemplo)
     api.no(id, classes)      classes extras: 'ativo', 'ok', 'falha', 'pista'
     api.enlace(a, b, classes) classes extras: 'ativo', 'falha'
     api.sub(id, texto)        texto abaixo do nome (um IP, por exemplo; \n quebra a linha)
     api.selo(id, texto, cls)  selo acima da máquina ('ok' ou 'falha'); texto vazio apaga
     api.pacote(id, cls)       move o pacote até a máquina; null esconde
     api.balao(id, texto, cls) balão de fala ao lado da máquina ('ok' ou 'falha'); texto vazio apaga.
                               Posição pelo campo balao do nó: 'acima', 'abaixo', 'esquerda', 'direita' (combináveis)
     api.rotuloEnlace(a, b, texto, cls)  troca o texto sobre o fio
     api.limpar()              volta ao estado inicial
   Pensada para passo(n) do player: cada chamada define o estado inteiro.

   NP.Topo.regua(container, {de, ate, blocos:[{ini, fim, rotulo, cls}], marcas:[{v, rotulo}],
                             chave:{ini, fim, rotulo}, ticks:[...]})
   desenha a régua de um octeto (0 a 255) com blocos coloridos. HTML puro,
   para continuar legível no celular. */
(function (g) {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";

  function s(tag, attrs, pai) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }

  /* texto com quebras de linha (\n) vira uma tspan por linha */
  function escreverSub(el, texto) {
    while (el.firstChild) el.removeChild(el.firstChild);
    String(texto || "").split("\n").forEach(function (linha, i) {
      var t = s("tspan", { x: el.getAttribute("x"), dy: i ? "1.15em" : 0 }, el);
      t.textContent = linha;
    });
  }

  function criar(container, def) {
    var W = def.largura || 520, H = def.altura || 200;
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, class: "topo-svg", role: "img", "aria-label": def.rotulo || "Topologia da rede" });
    var gEnl = s("g", {}, svg), gNos = s("g", {}, svg), gPac = s("g", {}, svg);
    var nos = {}, enlaces = {}, rotEnl = {};
    var gBal = null;

    function chave(a, b) { return a < b ? a + "|" + b : b + "|" + a; }
    def.nos.forEach(function (n) { nos[n.id] = { def: n }; });
    def.enlaces.forEach(function (e) {
      var a = nos[e[0]].def, b = nos[e[1]].def;
      enlaces[chave(e[0], e[1])] = s("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "tenl" }, gEnl);
      if (e[2]) {
        var t = s("text", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 9, "text-anchor": "middle", class: "rotulo-enl" }, gEnl);
        t.textContent = e[2];
        rotEnl[chave(e[0], e[1])] = { el: t, orig: e[2] };
      }
    });
    def.nos.forEach(function (n) {
      var gr = s("g", { class: "tno " + n.tipo }, gNos);
      if (n.tipo === "router") s("circle", { cx: n.x, cy: n.y, r: 17, class: "forma" }, gr);
      else if (n.tipo === "switch") s("rect", { x: n.x - 34, y: n.y - 14, width: 68, height: 28, rx: 3, class: "forma" }, gr);
      else if (n.tipo === "internet") s("ellipse", { cx: n.x, cy: n.y, rx: 50, ry: 22, class: "forma" }, gr);
      else s("rect", { x: n.x - 15, y: n.y - 15, width: 30, height: 30, rx: 3, class: "forma" }, gr);
      var dentro = n.tipo === "internet" || n.tipo === "switch";
      var nome = s("text", { x: n.x, y: dentro ? n.y + 6 : n.y + 38, "text-anchor": "middle", class: "nome" }, gr);
      nome.textContent = n.nome;
      var sub = s("text", { x: n.x, y: dentro ? n.y + 44 : n.y + 58, "text-anchor": "middle", class: "sub" }, gr);
      escreverSub(sub, n.sub);
      var selo = s("text", { x: n.x, y: n.y - 26, "text-anchor": "middle", class: "selo" }, gr);
      nos[n.id].g = gr; nos[n.id].sub = sub; nos[n.id].selo = selo;
    });
    var pac = s("circle", { cx: 0, cy: 0, r: 7, class: "pacote" }, gPac);
    gBal = s("g", {}, svg);
    def.nos.forEach(function (n) {
      var gb = s("g", { class: "balao" }, gBal);
      var op = String(n.balao || "");
      var acima = op.indexOf("abaixo") < 0 && (n.y > 60 || op.indexOf("acima") >= 0);
      var lado = op.indexOf("esquerda") >= 0 ? "end" : op.indexOf("direita") >= 0 ? "start" : "middle";
      var dx = lado === "end" ? -24 : lado === "start" ? 24 : 0;
      var nl = n.sub ? String(n.sub).split("\n").length : 0;
      var dentro = n.tipo === "internet" || n.tipo === "switch";
      var baixo = dentro ? n.y + 44 + nl * 17 + 4 : n.y + 62 + nl * 17;
      var t = s("text", { x: n.x + dx, y: acima ? n.y - 44 : baixo, "text-anchor": lado }, gb);
      nos[n.id].bal = { g: gb, t: t };
    });
    pac.style.opacity = "0";
    container.appendChild(svg);

    var api = {
      svg: svg,
      no: function (id, classes) {
        var n = nos[id];
        n.g.setAttribute("class", "tno " + n.def.tipo + (classes ? " " + classes : ""));
      },
      enlace: function (a, b, classes) {
        var e = enlaces[chave(a, b)];
        if (e) e.setAttribute("class", "tenl" + (classes ? " " + classes : ""));
      },
      sub: function (id, texto) { escreverSub(nos[id].sub, texto); },
      selo: function (id, texto, cls) {
        var e = nos[id].selo;
        e.textContent = texto || "";
        e.setAttribute("class", "selo" + (cls ? " " + cls : ""));
      },
      pacote: function (id, cls) {
        if (!id) { pac.style.opacity = "0"; return; }
        var n = nos[id].def;
        var dy = n.tipo === "internet" ? -22 : n.tipo === "switch" ? -14 : -16;
        pac.setAttribute("class", "pacote" + (cls ? " " + cls : ""));
        pac.style.transform = "translate(" + n.x + "px," + (n.y + dy) + "px)";
        pac.style.opacity = "1";
      },
      balao: function (id, texto, cls) {
        var b = nos[id].bal;
        b.t.textContent = texto || "";
        b.g.setAttribute("class", "balao" + (texto ? " on" : "") + (cls ? " " + cls : ""));
      },
      rotuloEnlace: function (a, b, texto, cls) {
        var r = rotEnl[chave(a, b)];
        if (!r) return;
        r.el.textContent = texto == null ? r.orig : texto;
        r.el.setAttribute("class", "rotulo-enl" + (cls ? " " + cls : ""));
      },
      limpar: function () {
        Object.keys(nos).forEach(function (id) { api.no(id); api.selo(id, ""); api.sub(id, nos[id].def.sub); api.balao(id, ""); });
        Object.keys(rotEnl).forEach(function (k) { rotEnl[k].el.textContent = rotEnl[k].orig; rotEnl[k].el.setAttribute("class", "rotulo-enl"); });
        Object.keys(enlaces).forEach(function (k) { enlaces[k].setAttribute("class", "tenl"); });
        api.pacote(null);
      }
    };
    return api;
  }

  function regua(container, op) {
    var de = op.de || 0, ate = op.ate || 256, larg = ate - de;
    function pct(v) { return (100 * (v - de) / larg) + "%"; }
    var html = "<div class='regua'>";
    if (op.chave) {
      html += "<div class='regua-chave' style='left:" + pct(op.chave.ini) + ";width:" + (100 * (op.chave.fim + 1 - op.chave.ini) / larg) + "%'><span>" + op.chave.rotulo + "</span></div>";
    }
    html += "<div class='regua-trilho'>";
    (op.blocos || []).forEach(function (b) {
      html += "<div class='regua-bloco " + (b.cls || "") + "' style='left:" + pct(b.ini) + ";width:" + (100 * (b.fim + 1 - b.ini) / larg) + "%'>" +
        (b.rotulo ? "<span>" + b.rotulo + "</span>" : "") + "</div>";
    });
    (op.marcas || []).forEach(function (m) {
      html += "<div class='regua-marca' style='left:" + pct(m.v + 0.5) + "'><span>" + m.rotulo + "</span></div>";
    });
    html += "</div><div class='regua-ticks'>";
    (op.ticks || []).forEach(function (t) {
      var lado = t <= de ? "left:0;transform:none" : t >= ate - 1 ? "right:0;transform:none" : "left:" + pct(t);
      html += "<span style='" + lado + "'>" + t + "</span>";
    });
    html += "</div></div>";
    container.innerHTML = html;
  }

  g.NP = g.NP || {};
  g.NP.Topo = { criar: criar, regua: regua };
})(window);
