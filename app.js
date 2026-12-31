'use strict';

// ---------- Monthly looks. Edit colors, pictures or words here. ----------
// item = what each logged chore adds to the scene; air = what drifts through the sky
const MONTHS = [
  { name:'January',  sky1:'#1d3f72', sky2:'#9cc9ea', far:'#b4d3e8', mid:'#d5e8f4', ground:'#bcd7ea', orb:'#fff6d8', accent:'#1f5fa8', item:'⛄', one:'snowman',    many:'snowmen',     air:'snow' },
  { name:'February', sky1:'#8e2a5b', sky2:'#ffb3c1', far:'#ee8aa4', mid:'#d4557d', ground:'#b93a67', orb:'#ffe3e8', accent:'#b0285a', item:'💗', one:'heart',      many:'hearts',      air:'💕' },
  { name:'March',    sky1:'#2a7196', sky2:'#d9f0d2', far:'#9ccf8a', mid:'#63b063', ground:'#2f8a50', orb:'#fff2b0', accent:'#1f7540', item:'☘️', one:'shamrock',   many:'shamrocks',   air:'🍃' },
  { name:'April',    sky1:'#4c5f98', sky2:'#d8d5f2', far:'#b7a6dd', mid:'#8f7fc9', ground:'#6a5bb0', orb:'#f3efff', accent:'#5a48a6', item:'🌷', one:'tulip',      many:'tulips',      air:'rain' },
  { name:'May',      sky1:'#237c8f', sky2:'#fde8c8', far:'#f2a7b5', mid:'#7cc08a', ground:'#3f9b7f', orb:'#fff0b8', accent:'#c2336b', item:'🌼', one:'flower',     many:'flowers',     air:'🌸' },
  { name:'June',     sky1:'#1870ae', sky2:'#bfe9ff', far:'#8fcf6f', mid:'#f7cf55', ground:'#f0b429', orb:'#ffe45c', accent:'#ad4e08', item:'🌻', one:'sunflower',  many:'sunflowers',  air:'🦋' },
  { name:'July',     sky1:'#0d1440', sky2:'#5b3f9c', far:'#33307a', mid:'#252766', ground:'#171c4d', orb:'#fdf3cf', accent:'#c81e3a', item:'🍉', one:'watermelon', many:'watermelons', air:'glow' },
  { name:'August',   sky1:'#c4432a', sky2:'#ffd28a', far:'#2a9db0', mid:'#1c8297', ground:'#eec98d', orb:'#fff0b0', accent:'#0d7285', item:'🐚', one:'seashell',   many:'seashells',   air:'🕊️' },
  { name:'September',sky1:'#2f6f91', sky2:'#fbe3b5', far:'#dcb866', mid:'#c2913a', ground:'#9c6b2a', orb:'#ffe9a8', accent:'#b3261e', item:'🍎', one:'apple',      many:'apples',      air:'🍂' },
  { name:'October',  sky1:'#2a1747', sky2:'#e8702a', far:'#5b2a5e', mid:'#3f1d4a', ground:'#2a1238', orb:'#ffd98a', accent:'#b84a0a', item:'🎃', one:'pumpkin',    many:'pumpkins',    air:'🦇' },
  { name:'November', sky1:'#6b3a2a', sky2:'#f0b27a', far:'#b5602f', mid:'#8f4522', ground:'#6b3018', orb:'#ffe2b0', accent:'#9a3e12', item:'🍄', one:'mushroom',   many:'mushrooms',   air:'🍁' },
  { name:'December', sky1:'#0b2a3c', sky2:'#2f7a78', far:'#1f5c55', mid:'#17493f', ground:'#0f3a30', orb:'#f4f7e8', accent:'#b3202c', item:'🎄', one:'tree',       many:'trees',       air:'snow' },
];

// ---------- What each chore earns, in dollars. ----------
// Changing this affects chores logged from then on; earlier ones keep what they earned.
const PAY = 1;

