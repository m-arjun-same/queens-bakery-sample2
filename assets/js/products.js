/* Queen's Bakery — product data + procedural box-art painter (own code).
   Box designs echo the reference's geometric panel language; every design,
   colourway and name here is Queen's own. */
'use strict';

const QB_PRODUCTS = [
  { id:'jam',     name:'JAM-PACKED',            sub:'Fruit Jewel Cake',          desc:'Candied fruit jewel cake',   weight:'Net weight 450 g', pattern:'splat',  colors:['#e8641e','#c2267d','#0f7d7a','#f6ead2'], img:'cake-fruit.jpg',    price:'In store · whole cakes by order',        blurb:'Our celebration cake — deep, dark and studded with candied fruit, baked for the centre of the table.' },
  { id:'honey',   name:"HONEY, I'M HOME",       sub:'Golden Egg Tarts',          desc:'Golden egg custard tarts',   weight:'Net weight 200 g', pattern:'hex',    colors:['#f2b01e','#e8641e','#f6ead2','#8a4b12'], img:'toast.jpg',         price:'In store · from the morning tray',        blurb:'Golden egg custard in a crisp shell. Best warm, usually gone by afternoon.' },
  { id:'puffgift',name:"CAN'T GET PUFF OF IT™", sub:'Gift Box Edition',          desc:'Original Chinese rice puffs',weight:'Net weight 340 g', pattern:'semi',   colors:['#f3e9cf','#7fae5a','#e9c767','#f0b7c8'], img:'box.jpg',           price:'$10.25 / box · min 3 · free shipping on 6+', blurb:'The famous puffs, dressed in the gift box — the one bake we ship anywhere in the country.' },
  { id:'puff',    name:"CAN'T GET PUFF OF IT™", sub:'The Original Chinatown Puff', desc:'Original Chinese rice puffs', weight:'Net weight 340 g', pattern:'arch', colors:['#f6ead2','#2b6ea5','#e9c767','#f0b7c8'], hero:true, img:'puffs.jpg', price:'$10.25 / box · min 3 · free shipping on 6+', blurb:'Crisp, golden and impossible to stop at one — the bake that has carried our name since 1961.' },
  { id:'almond',  name:'NUTS ABOUT YOU',        sub:'Almond Cookies',            desc:'Famous almond cookies',      weight:'Net weight 200 g', pattern:'diag',   colors:['#e8641e','#c22e2e','#b9bce0','#f6ead2'], img:'almond.jpg',        price:'$9.50 in store* · never shipped',         blurb:'The other legend of the counter — buttery, crumbly and almond through and through.' },
  { id:'custard', name:"CUSTARD'S LAST STAND",  sub:'Egg Custard Bread',         desc:'Egg custard bread',          weight:'Net weight 200 g', pattern:'burst',  colors:['#e9c767','#f2b01e','#f6ead2','#774631'], img:'custard-bread.jpg', price:'$3.00 in store*',                          blurb:'A soft milk bread with a golden custard heart, straight from the morning ovens.' },
  { id:'pupuff',  name:'PICK UP A PUFF',        sub:'Cream Puffs',               desc:'Fresh cream puffs',          weight:'Net weight 200 g', pattern:'stack',  colors:['#7a3b8f','#e8641e','#f2b01e','#f6ead2'], img:'cream-puff.jpg',    price:'In store · filled fresh daily',           blurb:'Feather-light choux shells filled with fresh cream and kept chilled until they vanish.' },
  { id:'berry',   name:'CEREOUSLY BERRY',       sub:'Strawberry Shortcake',      desc:'Strawberry shortcake',       weight:'Net weight 200 g', pattern:'pod',    colors:['#f2b01e','#e8641e','#ef7fa8','#f6ead2'], img:'shortcake.jpg',     price:'In store · by the slice or whole',         blurb:'Light sponge, real strawberries and fresh cream — the shortcake our regulars plan around.' },
  { id:'moon',    name:'OVER THE MOONCAKE',     sub:'Red Bean Mooncakes',        desc:'Red bean mooncakes',         weight:'Net weight 400 g', pattern:'stars',  colors:['#2b6ea5','#f6ead2','#e9c767','#101921'], img:'mooncake.jpg',      price:'$8.75 in store*',                          blurb:'Red bean mooncakes pressed the traditional way — by the piece or by the box when the season calls.' },
  { id:'coco',    name:'MIND YOUR OWN COCONUT', sub:'Coconut Cream Bread',       desc:'Coconut cream bread',        weight:'Net weight 200 g', pattern:'circle', colors:['#3f7d3a','#e9c767','#ef7fa8','#f6ead2'], img:'bread-coconut.jpg', price:'In store · a morning regular',             blurb:'A pillowy bun wrapped around sweet coconut cream — quiet, soft, and gone by ten.' },
];

