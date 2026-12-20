/* BYREX sample lessons: one per course. A 16:9 stage drawn in SVG, captions lighting up word by word,
   a tap-to-play timeline (no voice yet: each word gets a fixed time), the full text, and a 3-question quiz.
   Loaded only when a lesson is opened. window.BYL.mount(el, id) builds the player. */
(function () {
  const C = { ind: '#D9BE7C', ind2: '#E8D4A0', gd: '#F5C66A', up: '#22C38E', dn: '#E09A8E', ink: '#EDEDF5', mut: '#9A9AB0', card: '#151A17', ln: 'rgba(255,255,255,.10)' };
  // helpers. k = the caption line from which an element shows; x = the line from which it hides again
  const F = (k, s, o = {}) => `<g class="f${o.c ? ' ' + o.c : ''}" data-k="${k}"${o.x != null ? ` data-x="${o.x}"` : ''}${o.st ? ` style="${o.st}"` : ''}>${s}</g>`;
  // text: Kurdish runs right-to-left (so mixed Kurdish/number lines keep their order); Latin-only text uses a plain sans font;
  // small sizes are scaled up so they stay readable when the stage is phone-wide
  const LAT = 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  const T = (x, y, s, o = {}) => { const sz = (o.s || 16) < 22 ? Math.round((o.s || 16) * 1.25) : o.s, rtl = !o.ltr, a = o.a || 'middle', an = rtl && a === 'end' ? 'start' : rtl && a === 'start' ? 'end' : a;
    const fam = o.h ? 'K' : o.ltr ? LAT : 'M'; s = String(s).replace(/×/g, `<tspan font-family="${LAT}">×</tspan>`);
    return `<text x="${x}" y="${y}" text-anchor="${an}" fill="${o.f || C.ink}" font-size="${sz}" font-family="${fam}" font-weight="${o.w || 400}" direction="${rtl ? 'rtl' : 'ltr'}"${o.id ? ` id="${o.id}"` : ''}>${s}</text>` };
  const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 14}" fill="${o.f || C.card}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 1.5}"` : ''}/>`;
  const P = (d, col, w = 3, o = {}) => `<path class="${o.nd ? '' : 'dr'}" pathLength="1" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  const candle = (x, o, c, w = 16, d = 0) => { const up = c < o, col = up ? C.up : C.dn, y = Math.min(o, c), h = Math.max(3, Math.abs(o - c)); return `<g class="gw" style="transition-delay:${d}s"><line x1="${x + w / 2}" x2="${x + w / 2}" y1="${y - 9}" y2="${y + h + 9}" stroke="${col}" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${col}"/></g>` };
  const coin = (x, y, r, sym, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r - 8}" fill="none" stroke="${col}" stroke-width="3"/>${T(x, y + r * .32, sym, { s: r * .9, f: col, w: 800, h: 1, ltr: 1 })}`;
  const grid = `<g stroke="rgba(255,255,255,.05)">${[70, 130, 190, 250, 310].map(y => `<line x1="30" x2="610" y1="${y}" y2="${y}"/>`).join('')}</g>`;
  const pill = (x, y, w, txt, col, o = {}) => `${R(x - w / 2, y - 17, w, 34, { r: 17, f: o.bg || col + '26', s: o.s ? col : '' })}${T(x, y + 6, txt, { s: o.s2 || 14, f: o.tf || col, w: 700, ltr: o.ltr })}`;
  const SRC = s => T(620, 345, s, { s: 10, f: 'rgba(255,255,255,.35)', a: 'end' });

  const L = {};

  /* ---------- 1. intro: what is forex ---------- */
  L.intro = {
    course: 'ناساندنی بازاڕ', n: 1, title: 'فۆرێکس چییە و بۆچی هەیە؟',
    lines: [
      [0, 'دەچیتە تورکیا. پێش ڕۆیشتن چی دەکەیت؟ دۆلارەکەت دەگۆڕیتەوە بە لیرە.'],
      [1, 'ئەم گۆڕینەوەیە، بە شێوەیەکی زۆر گەورەتر، پێی دەڵێن فۆرێکس، واتە بازاڕی گۆڕینەوەی دراوەکان.'],
      [1, 'کێ لەم بازاڕەدایە؟ بانکەکان، کۆمپانیاکان، بانکە ناوەندییەکان، و ترەیدەرانی وەک تۆ.'],
      [1, 'کۆمپانیایەکی ئەڵمانی ئۆتۆمبێل بە ئەمریکا دەفرۆشێت و دۆلار وەردەگرێت، بەڵام دەبێت دۆلارەکە بکاتەوە بە یۆرۆ. ئەمە ڕۆژانە ملیۆنان جار ڕوودەدات.'],
      [2, 'بۆیە فۆرێکس گەورەترین بازاڕی جیهانە: ڕۆژانە نزیکەی 9.6 تریلیۆن دۆلار.'],
      [3, 'دراوەکان بە جووت مامەڵەیان پێ دەکرێت. EUR/USD بە 1.08 واتە یەک یۆرۆ بە 1.08 دۆلارە.'],
      [3, 'کە دەکڕیت، چاوەڕێی بەرزبوونەوەی نرخەکەیت. کە دەفرۆشیت، چاوەڕێی دابەزینیت.'],
      [4, 'بازاڕەکە 24 کاتژمێر و 5 ڕۆژ لە هەفتەدا کراوەیە: لە شەوی یەکشەممەوە تا شەوی هەینی، بە کاتی عێراق.'],
      [5, 'زێڕ، ئیندێکس و کریپتۆش بە هەمان شێوە مامەڵەیان پێ دەکرێت: XAU/USD نرخی یەک ئۆنس زێڕە، NAS100 ئیندێکسی نازداکە، و BTC/USD بیتکۆینە، هەموویان بە دۆلار.'],
      [5, 'لە وانەی داهاتوودا: پیپ و لۆت چین؟'],
    ],
    scenes: [
      // 0: passport and the swap
      F(0, `${R(270, 40, 100, 130, { r: 12, f: '#3A1F55', s: '#8A5AD8' })}<circle cx="320" cy="92" r="22" fill="none" stroke="${C.gd}" stroke-width="2.5"/><path d="M298 92h44M320 70c-10 12-10 32 0 44M320 70c10 12 10 32 0 44" stroke="${C.gd}" stroke-width="2" fill="none"/>${T(320, 150, 'پاسپۆرت', { s: 13, f: C.gd, w: 700 })}`, { c: 'pop' }) +
      F(0, coin(170, 250, 58, '$', C.up), { c: 'pop', st: 'transition-delay:.5s' }) +
      F(0, coin(470, 250, 58, '₺', C.dn), { c: 'pop', st: 'transition-delay:1.6s' }) +
      F(0, `${P('M240 238 C290 205 350 205 400 238', C.gd, 3)}<path d="M392 226l10 13-16 3" fill="none" stroke="${C.gd}" stroke-width="3" stroke-linecap="round"/>${T(320, 300, 'گۆڕینەوە', { s: 15, f: C.mut })}`, { st: 'transition-delay:1s' }),
      // 1: forex, who trades it, the German car maker
      F(1, `${T(320, 92, 'FOREX', { s: 64, h: 1, w: 800, f: '#fff', ltr: 1 })}${T(320, 128, 'بازاڕی گۆڕینەوەی دراوەکان', { s: 18, f: C.gd, w: 700 })}`, { c: 'pop', x: 3 }) +
      F(2, [['بانک', 'M-18 10h36M-14 10V-4M-5 10V-4M5 10V-4M14 10V-4M-20-4h40L0-18z'], ['کۆمپانیا', 'M-18 12V-6l12 7V-6l12 7V-14h10v26z'], ['بانکی ناوەندی', 'M-18 10h36M-12 10V-2M0 10V-2M12 10V-2M-20-2h40L0-16zM0-24l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z'], ['ترەیدەر', 'M0-14a7 7 0 1 1 0 .1M-13 14c0-10 6-15 13-15s13 5 13 15']].map(([t, d], i) =>
        `<g class="f" data-k="2" style="transition-delay:${i * .35}s"><g transform="translate(${116 + i * 136},215)">${R(-50, -46, 100, 96, { r: 18 })}<g transform="translate(0,-6) scale(1.25)" fill="none" stroke="${[C.ind2, C.gd, C.up, '#4FB3E8'][i]}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></g>${T(0, 36, t, { s: 13, w: 700 })}</g></g>`).join(''), { x: 3 }) +
      F(3, `${R(40, 120, 170, 120, { r: 18, s: C.ind2 })}${T(125, 160, 'ئەڵمانیا', { s: 17, w: 700 })}${T(125, 210, '€', { s: 44, f: C.ind2, w: 800, ltr: 1 })}
        ${R(430, 120, 170, 120, { r: 18, s: C.up })}${T(515, 160, 'ئەمریکا', { s: 17, w: 700 })}${T(515, 210, '$', { s: 44, f: C.up, w: 800, ltr: 1 })}
        <g class="mv" style="--dx:200px;transition-delay:.6s"><g transform="translate(220,262)"><rect x="0" y="0" width="70" height="22" rx="8" fill="${C.gd}"/><path d="M12 0l10-14h26l12 14z" fill="${C.gd}"/><circle cx="16" cy="24" r="7" fill="#111"/><circle cx="54" cy="24" r="7" fill="#111"/></g></g>
        <g class="f" data-k="3" style="transition-delay:3.2s">${P('M430 300 C360 340 280 340 210 300', C.ind2, 3)}${T(320, 350, '$ ← €', { s: 15, f: C.ind2, w: 700, ltr: 1 })}</g>`),
      // 2: the size of the market
      F(4, `${T(320, 70, 'ئاڵوگۆڕی ڕۆژانە', { s: 20, f: C.mut, w: 700 })}${T(320, 175, '$0.0', { s: 92, h: 1, w: 800, f: C.gd, ltr: 1, id: 'cnt' })}${T(320, 225, 'تریلیۆن دۆلار لە ڕۆژێکدا', { s: 22, w: 700 })}
        <g transform="translate(150,270)">${[1, 1.6, 2.3, 3, 3.9, 5.1, 7.5, 9.6].map((v, i) => `<rect class="gw" style="transition-delay:${.3 + i * .12}s" x="${i * 44}" y="${-v * 6}" width="28" height="${v * 6}" rx="4" fill="${i === 7 ? C.gd : C.ind}" opacity="${i === 7 ? 1 : .55}"/>`).join('')}</g>${SRC('سەرچاوە: BIS، ئەپریلی 2025')}`),
      // 3: currency pairs, buy and sell
      F(5, `${R(170, 40, 300, 130, { r: 22, s: C.ind })}${T(320, 92, 'EUR/USD', { s: 30, h: 1, w: 800, ltr: 1 })}${T(320, 145, '1.08', { s: 46, f: C.gd, w: 800, ltr: 1 })}${T(320, 200, '1 € = 1.08 $', { s: 20, f: C.mut, w: 700, ltr: 1 })}`, { c: 'pop' }) +
      F(6, `<g transform="translate(160,280)">${R(-110, -42, 220, 84, { r: 20, f: 'rgba(34,195,142,.12)', s: C.up })}<path d="M-80 18V-18M-92-6l12-12 12 12" stroke="${C.up}" stroke-width="4" fill="none" stroke-linecap="round"/>${T(15, -4, 'کڕین', { s: 20, f: C.up, w: 800 })}${T(15, 22, 'چاوەڕێی بەرزبوونەوە', { s: 13, f: C.mut })}</g>`, { c: 'pop' }) +
      F(6, `<g transform="translate(480,280)">${R(-110, -42, 220, 84, { r: 20, f: 'rgba(240,98,110,.12)', s: C.dn })}<path d="M-80-18V18M-92 6l12 12 12-12" stroke="${C.dn}" stroke-width="4" fill="none" stroke-linecap="round"/>${T(15, -4, 'فرۆشتن', { s: 20, f: C.dn, w: 800 })}${T(15, 22, 'چاوەڕێی دابەزین', { s: 13, f: C.mut })}</g>`, { c: 'pop', st: 'transition-delay:.4s' }),
      // 4: 24 hours, 5 days
      F(7, `<g transform="translate(170,190)"><circle r="100" fill="#141a3a" stroke="${C.ind}" stroke-width="2"/><g class="spin">${[-60, -30, 0, 30, 60].map(a => `<ellipse rx="${Math.abs(Math.cos(a * Math.PI / 180)) * 100}" ry="100" fill="none" stroke="rgba(230,255,122,.35)"/>`).join('')}</g><line x1="-100" x2="100" stroke="rgba(230,255,122,.35)"/><line x1="-86" x2="86" y1="-50" y2="-50" stroke="rgba(230,255,122,.25)"/><line x1="-86" x2="86" y1="50" y2="50" stroke="rgba(230,255,122,.25)"/></g>
        ${T(470, 110, '24/5', { s: 72, h: 1, w: 800, f: C.gd, ltr: 1 })}
        ${['ئاسیا', 'ئەوروپا', 'ئەمریکا'].map((t, i) => `<g class="ses" style="animation-delay:${i * 1.2}s">${pill(380 + i * 92, 175, 86, t, C.ind2)}</g>`).join('')}
        ${T(470, 250, 'شەوی یەکشەممە', { s: 16, w: 700 })}${T(470, 278, 'تا', { s: 14, f: C.mut })}${T(470, 306, 'شەوی هەینی', { s: 16, w: 700 })}`),
      // 5: other markets, next lesson
      [['XAU/USD', 'زێڕ', C.gd], ['NAS100', 'نازداک', '#4FB3E8'], ['BTC/USD', 'بیتکۆین', '#F0A35E']].map(([a, b, col], k) =>
        F(8, `${R(40 + (2 - k) * 190, 60, 170, 120, { r: 22, s: col })}${T(125 + (2 - k) * 190, 112, a, { s: 24, h: 1, w: 800, f: col, ltr: 1 })}${T(125 + (2 - k) * 190, 152, b, { s: 17, w: 700 })}`, { c: 'pop', st: `transition-delay:${k * .5}s` })).join('') +
      F(9, `${R(170, 225, 300, 80, { r: 20, f: 'rgba(217,190,124,.18)', s: C.ind })}${T(320, 256, 'وانەی داهاتوو', { s: 13, f: C.ind2, w: 700 })}${T(320, 288, 'پیپ و لۆت چین؟', { s: 21, w: 800 })}`, { c: 'pop' }),
    ],
    fx(now, i, el, TL) { const c = el.querySelector('#cnt'); if (c) { const p = i >= 4 ? Math.min(1, (now - TL[4].a) / 2.4) : 0; c.textContent = '$' + (9.6 * (1 - Math.pow(1 - p, 3))).toFixed(1) } },
    quiz: [
      ['EUR/USD بە 1.08 واتە چی؟', ['یەک دۆلار بە 1.08 یۆرۆیە', 'یەک یۆرۆ بە 1.08 دۆلارە', 'یۆرۆ و دۆلار یەکسانن'], 1],
      ['بازاڕی فۆرێکس چەند ڕۆژ لە هەفتەدا کراوەیە؟', ['7 ڕۆژ', '3 ڕۆژ', '5 ڕۆژ'], 2],
      ['NAS100 چییە؟', ['جووتە دراوێکە', 'ئیندێکسی نازداکە', 'جۆرێکی زێڕە'], 1],
    ],
  };

  /* ---------- 2. risk: the 1% rule ---------- */
  const curve = r => Array.from({ length: 11 }, (_, n) => `${n ? 'L' : 'M'}${110 + n * 44} ${70 + (1 - Math.pow(1 - r, n)) * 240}`).join(' ');
  L.risk = {
    course: 'ڕیسک مانجمێنت', n: 2, title: 'یاسای 1%',
    lines: [
      [0, 'ترەیدەرە سەرکەوتووەکان ناپرسن چەند قازانج دەکەم. دەپرسن: ئەگەر هەڵە بووم، چەند دەدۆڕێنم؟'],
      [0, 'یاسای 1%: لە هیچ مامەڵەیەکدا زیاتر لە 1%ی سەرمایەکەت مەخەرە مەترسییەوە.'],
      [1, 'ئەکاونتەکەت 1,000 دۆلارە؟ 1%ی دەکاتە 10 دۆلار. ئەمە زۆرترین زەرەرە کە دەتوانیت لەو مامەڵەیەدا بیکەیت.'],
      [2, 'ئەگەر 10 جار لە سەر یەک زەرەرت کرد، کە ڕوودەدات، بە 1% هێشتا نزیکەی 90%ی پارەکەت ماوە. بە 10%، تەنها نزیکەی 35%ی دەمێنێت.'],
      [3, 'ئێستا با قەبارەی مامەڵە حیساب بکەین. لە EUR/USD دا یەک لۆت 100,000 یۆرۆیە. لە زێڕدا یەک لۆت 100 ئۆنسە.'],
      [3, 'لە هەردووکیاندا، بۆ یەک لۆت هەر پیپێک 10 دۆلارە. لە EUR/USD دا پیپێک 0.0001 ی نرخەکەیە، و لە زێڕدا 0.1 دۆلار.'],
      [4, 'نموونەی EUR/USD: ستۆپی 20 پیپ و مەترسی 10 دۆلار. 10 دابەش لەسەر 20 جارانی 10 دەکاتە 0.05 لۆت.'],
      [4, 'نموونەی زێڕ: ستۆپی 100 پیپ و هەمان 10 دۆلار. 10 دابەش لەسەر 100 جارانی 10 دەکاتە 0.01 لۆت.'],
      [5, 'یاساکە: لۆت یەکسانە بە بڕی مەترسی دابەش لەسەر ستۆپ بە پیپ جارانی 10.'],
      [5, 'بۆ ئیندێکس و کریپتۆ، نرخی پیپ لە بڕۆکەرێکەوە بۆ یەکێکی تر جیاوازە. پێش مامەڵە لە پلاتفۆرمەکەتدا بیپشکنە.'],
      [5, 'بۆیە لە BYREX هەمیشە دەڵێین تەنها 1% بخەرە مەترسییەوە.'],
    ],
    scenes: [
      F(0, `${T(320, 70, 'چەند دەدۆڕێنم؟', { s: 30, h: 1, w: 800 })}`, { c: 'pop' }) +
      F(1, `<g transform="translate(320,215)"><path d="M0-100l80 30v50c0 55-36 90-80 108C-44 70-80 35-80-20v-50z" fill="rgba(34,195,142,.14)" stroke="${C.up}" stroke-width="3"/>${T(0, 18, '1%', { s: 62, h: 1, w: 800, f: C.up, ltr: 1 })}</g>`, { c: 'pop' }),
      F(2, `${R(70, 110, 200, 140, { r: 22, s: C.ind })}${T(170, 160, 'ئەکاونت', { s: 16, f: C.mut, w: 700 })}${T(170, 215, '$1,000', { s: 40, h: 1, w: 800, ltr: 1 })}`, { c: 'pop' }) +
      F(2, `${P('M290 180 H350', C.gd, 3)}<path d="M340 170l12 10-12 10" fill="none" stroke="${C.gd}" stroke-width="3" stroke-linecap="round"/>${T(320, 160, '1%', { s: 18, f: C.gd, w: 800, ltr: 1 })}`, { st: 'transition-delay:.6s' }) +
      F(2, `${R(370, 110, 200, 140, { r: 22, f: 'rgba(240,98,110,.12)', s: C.dn })}${T(470, 160, 'زۆرترین زەرەر', { s: 16, f: C.dn, w: 700 })}${T(470, 215, '$10', { s: 44, h: 1, w: 800, f: C.dn, ltr: 1 })}`, { c: 'pop', st: 'transition-delay:1.2s' }),
      F(3, `<line x1="110" x2="110" y1="60" y2="315" stroke="rgba(255,255,255,.2)"/><line x1="110" x2="560" y1="315" y2="315" stroke="rgba(255,255,255,.2)"/>${T(100, 75, '100%', { s: 12, f: C.mut, a: 'end', ltr: 1 })}${T(335, 340, '10 زەرەر لە سەر یەک', { s: 13, f: C.mut })}
        ${P(curve(.01), C.up, 4)}${P(curve(.10), C.dn, 4).replace('class="dr"', 'class="dr" style="transition-delay:.8s"')}
        <g class="f" data-k="3" style="transition-delay:2s">${pill(500, 70, 110, '1% ← 90%', C.up, { ltr: 1 })}${pill(510, 268, 110, '10% ← 35%', C.dn, { ltr: 1 })}</g>`),
      F(4, `${R(340, 50, 260, 170, { r: 22, s: C.ind2 })}${T(470, 100, 'EUR/USD', { s: 26, h: 1, w: 800, f: C.ind2, ltr: 1 })}${T(470, 145, '1 لۆت = 100,000 یۆرۆ', { s: 16, w: 700 })}${T(470, 185, '1 پیپ = 0.0001', { s: 15, f: C.mut })}`, { c: 'pop' }) +
      F(4, `${R(40, 50, 260, 170, { r: 22, s: C.gd })}${T(170, 100, 'XAU/USD', { s: 26, h: 1, w: 800, f: C.gd, ltr: 1 })}${T(170, 145, '1 لۆت = 100 ئۆنس', { s: 16, w: 700 })}${T(170, 185, '1 پیپ = 0.1 دۆلار', { s: 15, f: C.mut })}`, { c: 'pop', st: 'transition-delay:.5s' }) +
      F(5, `${pill(320, 280, 330, 'هەر پیپێک بۆ 1 لۆت = 10 دۆلار', C.up, { s2: 17 })}`, { c: 'pop' }),
      F(6, `${R(340, 40, 260, 280, { r: 22, s: C.ind2 })}${T(470, 85, 'EUR/USD', { s: 24, h: 1, w: 800, f: C.ind2, ltr: 1 })}${T(470, 130, 'ستۆپ: 20 پیپ', { s: 16, w: 700 })}${T(470, 165, 'مەترسی: 10 دۆلار', { s: 16, w: 700 })}${T(470, 215, '10 ÷ (20 × 10)', { s: 20, w: 800, f: C.mut, ltr: 1 })}${T(470, 280, '0.05 لۆت', { s: 34, w: 800, f: C.ind2 })}`, { c: 'pop' }) +
      F(7, `${R(40, 40, 260, 280, { r: 22, s: C.gd })}${T(170, 85, 'XAU/USD', { s: 24, h: 1, w: 800, f: C.gd, ltr: 1 })}${T(170, 130, 'ستۆپ: 100 پیپ', { s: 16, w: 700 })}${T(170, 165, 'مەترسی: 10 دۆلار', { s: 16, w: 700 })}${T(170, 215, '10 ÷ (100 × 10)', { s: 20, w: 800, f: C.mut, ltr: 1 })}${T(170, 280, '0.01 لۆت', { s: 34, w: 800, f: C.gd })}`, { c: 'pop' }),
      F(8, `${R(50, 40, 540, 110, { r: 24, f: 'rgba(217,190,124,.14)', s: C.ind })}${T(320, 108, 'لۆت = مەترسی ÷ (ستۆپ بە پیپ × 10)', { s: 25, w: 800 })}`, { c: 'pop' }) +
      F(9, `${R(90, 175, 460, 64, { r: 18, f: 'rgba(245,198,106,.1)', s: C.gd })}${T(320, 214, 'ئیندێکس و کریپتۆ: نرخی پیپ لە پلاتفۆرمەکەت بپشکنە', { s: 16, w: 700, f: C.gd })}`, { c: 'pop' }) +
      F(10, `<g transform="translate(320,295)">${R(-130, -30, 260, 60, { r: 30, f: 'rgba(34,195,142,.14)', s: C.up })}${T(0, 10, 'تەنها 1%', { s: 24, w: 800, f: C.up })}</g>`, { c: 'pop' }),
    ],
    quiz: [
      ['ئەکاونتەکەت 2,000 دۆلارە. 1%ی چەندە؟', ['200 دۆلار', '20 دۆلار', '2 دۆلار'], 1],
      ['لە EUR/USD بە 0.10 لۆت، نرخ 20 پیپ جووڵا. قازانج یان زەرەرەکەت چەندە؟', ['20 دۆلار', '2 دۆلار', '200 دۆلار'], 0],
      ['ئەکاونتی 3,000 دۆلار و ستۆپی 150 پیپ لە زێڕ. لۆت چەندە؟', ['0.20', '0.01', '0.02'], 2],
    ],
  };

  /* ---------- 3. psychology: revenge trading ---------- */
  L.psy = {
    course: 'سایکۆلۆژی', n: 3, title: 'تۆڵەسەندنەوە لە بازاڕ',
    lines: [
      [0, 'زەرەرێکت کرد. دڵت گەرم دەبێت و دەڵێیت: ئێستا دەیگەڕێنمەوە.'],
      [0, 'ئەمە ناوی هەیە: ترەیدی تۆڵەسەندنەوە.'],
      [1, 'بۆچی؟ توێژینەوەکانی کانەمان و تڤێرسکی دەریانخست کە ئازاری زەرەر نزیکەی دوو هێندەی خۆشی قازانجێکی هاوشێوەیە.'],
      [2, 'بۆیە دوای زەرەر مێشکت پەلە دەکات: لۆتی گەورەتر، بێ ستۆپ، بێ پلان.'],
      [2, 'ئەنجامەکەی؟ زەرەرێکی بچووک دەبێتە زەرەرێکی گەورە.'],
      [3, '3 یاسا بۆ پاراستنی خۆت:'],
      [3, 'یەک: دوای 2 زەرەر لە یەک ڕۆژدا، ئەو ڕۆژە ترەید مەکە.'],
      [3, 'دوو: دوای هەر زەرەرێک، 15 خولەک لە چارت دوور بکەوەرەوە.'],
      [3, 'سێ: هەرگیز دوای زەرەر قەبارەی لۆت گەورە مەکە.'],
      [4, 'ترەیدەری باش ئەوە نییە کە زەرەر ناکات. ئەوەیە کە زەرەرە بچووکەکانی بە بچووکی دەهێڵێتەوە.'],
    ],
    scenes: [
      F(0, `<g transform="translate(320,120)">${R(-170, -50, 340, 100, { r: 24, f: 'rgba(240,98,110,.14)', s: C.dn })}<circle cx="125" cy="0" r="24" fill="${C.dn}"/><path d="M115-10l20 20M135-10l-20 20" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>${T(10, -6, 'مامەڵەکە داخرا', { s: 15, f: C.mut })}${T(10, 26, '−$50', { s: 30, w: 800, f: C.dn, ltr: 1 })}</g>`, { c: 'shake' }) +
      F(1, `${T(320, 255, 'Revenge Trading', { s: 44, h: 1, w: 800, f: C.dn, ltr: 1 })}${T(320, 298, 'ترەیدی تۆڵەسەندنەوە', { s: 20, w: 700 })}`, { c: 'pop' }),
      F(2, `<g transform="translate(320,200)"><path d="M-14 110h28L0 0z" fill="#223028"/><g class="tilt"><line x1="-200" x2="200" y1="0" y2="0" stroke="${C.mut}" stroke-width="5" stroke-linecap="round"/>
        <g transform="translate(-170,0)"><line x1="0" y1="0" x2="0" y2="40" stroke="${C.mut}" stroke-width="2"/>${R(-62, 40, 124, 58, { r: 12, f: 'rgba(240,98,110,.25)', s: C.dn })}${T(0, 66, 'ئازاری زەرەر', { s: 14, f: C.dn, w: 700 })}${T(0, 90, '×2', { s: 18, f: C.dn, w: 800, ltr: 1 })}</g>
        <g transform="translate(170,0)"><line x1="0" y1="0" x2="0" y2="40" stroke="${C.mut}" stroke-width="2"/>${R(-62, 40, 124, 58, { r: 12, f: 'rgba(34,195,142,.2)', s: C.up })}${T(0, 66, 'خۆشی قازانج', { s: 14, f: C.up, w: 700 })}${T(0, 90, '×1', { s: 18, f: C.up, w: 800, ltr: 1 })}</g></g></g>
        ${SRC('Kahneman و Tversky، تیۆری Prospect')}`),
      F(3, `${grid}${P('M60 90 L150 110 L190 100 L250 160 L290 150 L360 225 L400 215 L480 300 L590 320', C.dn, 4)}
        ${[[200, 82, '0.01'], [300, 130, '0.05'], [410, 196, '0.20'], [520, 270, 'بێ ستۆپ']].map(([x, y, t], i) => `<g class="f" data-k="3" style="transition-delay:${.6 + i * .5}s">${pill(x, y, 86, t, C.gd, { ltr: 1 })}</g>`).join('')}`) +
      F(4, `<g transform="translate(150,280)">${R(-110, -34, 220, 68, { r: 20, f: 'rgba(240,98,110,.16)', s: C.dn })}${T(0, 10, '−$50 ← −$400', { s: 26, w: 800, f: C.dn, ltr: 1 })}</g>`, { c: 'pop' }),
      F(5, `${T(320, 62, '3 یاسا', { s: 30, h: 1, w: 800, f: C.gd })}`, { c: 'pop' }) +
      [['دوای 2 زەرەر لە ڕۆژێکدا، ئیتر ئەو ڕۆژە ترەید مەکە', C.ind2], ['دوای هەر زەرەرێک، 15 خولەک دوور بکەوەرەوە', C.up], ['دوای زەرەر لۆت گەورە مەکە', C.dn]].map(([t, col], i) =>
        F(6 + i, `${R(70, 90 + i * 82, 500, 66, { r: 18, s: col })}<circle cx="532" cy="${123 + i * 82}" r="20" fill="${col}"/>${T(532, 130 + i * 82, String(i + 1), { s: 20, w: 800, f: '#0B0B12', ltr: 1 })}${T(495, 130 + i * 82, t, { s: 17, w: 700, a: 'end' })}`, { c: 'slide' })).join(''),
      F(9, `<line x1="80" x2="560" y1="200" y2="200" stroke="rgba(255,255,255,.2)"/>${[[-30, 1], [90, 0], [-25, 1], [-30, 1], [120, 0], [-28, 1], [100, 0], [-30, 1], [140, 0]].map(([v, l], i) => `<rect class="gw" style="transition-delay:${i * .12}s;transform-origin:${v < 0 ? 'top' : 'bottom'}" x="${100 + i * 50}" y="${v < 0 ? 200 : 200 - v}" width="30" height="${Math.abs(v)}" rx="5" fill="${v < 0 ? C.dn : C.up}"/>`).join('')}
        ${T(320, 300, 'زەرەری بچووک، قازانجی گەورە', { s: 22, w: 800, f: C.gd })}`),
    ],
    quiz: [
      ['ترەیدی تۆڵەسەندنەوە چییە؟', ['مامەڵەکردن بە پلانێکی ڕوون', 'پەلەکردن بۆ گەڕاندنەوەی زەرەر بە مامەڵەی نوێ', 'داخستنی مامەڵە لە ئامانج'], 1],
      ['دوای 2 زەرەر لە یەک ڕۆژدا چی دەکەیت؟', ['ئەو ڕۆژە ترەید ناکەم', 'لۆت دوو هێندە دەکەم', 'بێ ستۆپ ترەید دەکەم'], 0],
      ['ئازاری زەرەر بە بەراورد لەگەڵ خۆشی قازانجێکی هاوشێوە چەندە؟', ['هاوتایە', 'نیوەیە', 'نزیکەی دوو هێندەیە'], 2],
    ],
  };

  /* ---------- 4. fundamentals: CPI and the markets ---------- */
  const box = (x, y, t1, t2, col, ar) => `<g transform="translate(${x},${y})">${R(-62, -44, 124, 88, { r: 16, s: col })}${T(0, -12, t1, { s: 15, w: 800, f: col })}${T(0, 30, t2, { s: 20, w: 800, ltr: 1, f: col })}</g>${ar ? `<path d="M${x - 70} ${y}h-18M${x - 82} ${y - 7}l-7 7 7 7" stroke="${C.mut}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : ''}`;
  const clock = (x, y, h, m, lab, t2, col) => `<g transform="translate(${x},${y})"><circle r="62" fill="${C.card}" stroke="${col}" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-52" x2="0" y2="-46" stroke="${C.mut}" stroke-width="2" transform="rotate(${i * 30})"/>`).join('')}<line y2="-30" stroke="#fff" stroke-width="4" stroke-linecap="round" transform="rotate(${(h % 12) * 30 + m / 2})"/><line y2="-44" stroke="${col}" stroke-width="3" stroke-linecap="round" transform="rotate(${m * 6})"/><circle r="4" fill="#fff"/>${T(0, 92, lab, { s: 16, w: 800 })}${T(0, 118, t2, { s: 15, f: col, w: 700 })}</g>`;
  L.fund = {
    course: 'فەندەمێنتاڵ', n: 3, title: 'هەڵاوسان (CPI)',
    lines: [
      [0, 'هەموو مانگێک ڕۆژێک هەیە کە دۆلار، زێڕ، ئیندێکس و کریپتۆ لە چەند خولەکێکدا بە توندی دەجووڵێن.'],
      [0, 'ئەو ڕۆژە CPI دەردەچێت: پێوەری هەڵاوسان لە ئەمریکا.'],
      [1, 'CPI گۆڕانی نرخی سەبەتەیەک کاڵا و خزمەتگوزاری دەپێوێت: خۆراک، کرێی خانوو، سووتەمەنی و زۆری تر.'],
      [2, 'هەر مانگێک دامەزراوەی BLSی ئەمریکا بڵاوی دەکاتەوە، کاتژمێر 8:30ی بەیانی بە کاتی نیویۆرک. واتە 4:30ی ئێوارە بە کاتی عێراق لە زستاندا، و 3:30 لە هاویندا.'],
      [3, 'CPI لە پێشبینی بەرزتر: هەڵاوسان بەرزە، فیدراڵ ڕیزێرڤ سوود بەرز دەهێڵێتەوە، و دۆلار زۆرجار بەهێز دەبێت.'],
      [3, 'کاتێک دۆلار بەهێز دەبێت، زێڕ، EUR/USD، ئیندێکسەکانی وەک نازداک، و کریپتۆ زۆرجار دادەبەزن.'],
      [3, 'CPI لە پێشبینی نزمتر: پێچەوانەکەی ڕوودەدات.'],
      [3, 'تێبینی: زۆرجار، نەک هەمیشە. جاری وا هەیە بازاڕ پێشتر جووڵەکەی کردووە.'],
      [4, 'ئامانجی فیدراڵ ڕیزێرڤ هەڵاوسانی 2%ە. هەتا CPI لە 2% دوورتر بێت، فیدراڵ وریاتر دەبێت.'],
      [4, 'لە BYREX پێش هەر CPI یەک پێشبینیی خۆمان دادەنێین، و دوای دەرچوونی، ئەنجامەکەی بۆ هەمووان ئاشکرایە.'],
    ],
    scenes: [
      F(0, `${grid}${[[60, 200, 196], [86, 196, 202], [112, 202, 194], [138, 194, 199], [164, 199, 193], [190, 193, 197], [216, 197, 192], [242, 192, 196], [268, 196, 190]].map(([x, o, c], i) => candle(x, o, c, 16, i * .08)).join('')}
        <g class="f" data-k="0" style="transition-delay:1.2s">${candle(300, 190, 95, 20)}${candle(330, 98, 130, 20, .2)}${candle(360, 128, 110, 20, .4)}</g>`) +
      F(1, `<g transform="translate(500,110)">${R(-80, -46, 160, 92, { r: 22, f: 'rgba(245,198,106,.14)', s: C.gd })}${T(0, 4, 'CPI', { s: 40, h: 1, w: 800, f: C.gd, ltr: 1 })}${T(0, 32, 'هەڵاوسان', { s: 15, w: 700 })}</g>`, { c: 'pop' }),
      F(2, `<g transform="translate(320,215)"><path d="M-150-30h300l-30 120h-240z" fill="#223028" stroke="${C.ind2}" stroke-width="2.5"/><path d="M-100-30c0-60 200-60 200 0" fill="none" stroke="${C.ind2}" stroke-width="4"/>
        ${[['خۆراک', '#F0A35E', -95], ['کرێی خانوو', C.ind2, 0], ['سووتەمەنی', C.dn, 95]].map(([t, col, x], i) => `<g class="f" data-k="2" style="transition-delay:${.4 + i * .5}s"><circle cx="${x}" cy="25" r="30" fill="${col}" opacity=".22"/><circle cx="${x}" cy="25" r="16" fill="${col}"/>${T(x, 76, t, { s: 14, w: 700 })}</g>`).join('')}</g>
        ${T(320, 70, 'CPI = گۆڕانی نرخی سەبەتەکە', { s: 20, w: 800, f: C.gd })}`),
      F(3, `${clock(175, 150, 8, 30, 'نیویۆرک', 'بەیانی 8:30', C.ind2)}${P('M260 150 H380', C.gd, 3)}<path d="M370 140l12 10-12 10" fill="none" stroke="${C.gd}" stroke-width="3"/>
        <g class="f" data-k="3" style="transition-delay:1s">${clock(465, 150, 4, 30, 'عێراق', 'زستان 4:30، هاوین 3:30', C.gd)}</g>${SRC('BLS: بەشی ئاماری کاری ئەمریکا')}`),
      F(4, `${box(500, 85, 'CPI', '▲', C.dn)}${box(330, 85, 'سوود', '▲', C.dn, 1)}${box(160, 85, 'دۆلار', '▲', C.dn, 1)}`, { c: 'slide' }) +
      F(5, [['زێڕ', C.gd], ['EUR/USD', C.ind2], ['نازداک', '#4FB3E8'], ['کریپتۆ', '#F0A35E']].map(([t, col], k) => `<g class="f" data-k="5" style="transition-delay:${k * .3}s">${R(52 + k * 138, 166, 122, 74, { r: 16, s: col })}${T(113 + k * 138, 194, t, { s: 15, w: 800, f: col, ltr: t === 'EUR/USD' })}${T(113 + k * 138, 230, '▼', { s: 16, f: C.dn, ltr: 1 })}</g>`).join('')) +
      F(6, `${pill(320, 272, 300, 'CPI نزمتر: پێچەوانەکەی', C.up, { s2: 17 })}`, { c: 'pop' }) +
      F(7, `${pill(320, 324, 260, 'زۆرجار، نەک هەمیشە', C.gd, { s: 1, s2: 18 })}`, { c: 'pop' }),
      F(8, `<g transform="translate(180,200)"><path d="M-110 0a110 110 0 0 1 220 0" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="22"/><path class="dr" pathLength="1" d="M-110 0a110 110 0 0 1 220 0" fill="none" stroke="${C.up}" stroke-width="22"/>${T(0, -14, '2%', { s: 52, h: 1, w: 800, f: C.up, ltr: 1 })}${T(0, 30, 'ئامانجی فیدراڵ', { s: 16, w: 700 })}</g>`, { c: 'pop' }) +
      F(9, `${R(350, 110, 250, 150, { r: 24, f: 'rgba(217,190,124,.16)', s: C.ind })}${T(475, 160, 'BYREX', { s: 26, h: 1, w: 800, ltr: 1 })}${T(475, 196, 'پێشبینی پێش CPI', { s: 18, w: 700 })}${T(475, 232, 'ئەنجامەکەی ئاشکرایە', { s: 16, w: 800, f: C.up })}`, { c: 'pop' }),
    ],
    quiz: [
      ['CPI چی دەپێوێت؟', ['ژمارەی هەلی کار', 'گۆڕانی نرخی کاڵا و خزمەتگوزارییەکان', 'نرخی نەوت'], 1],
      ['CPI لە پێشبینی بەرزتر بێت، دۆلار زۆرجار چی دەکات؟', ['بەهێز دەبێت', 'لاواز دەبێت', 'ناجووڵێت'], 0],
      ['ئامانجی هەڵاوسانی فیدراڵ ڕیزێرڤ چەندە؟', ['5%', '0%', '2%'], 2],
    ],
  };

  /* ---------- 5. ICT: liquidity ---------- */
  const tag = (x, y, d = 0) => `<g class="f" data-k="2" style="transition-delay:${d}s">${R(x - 22, y - 11, 44, 22, { r: 11, f: 'rgba(240,98,110,.85)' })}${T(x, y + 5, 'ستۆپ', { s: 11, w: 700, f: '#fff' })}</g>`;
  L.ict = {
    course: 'تەکنیکاڵ (ICT)', n: 2, title: 'Liquidity: پارەکان لە کوێن؟',
    lines: [
      [0, 'تا ئێستا ستۆپەکەت گیراوە و پاشان نرخ ڕێک بەو ئاڕاستەیەدا ڕۆیشتووە کە تۆ دەتویست؟'],
      [0, 'ئەمە بەدبەختی نییە. پێی دەڵێن لیکویدیتی.'],
      [1, 'بازاڕ بۆ جووڵەی گەورە پێویستی بە ئۆردەری زۆرە. ئەو ئۆردەرانە زۆربەیان لە کوێن؟ لە ستۆپەکاندا.'],
      [1, 'لە سەرووی بەرزییەکانەوە ستۆپی ئەوانە هەیە کە فرۆشتوویانە. پێی دەڵێن Buy-side Liquidity.'],
      [1, 'لە خوارووی نزمییەکانەوە ستۆپی ئەوانە هەیە کە کڕیویانە. پێی دەڵێن Sell-side Liquidity.'],
      [1, 'دوو بەرزی یەکسان ئاشکراترین شوێنی ستۆپەکانن، و نرخ زۆرجار دەچێتە سەریان.'],
      [2, 'نرخ بە خێرایی دەچێتە سەرووی بەرزییەکە، ستۆپەکان دەگرێت و پاشان دەگەڕێتەوە. ئەمە Liquidity Sweep ە.'],
      [3, 'وانەکە: ستۆپەکەت ڕاستەوخۆ لە ژێر نزمییەکی ئاشکرادا دامەنێ. پێش ئینتری بپرسە: لیکویدیتی لە کوێیە، و گیراوە یان نا؟'],
    ],
    scenes: [
      F(0, `${grid}<line x1="40" x2="600" y1="230" y2="230" stroke="${C.dn}" stroke-dasharray="6 5" stroke-width="2"/>${T(596, 250, 'ستۆپەکەت', { s: 13, f: C.dn, a: 'end', w: 700 })}
        ${P('M50 150 L120 205 L180 170 L250 220 L300 190 L340 262 L380 200 L450 140 L520 95 L590 60', C.ind2, 4)}
        <g class="f" data-k="0" style="transition-delay:1.4s"><circle cx="340" cy="262" r="16" fill="${C.dn}"/><path d="M332 254l16 16M348 254l-16 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`) +
      F(1, `${R(60, 40, 230, 70, { r: 20, f: 'rgba(245,198,106,.14)', s: C.gd })}${T(175, 85, 'Liquidity', { s: 32, h: 1, w: 800, f: C.gd, ltr: 1 })}`, { c: 'pop' }),
      F(2, `${grid}${P('M40 250 L110 140 L170 200 L240 141 L300 215 L360 268 L420 190 L480 262 L560 170', C.ind2, 4, { nd: 1 })}
        ${tag(110, 110, .2)}${tag(150, 105, .4)}${tag(240, 110, .6)}${tag(360, 300, .8)}${tag(480, 296, 1)}${tag(420, 300, 1.2)}`) +
      F(3, `<rect x="40" y="40" width="560" height="56" rx="12" fill="rgba(34,195,142,.12)" stroke="${C.up}" stroke-dasharray="6 5"/>${T(320, 75, 'Buy-side Liquidity', { s: 20, w: 800, f: C.up, ltr: 1 })}`, { c: 'pop' }) +
      F(4, `<rect x="40" y="290" width="560" height="56" rx="12" fill="rgba(240,98,110,.12)" stroke="${C.dn}" stroke-dasharray="6 5"/>${T(180, 325, 'Sell-side Liquidity', { s: 20, w: 800, f: C.dn, ltr: 1 })}`, { c: 'pop' }) +
      F(5, `<line x1="90" x2="270" y1="140" y2="140" stroke="${C.gd}" stroke-width="3"/>${pill(370, 135, 140, 'Equal Highs', C.gd, { ltr: 1 })}`, { c: 'pop' }),
      F(6, `${grid}<line x1="40" x2="600" y1="130" y2="130" stroke="${C.gd}" stroke-width="2.5" stroke-dasharray="6 5"/>${T(596, 120, 'Equal Highs', { s: 13, f: C.gd, a: 'end', w: 700, ltr: 1 })}
        ${P('M50 230 L130 131 L200 200 L280 131 L350 210 L400 150 L430 68 L460 170 L520 250 L590 300', C.ind2, 4)}
        <g class="f" data-k="6" style="transition-delay:1.2s"><circle cx="430" cy="68" r="26" fill="none" stroke="${C.dn}" stroke-width="3"/>${pill(430, 30, 170, 'Liquidity Sweep', C.dn, { ltr: 1 })}</g>`),
      F(7, `${R(80, 50, 480, 260, { r: 26, s: C.ind })}${T(320, 100, 'پێش ئینتری', { s: 24, h: 1, w: 800, f: C.gd })}
        ${[['ستۆپ ڕاستەوخۆ لە ژێر نزمییەکی ئاشکرا دامەنێ', C.dn, '✕'], ['لیکویدیتی لە کوێیە؟', C.up, '✓'], ['گیراوە یان هێشتا ماوە؟', C.up, '✓']].map(([t, col, m], i) => `<g class="f" data-k="7" style="transition-delay:${.4 + i * .5}s"><circle cx="510" cy="${155 + i * 55}" r="16" fill="${col}"/>${T(510, 161 + i * 55, m, { s: 16, w: 800, f: '#0B0B12' })}${T(482, 161 + i * 55, t, { s: 17, w: 700, a: 'end' })}</g>`).join('')}`, { c: 'pop' }),
    ],
    quiz: [
      ['Sell-side Liquidity لە کوێیە؟', ['لە سەرووی بەرزییەکانەوە', 'لە خوارووی نزمییەکانەوە', 'لە ناوەڕاستی ڕێنجەکە'], 1],
      ['Liquidity Sweep چییە؟', ['نرخ ستۆپەکانی سەرووی بەرزییەک دەگرێت و دەگەڕێتەوە', 'داخستنی بازاڕ', 'جۆرێکی ئیندیکەیتەرە'], 0],
      ['بۆچی Equal Highs گرنگن؟', ['چونکە بازاڕ لەوێ دادەخرێت', 'چونکە ئاشکراترین شوێنی ستۆپەکانن', 'چونکە نرخ هەرگیز ناگاتە سەریان'], 1],
    ],
  };

  const CSS = `.lsp{border-radius:22px;overflow:hidden;background:#15151F;border:1px solid rgba(var(--inkc),.08)}
.lsp-st{position:relative;aspect-ratio:16/9;background:radial-gradient(120% 90% at 80% 0%,#1B2A24,#11111B 62%);overflow:hidden}
.lsp-st svg{position:absolute;inset:0;width:100%;height:100%;direction:ltr}
.lsp .sc{opacity:0;transition:opacity .6s;pointer-events:none}.lsp .sc.on{opacity:1}
.lsp .f{opacity:0;transition:opacity .55s,transform .6s cubic-bezier(.2,.8,.2,1);transform-box:fill-box;transform-origin:center;transform:translateY(12px)}
.lsp .f.on{opacity:1;transform:none}.lsp .f.pop{transform:scale(.82)}.lsp .f.pop.on{transform:none}
.lsp .f.slide{transform:translateX(-40px)}.lsp .f.slide.on{transform:none}
.lsp .f.shake.on{animation:lpsh .5s .3s}@keyframes lpsh{25%{transform:translateX(-8px)}50%{transform:translateX(8px)}75%{transform:translateX(-5px)}}
.lsp .gw{transform:scaleY(0);transform-origin:bottom;transform-box:fill-box;transition:transform 1s cubic-bezier(.2,.8,.2,1)}.lsp .on .gw,.lsp .gw.on{transform:none}
.lsp .dr{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 2.2s ease}.lsp .on .dr{stroke-dashoffset:0}
.lsp .mv{transition:transform 2.4s cubic-bezier(.5,0,.3,1)}.lsp .on .mv{transform:translateX(var(--dx))}
.lsp .tilt{transform:rotate(0);transition:transform 1.6s cubic-bezier(.3,1.6,.5,1) .6s;transform-box:fill-box;transform-origin:center}.lsp .on .tilt{transform:rotate(-9deg)}
.lsp .spin{animation:lpsp 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes lpsp{50%{transform:scaleX(.35)}}
.lsp .ses{opacity:.3;animation:lpse 3.6s infinite}@keyframes lpse{0%,30%{opacity:1}34%,100%{opacity:.3}}
.lsp-big{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,8,14,.5);border:0;cursor:pointer;transition:opacity .3s;padding:0}
.lsp-big span{width:76px;height:76px;border-radius:50%;background:var(--a,#D9BE7C);display:grid;place-items:center;box-shadow:0 10px 40px rgba(217,190,124,.6)}
.lsp-big.hide{opacity:0;pointer-events:none}
.lsp-cap{padding:14px 16px 4px;text-align:center;font:600 17px/1.75 M,sans-serif;min-height:calc(4 * 1.75em + 18px);direction:rtl;display:grid;place-items:center;border-top:1px solid rgba(var(--inkc),.06)}
.lsp-cap i{font-style:normal;color:rgba(var(--inkc),.42);transition:color .15s}.lsp-cap i.on{color:var(--ink)}.lsp-cap i.now{color:#F5C66A}
.lsp-ctl{display:flex;align-items:center;gap:10px;padding:10px 12px;direction:ltr}
.lsp-ctl button{width:44px;height:44px;border-radius:14px;border:0;background:rgba(var(--inkc),.07);color:#EDEDF5;display:grid;place-items:center;cursor:pointer;font:700 14px M,sans-serif;flex:none}
.lsp-bar{flex:1;height:44px;display:flex;align-items:center;cursor:pointer}
.lsp-bar div{position:relative;flex:1;height:6px;border-radius:6px;background:rgba(var(--inkc),.12)}
.lsp-bar u{position:absolute;inset:0 auto 0 0;width:0;border-radius:6px;background:linear-gradient(90deg,var(--a,#D9BE7C),var(--b,#E8D4A0))}
.lsp-bar s{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff}
.lsp-tm{font-size:13px;color:#9A9AB0;flex:none}
.lsp-h{font:400 19px K,sans-serif;margin:24px 2px 10px}
.lsp-tr{display:grid;gap:6px}
.lsp-tr button{all:unset;cursor:pointer;padding:10px 14px;border-radius:14px;background:#15151F;border:1px solid rgba(var(--inkc),.07);color:#9A9AB0;font:15px/1.8 M,sans-serif}
.lsp-tr button.on{color:#fff;border-color:var(--a,#D9BE7C);background:rgba(217,190,124,.12)}
.lsp-qz{margin-top:24px;padding:18px;border-radius:22px;background:linear-gradient(160deg,#18201A,#101412);border:1px solid rgba(217,190,124,.35)}
.lsp-q{margin-top:14px}.lsp-q p{margin:0 0 8px;font:700 16px/1.7 M,sans-serif}
.lsp-q button{display:block;width:100%;text-align:start;margin-top:6px;padding:12px 14px;min-height:44px;border-radius:14px;border:1px solid rgba(var(--inkc),.08);background:rgba(var(--inkc),.04);color:#EDEDF5;font:15px M,sans-serif;cursor:pointer}
.lsp-q button.ok{background:rgba(34,195,142,.16);border-color:#22C38E;color:#7BE3B8}.lsp-q button.no{background:rgba(240,98,110,.14);border-color:#E09A8E;color:#F79AA2}
.lsp-res{margin-top:14px;font:700 15px M,sans-serif;color:#F5C66A}
@media (prefers-reduced-motion:reduce){.lsp *{animation:none!important;transition:none!important}}`;

  const PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const WORD = .5, GAP = .8;

  function mount(root, id) {
    const Ls = L[id]; if (!root || !Ls) return;
    if (!document.getElementById('lsp-css')) { const st = document.createElement('style'); st.id = 'lsp-css'; st.textContent = CSS; document.head.appendChild(st) }
    let t = 0; const TL = Ls.lines.map(([sc, txt], k) => { const w = txt.split(' '), d = w.length * WORD + GAP, o = { sc, txt, w, a: t, b: t + d, k }; t += d; return o }); const TOT = t;
    root.innerHTML = `<div class="lsp"><div class="lsp-st"><svg viewBox="0 0 640 360" aria-hidden="true">${Ls.scenes.map((s, i) => `<g class="sc" data-sc="${i}">${s}</g>`).join('')}</svg>
      <button type="button" class="lsp-big" aria-label="لێدان"><span>${PLAY.replace('20', '32').replace('20', '32')}</span></button></div><div class="lsp-cap"></div>
      <div class="lsp-ctl"><button type="button" class="lsp-pp" aria-label="لێدان یان وەستاندن">${PLAY}</button><div class="lsp-bar"><div><u></u><s></s></div></div><span class="lsp-tm">0:00</span><button type="button" class="lsp-sp" aria-label="خێرایی">1x</button></div></div>
      <div class="lsp-h">دەقی وانەکە</div><div class="lsp-tr">${TL.map(s => `<button type="button" data-s="${s.k}">${s.txt}</button>`).join('')}</div>
      <div class="lsp-qz"><div class="lsp-h" style="margin-top:0">3 پرسیاری بچووک</div>${Ls.quiz.map((q, i) => `<div class="lsp-q"><p>${i + 1}. ${q[0]}</p>${q[1].map((a, j) => `<button type="button" data-q="${i}" data-a="${j}">${a}</button>`).join('')}</div>`).join('')}<div class="lsp-res"></div></div>`;
    const q = s => root.querySelector(s), cap = q('.lsp-cap'), fill = q('.lsp-bar u'), knob = q('.lsp-bar s'), tm = q('.lsp-tm'), big = q('.lsp-big'), pp = q('.lsp-pp'), sp = q('.lsp-sp');
    const scenes = [...root.querySelectorAll('.sc')], cues = [...root.querySelectorAll('.sc [data-k]')], trb = [...root.querySelectorAll('.lsp-tr button')];
    let now = 0, play = false, speed = 1, last = 0, cur = -1, started = false;
    function draw() {
      let i = TL.findIndex(s => now < s.b); if (i < 0) i = TL.length - 1; const s = TL[i];
      scenes.forEach((g, n) => g.classList.toggle('on', started && n === s.sc));
      cues.forEach(e => e.classList.toggle('on', started && +e.dataset.k <= i && (e.dataset.x == null || i < +e.dataset.x)));
      if (i !== cur) { cur = i; cap.innerHTML = '<div>' + s.w.map(w => `<i>${w}</i>`).join(' ') + '</div>'; trb.forEach((b, n) => b.classList.toggle('on', n === i)) }
      const n = Math.floor((now - s.a) / (s.b - s.a - GAP) * s.w.length);
      [...cap.querySelectorAll('i')].forEach((e, k) => { e.className = k < n ? 'on' : k === n ? 'now' : '' });
      if (Ls.fx) Ls.fx(now, i, root, TL);
      const r = now / TOT * 100; fill.style.width = r + '%'; knob.style.left = r + '%'; tm.textContent = fmt(now) + ' / ' + fmt(TOT);
    }
    function loop(ts) { if (!play || !root.isConnected) return; now += (ts - last) / 1000 * speed; last = ts; if (now >= TOT) { now = TOT; set(false); draw(); return } draw(); requestAnimationFrame(loop) }
    function set(v) { play = v; started = started || v; pp.innerHTML = v ? PAUSE : PLAY; big.classList.toggle('hide', v || started); if (v) { if (now >= TOT) now = 0; last = performance.now(); requestAnimationFrame(loop) } }
    big.onclick = () => set(true); pp.onclick = () => set(!play);
    sp.onclick = () => { speed = speed === 1 ? 1.5 : speed === 1.5 ? .75 : 1; sp.textContent = speed + 'x' };
    q('.lsp-bar').onclick = e => { const r = e.currentTarget.firstElementChild.getBoundingClientRect(); now = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * TOT; started = true; cur = -1; draw() };
    q('.lsp-tr').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; now = TL[+b.dataset.s].a + .01; started = true; cur = -1; draw(); if (!play) set(true); root.querySelector('.lsp').scrollIntoView({ behavior: 'smooth', block: 'start' }) };
    draw(); cap.innerHTML = '<i class="on">دەست لە ▶ بدە بۆ دەستپێکردن</i>';
    let right = 0, done = 0;
    q('.lsp-qz').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const bx = b.parentElement; if (bx.dataset.done) return; bx.dataset.done = 1; const Q = Ls.quiz[+b.dataset.q], ok = +b.dataset.a === Q[2]; b.classList.add(ok ? 'ok' : 'no'); if (!ok) bx.querySelectorAll('button')[Q[2]].classList.add('ok'); right += ok; done++; if (done === Ls.quiz.length) q('.lsp-res').textContent = right === Ls.quiz.length ? 'هەر 3 پرسیارەکەت ڕاست بوو ✓ وانەکە تەواو بوو' : right + ' لە 3 ڕاست بوو. دەتوانیت دووبارە سەیری وانەکە بکەیتەوە' };
    return { play: () => set(true), seek: s => { now = s; started = true; cur = -1; draw() }, total: TOT, lines: TL };
  }
  window.BYL = { L, mount };
})();