// ---------- The standard chore list. Keep each id once it has been used. ----------
const CHORES = [
  ['trash','🗑️','Take out the garbage'], ['dishwasher','🍽️','Empty the dishwasher'],
  ['room','🛏️','Pick up my room'],       ['laundry','🧺','Do laundry'],
  ['fold','👕','Put away clothes'],       ['dishes','🧼','Wash the dishes'],
  ['table','🍴','Set or clear the table'],['recycling','♻️','Take out recycling'],
  ['vacuum','🧹','Sweep or vacuum'],      ['bathroom','🛁','Clean the bathroom'],
  ['pet','🐾','Take care of a pet'],      ['plants','🪴','Water the plants'],
  ['cook','🍳','Help cook'],              ['yard','🌿','Help in the yard'],
].map(([id, icon, name]) => ({ id, icon, name }));
// Jobs where she types in what she earned. Keep each id once it has been used.
const JOBS = [
  { id: 'babysitting', icon: '👶', name: 'Babysitting' },
  { id: 'catsitting', icon: '🐱', name: 'Cat sitting' },
];
const ICONS = ['⭐','🎄','🎁','📦','🏠','🚗','🧽','🪟','🛒','📚','📬','🧸','🐶','🚲','🥪','🪣','🧦','🍂','❄️','💪'];

// ---------- Saved data ----------
const KEY = 'chore-tracker';
const $ = id => document.getElementById(id);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
const text = (s, max) => String(s ?? '').trim().slice(0, max);

const cents = n => Math.round(n * 100) / 100;
// Finds a web address in pasted text; '' if there isn't one. Only http(s), so a link can never run code.
function webLink(s) {
  s = text(s, 2000);
  const found = s.match(/https?:\/\/\S+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? 'https://' + s : '');
  try { return found ? new URL(found).href : ''; } catch { return ''; }
}

// Used for both saved data and backup files, so a bad record can't break the page.
function clean(d) {
  const list = x => Array.isArray(x) ? x.filter(r => r && r.id) : [];
  const count = n => Math.max(0, Math.floor(Number(n)) || 0);
  return {
    owner: text(d?.owner, 24),
    log: list(d?.log).filter(e => isDate(e.date)).map(e => ({
      id: String(e.id), chore: String(e.chore), name: text(e.name, 40), icon: text(e.icon, 30), date: e.date,
      worth: Number.isFinite(e.worth) && e.worth >= 0 ? e.worth : 1 })),  // logged before earnings existed: $1
    custom: list(d?.custom).map(c => ({ id: String(c.id), name: text(c.name, 40), icon: text(c.icon, 30),
      pay: Number.isFinite(c.pay) && c.pay >= 0 ? c.pay : PAY })),
    goals: list(d?.goals).filter(g => isDate(g.start)).map(g => ({
      id: String(g.id), name: text(g.name, 60), counts: String(g.counts), target: count(g.target) || 1,
      due: isDate(g.due) ? g.due : '', start: g.start, manual: count(g.manual) })),
    wishes: list(d?.wishes).filter(w => w.price > 0).map(w => ({
      id: String(w.id), kind: w.kind === 'save' ? 'save' : 'buy', name: text(w.name, 60) || 'Savings',
      link: webLink(w.link), price: cents(Number(w.price)), bought: isDate(w.bought) ? w.bought : '' })),
  };
}
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    return clean(JSON.parse(raw));
  } catch {
    // Unreadable data: set it aside instead of overwriting it.
    try { if (raw) localStorage.setItem(KEY + '-damaged', raw); } catch {}
    return clean(null);
  }
}
let data = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
  catch { toast("This browser isn't letting the site save. Turn off private browsing and try again."); return false; }
}

// ---------- Dates (always the device's local day) ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const pretty = s => parse(s).toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' });
const shift = (s, days) => { const d = parse(s); d.setDate(d.getDate() + days); return iso(d); };

let view = today().slice(0, 7);   // the month on screen, "YYYY-MM"
let lastDay = today();
const money = n => n.toLocaleString('en-US', { style:'currency', currency:'USD', minimumFractionDigits: n % 1 ? 2 : 0 });
const sum = list => cents(list.reduce((t, e) => t + e.worth, 0));
const between = (from, to) => data.log.filter(e => e.date >= from && e.date <= to);
// Weeks run Sunday to Saturday. ago: 0 = this week, 1 = last week.
function week(ago) {
  const start = shift(today(), -new Date().getDay() - 7 * ago);
  return between(start, shift(start, 6));
}
const inView = () => data.log.filter(e => e.date.startsWith(view));