/* product-page copy — all Queen's own words */
const QB_PAGE = {
  jam:    { bg:'#8f2160', h2:'THE CENTREPIECE', para:'Built for the middle of the table and the end of the meal — the cake that turns an ordinary Tuesday into an occasion worth dressing up for.', filling:'CANDIED FRUIT AND WARM SPICE BAKED INTO A DEEP, DARK CRUMB', allergen:'(contains gluten, egg & milk)' },
  honey:  { bg:'#9c5a10', h2:'MORNING GOLD', para:'The tray that empties first. Our egg tarts come out of the oven with the morning breads and they rarely see the afternoon.', filling:'SILKY EGG CUSTARD SET IN A CRISP, BUTTERY SHELL', allergen:'(contains gluten, egg & milk)' },
  puffgift:{ bg:'#4e7a3a', h2:'THE ONE TO GIVE', para:'Some gifts get re-gifted. This one gets guarded. The famous puffs in the box people keep long after the last puff is gone.', filling:'TOASTED RICE, MELTED MALTOSE AND A WHISPER OF PEANUT', allergen:'(contains peanut & gluten)' },
  puff:   { bg:'#4a2c14', h2:'THE ORIGINAL', para:'Before the lines, before the legends, there was a tray of puffs on Broadway. Sixty-odd years later the recipe has not moved an inch — this is the blueprint.', filling:'TOASTED RICE, MELTED MALTOSE AND A WHISPER OF PEANUT', allergen:'(contains peanut & gluten)' },
  almond: { bg:'#8f2d1e', h2:'THE OTHER LEGEND', para:'Ask any regular: you come for the puffs, you stay for these. One tin is never enough and everybody who has tried learns that the hard way.', filling:'GROUND ALMONDS FOLDED THROUGH A BUTTERY, CRUMBLY BAKE', allergen:'(contains nuts, gluten & egg)' },
  custard:{ bg:'#a8741a', h2:'SOFT CENTRE', para:'A pillow of milk bread around a heart of custard — the one school kids and grandparents somehow agree on completely.', filling:'GOLDEN EGG CUSTARD BAKED INSIDE SOFT MILK BREAD', allergen:'(contains gluten, egg & milk)' },
  pupuff: { bg:'#5e2a6e', h2:'LIGHT AS AIR', para:'Choux shells so light they should float away, anchored only by a generous spoon of fresh cream. Eat them the day they are filled — everyone does.', filling:'FRESH WHIPPED CREAM IN A FEATHER-LIGHT CHOUX SHELL', allergen:'(contains gluten, egg & milk)' },
  berry:  { bg:'#b03a5e', h2:'BERRY SERIOUS', para:'Real strawberries, real cream, sponge light enough to let both speak. The slice that regulars plan their afternoons around.', filling:'FRESH STRAWBERRIES AND CREAM LAYERED THROUGH LIGHT SPONGE', allergen:'(contains gluten, egg & milk)' },
  moon:   { bg:'#1d3557', h2:'BY THE MOON', para:'Pressed the traditional way, one mould at a time, the way Chinatown has marked the season for as long as anyone here can remember.', filling:'SMOOTH RED BEAN PASTE IN A GOLDEN BAKED CRUST', allergen:'(contains gluten & egg)' },
  coco:   { bg:'#2e5e35', h2:'QUIETLY SWEET', para:'The understatement of the counter — a soft bun, a sweet coconut heart, and a following that never raises its voice because it never has to.', filling:'SWEET COCONUT CREAM WRAPPED IN A PILLOWY BUN', allergen:'(contains gluten, egg & milk)' },
  melon:  { bg:'#7a4a21', h2:'THE WINTER KISS', para:'Known lovingly as the wife cake — flaky pastry, a gentle wintermelon heart, and sixty years of Chinatown mornings behind it.', filling:'WINTERMELON PASTE IN A FLAKY, LAMINATED PASTRY', allergen:'(contains gluten & sesame)' },
  herobox:{ bg:'#5b7a99', h2:'THE MAIN CHARACTERS', para:'Build your own line-up of six of our most loved bakes. The full story, not just one chapter — for tables that want everything.', filling:'', allergen:'' },
  minibag:{ bg:'#7a99b8', h2:'THE LITTLE LEGEND', para:'Four pieces of the good stuff in the little bag everyone is carrying. Small bag, main-character energy.', filling:'', allergen:'' },
  mini10: { bg:'#68879f', h2:'TEN DEEP', para:'Ten pieces of the counter\u2019s greatest hits, boxed for the office, the family, or the very determined individual.', filling:'', allergen:'' },
  mini20: { bg:'#54708c', h2:'THE FULL PARADE', para:'Twenty pieces. Every legend we make, in one box. Bring this and you are not a guest any more — you are the event.', filling:'', allergen:'' },
};
QB_PRODUCTS.forEach(p => Object.assign(p, QB_PAGE[p.id] || {}));

