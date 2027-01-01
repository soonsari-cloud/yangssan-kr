/* YANGSSAN AI LAB: 메뉴, 보기 도움, 써 보기(음성 자막·문자 대화), 문의 */
(function () {
  'use strict';
  var d = document, $ = function (s) { return d.querySelector(s); }, all = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  /* 휴대폰 메뉴 */
  var bg = $('.burger');
  function menu(on) { d.body.classList.toggle('open', on); bg.setAttribute('aria-expanded', on); bg.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기'); }
  bg.addEventListener('click', function () { menu(!d.body.classList.contains('open')); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* 글자 크게: 고른 것은 이 기기에만 기억한다 */
  var big = $('.ax-b'), K = 'yl-big';
  function setBig(on) { d.documentElement.classList.toggle('big', on); big.setAttribute('aria-pressed', on); }
  try { setBig(localStorage.getItem(K) === '1'); } catch (e) {}
  big.addEventListener('click', function () { var on = !d.documentElement.classList.contains('big'); setBig(on); try { localStorage.setItem(K, on ? '1' : '0'); } catch (e) {} });

  /* 읽어 주기: 기기에 들어 있는 목소리를 쓴다 */
  var sy = window.speechSynthesis, rb = $('.ax-r'), turn = 0;
  function speak(list, done) {
    var me = ++turn, left = list.length; sy.cancel();
    if (!left) return done && done();
    list.forEach(function (t) {
      var u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .95;
      var v = sy.getVoices().filter(function (x) { return /^ko/i.test(x.lang); })[0]; if (v) u.voice = v;
      u.onend = u.onerror = function () { if (me === turn && --left === 0 && done) done(); };
      sy.speak(u);
    });
  }
  function reading(on) { rb.setAttribute('aria-pressed', on); rb.querySelector('span').textContent = on ? '그만 읽기' : '읽어 주기'; }
  if (sy && window.SpeechSynthesisUtterance) {
    rb.hidden = false; sy.getVoices();
    rb.addEventListener('click', function () {
      if (rb.getAttribute('aria-pressed') === 'true') { turn++; sy.cancel(); reading(false); return; }
      var t = all('main h1,main h2,main h3,main p,main li,main dt,main dd').filter(function (e) { return !e.querySelector('p,li,h2,h3') && e.getClientRects().length && !e.closest('.scr'); }).map(function (e) { return e.innerText.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      reading(true); speak(t, function () { reading(false); });
    });
    window.addEventListener('pagehide', function () { sy.cancel(); });
  }

  /* 써 보기 */
  var scr = $('.scr');
  if (scr) {
    var mic = $('.mic'), st = $('.st'), tx = $('#tx'), R = window.SpeechRecognition || window.webkitSpeechRecognition, r = null, on = false, now = null;
    var clean = scr.innerHTML;
    var line = function (t, me) { var h = scr.querySelector('.hint'); if (h) h.remove(); var p = d.createElement('p'), s = d.createElement('small'); if (me) p.className = 'me'; s.textContent = me ? '쓴 글' : '들은 말'; p.append(s, t); scr.append(p); scr.scrollTop = scr.scrollHeight; return p; };
    var stop = function (m) { on = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '말하기 시작'; if (m) st.textContent = m; };
    var hear = function () {
      r = new R(); r.lang = 'ko-KR'; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) {
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var t = e.results[i][0].transcript.trim(); if (!t) continue;
          if (!now) { now = line(t); now.classList.add('now'); } else now.lastChild.textContent = t;
          scr.scrollTop = scr.scrollHeight; st.textContent = '듣고 있습니다. 말씀해 주세요.';
          if (e.results[i].isFinal) { now.classList.remove('now'); now = null; }
        }
      };
      r.onerror = function (e) {
        if (e.error === 'aborted') return;
        if (e.error === 'no-speech') { st.textContent = '말소리가 들리지 않습니다. 조금 더 크게, 가까이서 말씀해 주세요.'; return; }
        stop({ 'not-allowed': '마이크를 쓸 수 없습니다. 인터넷 창에서 마이크를 허용해 주세요.', 'audio-capture': '마이크를 찾지 못했습니다.', network: '음성 인식에 연결하지 못했습니다. 글로 쓰기를 이용해 주세요.' }[e.error] || '음성 인식을 쓸 수 없습니다. 글로 쓰기를 이용해 주세요.');
      };
      r.onend = function () { if (now) { now.classList.remove('now'); now = null; } if (on) try { r.start(); } catch (x) { stop('다시 눌러 주세요.'); } };
      r.start();
    };
    if (!R) { mic.disabled = true; mic.textContent = '말하기를 쓸 수 없는 창'; st.textContent = '이 인터넷 창에는 음성 인식이 없습니다. 아래 글로 쓰기는 쓸 수 있습니다.'; }
    mic.addEventListener('click', function () {
      if (on) { on = false; r.stop(); stop('멈췄습니다. 다시 누르면 이어서 듣습니다.'); return; }
      if (sy) { turn++; sy.cancel(); reading(false); }
      on = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '그만 듣기'; st.textContent = '듣고 있습니다. 말씀해 주세요.';
      try { hear(); } catch (x) { stop('다시 눌러 주세요.'); }
    });
    /* 소리로 읽는 동안에는 마이크를 멈춰 제 소리를 다시 적지 않게 한다 */
    var say = function (t) { if (on) { on = false; r.stop(); stop('소리로 읽느라 듣기를 멈췄습니다.'); } if (sy) speak([t]); };
    $('.wr').addEventListener('submit', function (e) { e.preventDefault(); var t = tx.value.trim(); if (!t) { tx.focus(); return; } line(t, true); tx.value = ''; tx.focus(); });
    $('.rd').addEventListener('click', function () { var t = tx.value.trim(); if (t) { line(t, true); tx.value = ''; } else { var l = all('.scr .me'); t = l.length ? l[l.length - 1].lastChild.textContent : ''; } if (t) say(t); else tx.focus(); });
    tx.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('.wr').requestSubmit(); } });
    all('.qk button').forEach(function (b) { b.addEventListener('click', function () { line(b.textContent, true); say(b.textContent); }); });
    /* 대화 글자 크기: 네 단계, 고른 것은 이 기기에만 기억한다 */
    var Z = [.8, 1, 1.35, 1.75], z = 1, dn = $('.fs-d'), up = $('.fs-u');
    var size = function (n, tell) { z = Math.max(0, Math.min(Z.length - 1, n)); scr.style.setProperty('--z', Z[z]); dn.disabled = z === 0; up.disabled = z === Z.length - 1; try { localStorage.setItem('yl-talk', z); } catch (e) {} if (tell) st.textContent = '대화 글자 크기 ' + (z + 1) + '단계'; scr.scrollTop = scr.scrollHeight; };
    try { z = localStorage.getItem('yl-talk') === null ? 1 : +localStorage.getItem('yl-talk') || 0; } catch (e) {} size(z);
    dn.addEventListener('click', function () { size(z - 1, true); }); up.addEventListener('click', function () { size(z + 1, true); });
    /* 전체 화면: 기기가 막아도(아이폰) 화면을 가득 채워 쓴다 */
    var talk = $('.talk'), fb = $('.full-b'), FE = function () { return d.fullscreenElement || d.webkitFullscreenElement; };
    var full = function (on) { talk.classList.toggle('full', on); d.body.classList.toggle('talking', on); fb.setAttribute('aria-pressed', on); fb.textContent = on ? '전체 화면 닫기' : '전체 화면'; scr.scrollTop = scr.scrollHeight; };
    fb.addEventListener('click', function () {
      var on = !talk.classList.contains('full'); full(on);
      try { if (on && talk.requestFullscreen) talk.requestFullscreen().catch(function () {}); else if (!on && FE()) d.exitFullscreen(); } catch (e) {}
    });
    d.addEventListener('fullscreenchange', function () { if (!FE()) full(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && talk.classList.contains('full') && !FE()) full(false); });
    $('.clr').addEventListener('click', function () { now = null; scr.innerHTML = clean; });
    window.addEventListener('pagehide', function () { if (on) { on = false; r.abort(); } });
  }

  /* 문의: 적은 내용을 채운 메일 쓰기 창을 연다. 홈페이지에는 저장하지 않는다 */
  var f = $('.qf'); if (!f) return;
  var n = +(new URLSearchParams(location.search).get('svc') || 0), E = f.elements; if (n > 0 && n < E.svc.options.length) E.svc.selectedIndex = n;
  var TO = 'info@subaks.kr', msg = $('.msg'), cp = $('.cp');
  function text() { return '이름 또는 기관: ' + E.shop.value.trim() + '\n필요한 것: ' + E.svc.value + '\n\n' + E.msg.value.trim(); }
  function copy() { return navigator.clipboard ? navigator.clipboard.writeText(text()) : Promise.reject(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var miss = !E.shop.value.trim() ? 'shop' : !E.msg.value.trim() ? 'msg' : '';
    if (miss) { msg.textContent = miss === 'shop' ? '이름 또는 기관을 적어 주세요.' : '문의 내용을 적어 주세요.'; E[miss].focus(); return; }
    var head = 'mailto:' + TO + '?subject=' + encodeURIComponent('[YANGSSAN 개발 문의] ' + E.shop.value.trim().slice(0, 40)) + '&body=', url = head + encodeURIComponent(text().replace(/\r?\n/g, '\r\n'));
    cp.hidden = false; msg.textContent = '메일 쓰기 창에서 보내기를 눌러야 접수됩니다. 창이 안 열리면 내용을 복사해 ' + TO + '로 보내 주세요.';
    /* 윈도 메일 프로그램은 긴 주소를 열지 못해, 길면 복사해 두고 붙여 넣게 한다 */
    if (url.length > 2000 && !matchMedia('(hover: none)').matches) copy().then(function () { msg.textContent = '내용이 길어 복사해 두었습니다. 열린 메일 쓰기 창에 붙여 넣고 보내 주세요. 받는 곳은 ' + TO + '입니다.'; location.href = head; }, function () { msg.textContent = '내용이 길어 메일에 다 넣지 못했습니다. 아래 단추로 복사해 메일에 붙여 넣어 주세요.'; location.href = head; });
    else location.href = url;
  });
  cp.addEventListener('click', function () { copy().then(function () { msg.textContent = '복사했습니다. ' + TO + '로 메일을 쓰고 붙여 넣어 주세요.'; }, function () { msg.textContent = '복사하지 못했습니다. 문의 내용을 길게 눌러 직접 복사해 주세요.'; }); });
})();