// ---------- Drawing ----------
function el(tag, cls, content) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (content != null) n.textContent = content;
  return n;
}
function button(label, cls, fn, aria) {
  const b = el('button', cls, label);
  b.type = 'button';
  b.onclick = fn;
  if (aria) b.setAttribute('aria-label', aria);
  return b;
}

let drawnAir = '';
function drawScene(isNew) {
  const [y, m] = view.split('-').map(Number), t = MONTHS[m - 1], now = today().slice(0, 7);
  for (const k of ['sky1','sky2','far','mid','ground','orb','accent']) document.documentElement.style.setProperty('--' + k, t[k]);
  document.querySelector('meta[name=theme-color]').content = t.sky1;
  $('month').textContent = t.name;
  $('owner').textContent = (data.owner ? data.owner + "'s chores" : 'My chores') + (y === new Date().getFullYear() ? '' : ', ' + y);
  $('backToNow').hidden = view === now;

  const n = inView().length;
  $('summary').textContent =
    n ? `${n} ${n === 1 ? 'chore' : 'chores'} done. That's ${n} ${n === 1 ? t.one : t.many}!`
    : view > now ? `Coming up: every chore adds a ${t.one}.`
    : view < now ? 'No chores logged this month.'
    : `Do a chore to add your first ${t.one}.`;

  const items = $('items');
  items.replaceChildren();
  const shown = Math.min(n, 80);
  for (let i = 0; i < shown; i++) {
    const s = el('span', isNew && i === shown - 1 ? 'new' : '', t.item);
    const depth = Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1;             // 0 = far back, 1 = up front
    s.style.left = 4 + ((i * 0.618 + 0.5) % 1) * 92 + '%';
    s.style.top = 32 + depth * 62 + '%';
    s.style.fontSize = 22 + depth * 22 + 'px';
    s.style.zIndex = Math.round(depth * 100);
    items.append(s);
  }

  if (drawnAir !== t.name) {
    drawnAir = t.name;
    const box = $('particles'), shape = ['snow','rain','glow'].includes(t.air), flies = ['🦋','🦇','🕊️'].includes(t.air);
    box.replaceChildren();
    const total = shape ? 34 : flies ? 5 : 12;
    for (let i = 0; i < total; i++) {
      const p = el('i', shape ? t.air : flies ? 'fly' : '', shape ? null : t.air);
      const r = Math.random(), secs = t.air === 'rain' ? 1 + r : flies ? 14 + r * 12 : 6 + r * 8;
      p.style.left = flies ? '0' : Math.random() * 100 + '%';
      if (flies) p.style.top = 15 + Math.random() * 40 + '%';
      if (t.air === 'glow') p.style.bottom = 10 + Math.random() * 50 + '%';
      if (shape) p.style.width = p.style.height = 4 + r * 5 + 'px'; else p.style.fontSize = 14 + r * 12 + 'px';
      p.style.animationDuration = secs + 's';
      p.style.animationDelay = -Math.random() * secs + 's';
      box.append(p);
    }
  }
}

function drawTiles() {
  const counts = {};
  for (const e of inView()) counts[e.chore] = (counts[e.chore] || 0) + 1;
  const tile = (c, fn) => {
    const b = button(null, 'tile', fn);
    b.append(el('span', 'pic', c.icon), el('span', '', c.name));
    if ((c.pay ?? PAY) !== PAY) b.append(el('span', 'pay', money(c.pay)));
    if (counts[c.id]) {
      const n = el('span', 'n', counts[c.id]);
      n.setAttribute('aria-label', `done ${counts[c.id]} times this month`);
      b.append(n);
    }
    return b;
  };
  $('jobs').replaceChildren(...JOBS.map(j => tile(j, () => openJob(j))));
  $('tiles').replaceChildren(...[...CHORES, ...data.custom].map(c => tile(c, () => logChore(c))), (() => {
    const b = button(null, 'tile add', () => openChore());
    b.append(el('span', 'pic', '+'), el('span', '', 'Add your own'));
    return b;
  })());
}

