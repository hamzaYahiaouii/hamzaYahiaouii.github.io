// Analysis / Source Code tabs and the file explorer
(function () {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function color(code, path) {
    if (/\.(md|txt)$/i.test(path)) return esc(code);
    var hash = /(\.(py|ya?ml|sh|toml|txt)|Dockerfile|ignore)$/.test(path);
    var comment = hash ? '#[^\\n]*' : /\.(html|svg|xml)$/.test(path) ? '<!--[\\s\\S]*?-->' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
    var re = new RegExp('("""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)|(' + comment + ')|\\b(def|class|return|import|from|if|elif|else|for|while|in|not|and|or|try|except|with|as|raise|const|let|var|function|async|await|new|export|default|throw|catch|None|True|False|null|true|false|FROM|RUN|COPY|CMD|ENV|WORKDIR|EXPOSE|SELECT|WHERE)\\b|\\b(\\d+(?:\\.\\d+)?)\\b|\\b([A-Za-z_]\\w*)(?=\\()', 'g');
    var out = '', last = 0, m, cls = ['s', 'c', 'k', 'n', 'f'];
    while ((m = re.exec(code))) {
      for (var i = 0; i < 5; i++) if (m[i + 1] !== undefined) {
        out += esc(code.slice(last, m.index)) + '<span class="tok-' + cls[i] + '">' + esc(m[0]) + '</span>';
        last = re.lastIndex;
        break;
      }
    }
    return out + esc(code.slice(last));
  }
  function build(box) {
    var data = (window.SOURCES || {})[box.dataset.source];
    if (!data) return;
    var tree = el('div', 'tree'), view = el('div', 'viewer');
    var head = el('div', 'file-name', 'Select a file from the tree');
    var pre = el('pre', 'code', '// Pick a file on the left to read it');
    view.append(head, pre);
    if (window.CodeTools) window.CodeTools.enhancePre(pre);
    var root = {};
    Object.keys(data.files).forEach(function (path) {
      var parts = path.split('/'), node = root;
      parts.slice(0, -1).forEach(function (p) { node = node[p + '/'] = node[p + '/'] || {}; });
      node[parts[parts.length - 1]] = path;
    });
    function render(node, into) {
      Object.keys(node).sort(function (a, b) {
        return (b.endsWith('/') - a.endsWith('/')) || a.localeCompare(b);
      }).forEach(function (name) {
        if (name.endsWith('/')) {
          var d = el('details'), inner = el('div', 'sub-tree'), sum = el('summary');
          sum.append(el('span', 'folder'), el('span', '', name.slice(0, -1)));
          d.open = into === tree;
          d.append(sum, inner);
          render(node[name], inner);
          into.append(d);
          return;
        }
        var path = node[name], b = el('button', 'file'), py = /\.py$/.test(name);
        b.type = 'button';
        b.append(el('span', 'ficon' + (py ? ' py' : ''), py ? 'py' : '\u2022'), el('span', '', name));
        if (data.marked.indexOf(path) > -1) b.classList.add('changed');
        b.onclick = function () {
          tree.querySelectorAll('.file.active').forEach(function (f) { f.classList.remove('active'); });
          b.classList.add('active');
          head.textContent = path;
          var code = data.files[path];
          pre.innerHTML = code === null ? '// Content skipped (lockfile, archive or binary file)' : color(code, path);
          pre.scrollTop = pre.scrollLeft = 0;
        };
        into.append(b);
      });
    }
    render(root, tree);
    box.append(tree, view);
  }
  document.querySelectorAll('[data-source]').forEach(build);
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (!tab) return;
    var page = tab.parentNode.parentNode;
    tab.parentNode.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
    page.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== tab.dataset.tab; });
  });
})();
