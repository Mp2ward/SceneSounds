/* Patient monitor preview: the real Digital Training Centre training monitor (a demo patient), shown in a frame
   for one minute, then removed. The live monitor, with patient control, is for Digital Training Centre licence holders.
   Usage: <div class="mon-embed" data-monitor-embed data-poster="path/to/laptop-patient-monitor-1000.webp"></div> */
(function () {
  var SRC = 'https://digitaltrainingcentre.app/mon/demo?patient=normal&skin=classic';
  var SIM = 'https://digitaltrainingcentre.com/simulated-patient.html';
  var LIC = 'https://digitaltrainingcentre.com/licence.html#contact';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

  function mount(box) {
    var LEN = 60;
    var poster = box.getAttribute('data-poster') || '';
    box.innerHTML =
      '<div class="me-frame">' +
        (poster ? '<img class="me-poster" src="' + poster + '" width="1000" height="625" loading="lazy" alt="The training patient monitor with heart rate, oxygen saturation and an ECG trace">' : '') +
        '<button type="button" class="me-go">' + PLAY + '<span>Start the monitor</span></button>' +
        '<span class="me-left" hidden></span>' +
        '<div class="me-end" hidden><p class="me-lock">' + LOCK + 'Preview ended</p><b>The live monitor is for licence holders</b>' +
          '<div class="me-acts"><a class="me-btn" href="' + SIM + '" target="_blank" rel="noopener">Find out more</a><a class="me-btn ghost" href="' + LIC + '" target="_blank" rel="noopener">Become a licence holder</a></div>' +
          '<button type="button" class="me-again">Watch again</button></div>' +
      '</div>' +
      '<p class="me-hint">Turn your phone sideways for a bigger view. The preview runs for one minute.</p>';
    var frame = box.querySelector('.me-frame'), go = box.querySelector('.me-go'), left = box.querySelector('.me-left'), end = box.querySelector('.me-end');
    var ifr = null, tick = 0, stopAt = 0;

    function show() {
      var s = Math.max(0, Math.ceil((stopAt - Date.now()) / 1000));
      left.textContent = 'Preview 0:' + String(Math.min(59, s)).padStart(2, '0');
      if (s === 60) { left.textContent = 'Preview 1:00'; }
      if (Date.now() >= stopAt) { finish(); }
    }
    function start() {
      end.hidden = true; go.hidden = true; frame.classList.add('live');
      if (ifr) { ifr.remove(); }
      ifr = document.createElement('iframe');
      ifr.title = 'Patient monitor preview';
      ifr.setAttribute('allow', 'fullscreen; autoplay');
      ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      ifr.src = SRC;
      frame.insertBefore(ifr, left);
      stopAt = Date.now() + LEN * 1000;
      left.hidden = false; show();
      clearInterval(tick); tick = setInterval(show, 250);
    }
    function finish() {
      clearInterval(tick);
      if (ifr) { ifr.src = 'about:blank'; ifr.remove(); ifr = null; }
      frame.classList.remove('live');
      left.hidden = true; end.hidden = false;
    }
    go.addEventListener('click', start);
    box.querySelector('.me-again').addEventListener('click', start);
  }
  function init() { document.querySelectorAll('[data-monitor-embed]').forEach(mount); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
