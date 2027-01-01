/* Meu Eu Melhorado 2027 — motor de plano: lê as metas e gera a missão do dia */
(function () {
  "use strict";
  var D = window.MEM_DATA;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function keyOf(date) { return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()); }
  function parseKey(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(date, n) { var d = new Date(date); d.setDate(d.getDate() + n); return d; }
  function diffDays(a, b) { return Math.round((parseKey(keyOf(b)) - parseKey(keyOf(a))) / 86400000); }
  function todayKey() { return keyOf(new Date()); }

  function levelFactor(goal) {
    var def = D.GOALS[goal.type];
    for (var i = 0; i < def.levels.length; i++)
      if (def.levels[i].id === goal.level) return def.levels[i].factor;
    return 1;
  }

  /* sessões agendadas da meta até uma data (inclusive), a partir do início */
  function sessionIndex(goal, date) {
    var start = parseKey(goal.startDate);
    var total = diffDays(start, date);
    if (total < 0) return -1;
    var count = -1;
    for (var i = 0; i <= total; i++) {
      if (goal.days.indexOf(addDays(start, i).getDay()) !== -1) count++;
    }
    return goal.days.indexOf(date.getDay()) === -1 ? -1 : count;
  }

  function progression(goal, date) {
    var elapsed = Math.max(0, diffDays(parseKey(goal.startDate), date));
    var ratio = goal.deadlineDays > 0 ? Math.min(1, elapsed / goal.deadlineDays) : 0;
    return 1 + ratio * 0.9; /* carga cresce até +90% ao longo do prazo */
  }

  function round5(n) { return Math.max(5, Math.round(n / 5) * 5); }

  function missionFor(goal, date, context) {
    var idx = sessionIndex(goal, date);
    if (idx < 0) return null;
    var heavy = idx % 2 === 0; /* alterna dia pesado / leve */
    var load = levelFactor(goal) * progression(goal, date) * (goal.adapt || 1);
    var minutes = round5(goal.minutes * (heavy ? 1 : 0.7));
    var m = { goalId: goal.id, type: goal.type, heavy: heavy, minutes: minutes, index: idx };

    switch (goal.type) {
      case "corrida": {
        var total = Math.max(10, Math.round(goal.minutes * load * (heavy ? 1 : 0.7)));
        var run = Math.max(1, Math.round((2 + idx * 0.7) * load));
        if (heavy) {
          m.title = "Corrida progressiva de " + total + " min";
          m.body = "Aqueça caminhando 5 min. Depois alterne " + run + " min correndo em ritmo confortável com 2 min caminhando, até completar " + total + " min. Termine caminhando e alongando leve.";
          m.why = "Dia de estímulo: é aqui que o fôlego cresce.";
        } else {
          m.title = "Caminhada ativa de " + total + " min";
          m.body = "Caminhe em ritmo firme por " + total + " min, sem correr. Se quiser, inclua 4 trechos de 1 min um pouco mais rápidos.";
          m.why = "Dia leve: recupera o corpo sem perder o hábito.";
        }
        m.minutes = total;
        break;
      }
      case "forca": {
        var kinds = ["perna", "superior", "corpo"];
        var kind = kinds[idx % 3];
        var adjusted = false;
        if (kind === "perna" && context && context.runHeavy) { kind = "superior"; adjusted = true; }
        var series = Math.max(2, Math.round(3 * load));
        if (kind === "perna") {
          m.title = "Treino de pernas";
          m.body = series + " séries de agachamento, avanço e elevação de panturrilha, com 1 min de descanso entre séries. Carga que desafie sem perder a forma.";
        } else if (kind === "superior") {
          m.title = "Treino de parte superior";
          m.body = series + " séries de flexão (ou supino), remada e desenvolvimento de ombros, com 1 min de descanso entre séries.";
        } else {
          m.title = "Corpo todo e mobilidade";
          m.body = series + " voltas leves de prancha, ponte de glúteo e mobilidade de quadril e ombros. Dia de consolidar e soltar o corpo.";
        }
        m.why = adjusted
          ? "Ajustado: hoje tem corrida forte, então perna sai do caminho para não conflitar a carga."
          : (heavy ? "Dia de estímulo de força." : "Dia mais leve, foco em técnica e recuperação.");
        break;
      }
      case "leitura": {
        var pages = Math.max(3, Math.round(8 * load * (heavy ? 1.25 : 0.8)));
        m.title = "Ler " + pages + " páginas";
        m.body = "Leia " + pages + " páginas de " + (goal.detail || "seu livro atual") + ", com o celular longe. Ao terminar, anote uma frase que ficou na cabeça.";
        m.why = heavy ? "Dia de avançar no livro." : "Dia leve: pouco, mas sem quebrar a sequência.";
        break;
      }
      case "foco": {
        var blocks = Math.max(1, Math.round((goal.minutes / 25) * load * (heavy ? 1 : 0.7)));
        m.title = blocks + (blocks === 1 ? " bloco" : " blocos") + " de foco de 25 min";
        m.body = "Trabalhe em " + (goal.detail || "seu estudo") + " por " + blocks + " × 25 min, com 5 min de pausa entre blocos. Celular em outro cômodo, uma tarefa só por bloco.";
        m.why = heavy ? "Dia de concentração profunda." : "Dia leve: manter o ritmo sem esgotar.";
        m.minutes = blocks * 25;
        break;
      }
      case "curso": {
        var lessons = Math.max(1, Math.round(load * (heavy ? 2 : 1)));
        m.title = lessons + (lessons === 1 ? " aula" : " aulas") + " de " + (goal.detail || "seu curso");
        m.body = "Assista " + lessons + (lessons === 1 ? " aula" : " aulas") + " e faça o exercício prático de cada uma antes de avançar. Anote o que aprendeu em 3 linhas.";
        m.why = "Curso terminado é aula feita hoje, não maratona no fim do mês.";
        break;
      }
      case "hobby": {
        m.title = minutes + " min de " + (goal.detail || "seu hobby");
        m.body = (heavy
          ? "Sessão completa de prática: aqueça, pratique a parte mais difícil e termine com algo que você já domina."
          : "Sessão leve e prazerosa, sem cobrança de desempenho. Só manter o contato com o hobby.");
        m.why = heavy ? "Dia de evoluir na prática." : "Dia de curtir e manter o hábito vivo.";
        break;
      }
      case "financeiro": {
        var elapsed = Math.max(0, diffDays(parseKey(goal.startDate), date));
        var phase = Math.min(3, Math.floor((elapsed / Math.max(1, goal.deadlineDays)) * 4));
        var tasks = D.FINANCE_PHASES[phase].tasks;
        m.phase = D.FINANCE_PHASES[phase].name;
        m.title = tasks[idx % tasks.length];
        m.body = "Reserve " + minutes + " min só para isso, sem interrupção. " +
          (goal.extraTarget ? "Seu alvo: " + goal.extraTarget + " de renda extra por mês. " : "") +
          "Missão concreta de hoje, da " + D.FINANCE_PHASES[phase].name.toLowerCase() + ".";
        m.why = "Liberdade financeira se constrói com uma ação verificável por dia, sem promessa mágica.";
        break;
      }
    }
    return m;
  }

  /* missões de todas as metas numa data, já cruzadas (conflito corrida × perna) */
  function missionsForDate(state, date) {
    var runHeavy = false, i, m;
    for (i = 0; i < state.goals.length; i++) {
      if (state.goals[i].type === "corrida") {
        m = missionFor(state.goals[i], date, null);
        if (m && m.heavy) runHeavy = true;
      }
    }
    var out = [];
    for (i = 0; i < state.goals.length; i++) {
      m = missionFor(state.goals[i], date, { runHeavy: runHeavy });
      if (m) out.push(m);
    }
    return out;
  }

  function checkinOf(state, dateKey, goalId) {
    return (state.checkins[dateKey] || {})[goalId] || null;
  }

  /* sequência: dias seguidos (até hoje ou ontem) com ao menos uma missão feita/parcial */
  function streak(state) {
    var count = 0, d = new Date();
    function dayOk(date) {
      var ms = missionsForDate(state, date);
      if (!ms.length) return null; /* dia de descanso não quebra */
      var k = keyOf(date);
      return ms.some(function (m) {
        var c = checkinOf(state, k, m.goalId);
        return c === "done" || c === "partial";
      });
    }
    if (dayOk(d) === false) d = addDays(d, -1); /* hoje ainda em aberto */
    for (var i = 0; i < 730; i++) {
      var ok = dayOk(d);
      if (ok === false) break;
      if (ok === true) count++;
      d = addDays(d, -1);
      if (state.goals.length && diffDays(parseKey(state.goals[0].startDate), d) < 0 && ok !== true) break;
    }
    return count;
  }

  function goalStats(state, goal) {
    var start = parseKey(goal.startDate), today = new Date();
    var scheduled = 0, score = 0, done = 0, partial = 0, missed = 0;
    for (var d = new Date(start); diffDays(d, today) >= 0; d = addDays(d, 1)) {
      if (goal.days.indexOf(d.getDay()) === -1) continue;
      var isToday = keyOf(d) === todayKey();
      var c = checkinOf(state, keyOf(d), goal.id);
      if (isToday && !c) continue;
      scheduled++;
      if (c === "done") { score += 1; done++; }
      else if (c === "partial") { score += 0.5; partial++; }
      else if (c === "missed") { missed++; }
    }
    var elapsed = Math.max(0, diffDays(start, today));
    return {
      scheduled: scheduled, done: done, partial: partial, missed: missed,
      pct: scheduled ? Math.round((score / scheduled) * 100) : 0,
      deadlinePct: Math.min(100, Math.round((elapsed / Math.max(1, goal.deadlineDays)) * 100)),
      daysLeft: Math.max(0, goal.deadlineDays - elapsed)
    };
  }

  /* últimos 14 dias: fração cumprida por dia (null = descanso/sem missão) */
  function last14(state) {
    var out = [];
    for (var i = 13; i >= 0; i--) {
      var d = addDays(new Date(), -i), k = keyOf(d);
      var ms = missionsForDate(state, d);
      if (!ms.length) { out.push({ date: d, key: k, frac: null }); continue; }
      var score = 0;
      ms.forEach(function (m) {
        var c = checkinOf(state, k, m.goalId);
        if (c === "done") score += 1; else if (c === "partial") score += 0.5;
      });
      out.push({ date: d, key: k, frac: score / ms.length });
    }
    return out;
  }

  window.MEM_ENGINE = {
    keyOf: keyOf, parseKey: parseKey, addDays: addDays, diffDays: diffDays,
    todayKey: todayKey, missionsForDate: missionsForDate, missionFor: missionFor,
    checkinOf: checkinOf, streak: streak, goalStats: goalStats, last14: last14
  };
})();
