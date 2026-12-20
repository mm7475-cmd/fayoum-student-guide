(function () {
  'use strict';
  var LS_BUDGET = 'fayoum.budget.v1';
  var LS_CHECK = 'fayoum.check.v1';

  /* ---------- checklist ---------- */
  var boxes = document.querySelectorAll('#checklist input[type=checkbox]');
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(LS_CHECK) || '{}') || {}; } catch (e) { saved = {}; }
  boxes.forEach(function (b) {
    if (saved[b.getAttribute('data-k')]) b.checked = true;
    b.addEventListener('change', function () {
      saved[b.getAttribute('data-k')] = b.checked;
      try { localStorage.setItem(LS_CHECK, JSON.stringify(saved)); } catch (e) {}
    });
  });

  /* ---------- budget ---------- */
  var ids = ['income', 'rent', 'food', 'transport', 'other'];
  var el = {};
  ids.forEach(function (id) { el[id] = document.getElementById(id); });
  var result = document.getElementById('result');
  if (!result) return;

  var fmt = function (n) {
    var v = Math.round(n);
    return v.toLocaleString('en-US');
  };

  function read() {
    var out = {};
    ids.forEach(function (id) {
      var v = parseFloat(el[id].value);
      out[id] = isFinite(v) && v >= 0 ? v : 0;
    });
    return out;
  }

  function render() {
    var v = read();
    var total = v.rent + v.food + v.transport + v.other;
    var left = v.income - total;
    var realPct = v.income > 0 ? Math.round((total / v.income) * 100) : (total > 0 ? 100 : 0);
    var pct = Math.min(100, realPct);
    var ok = left >= 0;

    var html = '';
    html += '<div class="line"><span>الإيجار</span><b>' + fmt(v.rent) + ' جنيه</b></div>';
    html += '<div class="line"><span>الأكل</span><b>' + fmt(v.food) + ' جنيه</b></div>';
    html += '<div class="line"><span>المواصلات</span><b>' + fmt(v.transport) + ' جنيه</b></div>';
    html += '<div class="line"><span>مصاريف تانية</span><b>' + fmt(v.other) + ' جنيه</b></div>';
    html += '<div class="line"><span>إجمالي المصاريف</span><b>' + fmt(total) + ' جنيه</b></div>';
    html += '<div class="bar' + (ok ? '' : ' bad') + '"><i style="width:' + pct + '%"></i></div>';
    html += '<p class="barcap">المصاريف = ' + realPct + '% من الدخل</p>';

    if (v.income <= 0) {
      html += '<p class="verdict bad">اكتب الدخل الأول عشان نعرف الشهر يمشي ولا لأ.</p>';
    } else if (ok) {
      html += '<p class="verdict ok">الشهر ماشي: فاضل معاك ' + fmt(left) + ' جنيه. لو تقدر، خلّي جزء منهم احتياطي للطوارئ.</p>';
    } else {
      html += '<p class="verdict bad">الشهر مش ماشي: ناقص ' + fmt(-left) + ' جنيه. قلّل الأكل برّه، أو دور على سكن أرخص، أو قسّم الإيجار مع زميل.</p>';
    }
    result.innerHTML = html;

    var store = {};
    ids.forEach(function (id) { store[id] = el[id].value; });
    try { localStorage.setItem(LS_BUDGET, JSON.stringify(store)); } catch (e) {}
  }

  try {
    var b = JSON.parse(localStorage.getItem(LS_BUDGET) || 'null');
    if (b && typeof b === 'object') {
      ids.forEach(function (id) { if (b[id] !== undefined && b[id] !== '') el[id].value = b[id]; });
    }
  } catch (e) {}

  ids.forEach(function (id) { el[id].addEventListener('input', render); });
  render();

  var fill = document.getElementById('fill');
  if (fill) fill.addEventListener('click', function () {
    el.rent.value = 1500;
    el.food.value = 2000;
    el.transport.value = 286;
    el.other.value = 400;
    render();
  });
  var reset = document.getElementById('reset');
  if (reset) reset.addEventListener('click', function () {
    el.rent.value = 0; el.food.value = 0; el.transport.value = 0; el.other.value = 0;
    render();
  });

  /* ---------- active tab ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.tabs a'));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = secs.indexOf(en.target);
        if (i < 0) return;
        links.forEach(function (a) { a.classList.remove('on'); });
        links[i].classList.add('on');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    secs.forEach(function (s) { if (s) io.observe(s); });
  }
})();
