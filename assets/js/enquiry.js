/* Project Hunar enquiry: floating button + popup + inline form on enquiry.html */
(function () {
  // Paste your Google Apps Script web-app URL here (see tools/lead-apps-script.gs).
  // While empty, the enquiry opens as a prefilled WhatsApp message instead (no photos).
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxZA2K1YPwUmtlsbI9mTMpA3IZUo9cQ1UvVQ1fZn6I7-mMyIkqsjQj1DarJrqFFkBwz/exec';
  var WHATSAPP = '917982799527';
  var MAX_FILES = 4, MAX_DIM = 1400;
  var STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];

  var FORM = '' +
    '<div class="enq-thanks" hidden><h3>Thank you for your enquiry!</h3>' +
    '<p>Our team will call you shortly with the bulk price, sampling cost and measurements.</p>' +
    '<p class="enq-mailnote">A confirmation with photos of our work is on its way to your email.</p>' +
    '<p><b>Project Hunar</b> is an initiative by <b>Anubhav NGO</b>, handmade by women artisans. ' +
    '<a href="https://projecthunar.in/" target="_blank" rel="noopener">projecthunar.in</a></p>' +
    '<button type="button" class="btn btn-ghost enq-again">Send another enquiry</button></div>' +
    '<div class="enq-grid">' +
    '<div class="enq-info"><h3>What we take care of</h3><ul>' +
    '<li><strong>Minimum order: 25 pieces</strong>Per product.</li>' +
    '<li><strong>Bulk price</strong>Quoted by us once we know your requirement.</li>' +
    '<li><strong>Sampling</strong>Sample available; cost shared by our team.</li>' +
    // '<li><strong>Measurements &amp; product photos</strong>Provided by us.</li>' +
    '</ul></div>' +
    '<form class="enq-form" novalidate>' +
    '<ol class="enq-steps" aria-label="Form progress"><li>Contact</li><li>Delivery address</li><li>Order details</li><li>Photos &amp; send</li></ol>' +
    '<fieldset class="enq-step" data-step="1"><legend>Your contact details</legend>' +
    '<label>Your name<input name="name" required autocomplete="name"></label>' +
    '<label>Mobile number<input name="mobile" type="tel" inputmode="numeric" required autocomplete="tel" placeholder="10-digit number"></label>' +
    '<label>Email <small>(we will send photos of our work)</small><input name="email" type="email" autocomplete="email" placeholder="you@example.com"></label></fieldset>' +
    '<fieldset class="enq-step" data-step="2" hidden><legend>Delivery address <small>(so we can plan shipping)</small></legend>' +
    '<label>Address line 1 <small>(house / building / street)</small><input name="address1" required autocomplete="address-line1" placeholder="e.g. 12, MG Road"></label>' +
    '<label>Address line 2 <small>(area / landmark, optional)</small><input name="address2" autocomplete="address-line2" placeholder="e.g. Near City Mall"></label>' +
    '<div class="enq-row"><label>City<input name="city" required autocomplete="address-level2"></label>' +
    '<label>PIN code<input name="pincode" inputmode="numeric" maxlength="6" required autocomplete="postal-code" placeholder="6 digits"></label></div>' +
    '<label>State<select name="state" required autocomplete="address-level1"><option value="">Select state</option>' + STATES.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label></fieldset>' +
    '<fieldset class="enq-step" data-step="3" hidden><legend>Your order</legend>' +
    '<label>Fabric<select name="fabric_source" required><option value="">Select</option>' +
    '<option>I will provide the fabric</option><option>Please source the fabric</option></select></label>' +
    '<label>Fabric material<input name="fabric_material" placeholder="e.g. cotton, silk, canvas"></label>' +
    '<label>Measurements <small>(optional)</small><input name="measurements" placeholder="Write the size you need"></label>' +
    '<label>I need a quote for<select name="quote_for" required><option value="">Select</option>' +
    '<option>Sample cost</option><option>Bulk order price</option><option>Both sample and bulk</option></select></label>' +
    '<label class="enq-qty">Number of pieces <small>(minimum 25 per product)</small><input name="quantity" type="number" inputmode="numeric" min="25" step="1" required placeholder="e.g. 50"></label>' +
    '<label>Timeline<select name="timeline" required><option value="">When do you need it?</option>' +
    '<option>Within 2 weeks</option><option>2 to 4 weeks</option><option>1 to 2 months</option><option>Flexible</option></select></label></fieldset>' +
    '<fieldset class="enq-step" data-step="4" hidden><legend>Reference photos &amp; review</legend>' +
    '<div class="enq-photos"><label>Upload photos <small>(optional, up to 4)</small><input name="photos" type="file" accept="image/*" multiple></label>' +
    '<div class="enq-thumbs"></div>' +
    '<label>Or paste links <small>(Google Drive, Instagram, Pinterest... separate several with a comma)</small><textarea name="photo_link" rows="2" placeholder="https://drive.google.com/..., https://instagram.com/..."></textarea></label></div>' +
    '<dl class="enq-review"></dl></fieldset>' +
    '<input class="enq-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<div class="enq-nav"><button type="button" class="btn btn-ghost enq-back" hidden>Back</button>' +
    '<button type="button" class="btn btn-primary enq-next">Next</button>' +
    '<button type="submit" class="btn btn-primary enq-send" hidden>Send enquiry</button></div>' +
    '<p class="enq-msg" role="status"></p></form></div>';

  function readImage(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve({ name: file.name.replace(/\.[^.]+$/, '') + '.jpg', mime: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.8).split(',')[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }

  function wire(root) {
    var form = root.querySelector('.enq-form'), msg = root.querySelector('.enq-msg');
    var C = window.HunarCart, listEl = document.createElement('section');
    listEl.className = 'enq-list'; root.insertBefore(listEl, root.querySelector('.enq-grid'));
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function renderList() {
      var items = C ? C.get() : [];
      if (!items.length) {
        listEl.innerHTML = '<h3>Your enquiry list</h3><p class="enq-list-empty">No products added yet. <a href="catalogue.html">Browse the catalogue</a> and tap <b>+ Add to list</b>, or just fill the form below.</p>';
        return;
      }
      listEl.innerHTML = '<h3>Your enquiry list <small>(' + items.length + (items.length === 1 ? ' product' : ' products') + ', ' + C.total() + ' pieces)</small></h3><ul>' +
        items.map(function (i) {
          return '<li data-slug="' + esc(i.slug) + '"><a href="product/' + esc(i.slug) + '.html"><img src="' + esc(i.img) + '" alt="" width="64" height="80"></a>' +
            '<div class="enq-list-name"><a href="product/' + esc(i.slug) + '.html">' + esc(i.label) + '</a><span>' + esc(i.cat) + '</span></div>' +
            '<label class="enq-list-qty">Pieces<input type="number" inputmode="numeric" min="25" step="1" value="' + i.qty + '" aria-label="Pieces for ' + esc(i.label) + '"></label>' +
            '<button type="button" class="enq-list-del" aria-label="Remove ' + esc(i.label) + '">&times;</button></li>';
        }).join('') + '</ul><p class="enq-list-note">Minimum 25 pieces per product. Prices are quoted by our team after you send the enquiry.</p>';
    }
    listEl.addEventListener('change', function (e) {
      var li = e.target.closest('li'); if (!li || !e.target.matches('input')) return;
      C.setQty(li.dataset.slug, e.target.value);
    });
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('.enq-list-del'); if (b) C.remove(b.closest('li').dataset.slug);
    });
    document.addEventListener('hunarcart', function () { renderList(); syncQty(); });
    renderList();
    var btn = form.querySelector('.enq-send'), fileIn = form.photos, thumbs = root.querySelector('.enq-thumbs');
    function say(t, ok) { msg.textContent = t; msg.className = 'enq-msg ' + (ok ? 'ok' : 'err'); }

    root.querySelector('.enq-again').addEventListener('click', function () {
      root.querySelector('.enq-thanks').hidden = true;
      root.querySelector('.enq-grid').hidden = false;
    });

    fileIn.addEventListener('change', function () {
      thumbs.innerHTML = '';
      var files = [].slice.call(fileIn.files);
      if (files.length > MAX_FILES) { say('Please choose up to ' + MAX_FILES + ' photos.', false); fileIn.value = ''; return; }
      say('', true);
      files.forEach(function (f) { var i = document.createElement('img'); i.alt = ''; i.src = URL.createObjectURL(f); thumbs.appendChild(i); });
    });

    function normMobile(v) { return String(v || '').replace(/[\s+\-]/g, '').replace(/^91(?=\d{10}$)/, ''); }
    function splitLinks(v) { return String(v || '').split(/[\s,;]+/).filter(Boolean); }
    var rules = {
      name: function (v) { return v.trim() ? '' : 'Please enter your name.'; },
      city: function (v) { return v.trim() ? '' : 'Please enter your city.'; },
      address1: function (v) { return v.trim().length >= 5 ? '' : 'Please enter your house / street address.'; },
      pincode: function (v) { return /^[1-9]\d{5}$/.test(v.trim()) ? '' : 'Enter a valid 6-digit PIN code.'; },
      state: function (v) { return v ? '' : 'Please select your state.'; },
      mobile: function (v) { return /^[6-9]\d{9}$/.test(normMobile(v)) ? '' : 'Enter a valid 10-digit mobile number (starts with 6, 7, 8 or 9).'; },
      email: function (v) { return !v.trim() || /^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Please check your email address.'; },
      quote_for: function (v) { return v ? '' : 'Please tell us what you need a quote for.'; },
      quantity: function (v) {
        if (form.quote_for.value === 'Sample cost' || (C && C.count())) return '';
        var t = String(v).trim();
        if (!t) return 'Please enter how many pieces you need.';
        if (!/^\d+$/.test(t)) return 'Enter a whole number, for example 50.';
        if (+t < 25) return 'Our minimum order is 25 pieces.';
        return +t > 100000 ? 'Please enter a smaller number or call us.' : '';
      },
      fabric_source: function (v) { return v ? '' : 'Please choose an option.'; },
      timeline: function (v) { return v ? '' : 'Please choose a timeline.'; },
      photo_link: function (v) {
        var l = splitLinks(v);
        if (l.length > 6) return 'Please add up to 6 links.';
        var bad = l.filter(function (u) { return !/^https?:\/\/\S+\.\S+/i.test(u); })[0];
        return bad ? 'Each link must start with https:// (check: ' + bad.slice(0, 40) + ')' : '';
      }
    };
    var errEls = {};
    Object.keys(rules).forEach(function (n) {
      var f = form.elements[n], span = document.createElement('span');
      span.className = 'enq-err'; span.id = 'enqerr-' + n + '-' + Math.random().toString(36).slice(2, 7);
      span.setAttribute('role', 'alert'); f.parentNode.appendChild(span);
      f.setAttribute('aria-describedby', span.id);
      if (f.required) f.setAttribute('aria-required', 'true');
      errEls[n] = span;
    });
    function check(n) {
      var f = form.elements[n], m = rules[n](f.value);
      errEls[n].textContent = m;
      if (m) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      f.classList.toggle('is-valid', !m && !!f.value.trim());
      return m;
    }
    Object.keys(rules).forEach(function (n) {
      var f = form.elements[n];
      f.addEventListener('blur', function () { check(n); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid')) check(n); });
      f.addEventListener('change', function () { check(n); });
    });
    var qtyRow = form.querySelector('.enq-qty');
    function syncQty() {
      var sampleOnly = form.quote_for.value === 'Sample cost', hide = sampleOnly || !!(C && C.count());
      qtyRow.hidden = hide; form.quantity.required = !hide;
      if (hide) { errEls.quantity.textContent = ''; form.quantity.removeAttribute('aria-invalid'); }
    }
    form.quote_for.addEventListener('change', syncQty); syncQty();
    form.mobile.addEventListener('input', function () {
      var p = form.mobile.value.replace(/[^\d+\s\-]/g, '');
      if (p !== form.mobile.value) form.mobile.value = p;
    });

    form.pincode.addEventListener('input', function () {
      var p = form.pincode.value.replace(/\D/g, '').slice(0, 6);
      if (p !== form.pincode.value) form.pincode.value = p;
    });

    // ---- step form ----
    var steps = [].slice.call(form.querySelectorAll('.enq-step')), crumbs = [].slice.call(form.querySelectorAll('.enq-steps li'));
    var back = form.querySelector('.enq-back'), next = form.querySelector('.enq-next'), cur = 0;
    function stepBad(i) {
      var bad = null;
      Object.keys(rules).forEach(function (n) { if (steps[i].contains(form.elements[n]) && check(n) && !bad) bad = n; });
      return bad;
    }
    function review() {
      var v = function (n) { return String(form.elements[n].value || '').trim(); };
      var rows = [['Products', C && C.count() ? C.get().map(function (i) { return i.label + ' (' + i.qty + ')'; }).join(', ') : ''], ['Name', v('name')], ['Mobile', v('mobile')], ['Email', v('email')],
        ['Deliver to', [v('address1'), v('address2'), v('city'), (v('state') + ' ' + v('pincode')).trim()].filter(Boolean).join(', ')],
        ['Fabric', v('fabric_source') + (v('fabric_material') ? ' (' + v('fabric_material') + ')' : '')],
        ['Quote for', v('quote_for') + (form.quote_for.value !== 'Sample cost' ? (C && C.count() ? ', ' + C.total() + ' pieces in total' : v('quantity') ? ', ' + v('quantity') + ' pieces' : '') : '')], ['Timeline', v('timeline')]];
      var dl = form.querySelector('.enq-review'); dl.innerHTML = '';
      rows.forEach(function (r) { if (!r[1]) return; var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd); });
    }
    function show(i) {
      cur = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      crumbs.forEach(function (c, k) { c.className = k < i ? 'done' : k === i ? 'on' : ''; if (k === i) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); });
      back.hidden = i === 0; next.hidden = i === steps.length - 1; btn.hidden = i !== steps.length - 1;
      if (i === steps.length - 1) review();
      say('', true);
    }
    function go(i) { show(i); var f = steps[i].querySelector('input,select,textarea'); if (f) f.focus(); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    next.addEventListener('click', function () {
      var bad = stepBad(cur);
      if (bad) { say('Please fix the highlighted fields.', false); form.elements[bad].focus(); return; }
      go(cur + 1);
    });
    back.addEventListener('click', function () { go(cur - 1); });
    show(0);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur < steps.length - 1) { next.click(); return; }
      var d = new FormData(form);
      if (d.get('website')) return;
      for (var i = 0; i < steps.length; i++) {
        var bad = stepBad(i);
        if (bad) { show(i); say('Please fix the highlighted fields.', false); form.elements[bad].focus(); return; }
      }
      say('', true);
      var mobile = normMobile(d.get('mobile'));
      var email = String(d.get('email') || '').trim();
      var link = splitLinks(d.get('photo_link')).join(' | ');
      var data = {
        photo_link: link,
        name: String(d.get('name')).trim(), city: String(d.get('city')).trim(),
        address1: String(d.get('address1')).trim(), address2: String(d.get('address2') || '').trim(), state: d.get('state'), pincode: String(d.get('pincode')).trim(), mobile: mobile, email: email,
        fabric_source: d.get('fabric_source'), fabric_material: String(d.get('fabric_material') || '').trim(),
        quote_for: d.get('quote_for'), measurements: String(d.get('measurements') || '').trim(),
        quantity: d.get('quote_for') === 'Sample cost' ? '' : (C && C.count() ? C.total() : parseInt(d.get('quantity'), 10)),
        products: C && C.count() ? C.summary() : '', timeline: d.get('timeline'), page: location.href, time: new Date().toISOString(), files: []
      };

      if (!ENDPOINT) {
        var text = 'Hello Project Hunar, I would like a bulk order enquiry.\nName: ' + data.name + '\nAddress: ' + [data.address1, data.address2, data.city, data.state, data.pincode].filter(Boolean).join(', ') +
          '\nMobile: ' + data.mobile + (email ? '\nEmail: ' + email : '') + '\nFabric: ' + data.fabric_source +
          (data.fabric_material ? ' (' + data.fabric_material + ')' : '') + (data.measurements ? '\nMeasurements: ' + data.measurements : '') + (data.products ? '\nProducts: ' + data.products.split(' | ').join(', ') : '') + '\nQuote for: ' + data.quote_for + (data.quantity ? '\nPieces: ' + data.quantity : '') + '\nTimeline: ' + data.timeline + (link ? '\nPhotos: ' + link : '');
        window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        say('Thank you! Please send the WhatsApp message that just opened. You can share your photos there.', true);
        return;
      }

      btn.disabled = true; say('Sending...', true);
      Promise.all([].slice.call(fileIn.files).map(readImage)).then(function (files) {
        data.files = files;
        return fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(data) });
      }).then(function () {
        form.reset(); thumbs.innerHTML = ''; if (C) C.clear();
        Object.keys(errEls).forEach(function (n) { errEls[n].textContent = ''; form.elements[n].removeAttribute('aria-invalid'); form.elements[n].classList.remove('is-valid'); });
        show(0); say('', true);
        root.querySelector('.enq-grid').hidden = true;
        root.querySelector('.enq-thanks').hidden = false;
        root.querySelector('.enq-thanks .enq-mailnote').hidden = !email;
        if (typeof fbq === 'function') fbq('track', 'Lead');
      }).catch(function () { say('Could not send. Please call +91 79827 99527.', false); })
        .then(function () { btn.disabled = false; });
    });
  }

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    var inline = document.getElementById('enquiryMount');
    if (inline) { inline.innerHTML = FORM; wire(inline); }

    // Enquiry opens the separate page (enquiry.html), no popup.
    if (!inline) {
      var fab = document.createElement('a');
      fab.href = 'enquiry.html'; fab.className = 'enq-fab';
      fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><path d="M4 5h16v11H8l-4 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Enquiry</span>';
      document.body.appendChild(fab);
      var fabLabel = fab.querySelector('span');
      function fabSync() { var n = window.HunarCart ? window.HunarCart.count() : 0; fabLabel.textContent = n ? 'Enquiry list (' + n + ')' : 'Enquiry'; }
      document.addEventListener('hunarcart', fabSync); window.addEventListener('storage', fabSync); fabSync();

      var ngo = document.createElement('a');
      ngo.href = 'https://www.anubhavngo.in'; ngo.target = '_blank'; ngo.rel = 'noopener';
      ngo.className = 'enq-fab enq-fab-ngo'; ngo.setAttribute('aria-label', 'Visit anubhavngo.in');
      ngo.innerHTML = '<img src="https://anubhavngo.in/wp-content/uploads/2025/07/Group-5-scaled.png" alt="Anubhav NGO"><span>Visit us on anubhavngo.in</span>';
      document.body.appendChild(ngo);
    }
  });
})();
