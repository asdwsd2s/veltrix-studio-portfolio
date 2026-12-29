/* VELTRIX — personalization adapter for the classic demo templates (12 projects).
   Included by each old demo before </body>; never required for the demo to work.
   Listens to postMessage { type:'vx:personalize', brand:{name, monogram, accent, accent2, desc, phone, social, logo} | null }.
   Config via data-* attributes on its own <script> tag:
     data-name            original brand name shown in header
     data-accent-vars     comma list of CSS vars for the main accent colour
     data-second-vars     comma list of CSS vars for the secondary accent colour
     data-on-accent-vars  comma list of CSS vars for text sitting ON the accent (auto black/white by contrast)
     data-soft-vars       comma list of CSS vars for soft accent tints (derived from accent via color-mix) */
(function () {
  var cs = document.currentScript;
  if (!cs) return;
  function attrList(n) { return (cs.getAttribute(n) || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); }
  var origName = cs.getAttribute('data-name') || '';
  var accentVars = attrList('data-accent-vars');
  var secondVars = attrList('data-second-vars');
  var onVars = attrList('data-on-accent-vars');
  var softVars = attrList('data-soft-vars');
  var root = document.documentElement;

  var head = document.head || document.getElementsByTagName('head')[0];
  function metaEl(sel) { return head ? head.querySelector(sel) : null; }
  var descMeta = metaEl('meta[name="description"]');
  var ogTitle = metaEl('meta[property="og:title"]') || metaEl('meta[name="twitter:title"]');
  var ogDesc = metaEl('meta[property="og:description"]') || metaEl('meta[name="twitter:description"]');
  var orig = {
    title: document.title,
    desc: descMeta ? descMeta.getAttribute('content') || '' : '',
    ogTitle: ogTitle ? ogTitle.getAttribute('content') || '' : '',
    ogDesc: ogDesc ? ogDesc.getAttribute('content') || '' : ''
  };

  // ---- brand name slots (header / mobile menu duplicates) ----
  var brandSlots = [];
  (function collectBrand() {
    if (!origName) return;
    var low = origName.toLowerCase();
    document.querySelectorAll('.brand').forEach(function (b) {
      var found = [];
      var walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null);
      while (walker.nextNode()) {
        var n = walker.currentNode;
        if (n.nodeValue.trim().toLowerCase() === low) found.push(n);
      }
      if (!found.length) {
        var alt = b.querySelector('.brand__name, .brand__word');
        if (alt) {
          for (var k = 0; k < alt.childNodes.length; k++) {
            var t = alt.childNodes[k];
            if (t.nodeType === 3 && t.nodeValue.trim()) { found.push(t); break; }
          }
        }
      }
      found.forEach(function (n) { brandSlots.push({ node: n, orig: n.nodeValue }); });
      if (b.getAttribute('aria-label') && b.getAttribute('aria-label').toLowerCase().indexOf(low) > -1) {
        b.setAttribute('data-vx-aria', b.getAttribute('aria-label'));
      }
    });
  })();

  // ---- brand words that are not inside .brand: footer wordmarks, stamps, explicit [data-vx-brand] ----
  var WORD_SEL = '.foot__word,.foot__brand,.mast__word,.shade-folio,.cab__marquee b,[data-vx-brand]';
  var wordSlots = [];
  document.querySelectorAll(WORD_SEL).forEach(function (el) { wordSlots.push({ el: el, orig: el.textContent }); });
  // Safe-to-replace globally: Latin proper names that never double as ordinary Russian words.
  var SAFE_GLOBAL = /^(aurora|noir|atelier|arcade(\s+night)?)$/i;
  function replaceSmart(v, name) {
    if (!origName || !v) return v;
    var o = escRe(origName), re;
    if (SAFE_GLOBAL.test(origName)) {
      // "NOIR STUDIO" / "Arcade Night" become the new name as a whole, not "NewName Studio".
      v = v.replace(new RegExp('(^|[^\\w@])' + o + '\\s+(?:STUDIO|NIGHT)(?![\\w])', 'gi'), function (m, pre) { return pre + name; });
      // Skip domains / e-mails like aurora.app or hello@noir.studio.
      v = v.replace(new RegExp('(^|[^\\w@])' + o + '(?!\\.[a-z]{2,})(?![\\w])', 'gi'), function (m, pre) { return pre + name; });
    }
    v = v.replace(new RegExp('«\\s*' + o + '\\s*»', 'gi'), '«' + name + '»');
    v = v.replace(new RegExp('"\\s*' + o + '\\s*"', 'gi'), '"' + name + '"');
    // Ticker / seal words next to "✦" (e.g. "пауза ✦ тишина ✦ забота").
    v = v.replace(new RegExp('(^|[^\\wА-Яа-яЁё])' + o + '(?=\\s*✦)', 'gi'), function (m, pre) { return pre + name; });
    v = v.replace(new RegExp('(✦\\s*)' + o + '(?![\\wА-Яа-яЁё])', 'gi'), function (m, pre) { return pre + name; });
    return v;
  }
  // Original text nodes / attributes that mention the brand, so they can be rewritten and restored.
  var brandTexts = [], brandAttrs = [];
  (function collectBrandText() {
    if (!origName || !document.body) return;
    var low = origName.toLowerCase();
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) {
      var n = w.currentNode, p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/.test(p.tagName)) continue;
      if (p.closest('.brand,' + WORD_SEL)) continue;
      if (n.nodeValue.toLowerCase().indexOf(low) < 0) continue;
      brandTexts.push({ node: n, orig: n.nodeValue });
    }
    document.querySelectorAll('[alt],[title],[aria-label],[placeholder]').forEach(function (el) {
      ['alt', 'title', 'aria-label', 'placeholder'].forEach(function (a) {
        var val = el.getAttribute(a);
        if (val && val.toLowerCase().indexOf(low) > -1) brandAttrs.push({ el: el, attr: a, orig: val });
      });
    });
  })();

  // ---- description slot (hero lead) ----
  var leadEl = document.querySelector('.hero__lead') || document.querySelector('.intro__lead');
  var origLeadHtml = leadEl ? leadEl.innerHTML : null;

  // ---- contacts / socials originals ----
  var telLinks = [].slice.call(document.querySelectorAll('a[href^="tel:"]')).map(function (a) { return { a: a, href: a.getAttribute('href'), text: a.innerHTML }; });
  var origPhones = [];
  telLinks.forEach(function (t) { var tx = t.a.textContent.replace(/\s+/g, ' ').trim(); if (tx.length >= 5 && origPhones.indexOf(tx) < 0) origPhones.push(tx); });
  var waLinks = [].slice.call(document.querySelectorAll('a[href*="wa.me/"]')).map(function (a) { return { a: a, href: a.getAttribute('href') }; });
  var socSelector = 'a[href*="t.me/"],a[href*="instagram.com"],a[href*="vk.com"],a[href*="behance.net"],a[href*="facebook.com"],a[href*="youtube.com"],a[href*="tiktok.com"]';
  var socLinks = [].slice.call(document.querySelectorAll(socSelector)).map(function (a) { return { a: a, href: a.getAttribute('href') }; });

  // ---- logo ----
  var origMarks = [];
  var logos = [];
  var KEY = 'vx_tryon_v1';
  function demoId() {
    var parts = location.pathname.split('/').filter(Boolean);
    if (parts.length >= 2 && parts[0] === 'beauty') return parts[1];
    return parts[0] || 'demo';
  }
  function writeBrand(brand) {
    try {
      var m = JSON.parse(localStorage.getItem(KEY)) || {};
      if (brand && typeof brand === 'object') {
        var clean = {};
        ['name', 'monogram', 'accent', 'accent2', 'desc', 'phone', 'phoneWa', 'social', 'logo'].forEach(function (k) {
          if (typeof brand[k] === 'string' && brand[k]) clean[k] = brand[k];
        });
        m[demoId()] = clean;
      } else { delete m[demoId()]; }
      localStorage.setItem(KEY, JSON.stringify(m));
    } catch (e) {}
  }
  function storedBrand() {
    try {
      var b = (JSON.parse(localStorage.getItem(KEY)) || {})[demoId()];
      if (!b || typeof b !== 'object' || !b.name) return null;
      if (b.logo && String(b.logo).length > 300000) b.logo = null;
      return b;
    } catch (e) { return null; }
  }

  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lum(rgb) {
    var c = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function normHex(v) { var m = /^#[0-9a-f]{6}$/i.exec(String(v || '').trim()); return m ? m[0] : ''; }

  function applyName(name) {
    if (!name) return;
    brandSlots.forEach(function (s) { s.node.nodeValue = s.orig.replace(s.orig.trim(), name); });
    wordSlots.forEach(function (s) { s.el.textContent = name; });
    brandTexts.forEach(function (t) { if (t.node.parentNode) t.node.nodeValue = replaceSmart(t.orig, name); });
    brandAttrs.forEach(function (a) { a.el.setAttribute(a.attr, replaceSmart(a.orig, name)); });
    var re = new RegExp(escRe(origName), 'gi');
    document.title = orig.title.replace(re, name);
    document.querySelectorAll('.brand[data-vx-aria]').forEach(function (b) { b.setAttribute('aria-label', b.getAttribute('data-vx-aria').replace(re, name)); });
    if (descMeta) descMeta.setAttribute('content', orig.desc.replace(re, name));
    if (ogTitle) ogTitle.setAttribute('content', orig.ogTitle.replace(re, name));
    if (ogDesc) ogDesc.setAttribute('content', orig.ogDesc.replace(re, name));
  }
  function applyDesc(name, desc) {
    if (!desc) return;
    var full = name ? name + ' — ' + desc : desc;
    if (descMeta) descMeta.setAttribute('content', full);
    if (ogDesc) ogDesc.setAttribute('content', full);
    if (leadEl) leadEl.textContent = desc;
  }
  function applyAccent(accent) {
    var hex = normHex(accent); if (!hex) return;
    accentVars.forEach(function (v) { root.style.setProperty(v, hex); });
    var rgb = hexToRgb(hex);
    if (rgb) {
      var on = lum(rgb) > 0.42 ? '#141414' : '#ffffff';
      onVars.forEach(function (v) { root.style.setProperty(v, on); });
    }
    softVars.forEach(function (v) { root.style.setProperty(v, 'color-mix(in srgb, ' + hex + ' 14%, #ffffff)'); });
  }
  function applySecond(color) {
    var hex = normHex(color); if (!hex) return;
    secondVars.forEach(function (v) { root.style.setProperty(v, hex); });
  }
  function applyPhone(phone, wa) {
    var d = String(wa || phone || '').replace(/\D/g, ''); if (d.length < 10) return;
    if (d.length === 11 && d.charAt(0) === '8') d = '7' + d.slice(1);
    var shown = String(phone).slice(0, 24);
    telLinks.forEach(function (t) {
      t.a.setAttribute('href', 'tel:+' + d);
      if (/\d/.test(t.a.textContent) && t.a.textContent.replace(/\D/g, '').length >= 7) t.a.textContent = shown;
    });
    waLinks.forEach(function (w) { w.a.setAttribute('href', w.href.replace(/wa\.me\/\d+/, 'wa.me/' + d)); });
    // plain-text phone occurrences outside links (footer, contact cards)
    if (origPhones.length) {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (n) {
        if (n.parentElement && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)) return;
        var v = n.nodeValue;
        origPhones.forEach(function (ph) {
          var parts = ph.split(/[^\d+]+/).filter(function (x) { return x.length > 1; });
          if (v.indexOf(ph) > -1) v = v.split(ph).join(shown);
          else if (parts.length >= 2 && parts.every(function (p) { return v.indexOf(p) > -1; })) v = v.split(ph).join(shown);
        });
        if (v !== n.nodeValue) n.nodeValue = v;
      });
    }
  }
  function applySocial(url) {
    if (!url || !/^https?:\/\//i.test(url)) return;
    socLinks.forEach(function (s) { s.a.setAttribute('href', url); });
  }
  function applyLogo(logo) {
    logos.forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
    logos = [];
    origMarks.forEach(function (m) { if (m.el && m.el.parentNode) m.el.style.display = m.display; });
    origMarks = [];
    if (!logo) return;
    document.querySelectorAll('.brand__mark').forEach(function (m) {
      if (!m.querySelector('img')) origMarks.push({ el: m, display: m.style.display });
      m.style.display = 'none';
    });
    document.querySelectorAll('.brand').forEach(function (host) {
      var el = document.createElement('img');
      el.src = logo; el.alt = ''; el.className = 'vx-brand-logo';
      el.style.cssText = 'height:1.35em;width:auto;max-width:130px;object-fit:contain;border-radius:6px;flex:none;display:block';
      host.insertBefore(el, host.firstChild);
      logos.push(el);
    });
  }

  function reset() {
    document.title = orig.title;
    if (descMeta) descMeta.setAttribute('content', orig.desc);
    if (ogTitle) ogTitle.setAttribute('content', orig.ogTitle);
    if (ogDesc) ogDesc.setAttribute('content', orig.ogDesc);
    brandSlots.forEach(function (s) { s.node.nodeValue = s.orig; });
    wordSlots.forEach(function (s) { s.el.textContent = s.orig; });
    brandTexts.forEach(function (t) { if (t.node.parentNode) t.node.nodeValue = t.orig; });
    brandAttrs.forEach(function (a) { a.el.setAttribute(a.attr, a.orig); });
    document.querySelectorAll('.brand[data-vx-aria]').forEach(function (b) { b.setAttribute('aria-label', b.getAttribute('data-vx-aria')); });
    accentVars.concat(secondVars, onVars, softVars).forEach(function (v) { root.style.removeProperty(v); });
    if (leadEl && origLeadHtml !== null) leadEl.innerHTML = origLeadHtml;
    telLinks.forEach(function (t) { t.a.setAttribute('href', t.href); t.a.innerHTML = t.text; });
    waLinks.forEach(function (w) { w.a.setAttribute('href', w.href); });
    socLinks.forEach(function (s) { s.a.setAttribute('href', s.href); });
    logos.forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
    logos = [];
    origMarks.forEach(function (m) { if (m.el && m.el.parentNode) m.el.style.display = m.display; });
    origMarks = [];
  }

  window.addEventListener('message', function (ev) {
    if (ev.origin !== location.origin) return;
    var d = ev.data; if (!d || d.type !== 'vx:personalize') return;
    var b = d.brand;
    if(!d.preview)writeBrand(b);
    reset();
    if (!b || typeof b !== 'object') return;
    var name = b.name ? String(b.name).slice(0, 40).trim() : '';
    var desc = b.desc ? String(b.desc).slice(0, 140).trim() : '';
    if (name) applyName(name);
    applyAccent(b.accent);
    applySecond(b.accent2);
    applyDesc(name, desc);
    if (b.phone) applyPhone(String(b.phone), b.phoneWa || b.phone);
    applySocial(b.social);
    if (b.logo) applyLogo(String(b.logo).slice(0, 800000));
  });
  // Restore the saved personalization on every visit to this demo (including reloads).
  function boot() {
    var stored = storedBrand();
    if (!stored) return;
    reset();
    var name = stored.name ? String(stored.name).slice(0, 40).trim() : '';
    var desc = stored.desc ? String(stored.desc).slice(0, 140).trim() : '';
    if (name) applyName(name);
    applyAccent(stored.accent);
    applySecond(stored.accent2);window.vxContrast?.(stored);
    applyDesc(name, desc);
    if (stored.phone) applyPhone(String(stored.phone), stored.phoneWa || stored.phone);
    applySocial(stored.social);
    if (stored.logo) applyLogo(String(stored.logo).slice(0, 800000));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
