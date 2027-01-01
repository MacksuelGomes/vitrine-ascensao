/* Meu Eu Melhorado 2027 — estado salvo no aparelho do comprador (localStorage) */
(function () {
  "use strict";
  var KEY = "meu-eu-melhorado-2027:v1";

  function empty() {
    return { version: 1, createdAt: null, goals: [], checkins: {}, offerSeen: false };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty();
      var s = JSON.parse(raw);
      if (!s || !Array.isArray(s.goals)) return empty();
      s.checkins = s.checkins || {};
      return s;
    } catch (e) { return empty(); }
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* aparelho sem espaço */ }
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function uid() {
    return "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  window.MEM_STORE = { load: load, save: save, clear: clear, empty: empty, uid: uid, KEY: KEY };
})();
