(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ids = ['name', 'title', 'company', 'phone', 'email', 'website'];
  var layout = '1';
  var DEFAULT_PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#0c2a1e"/>' +
    '<circle cx="100" cy="78" r="36" fill="#9fd9bd"/><path d="M28 200c4-46 36-70 72-70s68 24 72 70z" fill="#1f6b4c"/>' +
    '<path d="M88 130l12 22 12-22z" fill="#fff"/></svg>');
  var photo = DEFAULT_PHOTO;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function generate() {
    var v = {};
    ids.forEach(function (i) { v[i] = esc($(i).value.trim()); });
    var card = $('card');
    card.className = 'card l' + layout;
    card.innerHTML =
      '<div class="c-photo"><img src="' + photo + '" alt=""></div>' +
      '<div class="c-div"></div>' +
      '<div class="c-info">' +
        '<h2>' + (v.name || 'Your Name') + '</h2>' +
        '<p class="c-role"><i class="fa-solid fa-briefcase"></i> ' + (v.title || 'Job Title') + '</p>' +
        (v.phone ? '<div class="c-line first"><i class="fa-solid fa-phone"></i>' + v.phone + '</div>' : '') +
        (v.email ? '<div class="c-line"><i class="fa-solid fa-envelope"></i>' + v.email + '</div>' : '') +
        (v.website ? '<div class="c-line"><i class="fa-solid fa-globe"></i>' + v.website + '</div>' : '') +
      '</div>' +
      '<div class="c-company"><i class="fa-solid fa-cube"></i><span>' + (v.company || '') + '</span></div>' +
      '<div class="c-qr" id="qr"></div>';
    makeQR();
    $('formPhoto').src = photo;
  }

  function makeQR() {
    var box = $('qr');
    if (!box || typeof QRCode === 'undefined') { if (box) box.remove(); return; }
    var web = $('website').value.trim();
    var url = web ? (/^https?:\/\//i.test(web) ? web : 'https://' + web) : 'https://example.com';
    new QRCode(box, { text: url, width: 128, height: 128, colorDark: '#000000', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
  }

  /* ---------- Download: draws the card directly on a canvas (pixel-exact) ---------- */
  var THEMES = {
    green:  { a: '#00e676', b: '#00d1ff', bg: ['#04120c', '#06241a', '#03100a'], t: '#e8fff3' },
    gold:   { a: '#f5b82e', b: '#ffd978', bg: ['#120c02', '#241a06', '#0e0a02'], t: '#fff6e0' },
    purple: { a: '#8a3ffc', b: '#c19bff', bg: ['#0d0620', '#1a0d3a', '#09041a'], t: '#f3ecff' },
    black:  { a: '#e8e8e8', b: '#9aa0a6', bg: ['#000000', '#141414', '#000000'], t: '#ffffff' },
    silver: { a: '#c9d1d9', b: '#ffffff', bg: ['#0c121a', '#1b2430', '#0a0f16'], t: '#f1f5f9' }
  };
  var SANS = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';
  var SERIF = 'Georgia, "Times New Roman", serif';
  var ICON = { user: '\uf007', briefcase: '\uf0b1', phone: '\uf095', mail: '\uf0e0', globe: '\uf0ac', cube: '\uf1b2' };

  function loadImg(src) {
    return new Promise(function (res) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { res(null); };
      i.src = src;
    });
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function fit(c, text, weight, size, family, maxW) {
    while (size > 12) { c.font = weight + ' ' + size + 'px ' + family; if (c.measureText(text).width <= maxW) break; size -= 1; }
    return size;
  }
  function qrCanvas(text) {
    var box = document.createElement('div');
    new QRCode(box, { text: text, width: 256, height: 256, colorDark: '#000000', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    return box.querySelector('canvas');
  }

  async function renderCard() {
    var K = 3, W = 1050, H = 600;
    var th = THEMES[document.documentElement.getAttribute('data-theme')] || THEMES.green;
    var v = {}; ids.forEach(function (i) { v[i] = $(i).value.trim(); });
    var canvas = document.createElement('canvas'); canvas.width = W * K; canvas.height = H * K;
    var c = canvas.getContext('2d'); c.scale(K, K);
    var iconsOk = false;
    try { await document.fonts.load('900 24px "Font Awesome 6 Free"'); iconsOk = document.fonts.check('900 24px "Font Awesome 6 Free"'); } catch (e) {}
    var photoImg = await loadImg(photo);

    // background + clip
    c.save(); rr(c, 0, 0, W, H, 28); c.clip();
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, th.bg[0]); g.addColorStop(0.55, th.bg[1]); g.addColorStop(1, th.bg[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    // swooshes
    var bx = W * 0.54, g1 = c.createLinearGradient(bx, 0, W, 0);
    g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(0.5, th.a); g1.addColorStop(1, th.b);
    c.globalAlpha = 0.85; c.fillStyle = g1; c.beginPath(); c.moveTo(bx, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.22); c.closePath(); c.fill();
    var sw = W * 0.75, sy = H * 0.76 - H * 0.12, sh = H * 0.12;
    var g2 = c.createLinearGradient(0, 0, sw, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, th.a); g2.addColorStop(1, th.b);
    c.globalAlpha = 0.8; c.fillStyle = g2; c.beginPath();
    c.moveTo(0, sy + sh * 0.6); c.lineTo(sw, sy + sh); c.lineTo(sw, sy + sh * 0.7); c.lineTo(0, sy + sh * 0.2); c.closePath(); c.fill();
    c.globalAlpha = 1; c.restore();

    // border
    c.lineWidth = 5; c.strokeStyle = th.a; rr(c, 2.5, 2.5, W - 5, H - 5, 26); c.stroke();

    function icon(name, x, y, size) {
      if (!iconsOk) return;
      c.fillStyle = th.a; c.font = '900 ' + size + 'px "Font Awesome 6 Free"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ICON[name], x, y);
    }
    function text(t, x, y, weight, size, family, color, maxW, align) {
      var sz = fit(c, t, weight, size, family, maxW);
      c.font = weight + ' ' + sz + 'px ' + family; c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y);
    }
    function circlePhoto(cx, cy, r) {
      c.save(); c.shadowColor = th.a; c.shadowBlur = 28; c.beginPath(); c.arc(cx, cy, r + 6, 0, 7); c.fillStyle = th.a; c.fill(); c.restore();
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.fillStyle = '#0a1a13'; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      if (photoImg) {
        var iw = photoImg.naturalWidth || 200, ih = photoImg.naturalHeight || 200, s = Math.max(2 * r / iw, 2 * r / ih);
        c.drawImage(photoImg, cx - iw * s / 2, cy - ih * s / 2, iw * s, ih * s);
      }
      c.restore();
    }

    var lay = layout, name = v.name || 'Your Name', role = v.title || 'Job Title';
    var lines = [];
    if (v.phone) lines.push(['phone', v.phone]);
    if (v.email) lines.push(['mail', v.email]);
    if (v.website) lines.push(['globe', v.website]);

    if (lay === '3') {
      circlePhoto(W / 2, 170, 120);
      text(name, W / 2, 352, '400', 60, SERIF, th.a, 900, 'center');
      text(role, W / 2, 418, '400', 34, SANS, th.t, 900, 'center');
      if (lines[0]) {
        var lw0 = (function () { c.font = '400 26px ' + SANS; return c.measureText(lines[0][1]).width; })();
        icon(lines[0][0], W / 2 - lw0 / 2 - 24, 472, 24);
        text(lines[0][1], W / 2 + 12, 472, '400', 26, SANS, th.t, 800, 'center');
      }
    } else {
      var x0 = 450;
      if (lay === '1') {
        circlePhoto(208, 292, 148);
        c.fillStyle = th.a; var dg = c.createLinearGradient(0, 130, 0, 470);
        dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(0.5, th.a); dg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = dg; c.fillRect(401, 130, 3, 340);
      } else { x0 = 70; }
      var maxW = W - x0 - 70;
      text(name, x0, 150, '400', lay === '2' ? 74 : 66, SERIF, th.a, maxW);
      icon('briefcase', x0 + 14, 226, 26); text(role, x0 + 44, 226, '400', 34, SANS, th.t, maxW - 44);
      lines.forEach(function (l, i) {
        var y = 302 + i * 56, mw = (y > 340 && lay === '1') ? 365 : maxW - 44;
        icon(l[0], x0 + 14, y, 24); text(l[1], x0 + 44, y, '400', 27, SANS, th.t, mw);
      });
    }
    // company
    if (v.company) {
      var cx = lay === '3' ? W / 2 : 70;
      if (lay === '3') {
        c.font = '400 28px ' + SANS; var cw = c.measureText(v.company).width;
        icon('cube', W / 2 - cw / 2 - 26, 548, 32); text(v.company, W / 2 + 14, 548, '400', 28, SANS, th.t, 700, 'center');
      } else { icon('cube', cx + 16, 548, 34); text(v.company, cx + 48, 548, '400', 28, SANS, th.t, 330); }
    }
    // QR
    if (lay !== '3' && typeof QRCode !== 'undefined') {
      var web = v.website, url = web ? (/^https?:\/\//i.test(web) ? web : 'https://' + web) : 'https://example.com';
      var q = qrCanvas(url);
      if (q) {
        var qs = 178, qx = W - 42 - qs, qy = H - 36 - qs;
        c.fillStyle = '#fff'; rr(c, qx, qy, qs, qs, 10); c.fill();
        c.imageSmoothingEnabled = false; c.drawImage(q, qx + 10, qy + 10, qs - 20, qs - 20);
      }
    }
    return canvas;
  }

  function download() {
    var btn = $('downloadBtn'), old = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing...';
    renderCard().then(function (canvas) {
      var a = document.createElement('a');
      var n = ($('name').value.trim() || 'business-card').replace(/\s+/g, '-').toLowerCase();
      a.download = n + '-card.png'; a.href = canvas.toDataURL('image/png'); a.click();
    }).catch(function (e) { console.error(e); alert('Could not create the image. Please try again.'); })
      .then(function () { btn.innerHTML = old; });
  }

  ids.forEach(function (i) { $(i).addEventListener('input', generate); });

  $('photoInput').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () { photo = r.result; generate(); };
    r.readAsDataURL(f);
  });

  $('swatches').addEventListener('click', function (e) {
    var b = e.target.closest('.sw');
    if (!b) return;
    document.querySelectorAll('.sw').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    document.documentElement.setAttribute('data-theme', b.dataset.theme);
  });

  $('layouts').addEventListener('click', function (e) {
    var b = e.target.closest('.lay');
    if (!b) return;
    document.querySelectorAll('.lay').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    layout = b.dataset.layout;
    generate();
  });

  $('downloadBtn').addEventListener('click', download);
  window.generate = generate;
  generate();
})();