const QB_EXTRA = [
  { id:'melon', name:'WINTERMELON WISHES', sub:'Wintermelon Pastry', desc:'Wintermelon pastry', weight:'Net weight 200 g', pattern:'semi', colors:['#e9c767','#b07a2e','#f6ead2','#7a4a21'], img:'toast.jpg', price:'$3.25 in store*', blurb:'Flaky pastry around a gentle wintermelon heart — the wife cake, Chinatown style.' },
  { id:'herobox', name:'THE QUEEN\u2019S BOX', sub:'Build Your Own 6-Bake Box', desc:'Six-bake sharing box', weight:'6 bakes', pattern:'arch', colors:['#b9cfe0','#5b7a99','#e9c767','#f6ead2'], img:'box.jpg', price:'In store · build yours at the counter', blurb:'Six of our most loved bakes, boxed your way.' , box:true},
  { id:'minibag', name:'MINI MINI BAG', sub:'4 Pieces · New Drop', desc:'Four-piece mini bag', weight:'4 pieces', pattern:'splat', colors:['#ef7fa8','#b9cfe0','#e8641e','#f6ead2'], img:'puffs.jpg', price:'In store · new drop', blurb:'Four pieces of the good stuff in one little bag.', box:true },
  { id:'mini10', name:'MINI QUEEN — 10 PIECE', sub:'10 Piece Sharing Box', desc:'Ten-piece sharing box', weight:'10 pieces', pattern:'diag', colors:['#5b7a99','#e9c767','#b9cfe0','#f6ead2'], img:'mooncake.jpg', price:'In store · sharing box', blurb:'Ten pieces of the counter\u2019s greatest hits.', box:true },
  { id:'mini20', name:'MINI QUEEN — 20 PIECE', sub:'20 Piece Sharing Box', desc:'Twenty-piece sharing box', weight:'20 pieces', pattern:'stars', colors:['#3f5a75','#e9c767','#b9cfe0','#101921'], img:'cake-fruit.jpg', price:'In store · sharing box', blurb:'Every legend we make, in one box of twenty.', box:true },
];
QB_EXTRA.forEach(p => Object.assign(p, QB_PAGE[p.id] || {}));
const QB_BY_ID = {}; [...QB_PRODUCTS, ...QB_EXTRA].forEach(p => QB_BY_ID[p.id] = p);

const QB_SETS = {
  all:      QB_PRODUCTS,
  signature:QB_PRODUCTS,
  gifting:  QB_EXTRA.slice(1),
  seasonal: [QB_PRODUCTS[8], QB_EXTRA[0], QB_PRODUCTS[2]],
  afterdark: QB_PRODUCTS.map((p, i) => Object.assign({}, p, {
    sub: 'Midnight Edition', dark: true, mid: true,
    colors: [ ['#241105','#3a1402','#742f3d','#e7cb6a'], ['#1c0b18','#3a1402','#7a3b8f','#e7cb6a'] ][i % 2],
  })),
};