function byChore(list) {
  const by = new Map();
  for (const e of list) {
    const r = by.get(e.chore) ?? { count: 0, worth: 0 };
    by.set(e.chore, { name: e.name, icon: e.icon, count: r.count + 1, worth: cents(r.worth + e.worth) });
  }
  return [...by.values()].sort((a, b) => b.worth - a.worth || b.count - a.count);
}
function drawEarnings() {
  const box = $('earnings');
  $('report').hidden = !data.log.length;
  if (!data.log.length) {
    box.replaceChildren(el('p', 'total', money(0)), el('p', 'total-note', `Each chore is worth ${money(PAY)}.`));
    return;
  }
  const spans = el('dl', 'spans');
  for (const [label, list] of [['This week', week(0)], ['Last week', week(1)], [MONTHS[Number(view.slice(5)) - 1].name, inView()]]) {
    const d = el('div');
    d.append(el('dt', '', label), el('dd', '', money(sum(list))));
    spans.append(d);
  }
  const table = el('table', 'earned');
  for (const r of byChore(data.log)) {
    const tr = el('tr'), th = el('th', '', `${r.icon}\u2002${r.name}`);
    th.scope = 'row';
    tr.append(th, el('td', '', `${r.count} done`), el('td', '', money(r.worth)));
    table.append(tr);
  }
  box.replaceChildren(el('p', 'total', money(sum(data.log))),
    el('p', 'total-note', 'in all'), spans, table);
}

// The message a parent gets. Always about today's week and month, whatever month is on screen.
function reportText() {
  const now = today(), line = (label, list) => `${label}: ${list.length} done, ${money(sum(list))}`;
  const chores = byChore(week(0)).map(r => `- ${r.name}: ${r.count}, ${money(r.worth)}`);
  return [
    `${data.owner ? data.owner + "'s chores" : 'My chores'}, ${pretty(now)}`,
    line('This week', week(0)),
    line('Last week', week(1)),
    line(MONTHS[Number(now.slice(5, 7)) - 1].name, data.log.filter(e => e.date.startsWith(now.slice(0, 7)))),
    line('All time', data.log),
    ...(chores.length ? ['', 'Done this week:', ...chores] : []),
  ].join('\n');
}
$('report').onclick = async () => {
  const msg = reportText();
  if (navigator.share) {
    try { await navigator.share({ text: msg }); return; }
    catch (e) { if (e.name === 'AbortError') return; }   // closed the share menu
  }
  try { await navigator.clipboard.writeText(msg); toast('Report copied. Paste it into a text or email.'); }
  catch { toast("This browser can't share the report. Try Safari or Chrome."); }
};

// Money to spend = everything earned, less what was bought.
const balance = () => cents(sum(data.log) - data.wishes.reduce((t, w) => t + (w.bought ? w.price : 0), 0));
function drawWishes() {
  const have = balance();
  $('balance').textContent = have < 0 ? `You've spent ${money(-have)} more than you've earned.` : `You have ${money(have)} to use.`;
  const order = [...data.wishes.filter(w => !w.bought), ...data.wishes.filter(w => w.bought)];
  $('wishes').replaceChildren(...(order.length ? order.map(w => {
    const need = cents(w.price - have), got = need <= 0;
    const row = el('div', 'goal'), top = el('div', 'goal-top'), foot = el('div', 'goal-foot');
    top.append(el('strong', '', w.name), el('span', 'num', w.bought ? money(w.price) : `${money(Math.min(Math.max(have, 0), w.price))} of ${money(w.price)}`));
    row.append(top);
    if (!w.bought) {
      const bar = el('div', 'bar'), fill = el('div');
      fill.style.width = Math.min(100, Math.max(0, have / w.price * 100)) + '%';
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', w.name);
      bar.setAttribute('aria-valuemax', w.price);
      bar.setAttribute('aria-valuenow', Math.min(Math.max(have, 0), w.price));
      bar.append(fill);
      row.append(bar);
    }
    const chores = Math.ceil(need / PAY);
    foot.append(w.bought ? el('p', '', `Bought ${pretty(w.bought)}`)
      : got ? el('p', 'won', w.kind === 'buy' ? 'You have enough! 🎉' : 'You saved it! 🎉')
      : el('p', '', `${money(need)} more to go. That's ${chores} ${chores === 1 ? 'chore' : 'chores'}.`));
    if (w.link) {
      const a = el('a', '', 'See it');
      a.href = w.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `See ${w.name} at the store`);
      foot.append(a);
    }
    if (w.bought) foot.append(button('Not bought', 'quiet', () => setBought(w, ''), `Mark ${w.name} as not bought`));
    else {
      if (got && w.kind === 'buy') foot.append(button('I bought it', 'primary', () => setBought(w, today()), `I bought ${w.name}`));
      foot.append(button('Edit', 'quiet', () => openWish(w.kind, w), `Edit ${w.name}`));
    }
    row.append(foot);
    return row;
  }) : [el('p', 'empty', 'Add something you want, like a hoodie, or an amount to save. The money you earn counts toward it.')]));
}
function setBought(w, date) {
  w.bought = date;
  save(); draw();
  toast(date ? `${w.name}: ${money(w.price)} taken from your money.` : `${w.name} is back on your list.`, date ? () => setBought(w, '') : null);
}

