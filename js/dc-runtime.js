/* Tiny renderer for the birthday pages' templates, built on Preact.
   Templates use {{dotted.path}} holes, <sc-if value> and <sc-for list as>. */
(function () {
  var P = window.preact, h = P.h;
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var ONE = /^\{\{\s*([^}]+?)\s*\}\}$/;

  function lookup(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interp(str, scope) {
    var m = str.match(ONE);
    if (m) return lookup(scope, m[1]);
    return str.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null ? '' : String(v); });
  }
  function child(scope, name, val) { var s = Object.create(scope); s[name] = val; return s; }

  function attrName(el, name) {
    if (name.indexOf('on') === 0) {
      var tag = el.tagName.toLowerCase();
      if (name === 'onchange' && (tag === 'input' || tag === 'textarea')) return 'onInput';
      return 'on' + name.charAt(2).toUpperCase() + name.slice(3);
    }
    return name;
  }

  function build(node, scope) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      return t.indexOf('{{') >= 0 ? interp(t, scope) : t;
    }
    if (node.nodeType !== 1) return null;
    var tag = node.tagName.toLowerCase();
    if (tag === 'sc-if') {
      return lookup(scope, (node.getAttribute('value') || '').replace(/[{}]/g, '')) ? kids(node, scope) : null;
    }
    if (tag === 'sc-for') {
      var list = lookup(scope, (node.getAttribute('list') || '').replace(/[{}]/g, '')) || [];
      var as = node.getAttribute('as') || 'item';
      return list.map(function (it, i) { return h(P.Fragment, { key: i }, kids(node, child(scope, as, it))); });
    }
    var props = {};
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i];
      if (a.name.indexOf('hint-placeholder') === 0) continue;
      var v = a.value.indexOf('{{') >= 0 ? interp(a.value, scope) : a.value;
      var n = attrName(node, a.name);
      if (n === 'ref') { if (typeof v === 'function') props.ref = v; continue; }
      if (n === 'class') n = 'className';
      if ((n === 'disabled' || n === 'autoplay' || n === 'readonly') && typeof v !== 'boolean') v = v !== 'false';
      if (n === 'autoplay') { n = 'autoPlay'; }
      props[n] = v;
    }
    var c = tag === 'template' ? [] : kids(tag === 'template' ? node.content : node, scope);
    return h(tag, props, c);
  }
  function kids(node, scope) {
    var out = [];
    for (var c = node.firstChild; c; c = c.nextSibling) {
      var r = build(c, scope);
      if (r !== null && r !== undefined && r !== '') out.push(r);
    }
    return out;
  }

  window.DCLogic = P.Component;
  window.bootDC = function (Component, templateEl, mountEl, props) {
    var roots = [];
    for (var c = templateEl.content.firstChild; c; c = c.nextSibling) roots.push(c);
    var Wrapped = (function (_super) {
      function W(p) { _super.call(this, p); }
      return W;
    })(Component);
    Component.prototype.render = function () {
      var scope = this.renderVals() || {};
      var out = [];
      roots.forEach(function (r) { var b = build(r, scope); if (b !== null && b !== '') out.push(b); });
      return h(P.Fragment, null, out);
    };
    P.render(h(Component, props || {}), mountEl);
  };
})();