/* ---------- canvas helpers ---------- */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function crown(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.55); ctx.lineTo(x - s, y - s * 0.35); ctx.lineTo(x - s * 0.5, y + s * 0.05);
  ctx.lineTo(x, y - s * 0.6); ctx.lineTo(x + s * 0.5, y + s * 0.05); ctx.lineTo(x + s, y - s * 0.35); ctx.lineTo(x + s, y + s * 0.55);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - s, y + s * 0.68, s * 2, s * 0.2);
}
function patternBg(ctx, W, H, kind, col) {
  const [a, b, c, d] = col;
  ctx.fillStyle = d; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (kind === 'splat') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W * 0.55, H);
    ctx.fillStyle = b; ctx.fillRect(W * 0.55, 0, W * 0.45, H * 0.5);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(W * 0.18, H * 0.78, W * 0.34, 0, 7); ctx.fill();
    ctx.fillStyle = d; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc((i * 67) % W, (i * 131) % (H * 0.4), 3 + (i % 3) * 2, 0, 7); ctx.fill(); }
  } else if (kind === 'hex') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = b; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    ctx.strokeStyle = 'rgba(58,20,2,.35)'; ctx.lineWidth = 3;
    const r = 34; for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++) {
      const cx = x * r * 1.75 + (y % 2 ? r * 0.87 : 0), cy = y * r * 1.52;
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2 + 0.52; const px = cx + Math.cos(t) * r, py = cy + Math.sin(t) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke();
    }
  } else if (kind === 'semi') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = b; ctx.beginPath(); ctx.arc(W * 0.5, H * 1.02, W * 0.75, Math.PI, 0); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(W * 0.5, H * 1.02, W * 0.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = col[3]; ctx.beginPath(); ctx.arc(W * 0.16, H * 0.88, W * 0.13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.84, H * 0.88, W * 0.13, 0, 7); ctx.fill();
  } else if (kind === 'arch') {
    ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = col[2]; ctx.fillRect(0, 0, W * 0.3, H);
    ctx.fillStyle = a; ctx.fillRect(W * 0.7, 0, W * 0.3, H);
    ctx.fillStyle = col[3]; ctx.beginPath(); ctx.arc(W * 0.15, H * 0.92, W * 0.13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.85, H * 0.92, W * 0.13, 0, 7); ctx.fill();
    ctx.strokeStyle = a; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.52, W * 0.42, Math.PI, 0); ctx.stroke();
  } else if (kind === 'diag') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H * 0.35); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; ctx.fillRect(0, 0, W * 0.24, H);
  } else if (kind === 'burst') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(W / 2, H / 2);
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; ctx.moveTo(W / 2, H / 2); ctx.arc(W / 2, H / 2, W, t, t + 0.13); ctx.lineTo(W / 2, H / 2); }
    ctx.fill();
  } else if (kind === 'stack') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W * 0.45, H);
    ctx.fillStyle = b; ctx.fillRect(W * 0.45, 0, W * 0.55, H * 0.55);
    ctx.fillStyle = c; ctx.fillRect(W * 0.45, H * 0.55, W * 0.55, H * 0.45);
    ctx.fillStyle = '#3a1402'; [[0.68, 0.78], [0.8, 0.7], [0.6, 0.68]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(W * x, H * y, 16, 0, 7); ctx.fill(); });
  } else if (kind === 'pod') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W * 0.52, H);
    ctx.fillStyle = c; ctx.fillRect(W * 0.52, 0, W * 0.48, H);
    ctx.strokeStyle = '#3a1402'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W * 0.26, H * 0.3, 54, 0.4, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(W * 0.26, H * 0.3, 30, 0.4, 2.4); ctx.stroke();
    ctx.fillStyle = '#3a1402'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(W * 0.66 + (i % 3) * 42, H * 0.78 + Math.floor(i / 3) * 42, 13, 0, 7); ctx.fill(); }
  } else if (kind === 'stars') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c; const star = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2 - 1.57, rr = i % 2 ? r * 0.45 : r; const px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); };
    star(W * 0.2, H * 0.18, 30); star(W * 0.82, H * 0.3, 20); star(W * 0.78, H * 0.82, 26); star(W * 0.16, H * 0.8, 16);
    ctx.fillStyle = b; ctx.fillRect(0, H * 0.88, W, H * 0.12);
  } else if (kind === 'circle') {
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = b; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.46, W * 0.34, 0, 7); ctx.fill();
    ctx.fillStyle = c; ctx.fillRect(W * 0.72, 0, W * 0.28, H);
    ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.82, 42, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* ---------- box faces ---------- */
