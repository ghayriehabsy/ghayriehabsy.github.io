(function () {
  'use strict';
  var d = document, akar = d.documentElement;
  var $ = function (s) { return d.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var jeda = akar.classList.contains('jeda');
  var WARNA = {}, WARNA_FASA = [], FASA = ['R', 'S', 'T'], TAU = Math.PI * 2;
  function bacaWarna() {
    var s = getComputedStyle(akar);
    ['latar', 'tinta', 'redup', 'samar', 'garis', 'garis2', 'sinyal'].forEach(function (n) { WARNA[n] = s.getPropertyValue('--' + n).trim(); });
    WARNA_FASA = [WARNA.tinta, WARNA.redup, WARNA.samar];
  }

  /* ---------- menu semua bagian ---------- */
  var laci = $('.menu');
  var namaMenu = $$('.menu nav a'), fotoMenu = $$('.menu__gambar figure');
  function nyalaMenu(a) { namaMenu.forEach(function (p, i) { p.classList.toggle('nyala', p === a); fotoMenu[i].classList.toggle('tampil', p === a); }); }
  function menuKini() { nyalaMenu($('.menu nav a.kini') || namaMenu[0]); }
  function sorotMenu(e) { var a = e.target.closest('a'); if (a) nyalaMenu(a); }
  /* foto menu diunduh begitu tombolnya didekati atau ditekan, supaya sudah siap saat nama bagian disorot */
  function siapkanMenu() { $$('.menu__gambar img').forEach(function (g) { g.loading = 'eager'; }); }
  ['pointerenter', 'focus'].forEach(function (n) { $('.bar__menu').addEventListener(n, siapkanMenu, { once: true }); });
  $('.bar__menu').addEventListener('click', function () { siapkanMenu(); menuKini(); laci.showModal(); });
  $('.menu nav').addEventListener('pointerover', sorotMenu);
  $('.menu nav').addEventListener('focusin', sorotMenu);
  $('.menu nav').addEventListener('pointerleave', menuKini);
  $('.menu__tutup').addEventListener('click', function () { laci.close(); });
  laci.addEventListener('click', function (e) { if (e.target.closest('a')) laci.close(); });

  /* ---------- nama: huruf menyala satu per satu ---------- */
  var urut = 0;
  $$('.nama > span').forEach(function (baris) {
    var t = baris.textContent; baris.textContent = '';
    t.split('').forEach(function (c) { var s = d.createElement('span'); s.className = 'h'; s.style.setProperty('--i', urut++); s.textContent = c; baris.appendChild(s); });
  });
  if (!jeda) {
    akar.classList.add('gelap');
    var nyalakan = function () { akar.classList.remove('memuat'); setTimeout(function () { akar.classList.remove('gelap'); }, 220); };
    if (akar.classList.contains('memuat')) {
      var angka = $('#muat'), muat0 = performance.now();
      requestAnimationFrame(function maju(t) {
        var k = Math.min((t - muat0) / 1150, 1), n = Math.round(100 * (1 - Math.pow(1 - k, 2)));
        angka.textContent = n; $('.muat').style.setProperty('--n', n);
        if (k < 1) requestAnimationFrame(maju); else setTimeout(nyalakan, 160);
      });
    } else nyalakan();
  }

  /* ---------- pita: isi digandakan supaya putarannya mulus ---------- */
  $$('.pita__isi').forEach(function (p) { p.innerHTML = p.innerHTML.repeat(p.children.length < 9 ? 10 : 2); });

  /* ---------- tab ---------- */
  var tabUkur = $$('[role=tablist]').map(function (wadah) {
    var tab = Array.prototype.slice.call(wadah.querySelectorAll('[role=tab]')), sorotTab = wadah.querySelector('.tab__sorot'), kini = 0;
    function pilih(i, fokus) {
      kini = i;
      tab.forEach(function (b, n) { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; d.getElementById(b.getAttribute('aria-controls')).hidden = n !== i; });
      if (sorotTab) { sorotTab.style.width = tab[i].offsetWidth + 'px'; sorotTab.style.transform = 'translateX(' + tab[i].offsetLeft + 'px)'; }
      if (fokus) tab[i].focus();
    }
    tab.forEach(function (b, i) {
      b.addEventListener('click', function () { pilih(i); });
      b.addEventListener('keydown', function (e) {
        var ke = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tab.length - 1 };
        if (e.key in ke) { e.preventDefault(); pilih((ke[e.key] + tab.length) % tab.length, true); }
      });
    });
    pilih(0);
    return function () { pilih(kini); };
  });

  /* ---------- proyek: daftar ringkas dibuat dari kartunya, jadi isinya selalu sama ---------- */
  var daftar = $('#lihat-daftar'), lihatKartu = $('#lihat-kartu'), saklar = $$('.saklar button');
  function lihat(apa) { var k = apa === 'kartu'; lihatKartu.hidden = !k; daftar.hidden = k; saklar.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lihat === apa); }); minta(); }
  $$('#lihat-kartu .utama, #lihat-kartu .mini').forEach(function (k) {
    var li = d.createElement('li'), b = d.createElement('button'), g = k.querySelector('img'), j = d.createElement('b'), s = d.createElement('span'), f = d.createElement('img');
    b.type = 'button'; f.alt = ''; f.width = 112; f.height = 66; f.loading = 'lazy'; f.src = g ? g.getAttribute('src') : 'ikon.svg'; if (!g) f.style.objectFit = 'contain';
    j.textContent = k.querySelector('h3,h4').textContent; s.textContent = (k.querySelector('.org') || k.querySelector('.alat') || { textContent: k.querySelector('p').textContent.split('. ')[0].replace(/\.$/, '') }).textContent;
    b.append(f, j, s); li.appendChild(b); daftar.appendChild(li);
    b.addEventListener('click', function () { lihat('kartu'); k.tabIndex = -1; scrollTo({ top: k.getBoundingClientRect().top + scrollY - innerHeight * 0.14, behavior: jeda ? 'auto' : 'smooth' }); k.focus({ preventScroll: true }); });
  });
  saklar.forEach(function (b) { b.addEventListener('click', function () { lihat(b.dataset.lihat); }); });
  /* ---------- catatan: saring, cari, salin ---------- */
  var baris = $$('.catat li'), jenis = '', cari = $('#cari'), tblSaring = $$('.saring__jenis button');
  function saring() {
    var q = cari.value.trim().toLowerCase(), n = 0;
    baris.forEach(function (b) { var ada = (!jenis || b.dataset.jenis === jenis) && (b.textContent + ' ' + b.closest('.tahun').firstChild.textContent).toLowerCase().indexOf(q) >= 0; b.hidden = !ada; n += ada; });
    $$('.tahun').forEach(function (t) { t.hidden = !t.querySelector('li:not([hidden])'); });
    $('#jumlah').textContent = n + ' of ' + baris.length; $('.kosong').hidden = n > 0;
    tblSaring.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.saring === jenis); });
  }
  tblSaring.forEach(function (t) { t.addEventListener('click', function () { jenis = t.dataset.saring; saring(); }); });
  cari.addEventListener('input', saring);
  $('#ulang').addEventListener('click', function () { jenis = ''; cari.value = ''; saring(); cari.focus(); });
  $$('.salin').forEach(function (b) {
    b.addEventListener('click', function () {
      var kode = b.previousElementSibling, selesai = function (ok) { b.textContent = ok ? 'Copied' : 'Selected'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); };
      function pilihTeks() { getSelection().selectAllChildren(kode); selesai(false); }
      if (navigator.clipboard) navigator.clipboard.writeText(kode.textContent).then(function () { selesai(true); }, pilihTeks); else pilihTeks();
    });
  });

  /* ---------- kontak: topik menjadi judul email ---------- */
  $('#ajak').addEventListener('change', function (e) { $('#surel').href = 'mailto:ghayriealghifary@upi.edu?subject=' + encodeURIComponent(e.target.value); });

  /* ---------- jam di Bandung ---------- */
  function jam() { $('#jam').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(new Date()); }
  jam(); setInterval(jam, 15000);

  /* ---------- kalimat menyala kata demi kata ---------- */
  var kataMenyala = [];
  $$('.menyala').forEach(function (p) {
    var isi = p.textContent.split(' '); p.textContent = '';
    isi.forEach(function (k, i) { var s = d.createElement('span'); s.textContent = k; p.append(s, i < isi.length - 1 ? ' ' : ''); kataMenyala.push(s); });
  });

  /* ---------- tepi kartu menyala mengikuti kursor ---------- */
  $$('.utama, .kartu').forEach(function (k) {
    k.addEventListener('pointermove', function (e) { var r = k.getBoundingClientRect(); k.style.setProperty('--mx', e.clientX - r.left + 'px'); k.style.setProperty('--my', e.clientY - r.top + 'px'); });
  });

  /* ---------- muncul saat digulir, angka menghitung, foto berwarna ---------- */
  function hitung(el) {
    var akhir = el.textContent, n = parseFloat(el.dataset.n), desimal = (akhir.split('.')[1] || '').length, t0 = null;
    if (jeda) return;
    requestAnimationFrame(function langkah(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / 1100, 1);
      el.textContent = k < 1 ? (n * (1 - Math.pow(1 - k, 3))).toFixed(desimal) : akhir;
      if (k < 1) requestAnimationFrame(langkah);
    });
  }
  function tampilkan(el) { el.classList.add('tampil'); var a = el.querySelector('[data-n]'); if (a) hitung(a); }
  $$('.rv').forEach(function (el) { var i = Array.prototype.indexOf.call(el.parentNode.children, el); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); });
  if ('IntersectionObserver' in window) {
    var muncul = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { muncul.unobserve(e.target); tampilkan(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { muncul.observe(el); });
    var warna = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('nyala', e.isIntersecting); });
    }, { rootMargin: '-22% 0px -22% 0px' });
    $$('.foto').forEach(function (el) { warna.observe(el); });
  } else {
    $$('.rv').forEach(tampilkan);
    $$('.foto').forEach(function (el) { el.classList.add('nyala'); });
  }

  /* ---------- busbar kemajuan: PMT tiap bagian masuk saat dilewati ---------- */
  var BAGIAN = ['top', 'about', 'experience', 'projects', 'recognition', 'contact'];
  var bagian = BAGIAN.map(function (id, i) { return { id: id, el: d.getElementById(id), bus: $$('.bus i')[i], menu: $('.menu a[href="#' + id + '"]'), y: 0 }; });
  var lebar = $('.lebar__bingkai'), antre = false, sorot = $('.dermaga__sorot'), dermaga = $('.dermaga'), chip = $('#kini'), bar = $('.bar'), gedung = $('.panggung__latar'), orang = $('.panggung__orang'), nama = $('.nama'), tx = 0, ty = 0;
  function lewat(el, dari, sampai) { var r = el.getBoundingClientRect(); return Math.max(0, Math.min(1, (innerHeight * dari - r.top) / (innerHeight * (dari - sampai)))); }

  var linimasa = $('.linimasa'), titikWaktu = $$('.linimasa > li');
  var sisi = $$('.sisi a').map(function (a) { return { a: a, el: $(a.getAttribute('href')) }; });

  function gulir() {
    bar.classList.toggle('padat', scrollY > 24); antre = false;
    var vh = innerHeight, batas = vh * 0.5, kini = bagian[0], ujung = d.documentElement.scrollHeight;
    bagian.forEach(function (p, i) { p.y = i ? p.el.getBoundingClientRect().top : -scrollY; });
    bagian.forEach(function (p, i) {
      var a = i ? p.y : p.y + batas, b = i < bagian.length - 1 ? bagian[i + 1].y : ujung - scrollY - vh + batas, n = Math.max(0, Math.min(1, (batas - a) / Math.max(1, b - a)));
      p.bus.style.setProperty('--n', n.toFixed(3)); p.bus.classList.toggle('masuk', n > 0); if (n > 0) kini = p;
    });
    if (chip.dataset.id !== kini.id) {
      chip.dataset.id = kini.id; chip.innerHTML = kini.menu.innerHTML; bagian.forEach(function (p) { p.menu.classList.toggle('kini', p === kini); });
    }
    dermaga.classList.toggle('turun', scrollY < vh * 0.55);
    var aktif = $('.dermaga a[href="#' + kini.id + '"]');
    $$('.dermaga a').forEach(function (a) { a.classList.toggle('kini', a === aktif); if (a === aktif) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    sorot.style.opacity = aktif ? 1 : 0; if (aktif) { sorot.style.width = aktif.offsetWidth + 'px'; sorot.style.transform = 'translateX(' + aktif.offsetLeft + 'px)'; }
    var lm = linimasa.getBoundingClientRect(), acuan = vh * 0.62; linimasa.style.setProperty('--n', Math.max(0, Math.min(1, (acuan - lm.top - 10) / (lm.height - 10))).toFixed(4));
    titikWaktu.forEach(function (li) { li.classList.toggle('masuk', li.getBoundingClientRect().top + 14 < acuan); });
    var dibaca = sisi[0]; sisi.forEach(function (x) { if (x.el.getBoundingClientRect().top < vh * 0.4) dibaca = x; });
    sisi.forEach(function (x) { x.a.classList.toggle('kini', x === dibaca); });
    if (!jeda) {
      var b = lebar.getBoundingClientRect();
      if (scrollY < vh * 1.2) {
        gedung.style.transform = 'translate3d(' + tx * -10 + 'px,' + (scrollY * 0.26 + ty * -6) + 'px,0) scale(1.04)';
        nama.style.transform = 'translate3d(' + tx * 6 + 'px,' + scrollY * 0.16 + 'px,0)';
        orang.style.transform = 'translate3d(' + tx * 14 + 'px,' + (scrollY * 0.05 + ty * 6) + 'px,0)';
      }
      lebar.style.setProperty('--p', Math.max(0, Math.min(1, (vh - b.top) / (vh + b.height))).toFixed(3));
      if (kataMenyala.length) { var m = lewat(kataMenyala[0].parentNode, 0.85, 0.4) * kataMenyala.length; kataMenyala.forEach(function (s, i) { s.classList.toggle('ya', i < m); }); }
    }
  }
  function minta() { if (!antre) { antre = true; requestAnimationFrame(gulir); } }
  $('#panggung').addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; minta(); } });
  addEventListener('scroll', minta, { passive: true });
  addEventListener('resize', minta);
  addEventListener('load', minta);

  /* ---------- kanvas ---------- */
  function siapkan(kanvas) {
    var k = { el: kanvas, c: kanvas.getContext('2d'), w: 0, h: 0, terlihat: true };
    k.ukur = function () {
      var r = kanvas.getBoundingClientRect(), s = Math.min(devicePixelRatio || 1, 2);
      k.w = r.width; k.h = r.height; kanvas.width = Math.round(r.width * s); kanvas.height = Math.round(r.height * s);
      k.c.setTransform(s, 0, 0, s, 0, 0);
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { k.terlihat = e[e.length - 1].isIntersecting; }).observe(kanvas);
    return k;
  }
  function garis(c, x1, y1, x2, y2, w) { c.strokeStyle = w; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  /* Arus tiga fasa. Arus gangguan memakai komponen DC yang meluruh; PMT memutus tiap fasa pada titik nolnya. */
  function Arus(frek) {
    this.f = frek; this.t = 0; this.beban = 0.27; this.gang = 0.86; this.mode = 'normal'; this.fasa = 1; this.t0 = 0; this.putus = [0, 0, 0]; this.lama = [0, 0, 0];
  }
  Arus.prototype.sudut = function (p) { return TAU * this.f * this.t - p * TAU / 3; };
  Arus.prototype.mulai = function (p) {
    this.fasa = p; this.t0 = this.t; this.mode = 'gangguan';
    this.dc = (this.beban * Math.sin(this.sudut(p)) - this.gang * Math.sin(this.sudut(p) - 1.2)) / this.gang;
  };
  Arus.prototype.langkah = function (dt) {
    this.t += dt;
    var i = [], p, v, naik;
    for (p = 0; p < 3; p++) {
      v = this.beban * Math.sin(this.sudut(p));
      if (p === this.fasa && (this.mode === 'gangguan' || this.mode === 'trip')) v = this.gang * (Math.sin(this.sudut(p) - 1.2) + this.dc * Math.exp(-(this.t - this.t0) / 1.1));
      if (this.mode === 'trip' && !this.putus[p] && this.lama[p] * v <= 0) this.putus[p] = 1;
      if (this.mode === 'masuk') { naik = Math.min((this.t - this.t0) / 0.8, 1); v *= naik; }
      if (this.mode === 'trip' && this.putus[p]) v = 0;
      this.lama[p] = v; i.push(v);
    }
    i.push(this.mode === 'gangguan' || (this.mode === 'trip' && !this.putus[this.fasa]) ? this.fasa : -1);
    return i;
  };
  function lukis(c, data, x0, dx, tengah, skala, tebal) {
    var p, n, awal;
    for (p = 2; p >= 0; p--) {
      c.strokeStyle = WARNA_FASA[p]; c.lineWidth = tebal; c.beginPath();
      for (n = 0; n < data.length; n++) c.lineTo(x0 + n * dx, tengah - data[n][p] * skala);
      c.stroke();
    }
    c.strokeStyle = WARNA.sinyal; c.lineWidth = tebal + 1.4; awal = true; c.beginPath();
    for (n = 0; n < data.length; n++) {
      if (data[n][3] < 0) { awal = true; continue; }
      if (awal) c.moveTo(x0 + n * dx, tengah - data[n][data[n][3]] * skala); else c.lineTo(x0 + n * dx, tengah - data[n][data[n][3]] * skala);
      awal = false;
    }
    c.stroke();
  }

  /* ---------- hero: rekaman berjalan + simulasi gangguan ---------- */
  var G = siapkan($('#gelombang')), DX = 2, LAJU = 112, arus = new Arus(0.62), rekam = [], sisa = 0, cacah = 0;
  var status = $('#status'), tblGangguan = $('#gangguan'), tblJeda = $('#jeda'), jadwal = null, giliran = 1;
  function kata(t, awas) { status.textContent = t; status.classList.toggle('awas', !!awas); }
  function tambah() {
    rekam.push(arus.langkah(DX / LAJU)); cacah++;
    var maks = Math.ceil((G.w - 30) / DX) + 1; while (rekam.length > maks) rekam.shift();
    if (!jadwal) return;
    var u = arus.t - jadwal.t;
    if (jadwal.tahap === 0 && u > 2.7) {
      jadwal.tahap = 1; arus.mode = 'trip'; arus.putus = [0, 0, 0]; kata('Relay trips, breaker open', true); akar.classList.add('trip');
    } else if (jadwal.tahap === 1 && u > 5.6) {
      jadwal.tahap = 2; arus.mode = 'masuk'; arus.t0 = arus.t; kata('Breaker reclosed'); akar.classList.remove('trip');
    } else if (jadwal.tahap === 2 && u > 8) {
      jadwal = null; arus.mode = 'normal'; kata('Normal load current'); tblGangguan.disabled = false;
    }
  }
  function gangguan() {
    if (jadwal) return;
    var p = giliran++ % 3; arus.mulai(p); jadwal = { t: arus.t, tahap: 0 };
    kata('Ground fault on phase ' + FASA[p], true); tblGangguan.disabled = true;
  }
  function gambarHero() {
    var c = G.c, m = G.h / 2, sk = G.h * 0.4, x, p, a, kanan = G.w - 30, petak = LAJU / arus.f;
    c.clearRect(0, 0, G.w, G.h);
    for (x = kanan - (cacah * DX) % petak; x > 0; x -= petak) garis(c, Math.round(x) + 0.5, 0, Math.round(x) + 0.5, G.h, WARNA.garis);
    garis(c, 0, Math.round(m) + 0.5, G.w, Math.round(m) + 0.5, WARNA.garis2);
    lukis(c, rekam, kanan - (rekam.length - 1) * DX, DX, m, sk, 1.6);
    a = rekam[rekam.length - 1]; if (!a) return;
    c.font = '500 13px "Plex Mono", monospace'; c.textBaseline = 'middle';
    if (Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) > 0.02) for (p = 0; p < 3; p++) { c.fillStyle = a[3] === p ? WARNA.sinyal : WARNA_FASA[p]; c.fillText(FASA[p], kanan + 9, m - a[p] * sk); }
  }
  function setJeda(j) {
    jeda = j; akar.classList.toggle('jeda', j); var tadi = tblJeda.getBoundingClientRect().top; minta(); scrollBy({ top: tblJeda.getBoundingClientRect().top - tadi, behavior: 'instant' });
    tblJeda.setAttribute('aria-pressed', j); tblJeda.textContent = j ? 'Play motion' : 'Pause motion';
    try { localStorage.setItem('gerak', j ? 'off' : 'on'); } catch (e) { /* penyimpanan diblokir: pilihan berlaku untuk kunjungan ini saja */ }
  }
  tblJeda.addEventListener('click', function () { setJeda(!jeda); });
  tblGangguan.addEventListener('click', function () { status.setAttribute('aria-live', 'polite'); if (jeda) setJeda(false); gangguan(); });

  /* ---------- skripsi: jendela CNN menyapu rekaman ---------- */
  var K = siapkan($('#skripsi')), contoh = [], N = 640, mulaiG, selesaiG, sapu = jeda ? 1 : 0;
  (function () {
    var a = new Arus(1), dt = 6 / N, n, v; a.fasa = 1; mulaiG = 0.34; selesaiG = 0;
    for (n = 0; n < N; n++) {
      if (n === Math.round(N * mulaiG)) a.mulai(1);
      if (n === Math.round(N * 0.6)) { a.mode = 'trip'; a.putus = [0, 0, 0]; }
      v = a.langkah(dt); contoh.push(v); if (v[3] >= 0) selesaiG = (n + 1) / N;
    }
  })();
  function gambarSkripsi() {
    var c = K.c, w = K.w, h = K.h, kecil = w < 560, dasar = h - 64, m = 22 + (dasar - 22) / 2, lj = w * 0.15, xj = sapu * (w + lj) - lj, batas = Math.max(0, Math.min(w, xj + lj / 2)), n;
    if (sapu >= 1) batas = w;
    c.clearRect(0, 0, w, h);
    for (n = 1; n < 6; n++) garis(c, Math.round(w * n / 6) + 0.5, 0, Math.round(w * n / 6) + 0.5, dasar, WARNA.garis);
    garis(c, 0, Math.round(m) + 0.5, w, Math.round(m) + 0.5, WARNA.garis2);
    lukis(c, contoh, 0, w / (N - 1), m, (dasar - 22) * 0.44, 1.7);
    c.globalAlpha = 0.14; c.fillStyle = WARNA.sinyal; c.fillRect(xj, 0, lj, dasar); c.globalAlpha = 1; c.strokeStyle = WARNA.sinyal; c.lineWidth = 1.5; c.strokeRect(xj, 1, lj, dasar - 1);
    garis(c, 0, dasar + 0.5, w, dasar + 0.5, WARNA.garis);
    c.font = '500 13px "Plex Mono", monospace'; c.textBaseline = 'middle';
    [[0, mulaiG, 'Normal'], [mulaiG, selesaiG, kecil ? 'S to G' : 'Phase S to ground'], [selesaiG, 1, kecil ? 'Open' : 'Breaker open']].forEach(function (s, i) {
      var x1 = s[0] * w, x2 = Math.min(s[1] * w, batas); if (x2 <= x1) return;
      c.fillStyle = i === 1 ? WARNA.sinyal : WARNA.garis; c.fillRect(x1, dasar + 1, x2 - x1, 63);
      c.save(); c.beginPath(); c.rect(x1, dasar, x2 - x1, 64); c.clip(); c.fillStyle = i === 1 ? WARNA.latar : WARNA.tinta; c.fillText(s[2], x1 + 14, dasar + 33); c.restore();
    });
  }

  /* ---------- latar: koridor menara transmisi. Satuan meter, kamera di samping jalur, maju saat halaman digulir ---------- */
  var L = siapkan($('.latar')), JARAK = 120, maju = 0, gulirHalus = scrollY, waktuL = 0;
  var LENGAN = [[8, 30], [10, 37], [7, 44]], BADAN = [[5.2, 0], [1.7, 27], [1.1, 45], [0, 51]];
  function gambarLatar() {
    var c = L.c, w = L.w, h = L.h, f = h * 0.95, vx = w * (w < 700 ? 0.6 : 0.7), vy = h * 0.54, X = 19, Y = 16, n, i, s, z, geser = maju % JARAK;
    function px(x, z) { return vx + (x + X) * f / z; }
    function py(y, z) { return vy - (y - Y) * f / z; }
    function kabut(z) { return Math.max(0, Math.min(1, (z - 16) / 70)) * Math.exp(-z / 300); }
    c.clearRect(0, 0, w, h); c.lineCap = 'round';
    var gantung = [[0, 51, 5]]; LENGAN.forEach(function (l) { gantung.push([-l[0], l[1] - 3, 9], [l[0], l[1] - 3, 9]); });
    function titik(k, z0, u) { return k[1] - 4 * k[2] * u * (1 - u); }
    /* kabel */
    c.strokeStyle = WARNA.garis2;
    for (n = 4; n >= -1; n--) {
      var z0 = (n + 1) * JARAK - geser, potong = n < 1 ? 20 : 10;
      gantung.forEach(function (k) {
        for (s = 0; s < potong; s++) {
          var u1 = s / potong, u2 = (s + 1) / potong, za = z0 + u1 * JARAK, zb = z0 + u2 * JARAK; if (za < 15) continue;
          c.globalAlpha = kabut(za); c.lineWidth = Math.max(0.7, Math.min(1.5, 90 / za)); c.beginPath(); c.moveTo(px(k[0], za), py(titik(k, z0, u1), za)); c.lineTo(px(k[0], zb), py(titik(k, z0, u2), zb)); c.stroke();
        }
      });
    }
    /* menara */
    for (n = 5; n > 0; n--) {
      z = n * JARAK - geser; if (z < 17) continue;
      c.globalAlpha = kabut(z); c.lineWidth = Math.max(0.8, Math.min(2, 130 / z)); c.beginPath();
      [-1, 1].forEach(function (sisi) { BADAN.forEach(function (b, i) { c[i ? 'lineTo' : 'moveTo'](px(sisi * b[0], z), py(b[1], z)); }); });
      LENGAN.forEach(function (l) { [-1, 1].forEach(function (sisi) { c.moveTo(px(0, z), py(l[1] + 2.4, z)); c.lineTo(px(sisi * l[0], z), py(l[1], z)); c.lineTo(px(0, z), py(l[1], z)); c.moveTo(px(sisi * l[0], z), py(l[1], z)); c.lineTo(px(sisi * l[0], z), py(l[1] - 3, z)); }); });
      if (z < 420) [[0, 5.2, 10, 3.9], [10, 3.9, 19, 2.72], [19, 2.72, 27, 1.7]].forEach(function (q) { c.moveTo(px(-q[1], z), py(q[0], z)); c.lineTo(px(q[3], z), py(q[2], z)); c.moveTo(px(q[1], z), py(q[0], z)); c.lineTo(px(-q[3], z), py(q[2], z)); });
      c.stroke();
    }
    /* denyut arus pada kabel sisi dekat; hilang saat PMT terbuka */
    if (!akar.classList.contains('trip')) {
      c.strokeStyle = WARNA.sinyal;
      for (i = 0; i < 3; i++) for (n = 0; n < 3; n++) {
        z = (n * JARAK + i * 40 + waktuL * 46) % (JARAK * 3) + 16; var k = gantung[1 + i * 2], rel = z + geser, u = (rel % JARAK) / JARAK, u3 = Math.min(1, u + 0.05);
        c.globalAlpha = Math.min(1, kabut(z) * 1.3); c.lineWidth = Math.max(1, Math.min(2.6, 190 / z)); c.beginPath(); c.moveTo(px(k[0], z), py(titik(k, 0, u), z)); c.lineTo(px(k[0], z + (u3 - u) * JARAK), py(titik(k, 0, u3), z + (u3 - u) * JARAK)); c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  /* ---------- lensa termal ---------- */
  var lensa = $('.lensa'), lx = 62, ly = 30, tujuan = null, waktuLensa = 0;
  function arahkan(e) { var r = lensa.getBoundingClientRect(); tujuan = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; }
  lensa.addEventListener('pointermove', arahkan); lensa.addEventListener('pointerdown', arahkan);
  lensa.addEventListener('pointerleave', function () { tujuan = null; });
  function gerakLensa(dt) {
    waktuLensa += dt;
    var s = tujuan || [50 + 27 * Math.sin(waktuLensa * 0.7), 42 + 24 * Math.sin(waktuLensa * 0.47 + 1)], k = 1 - Math.exp(-dt * (tujuan ? 16 : 2.2));
    lx += (s[0] - lx) * k; ly += (s[1] - ly) * k;
    lensa.style.setProperty('--lx', lx.toFixed(2)); lensa.style.setProperty('--ly', ly.toFixed(2));
  }

  /* ---------- kartu ID: rantai titik (verlet). Titik terakhir adalah sisi bawah kartu ---------- */
  var tali = $('#tali'), kartu = $('.tali__kartu'), pitaTali = $$('.tali__pita path'), RUAS = 7, PJG = 22, titikTali = [], tinggiKartu = 330, jangkar = 0, tarik = null, waktuTali = 0;
  function pasangTali() {
    var lebarT = tali.clientWidth; tinggiKartu = kartu.offsetHeight || 330; jangkar = lebarT / 2; titikTali = [];
    for (var i = 0; i <= RUAS + 1; i++) { var y = i <= RUAS ? i * PJG : RUAS * PJG + tinggiKartu; titikTali.push({ x: jangkar, y: y, lx: jangkar, ly: y }); }
    lukisTali();
  }
  function lukisTali() {
    var p = titikTali[RUAS], q = titikTali[RUAS + 1], sudut = Math.atan2(p.x - q.x, q.y - p.y), s = 'M' + titikTali[0].x + ' ' + titikTali[0].y;
    for (var i = 1; i < RUAS; i++) s += 'Q' + titikTali[i].x + ' ' + titikTali[i].y + ' ' + (titikTali[i].x + titikTali[i + 1].x) / 2 + ' ' + (titikTali[i].y + titikTali[i + 1].y) / 2;
    s += 'L' + p.x + ' ' + (p.y + 6); pitaTali.forEach(function (e) { e.setAttribute('d', s); });
    kartu.style.transform = 'translate(' + (p.x - kartu.offsetWidth / 2) + 'px,' + p.y + 'px) rotate(' + sudut + 'rad)';
  }
  function gerakTali(dt) {
    waktuTali += dt;
    var i, n, a, b, p = titikTali[RUAS], q = titikTali[RUAS + 1], angin = Math.sin(waktuTali * 1.3) * 34;
    for (i = 1; i < titikTali.length; i++) { a = titikTali[i]; var vx = (a.x - a.lx) * 0.985, vy = (a.y - a.ly) * 0.985; a.lx = a.x; a.ly = a.y; a.x += vx + angin * dt * dt; a.y += vy + 1900 * dt * dt; }
    for (n = 0; n < 24; n++) {
      if (tarik) { var gx = tarik.x - (p.x + (q.x - p.x) * tarik.u), gy = tarik.y - (p.y + (q.y - p.y) * tarik.u); p.x += gx * 0.5; p.y += gy * 0.5; q.x += gx * 0.5; q.y += gy * 0.5; }
      titikTali[0].x = jangkar; titikTali[0].y = 0;
      for (i = 0; i <= RUAS; i++) {
        a = titikTali[i]; b = titikTali[i + 1]; var dx = b.x - a.x, dy = b.y - a.y, j = Math.hypot(dx, dy) || 1, t = i < RUAS ? PJG : tinggiKartu, wa = i === 0 ? 0 : 1, wb = 1, e = (j - t) / j / (wa + wb);
        a.x += dx * e * wa; a.y += dy * e * wa; b.x -= dx * e * wb; b.y -= dy * e * wb;
      }
    }
    lukisTali();
  }
  function posisiTarik(e) { var r = tali.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  kartu.addEventListener('pointerdown', function (e) {
    if (jeda) return;
    var s = posisiTarik(e), p = titikTali[RUAS]; tarik = { x: s.x, y: s.y, u: Math.max(0.1, Math.min(0.95, (s.y - p.y) / tinggiKartu)) };
    kartu.setPointerCapture(e.pointerId); kartu.classList.add('pegang');
  });
  kartu.addEventListener('pointermove', function (e) { if (tarik) { var s = posisiTarik(e); tarik.x = s.x; tarik.y = s.y; } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { kartu.addEventListener(n, function () { tarik = null; kartu.classList.remove('pegang'); }); });
  function terlihat(el) { var r = el.getBoundingClientRect(); return r.bottom > -80 && r.top < innerHeight + 80; }

  /* ---------- putaran gambar ---------- */
  function ukurSemua() {
    bacaWarna(); G.ukur(); K.ukur(); L.ukur(); gambarLatar(); pasangTali(); tabUkur.forEach(function (f) { f(); }); minta();
    while (rekam.length < Math.ceil((G.w - 30) / DX)) { rekam.push(arus.langkah(DX / LAJU)); cacah++; }
    gambarHero(); gambarSkripsi();
  }
  /* ---------- mode gelap dan terang ---------- */
  var tblTema = $('.bar__tema'), metaWarna = $('meta[name=theme-color]');
  function pasangTema(tm) {
    akar.dataset.tema = tm; bacaWarna(); metaWarna.content = WARNA.latar; tblTema.setAttribute('aria-label', tm === 'gelap' ? 'Switch to light mode' : 'Switch to dark mode');
    gambarLatar(); gambarHero(); gambarSkripsi();
  }
  tblTema.addEventListener('click', function () {
    var tm = akar.dataset.tema === 'gelap' ? 'terang' : 'gelap'; akar.classList.add('lembut'); pasangTema(tm); setTimeout(function () { akar.classList.remove('lembut'); }, 400);
    try { localStorage.setItem('tema', tm); } catch (e) { /* penyimpanan diblokir: pilihan berlaku untuk kunjungan ini saja */ }
  });
  ukurSemua(); pasangTema(akar.dataset.tema); gulir();
  addEventListener('resize', ukurSemua);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(ukurSemua);
  if (jeda) { tblJeda.setAttribute('aria-pressed', 'true'); tblJeda.textContent = 'Play motion'; }
  var lalu = 0, otomatis = false, mulai = 0, langkahTali = 0;
  requestAnimationFrame(function putar(t) {
    var dt = Math.min((t - lalu) / 1000, 0.05); lalu = t; if (!mulai) mulai = t;
    if (!jeda) {
      if (G.terlihat || jadwal) { sisa += dt * LAJU / DX; while (sisa >= 1) { tambah(); sisa--; } gambarHero(); }
      if (K.terlihat) { sapu += dt / 8; if (sapu > 1.12) sapu = 0; gambarSkripsi(); }
      waktuL += dt; gulirHalus += (scrollY - gulirHalus) * Math.min(1, dt * 7); maju = waktuL * 2.4 + gulirHalus * 0.05; gambarLatar();
      if (terlihat(lensa)) gerakLensa(dt);
      if (terlihat(tali)) { langkahTali += dt; while (langkahTali >= 1 / 60) { gerakTali(1 / 60); langkahTali -= 1 / 60; } }
      if (!otomatis && t - mulai > 4200 && G.terlihat) { otomatis = true; gangguan(); }
    }
    requestAnimationFrame(putar);
  });
})();
