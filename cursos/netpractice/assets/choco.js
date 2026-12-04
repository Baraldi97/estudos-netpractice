/* choco.js: a "barra de chocolate" do último octeto (0 a 255), 16 quadradinhos por linha.
   A máscara é a faca: cortar(tam) separa a barra em pedaços de tam endereços, com
   animação. Pedaços alinhados são sempre retângulos (linhas inteiras quando tam >= 16,
   um trecho de linha quando tam < 16), então dá para contornar cada pedaço.

   NP.Choco.criar(container, op) -> api
     op = { base: "203.0.113.", linhas: [ini, fim) (padrão [0, 16]), rotulo, aoClicar(v) }
     api.cortar(tam)                  faca: 256 = barra inteira
     api.cel(v | [ini, fim], cls)     classes: rede, host, bc, marcado, prox, erro, apagado, ok, usado
     api.num(v, texto)                número dentro do quadradinho ('' apaga)
     api.pedacos([{ini, tam, cls}])   contornos (cls: '', 'ok', 'erro', 'fraco'); redesenha só o que mudou
     api.marca(v, texto)              ponteiro acima do quadradinho; null esconde
     api.cortes(bool)                 destaca os rótulos de linha que são começo de pedaço
     api.limpar()                     barra inteira, sem cor, sem contorno, sem ponteiro
     api.estado({tam, cortes, cels:[[x, cls]], nums:[[v, txt]], pedacos:[...], marca:[v, txt]})
                                      define tudo de uma vez (o que não vier volta ao neutro);
                                      só anima o que mudou. É o jeito certo de usar em passo(n).
   Pensada para passo(n): cada chamada define o estado, as transições cuidam da animação.

   NP.Choco.laboratorio(container) monta o laboratório interativo (explorar e modo desafio). */
