/* osi.js: a torre de camadas do modelo OSI, com a do TCP/IP ao lado.
   NP.Osi.criar(container, {exemplos: bool, tcpip: bool}) -> api
     api.estado({ver: [n...] | 'todas', foco: n, exemplos: bool, tcpip: bool,
                 marca: {n: texto}, tcpipFoco: 'internet'|...})
   Camadas numeradas de 1 (física) a 7 (aplicação), desenhadas de cima (7)
   para baixo (1). Exemplo de cada camada: dar play num vídeo na smart TV. */
(function (g) {
  "use strict";
  var CAMADAS = {
    7: { nome: "Aplicação", en: "Application", ex: "o app de vídeo pede o arquivo" },
    6: { nome: "Apresentação", en: "Presentation", ex: "formato, compressão e criptografia" },
    5: { nome: "Sessão", en: "Session", ex: "abre e mantém a conversa" },
    4: { nome: "Transporte", en: "Transport", ex: "TCP: pedaços numerados; portas" },
    3: { nome: "Rede", en: "Network", ex: "IP: origem, destino e rota" },
    2: { nome: "Enlace", en: "Data link", ex: "Wi-Fi ou cabo, entrega pelo MAC" },
    1: { nome: "Física", en: "Physical", ex: "onda de rádio, sinal elétrico, luz" }
  };
  var TCPIP = [
    { id: "aplicacao", nome: "Aplicação", de: 7, ate: 5 },
    { id: "transporte", nome: "Transporte", de: 4, ate: 4 },
    { id: "internet", nome: "Internet", de: 3, ate: 3 },
    { id: "enlace", nome: "Enlace", de: 2, ate: 1 }
  ];
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function criar(container, op) {
    op = op || {};
    var raiz = el("div", "osi");
    raiz.setAttribute("role", "img");
    raiz.setAttribute("aria-label", "Modelo OSI: sete camadas, da física (1) à aplicação (7)" + (op.tcpip ? ", com as quatro camadas do TCP/IP ao lado" : ""));
    var linhas = {}, blocos = {};
    var c1 = el("div", "osi-cab", "OSI"); c1.style.gridColumn = "1 / 3"; c1.style.gridRow = 1; raiz.appendChild(c1);
    var c2 = el("div", "osi-cab osi-cab-tcp", "TCP/IP"); c2.style.gridColumn = 3; c2.style.gridRow = 1; raiz.appendChild(c2);
    for (var n = 7; n >= 1; n--) {
      var lin = 9 - n; // linha 1 é o cabeçalho; camada 7 na linha 2, camada 1 na linha 8
      var num = el("div", "osi-num", String(n)); num.style.gridRow = lin;
      var cam = el("div", "osi-cam", "<b>" + CAMADAS[n].nome + "</b> <i lang='en'>" + CAMADAS[n].en + "</i><span class='osi-ex'>" + CAMADAS[n].ex + "</span><span class='osi-marca'></span>");
      cam.style.gridRow = lin;
      raiz.appendChild(num); raiz.appendChild(cam);
      linhas[n] = [num, cam];
    }
    TCPIP.forEach(function (t) {
      var b = el("div", "osi-tcp", "<span>" + t.nome + "</span>");
      b.style.gridRow = (9 - t.de) + " / " + (10 - t.ate); b.style.gridColumn = 3;
      raiz.appendChild(b); blocos[t.id] = b;
    });
    container.appendChild(raiz);

    var api = {
      estado: function (e) {
        e = e || {};
        var ver = e.ver === "todas" ? [1, 2, 3, 4, 5, 6, 7] : (e.ver || []);
        for (var n = 1; n <= 7; n++) {
          var on = ver.indexOf(n) >= 0;
          linhas[n].forEach(function (x) { x.classList.toggle("on", on); x.classList.toggle("foco", e.foco === n || (e.focos || []).indexOf(n) >= 0); });
          var m = linhas[n][1].querySelector(".osi-marca");
          var t = (e.marca || {})[n] || "";
          if (m.textContent !== t) m.textContent = t;
        }
        raiz.classList.toggle("com-ex", e.exemplos !== undefined ? !!e.exemplos : !!op.exemplos);
        raiz.classList.toggle("com-tcp", e.tcpip !== undefined ? !!e.tcpip : !!op.tcpip);
        Object.keys(blocos).forEach(function (k) {
          blocos[k].classList.toggle("on", (e.tcpipVer || Object.keys(blocos)).indexOf(k) >= 0);
          blocos[k].classList.toggle("foco", e.tcpipFoco === k);
        });
      }
    };
    api.estado({ ver: "todas" });
    return api;
  }
  g.NP = g.NP || {};
  g.NP.Osi = { criar: criar, CAMADAS: CAMADAS, TCPIP: TCPIP };
})(window);