const progress = g => g.counts === 'manual' ? g.manual
  : data.log.filter(e => e.date >= g.start && (!g.due || e.date <= g.due) && (g.counts === 'any' || e.chore === g.counts)).length;
const choreName = id => [...CHORES, ...JOBS, ...data.custom].find(c => c.id === id)?.name
  ?? data.log.find(e => e.chore === id)?.name ?? 'a chore';

function drawGoals() {
  const box = $('goals');
  if (!data.goals.length) {
    box.replaceChildren(el('p', 'empty', 'Pick something to aim for, like 20 chores this month or 5 books read. Chores you log count toward it automatically.'));
    return;
  }
  box.replaceChildren(...data.goals.map(g => {
    const n = progress(g), won = n >= g.target, late = !won && g.due && g.due < today();
    const row = el('div', 'goal'), top = el('div', 'goal-top'), bar = el('div', 'bar'), fill = el('div'), foot = el('div', 'goal-foot');
    top.append(el('strong', '', g.name), el('span', 'num', `${n} of ${g.target}`));
    fill.style.width = Math.min(100, n / g.target * 100) + '%';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', g.name);
    bar.setAttribute('aria-valuemax', g.target);
    bar.setAttribute('aria-valuenow', Math.min(n, g.target));
    bar.append(fill);
    const what = g.counts === 'any' ? 'Any chore counts' : g.counts === 'manual' ? 'You keep count' : choreName(g.counts);
    const by = g.due ? `, by ${parse(g.due).toLocaleDateString('en-US', { month:'short', day:'numeric' })}` : '';
    foot.append(won ? el('p', 'won', 'You did it! 🏆')
      : el('p', '', late ? `Time ran out with ${g.target - n} to go. Edit the date to keep trying.` : `${what}${by}. ${g.target - n} to go.`));
    if (g.counts === 'manual') {
      if (n) foot.append(button('−1', 'quiet', () => bump(g, -1), `Take one away from ${g.name}`));
      if (!won) foot.append(button('+1', 'primary', () => bump(g, 1), `Add one to ${g.name}`));
    }
    foot.append(button('Edit', 'quiet', () => openGoal(g), `Edit ${g.name}`));
    row.append(top, bar, foot);
    return row;
  }));
}

function drawHistory() {
  const [y, m] = view.split('-').map(Number);
  $('histH').textContent = `Done in ${MONTHS[m - 1].name}` + (y === new Date().getFullYear() ? '' : ` ${y}`);
  const days = {};
  for (const e of inView()) (days[e.date] ??= []).push(e);
  const out = [];
  for (const d of Object.keys(days).sort().reverse()) {
    out.push(el('h3', 'day', d === today() ? 'Today' : d === shift(today(), -1) ? 'Yesterday' : pretty(d)));
    const ul = el('ul');
    for (const e of days[d].slice().reverse()) {
      const li = el('li');
      li.append(el('span', 'pic', e.icon), el('span', '', e.name), ...(e.worth !== PAY || JOBS.some(j => j.id === e.chore) ? [el('span', 'amt', money(e.worth))] : []),
        button('Remove', '', () => remove('log', e, `Removed "${e.name}"`), `Remove ${e.name}`));
      ul.append(li);
    }
    out.push(ul);
  }
  $('history').replaceChildren(...(out.length ? out : [el('p', 'empty', 'Chores show up here after you log them.')]));
}

