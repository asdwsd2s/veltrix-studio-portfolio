/* VELTRIX — extended personalization layer for the 6 new demo sites (mera, tau, detail, forma, denta, basa).
   Native handlers inside each demo apply name / monogram / accent / logo / [data-vx-desc] / [data-vx-phone] / [data-vx-wa].
   This layer adds: secondary colour, meta description, tel: links, social links, reset, and saving the brand
   (including the uploaded logo) in localStorage so a personalized demo survives reloads and internal navigation. */
(function () {
  var cs = document.currentScript;
  var secondVars = ((cs && cs.getAttribute('data-second')) || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var root = document.documentElement;
  var KEY = 'vx_tryon_v1';
  var socSelector = 'a[href*="t.me/"],a[href*="instagram.com"],a[href*="vk.com"],a[href*="behance.net"],a[href*="facebook.com"],a[href*="youtube.com"],a[href*="tiktok.com"]';
  function socList() { return [].slice.call(document.querySelectorAll(socSelector)); }
  var origSoc = socList().map(function (a) { return { a: a, href: a.getAttribute('href') }; });
  var descMeta = document.querySelector('meta[name="description"]');
  var ogDesc = document.querySelector('meta[property="og:description"]') || document.querySelector('meta[name="twitter:description"]');
  var origMeta = descMeta ? descMeta.getAttribute('content') || '' : '';
  var origOg = ogDesc ? ogDesc.getAttribute('content') || '' : '';
  function telList() { return [].slice.call(document.querySelectorAll('a[href^="tel:"]')); }
  var origTel = telList().map(function (a) { return { a: a, href: a.getAttribute('href'), html: a.innerHTML }; });
  function normHex(v) { var m = /^#[0-9a-f]{6}$/i.exec(String(v || '').trim()); return m ? m[0] : ''; }
  var origTitle = document.title;

  function demoId() {
    var parts = location.pathname.split('/').filter(Boolean);
    if (parts.length >= 2 && parts[0] === 'beauty') return parts[1];
    return parts[0] || 'demo';
  }
  function readStore() {
    try { var m = JSON.parse(localStorage.getItem(KEY)) || {}; return m; } catch (e) { return {}; }
  }
  function writeBrand(brand) {
    try {
      var m = readStore(), id = demoId();
      if (brand && typeof brand === 'object') {
        var clean = {};
        ['name', 'monogram', 'accent', 'accent2', 'desc', 'phone', 'phoneWa', 'social', 'logo'].forEach(function (k) {
          if (typeof brand[k] === 'string' && brand[k]) clean[k] = brand[k];
        });
        m[id] = clean;
      } else {
        delete m[id];
      }
      localStorage.setItem(KEY, JSON.stringify(m));
    } catch (e) {}
  }
  function storedBrand() {
    var b = readStore()[demoId()];
    if (!b || typeof b !== 'object' || !b.name) return null;
    if (b.logo && String(b.logo).length > 300000) b.logo = null;
    return b;
  }

  function restore() {
    secondVars.forEach(function (v) { root.style.removeProperty(v); });
    origSoc.forEach(function (s) { if (s.a && s.a.parentNode) s.a.setAttribute('href', s.href); });
    origTel.forEach(function (t) { if (t.a) { t.a.setAttribute('href', t.href); t.a.innerHTML = t.html; } });
    if (descMeta) descMeta.setAttribute('content', origMeta);
    if (ogDesc) ogDesc.setAttribute('content', origOg);
  }
  function apply(d, persist) {
    // newly rendered anchors (catalog/admin lists) join the tracked set before restoring
    socList().forEach(function (a) { if (!origSoc.some(function (s) { return s.a === a; })) origSoc.push({ a: a, href: a.getAttribute('href') }); });
    telList().forEach(function (a) { if (!origTel.some(function (t) { return t.a === a; })) origTel.push({ a: a, href: a.getAttribute('href'), html: a.innerHTML }); });
    restore();
    var b = d.brand;
    if (persist) writeBrand(b);
    if (!b || typeof b !== 'object') { document.title = origTitle; return; }
    var hex = normHex(b.accent2); if (hex) secondVars.forEach(function (v) { root.style.setProperty(v, hex); });
    var name = b.name ? String(b.name).slice(0, 40).trim() : '';
    var desc = b.desc ? String(b.desc).slice(0, 140).trim() : '';
    if (desc) {
      var full = name ? name + ' — ' + desc : desc;
      if (descMeta) descMeta.setAttribute('content', full);
      if (ogDesc) ogDesc.setAttribute('content', full);
    }
    var digits = String(b.phoneWa || b.phone || '').replace(/\D/g, '');
    if (digits.length === 11 && digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.length >= 10 && digits.length <= 15) {
      var shown = String(b.phone || '').slice(0, 24);
      origTel.forEach(function (t) {
        if (!t.a) return;
        t.a.setAttribute('href', 'tel:+' + digits);
        if (/\d/.test(t.a.textContent) && t.a.textContent.replace(/\D/g, '').length >= 7) t.a.textContent = shown;
      });
    }
    if (b.social && /^https?:\/\//i.test(b.social)) socList().forEach(function (a) { a.setAttribute('href', b.social); });
  }
  window.addEventListener('message', function (ev) {
    if (ev.origin !== location.origin) return;
    var d = ev.data; if (!d || d.type !== 'vx:personalize') return;
    apply(d, !d.preview);
  });
  // Restore the personalized demo after a reload, a direct open, or navigation inside the site.
  function boot() {
    var stored = storedBrand();
    if (stored) window.postMessage({ type: 'vx:personalize', brand: stored }, location.origin);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
