// Copy and fullscreen buttons for every code block.
(function () {
  var ICON_COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function btn(html, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'code-btn';
    b.innerHTML = html;
    b.setAttribute('aria-label', label);
    b.title = label;
    return b;
  }

  function copyText(text, onDone) {
    function done(ok) { onDone(ok); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.focus(); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(ok);
      } catch (e) { done(false); }
    }
  }

  var overlay = null;
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'code-overlay';
    var box = document.createElement('div');
    box.className = 'code-overlay-box';
    var bar = document.createElement('div');
    bar.className = 'code-overlay-bar';
    var copy = btn(ICON_COPY, 'Copy code');
    var close = btn(ICON_CLOSE, 'Close');
    bar.append(copy, close);
    var pre = document.createElement('pre');
    pre.className = 'code';
    box.append(bar, pre);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeOverlay(); });
    close.addEventListener('click', closeOverlay);
    copy.addEventListener('click', function () { flashCopy(copy, pre.textContent); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) closeOverlay(); });
    overlay._pre = pre;
    return overlay;
  }
  function closeOverlay() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.classList.remove('code-modal-open');
  }
  function openOverlay(html) {
    var ov = ensureOverlay();
    ov._pre.innerHTML = html;
    ov.classList.add('open');
    document.body.classList.add('code-modal-open');
  }

  function flashCopy(button, text) {
    copyText(text, function (ok) {
      var original = button.innerHTML;
      button.innerHTML = ok ? ICON_CHECK : ICON_COPY;
      button.classList.toggle('ok', ok);
      setTimeout(function () { button.innerHTML = original; button.classList.remove('ok'); }, 1200);
    });
  }

  function enhancePre(pre) {
    if (!pre || pre.dataset.codeTools) return;
    pre.dataset.codeTools = '1';
    var wrap = document.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var bar = document.createElement('div');
    bar.className = 'code-actions';
    var copy = btn(ICON_COPY, 'Copy code');
    var expand = btn(ICON_EXPAND, 'View fullscreen');
    copy.addEventListener('click', function () { flashCopy(copy, pre.textContent); });
    expand.addEventListener('click', function () { openOverlay(pre.innerHTML); });
    bar.append(copy, expand);
    wrap.appendChild(bar);
  }

  function enhanceAll(root) {
    (root || document).querySelectorAll('pre.code').forEach(enhancePre);
  }

  window.CodeTools = { enhancePre: enhancePre, enhanceAll: enhanceAll };
  document.addEventListener('DOMContentLoaded', function () { enhanceAll(document); });
})();
