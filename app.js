{
const $ = s => document.querySelector(s);
const home = $('#home'), view = $('#project');
const still = matchMedia('(prefers-reduced-motion: reduce)');

// מתאים את גודל מסגרת הטלפון לחלון, בלי לשנות את הפרופורציות
const fit = () => document.documentElement.style.setProperty('--fit', Math.min(1, (innerHeight - 24) / 876, (innerWidth - 24) / 417));
addEventListener('resize', fit); fit();

const cut = (p, cls, style, extra = '') => `<span class="cut ${cls}" style="${style}">
<img src="photo/${p.num}.webp" alt="${p.alt}" style="object-position:${p.pos}" draggable="false">
<img class="draw" src="line/${p.num}.webp" alt="" style="object-position:${p.pos}" draggable="false"><i></i>${extra}</span>`;
// לכל אריח קצב והתחלה משלו, כדי שהסריקות לא יזוזו כגוש אחד
const loop = i => `--t:${(5.2 + i * 7 % 5 * .45).toFixed(2)}s;--d:${(-i * 2.3).toFixed(1)}s`;

$('#tiles').innerHTML = PROJECTS.map((p, i) => `<a class="tile" href="#${p.id}">${cut(p, 'loop', loop(i))}
<div><h3>${p.he}</h3><small>${p.unit}</small></div></a>`).join('');

const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)));
document.querySelectorAll('#tiles .loop').forEach(e => seen.observe(e));

const down = $('.down');
const hint = () => down.classList.toggle('off', home.scrollTop > 60);
home.addEventListener('scroll', hint, {passive: true}); hint();
down.addEventListener('click', () => home.scrollBy({top: home.clientHeight * .7, behavior: still.matches ? 'auto' : 'smooth'}));

const sec = (t, b) => `<section><h2>${t}</h2><p>${b}</p></section>`;
const MARK = `<svg class="mark" viewBox="${$('.logo svg').getAttribute('viewBox')}" role="img" aria-label="AiR">${$('.logo svg').innerHTML}</svg>`;
const page = (p, n) => `
<nav class="bar"><a href="#home"><svg aria-hidden="true" width="20" height="20"><path d="M3 10h13M11 4.5l5.5 5.5-5.5 5.5"/></svg>כל הפרויקטים</a>${MARK}</nav>
${cut(p, 'scan', '', `<u><svg aria-hidden="true" width="24" height="24"><path d="M8.5 6.5L3 12l5.5 5.5M15.5 6.5L21 12l-5.5 5.5"/></svg></u><input type="range" min="0" max="100" value="100" aria-label="מעבר בין שרטוט להדמיה">`)}
<header class="head"><h1>${p.he}</h1><p>${p.en}</p><small>${p.unit}</small></header>
<main class="text"><p class="lead">${p.lead}</p>
${p.intro.map(x => sec(...x)).join('')}
<div class="proof">${sec(p.knownTitle, p.known)}${sec('מה עוד לא הוכח', p.unproven)}</div>
${sec(p.aiTitle, p.ai)}
${p.trl ? `<section><h2>רמת בשלות</h2><div class="trl" role="img" aria-label="TRL ${p.trl} מתוך 9">${Array.from({length: 9}, (_, k) => `<b class="${k < p.trl ? 'y' : ''}"></b>`).join('')}</div><p>${p.trlText}</p></section>` : ''}</main>
<section class="more"><h2>הרחבה מחקרית</h2>
${p.facts.map(([a, b]) => `<div class="fact"><h3 class="${/\d/.test(a) ? 'n' : ''}"><bdi>${a}</bdi></h3><p>${b}</p></div>`).join('')}
<div class="src"><p>${p.source}</p><small>${p.sourceMeta}</small><a href="${p.url}" target="_blank" rel="noopener">למקור המלא<svg aria-hidden="true" width="20" height="20"><path d="M15 15L5 5M5 13V5h8"/></svg></a></div></section>
<section class="ask"><h2>שאלה לדיון</h2><p>${p.question}</p></section>
<a class="next" href="#${n.id}">${cut(n, 'loop on', loop(1))}<div><small>הפרויקט הבא</small><h3>${n.he}</h3></div><svg aria-hidden="true" width="24" height="24" viewBox="0 0 20 20"><path d="M17 10H4M9 4.5L3.5 10 9 15.5"/></svg></a>
<p class="note">הדמיה עתידנית, לא תצלום של מוצר קיים. השרטוט נעשה לפי התמונה.</p>`;

let stop = () => {};   // עוצר את הסריקה הנוכחית
function scanner() {
  const box = view.querySelector('.scan'), input = box.querySelector('input');
  let v = 100, raf = 0, timer = 0, held = false;
  const set = x => { v = Math.max(0, Math.min(100, x)); box.style.setProperty('--v', v + '%'); input.value = v; };
  const halt = () => { cancelAnimationFrame(raf); clearTimeout(timer); held = true; };
  const glide = (to, ms) => {
    cancelAnimationFrame(raf);
    if (still.matches) return set(to);
    const from = v, t0 = performance.now();
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); set(from + (to - from) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2)); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  const at = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  let drag = false;
  box.addEventListener('pointerdown', e => { halt(); drag = true; box.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') at(e); });
  box.addEventListener('pointermove', e => drag && at(e));
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => drag = false);
  input.addEventListener('input', () => { halt(); set(+input.value); });
  // הכניסה לפרויקט: קודם שרטוט מלא, ואז הקו עובר ומגלה את התמונה
  Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => {
    if (!held) timer = setTimeout(() => glide(0, 2400), 900);
  });
  return halt;
}

function route() {
  const i = PROJECTS.findIndex(p => p.id === location.hash.slice(1));
  stop(); stop = () => {};
  home.hidden = i >= 0; view.hidden = i < 0;
  document.title = i < 0 ? 'AiR' : PROJECTS[i].he + ' – AiR';
  if (i < 0) { view.innerHTML = ''; return; }
  view.innerHTML = page(PROJECTS[i], PROJECTS[(i + 1) % PROJECTS.length]);
  view.scrollTop = 0;
  stop = scanner();
}
addEventListener('hashchange', route); route();
}

// התקנה ועבודה בלי אינטרנט (פועל רק מכתובת https או מ-localhost)
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
