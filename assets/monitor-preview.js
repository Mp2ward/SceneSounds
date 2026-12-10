/* Patient monitor preview: a 30 second showcase of the Digital Training Centre training monitor.
   Self-contained (no network, no controls). A fixed "normal adult" patient; the live monitor, with
   patients, alarms, NIBP, 12 lead and AED, is for Digital Training Centre licence holders.
   Waveform shapes are the same maths the platform monitor uses. */
(function () {
  var SIM = 'https://digitaltrainingcentre.com/simulated-patient.html';
  var LIC = 'https://digitaltrainingcentre.com/licence.html#contact';

  function g(t, mu, s, a) { return a * Math.exp(-((t - mu) * (t - mu)) / (2 * s * s)); }
  function beat(t, rr) { var tT = 0.2 + Math.min(0.2, 0.26 * rr); return g(t, 0.06, 0.022, 0.12) + g(t, 0.145, 0.008, -0.1) + g(t, 0.165, 0.011, 1) + g(t, 0.19, 0.01, -0.2) + g(t, tT, 0.045, 0.26); }
  function pleth(x) { return x < 0 ? 0 : g(x, 0.13, 0.06, 1) + g(x, 0.36, 0.09, 0.42); }
  function co2(ph) { if (ph < 0.06) { return 0; } if (ph < 0.12) { return (ph - 0.06) / 0.06 * 0.9; } if (ph < 0.46) { return 0.9 + ((ph - 0.12) / 0.34) * 0.1; } if (ph < 0.52) { return 1 - (ph - 0.46) / 0.06; } return 0; }

  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

  function mount(box) {
    var LEN = parseFloat(box.getAttribute('data-seconds')) || 30;
    box.innerHTML =
      '<div class="mpv-screen">' +
        '<div class="mpv-top"><span>ADULT · Demo patient</span><span class="mpv-left" aria-live="off"></span></div>' +
        '<div class="mpv-body">' +
          '<canvas class="mpv-waves" aria-hidden="true"></canvas>' +
          '<div class="mpv-nums">' +
            '<div class="mpv-n hr"><small>HR <i>bpm</i></small><b data-k="hr">76</b></div>' +
            '<div class="mpv-n spo2"><small>SpO₂ <i>%</i></small><b data-k="spo2">98</b></div>' +
            '<div class="mpv-n bp"><small>NIBP <i>mmHg</i></small><b data-k="bp">122/78</b></div>' +
            '<div class="mpv-n rr"><small>RR <i>/min</i></small><b data-k="rr">14</b></div>' +
            '<div class="mpv-n co2"><small>EtCO₂ <i>kPa</i></small><b data-k="co2">4.8</b></div>' +
            '<div class="mpv-n temp"><small>Temp <i>°C</i></small><b data-k="temp">36.8</b></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="mpv-cover mpv-start"><button type="button" class="mpv-go">' + PLAY + '<span>Watch a 30 second preview</span></button><p>A demo patient on the training monitor. No sound.</p></div>' +
      '<div class="mpv-cover mpv-end" hidden><p class="mpv-lock">' + LOCK + 'Preview ended</p><b>The live monitor is for licence holders</b>' +
        '<div class="mpv-acts"><a class="mpv-btn" href="' + SIM + '" target="_blank" rel="noopener">Find out more</a><a class="mpv-btn ghost" href="' + LIC + '" target="_blank" rel="noopener">Become a licence holder</a></div>' +
        '<button type="button" class="mpv-again">↻ Watch the preview again</button></div>';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Patient monitor preview');

    var cv = box.querySelector('canvas'), cx = cv.getContext('2d');
    var left = box.querySelector('.mpv-left'), start = box.querySelector('.mpv-start'), end = box.querySelector('.mpv-end');
    var nums = {}; box.querySelectorAll('[data-k]').forEach(function (b) { nums[b.getAttribute('data-k')] = b; });
    var W = 0, H = 0, dpr = 1, x = 0, prev = [0, 0, 0], raf = 0, t0 = 0, last = 0, simT = 0, running = false, lastNum = 0;
    var hr = 76, rr = 14, nextBeat = 0, beatAt = -10, pulseAt = -10, beatRR = 60 / hr;
    var ROWS = [['II', '#5dff7a', 0.62], ['Pleth', '#5fd0ff', 0.5], ['CO₂', '#ffd84a', 0.55]];

    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      cv.width = W * dpr; cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
      labels(); x = 0;
    }
    function labels() {
      var rh = H / 3;
      cx.font = '600 11px system-ui, sans-serif';
      ROWS.forEach(function (row, i) { cx.fillStyle = row[1]; cx.fillText(row[0], 6, i * rh + 14); });
    }
    function sample(t) {
      if (t >= nextBeat) { beatAt = nextBeat; beatRR = 60 / hr; nextBeat += beatRR * (0.97 + Math.random() * 0.06); pulseAt = beatAt + 0.22; }
      var e = beat(t - beatAt, beatRR);
      var p = pleth((t - pulseAt) / beatRR);
      var c = co2((t % (60 / rr)) / (60 / rr));
      return [e, p, c];
    }
    function y(i, v) {
      var rh = H / 3, top = i * rh;
      if (i === 0) { return top + rh * 0.62 - v * rh * 0.5; }
      return top + rh * 0.86 - v * rh * (i === 1 ? 0.52 : 0.62);
    }
    var PX_PER_S = 0;
    function step(now) {
      if (!running) { return; }
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      var el = (now - t0) / 1000;
      PX_PER_S = W / 6;
      var cols = Math.max(1, Math.round(dt * PX_PER_S));
      for (var k = 0; k < cols; k++) {
        simT += 1 / PX_PER_S;
        var v = sample(simT), nx = x + 1;
        cx.fillStyle = '#000'; cx.fillRect(nx, 0, 10, H);
        for (var i = 0; i < 3; i++) {
          var ny = y(i, v[i]);
          if (x > 0) { cx.strokeStyle = ROWS[i][1]; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x, prev[i]); cx.lineTo(nx, ny); cx.stroke(); }
          prev[i] = ny;
        }
        x = nx;
        if (x >= W) { x = 0; cx.fillStyle = '#000'; cx.fillRect(0, 0, 40, H); labels(); }
      }
      if (now - lastNum > 2500) {
        lastNum = now;
        hr = 74 + Math.round(Math.random() * 5);
        nums.hr.textContent = hr;
        nums.spo2.textContent = 97 + Math.round(Math.random() * 2);
      }
      var rem = Math.max(0, Math.ceil(LEN - el));
      left.textContent = 'Preview 0:' + String(rem).padStart(2, '0');
      if (el >= LEN) { stop(true); return; }
      raf = requestAnimationFrame(step);
    }
    function go() {
      start.hidden = true; end.hidden = true; box.classList.add('live'); box.classList.remove('ended');
      size();
      running = true; t0 = last = lastNum = performance.now(); simT = 0; nextBeat = 0.3;
      left.textContent = 'Preview 0:' + String(Math.ceil(LEN)).padStart(2, '0');
      raf = requestAnimationFrame(step);
    }
    function stop(done) {
      running = false; cancelAnimationFrame(raf);
      box.classList.remove('live');
      if (done) { box.classList.add('ended'); left.textContent = 'Preview ended'; end.hidden = false; var a = end.querySelector('a'); if (a) { a.focus({ preventScroll: true }); } }
    }
    box.querySelector('.mpv-go').addEventListener('click', go);
    box.querySelector('.mpv-again').addEventListener('click', go);
    window.addEventListener('resize', function () { if (running) { size(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden && running) { stop(true); } });
    requestAnimationFrame(function () { size(); });
  }
  function init() { document.querySelectorAll('[data-monitor-preview]').forEach(mount); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
