/* YANGSSAN AI LAB: 메뉴, 보기 도움, 써 보기(음성 자막·문자 대화), 문의 */
(function () {
  'use strict';
  var d = document, $ = function (s) { return d.querySelector(s); }, all = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  /* 휴대폰 메뉴 */
  var bg = $('.burger');
  function menu(on) { d.body.classList.toggle('open', on); bg.setAttribute('aria-expanded', on); bg.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기'); }
  bg.addEventListener('click', function () { menu(!d.body.classList.contains('open')); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* 접근성: 글자 크기와 읽기 설정은 이 기기에만 보관합니다. */
  var root = d.documentElement, big = $('.ax-b'), rb = $('.ax-r'), sy = window.speechSynthesis, turn = 0;
  var canSpeak = !!(sy && window.SpeechSynthesisUtterance), stopListeningForSpeech = function () {};
  function getPref(k, fallback) { try { var v = localStorage.getItem(k); return v === null ? fallback : v; } catch (e) { return fallback; } }
  function putPref(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  var levels = [100, 125, 150, 175, 200], level = Number(getPref('yl-font', getPref('yl-big', '0') === '1' ? '125' : '100'));
  if (levels.indexOf(level) < 0) level = 100;
  var panel = d.createElement('section');
  panel.className = 'ax-panel'; panel.id = 'ax-size-panel'; panel.hidden = true; panel.setAttribute('aria-labelledby', 'ax-size-title');
  panel.innerHTML = '<div class="ax-panel-head"><h2 id="ax-size-title">글자 크기</h2><button type="button" data-size-close>닫기</button></div><p class="ax-help">홈페이지 글자와 버튼을 함께 키울 수 있습니다.</p><div class="ax-size-row"><button type="button" data-size-minus aria-label="글자 작게">− 작게</button><output id="ax-size-value" aria-live="polite">100%</output><button type="button" data-size-plus aria-label="글자 더 크게">+ 크게</button></div><div class="ax-preset" role="group" aria-label="글자 크기 단계"></div><button type="button" data-size-reset>기본 크기로 돌아가기</button>';
  d.body.append(panel);
  var preset = panel.querySelector('.ax-preset');
  levels.forEach(function (n) { var b = d.createElement('button'); b.type = 'button'; b.textContent = n + '%'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { setSize(n); }); preset.append(b); });
  big.removeAttribute('aria-pressed'); big.setAttribute('aria-controls', panel.id); big.setAttribute('aria-expanded', 'false');
  function setSize(n) {
    level = n; root.dataset.axSize = String(n); root.style.setProperty('--ax-scale', n / 100);
    root.classList.remove('big'); root.classList.toggle('ax-enlarged', n > 100);
    big.querySelector('span').textContent = '글자 크게' + (n > 100 ? ' ' + n + '%' : '');
    panel.querySelector('output').textContent = n + '%';
    panel.querySelector('[data-size-minus]').disabled = n === 100;
    panel.querySelector('[data-size-plus]').disabled = n === 200;
    [].slice.call(preset.children).forEach(function (b, i) { b.setAttribute('aria-pressed', String(levels[i] === n)); });
    putPref('yl-font', n); putPref('yl-big', n > 100 ? '1' : '0');
  }
  function sizeOpen(open, focus) { panel.hidden = !open; big.setAttribute('aria-expanded', String(open)); if (open && focus) panel.querySelector('[data-size-close]').focus(); if (!open && focus) big.focus(); }
  setSize(level);
  big.addEventListener('click', function () { if (panel.hidden) { if (!rp.hidden) readerOpen(false,false); if (level === 100) setSize(125); menu(false); sizeOpen(true, true); } else sizeOpen(false, true); });
  panel.querySelector('[data-size-minus]').addEventListener('click', function () { setSize(levels[Math.max(0, levels.indexOf(level) - 1)]); });
  panel.querySelector('[data-size-plus]').addEventListener('click', function () { setSize(levels[Math.min(levels.length - 1, levels.indexOf(level) + 1)]); });
  panel.querySelector('[data-size-reset]').addEventListener('click', function () { setSize(100); });
  panel.querySelector('[data-size-close]').addEventListener('click', function () { sizeOpen(false, true); });

  /* 읽어 주기: 제목, 문단, 목록, 버튼과 입력 안내를 문서 순서대로 읽습니다. */
  var rp = d.createElement('section'); rp.className = 'ax-panel ax-reader'; rp.id = 'ax-reader-panel'; rp.hidden = true; rp.setAttribute('aria-labelledby', 'ax-reader-title');
  rp.innerHTML = '<div class="ax-panel-head"><h2 id="ax-reader-title">읽어 주기</h2><button type="button" data-read-close>닫기</button></div><p class="ax-reader-status" role="status">읽을 준비가 됐습니다.</p><div class="ax-current" aria-live="off" aria-label="현재 읽는 문장">본문의 글을 읽습니다.</div><div class="ax-read-actions" role="group" aria-label="재생 조절"><button type="button" data-prev>이전</button><button type="button" data-play class="ax-primary">재생</button><button type="button" data-next>다음</button><button type="button" data-stop>정지</button></div><progress max="1" value="0" aria-label="읽기 진행률"></progress><div class="ax-read-options"><label class="ax-voice-label">읽을 범위<select data-scope><option value="main">본문 내용</option><option value="extra">메뉴와 하단 안내</option></select></label><label>읽기 속도<select data-rate><option value="0.75">아주 천천히</option><option value="0.9">천천히</option><option value="1">보통</option><option value="1.15">조금 빠르게</option></select></label><label>음성 크기<select data-volume><option value="1">100%</option><option value="0.75">75%</option><option value="0.5">50%</option></select></label><label class="ax-voice-label">한국어 목소리<select data-voice><option value="">자동 선택</option></select></label></div><div class="ax-extra"><button type="button" data-selection>선택한 글 읽기</button><label><input type="checkbox" data-follow checked> 읽는 위치 따라가기</label></div><p class="ax-help">기기의 음성 기능을 사용합니다. 음성 크기는 기기의 소리 설정에도 영향을 받습니다.</p><details class="ax-voice-help"><summary>소리가 안 들릴 때</summary><ol><li>기기에서 미디어 음량을 높이고 무음 상태를 확인하세요.</li><li>기기의 접근성 또는 텍스트 음성 변환 설정에서 한국어 목소리를 추가하세요.</li><li>브라우저를 다시 열고 한국어 목소리를 선택한 뒤 이어 읽기를 누르세요.</li></ol><p>음성 기능이 없는 환경에서는 현재 문장을 화면에서 확인할 수 있습니다.</p></details>';
  d.body.append(rp);
  rb.hidden = false; rb.removeAttribute('aria-pressed'); rb.setAttribute('aria-controls', rp.id); rb.setAttribute('aria-expanded', 'false');
  var q = function (s) { return rp.querySelector(s); }, stat = q('.ax-reader-status'), current = q('.ax-current'), progress = q('progress'), play = q('[data-play]');
  var items = [], pos = 0, state = 'idle', activeEl = null, voices = [], utterance = null;
  var rate = Number(getPref('yl-rate', '0.9')), vol = Number(getPref('yl-volume', '1')), voiceId = getPref('yl-voice',''), follow = getPref('yl-follow', '1') === '1';
  if ([.75,.9,1,1.15].indexOf(rate) < 0) rate = .9;
  if ([.5,.75,1].indexOf(vol) < 0) vol = 1;
  q('[data-rate]').value = String(rate); q('[data-volume]').value = String(vol); q('[data-follow]').checked = follow;
  function voiceScore(v) { return (/^ko[-_]/i.test(v.lang) ? 20 : 0) + (v.localService ? 12 : 0) + (/natural|neural|enhanced|premium|자연|고음질/i.test(v.name) ? 15 : 0) + (v.default ? 2 : 0); }
  function refreshVoices() {
    if (!canSpeak) return;
    try { voices = sy.getVoices().filter(function (v) { return /^ko(?:[-_]|$)/i.test(v.lang); }).sort(function (a,b) { return voiceScore(b) - voiceScore(a); }); } catch(e) { voices = []; }
    var select = q('[data-voice]'); select.replaceChildren(new Option(voices.length ? '자동 선택' : '자동 선택 (한국어 음성 미감지)', ''));
    voices.forEach(function (v) { select.add(new Option(v.name, v.voiceURI)); });
    select.value = voices.some(function(v){return v.voiceURI === voiceId;}) ? voiceId : '';
  }
  function chooseVoice() { return voices.find(function(v){return v.voiceURI === voiceId;}) || voices[0]; }
  if (canSpeak) { refreshVoices(); if (sy.addEventListener) sy.addEventListener('voiceschanged', refreshVoices); }
  function normalize(t) {
    return t.replace(/YANGSSAN\s*AI\s*LAB/gi,'양싼 에이아이 랩').replace(/SUBAKS\s*AI/gi,'수박스 에이아이').replace(/\bAI\b/gi,'에이아이').replace(/\bLAB\b/gi,'랩').replace(/\bIP\b/g,'아이피').replace(/4060/g,'사십대에서 육십대').replace(/·/g,', ').replace(/\s+/g,' ').trim();
  }
  function textOf(el) {
    if (el.matches('a,button')) return el.getAttribute('aria-label') || el.innerText || el.textContent;
    if (el.matches('label')) { var clone = el.cloneNode(true); clone.querySelectorAll('input,select,textarea,button').forEach(function(n){n.remove();}); var control=el.control || el.querySelector('input,select,textarea'); return clone.textContent.trim() + (control && control.tagName === 'SELECT' ? ', 선택 항목을 고르세요.' : control ? ', 입력란.' : ''); }
    var clone = el.cloneNode(true); clone.querySelectorAll('script,style,[hidden],[aria-hidden="true"],input,select,textarea').forEach(function(n){n.remove();});
    clone.querySelectorAll('br').forEach(function(n){n.replaceWith(' ');}); clone.querySelectorAll('li > span,li > em,li > b').forEach(function(n){n.append(' ');}); if(el.matches('li')) clone.querySelectorAll(':scope > span,:scope > em,:scope > b').forEach(function(n){n.append(' ');}); return clone.textContent;
  }
  function visible(el) { var s = getComputedStyle(el); return !el.closest('[hidden],[aria-hidden="true"],.scr,.ax-panel') && el.getClientRects().length && s.visibility !== 'hidden' && s.display !== 'none'; }
  function chunks(raw) {
    var t = String(raw || '').replace(/\s+/g,' ').trim(), out = [];
    if (!t) return out;
    var parts = t.split(/([.!?。！？]+)\s+/), joined = []; for(var i=0;i<parts.length;i+=2)joined.push(parts[i]+(parts[i+1]||'')); parts=joined;
    parts.forEach(function(p){p=p.trim(); while(p.length>125){var k=p.lastIndexOf(' ',125);if(k<35)k=125;out.push(p.slice(0,k).trim());p=p.slice(k).trim();}if(p)out.push(p);});
    return out;
  }
  function pageItems() {
    var list = [], sel = 'main h1,main h2,main h3,main h4,main p,main li,main dt,main dd,main label,main a,main button,main .sta';
    all(sel).forEach(function(el){
      if (!visible(el) || el.matches('.staged,.cp[hidden]')) return;
      var parent = el.parentElement && el.parentElement.closest('h1,h2,h3,h4,p,li,dt,dd,label,a,button');
      if (parent && parent.closest('main') && !(parent.matches('li') && parent.querySelector('h2,h3,p,a'))) return;
      if (el.matches('li') && el.querySelector('h2,h3,p,a')) return;
      chunks(textOf(el)).forEach(function(t){list.push({text:t,el:el});});
    });
    return list;
  }
  function extraItems() {
    var list=[];
    all('.logo a,.hd nav > a,.hd nav .has > a,.hd-cta,.ft2 .motto,.ft2 > p:not(.motto),.ft2 .fl p').forEach(function(el){
      chunks(textOf(el)).forEach(function(t){list.push({text:t,el:visible(el)?el:null});});
    });
    return list;
  }
  function scopeItems(){return q('[data-scope]').value==='extra'?extraItems():pageItems();}
  function clearMark() { if(activeEl) activeEl.classList.remove('ax-reading'); activeEl=null; }
  function mark(el) { clearMark(); if (!el || el.classList.contains('sr')) return; activeEl=el; el.classList.add('ax-reading'); if(follow) { var r=el.getBoundingClientRect(), limit=rp.getBoundingClientRect().top; if(r.top<70||r.bottom>limit-16) el.scrollIntoView({block:'start',behavior:'instant'}); } }
  function updateReader(message) {
    play.textContent = state==='playing' ? '일시정지' : state==='paused' ? '이어 읽기' : '재생';
    q('[data-prev]').disabled=!items.length||pos===0; q('[data-next]').disabled=!items.length||pos>=items.length-1;
    q('[data-stop]').disabled=state==='idle'; progress.max=Math.max(items.length,1); progress.value=items.length?(state==='finished'?items.length:pos+1):0;
    stat.textContent=message || (items.length ? (pos+1)+' / '+items.length+' 문장 · '+(state==='playing'?'읽는 중':state==='paused'?'일시정지':state==='finished'?'읽기 완료':'재생 대기') : '읽을 준비가 됐습니다.');
    if(items.length) current.textContent=items[pos].text;
  }
  function cancelSpeech() { turn++; utterance=null; if(canSpeak) { try { sy.cancel(); if(sy.paused)sy.resume(); } catch(e){} } }
  function stopReader(message) { cancelSpeech(); state='idle'; clearMark(); updateReader(message || '읽기를 멈췄습니다.'); }
  function readerOpen(open,focus) { rp.hidden=!open; rb.setAttribute('aria-expanded',String(open)); if(!open) { stopReader(); if(focus)rb.focus(); } else if(focus)q('[data-read-close]').focus(); }
  function performRead() {
    if(!items.length||!canSpeak)return;
    var me=++turn, item=items[pos], u;
    state='playing'; mark(item.el); updateReader();
    try {
      u=new SpeechSynthesisUtterance(normalize(item.text)); utterance=u; u.lang='ko-KR';u.rate=rate;u.volume=vol;u.pitch=1;var v=chooseVoice();if(v)u.voice=v;
      u.onend=function(){if(me!==turn)return;utterance=null;if(pos+1<items.length){pos++;performRead();}else{state='finished';clearMark();updateReader('선택한 범위의 읽기를 마쳤습니다.');}};
      u.onerror=function(e){if(me!==turn)return;utterance=null; state='paused';clearMark();updateReader(voices.length ? '소리가 재생되지 않았습니다. 목소리나 기기 소리를 확인하고 이어 읽기를 눌러 주세요.' : '한국어 목소리가 감지되지 않아 소리를 재생하지 못했습니다. 아래 소리가 안 들릴 때 안내를 확인해 주세요.');q('.ax-voice-help').open=true;};
      sy.speak(u);
    } catch(e){state='paused';clearMark();updateReader('음성 재생을 시작하지 못했습니다. 다시 눌러 주세요.');}
  }
  function startAt(index) { if(!items.length) items=scopeItems(); if(!items.length){updateReader('읽을 수 있는 본문이 없습니다.');return;} pos=Math.max(0,Math.min(items.length-1,index));if(!canSpeak){state='paused';mark(items[pos].el);updateReader('이 브라우저에서는 음성 읽기를 지원하지 않습니다. 이전·다음으로 문장을 확인하세요.');return;}stopListeningForSpeech();cancelSpeech();performRead(); }
  var savedSelection = '';
  function selectedText() { var s=window.getSelection(); if(!s||s.isCollapsed||!s.anchorNode||!s.focusNode)return ''; var a=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement, f=s.focusNode.nodeType===1?s.focusNode:s.focusNode.parentElement; return a&&f&&a.closest('main')&&f.closest('main')?s.toString().trim():''; }
  d.addEventListener('selectionchange',function(){var t=selectedText();if(t)savedSelection=t;});
  rb.addEventListener('click',function(){if(!rp.hidden){readerOpen(false,true);return;}sizeOpen(false,false);menu(false);readerOpen(true,false);var t=selectedText();items=t?chunks(t).map(function(x){return{text:x,el:null};}):scopeItems();pos=0;startAt(0);(canSpeak?play:q('[data-read-close]')).focus();});
  q('[data-read-close]').addEventListener('click',function(){readerOpen(false,true);});
  play.addEventListener('click',function(){if(state==='playing'){cancelSpeech();state='paused';clearMark();updateReader();}else startAt(state==='finished'?0:pos);});
  q('[data-stop]').addEventListener('click',function(){stopReader();pos=0;updateReader('읽기를 멈췄습니다. 재생을 누르면 처음부터 읽습니다.');});
  q('[data-prev]').addEventListener('click',function(){startAt(pos-1);});q('[data-next]').addEventListener('click',function(){startAt(pos+1);});
  q('[data-scope]').addEventListener('change',function(){items=scopeItems();startAt(0);});
  q('[data-rate]').addEventListener('change',function(){rate=Number(this.value);putPref('yl-rate',rate);if(state==='playing')startAt(pos);});
  q('[data-volume]').addEventListener('change',function(){vol=Number(this.value);putPref('yl-volume',vol);if(state==='playing')startAt(pos);});
  q('[data-voice]').addEventListener('change',function(){voiceId=this.value;putPref('yl-voice',voiceId);if(state==='playing')startAt(pos);});
  q('[data-follow]').addEventListener('change',function(){follow=this.checked;putPref('yl-follow',follow?'1':'0');});
  q('[data-selection]').addEventListener('click',function(){var t=selectedText()||savedSelection;if(!t){updateReader('본문에서 읽을 글을 드래그하거나 길게 눌러 선택한 뒤 이 단추를 눌러 주세요.');return;}items=chunks(t).map(function(x){return{text:x,el:null};});startAt(0);});
  if(!canSpeak){rp.querySelectorAll('[data-play],[data-rate],[data-volume],[data-voice]').forEach(function(e){e.disabled=true;});q('.ax-voice-help').open=true;}
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!rp.hidden)readerOpen(false,true);else if(!panel.hidden)sizeOpen(false,true);}});
  window.addEventListener('pagehide',function(){cancelSpeech();clearMark();});
  /* 대화 화면의 사용자 입력은 홈페이지 읽기와 별도로 재생합니다. */
  function speak(list,done) {
    if(!canSpeak)return; stopReader(); stopListeningForSpeech(); var texts=list.flatMap(chunks), me=turn;
    function next(){if(me!==turn)return;var t=texts.shift();if(!t){if(done)done();return;}var u=new SpeechSynthesisUtterance(normalize(t)),v=chooseVoice();u.lang='ko-KR';u.rate=rate;u.volume=vol;if(v)u.voice=v;utterance=u;u.onend=next;u.onerror=function(){if(me===turn&&done)done();};sy.speak(u);}next();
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
      if (canSpeak) stopReader();
      on = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '그만 듣기'; st.textContent = '듣고 있습니다. 말씀해 주세요.';
      try { hear(); } catch (x) { stop('다시 눌러 주세요.'); }
    });
    stopListeningForSpeech = function () { if (on) { on = false; try { r.stop(); } catch (e) {} stop('소리로 읽느라 듣기를 멈췄습니다.'); } };
    /* 소리로 읽는 동안에는 마이크를 멈춰 제 소리를 다시 적지 않게 한다 */
    var say = function (t) { if (on) { on = false; r.stop(); stop('소리로 읽느라 듣기를 멈췄습니다.'); } if (canSpeak) speak([t]); else st.textContent = '이 브라우저는 음성 읽기를 지원하지 않습니다.'; };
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
      try { if (on && !rp.hidden) readerOpen(false,false); if (on && talk.requestFullscreen) talk.requestFullscreen().catch(function () {}); else if (!on && FE()) d.exitFullscreen(); } catch (e) {}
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
