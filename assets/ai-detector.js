(function () {
  var form = document.getElementById('detect-form');
  var count = document.getElementById('word-count');
  var error = document.getElementById('detect-error');
  var result = document.getElementById('detect-result');
  var button = form.querySelector('button[type="submit"]');

  form.elements.text.addEventListener('input', function () {
    var t = this.value.trim();
    count.textContent = (t ? t.split(/\s+/).length : 0) + ' words (50 to 2,000)';
  });

  function el(tag, text, style) {
    var node = document.createElement(tag);
    node.textContent = text;
    if (style) node.style.cssText = style;
    return node;
  }

  function show(data) {
    document.getElementById('headline').textContent = data.headline;
    var scores = document.getElementById('scores');
    scores.textContent = '';
    [['Human', data.fraction_human], ['AI-assisted', data.fraction_ai_assisted], ['AI-generated', data.fraction_ai]]
      .forEach(function (row) {
        var box = el('div', '');
        box.appendChild(el('dt', row[0], 'font-size:13px;color:#4a5a50'));
        box.appendChild(el('dd', Math.round(row[1] * 100) + '%', 'margin:0;font-family:Poppins,Arial,sans-serif;font-size:32px;font-weight:600'));
        scores.appendChild(box);
      });
    var segments = document.getElementById('segments');
    segments.textContent = '';
    data.segments.forEach(function (s) {
      var box = el('div', '', 'background:#ffffff;border-radius:8px;padding:14px 16px');
      box.appendChild(el('p', s.label + ' · ' + s.confidence + ' confidence', 'font-size:12px;font-weight:600;color:#8a6d12'));
      box.appendChild(el('p', s.text, 'font-size:15px;line-height:24px;white-space:pre-wrap'));
      segments.appendChild(box);
    });
    result.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    result.hidden = true;
    button.disabled = true;
    button.textContent = 'Checking…';
    fetch('/api/detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: form.elements.passcode.value, text: form.elements.text.value })
    })
      .then(function (r) {
        return r.json().then(function (data) {
          if (!r.ok) throw new Error(data.error);
          show(data);
        });
      })
      .catch(function (err) { error.textContent = err.message || 'Something went wrong.'; error.hidden = false; })
      .then(function () { button.disabled = false; button.textContent = 'Check text'; });
  });
})();