function draw(isNew) { drawScene(isNew); drawTiles(); drawEarnings(); drawWishes(); drawGoals(); drawHistory(); }

// ---------- Actions ----------
let toastTimer;
function toast(msg, undo) {
  const t = $('toast'), b = t.querySelector('button');
  t.querySelector('span').textContent = msg;
  b.hidden = !undo;
  b.onclick = () => { t.hidden = true; undo(); };
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 6000);
}
const reached = () => [...data.goals.filter(g => progress(g) >= g.target), ...data.wishes.filter(w => !w.bought && balance() >= w.price)];
const wonIds = () => new Set(reached().map(g => g.id));
function celebrate(before) {
  const g = reached().find(g => !before.has(g.id));
  if (!g) return false;
  const colors = ['#ff5d73', '#ffc93c', '#3ec1d3', '#7a5cff', '#4cc270'];
  for (let i = 0; i < 90; i++) {
    const c = el('div', 'confetti');
    c.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % 5]};animation-delay:${Math.random() * .7}s;--dx:${Math.random() * 200 - 100}px`;
    document.body.append(c);
    setTimeout(() => c.remove(), 3500);
  }
  return g;
}

const pickedDay = () => isDate($('when').value) ? $('when').value : today();
function logChore(c, date = pickedDay(), worth = c.pay ?? PAY) {
  if (date > today()) { toast("That day hasn't happened yet. Pick today or earlier."); return; }
  const before = wonIds(), e = { id: newId(), chore: c.id, name: c.name, icon: c.icon, date, worth };
  data.log.push(e);
  if (!save()) { data.log.pop(); return; }
  view = date.slice(0, 7);
  draw(true);
  const g = celebrate(before);
  toast(g ? `Goal reached: ${g.name}!` : `${c.icon} ${c.name}: +${money(worth)}!`, () => {
    data.log = data.log.filter(x => x.id !== e.id); save(); draw();
  });
}
function remove(list, item, msg) {
  const at = data[list].findIndex(x => x.id === item.id);
  if (at < 0) return;
  data[list].splice(at, 1);
  save(); draw();
  toast(msg, () => { data[list].splice(at, 0, item); save(); draw(); });
}
function bump(g, by) {
  const before = wonIds();
  g.manual = Math.max(0, g.manual + by);
  save(); drawGoals();
  const won = celebrate(before);
  if (won) toast(`Goal reached: ${won.name}!`);
}

let editing = null;
function goalHint() {
  $('goalHint').textContent = $('goalForm').counts.value === 'manual'
    ? 'Good for goals that are not chores, like books read or dollars saved. Tap +1 each time.'
    : `Counts chores done from ${editing ? pretty(editing.start) : 'today'} on.`;
}
function openGoal(g) {
  editing = g || null;
  const f = $('goalForm'), opts = [['any', 'Any chore'], ['manual', "Something else (I'll keep count)"], ...[...CHORES, ...JOBS, ...data.custom].map(c => [c.id, c.name])];
  if (g && !opts.some(o => o[0] === g.counts)) opts.push([g.counts, choreName(g.counts)]);
  f.counts.replaceChildren(...opts.map(([v, n]) => new Option(n, v)));
  $('goalTitle').textContent = g ? 'Edit goal' : 'Set a goal';
  f.elements.name.value = g?.name ?? '';
  f.counts.value = g?.counts ?? 'any';
  f.target.value = g?.target ?? 20;
  f.due.value = g?.due ?? '';
  f.due.min = g?.start ?? today();
  $('deleteGoal').hidden = !g;
  goalHint();
  $('goalDlg').showModal();
}
$('goalForm').counts.onchange = goalHint;
$('goalForm').onsubmit = ev => {
  const f = ev.target, name = text(f.elements.name.value, 60);
  if (!name) { ev.preventDefault(); f.elements.name.value = ''; f.reportValidity(); return; }
  const before = wonIds(), v = { name, counts: f.counts.value, target: Number(f.target.value), due: f.due.value };
  if (editing) Object.assign(editing, v);
  else data.goals.unshift({ id: newId(), start: today(), manual: 0, ...v });
  const saved = save(); draw();
  const g = celebrate(before);
  if (saved) toast(g ? `Goal reached: ${g.name}!` : 'Goal saved. You can do this!');
};
$('deleteGoal').onclick = () => { $('goalDlg').close(); remove('goals', editing, `Deleted "${editing.name}"`); };
$('addGoal').onclick = () => openGoal();

let job = null;
function openJob(j) {
  job = j;
  const f = $('jobForm');
  $('jobTitle').textContent = `${j.icon} ${j.name}`;
  f.amount.value = '';
  f.date.max = today();
  f.date.value = pickedDay();
  $('jobDlg').showModal();
}
$('jobForm').onsubmit = ev => logChore(job, ev.target.date.value, cents(Number(ev.target.amount.value)));

let wish = null, wishKind = 'buy';
function openWish(kind, w) {
  wish = w || null; wishKind = kind;
  const f = $('wishForm'), buy = kind === 'buy';
  $('wishTitle').textContent = buy ? 'Something to buy' : 'An amount to save';
  $('linkRow').hidden = $('wishHint').hidden = !buy;
  $('wishNameLabel').textContent = buy ? 'What is it?' : "What's it for? (optional)";
  $('wishPriceLabel').textContent = buy ? 'How much does it cost? ($)' : 'How much do you want to save? ($)';
  f.elements.name.required = buy;
  f.elements.name.placeholder = buy ? 'Hoodie' : 'Savings';
  f.elements.name.value = w?.name ?? '';
  f.link.value = w?.link ?? '';
  f.link.setCustomValidity('');
  f.price.value = w?.price ?? '';
  $('deleteWish').hidden = !w;
  $('wishDlg').showModal();
}
$('wishForm').link.oninput = ev => {
  const link = webLink(ev.target.value), name = $('wishForm').elements.name;
  ev.target.setCustomValidity(ev.target.value.trim() && !link ? "That doesn't look like a web link. Copy it from the store's page, or leave this empty." : '');
  if (!link || name.value) return;
  // Many store links spell out the product, like /mens-rain-hoodie-123. Use that as a first guess.
  const words = new URL(link).pathname.split('/').map(p => p.replace(/\.\w+$/, '').split(/[-_]+/).filter(x => /^[a-z]+$/i.test(x)))
    .sort((a, b) => b.length - a.length)[0];
  if (words.length > 1) name.value = text(words.join(' ').replace(/^./, c => c.toUpperCase()), 60);
};
$('wishForm').onsubmit = ev => {
  const f = ev.target, name = text(f.elements.name.value, 60);
  if (!name && wishKind === 'buy') { ev.preventDefault(); f.elements.name.value = ''; f.reportValidity(); return; }
  const before = wonIds(), v = { name: name || 'Savings', link: wishKind === 'buy' ? webLink(f.link.value) : '', price: cents(Number(f.price.value)) };
  if (wish) Object.assign(wish, v);
  else data.wishes.unshift({ id: newId(), kind: wishKind, bought: '', ...v });
  const saved = save(); draw();
  const g = celebrate(before), need = cents(v.price - balance());
  if (saved) toast(g ? `You have enough for ${g.name}!` : need > 0 ? `Saved. ${money(need)} more to go!` : 'Saved.');
};
$('deleteWish').onclick = () => { $('wishDlg').close(); remove('wishes', wish, `Deleted "${wish.name}"`); };
$('addBuy').onclick = () => openWish('buy');
$('addSave').onclick = () => openWish('save');

// The first emoji in some text, or ''. Some emoji are several characters joined, so split by what the eye sees.
function firstEmoji(s) {
  const parts = window.Intl?.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s];
  return parts.find(p => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(p)) ?? '';
}
let chore = null;
function openChore(c) {
  chore = c || null;
  const f = $('choreForm');
  f.reset();
  $('choreTitle').textContent = c ? 'Edit chore' : 'Add your own chore';
  f.pay.value = c?.pay ?? PAY;
  f.own.setCustomValidity('');
  if (c) {
    f.elements.name.value = c.name;
    if (ICONS.includes(c.icon)) f.elements.icon.value = c.icon; else f.own.value = c.icon;
  }
  $('choreDlg').showModal();
}
$('choreForm').own.oninput = ev => ev.target.setCustomValidity(
  ev.target.value.trim() && !firstEmoji(ev.target.value) ? 'Type an emoji here, or leave this empty and pick one above.' : '');
$('icons').onchange = () => { const own = $('choreForm').own; own.value = ''; own.setCustomValidity(''); };
$('icons').append(...ICONS.map((ic, i) => {
  const l = el('label'), r = el('input');
  r.type = 'radio'; r.name = 'icon'; r.value = ic; r.defaultChecked = i === 0;
  r.setAttribute('aria-label', 'Picture ' + ic);
  l.append(r, el('span', '', ic));
  return l;
}));
$('choreForm').onsubmit = ev => {
  const f = ev.target, name = text(f.elements.name.value, 40);
  if (!name) { ev.preventDefault(); f.elements.name.value = ''; f.reportValidity(); return; }
  const v = { name, icon: firstEmoji(f.own.value) || f.elements.icon.value, pay: cents(Number(f.pay.value)) };
  if (chore) Object.assign(chore, v);
  else data.custom.push({ id: 'c-' + newId(), ...v });
  if (save()) toast(chore ? `Saved "${name}" for ${money(v.pay)}.` : `"${name}" is on your list for ${money(v.pay)}. Tap it when it's done.`);
  drawTiles(); drawCustom();
};

