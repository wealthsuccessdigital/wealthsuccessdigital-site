// Mobile menu
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Close' : 'Menu';
  });
})();

// Homepage hero: bars fill in sequence, then the check labels fade in
(function () {
  var bars = document.querySelectorAll('[data-bar]');
  if (!bars.length) return;
  var labels = document.querySelectorAll('[data-done]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DURATION = 1400;
  function frame(t) {
    var running = false;
    bars.forEach(function (el) {
      var p = Math.max(0, Math.min(1, (t - Number(el.dataset.delay)) / DURATION));
      var e = 1 - Math.pow(1 - p, 3);
      el.style.width = (Number(el.dataset.bar) * e).toFixed(1) + '%';
      if (p < 1) running = true;
    });
    labels.forEach(function (el) {
      el.style.transition = 'opacity .4s';
      if (t >= Number(el.dataset.done) + DURATION) el.style.opacity = '1';
    });
    return running;
  }
  if (reduce) { frame(1e9); return; }
  setTimeout(function () {
    var start = null;
    function step(now) {
      if (start === null) start = now;
      if (frame(now - start)) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, 300);
})();

// Contact form: submits to Formspree without leaving the page
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var thanks = document.getElementById('form-thanks');
  var error = document.getElementById('form-error');
  var reset = document.getElementById('form-reset');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('Request failed');
        var first = (form.elements.namedItem('name').value || '').trim().split(' ')[0];
        try { sessionStorage.setItem('wsdFirstName', first); } catch (err) {}
        form.reset();
        window.location.href = '/thank-you';
      })
      .catch(function () { error.hidden = false; })
      .then(function () { button.disabled = false; button.textContent = 'Send message'; });
  });
  if (reset) reset.addEventListener('click', function () {
    thanks.hidden = true;
    form.hidden = false;
    form.querySelector('input').focus();
  });
})();

// Thank-you page: greet by first name if we have it
(function () {
  var el = document.getElementById('thanks-name');
  if (!el || document.getElementById('contact-form')) return;
  var first = '';
  try { first = sessionStorage.getItem('wsdFirstName') || ''; sessionStorage.removeItem('wsdFirstName'); } catch (err) {}
  if (first) el.textContent = ', ' + first;
})();
