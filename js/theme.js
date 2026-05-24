/* ─────────────────────────────────────────────────────────────
   Vinora — téma (tmavé/světlé) + injekce fontů + plovoucí přepínač
   Načítej co nejdřív v <head>, ať nebliká.
   ───────────────────────────────────────────────────────────── */
(function () {
  var KEY = 'vinora-theme';
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var theme = saved === 'light' ? 'light' : 'dark'; // výchozí tmavé
  document.documentElement.setAttribute('data-theme', theme);

  // Google Fonts (Inter / Cormorant Garamond italic / JetBrains Mono)
  function injectFonts() {
    if (document.getElementById('vinora-fonts')) return;
    var pre1 = document.createElement('link');
    pre1.rel = 'preconnect'; pre1.href = 'https://fonts.googleapis.com';
    var pre2 = document.createElement('link');
    pre2.rel = 'preconnect'; pre2.href = 'https://fonts.gstatic.com'; pre2.crossOrigin = '';
    var l = document.createElement('link');
    l.id = 'vinora-fonts';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap';
    (document.head || document.documentElement).appendChild(pre1);
    (document.head || document.documentElement).appendChild(pre2);
    (document.head || document.documentElement).appendChild(l);
  }
  injectFonts();

  // Plovoucí přepínač — vytvoří se sám, žádný markup ve stránce netřeba
  function buildToggle() {
    if (document.getElementById('vinora-theme-toggle')) return;
    var btn = document.createElement('button');
    btn.id = 'vinora-theme-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Přepnout téma');
    btn.title = 'Přepnout světlé/tmavé téma';
    var css = document.createElement('style');
    css.textContent =
      '#vinora-theme-toggle{position:fixed;right:16px;bottom:16px;z-index:9000;width:42px;height:42px;' +
      'border-radius:999px;border:1px solid var(--border-2,#38353F);background:var(--white,#16151B);' +
      'color:var(--text,#F2EDE3);font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;' +
      'box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer;transition:transform .15s,background .15s}' +
      '#vinora-theme-toggle:hover{transform:scale(1.08)}';
    document.head.appendChild(css);
    function paint() {
      var t = document.documentElement.getAttribute('data-theme');
      btn.textContent = t === 'light' ? '☾' : '☀';
    }
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      var next = cur === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paint();
    });
    document.body.appendChild(btn);
    paint();
  }
  // Wordmark „Vin·ora" — „ora" do Cormorant kurzívy (bez zásahu do markupu stránek)
  function applyWordmark() {
    var sels = ['.header-brand-row', '.form-logo-text', '.hero-title', '.login-header h1', '.app-footer strong'];
    sels.forEach(function (s) {
      var els = document.querySelectorAll(s);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.getAttribute('data-wm')) continue;
        if (el.innerHTML.indexOf('Vinora') !== -1 && el.innerHTML.indexOf('wordmark-ora') === -1) {
          el.innerHTML = el.innerHTML.replace('Vinora', 'Vin<em class="wordmark-ora">ora</em>');
          el.setAttribute('data-wm', '1');
        }
      }
    });
  }

  function onReady() { buildToggle(); applyWordmark(); }
  if (document.body) onReady();
  else document.addEventListener('DOMContentLoaded', onReady);

  // veřejné API (volitelné)
  window.vinoraSetTheme = function (t) {
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    try { localStorage.setItem(KEY, t); } catch (e) {}
  };
})();
