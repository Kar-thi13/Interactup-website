const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* Hero word-by-word reveal */
(() => {
  const h = $('#heroTitle');
  const walk = n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return f.append(t);
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s);
      });
      n.replaceWith(f);
    } else [...n.childNodes].forEach(walk);
  };
  walk(h);
  $$('#heroTitle .w').forEach((w, i) => w.style.animationDelay = i * 0.07 + 's');
})();

/* Scroll progress + glow cursor */
addEventListener('scroll', () => {
  $('#progress').style.width = scrollY / (document.body.scrollHeight - innerHeight) * 100 + '%';
});
addEventListener('mousemove', e => { const c = $('#cursor'); c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });

/* Reveal on scroll + count-up */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-n]').forEach(el => {
    const end = +el.dataset.n, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / 1800, 1);
      el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  io.unobserve(e.target);
}), { threshold: .2 });
$$('.reveal').forEach(el => io.observe(el));

/* 3D tilt cards */
$$('.tilt').forEach(c => {
  c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
  });
  c.addEventListener('mouseleave', () => c.style.transform = '');
});

/* Particle network background (mouse-reactive) */
(() => {
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, mx = -999, my = -999, P = [];
  const size = () => {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    P = Array.from({ length: Math.min(90, W / 14) }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5
    }));
  };
  size(); addEventListener('resize', size);
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    P.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
      ctx.fillStyle = 'rgba(167,139,250,.8)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
      for (let j = i + 1; j < P.length; j++) {
        const q = P[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 130) {
          ctx.strokeStyle = `rgba(34,211,238,${.18 * (1 - dd / 130)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    });
    requestAnimationFrame(loop);
  })();
})();


/* Streak simulator: losses pause, never reset */
(() => {
  const lv = ['Newcomer', 'Speaker', 'Debater', 'Orator', 'Leader', 'Legend'];
  let n = 0;
  const L = $('#ladder');
  const render = () => {
    L.innerHTML = lv.map((x, i) => `<div class="step ${i <= n ? 'on' : ''}"><b>${i}</b>${x}</div>`).join('');
  };
  const say = t => $('#feed').textContent = t;
  $('#win').onclick = () => {
    if (n < lv.length - 1) { n++; say(`🏆 Victory! You reached ${lv[n]}. Certificate unlocked with a verifiable ID.`); }
    else say('👑 Maximum level. You are a Legend.');
    render();
  };
  $('#lose').onclick = () => say(`🛡️ Streak paused at ${lv[n]}. Your rank is safe. Your next win resumes it.`);
  $('#reset').onclick = () => { n = 0; say('Reset. Start climbing again.'); render(); };
  render();
})();

/* Find-your-circle quiz */
(() => {
  const Q = [
    ['What is your profile?', ['Student', 'MBA / CA / Finance', 'Founder', 'Creative']],
    ['Top upskilling priority?', ['Speaking & fluency', 'Personal branding', 'Wellness & friends', 'Pitching startups']],
    ['Weekly commitment?', ['Every week', 'Bi-weekly', 'Weekends only']]
  ];
  const out = {
    'Speaking & fluency': '🎙️ Impromptu Fluency Chapters', 'Personal branding': '💼 LinkedIn Builders Circle',
    'Wellness & friends': '🌱 Connect Circle', 'Pitching startups': '🚀 Startup Launchpad'
  };
  const box = $('#quiz');
  let step = 0, ans = [];
  const show = () => {
    if (step >= Q.length) {
      box.innerHTML = `<p class="lead">Your curated match</p><div class="result">${out[ans[1]]}</div>
        <p class="lead">Matched for a ${ans[0].toLowerCase()} who commits: ${ans[2].toLowerCase()}.</p>
        <a class="btn" href="https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0" target="_blank" rel="noopener">Join this circle</a>
        <button class="btn ghost" id="rq">Restart</button>`;
      $('#rq').onclick = () => { step = 0; ans = []; show(); };
      return;
    }
    box.innerHTML = `<h3>${step + 1}/${Q.length} · ${Q[step][0]}</h3><div class="opts">${Q[step][1].map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
    $$('.opt').forEach(b => b.onclick = () => { ans.push(b.textContent); step++; show(); });
  };
  show();
})();

