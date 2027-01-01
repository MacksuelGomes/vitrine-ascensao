/* Meu Eu Melhorado 2027 — interface */
(function () {
  "use strict";
  var D = window.MEM_DATA, E = window.MEM_ENGINE, S = window.MEM_STORE;
  var state = S.load();
  var view = state.goals.length ? "hoje" : "onboarding";
  var draft = null; /* rascunho do onboarding/edição */

  var app = document.getElementById("app");
  var tabbar = document.getElementById("tabbar");
  var toastEl = document.getElementById("toast");
  var modalRoot = document.getElementById("modal-root");

  var WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  var WEEKDAYS_FULL = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  var MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(d) { return d.getDate() + " de " + MONTHS[d.getMonth()]; }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.hidden = true; }, 3400);
  }
  function persist() { S.save(state); }

  /* ---------------- navegação ---------------- */
  function setView(v) {
    view = v;
    tabbar.hidden = !state.goals.length;
    Array.prototype.forEach.call(tabbar.querySelectorAll(".tab"), function (t) {
      t.classList.toggle("is-active", t.dataset.view === v);
    });
    moveIndicator();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function moveIndicator() {
    var active = tabbar.querySelector(".tab.is-active");
    var ind = tabbar.querySelector(".tab-indicator");
    if (!active || tabbar.hidden) return;
    ind.style.left = active.offsetLeft + "px";
    ind.style.width = active.offsetWidth + "px";
  }
  tabbar.addEventListener("click", function (ev) {
    var t = ev.target.closest(".tab");
    if (t) setView(t.dataset.view);
  });
  window.addEventListener("resize", moveIndicator);
  document.getElementById("brand-home").addEventListener("click", function (ev) {
    ev.preventDefault();
    setView(state.goals.length ? "hoje" : "onboarding");
  });

  /* ---------------- onboarding ---------------- */
  function newDraft(existingGoal) {
    if (existingGoal) {
      return {
        editingId: existingGoal.id,
        selected: [existingGoal.type],
        forms: { }
      };
    }
    return { editingId: null, selected: [], forms: {}, step: 0 };
  }
  function defaultForm(type, goal) {
    var def = D.GOALS[type];
    return {
      detail: goal ? goal.detail : "",
      level: goal ? goal.level : def.levels[0].id,
      minutes: goal ? goal.minutes : 30,
      deadlineDays: goal ? goal.deadlineDays : 90,
      days: goal ? goal.days.slice() : [1, 3, 5],
      incomeRange: goal ? (goal.incomeRange || "") : "",
      extraTarget: goal ? (goal.extraTarget || "") : ""
    };
  }

  function renderOnboarding() {
    if (!draft) draft = newDraft();
    var step = draft.step;
    var totalSteps = draft.selected.length;
    var stepsHtml = "";
    for (var i = 0; i < Math.max(2, totalSteps + 1); i++)
      stepsHtml += '<i class="' + (i <= step ? "done" : "") + '"></i>';

    if (step === 0) {
      var cards = Object.keys(D.GOALS).map(function (type, i) {
        var g = D.GOALS[type];
        var on = draft.selected.indexOf(type) !== -1;
        return '<button type="button" class="goal-pick rise rise-' + Math.min(5, i + 1) + (on ? " is-on" : "") +
          '" data-pick="' + type + '" aria-pressed="' + on + '">' +
          '<span class="g-check">✓</span><span class="g-ico">' + g.icon + "</span>" +
          "<h4>" + esc(g.name) + "</h4><p>" + esc(g.desc) + "</p></button>";
      }).join("");
      app.innerHTML =
        '<p class="eyebrow rise">A meta que ficou em 2026</p>' +
        '<h1 class="hero rise rise-1">2027 é o ano do seu <span class="gold">eu melhorado</span>.</h1>' +
        '<p class="lede rise rise-2">Escolha até <b>três metas</b>. O Meu Eu Melhorado lê cada uma, cruza tudo num plano único e te entrega uma missão por dia — com progresso, adaptação e sem punição quando a vida atrapalha.</p>' +
        '<div class="steps">' + stepsHtml + "</div>" +
        '<div class="goal-grid">' + cards + "</div>" +
        '<p class="pick-count"><b>' + draft.selected.length + " de 3</b> metas escolhidas" +
        (draft.selected.length === 3 ? " — limite atingido, dá para trocar depois na aba Metas." : "") + "</p>" +
        '<div class="btn-row"><button class="btn btn-gold" id="ob-next" ' +
        (draft.selected.length ? "" : "disabled") + ">Continuar →</button></div>";

      Array.prototype.forEach.call(app.querySelectorAll("[data-pick]"), function (btn) {
        btn.addEventListener("click", function () {
          var type = btn.dataset.pick;
          var at = draft.selected.indexOf(type);
          if (at !== -1) draft.selected.splice(at, 1);
          else if (draft.selected.length < 3) draft.selected.push(type);
          else { toast("Máximo de 3 metas combinadas. Tire uma para trocar."); return; }
          renderOnboarding();
        });
      });
      document.getElementById("ob-next").addEventListener("click", function () {
        draft.step = 1; renderOnboarding();
      });
      return;
    }

    /* passo de detalhe de cada meta */
    var type = draft.selected[step - 1];
    app.innerHTML = goalFormHtml(type, step, totalSteps, stepsHtml, false);
    bindGoalForm(type, function () {
      if (step < totalSteps) { draft.step = step + 1; renderOnboarding(); }
      else finishOnboarding();
    }, function () { draft.step = step - 1; renderOnboarding(); });
  }

  function chipsHtml(name, options, current) {
    return '<div class="chips" data-chips="' + name + '">' + options.map(function (o) {
      return '<button type="button" class="chip' + (String(o.value) === String(current) ? " is-on" : "") +
        '" data-value="' + esc(o.value) + '">' + esc(o.label) + "</button>";
    }).join("") + "</div>";
  }

  function goalFormHtml(type, step, totalSteps, stepsHtml, isEdit) {
    var def = D.GOALS[type];
    if (!draft.forms[type]) draft.forms[type] = defaultForm(type);
    var f = draft.forms[type];
    var financeExtra = "";
    if (type === "financeiro") {
      financeExtra =
        '<label class="field"><span>Sua renda mensal hoje (faixa)</span>' +
        chipsHtml("incomeRange", [
          { value: "Até R$ 2 mil", label: "Até R$ 2 mil" },
          { value: "R$ 2 mil a R$ 4 mil", label: "R$ 2–4 mil" },
          { value: "R$ 4 mil a R$ 8 mil", label: "R$ 4–8 mil" },
          { value: "Acima de R$ 8 mil", label: "Acima de R$ 8 mil" },
          { value: "Sem renda fixa", label: "Sem renda fixa" }
        ], f.incomeRange) + "</label>" +
        '<label class="field"><span>Meta de renda extra por mês</span>' +
        chipsHtml("extraTarget", [
          { value: "R$ 500", label: "R$ 500" },
          { value: "R$ 1.000", label: "R$ 1.000" },
          { value: "R$ 2.000", label: "R$ 2.000" },
          { value: "R$ 5.000 ou mais", label: "R$ 5.000+" }
        ], f.extraTarget) + "</label>";
    }
    var dayChips = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<button type="button" class="chip' + (f.days.indexOf(d) !== -1 ? " is-on" : "") +
        '" data-day="' + d + '">' + WEEKDAYS[d] + "</button>";
    }).join("");

    return '<p class="eyebrow slide-in">' + (isEdit ? "Editar meta" : "Meta " + step + " de " + totalSteps) + "</p>" +
      '<h2 class="title slide-in">' + esc(def.name) + "</h2>" +
      '<p class="lede slide-in">' + esc(def.desc) + "</p>" +
      (stepsHtml ? '<div class="steps">' + stepsHtml + "</div>" : "") +
      '<div class="slide-in">' +
      '<label class="field"><span>' + esc(def.detailLabel) + "</span>" +
      '<input type="text" id="f-detail" maxlength="90" placeholder="' + esc(def.detailPlaceholder) +
      '" value="' + esc(f.detail) + '"></label>' +
      '<label class="field"><span>' + (type === "financeiro" ? "Sua situação hoje" : "Seu nível atual") + "</span>" +
      chipsHtml("level", def.levels.map(function (l) { return { value: l.id, label: l.label }; }), f.level) + "</label>" +
      financeExtra +
      '<label class="field"><span>Tempo por dia nessa meta</span>' +
      chipsHtml("minutes", [15, 30, 45, 60, 90].map(function (m) {
        return { value: m, label: m + " min" };
      }), f.minutes) + "</label>" +
      '<label class="field"><span>Prazo para o plano</span>' +
      chipsHtml("deadlineDays", [
        { value: 30, label: "30 dias" }, { value: 60, label: "60 dias" },
        { value: 90, label: "90 dias" }, { value: 180, label: "6 meses" }
      ], f.deadlineDays) + "</label>" +
      '<label class="field"><span>Dias da semana</span><div class="chips" data-days>' + dayChips + "</div></label>" +
      '<div class="btn-row">' +
      '<button class="btn btn-ghost" id="f-back">← Voltar</button>' +
      '<button class="btn btn-gold" id="f-next">' +
      (isEdit ? "Salvar e recalcular" : (step === totalSteps ? "Criar meu plano ✦" : "Próxima meta →")) +
      "</button></div></div>";
  }

  function bindGoalForm(type, onNext, onBack) {
    var f = draft.forms[type];
    Array.prototype.forEach.call(app.querySelectorAll("[data-chips]"), function (group) {
      var name = group.dataset.chips;
      Array.prototype.forEach.call(group.querySelectorAll(".chip"), function (chip) {
        chip.addEventListener("click", function () {
          Array.prototype.forEach.call(group.querySelectorAll(".chip"), function (c) { c.classList.remove("is-on"); });
          chip.classList.add("is-on");
          var v = chip.dataset.value;
          f[name] = (name === "minutes" || name === "deadlineDays") ? +v : v;
        });
      });
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-day]"), function (chip) {
      chip.addEventListener("click", function () {
        var d = +chip.dataset.day, at = f.days.indexOf(d);
        if (at !== -1) {
          if (f.days.length === 1) { toast("Escolha pelo menos um dia da semana."); return; }
          f.days.splice(at, 1); chip.classList.remove("is-on");
        } else { f.days.push(d); chip.classList.add("is-on"); }
      });
    });
    document.getElementById("f-back").addEventListener("click", onBack);
    document.getElementById("f-next").addEventListener("click", function () {
      f.detail = document.getElementById("f-detail").value.trim();
      onNext();
    });
  }

  function finishOnboarding() {
    var today = E.todayKey();
    state.goals = draft.selected.map(function (type) {
      var f = draft.forms[type];
      return {
        id: S.uid(), type: type, detail: f.detail, level: f.level,
        minutes: f.minutes, deadlineDays: f.deadlineDays, days: f.days.slice().sort(),
        incomeRange: f.incomeRange || "", extraTarget: f.extraTarget || "",
        startDate: today, adapt: 1
      };
    });
    state.createdAt = today;
    state.offerSeen = false;
    draft = null;
    persist();
    toast("Plano criado. Sua primeira missão está aqui.");
    setView("hoje");
  }

  /* ---------------- oferta da vitrine ---------------- */
  function offerHtml(discreet) {
    var seen = {}, items = [];
    state.goals.forEach(function (goal) {
      var offers = D.GOALS[goal.type].offers || [];
      /* hobby: escolhe pela palavra do detalhe quando possível */
      var pick = offers[0];
      if (goal.type === "hobby" && /cozinh|culin|receita/i.test(goal.detail || "")) pick = offers[1];
      if (goal.type === "foco" && goal.level === "intenso") pick = offers[1];
      if (pick && !seen[pick.name]) { seen[pick.name] = true; items.push(pick); }
    });
    if (!items.length) return "";
    var rows = items.map(function (o) {
      return '<div class="offer-item"><div><p class="oi-name">' + esc(o.name) + '</p>' +
        '<p class="oi-why">' + esc(o.why) + '</p></div>' +
        '<div class="oi-side"><span class="oi-price">' + esc(o.price) + "</span>" +
        '<a class="btn btn-gold btn-sm" href="' + D.VITRINE + '" target="_blank" rel="noopener">Ver na vitrine</a></div></div>';
    }).join("");
    return '<section class="offer' + (discreet ? " discreet" : "") + ' rise rise-4">' +
      '<p class="eyebrow">Para acelerar sua meta</p>' +
      (discreet ? "" : "<h3>O próximo passo, se você quiser</h3>" +
        '<p class="sub">Produtos da Ascensão Empreendedora escolhidos pela sua meta. Opcionais — seu plano já funciona sem eles.</p>') +
      rows +
      (discreet ? "" : '<div class="btn-row"><button class="btn btn-ghost btn-sm" id="offer-dismiss">Entendi, seguir meu plano</button></div>') +
      "</section>";
  }

  /* ---------------- hoje ---------------- */
  function ringHtml(pct) {
    var r = 32, c = 2 * Math.PI * r;
    return '<svg class="ring" viewBox="0 0 74 74" aria-hidden="true">' +
      '<circle class="ring-bg" cx="37" cy="37" r="' + r + '"/>' +
      '<circle class="ring-fg" cx="37" cy="37" r="' + r + '" stroke-dasharray="' + c +
      '" stroke-dashoffset="' + (c * (1 - pct / 100)) + '"/>' +
      '<text x="37" y="44">' + pct + "%</text></svg>";
  }

  function renderHoje() {
    var now = new Date(), k = E.todayKey();
    var missions = E.missionsForDate(state, now);
    var doneCount = missions.filter(function (m) {
      var c = E.checkinOf(state, k, m.goalId);
      return c === "done" || c === "partial";
    }).length;
    var pct = missions.length ? Math.round((doneCount / missions.length) * 100) : 100;
    var streak = E.streak(state);
    var totalMin = missions.reduce(function (a, m) { return a + m.minutes; }, 0);
    var allDone = missions.length > 0 && missions.every(function (m) {
      return E.checkinOf(state, k, m.goalId) === "done";
    });

    var head = '<div class="today-head rise"><div>' +
      '<p class="eyebrow">' + WEEKDAYS_FULL[now.getDay()] + " · " + fmtDate(now) + "</p>" +
      '<h2 class="title">' + (missions.length ? "Sua missão de hoje" : "Hoje é descanso") + "</h2>" +
      '<p class="lede">' + (missions.length
        ? missions.length + (missions.length === 1 ? " missão" : " missões") + " · cerca de " + totalMin + " min no total, já cruzadas sem conflito de carga."
        : "Nenhuma meta cai hoje. Descanso também é parte do plano — amanhã a missão volta.") + "</p></div>" +
      '<div class="streak">' + ringHtml(pct) +
      '<div class="streak-meta"><b>' + streak + (streak === 1 ? " dia" : " dias") + "</b>de sequência</div></div></div>";

    var body = "";
    if (allDone) {
      body += '<div class="celebrate"><p class="big">Dia completo. ✦</p>' +
        "<p>Você fez tudo que o plano pediu hoje. É assim, um dia de cada vez, que 2027 muda.</p></div>";
    }
    body += missions.map(function (m, i) {
      var goal = state.goals.filter(function (g) { return g.id === m.goalId; })[0];
      var c = E.checkinOf(state, k, m.goalId);
      function btn(val, label) {
        return '<button type="button" class="check-btn' + (c === val ? " is-" + val : "") +
          '" data-checkin="' + val + '" data-goal="' + m.goalId + '">' + label + "</button>";
      }
      return '<article class="mission rise rise-' + Math.min(5, i + 1) + '">' +
        '<div class="mission-top"><span class="tag">' + esc(D.GOALS[m.type].short) + "</span>" +
        '<span class="tag light">' + (m.heavy ? "Dia pesado" : "Dia leve") + " · " + m.minutes + " min</span>" +
        (m.phase ? '<span class="tag light">' + esc(m.phase) + "</span>" : "") + "</div>" +
        "<h4>" + esc(m.title) + "</h4><p>" + esc(m.body) + "</p>" +
        '<p class="why">' + esc(m.why) + (goal && goal.detail ? " · Alvo: " + esc(goal.detail) : "") + "</p>" +
        (c === "missed" ? '<p class="adapt-note">Sem problema. A carga dessa meta caiu e o plano se reorganizou — amanhã vem mais leve, sem acumular o que ficou.</p>' : "") +
        '<div class="checkin">' + btn("done", "✓ Feito") + btn("partial", "◐ Parcial") + btn("missed", "✕ Não consegui") + "</div>" +
        "</article>";
    }).join("");

    if (!missions.length) {
      var tomorrow = E.missionsForDate(state, E.addDays(now, 1));
      body += '<p class="rest-note rise rise-2">' + (tomorrow.length
        ? "Amanhã: " + tomorrow.map(function (m) { return esc(m.title); }).join(" · ") + "."
        : "Aproveite para revisar suas metas na aba Metas.") + "</p>";
    }

    app.innerHTML = head + body + offerHtml(state.offerSeen);
    var dismiss = document.getElementById("offer-dismiss");
    if (dismiss) dismiss.addEventListener("click", function () {
      state.offerSeen = true; persist(); renderHoje();
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-checkin]"), function (btn) {
      btn.addEventListener("click", function () {
        doCheckin(btn.dataset.goal, btn.dataset.checkin);
      });
    });
  }

  function doCheckin(goalId, value) {
    var k = E.todayKey();
    var goal = state.goals.filter(function (g) { return g.id === goalId; })[0];
    var prev = E.checkinOf(state, k, goalId);
    state.checkins[k] = state.checkins[k] || {};
    if (prev === value) { /* tocar de novo desfaz */
      delete state.checkins[k][goalId];
      if (value === "missed" && goal) goal.adapt = Math.min(1, (goal.adapt || 1) / 0.8);
      persist(); renderHoje(); return;
    }
    state.checkins[k][goalId] = value;
    if (goal) {
      if (value === "missed" && prev !== "missed")
        goal.adapt = Math.max(0.5, (goal.adapt || 1) * 0.8);
      if ((value === "done" || value === "partial") && prev === "missed")
        goal.adapt = Math.min(1, (goal.adapt || 1) / 0.8);
      if (value === "done")
        goal.adapt = Math.min(1, (goal.adapt || 1) * 1.06); /* recupera aos poucos */
    }
    persist();
    if (value === "missed") toast("Tudo bem. Carga reduzida, plano reorganizado.");
    else if (value === "done") toast("Feito. Mais um dia no seu eu melhorado.");
    renderHoje();
  }

  /* ---------------- semana ---------------- */
  function renderSemana() {
    var now = new Date();
    var monday = E.addDays(now, -((now.getDay() + 6) % 7));
    var rows = "";
    for (var i = 0; i < 7; i++) {
      var d = E.addDays(monday, i);
      var ms = E.missionsForDate(state, d);
      var isToday = E.keyOf(d) === E.todayKey();
      rows += '<div class="week-day' + (isToday ? " is-today" : "") + ' rise rise-' + Math.min(5, i + 1) + '">' +
        '<span class="wd-name">' + WEEKDAYS[d.getDay()] + " " + d.getDate() + (isToday ? " · hoje" : "") + "</span>" +
        (ms.length
          ? '<div class="wd-items">' + ms.map(function (m) {
              var c = E.checkinOf(state, E.keyOf(d), m.goalId);
              var dot = c ? '<span class="dot ' + c + '"></span>' : "";
              return "<b>" + esc(D.GOALS[m.type].short) + "</b> — " + esc(m.title) +
                " (" + m.minutes + " min)" + dot;
            }).join("<br>") + "</div>"
          : '<span class="wd-rest">Descanso</span>') +
        "</div>";
    }
    app.innerHTML = '<p class="eyebrow rise">Visão da semana</p>' +
      '<h2 class="title rise rise-1">Sua semana, cruzada</h2>' +
      '<p class="lede rise rise-2">Dias pesados e leves se alternam, e corrida forte nunca cai com treino de perna. O tempo de cada meta já vem distribuído.</p>' +
      '<div class="section">' + rows + "</div>";
  }

  /* ---------------- progresso ---------------- */
  function renderProgresso() {
    var days = E.last14(state);
    var totalDone = 0, totalScheduled = 0;
    state.goals.forEach(function (g) {
      var s = E.goalStats(state, g);
      totalDone += s.done + s.partial * 0.5; totalScheduled += s.scheduled;
    });
    var overall = totalScheduled ? Math.round((totalDone / totalScheduled) * 100) : 0;

    var chart = days.map(function (d) {
      var h = d.frac === null ? 4 : Math.max(6, Math.round(d.frac * 124));
      var cls = d.frac === null ? "" : (d.frac >= 1 ? " full" : (d.frac > 0 ? " part" : ""));
      return '<div class="bar' + cls + '" style="height:' + h + 'px" title="' + fmtDate(d.date) + '"></div>';
    }).join("");
    var labels = days.map(function (d) { return "<span>" + d.date.getDate() + "</span>"; }).join("");

    var perGoal = state.goals.map(function (g) {
      var s = E.goalStats(state, g);
      return '<div class="goal-progress"><div class="gp-top"><h4>' + esc(D.GOALS[g.type].name) +
        '</h4><span class="gp-pct">' + s.pct + "%</span></div>" +
        '<div class="bar-track"><div class="bar-fill" style="width:' + s.pct + '%"></div></div>' +
        "<p>" + s.done + " feitos · " + s.partial + " parciais · " + s.missed + " não consegui — de " +
        s.scheduled + " missões até aqui. Faltam " + s.daysLeft + " dias do prazo de " + g.deadlineDays + ".</p></div>";
    }).join("");

    var historyKeys = Object.keys(state.checkins).sort().reverse().slice(0, 10);
    var history = historyKeys.map(function (k) {
      var d = E.parseKey(k);
      var parts = state.goals.map(function (g) {
        var c = E.checkinOf(state, k, g.id);
        if (!c) return "";
        var label = c === "done" ? "feito" : (c === "partial" ? "parcial" : "não consegui");
        return "<b>" + esc(D.GOALS[g.type].short) + "</b> " + label + '<span class="dot ' + c + '"></span>';
      }).filter(Boolean).join(" · ");
      return parts ? '<div class="history-item"><span>' + WEEKDAYS[d.getDay()] + ", " + fmtDate(d) +
        "</span><span>" + parts + "</span></div>" : "";
    }).join("");

    app.innerHTML = '<p class="eyebrow rise">Progresso</p>' +
      '<h2 class="title rise rise-1">Você está andando</h2>' +
      '<div class="stat-row rise rise-2">' +
      '<div class="stat"><b>' + E.streak(state) + "</b><span>dias de sequência</span></div>" +
      '<div class="stat"><b>' + overall + "%</b><span>das missões cumpridas</span></div>" +
      '<div class="stat"><b>' + state.goals.length + "</b><span>" + (state.goals.length === 1 ? "meta ativa" : "metas ativas") + "</span></div></div>" +
      '<div class="section rise rise-3"><div class="section-head"><h3>Últimos 14 dias</h3><span>altura = missões do dia cumpridas</span></div>' +
      '<div class="chart">' + chart + '</div><div class="chart-labels">' + labels + "</div></div>" +
      '<div class="section rise rise-4"><div class="section-head"><h3>Por meta</h3></div>' + perGoal + "</div>" +
      (history ? '<div class="section rise rise-5"><div class="section-head"><h3>Histórico recente</h3></div>' + history + "</div>" : "") +
      offerHtml(true);
  }

  /* ---------------- metas ---------------- */
  function renderMetas() {
    var rows = state.goals.map(function (g, i) {
      var s = E.goalStats(state, g);
      var dayNames = g.days.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); })
        .map(function (d) { return WEEKDAYS[d]; }).join(", ");
      return '<div class="goal-row rise rise-' + Math.min(5, i + 1) + '">' +
        "<h4>" + esc(D.GOALS[g.type].name) + "</h4>" +
        '<p class="gr-meta">' + (g.detail ? "Alvo: " + esc(g.detail) + " · " : "") +
        g.minutes + " min/dia · " + dayNames + " · prazo de " + g.deadlineDays +
        " dias (faltam " + s.daysLeft + ") · " + s.pct + "% cumprido" +
        (g.type === "financeiro" && g.extraTarget ? " · alvo de " + esc(g.extraTarget) + "/mês" : "") + "</p>" +
        '<div class="btn-row">' +
        '<button class="btn btn-ghost btn-sm" data-edit="' + g.id + '">Editar meta e ritmo</button>' +
        '<button class="btn btn-danger btn-sm" data-delete="' + g.id + '">Excluir</button>' +
        "</div></div>";
    }).join("");

    app.innerHTML = '<p class="eyebrow rise">Minhas metas</p>' +
      '<h2 class="title rise rise-1">Suas metas, seu controle</h2>' +
      '<p class="lede rise rise-2">Edite o ritmo quando a vida mudar, exclua o que não faz mais sentido e adicione uma nova meta até o limite de três. Histórico e sequência ficam.</p>' +
      '<div class="section">' + rows + "</div>" +
      (state.goals.length < 3
        ? '<div class="btn-row"><button class="btn btn-gold" id="add-goal">+ Adicionar meta</button></div>'
        : '<p class="pick-count">Você está com <b>3 de 3</b> metas. Exclua uma para adicionar outra.</p>') +
      '<div class="danger-zone"><p>Encerrar apaga o plano inteiro deste aparelho, incluindo histórico e sequência. Use para recomeçar do zero.</p>' +
      '<button class="btn btn-danger btn-sm" id="reset-plan">Encerrar e recomeçar</button></div>';

    Array.prototype.forEach.call(app.querySelectorAll("[data-edit]"), function (b) {
      b.addEventListener("click", function () { openGoalEditor(b.dataset.edit); });
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-delete]"), function (b) {
      b.addEventListener("click", function () { confirmDelete(b.dataset.delete); });
    });
    var add = document.getElementById("add-goal");
    if (add) add.addEventListener("click", openAddGoal);
    document.getElementById("reset-plan").addEventListener("click", confirmReset);
  }

  function openModal(html) {
    modalRoot.innerHTML = '<div class="modal-back" id="modal-back"><div class="modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    document.getElementById("modal-back").addEventListener("click", function (ev) {
      if (ev.target.id === "modal-back") closeModal();
    });
  }
  function closeModal() { modalRoot.innerHTML = ""; }

  function openGoalEditor(goalId) {
    var goal = state.goals.filter(function (g) { return g.id === goalId; })[0];
    if (!goal) return;
    draft = { editingId: goalId, selected: [goal.type], forms: {}, step: 1 };
    draft.forms[goal.type] = defaultForm(goal.type, goal);
    app.innerHTML = goalFormHtml(goal.type, 1, 1, "", true);
    bindGoalForm(goal.type, function () {
      var f = draft.forms[goal.type];
      goal.detail = f.detail; goal.level = f.level; goal.minutes = f.minutes;
      goal.deadlineDays = f.deadlineDays; goal.days = f.days.slice().sort();
      goal.incomeRange = f.incomeRange || ""; goal.extraTarget = f.extraTarget || "";
      draft = null; persist();
      toast("Meta atualizada e plano recalculado.");
      setView("metas");
    }, function () { draft = null; setView("metas"); });
    window.scrollTo({ top: 0 });
  }

  function openAddGoal() {
    var available = Object.keys(D.GOALS).filter(function (t) {
      return !state.goals.some(function (g) { return g.type === t; });
    });
    var cards = available.map(function (type) {
      var g = D.GOALS[type];
      return '<button type="button" class="goal-pick" data-add-type="' + type + '">' +
        '<span class="g-ico">' + g.icon + "</span><h4>" + esc(g.name) + "</h4><p>" + esc(g.desc) + "</p></button>";
    }).join("");
    app.innerHTML = '<p class="eyebrow rise">Nova meta</p>' +
      '<h2 class="title rise rise-1">Adicionar meta</h2>' +
      '<p class="lede rise rise-2">Ela entra cruzada com as atuais, sem conflito de carga.</p>' +
      '<div class="goal-grid">' + cards + "</div>" +
      '<div class="btn-row"><button class="btn btn-ghost" id="add-back">← Voltar</button></div>';
    document.getElementById("add-back").addEventListener("click", function () { setView("metas"); });
    Array.prototype.forEach.call(app.querySelectorAll("[data-add-type]"), function (b) {
      b.addEventListener("click", function () {
        var type = b.dataset.addType;
        draft = { editingId: null, selected: [type], forms: {}, step: 1, adding: true };
        draft.forms[type] = defaultForm(type);
        app.innerHTML = goalFormHtml(type, 1, 1, "", false);
        /* troca o rótulo do botão final */
        document.getElementById("f-next").textContent = "Adicionar ao meu plano ✦";
        bindGoalForm(type, function () {
          var f = draft.forms[type];
          state.goals.push({
            id: S.uid(), type: type, detail: f.detail, level: f.level,
            minutes: f.minutes, deadlineDays: f.deadlineDays, days: f.days.slice().sort(),
            incomeRange: f.incomeRange || "", extraTarget: f.extraTarget || "",
            startDate: E.todayKey(), adapt: 1
          });
          draft = null; persist();
          toast("Meta adicionada e plano recruzado.");
          setView("hoje");
        }, function () { draft = null; setView("metas"); });
      });
    });
    window.scrollTo({ top: 0 });
  }

  function confirmDelete(goalId) {
    var goal = state.goals.filter(function (g) { return g.id === goalId; })[0];
    if (!goal) return;
    openModal("<h3>Excluir esta meta?</h3><p>A meta <b>" + esc(D.GOALS[goal.type].name) +
      "</b> sai do plano e as missões futuras dela somem. As outras metas continuam, e seu histórico fica guardado.</p>" +
      '<div class="btn-row"><button class="btn btn-ghost" id="m-cancel">Manter meta</button>' +
      '<button class="btn btn-danger" id="m-confirm">Excluir meta</button></div>');
    document.getElementById("m-cancel").addEventListener("click", closeModal);
    document.getElementById("m-confirm").addEventListener("click", function () {
      state.goals = state.goals.filter(function (g) { return g.id !== goalId; });
      persist(); closeModal();
      if (!state.goals.length) { toast("Plano encerrado. Monte um novo quando quiser."); draft = null; setView("onboarding"); }
      else { toast("Meta excluída. Plano recruzado."); setView("metas"); }
    });
  }

  function confirmReset() {
    openModal("<h3>Encerrar e recomeçar?</h3><p>Isso apaga metas, check-ins, histórico e sequência deste aparelho. Não dá para desfazer.</p>" +
      '<div class="btn-row"><button class="btn btn-ghost" id="m-cancel">Continuar meu plano</button>' +
      '<button class="btn btn-danger" id="m-confirm">Apagar tudo</button></div>');
    document.getElementById("m-cancel").addEventListener("click", closeModal);
    document.getElementById("m-confirm").addEventListener("click", function () {
      S.clear(); state = S.empty(); draft = null; closeModal();
      toast("Plano apagado. Comece de novo, do seu jeito.");
      setView("onboarding");
    });
  }

  /* ---------------- guia ---------------- */
  function renderGuia() {
    var steps = [
      ["Monte suas metas", "Escolha até três metas e responda nível, tempo por dia, prazo e dias da semana. Seja honesto no nível: o plano nasce do seu ponto real, não do ideal."],
      ["Combine sem se atropelar", "Corrida, leitura e liberdade financeira, por exemplo, viram uma semana única: o tempo é distribuído, dias pesados e leves se alternam e corrida forte nunca cai com treino de perna."],
      ["Faça o check-in todo dia", "Na tela Hoje, marque Feito, Parcial ou Não consegui. Parcial conta metade e mantém a sequência. O check-in é o que faz o plano aprender seu ritmo."],
      ["Falhou? O plano se adapta", "Ao marcar Não consegui, a carga daquela meta cai e os próximos dias vêm mais leves, sem acumular o que ficou. Cumprindo de novo, a carga volta aos poucos. Sem punição, sem culpa."],
      ["Ajuste quando a vida mudar", "Na aba Metas você edita detalhe, tempo, prazo e dias, exclui uma meta ou adiciona outra até o limite de três. Tudo recalcula sem perder histórico nem sequência."],
      ["Acompanhe o progresso", "Na aba Progresso você vê sequência, percentual cumprido, os últimos 14 dias e o andamento de cada meta até o prazo."],
      ["Guarde este acesso", "Seu plano fica salvo neste aparelho e neste navegador. Salve a página nos favoritos e evite limpar os dados do navegador para não perder o histórico."]
    ];
    app.innerHTML = '<p class="eyebrow rise">Guia rápido</p>' +
      '<h2 class="title rise rise-1">Como usar, passo a passo</h2>' +
      '<p class="lede rise rise-2">O guia completo em PDF acompanha sua compra. Aqui vai o essencial para não travar em nada.</p>' +
      '<div class="section">' + steps.map(function (s, i) {
        return '<div class="guide-step rise rise-' + Math.min(5, i + 1) + '"><span class="num">' + (i + 1) +
          "</span><div><h4>" + esc(s[0]) + "</h4><p>" + esc(s[1]) + "</p></div></div>";
      }).join("") + "</div>" + offerHtml(true);
  }

  /* ---------------- render ---------------- */
  function render() {
    tabbar.hidden = !state.goals.length;
    if (!state.goals.length || view === "onboarding") { renderOnboarding(); return; }
    if (view === "semana") renderSemana();
    else if (view === "progresso") renderProgresso();
    else if (view === "metas") renderMetas();
    else if (view === "guia") renderGuia();
    else renderHoje();
    moveIndicator();
  }

  render();
  moveIndicator();
})();
