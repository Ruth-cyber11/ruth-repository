/* Shared storage for the wishes wall, leaderboard and prayer count.
   Uses Supabase when config.js has your project URL and anon key;
   otherwise everything falls back to this browser only. */
(function () {
  var cfg = window.SITE_CONFIG || {};
  var url = (cfg.SUPABASE_URL || '').replace(/\/+$/, '');
  var key = cfg.SUPABASE_ANON_KEY || '';
  var on = /^https:\/\//.test(url) && key.length > 20;

  function headers(extra) {
    var h = { apikey: key, 'Content-Type': 'application/json' };
    if (key.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + key;
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }
  function local(name) { try { var v = JSON.parse(localStorage.getItem(name) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function saveLocal(name, list) { try { localStorage.setItem(name, JSON.stringify(list.slice(0, 300))); } catch (e) {} }

  window.Shared = {
    enabled: on,
    list: function (table, query) {
      if (!on) return Promise.resolve(null);
      return fetch(url + '/rest/v1/' + table + '?' + query, { headers: headers() })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .catch(function () { return null; });
    },
    insert: function (table, row) {
      if (!on) return Promise.resolve(false);
      return fetch(url + '/rest/v1/' + table, { method: 'POST', headers: headers({ Prefer: 'return=minimal' }), body: JSON.stringify(row) })
        .then(function (r) { return r.ok; })
        .catch(function () { return false; });
    },
    count: function (table) {
      if (!on) return Promise.resolve(null);
      return fetch(url + '/rest/v1/' + table + '?select=id', { method: 'HEAD', headers: headers({ Prefer: 'count=exact' }) })
        .then(function (r) { var cr = r.headers.get('content-range') || ''; var n = parseInt(cr.split('/')[1], 10); return isNaN(n) ? null : n; })
        .catch(function () { return null; });
    },
    local: local,
    saveLocal: saveLocal
  };
})();