/* ===== REAL Speaker Booth: mic + live waveform + live transcript + scoring ===== */
(() => {
  const topics = ['If you had to launch a startup with the peer next to you, what would you co-create?',
    'Is failure the best teacher? Defend your answer.', 'Social media: a bridge or a wall for youth?',
    'Describe India in 2047 as its leader.', 'Sell me a pen made of ice.', 'Why do nervous people make great leaders?'];
  const STOP = new Set('the a an and or of to in on for with is are be you your what would if had that this it as at by from do how why'.split(' '));
  const FILL = /\b(um+|uh+|er+|ah+|hmm+|like|you know|basically|literally|actually)\b/gi;
  const cv = $('#wave'), cx = cv.getContext('2d');
  let ctxA, an, stream, rec, raf, tick, topic, left, text, interim, t0, loud, frames, running;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const setUI = (on) => {
    $('#startBtn').hidden = on; $('#stopBtn').hidden = !on;
    $('#dot').classList.toggle('on', on); $('#recTxt').textContent = on ? 'REC: SPEECH ANALYSIS LIVE' : 'MIC READY';
  };
  const draw = () => {
    const d = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d);
    cx.clearRect(0, 0, cv.width, cv.height);
    const n = 64, w = cv.width / n; let sum = 0;
    for (let i = 0; i < n; i++) {
      const v = d[i * 2] / 255; sum += v;
      const hgt = Math.max(4, v * cv.height * .95);
      const g = cx.createLinearGradient(0, cv.height, 0, 0);
      g.addColorStop(0, '#8b5cf6'); g.addColorStop(1, '#22d3ee');
      cx.fillStyle = g; cx.fillRect(i * w + 2, (cv.height - hgt) / 2, w - 4, hgt);
    }
    frames++; if (sum / n > .06) loud++;
    raf = requestAnimationFrame(draw);
  };
  const start = async () => {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { $('#live').textContent = '⚠️ Microphone blocked. Allow mic access in your browser, then retry.'; return; }
    ctxA = new (window.AudioContext || window.webkitAudioContext)();
    an = ctxA.createAnalyser(); an.fftSize = 256; ctxA.createMediaStreamSource(stream).connect(an);
    topic = topics[Math.floor(Math.random() * topics.length)]; $('#topic').textContent = topic;
    text = ''; interim = ''; loud = 0; frames = 0; left = 30; t0 = Date.now(); running = true;
    $('#diag').hidden = true; $('#secs').textContent = '30s';
    $('#live').textContent = SR ? '🎙️ Listening for your voice… start speaking on your topic!' : '🎙️ Live transcription isn’t supported in this browser (use Chrome/Edge). Voice analysis still works.';
    if (SR) {
      rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = 'en-IN';
      rec.onresult = e => {
        interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) text += r[0].transcript + ' '; else interim += r[0].transcript;
        }
        $('#live').textContent = '🎙️ ' + (text + interim).slice(-220);
      };
      rec.onend = () => { if (running) try { rec.start(); } catch {} };
      rec.start();
    }
    setUI(true); draw();
    tick = setInterval(() => { left--; $('#secs').textContent = left + 's'; if (left <= 0) finish(); }, 1000);
  };
  const finish = () => {
    if (!running) return; running = false;
    clearInterval(tick); cancelAnimationFrame(raf);
    try { rec && rec.stop(); } catch {}
    stream.getTracks().forEach(t => t.stop()); ctxA.close();
    cx.clearRect(0, 0, cv.width, cv.height); setUI(false);
    const full = (text + interim).trim(), words = full ? full.split(/\s+/).length : 0;
    const mins = Math.max((Date.now() - t0) / 60000, .1), wpm = Math.round(words / mins);
    const fills = (full.match(FILL) || []).length, voice = frames ? loud / frames : 0;
    const key = topic.toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(w => w.length > 3 && !STOP.has(w));
    const low = full.toLowerCase(), hit = key.filter(k => low.includes(k.slice(0, 5))).length;
    const silent = SR ? words === 0 : voice < .05;
    const rel = silent ? 0 : Math.min(100, Math.round(25 + hit / Math.max(key.length, 1) * 55 + Math.min(words, 60) / 60 * 20));
    const pace = SR ? Math.max(0, 100 - Math.abs(wpm - 140) * .6) : 70;
    const flu = silent ? 0 : Math.round(Math.max(0, Math.min(100, pace * .5 + voice * 100 * .3 + 20 - fills * 4)));
    $('#d1').textContent = flu + '%'; $('#d2').textContent = silent ? '0% (Silent)' : rel + '%';
    $('#d3').textContent = SR ? wpm : '–'; $('#d4').textContent = fills;
    $('#cap').innerHTML = silent
      ? '⚠️ <b>No speech detected.</b> Your mic was quiet or muted. Speak clearly and click Try Again.'
      : (full ? '“' + full + '”' : 'Voice detected. Transcript unavailable in this browser.');
    $('#share').href = 'https://wa.me/?text=' + encodeURIComponent(`I just took the InteractUp 30s Speaker Booth challenge! Fluency ${flu}%, ${SR ? wpm + ' WPM' : 'voice analysed'}. Try it: https://www.interactup.in`);
    $('#diag').hidden = false; $('#diag').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('#startBtn').onclick = start; $('#stopBtn').onclick = finish;
  $('#again').onclick = () => { $('#diag').hidden = true; $('#live').textContent = '🎙️ Live transcription appears here as you speak…'; $('#secs').textContent = '30s'; };
})();

