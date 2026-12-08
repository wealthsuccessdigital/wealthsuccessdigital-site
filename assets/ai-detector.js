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

  var STYLES = {
    'Human Written': 'background:#cfe8d4;border-bottom:2px solid #2f7d46',
    'AI-Assisted': 'background:#fbeab0;border-bottom:2px dashed #8a6d12',
    'AI-Generated': 'background:#f7cdc7;border-bottom:2px double #9b1c1c'
  };

  function highlight(text, segments) {
    var legend = document.getElementById('legend');
    legend.textContent = '';
    Object.keys(STYLES).forEach(function (label) {
      legend.appendChild(el('span', label, STYLES[label] + ';padding:2px 8px'));
    });

    var out = document.getElementById('segments');
    out.textContent = '';
    var chars = Array.from(text); // counts emoji as one character, matching the API's positions
    var at = 0;
    segments.slice().sort(function (a, b) { return a.start - b.start; }).forEach(function (s) {
      var start = Math.max(s.start, at);
      if (s.end <= start) return;
      if (start > at) out.appendChild(document.createTextNode(chars.slice(at, start).join('')));
      var mark = el('mark', chars.slice(start, s.end).join(''), (STYLES[s.label] || '') + ';color:inherit');
      mark.title = s.label + ' (' + s.confidence + ' confidence)';
      out.appendChild(mark);
      at = s.end;
    });
    out.appendChild(document.createTextNode(chars.slice(at).join('')));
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
    highlight(data.text, data.segments);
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
