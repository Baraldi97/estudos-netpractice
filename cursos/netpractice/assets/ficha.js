/* ficha.js: a "ficha de sudoku" de um nível. Lista os campos da rede: os travados
   (pistas, como as casas dadas do sudoku) e os abertos, que vão sendo deduzidos.

   NP.Ficha.criar(container, {titulo, linhas:[{id, maquina, campo, valor, travado}]}) -> api
     api.preencher(id, valor, cls)   cls: 'ok' | 'erro' | 'pista' | '' ; anima só se mudou
     api.destacar(ids)               realça linhas (array) e apaga o realce das outras
     api.limpar()                    volta ao estado inicial (abertos com o valor inicial ou "?")
     api.estado({id: [valor, cls]}, focoIds)  define tudo de uma vez; o que não vier volta ao
                                     inicial; só anima o valor que mudou. Use em passo(n).
   Pensada para passo(n): chame limpar() e depois preencha tudo o que já foi deduzido. */
(function (g) {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function criar(container, def) {
    var tab = document.createElement("table");
    tab.className = "ficha";
    var html = (def.titulo ? "<caption>" + esc(def.titulo) + "</caption>" : "") +
      "<tr><th>máquina</th><th>campo</th><th>valor</th></tr>";
    def.linhas.forEach(function (l) {
      html += "<tr data-id='" + l.id + "' class='" + (l.travado ? "travado" : "aberto") + "'><td>" + esc(l.maquina) + "</td><td>" + esc(l.campo) +
        "</td><td class='v'><span>" + esc(l.travado ? l.valor : (l.valor || "?")) + "</span>" + (l.travado ? "<i class='cadeado' title='travado'>travado</i>" : "") + "</td></tr>";
    });
    tab.innerHTML = html;
    container.appendChild(tab);
    var linhas = {}, estado = {};
    Array.prototype.forEach.call(tab.querySelectorAll("tr[data-id]"), function (tr) { linhas[tr.getAttribute("data-id")] = tr; });
    def.linhas.forEach(function (l) { estado[l.id] = { valor: l.travado ? l.valor : (l.valor || "?"), cls: "" }; });

    var api = {
      el: tab,
      preencher: function (id, valor, cls) {
        var tr = linhas[id], st = estado[id];
        if (!tr) return;
        var span = tr.querySelector(".v span");
        if (st.valor !== valor) {
          span.textContent = valor;
          span.classList.remove("preenche"); void span.offsetWidth; span.classList.add("preenche");
          st.valor = valor;
        }
        tr.classList.remove("ok", "erro", "pista");
        if (cls) tr.classList.add(cls);
      },
      destacar: function (ids) {
        Object.keys(linhas).forEach(function (id) { linhas[id].classList.toggle("foco", (ids || []).indexOf(id) >= 0); });
      },
      estado: function (mapa, foco) {
        mapa = mapa || {};
        def.linhas.forEach(function (l) {
          var tr = linhas[l.id], m = mapa[l.id];
          var v = m ? m[0] : (l.travado ? l.valor : (l.valor || "?"));
          if (v == null) v = l.travado ? l.valor : (l.valor || "?");
          var span = tr.querySelector(".v span");
          if (estado[l.id].valor !== v) {
            span.textContent = v; estado[l.id].valor = v;
            if (m) { span.classList.remove("preenche"); void span.offsetWidth; span.classList.add("preenche"); }
          }
          tr.classList.remove("ok", "erro", "pista", "inicial");
          if (m && m[1]) tr.classList.add(m[1]);
          if (!m && !l.travado && l.valor) tr.classList.add("inicial");
          tr.classList.toggle("foco", (foco || []).indexOf(l.id) >= 0);
        });
      },
      limpar: function () {
        def.linhas.forEach(function (l) {
          var v = l.travado ? l.valor : (l.valor || "?");
          var tr = linhas[l.id];
          if (estado[l.id].valor !== v) { tr.querySelector(".v span").textContent = v; estado[l.id].valor = v; }
          tr.classList.remove("ok", "erro", "pista", "foco");
          if (!l.travado && l.valor) tr.classList.add("inicial");
        });
      }
    };
    api.limpar();
    return api;
  }

  g.NP = g.NP || {};
  g.NP.Ficha = { criar: criar };
})(window);
