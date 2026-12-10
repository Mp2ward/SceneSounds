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
        '<div class="me-end" hidden><p class="me-lock">' + LOCK + 'Preview ended</p><b>The live monitor is for licence holders</b>' +
          '<div class="me-acts"><a class="me-btn" href="' + SIM + '" target="_blank" rel="noopener">Find out more</a><a class="me-btn ghost" href="' + LIC + '" target="_blank" rel="noopener">Become a licence holder</a></div>' +
          '<button type="button" class="me-again">Watch again</button></div>' +
      '</div>' +
      '<p class="me-hint">Turn your phone sideways for a bigger view.</p>';
    var frame = box.querySelector('.me-frame'), go = box.querySelector('.me-go'), end = box.querySelector('.me-end');
    var ifr = null, tick = 0;    // the preview ends quietly after a minute: no countdown is shown
    function start() {
      end.hidden = true; go.hidden = true; frame.classList.add('live');
      if (ifr) { ifr.remove(); }
      ifr = document.createElement('iframe');
      ifr.title = 'Patient monitor preview';
      ifr.setAttribute('allow', 'fullscreen; autoplay');
      ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      ifr.src = SRC;
      frame.appendChild(ifr);
      clearTimeout(tick); tick = setTimeout(finish, LEN * 1000);
    }
    function finish() {
      clearTimeout(tick);
      if (ifr) { ifr.src = 'about:blank'; ifr.remove(); ifr = null; }
      frame.classList.remove('live');
      end.hidden = false;
    }
    go.addEventListener('click', start);
    box.querySelector('.me-again').addEventListener('click', start);
  }
  function init() { document.querySelectorAll('[data-monitor-embed]').forEach(mount); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
