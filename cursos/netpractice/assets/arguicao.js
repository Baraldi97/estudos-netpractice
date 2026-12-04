/* arguicao.js: treino oral da defesa. Sorteia um conceito de NP.Conceitos,
   dá 30 segundos para você explicar EM VOZ ALTA e depois mostra a resposta
   modelo, separada nas três partes da receita, para você conferir.
   Você marca o que disse; o resultado fica salvo neste navegador.
   NP.Arguicao.criar(container, {conceitos, segundos, chave, linkCena: fn(c) -> url|null, aoRever: fn(c)}) */
(function (g) {
  "use strict";
  function el(tag, attrs, filhos) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (filhos || []).forEach(function (f) { if (f) e.appendChild(f); });
    return e;
  }
  function ler(chave) { try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch (e) { return {}; } }
  function gravar(chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }

  function criar(container, op) {
    op = op || {};
    var conceitos = op.conceitos || (g.NP && g.NP.Conceitos) || [];
    var SEG = op.segundos || 30, chave = op.chave || "np-arguicao";
    var hist = ler(chave), atual = null, timer = null, fimEm = 0, ultimo = null;

    var sel = el("select", { "aria-label": "Conceito" }, [el("option", { value: "", text: "Sortear (prioriza os mais fracos)" })]
      .concat(conceitos.map(function (c) { return el("option", { value: c.id, text: c.nome }); })));
    var bIr = el("button", { type: "button", class: "primario", text: "Começar", onclick: comecar });
    var area = el("div", { class: "arg-area", "aria-live": "polite" });
    var tabela = el("div");
    var raiz = el("div", { class: "arguicao" }, [
      el("p", { class: "nota", style: "margin:0", html: "Fale em voz alta, sem olhar nada: <b>o que é</b>, <b>na sua casa</b>, <b>no NetPractice</b>. Depois confira com a resposta modelo e marque o que você disse." }),
      el("div", { class: "controles" }, [sel, bIr]),
      area, tabela
    ]);
    container.appendChild(raiz);
    desenharTabela();

    function nota(c) { var h = hist[c.id]; return h ? h.ultima : -1; }
    function sortear() {
      if (sel.value) return conceitos.filter(function (c) { return c.id === sel.value; })[0];
      // prioriza os nunca feitos e os de nota mais baixa; evita repetir o último
      var cand = conceitos.filter(function (c) { return !ultimo || c.id !== ultimo; });
      var menor = Math.min.apply(null, cand.map(nota));
      var fracos = cand.filter(function (c) { return nota(c) === menor; });
      return fracos[Math.floor(Math.random() * fracos.length)];
    }
    function comecar() {
      parar();
      atual = sortear(); ultimo = atual.id;
      var barra = el("span"), relogio = el("div", { class: "relogio" }, [barra]), seg = el("span", { class: "seg", text: SEG + " s" });
      area.innerHTML = "";
      area.appendChild(el("p", { class: "pergunta-arg", text: atual.pergunta }));
      area.appendChild(el("p", { class: "nota", style: "margin:0", html: "Em inglês, no README: <i lang='en'>" + atual.en + "</i>" }));
      area.appendChild(el("div", { class: "controles" }, [seg, el("button", { type: "button", text: "Terminei", onclick: revelar })]));
      area.appendChild(relogio);
      fimEm = Date.now() + SEG * 1000;
      timer = setInterval(function () {
        var r = Math.max(0, fimEm - Date.now());
        barra.style.width = (100 * r / (SEG * 1000)) + "%";
        seg.textContent = Math.ceil(r / 1000) + " s";
        if (r <= 0) { relogio.classList.add("fim"); seg.textContent = "tempo!"; parar(); revelar(); }
      }, 250);
      bIr.textContent = "Outro conceito";
    }
    function parar() { if (timer) clearInterval(timer); timer = null; }
    function revelar() {
      parar();
      if (!atual || area.querySelector(".modelo")) return;
      var usados = Math.round((SEG * 1000 - Math.max(0, fimEm - Date.now())) / 1000);
      var partes = [["o que é", atual.oque], ["na sua casa", atual.casa], ["no NetPractice", atual.np]];
      var caixas = partes.map(function (p) { return el("input", { type: "checkbox" }); });
      var dl = el("dl");
      partes.forEach(function (p) { dl.appendChild(el("dt", { text: p[0] })); dl.appendChild(el("dd", { text: p[1] })); });
      var mais = el("details", {}, [el("summary", { text: "E se o avaliador insistir: " + atual.mais.p }), el("p", { style: "margin:.3rem 0", text: atual.mais.r })]);
      var link = op.linkCena ? op.linkCena(atual) : null;
      area.appendChild(el("div", { class: "modelo" }, [
        el("p", { style: "margin:.6rem 0 0", html: "<em>Resposta modelo</em> <span class='seg'>(você usou " + usados + " s)</span>" }),
        dl,
        el("p", { style: "margin:.3rem 0 .1rem", html: "<em>O que você disse?</em>" }),
        el("label", {}, [caixas[0], document.createTextNode(" disse o que é")]),
        el("label", {}, [caixas[1], document.createTextNode(" dei um exemplo da casa")]),
        el("label", {}, [caixas[2], document.createTextNode(" liguei ao NetPractice")]),
        el("div", { class: "controles" }, [el("button", { type: "button", class: "primario", text: "Registrar", onclick: function () {
          var n = caixas.filter(function (c) { return c.checked; }).length;
          var h = hist[atual.id] || { tentativas: 0, melhor: 0 };
          h.tentativas++; h.ultima = n; h.melhor = Math.max(h.melhor, n);
          hist[atual.id] = h; gravar(chave, hist); desenharTabela();
          this.disabled = true; this.textContent = "Registrado: " + n + " de 3";
        } }), link ? el("a", { href: link, text: "rever a cena" }) : null,
          op.aoRever ? el("button", { type: "button", text: "Rever a cena", onclick: function () { op.aoRever(atual); } }) : null]),
        mais
      ]));
    }
    function desenharTabela() {
      tabela.innerHTML = "";
      var feitos = conceitos.filter(function (c) { return hist[c.id]; });
      if (!feitos.length) return;
      var t = el("table", {}, [el("tr", {}, [el("th", { text: "conceito" }), el("th", { text: "última" }), el("th", { text: "melhor" }), el("th", { text: "vezes" })])]);
      conceitos.forEach(function (c) {
        var h = hist[c.id];
        t.appendChild(el("tr", {}, [el("td", { text: c.nome }), el("td", { text: h ? h.ultima + "/3" : "" }), el("td", { text: h ? h.melhor + "/3" : "" }), el("td", { text: h ? String(h.tentativas) : "" })]));
      });
      var completos = conceitos.filter(function (c) { return hist[c.id] && hist[c.id].ultima === 3; }).length;
      tabela.appendChild(el("p", { class: "nota", style: "margin:.6rem 0 0", text: "Conceitos com as 3 partes na última vez: " + completos + " de " + conceitos.length + "." }));
      tabela.appendChild(t);
    }
    return { comecar: comecar, revelar: revelar };
  }
  g.NP = g.NP || {};
  g.NP.Arguicao = { criar: criar };
})(window);