function drawCustom() {
  $('customBox').hidden = !data.custom.length;
  $('customList').replaceChildren(...data.custom.map(c => {
    const li = el('li');
    li.append(el('span', '', c.icon), el('span', '', c.name), el('span', 'amt', money(c.pay)),
      button('Edit', '', () => openChore(c), `Edit ${c.name}`), button('Remove', '', () => {
      remove('custom', c, `Took "${c.name}" off the list`); drawCustom();
    }, `Remove ${c.name}`));
    return li;
  }));
}
$('openSettings').onclick = () => { $('setForm').owner.value = data.owner; drawCustom(); $('setDlg').showModal(); };
$('setDlg').onclose = () => { data.owner = text($('setForm').owner.value, 24); save(); draw(); };
$('export').onclick = () => {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = `chores-backup-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
$('import').onclick = () => $('file').click();
$('file').onchange = async ev => {
  const file = ev.target.files[0];
  ev.target.value = '';
  if (!file) return;
  let msg = "That file isn't a chore backup. Look for one named chores-backup.";
  try {
    const raw = JSON.parse(await file.text());
    if (Array.isArray(raw?.log)) {
      // Adds what's missing; never removes or replaces what's already here.
      const inc = clean(raw);
      let added = 0;
      for (const k of ['log', 'custom', 'goals', 'wishes']) {
        const have = new Set(data[k].map(x => x.id));
        for (const x of inc[k]) if (!have.has(x.id)) { have.add(x.id); data[k].push(x); added++; }
      }
      if (!$('setForm').owner.value) $('setForm').owner.value = inc.owner;
      msg = added ? 'Backup loaded.' : 'Everything in that backup is already here.';
    }
  } catch {}
  $('setDlg').close();
  toast(msg);
};
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });

function move(by) {
  const [y, m] = view.split('-').map(Number);
  view = iso(new Date(y, m - 1 + by, 1)).slice(0, 7);
  draw();
}
$('prev').onclick = () => move(-1);
$('next').onclick = () => move(1);
$('backToNow').onclick = () => { view = today().slice(0, 7); draw(); };

// Left open overnight, or changed in another tab: catch up.
function freshDay() {
  const t = today();
  $('when').max = t;
  if (t === lastDay) return;
  if (view === lastDay.slice(0, 7)) view = t.slice(0, 7);
  $('when').value = t;
  lastDay = t;
  draw();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) freshDay(); });
setInterval(freshDay, 60000);
addEventListener('storage', e => { if (e.key === KEY) { data = load(); draw(); } });

$('when').value = $('when').max = today();
navigator.storage?.persist?.();
draw();