/* ===== Interactive gallery (swap `img` URLs with real event photos) ===== */
(() => {
  const items = [
    { c: 'Leader Talks', t: 'National Leadership Summit', e: '🎤', a: '#8b5cf6', b: '#22d3ee', img: '' },
    { c: 'Debates', t: 'Impromptu Debate Clash', e: '⚔️', a: '#fb7185', b: '#8b5cf6', img: '' },
    { c: 'Workshops', t: 'Casing Frameworks Lab', e: '📊', a: '#22d3ee', b: '#10b981', img: '' },
    { c: 'Meetups', t: 'Connect Circle Mixer', e: '🤝', a: '#f59e0b', b: '#fb7185', img: '' },
    { c: 'Reels', t: 'Stage Fear Conquered', e: '🎬', a: '#6366f1', b: '#ec4899', img: '' },
    { c: 'Workshops', t: 'Startup Launchpad Day', e: '🚀', a: '#14b8a6', b: '#6366f1', img: '' },
    { c: 'Leader Talks', t: 'University Immersion Delhi', e: '🏛️', a: '#0ea5e9', b: '#8b5cf6', img: '' },
    { c: 'Meetups', t: '5,000 Member Celebration', e: '🎉', a: '#f43f5e', b: '#f59e0b', img: '' }
  ];
  const cats = ['All', ...new Set(items.map(i => i.c))];
  const bg = i => i.img ? `background:url(${i.img}) center/cover` : `background:linear-gradient(135deg,${i.a},${i.b})`;
  const tile = i => `<figure class="ph" data-c="${i.c}" style="${bg(i)}"><span class="orb o1"></span><span class="orb o2"></span><em>${i.e}</em><figcaption><small>${i.c}</small>${i.t}</figcaption></figure>`;
  $('#filters').innerHTML = cats.map((c, k) => `<button class="chip-btn ${k ? '' : 'on'}">${c}</button>`).join('');
  $('#gal').innerHTML = items.map(tile).join('');
  $$('.chip-btn').forEach(b => b.onclick = () => {
    $$('.chip-btn').forEach(x => x.classList.remove('on')); b.classList.add('on');
    $$('.ph').forEach(p => p.classList.toggle('hide', b.textContent !== 'All' && p.dataset.c !== b.textContent));
  });
  $$('.ph').forEach((p, k) => {
    p.addEventListener('mousemove', e => {
      const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      p.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
      p.querySelector('em').style.transform = `translate(${x * 30}px,${y * 30}px)`;
      p.querySelector('.o1').style.transform = `translate(${x * -40}px,${y * -40}px)`;
    });
    p.addEventListener('mouseleave', () => { p.style.transform = ''; p.querySelector('em').style.transform = ''; });
    p.onclick = () => { $('#lbc').innerHTML = tile(items[k]); $('#lbc .ph').classList.add('big'); $('#lb').classList.add('open'); };
  });
  $('#lb').onclick = () => $('#lb').classList.remove('open');
  addEventListener('keydown', e => e.key === 'Escape' && $('#lb').classList.remove('open'));
})();

/* ===== LinkedIn post builder ===== */
$('#lkGo').onclick = () => {
  const w = $('#lkWin').value.trim() || 'pushed past my comfort zone';
  $('#post').textContent = `🚀 ${$('#lkType').value} with @InteractUp.\n\n${w.charAt(0).toUpperCase() + w.slice(1)}.\n\nThree lessons:\n1️⃣ Start before you feel ready.\n2️⃣ Consistency beats talent.\n3️⃣ Your circle shapes your confidence.\n\nIf stage fear is holding you back, join India's most supportive student community. 100% free.\n\n#InteractUp #Leadership #PublicSpeaking #StudentBuilders`;
};
$('#lkCopy').onclick = e => { navigator.clipboard.writeText($('#post').textContent); e.target.textContent = 'Copied ✓'; setTimeout(() => e.target.textContent = 'Copy Post', 1500); };

/* ===== Theme toggle ===== */
$('#theme').onclick = () => {
  const l = document.documentElement.dataset.theme === 'light';
  document.documentElement.dataset.theme = l ? '' : 'light';
};