function qbFront(p) {
  const W = 512, H = 720, [c, ctx] = cv(W, H);
  patternBg(ctx, W, H, p.pattern, p.colors);
  const band = p.dark ? '#f6ead2' : '#fff8ea';
  ctx.fillStyle = band; ctx.fillRect(W * 0.21, H * 0.13, W * 0.58, H * 0.62);
  ctx.strokeStyle = p.dark ? '#e7cb6a' : '#774631'; ctx.lineWidth = 3; ctx.strokeRect(W * 0.21, H * 0.13, W * 0.58, H * 0.62);
  crown(ctx, W / 2, H * 0.235, 30, '#b8860b');
  ctx.fillStyle = '#3a1402'; ctx.textAlign = 'center';
  ctx.font = '800 64px "Baloo 2", sans-serif';
  ctx.fillText("QUEEN'S", W / 2, H * 0.375);
  ctx.font = '600 21px "Figtree", sans-serif';
  ctx.fillStyle = '#774631';
  ctx.fillText('B A K E R Y', W / 2, H * 0.425);
  ctx.fillStyle = '#a31621'; ctx.beginPath(); ctx.arc(W / 2, H * 0.5, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a1402'; ctx.font = '800 27px "Figtree", sans-serif';
  wrapName(ctx, p.sub.toUpperCase(), W / 2, H * 0.565, W * 0.52, 30);
  ctx.font = '600 17px "Figtree", sans-serif'; ctx.fillStyle = '#774631';
  ctx.fillText('LOS ANGELES · SINCE 1961', W / 2, H * 0.7);
  ctx.fillStyle = p.dark ? '#e7cb6a' : '#3a1402'; ctx.font = '800 24px "Figtree", sans-serif';
  ctx.fillText('皇 后 餅 家', W / 2, H * 0.9);
  return c;
}
function wrapName(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', lines = [];
  for (const w of words) { if (ctx.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  lines.push(line); lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
}
function qbBack(p) {
  const W = 512, H = 720, [c, ctx] = cv(W, H);
  ctx.fillStyle = '#f6ead2'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = p.colors[1]; ctx.fillRect(0, 0, W, H * 0.16);
  ctx.fillStyle = p.colors[0]; ctx.fillRect(0, H * 0.16, W, 10);
  ctx.fillStyle = '#e8641e'; ctx.beginPath(); ctx.arc(W * 0.82, H * 0.075, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.font = '800 15px "Figtree", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THE', W * 0.82, H * 0.062); ctx.fillText('CROWNING', W * 0.82, H * 0.082); ctx.fillText('TOUCH', W * 0.82, H * 0.102);
  ctx.fillStyle = '#3a1402'; ctx.textAlign = 'left';
  ctx.font = '800 34px "Figtree", sans-serif';
  wrapNameL(ctx, p.desc.toUpperCase(), 36, H * 0.27, W - 72, 38);
  ctx.font = '600 19px "Figtree", sans-serif'; ctx.fillStyle = '#774631';
  const lines = ['Baked fresh daily in our Chinatown', 'bakery — the same ovens since 1961.', '', 'Queen\u2019s Bakery 皇后餅家', '809 N Broadway', 'Los Angeles, CA 90012', '(213) 622-9749', '', 'INGREDIENTS: Wheat flour, sugar, butter,', 'eggs, milk, almonds, rice, red beans,', 'fruit, coconut, yeast, salt. Baked in a', 'kitchen that handles nuts.', '', p.weight];
  lines.forEach((l, i) => ctx.fillText(l, 36, H * 0.36 + i * 27));
  // QR-ish block
  ctx.fillStyle = '#3a1402'; const qx = 36, qy = H * 0.845, cell = 11;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x * 7 + y * 13 + p.id.length) % 3) ctx.fillRect(qx + x * (cell + 2), qy + y * (cell + 2), cell, cell);
  // barcode
  let bx = W * 0.55; ctx.fillStyle = '#3a1402';
  for (let i = 0; i < 34; i++) { const w = 2 + ((i * 29 + p.id.charCodeAt(0)) % 4) * 2; ctx.fillRect(bx, H * 0.85, w, 62); bx += w + 3; }
  return c;
}
function wrapNameL(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) { if (ctx.measureText(line + ' ' + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w; } else line = (line + ' ' + w).trim(); }
  ctx.fillText(line, x, yy);
}
function qbSpine(p) {
  const W = 128, H = 720, [c, ctx] = cv(W, H);
  ctx.fillStyle = p.colors[0]; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = p.colors[1]; ctx.fillRect(0, 0, 14, H);
  crown(ctx, W / 2, 66, 20, '#e7cb6a');
  ctx.save(); ctx.translate(W / 2 + 12, H * 0.56); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#fff8ea'; ctx.font = '800 30px "Figtree", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(p.name.replace('™', ''), 0, 10); ctx.restore();
  return c;
}
function qbTop(p) {
  const W = 512, H = 128, [c, ctx] = cv(W, H);
  ctx.fillStyle = p.colors[0]; ctx.fillRect(0, 0, W, H);
  crown(ctx, W / 2, H / 2 - 8, 22, '#e7cb6a');
  return c;
}
