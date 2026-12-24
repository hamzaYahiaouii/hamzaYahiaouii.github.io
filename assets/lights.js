// Small glowing lights drifting behind the page
(function () {
  var box = document.createElement('div');
  box.className = 'lights';
  box.setAttribute('aria-hidden', 'true');
  var count = window.innerWidth < 820 ? 22 : 45;
  function rand(a, b) { return a + Math.random() * (b - a); }
  for (var i = 0; i < count; i++) {
    var d = document.createElement('i'), size = rand(2, 5);
    d.style.cssText = 'left:' + rand(0, 100) + '%;top:' + rand(0, 100) + '%;width:' + size + 'px;height:' + size + 'px;' +
      '--c:' + (i % 3 ? '#fcd34d' : '#a855f7') + ';--x:' + rand(-140, 140) + 'px;--y:' + rand(-180, 180) + 'px;' +
      'animation-duration:' + rand(16, 34) + 's,' + rand(3, 7) + 's;animation-delay:-' + rand(0, 30) + 's,-' + rand(0, 7) + 's';
    box.appendChild(d);
  }
  document.body.prepend(box);
})();