(function (g) {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";
  var CW = 26, CH = 17, GX = 7, GY = 8, L = 40, T = 26;

  function s(tag, attrs, pai) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function faixa(x) { if (Array.isArray(x)) { var o = []; for (var i = x[0]; i <= x[1]; i++) o.push(i); return o; } return [x]; }

  function criar(container, op) {
    op = op || {};
    var lin = op.linhas || [0, 16], r0 = lin[0], nr = lin[1] - lin[0];
    var W = L + 16 * CW + 3 * GX + 6;
    var Hmax = T + nr * CH + (nr - 1) * GY + 8;
    var svg = s("svg", { viewBox: "0 0 " + W + " " + Hmax, class: "choco-svg", role: "img", "aria-label": op.rotulo || "Barra de chocolate do último octeto" });
    var gRot = s("g", {}, svg), gCel = s("g", {}, svg), gNum = s("g", {}, svg), gPed = s("g", {}, svg), gMar = s("g", {}, svg);
    var cels = {}, nums = {}, rots = {}, tam = 256, peds = {};
    var v0 = r0 * 16, v1 = lin[1] * 16 - 1;

    function pos(v) {
      var row = v >> 4, col = v & 15, x = L + col * CW, y = T + (row - r0) * CH;
      if (tam < 16) x += Math.floor(col / tam) * GX;
      else if (tam < 256) { var k = tam / 16; y += (Math.floor(row / k) - Math.floor(r0 / k)) * GY; }
      return { x: x, y: y };
    }
    for (var v = v0; v <= v1; v++) {
      (function (v) {
        var r = s("rect", { x: 0, y: 0, width: CW - 2, height: CH - 2, rx: 2, class: "cq" }, gCel);
        r.setAttribute("data-v", v);
        if (op.aoClicar) {
          r.classList.add("clicavel");
          r.addEventListener("click", function () { op.aoClicar(v); });
        }
        cels[v] = r;
        var t = s("text", { x: (CW - 2) / 2, y: CH / 2 + 2, "text-anchor": "middle", class: "cq-num" }, gNum);
        nums[v] = t;
      })(v);
    }
    for (var row = r0; row < lin[1]; row++) {
      var t = s("text", { x: L - 6, y: CH / 2 + 3, "text-anchor": "end", class: "cq-rot" }, gRot);
      t.textContent = (op.base ? "." : "") + row * 16;
      rots[row] = t;
    }
    var marca = s("g", { class: "cq-marca" }, gMar);
    s("path", { d: "M -6 -9 L 6 -9 L 0 -1 Z" }, marca);
    var marcaTxt = s("text", { x: 0, y: -12, "text-anchor": "middle" }, marca);
    marca.style.opacity = "0";
    container.appendChild(svg);

    function layout() {
      var maxY = 0;
      for (var v = v0; v <= v1; v++) {
        var p = pos(v);
        cels[v].style.transform = "translate(" + p.x + "px," + p.y + "px)";
        nums[v].style.transform = "translate(" + p.x + "px," + p.y + "px)";
        maxY = Math.max(maxY, p.y + CH);
      }
      for (var row = r0; row < lin[1]; row++) rots[row].style.transform = "translate(0px," + pos(row * 16).y + "px)";
      svg.setAttribute("viewBox", "0 0 " + W + " " + (maxY + 6));
      Object.keys(peds).forEach(function (k) { posPed(peds[k]); });
      if (marca.__v != null) posMarca();
    }
    function posPed(p) {
      var a = pos(Math.max(p.ini, v0)), b = pos(Math.min(p.ini + p.tam - 1, v1));
      var x = a.x - 2, y = a.y - 2, w = b.x + CW - a.x + 2, h = b.y + CH - a.y + 2;
      if (p.tam >= 16) { x = L - 2; w = 16 * CW + 2 + (tam < 16 ? 3 * GX : 0); }
      p.el.setAttribute("x", x); p.el.setAttribute("y", y);
      p.el.setAttribute("width", w); p.el.setAttribute("height", h);
    }
    function posMarca() {
      var p = pos(marca.__v);
      marca.style.transform = "translate(" + (p.x + (CW - 2) / 2) + "px," + (p.y) + "px)";
    }

    var api = {
      svg: svg,
      cortar: function (t) { tam = t || 256; layout(); api.cortes(api._cortes); },
      cel: function (x, cls) {
        faixa(x).forEach(function (v) { if (cels[v]) cels[v].setAttribute("class", "cq" + (op.aoClicar ? " clicavel" : "") + (cls ? " " + cls : "")); });
      },
      num: function (v, texto) {
        if (!nums[v]) return;
        nums[v].textContent = texto == null ? "" : String(texto);
        var c = cels[v].getAttribute("class") || "";
        nums[v].setAttribute("class", "cq-num" + (/\b(rede|bc)\b/.test(c) ? " inv" : ""));
      },
      pedacos: function (lista) {
        var novos = {};
        (lista || []).forEach(function (p) {
          var k = p.ini + "/" + p.tam + "/" + (p.cls || "");
          if (peds[k]) { novos[k] = peds[k]; delete peds[k]; return; }
          var el = s("rect", { rx: 4, class: "cq-ped " + (p.cls || ""), pathLength: 1 }, gPed);
          novos[k] = { ini: p.ini, tam: p.tam, el: el };
          posPed(novos[k]);
        });
        Object.keys(peds).forEach(function (k) { gPed.removeChild(peds[k].el); });
        peds = novos;
      },
      marca: function (v, texto) {
        if (v == null) { marca.style.opacity = "0"; marca.__v = null; return; }
        marca.__v = v; marcaTxt.textContent = texto == null ? String(v) : texto;
        posMarca(); marca.style.opacity = "1";
      },
      cortes: function (on) {
        api._cortes = !!on;
        for (var row = r0; row < lin[1]; row++) {
          var inicio = tam < 256 && tam >= 16 && (row * 16) % tam === 0;
          rots[row].setAttribute("class", "cq-rot" + (on && (inicio || tam < 16) ? " corte" : ""));
        }
      },
      limpar: function () {
        for (var v = v0; v <= v1; v++) { api.cel(v, ""); nums[v].textContent = ""; }
        api.pedacos([]); api.marca(null); api.cortar(256); api.cortes(false);
      },
      estado: function (e) {
        e = e || {};
        for (var v = v0; v <= v1; v++) { api.cel(v, ""); nums[v].textContent = ""; }
        api.cortar(e.tam || 256);
        api.cortes(!!e.cortes);
        (e.cels || []).forEach(function (c) { api.cel(c[0], c[1]); });
        (e.nums || []).forEach(function (n) { api.num(n[0], n[1] == null ? n[0] : n[1]); });
        api.pedacos(e.pedacos || []);
        if (e.marca) api.marca(e.marca[0], e.marca[1]); else api.marca(null);
      },
      faixa: [v0, v1]
    };
    layout();
    return api;
  }

  /* ---------- Laboratório ---------- */
  function ipToInt(s) {
    var p = String(s).trim().split(".");
    if (p.length !== 4) return null;
    var n = 0;
    for (var i = 0; i < 4; i++) { if (!/^\d{1,3}$/.test(p[i]) || +p[i] > 255) return null; n = n * 256 + (+p[i]); }
    return n >>> 0;
  }
  function ls(acao, k, v) {
    try {
      if (acao === "get") { var x = g.localStorage.getItem(k); return x ? JSON.parse(x) : null; }
      g.localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  var MASC = { 24: "255.255.255.0", 25: "255.255.255.128", 26: "255.255.255.192", 27: "255.255.255.224", 28: "255.255.255.240", 29: "255.255.255.248", 30: "255.255.255.252" };

  function laboratorio(container) {
    container.innerHTML =
      "<div class='lab-controles'>" +
      "<label>IP <input type='text' class='mono' id='lab-ip' value='203.0.113.77' inputmode='decimal' autocomplete='off' spellcheck='false'></label>" +
      "<label class='lab-faca'>Máscara (a faca) <input type='range' id='lab-p' min='24' max='30' value='27'> <span class='mono' id='lab-pv'></span></label>" +
      "</div>" +
      "<div class='lab-corpo'><div id='lab-barra'></div><div class='lab-leitura' id='lab-leitura' aria-live='polite'></div></div>" +
      "<div class='lab-desafio'>" +
      "<div class='acoes'><button type='button' class='primario' id='lab-d'>Modo desafio</button><button type='button' id='lab-x' hidden>Voltar a explorar</button></div>" +
      "<p id='lab-msg' class='lab-msg' aria-live='polite'></p></div>";
    var ipIn = container.querySelector("#lab-ip"), pIn = container.querySelector("#lab-p"), pv = container.querySelector("#lab-pv");
    var leitura = container.querySelector("#lab-leitura"), msg = container.querySelector("#lab-msg");
    var bD = container.querySelector("#lab-d"), bX = container.querySelector("#lab-x");
    var desafio = null;
    var barra = criar(container.querySelector("#lab-barra"), { base: "x", rotulo: "Laboratório: barra do último octeto", aoClicar: clique });
    var recorde = ls("get", "np-lab-recorde") || { seq: 0 };

    function partes() {
      var n = ipToInt(ipIn.value);
      return n === null ? null : { base: ipIn.value.trim().split(".").slice(0, 3).join(".") + ".", o: n & 255 };
    }
    function explorar() {
      var p = +pIn.value, t = Math.pow(2, 32 - p), x = partes();
      pv.textContent = "/" + p + " = " + MASC[p];
      barra.limpar(); barra.cortar(t); barra.cortes(true);
      if (!x) { leitura.innerHTML = "<span class='erro'>IP mal formado.</span>"; return; }
      var ini = Math.floor(x.o / t) * t, fim = ini + t - 1;
      barra.cel([0, 255], "apagado");
      barra.cel([ini, fim], "host"); barra.cel(ini, "rede"); barra.cel(fim, "bc");
      if (x.o !== ini && x.o !== fim) barra.cel(x.o, "host marcado");
      barra.num(ini, ini); barra.num(fim, fim);
      if (fim < 255) { barra.cel(fim + 1, "prox"); barra.num(fim + 1, fim + 1); }
      barra.pedacos([{ ini: ini, tam: t, cls: "" }]);
      barra.marca(x.o, String(x.o));
      var problema = x.o === ini ? " <span class='erro'>Esse IP é o endereço de rede: a interface recusa.</span>"
        : x.o === fim ? " <span class='erro'>Esse IP é o broadcast: a interface recusa.</span>" : "";
      leitura.innerHTML =
        "<p class='mono'>bloco = 256 − " + (256 - t) + " = <strong>" + t + "</strong></p>" +
        "<p>rede (CEP): <span class='rede mono'>" + x.base + ini + "</span></p>" +
        "<p>broadcast (megafone): <span class='mono'>" + x.base + fim + "</span></p>" +
        (t > 2 ? "<p>casas: <span class='host mono'>" + x.base + (ini + 1) + " a ." + (fim - 1) + "</span> (" + (t - 2) + ")</p>" : "") +
        (fim < 255 ? "<p class='nota'>próxima rua começa em ." + (fim + 1) + "</p>" : "<p class='nota'>último pedaço do octeto</p>") + problema;
    }
    function clique(v) {
      if (!desafio) { var x = partes(); if (x) { ipIn.value = x.base + v; explorar(); } return; }
      var alvo = desafio.alvos[desafio.k];
      if (v === alvo.v) {
        barra.cel(v, alvo.cls); barra.num(v, v);
        desafio.k++;
        if (desafio.k >= desafio.alvos.length) {
          var seg = (Date.now() - desafio.t0) / 1000;
          desafio.seq = desafio.erro ? 0 : desafio.seq + 1;
          if (desafio.seq > recorde.seq) { recorde.seq = desafio.seq; ls("set", "np-lab-recorde", recorde); }
          barra.cel([desafio.ini + 1, desafio.fim - 1], "host"); barra.pedacos([{ ini: desafio.ini, tam: desafio.t, cls: "ok" }]);
          msg.innerHTML = "<span class='ok'>Certo em " + seg.toFixed(1) + " s.</span> Bloco " + desafio.t + ": rede ." + desafio.ini + ", broadcast ." + desafio.fim +
            ". Sequência: " + desafio.seq + " (recorde " + recorde.seq + "). <button type='button' id='lab-n'>Próximo</button>";
          msg.querySelector("#lab-n").addEventListener("click", novo);
        } else {
          msg.innerHTML = "Agora clique no <strong>broadcast</strong> (o megafone).";
        }
      } else {
        desafio.erro = true;
        barra.cel(v, "erro");
        var t = desafio.t;
        msg.innerHTML = "<span class='erro'>Não é o ." + v + ".</span> Bloco = 256 − " + (256 - t) + " = " + t + ". Quantas vezes o " + t + " cabe inteiro no " + desafio.o + "?";
        setTimeout(function () { if (desafio) barra.cel(v, ""); }, 900);
      }
    }
    function novo() {
      var seq = desafio ? desafio.seq : 0;
      var p = 25 + Math.floor(Math.random() * 6), t = Math.pow(2, 32 - p);
      var o = Math.floor(Math.random() * 256), ini = Math.floor(o / t) * t, fim = ini + t - 1;
      if (o === ini) o++; if (o === fim) o--;
      var bases = ["203.0.113.", "198.51.100.", "10.40.7.", "172.19.30.", "192.0.2."];
      var base = bases[Math.floor(Math.random() * bases.length)];
      desafio = { p: p, t: t, o: o, ini: ini, fim: fim, k: 0, t0: Date.now(), seq: seq, erro: false,
        alvos: [{ v: ini, cls: "rede" }, { v: fim, cls: "bc" }] };
      barra.limpar(); barra.marca(o, String(o)); barra.cel(o, "marcado");
      leitura.innerHTML = "<p class='mono grande-lab'>" + base + o + "/" + p + "</p><p class='nota'>Sem faca: a barra não mostra os cortes. Faça a conta de cabeça.</p>";
      msg.innerHTML = "Clique no <strong>endereço de rede</strong> (o CEP) do pedaço onde mora o ." + o + ".";
    }
    bD.addEventListener("click", function () { bD.hidden = true; bX.hidden = false; ipIn.disabled = true; pIn.disabled = true; novo(); });
    bX.addEventListener("click", function () { desafio = null; bD.hidden = false; bX.hidden = true; ipIn.disabled = false; pIn.disabled = false; msg.textContent = ""; explorar(); });
    ipIn.addEventListener("input", explorar);
    pIn.addEventListener("input", explorar);
    explorar();
    return { barra: barra };
  }

  g.NP = g.NP || {};
  g.NP.Choco = { criar: criar, laboratorio: laboratorio };
})(window);
