/* Enquiry list ("cart" for enquiries only: no prices, no payment).
   Stored in localStorage; the list is sent with the enquiry form. */
(function () {
  var KEY = 'hunarEnquiryList', MIN = 25;
  function read() { try { var l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function write(l) {
    try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('hunarcart'));
  }
  var api = window.HunarCart = {
    MIN: MIN,
    get: read,
    count: function () { return read().length; },
    has: function (slug) { return read().some(function (i) { return i.slug === slug; }); },
    add: function (item, qty) {
      var l = read(), q = Math.max(MIN, parseInt(qty, 10) || MIN), f = l.filter(function (i) { return i.slug === item.slug; })[0];
      if (f) f.qty = q; else l.push({ slug: item.slug, label: item.label, img: item.img, cat: item.cat, qty: q });
      write(l);
    },
    setQty: function (slug, qty) {
      var l = read(); l.forEach(function (i) { if (i.slug === slug) i.qty = Math.max(MIN, parseInt(qty, 10) || MIN); }); write(l);
    },
    remove: function (slug) { write(read().filter(function (i) { return i.slug !== slug; })); },
    clear: function () { write([]); },
    total: function () { return read().reduce(function (s, i) { return s + i.qty; }, 0); },
    summary: function () { return read().map(function (i) { return i.label + ' x ' + i.qty; }).join(' | '); }
  };

  var toast;
  function say(label) {
    if (!toast) {
      toast = document.createElement('div'); toast.className = 'cart-toast'; toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '';
    var s = document.createElement('span'); s.textContent = label + ' added to your enquiry list';
    var a = document.createElement('a'); a.href = 'enquiry.html'; a.textContent = 'View list (' + api.count() + ')';
    toast.appendChild(s); toast.appendChild(a);
    toast.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('show'); }, 3500);
  }

  function sync() {
    document.querySelectorAll('[data-add-enquiry]').forEach(function (b) {
      var on = api.has(b.dataset.slug);
      b.classList.toggle('added', on);
      b.textContent = on ? 'Added \u2713' : (b.dataset.long ? '+ Add to enquiry list' : '+ Add to list');
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-add-enquiry]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var qtyEl = document.getElementById('pdpQty');
    api.add({ slug: b.dataset.slug, label: b.dataset.label, img: b.dataset.img, cat: b.dataset.cat }, qtyEl ? qtyEl.value : MIN);
    say(b.dataset.label);
  });
  document.addEventListener('hunarcart', sync);
  window.addEventListener('storage', sync);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
