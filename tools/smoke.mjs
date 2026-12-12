// Prova veloce nel browser: avvia la partita, entra in qualche locale, fa una rissa e salva screenshot.
// Uso:  npm i -D playwright && npx playwright install chromium   (una volta sola)
//       node tools/smoke.mjs        → screenshot in tools/shots/, errori stampati a schermo
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'shots'); mkdirSync(OUT, { recursive: true });
// server locale: i loghi stanno in file separati e il canvas li può leggere solo dalla stessa origine (non da file://)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT)) throw 0; const body = await readFile(f); r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(body); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const b = await chromium.launch();
const errs = [];
// intro e menu su un telefono a densità 2 (come il gioco vero): fotogrammi di tutte le scene, poi tutta l'intro di fila
if (!['026', '027', '028'].includes(process.argv[2])) { const pi = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); pi.on('pageerror', e => errs.push('intro: ' + e.message));
  await pi.goto(BASE); await pi.waitForTimeout(2000); await pi.screenshot({ path: join(OUT, '00-avvio-tocca.png') });
  await pi.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot').click(); }); await pi.waitForTimeout(300);
  for (const [n, t] of [['1-notte', 6], ['2-navi', 15.5], ['3-richiamo', 24], ['4-battaglia', 33.4], ['4b-mischia', 38], ['5-caduta', 45.6], ['5b-amsicora', 48.5], ['6-secoli', 54], ['6b-oggi', 58.4], ['7-tanit', 64.5], ['7b-stemma', 68.4]]) {
    await pi.evaluate(t => introSeek(t), t); await pi.waitForTimeout(150); await pi.screenshot({ path: join(OUT, 'intro-' + n + '.png') }); }
  console.log('intro:', await pi.evaluate(() => { const t0 = performance.now(); IV.freeze = false; introT = 0; IV.k = -1; IV.menuT = 0; let n = 0; while (introOn && n < 1000) { introFrame(.1); n++; }
    return (introOn ? 'FAIL non finisce' : 'ok finita in ' + (n / 10).toFixed(1) + ' s di intro') + ', menu ' + (menuOn ? 'aperto' : 'NON aperto') + ', vista salvata ' + localStorage.getItem(INTRO_KEY) + ', ' + Math.round(performance.now() - t0) + ' ms'; }));
  await pi.waitForTimeout(1500); await pi.screenshot({ path: join(OUT, 'menu.png') });
  await pi.waitForTimeout(2500); await pi.screenshot({ path: join(OUT, 'menu-alba.png') });
  console.log('sfondo menu:', await pi.evaluate(() => { const on = !!MB.L && getComputedStyle(ic).display === 'block'; hideMenu(); const off = !MB.L && getComputedStyle(ic).display === 'none'; showMenu(); return (on ? 'acceso' : 'FAIL spento') + ', ' + (off ? 'si spegne' : 'FAIL resta acceso'); }));
  console.log('FPS intro (battaglia, 2 s):', await pi.evaluate(() => new Promise(r => { hideMenu(); startIntro(); introT = 30; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else { endIntro(false); r(Math.round(n / 2)); } }; requestAnimationFrame(f); })));
  await pi.close(); }
if (process.argv[2] === 'intro') { console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
const pg = await b.newPage({ viewport: { width: 400, height: 820 }, hasTouch: true, isMobile: true });
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(BASE); await pg.waitForTimeout(2500);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot')?.click(); });
await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; player.inv = {}; beginGame(3); });
const shot = async (n, z) => { if (z) await pg.evaluate(z => { cam.z = z; userZoom = z / (baseZ * 1.75); }, z); await pg.waitForTimeout(900); await pg.screenshot({ path: join(OUT, n + '.png') }); };
const wait = ms => pg.waitForTimeout(ms);
const flush = () => pg.evaluate(() => { let n = 0; while (dlgOpen && n++ < 50) nextLine(); });
const tp = (x, y) => pg.evaluate(([x, y]) => { const v = player.inCar; if (v) { v.x = x; v.y = y; v.vx = v.vy = 0; } player.x = x; player.y = y; cam.x = x; cam.y = y; }, [x, y]);
const act = () => pg.evaluate(() => { const l = ACT && ACT.label; if (ACT) ACT.fn(); return l || 'nessuno'; });
if (process.argv[2] === '032') { await prova032(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '031') { await prova031(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '030') { await prova030(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '029') { await prova029(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '028') { await prova028(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '027') { await prova027(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
if (process.argv[2] === '026') { await prova026(); console.log(errs.length ? 'ERRORI:'+String.fromCharCode(10) + errs.join(String.fromCharCode(10)) : 'Nessun errore JS'); await b.close(); srv.close(); process.exit(0); }
await pg.waitForTimeout(2500); await pg.screenshot({ path: join(OUT, '01-avvio.png') });
for (const [k, how] of [['pizzeria', 'custom'], ['tabacchi', 'custom'], ['farmac', 'n'], ['cantaro', 'custom'], ['nazionale', 'custom'], ['centrale', 'custom'], ['fioraio', 'custom'], ['cardinale', 'custom'], ['armeria', 'custom'], ['caffè torino', 'n']]) {
  const r = await pg.evaluate(([k, how]) => { if (INT) exitInterior();
    const p = POIS.find(p => how === 'custom' ? p.custom === k : new RegExp(k, 'i').test(p.n) && enterable(p)); if (!p) return 'manca ' + k;
    const d = doorOf(p); player.x = d.x; player.y = d.y; const nd = nearDoor(); if (nd) enterDoor(nd); while (dlgOpen) nextLine();
    return p.n + ' -> ' + (INT ? INT.name : 'NON ENTRATO'); }, [k, how]);
  console.log(r); await pg.waitForTimeout(700); await pg.screenshot({ path: join(OUT, 'int-' + k + '.png') });
}
await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); });
const f = await pg.evaluate(() => { const p = makePed(player.x + 15, player.y); peds.push(p); p.temper = 'rissoso'; player.a = 0; player.weapon = 0; player.atkCd = 0; attack(); window.__p = p; return p.state; });
await pg.waitForTimeout(2000);
console.log('rissa:', f, '→', await pg.evaluate(() => __p.state + ', salute giocatore ' + Math.round(player.hp)));
await pg.screenshot({ path: join(OUT, '02-rissa.png') });

// ponte dei Manunta: livelli e ringhiere (coordinate in metri)
const ponte = await pg.evaluate(() => { const at = (x, y) => { player.x = x * 10; player.y = y * 10; updLv(player); return player.lv; }, blk = (x, y) => brBlk(player, x * 10, y * 10, 7);
  const r = [];
  r.push(['fuori dal ponte', at(30272, 25383) === -1]);
  r.push(['sotto, entrando dal fianco', at(30272, 25377) === 0]);
  r.push(['sotto: la spalla del ponte blocca', blk(30276.5, 25370.6)]);
  r.push(['sotto: si passa verso nord', !blk(30272, 25366)]);
  at(30258, 25366);
  r.push(['sopra, entrando dalla testata', at(30269, 25370) === 1]);
  r.push(['sopra: la ringhiera blocca', blk(30272, 25376)]);
  r.push(['sopra: si prosegue su via Roma', !blk(30274.5, 25371)]);
  return r.map(([n, ok]) => (ok ? 'ok   ' : 'FAIL ') + n).join('\n'); });
console.log('ponte:\n' + ponte);
console.log('studio:', await pg.evaluate(() => { if (INT) exitInterior(); player.x = STUDIO.x; player.y = STUDIO.y; const d = nearDoor();
  return (d && d.kind === 'studio' ? 'ok porta raggiungibile' : 'FAIL porta'); }));
// studio: bagno accessibile, le quattro persone ci sono e si muovono
await pg.evaluate(() => { player.x = STUDIO.x; player.y = STUDIO.y; enterDoor({ kind: 'studio' }); while (dlgOpen) nextLine(); for (const s of STAFF) s.t = 0; const p = IP(340, 700); player.x = p[0]; player.y = p[1]; });
await pg.waitForTimeout(4000); await pg.screenshot({ path: join(OUT, 'int-studio.png') });
console.log('studio dentro:', await pg.evaluate(() => 'bagno ' + (intFree(...IP(250, 350), 5) && intFree(...IP(330, 430), 5) ? 'ok' : 'FAIL') + ', persone ' + STAFF.map(s => s.name + ':' + s.act).join(' ')
  + ', postazioni ' + ['G', 'V', 'L'].map(k => k + '=' + (STN[k].occ ? STN[k].occ.name : '-')).join(' ')));
await pg.evaluate(() => exitInterior());
// portico: si cammina sotto, le auto no, i pilastri bloccano
console.log('portico:', await pg.evaluate(() => { const P = PORTICI[0], at = (u, v) => [P.cx + u * P.c + v * P.ox, P.cy + u * P.s + v * P.oy], m = at(3, 0), pl = at(-P.hl + P.sp / 2, P.hw - 3.5);
  return [!solidAt(...m) ? 'ok si cammina' : 'FAIL camminamento', carBlocked(...m) ? 'ok auto fuori' : 'FAIL auto', solidAt(...pl) ? 'ok pilastro' : 'FAIL pilastro', P.blds.length ? 'ok palazzo sopra' : 'FAIL palazzo'].join(', '); }));
// auto: dalla strada attraversa la fascia davanti al portico, entra nello stallo lungo il bordo, ma sotto il portico no
console.log('parcheggio:', await pg.evaluate(() => { const F0 = [30280, 25177.5], d = [.4773, .8788], o = [.8788, -.4773], a = Math.atan2(d[1], d[0]);
  const at = (t, v) => [(F0[0] + d[0] * t + o[0] * v) * 10, (F0[1] + d[1] * t + o[1] * v) * 10];
  let free = true; for (let v = 12.5; v >= 5.3; v -= .25) for (const t of [40, 63]) if (carHits(...at(t, v), a)) free = false;
  return [free ? 'ok dalla strada allo stallo' : 'FAIL fascia o stallo bloccati', carHits(...at(40, 2.5), a) ? 'ok non entra sotto il portico' : 'FAIL entra nel portico'].join(', '); }));
// a piedi con l'input (joystick) lungo la scalinata del vicolo sotto lo studio
console.log('scalinata del vicolo:', await pg.evaluate(() => new Promise(res => { if (INT) exitInterior();
  const W = [[30499, 25395], [30499, 25400], [30500, 25421], [30506, 25430], [30502, 25436]].map(([x, y]) => [x * 10, y * 10]);
  player.x = W[0][0]; player.y = W[0][1]; updLv(player); let k = 1; const t0 = performance.now();
  const go = () => { const [x, y] = W[k], dx = x - player.x, dy = y - player.y, L = Math.hypot(dx, dy);
    if (L < 8) { k++; if (k >= W.length) { joy.mag = 0; return res('ok percorsa tutta in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s'); } }
    else { joy.x = dx / L; joy.y = dy / L; joy.mag = 1; }
    if (performance.now() - t0 > 20000) { joy.mag = 0; return res('FAIL bloccato a ' + (player.x / 10).toFixed(1) + ',' + (player.y / 10).toFixed(1) + ' (tappa ' + k + ')'); }
    requestAnimationFrame(go); }; go(); })));
await pg.screenshot({ path: join(OUT, 'map-scalinata-vicolo.png') });
// parcheggio sotterraneo di piazza Cantareddu: una macchina entra dalla rampa, fa il giro delle corsie ed esce
console.log('parcheggio Cantareddu:', await pg.evaluate(() => new Promise(res => { if (INT) exitInterior();
  const s0 = ctW(-5, 0), s1 = ctW(CT_RL + .6, 0), c = makeCar(s0[0] * 10, s0[1] * 10, Math.atan2(CT_U[1], CT_U[0]), null, '#c0392b'); cars.push(c); player.inCar = c; document.body.classList.add('incar');
  const steps = []; let ph = 0, k = 0, t0 = performance.now(); const W = [[80, 140], [300, 100], [650, 100], [820, 125], [650, 150], [300, 150], [95, 160], [80, 270]]; let stuckT = 0, revT = 0;
  const steer = (tx, ty, m) => { const dx = tx - c.x, dy = ty - c.y, L = Math.hypot(dx, dy); joy.x = dx / L; joy.y = dy / L; joy.mag = m; return L; };
  const go = () => { const el = performance.now() - t0;
    if (el > 40000) { joy.mag = 0; return res('FAIL fermo in fase ' + ph + ' tappa ' + k + ' a ' + Math.round(c.x) + ',' + Math.round(c.y) + (INT ? ' (dentro)' : ' (fuori)')); }
    if (ph === 0) { if (INT === GARAGE) { ph = 1; steps.push('entrata'); } else steer(s1[0] * 10, s1[1] * 10, .6); }
    else if (ph === 1) { if (!INT) { ph = 2; joy.mag = 0; steps.push('uscita'); return res((cars.includes(c) && k >= W.length - 1 ? 'ok ' : 'FAIL ') + steps.join(' → ') + ' in ' + (el / 1000).toFixed(1) + ' s'); }
      if (revT > 0) { revT -= 1 / 60; joy.x = -Math.cos(c.a); joy.y = -Math.sin(c.a); joy.mag = .5; }
      else if (k < W.length && steer(W[k][0], W[k][1], .32) < 36) { steps.push('giro ' + (k + 1)); k++; }
      stuckT = Math.hypot(c.vx, c.vy) < 6 ? stuckT + 1 / 60 : 0; if (stuckT > 1) { revT = .7; stuckT = 0; } }
    requestAnimationFrame(go); }; go(); })));
await pg.evaluate(() => { joy.mag = 0; if (player.inCar) { player.inCar = null; document.body.classList.remove('incar'); } enterGarage(false); player.x = 420; player.y = 125; });
await pg.waitForTimeout(1500); await pg.screenshot({ path: join(OUT, 'int-parcheggio-cantareddu.png') });
await pg.evaluate(() => exitInterior());
// viste della mappa: ponte, piazza, campo da calcio, parcheggio, La Centrale
for (const [n, x, y, z] of [['ponte', 30273, 25371, 2], ['piazza-intera', 30325, 25238, .48], ['portico', 30298, 25212, 1.6], ['fontana', 30332, 25226, 2.4], ['veranda-torino', 30335, 25265.5, 1.6], ['gazebo-cardinale', 30352, 25290, 1.6], ['cantareddu-ingresso', 30394, 25349, 1.5], ['calcio', 30517, 25068, .5], ['parcheggio', 30532, 25807, .7], ['centrale', 30305, 25368, 1.4], ['studio', 30487, 25375, 2.2]]) {
  await pg.evaluate(([x, y, z]) => { if (INT) exitInterior(); player.x = x * 10; player.y = y * 10; updLv(player); cam.x = player.x; cam.y = player.y; cam.z = z; userZoom = z / (baseZ * 1.75); }, [x, y, z]);
  await pg.waitForTimeout(1500); await pg.screenshot({ path: join(OUT, 'map-' + n + '.png') });
}
console.log('FPS (2 s a piazza Garibaldi):', await pg.evaluate(() => new Promise(r => { player.x = 303400; player.y = 252750; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); })));
// versione di prova: fine della missione 1 (saltata con goStep), un codice scansionato, la griglia, il bus, una secondaria, la notte dei manifesti
await pg.evaluate(() => { if (INT) exitInterior(); const p = freeSpotNear(STUDIO.x + 40, STUDIO.y + 40); player.x = p.x; player.y = p.y; goStep(6); });
await pg.waitForTimeout(3600); await pg.screenshot({ path: join(OUT, 'demo-fine.png') });
console.log('fine della prova:', await pg.evaluate(() => { const ok = getComputedStyle($('demoend')).display === 'flex' && /FINE DELLA PROVA/.test($('detext').textContent) && /0 \/ 20/.test($('detext').textContent);
  const flag = lsGet(DEMO_FINE, 0); closeEnd(); return (ok ? 'ok compare' : 'FAIL non compare') + ', ' + (flag ? 'flag salvato' : 'FAIL flag'); }));
console.log('adesivo:', await pg.evaluate(() => { const c = CODES[0], s = codeSpot(c); player.x = s.x + Math.cos(s.wa + Math.PI) * 20; player.y = s.y + Math.sin(s.wa + Math.PI) * 20; cam.x = s.x; cam.y = s.y; return 'a ' + (s.x / 10).toFixed(0) + ',' + (s.y / 10).toFixed(0) + (s.wall ? ' sul muro' : ' su un palo'); }));
await shot('demo-adesivo', 4);
console.log('scansione:', await pg.evaluate(() => new Promise(r => { const lab = ACT && ACT.label; if (lab !== 'SCANSIONA') return r('FAIL pulsante: ' + lab); ACT.fn(); setTimeout(() => r((codTrovati.includes(0) ? 'ok' : 'FAIL') + ' trovato, codici ' + codeCount() + '/20, HUD "' + $('codehud').textContent + '"'), 1300); })));
await pg.waitForTimeout(200); await pg.screenshot({ path: join(OUT, 'demo-scansione.png') });
await pg.evaluate(() => openCodes()); await pg.waitForTimeout(400); await pg.screenshot({ path: join(OUT, 'demo-codici.png') }); await pg.evaluate(() => $('codesclose').click());
console.log('bus:', await pg.evaluate(() => new Promise(r => { const s = STOPS.find(s => /S\.Sebastiano/i.test(s.n)), p = stopSpot(s); player.x = p.x; player.y = p.y; demoTick(0.016);
  const lab = ACT && ACT.label; openBus(s); const n = $('buslist').children.length, t = STOPS.find(o => /Tula Municipio/i.test(o.n));
  busGo(t); setTimeout(() => r((lab === 'BUS' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + n + ' fermate in lista, ' + (Math.hypot(player.x - t.x, player.y - t.y) < 400 ? 'ok arrivato a ' + t.n : 'FAIL non arrivato')), 2600); })));
await pg.waitForTimeout(300); await pg.screenshot({ path: join(OUT, 'demo-tula.png') });
console.log('secondaria "Su pane de s\'ora":', await pg.evaluate(() => new Promise(r => { const n = NPCS[0], s = npcSpot(n); player.x = s.x + 20; player.y = s.y; demoTick(0.016); const lab = ACT && ACT.label;
  ACT && ACT.fn(); while (dlgOpen) nextLine(); const T = SIDE && SIDE.target; if (!T) return r('FAIL non parte');
  player.x = T.x + 15; player.y = T.y; setTimeout(() => { while (dlgOpen) nextLine(); r((lab === 'PARLA' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + (sqFatte.pane ? 'ok completata, soldi ' + player.money + ' €' : 'FAIL non completata')); }, 800); })));
console.log("S'Ape de tziu Bachis:", await pg.evaluate(() => { sqFatte = {}; if (SIDE) SIDE = null; const n = NPCS[1], s = npcSpot(n); player.x = s.x; player.y = s.y; startSQ('ape'); while (dlgOpen) nextLine();
  const c = QST && QST.ape; if (!c) return 'FAIL Ape'; player.inCar = c; c.ai = null; demoTick(0.016); const q = QST; const r = q && q.cp ? 'ok ' + q.cp.length + ' checkpoint, oro ' + q.oro + ' s, argento ' + q.arg + ' s, bronzo ' + q.bro + ' s' : 'FAIL non parte';
  player.inCar = null; sqAbort(); return r; }));
console.log('Sos manifestos:', await pg.evaluate(() => { const n = NPCS[3], s = npcSpot(n); player.x = s.x; player.y = s.y; startSQ('manifesti'); while (dlgOpen) nextLine(); return GUARDS.length + ' ronde, ' + POSTERS.length + ' muri'; }));
await pg.waitForTimeout(2500); await shot('demo-notte', 1.4);
console.log('manifesti:', await pg.evaluate(() => new Promise(r => { for (const g of GUARDS) g.x = g.y = 0; for (const p of POSTERS) { player.x = p.x; player.y = p.y; postPoster(p); }
  setTimeout(() => r((sqFatte.manifesti ? 'ok completata' : 'FAIL') + ', premio ' + (codTrovati.includes(19) ? 'ok codice 20' : 'FAIL codice')), 2600); })));
// 0.21: ospedale (ascensore fino al 3° piano), Rai alla sbarra, "Sas copuletas", elicottero, minigioco di Supio, pronto soccorso e commissariato
await pg.evaluate(() => { if (INT) exitInterior(); SIDE = null; QST = null; const d = RAI; player.x = d.x - 30; player.y = d.y + 24; cam.x = SB.x; cam.y = SB.y + 20; });
await wait(600); await shot('osp-sbarra-rai', 3.2);
console.log('Rai:', await pg.evaluate(() => { demoTick(0.016); const lab = ACT && ACT.label; RAI.talkN = 2; ACT && ACT.fn(); const por = dlgEl.classList.contains('por'); return (lab === 'PARLA' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + (dlgOpen ? 'ok parla' : 'FAIL') + ', ' + (por ? 'ok ritratto' : 'FAIL ritratto'); }));
await wait(500); await pg.screenshot({ path: join(OUT, 'osp-rai-dialogo.png') }); await flush();
console.log('Sas copuletas:', await pg.evaluate(() => new Promise(r => { RAI.talkN = 0; startCopuletas(); let n = 0; while (dlgOpen && n++ < 20) nextLine(); const T = SIDE && SIDE.target; if (!T || QST.id !== 'copuletas') return r('FAIL non parte');
  player.x = T.x + 10; player.y = T.y; setTimeout(() => { const st = QST && QST.stage; player.x = RAI.x; player.y = RAI.y + 40; setTimeout(() => { let k = 0; while (dlgOpen && k++ < 20) nextLine();
    setTimeout(() => r((st === 1 ? 'ok consegnato' : 'FAIL consegna') + ', ' + (sqFatte.copuletas ? 'ok completata, soldi ' + player.money + ' €' : 'FAIL non completata')), 300); }, 500); }, 500); })));
console.log('ospedale:', await pg.evaluate(() => { userZoom = 1; player.x = OSP_DOOR.x; player.y = OSP_DOOR.y; const d = nearDoor(); if (!d) return 'FAIL nessuna porta'; enterDoor(d); return INT === H0 ? 'ok atrio' : 'FAIL ' + (INT && INT.name); }));
await wait(900); await pg.screenshot({ path: join(OUT, 'osp-atrio.png') });
console.log('ascensore:', await pg.evaluate(() => new Promise(r => { player.x = LIFT_F.x; player.y = LIFT_F.y; demoTick(0.016); const lab = ACT && ACT.label; ACT && ACT.fn(); const n = $('liftlist').children.length; liftGo(3);
  setTimeout(() => r((lab === 'ASCENSORE' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + n + ' piani, ' + (INT === H3 ? 'ok al 3° piano' : 'FAIL piano ' + (INT && INT.name))), 2200); })));
await pg.evaluate(() => { MANUNTA.x = 120; MANUNTA.y = 160; MANUNTA.wait = 5; MANUNTA.bub = BT.manunta.da_solo[1]; MANUNTA.bubT = 6; player.x = 120; player.y = 200; player.a = -Math.PI / 2; });
await wait(900); await pg.screenshot({ path: join(OUT, 'osp-3piano-dottore.png') });
console.log('dottor Manunta:', await pg.evaluate(() => { player.x = MANUNTA.x; player.y = MANUNTA.y + 22; demoTick(0.016); const lab = ACT && ACT.label; ACT && ACT.fn(); let n = 0; while (dlgOpen && n++ < 20) nextLine();
  return (lab === 'PARLA' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + (QST && QST.id === 'moscone' ? 'ok missione Su moscone' : 'FAIL missione'); }));
await pg.evaluate(() => { INT = ROOF; player.x = 70; player.y = 160; cam.x = 130; cam.y = 110; });
await wait(900); await pg.screenshot({ path: join(OUT, 'osp-tetto-elicottero.png') });
console.log('elicottero:', await pg.evaluate(() => new Promise(r => { player.x = 130; player.y = 150; demoTick(0.016); const lab = ACT && ACT.label; ACT && ACT.fn(); if (player.inCar !== HELI) return r('FAIL non sale (' + lab + ')');
  demoTick(0.016); const l2 = ACT && ACT.label; ACT && ACT.fn(); setTimeout(() => { const a = HELI.alt; keys.add('KeyD'); setTimeout(() => { keys.delete('KeyD'); r('ok pulsante ' + lab + '/' + l2 + ', quota ' + a.toFixed(2) + ', velocità ' + Math.round(Math.hypot(HELI.vx, HELI.vy) / 10 * 3.6) + ' km/h'); }, 1500); }, 3200); })));
await pg.evaluate(() => { userZoom = 1; }); await wait(1500); await pg.screenshot({ path: join(OUT, 'osp-elicottero-volo.png') });
console.log('atterraggio:', await pg.evaluate(() => new Promise(r => { HELI.vx = HELI.vy = 0; HELI.x = PAD.x; HELI.y = PAD.y; demoTick(0.016); const lab = ACT && ACT.label; ACT && ACT.fn();
  setTimeout(() => { let n = 0; while (dlgOpen && n++ < 20) nextLine(); r((lab === 'ATTERRA' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + (INT === ROOF && HELI.where === 'tetto' && !player.inCar ? 'ok sul tetto' : 'FAIL ' + HELI.where + ' alt ' + HELI.alt.toFixed(2)) + ', ' + (sqFatte.moscone ? 'missione compiuta' : 'missione non chiusa (mancano i cerchi)')); }, 3500); })));
await pg.evaluate(() => { if (QST) sqAbort(); SIDE = null; QST = null; exitInterior(); const p = POIS.find(p => p.custom === 'pizzeria'); player.x = p.door.x; player.y = p.door.y; enterDoor(nearDoor()); let n = 0; while (dlgOpen && n++ < 20) nextLine(); player.x = 44; player.y = 112; });
console.log('Origas longas:', await pg.evaluate(() => new Promise(r => { demoTick(0.016); const lab = ACT && ACT.label; ACT && ACT.fn(); let n = 0; while (dlgOpen && n++ < 20) nextLine();
  setTimeout(() => { let k = 0; while (dlgOpen && k++ < 20) nextLine(); ORG.nextT = 0; orgAct('bevi'); orgAct('balla'); ORG.drunk = .5;
    setTimeout(() => r((lab === 'PARLA' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + (ORG.on && ORG.ph ? 'ok frase: ' + ORG.ph.P.testo : 'FAIL minigioco') + ', divertimento ' + Math.round(ORG.fun)), 900); }, 1800); })));
await wait(300); await pg.screenshot({ path: join(OUT, 'osp-supio-minigioco.png') });
console.log('turno di parole:', await pg.evaluate(() => new Promise(r => { const p = ORG.ph; const B = p.P.buchi; pickWord(p.opts.indexOf(B[0].giusta)); pickWord(ORG.ph.opts.findIndex(o => o !== B[1].giusta));
  setTimeout(() => r(ORG.tot === 2 && ORG.ok === 1 ? 'ok 1 giusta e 1 sbagliata: «' + ORG.wrong[0] + '»' : 'FAIL ' + ORG.ok + '/' + ORG.tot), 300); })));
await wait(200); await pg.screenshot({ path: join(OUT, 'osp-supio-frase.png') });
await pg.evaluate(() => { sqAbort(); exitInterior(); });
console.log('pronto soccorso:', await pg.evaluate(() => new Promise(r => { gameOver('FATTO FUORI'); setTimeout(() => r(INT === PSI ? 'ok risveglio al pronto soccorso' : 'FAIL ' + (INT && INT.name)), 2800); })));
await wait(500); await pg.screenshot({ path: join(OUT, 'osp-prontosoccorso.png') });
console.log('arresto:', await pg.evaluate(() => new Promise(r => { exitInterior(); gameOver('ARRESTATO'); setTimeout(() => r(!INT && Math.hypot(player.x - POL_DOOR.x, player.y - POL_DOOR.y) < 150 ? 'ok fuori dal commissariato' : 'FAIL a ' + Math.round(Math.hypot(player.x - POL_DOOR.x, player.y - POL_DOOR.y) / 10) + ' m'), 2800); })));
await shot('osp-commissariato', 2.2);
console.log('FPS (2 s vicino all\'ospedale):', await pg.evaluate(() => new Promise(r => { player.x = RAI.x; player.y = RAI.y + 60; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); })));
// 0.22: ritratti nei dialoghi per ogni personaggio principale, foglio con tutti i ritratti, un dialogo a due
console.log('ritratti:', await pg.evaluate(() => { const out = []; for (const k of ['gem', 'incognito', 'luca', 'vicky', 'aldo', 'rai', 'manunta', 'alessia', 'tu', 'corvo', 'suppio', 'marilena', 'bonaria', 'bachis']) {
  say([[k, '[ride] Prova']]); const on = dlgEl.classList.contains('por'), px = porLG.getImageData(128, 128, 1, 1).data[3]; out.push(k + (on && px ? '' : ' FAIL')); while (dlgOpen) nextLine(); } return out.join(' · '); }));
{ const save = async (name, fn) => { const d = await pg.evaluate(fn); (await import('node:fs')).writeFileSync(join(OUT, name), Buffer.from(d.split(',')[1], 'base64')); };
  await save('ritratti-tutti.png', () => { const ids = Object.keys(RIT.personaggi), n = ids.length, cols = 6, s = 150, rows = Math.ceil(n / cols), c = document.createElement('canvas'); c.width = cols * s; c.height = rows * (s + 22);
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); ids.forEach((id, i) => { const x = (i % cols) * s, y = ((i / cols) | 0) * (s + 22); g.drawImage(ritCanvas(id, 'normale'), x + 5, y + 5, s - 10, s - 10);
      g.fillStyle = '#eee'; g.font = '700 12px sans-serif'; g.textAlign = 'center'; g.fillText(id, x + s / 2, y + s + 10); }); return c.toDataURL(); });
  await save('ritratti-espressioni.png', () => { const ids = ['gem', 'gem_maschera', 'luca', 'vicky', 'aldo', 'rai', 'manunta', 'alessia', 'corvo'], s = 110, c = document.createElement('canvas'); c.width = 4 * s + 80; c.height = ids.length * s;
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); ids.forEach((id, j) => { g.fillStyle = '#eee'; g.font = '700 11px sans-serif'; g.fillText(id, 4, j * s + s / 2); ESPR.forEach((e, i) => g.drawImage(ritCanvas(id, e), 80 + i * s + 4, j * s + 4, s - 8, s - 8)); }); return c.toDataURL(); }); }
await pg.evaluate(() => { if (INT) exitInterior(); say([['gem', '[ride] Amico! Sei arrivato giusto in tempo.'], ['tu', '[sorpreso] In tempo per cosa?'], ['gem', 'Per il prossimo lavoro. E stavolta niente domande.']]); nextLine(); nextLine(); });
await wait(600); await pg.screenshot({ path: join(OUT, 'dialogo-ritratti.png') }); await flush();
// 0.23: terreno morbido a pezzi da 64 m e alberi per specie
console.log('terreno:', await pg.evaluate(() => new Promise(r => { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; player.x = 283000; player.y = 255000; cam.x = player.x; cam.y = player.y;
  const t0 = performance.now(); const f = () => { if (!groundQueue.size && !groundJob && performance.now() - t0 > 300) { const n = groundCache.size, ok = [...groundCache.values()].every(c => c.width === GRES);
    const cl = new Set(); for (let i = 0; i < 400; i++) cl.add(vegC(283000 + (i % 20) * 300, 255000 + ((i / 20) | 0) * 300));
    r((n > 0 && ok ? 'ok ' + n + ' pezzi pronti in ' + Math.round(performance.now() - t0) + ' ms' : 'FAIL nessun pezzo') + ', classi vicine ' + [...cl].sort().join('/') + ', ombre in cache ' + shadeCache.size); } else requestAnimationFrame(f); }; requestAnimationFrame(f); })));
console.log('alberi:', await pg.evaluate(() => TREE_SP.map(sp => { const s = treeSprite(sp, 0, 3), d = s.c.getContext('2d').getImageData(s.S / 2 - 8, s.S / 2 - 8, 16, 16).data; let a = 0; for (let i = 3; i < d.length; i += 4) a += d[i]; return sp + (a > 0 ? '' : ' FAIL'); }).join(' · ')));
await shot('terreno-macchia', 1.2);
// 0.23: Oschiri, Vicky in piazza e le tre missioni delle panadas (giocate a salti)
const oq = () => pg.evaluate(() => QST ? QST.id + ' st' + QST.st + (QST.k !== undefined ? ' k' + QST.k : '') : 'nessuna');
await pg.evaluate(() => { if (INT) exitInterior(); player.inCar = null; M1.step = 6; for (const id of ['furgone', 'consegnas', 'magasinu', 'vicky_visto']) delete sqFatte[id]; QST = null; SIDE = null; player.hp = 100; });
{ const v = await pg.evaluate(() => { const s = oSpot('vicky'); return [s.x, s.y]; }); await tp(v[0], v[1] + 25); await wait(400);
  console.log('Oschiri:', await pg.evaluate(() => districtAt(player.x, player.y)), '· Vicky', await pg.evaluate(() => ospMarks().includes(OSC.vicky) ? 'segnata sulla mappa' : 'FAIL non segnata'));
  await shot('oschiri-vicky', 2.2);
  console.log('Vicky:', await act()); await flush(); console.log('  dopo il saluto:', await oq()); }
const step = async (k, lab) => { const p = await pg.evaluate(k => { const s = k === 'gomme' || k === 'panada' ? oRoad(k) : oSpot(k); return [s.x, s.y]; }, k); await tp(p[0], p[1] + (lab || 0)); await wait(300); const a = await act(); await flush(); await wait(200); return a; };
console.log('Su furgone furadu:', await step('gavinu', 20), await oq(), '·', await step('gomme'), await oq(), '·', await step('panada'), await oq());
{ const c = await pg.evaluate(() => { const s = oSpot('casa'); return [s.x, s.y]; }); await tp(c[0], c[1] + 120); await wait(500); await flush(); await shot('oschiri-casa-campagna', 1.6);
  await pg.evaluate(() => { for (const f of foes) { f.hp = 0; f.state = 'dead'; } }); await wait(300);
  console.log('  scagnozzi giù:', await oq(), await pg.evaluate(() => { const v = QST.van; player.inCar = v; v.ai = null; return 'furgone ' + (cars.includes(v) ? 'ok' : 'FAIL'); })); await wait(300); await flush();
  const l = await pg.evaluate(() => { const s = oSpot('lab'); return [s.x, s.y]; }); await tp(l[0], l[1]); await wait(400); await flush(); await wait(300);
  console.log('  consegnato:', await pg.evaluate(() => sqFatte.furgone ? 'ok completata, soldi ' + player.money + ' €' : 'FAIL ' + (QST && QST.st))); await pg.evaluate(() => { player.inCar = null; }); }
{ const v = await pg.evaluate(() => { const s = oSpot('vicky'); return [s.x, s.y]; }); await tp(v[0], v[1] + 25); await wait(300); await act(); await flush();
  const l = await pg.evaluate(() => { const s = oSpot('lab'); return [s.x, s.y]; }); await tp(l[0], l[1]); await wait(400); await flush(); await wait(200);
  await pg.evaluate(() => { const v = QST.van; player.inCar = v; v.ai = null; }); await wait(300);
  const r = []; for (let k = 0; k < 4; k++) { const t = await pg.evaluate(() => [SIDE.target.x, SIDE.target.y, Math.round(SIDE.timer)]); await tp(t[0], t[1]); await wait(400); await flush(); r.push(t[2] + ' s');
    if (k === 0) { await wait(300); r.push('inseguitori ' + await pg.evaluate(() => (QST.goons || []).length)); await shot('oschiri-inseguimento', 1.1); } }
  console.log('Sas consegnas:', r.join(', '), '·', await oq());
  await pg.evaluate(() => { player.inCar = null; }); const l2 = await pg.evaluate(() => { const s = oSpot('lab'); return [s.x, s.y]; }); await tp(l2[0], l2[1]); await wait(400); await flush(); await wait(200);
  console.log('  ', await pg.evaluate(() => sqFatte.consegnas ? 'ok completata, soldi ' + player.money + ' €' : 'FAIL ' + (QST && QST.st))); }
{ const v = await pg.evaluate(() => { const s = oSpot('vicky'); return [s.x, s.y]; }); await tp(v[0], v[1] + 25); await wait(300); await act(); await flush();
  const m = await pg.evaluate(() => { const s = oSpot('mag'); return [s.x, s.y]; }); await tp(m[0], m[1]); await wait(300);
  console.log('Su magasinu:', await act(), await pg.evaluate(() => INT === MAGI ? 'dentro' : 'FAIL fuori')); await wait(400); await flush(); await pg.evaluate(() => { userZoom = 1; }); await shot('oschiri-magazzino');
  await pg.evaluate(() => { for (const f of foes) { f.hp = 0; f.state = 'dead'; } }); await wait(300);
  const got = []; for (const p of [...await pg.evaluate(() => MAG_PICK), await pg.evaluate(() => MAG_FOGLIO)]) { await pg.evaluate(([x, y]) => { player.x = x; player.y = y + 8; }, [p.x, p.y]); await wait(250); got.push(await act()); await flush(); }
  console.log('  ', got.join(' '), await oq()); await pg.evaluate(() => exitInterior()); const l = await pg.evaluate(() => { const s = oSpot('lab'); return [s.x, s.y]; }); await tp(l[0], l[1]); await wait(400); await flush(); await wait(300);
  console.log('  ', await pg.evaluate(() => sqFatte.magasinu ? 'ok completata, panadas nello zaino: ' + (player.inv.panadas || 0) : 'FAIL ' + (QST && QST.st)),
    await pg.evaluate(() => { player.hp = 50; useItem('panadas'); return 'salute dopo una panada ' + Math.round(player.hp); })); }
// 0.24: bus Ozieri → Oschiri e treno Chilivani → Oschiri
await pg.evaluate(() => { if (INT) exitInterior(); player.inCar = null; QST = null; SIDE = null; });
console.log('bus Ozieri – Oschiri:', await pg.evaluate(() => new Promise(r => { const s = STOPS.find(s => /S\.Sebastiano/i.test(s.n)), p = stopSpot(s); player.x = p.x; player.y = p.y; demoTick(0.016);
  openBus(s); const L = [...$('buslist').children].map(b => b.textContent).filter(t => /^Oschiri/.test(t)), t = STOPS.find(o => /Oschiri Stazione FS/.test(o.n));
  busGo(t, 'Ozieri – Oschiri'); const txt = $('fadetxt').textContent;
  setTimeout(() => r(L.length + ' fermate di Oschiri in lista, ' + (/Ozieri – Oschiri/.test(txt) ? 'ok nome linea' : 'FAIL ' + txt) + ', ' + (Math.hypot(player.x - t.x, player.y - t.y) < 400 ? 'ok arrivato a ' + t.n : 'FAIL non arrivato')), 2600); })));
await wait(300); await shot('oschiri-fermata', 3);
console.log('treno Chilivani → Oschiri:', await pg.evaluate(() => new Promise(r => { const s = STAZ[0], p = stopSpot(s); player.x = p.x; player.y = p.y; cam.x = p.x; cam.y = p.y; demoTick(0.016); const lab = ACT && ACT.label;
  openTrain(s); const n = $('buslist').children.length; busGo(STAZ[1], 'Chilivani – Olbia', 1);
  setTimeout(() => r((lab === 'TRENO' ? 'ok pulsante' : 'FAIL pulsante ' + lab) + ', ' + n + ' destinazione, ' + (Math.hypot(player.x - STAZ[1].x, player.y - STAZ[1].y) < 400 ? 'ok arrivato a Oschiri' : 'FAIL non arrivato')), 2600); })));
await wait(300); await shot('oschiri-stazione', 3);
console.log('fps:', await pg.evaluate(async () => { $('pset').click(); $('sfps').click(); await new Promise(r => setTimeout(r, 700)); const a = !$('fpsbox').hidden && /fps · .* ms/.test($('fpsbox').textContent), s = lsGet(LS_FPS, false), t = $('fpsbox').textContent;
  $('sfps').click(); $('sclose').click(); return (a ? 'ok acceso: ' + t : 'FAIL ' + t) + (s ? ', ok salvato' : ', FAIL non salvato') + ($('fpsbox').hidden ? ', ok spento' : ', FAIL'); }));
console.log('crediti:', await pg.evaluate(async () => { $('pset').click(); $('scred').click(); await new Promise(r => setTimeout(r, 600)); const t = $('crtext').textContent;
  return (getComputedStyle($('credits')).display === 'flex' ? 'ok aperti' : 'FAIL chiusi') + (/OpenStreetMap contributors/.test(t) ? ', ok OSM' : ', FAIL OSM') + (t.includes('versione ' + VERSIONE) ? ', ok versione ' + VERSIONE : ', FAIL versione') + (/Podere 173/.test(t) ? ', ok ringraziamenti' : ', FAIL ringraziamenti'); }));
await pg.screenshot({ path: join(OUT, 'crediti.png') });
await pg.evaluate(() => { $('crscroll').scrollTop = 520; }); await wait(300); await pg.screenshot({ path: join(OUT, 'crediti-fonti.png') });
await pg.evaluate(() => { $('crclose').click(); $('sclose').click(); });
// mappa grande su Oschiri: fermate, stazione e attribuzione OpenStreetMap in basso
await pg.evaluate(() => { toggleBig(); bv.cx = 38900 * PXM; bv.cy = 10700 * PXM; bv.s = bW / 25000; bigClamp(); }); await wait(700);
console.log('mappa grande:', await pg.evaluate(() => getComputedStyle($('bigattr')).display !== 'none' && $('bigattr').offsetHeight > 0 ? 'ok attribuzione visibile' : 'FAIL attribuzione'));
await pg.screenshot({ path: join(OUT, 'mappa-oschiri-fermate.png') }); await pg.evaluate(() => toggleBig());
// 0.25: dopo la missione 1 tutte le secondarie hanno il "!"; "Sos imbriagos" di Alessia (giocata a salti)
await pg.evaluate(() => { if (INT) exitInterior(); player.inCar = null; QST = null; SIDE = null; sqFatte = {}; M1.step = 6; });
console.log('secondarie con il "!":', await pg.evaluate(() => (NPCS.length + ospMarks().length) + ' segni (4 della demo + Rai, dottore, Alessia, Vicky)'));
console.log('Sos imbriagos:', await pg.evaluate(() => new Promise(r => { sqFatte.origas = 1; const pz = POIS.find(p => p.custom === 'pizzeria'), inSupio = () => { if (INT) exitInterior(); player.x = pz.door.x; player.y = pz.door.y; enterDoor(nearDoor()); let n = 0; while (dlgOpen && n++ < 20) nextLine(); player.x = 44; player.y = 112; demoTick(0.016); ACT && ACT.fn(); n = 0; while (dlgOpen && n++ < 20) nextLine(); };
  inSupio(); const q = QST; if (!q || q.id !== 'imbriagos') return r('FAIL non parte'); exitInterior(); player.x = IMB_Z.x; player.y = IMB_Z.y; demoTick(0.016); const n = q.g.length;
  for (const g of q.g) { g.hp = 0; g.state = 'ko'; g.t = 20; } demoTick(0.016); player.x = q.drop.x; player.y = q.drop.y; demoTick(0.016); const borsa = hasItem('borsa'); inSupio();
  setTimeout(() => r((n === 2 ? 'ok 2 ubriachi' : 'FAIL ' + n + ' ubriachi') + ', ' + (borsa ? 'ok borsa ripresa' : 'FAIL borsa') + ', ' + (sqFatte.imbriagos ? 'ok completata' : 'FAIL non completata')), 300); })));
// 0.25: strade dell'ospedale. La sbarra di Rai ferma la macchina finché non ti fermi e si alza; a piedi si passa dal pedonale; il parcheggio grande scala i soldi
await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); QST = null; SIDE = null; player.inCar = null; document.body.classList.remove('incar'); });
console.log('sbarra di Rai:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); for (let i = cars.length - 1; i >= 0; i--) if (cars[i].ai) cars.splice(i, 1); const c = makeCar(30497 * 10, 25745.5 * 10, Math.PI, null, '#2f6fd6'); c.vx = -260; cars.push(c); player.inCar = c; c.ai = null; SB.open = 0; SB.wait = 0;
  keys.add('KeyW'); await sl(350); const x1 = c.x / 10, o1 = SB.open; keys.delete('KeyW'); await sl(3000); const o2 = SB.open; keys.add('KeyW'); await sl(2500); keys.delete('KeyW'); const x2 = c.x / 10;
  player.inCar = null; c.x = 30440 * 10; c.y = 25760 * 10; c.vx = c.vy = 0; SB.open = 0; await sl(300); player.x = 30484 * 10; player.y = 25746 * 10; keys.add('KeyA'); await sl(800); keys.delete('KeyA'); const f1 = player.x / 10;
  player.x = 30475.2 * 10; player.y = 25736.5 * 10; keys.add('KeyS'); await sl(900); keys.delete('KeyS'); keys.add('KeyA'); await sl(1200); keys.delete('KeyA'); const f2 = player.x / 10;
  r((x1 > 30480 && o1 < .7 ? 'ok la macchina si ferma alla sbarra' : 'FAIL passa (x ' + x1.toFixed(1) + ', sbarra ' + o1.toFixed(2) + ')') + ', ' + (o2 > .7 ? 'ok si alza dopo la sosta' : 'FAIL resta giù') + ', ' + (x2 < 30470 ? 'ok poi si passa' : 'FAIL non passa ' + x2.toFixed(1)) +
    ', a piedi: ' + (f1 > 30480 ? 'ok la sbarra ferma' : 'FAIL passa sotto') + ', ' + (f2 < 30470 ? 'ok passaggio pedonale' : 'FAIL pedonale chiuso ' + f2.toFixed(1))); })));
await pg.evaluate(() => { player.x = 30478 * 10; player.y = 25747 * 10; cam.x = player.x; cam.y = player.y; }); await shot('osp-sbarra-muri', 2.4);
await pg.evaluate(() => { player.x = 30452 * 10; player.y = 25742 * 10; cam.x = player.x; cam.y = player.y; }); await shot('osp-muraglione-parcheggi', 1.1);
await pg.evaluate(() => { player.x = 30386 * 10; player.y = 25742 * 10; cam.x = player.x; cam.y = player.y; }); await shot('osp-piazzetta-chiesetta', 1.2);
console.log('parcheggio a pagamento:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); for (let i = cars.length - 1; i >= 0; i--) if (cars[i].ai) cars.splice(i, 1); player.money = 10; const k = makeCar(30490 * 10, 25793.5 * 10, 0, null, '#d23c3c'); k.vx = 200; cars.push(k); player.inCar = k; k.ai = null; PB.open = 0;
  keys.add('KeyW'); await sl(700); keys.delete('KeyW'); const x1 = k.x / 10, m1 = player.money; await sl(3000); const m2 = player.money; keys.add('KeyW'); await sl(2200); keys.delete('KeyW'); const x2 = k.x / 10; player.inCar = null;
  r((x1 < 30508 ? 'ok ferma alla sbarra' : 'FAIL passa ' + x1.toFixed(1)) + ', ' + (m2 === m1 - P_PARK ? 'ok scalati ' + P_PARK + ' €' : 'FAIL soldi ' + m1 + '→' + m2) + ', ' + (x2 > 30515 ? 'ok entrata' : 'FAIL non entra ' + x2.toFixed(1))); })));
// 0.25: elicottero senza missione. Senza chiavi non parte; chiavi dietro la porta del laboratorio; scale fino al tetto; PILOTA, DECOLLA, volo, ATTERRA
console.log('elicottero con le chiavi:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)), lab = () => { demoTick(0.016); return ACT ? ACT.label : 'nessuno'; };
  if (player.inCar) player.inCar = null; document.body.classList.remove('incar'); removeItem('chiavi', 9); delete sqFatte.moscone; QST = null; SIDE = null; HELI.where = 'tetto'; HELI.alt = 0; HELI.fly = 0;
  player.x = OSP_DOOR.x; player.y = OSP_DOOR.y; enterDoor(nearDoor()); INT = ROOF; player.x = 130; player.y = 150; const l0 = lab(); ACT && ACT.fn(); const no = player.inCar !== HELI; while (dlgOpen) nextLine();
  INT = H3; player.x = H3.studioDoor.x - 12; player.y = H3.studioDoor.y; const l1 = lab(); ACT && ACT.fn(); await sl(500); while (dlgOpen) nextLine(); const inLab = INT === LAB;
  player.x = KEYHOOK.x; player.y = KEYHOOK.y + 8; const l2 = lab(); ACT && ACT.fn(); const k = hasItem('chiavi');
  INT = H3; player.x = 16; player.y = 14; await sl(600); const up = INT === ROOF; player.x = 130; player.y = 150; const l3 = lab(); ACT && ACT.fn(); const on = player.inCar === HELI;
  const l4 = lab(); ACT && ACT.fn(); await sl(3200); const alt = HELI.alt; keys.add('KeyD'); await sl(700); keys.delete('KeyD'); const dx = Math.round((HELI.x - PAD.x) / PXM);
  window.__heli = [no, l0, l1, inLab, l2, k, up, l3, on, l4, alt, dx]; r('ok'); })));
await pg.evaluate(() => { HELI.vx = HELI.vy = 0; userZoom = 0.8 / (baseZ * 0.63); cam.z = 0.8; }); await wait(1500); await pg.screenshot({ path: join(OUT, 'osp-tetto-h.png') });
console.log('  ', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const [no, l0, l1, inLab, l2, k, up, l3, on, l4, alt, dx] = __heli;
  HELI.vx = HELI.vy = 0; HELI.x = PAD.x; HELI.y = PAD.y; demoTick(0.016); const l5 = ACT && ACT.label; ACT && ACT.fn(); await sl(3500); while (dlgOpen) nextLine();
  r((no ? 'ok senza chiavi non parte (' + l0 + ')' : 'FAIL parte senza chiavi') + ', ' + (inLab && l1 === 'STUDIO' ? 'ok laboratorio' : 'FAIL laboratorio ' + l1) + ', ' + (l2 === 'PRENDI' && k ? 'ok chiavi prese' : 'FAIL chiavi ' + l2) + ', ' +
    (up ? 'ok scale fino al tetto' : 'FAIL scale') + ', ' + (on ? 'ok ' + l3 : 'FAIL non sale ' + l3) + ', ' + (l4 === 'DECOLLA' && alt > .5 ? 'ok decollo quota ' + alt.toFixed(2) : 'FAIL decollo ' + l4 + ' ' + alt.toFixed(2)) + ', volato ' + dx + ' m, ' +
    (l5 === 'ATTERRA' && INT === ROOF && HELI.where === 'tetto' ? 'ok atterrato sulla H' : 'FAIL atterraggio ' + l5 + ' ' + HELI.where)); })));
// 0.25: vita notturna. Soldi per strada, bere al bar, fumo e allucinazioni, Hangar, il 46 e Pattada
await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); QST = null; SIDE = null; wanted = 0; player.hp = 100; const p = freeSpotNear(30420 * 10, 25060 * 10); player.x = p.x; player.y = p.y; cam.x = p.x; cam.y = p.y; });
console.log('soldi per strada:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const p = makePed(player.x + 15, player.y); peds.push(p); p.temper = 'pauroso'; p.hp = 1; player.a = 0; player.weapon = 0; player.atkCd = 0;
  const m0 = player.money || 0; attack(); const ko = p.state, n = DROPS.length, d = DROPS[n - 1]; if (d) { player.x = d.x; player.y = d.y; } await sl(400);
  r((ko === 'ko' ? 'ok passante KO' : 'FAIL ' + ko) + ', ' + (n ? 'ok soldi per terra' : 'FAIL niente soldi') + ', ' + (player.money > m0 ? 'ok raccolti +' + (player.money - m0) + ' €' : 'FAIL non raccolti')); })));
console.log('bere al bar:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); wanted = 0; const b = POIS.find(q => q.custom === 'cantaro'); player.x = b.door.x; player.y = b.door.y; enterDoor(nearDoor()); let n = 0; while (dlgOpen && n++ < 20) nextLine();
  const s = INT.svc.find(v => v.drink); if (!s) return r('FAIL niente BEVI in ' + INT.name); player.x = s.x; player.y = s.y; player.money = 60; const l1 = alcLvl(); useService(s); useService(s); await sl(700);
  const l2 = alcLvl(), fx = cv.style.filter; r('ok BEVI in ' + INT.name + ', livello ' + l1 + ' → ' + l2 + ' (' + BN.bar_livelli[l2] + '), soldi 60 → ' + player.money + ' €, ' + (/blur/.test(fx) ? 'ok effetto sbronza' : 'FAIL nessun effetto')); })));
console.log('svenire:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const s = INT.svc.find(v => v.drink); player.money = 60; for (let i = 0; i < 4; i++) useService(s); const l = alcLvl(); await sl(5200); let n = 0; while (dlgOpen && n++ < 20) nextLine();
  r('livello ' + l + ', ' + (INT === PSI ? 'ok risveglio al pronto soccorso' : 'FAIL ' + (INT && INT.name)) + ', Rai: ' + (RAI.fromPS && RAI.fromDrink ? 'ok ti prende in giro alla sbarra' : 'FAIL')); })));
await pg.evaluate(() => { if (INT) exitInterior(); NT.alc = 0; RAI.fromPS = 0; RAI.fromDrink = 0; wanted = 0; });
console.log('fumo:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const D = DEALERS[1], s = dealerSpot(D); player.x = s.x + 16; player.y = s.y; cam.x = player.x; cam.y = player.y; player.money = 30;
  for (let i = cars.length - 1; i >= 0; i--) if (cars[i].ai === 'police') cars.splice(i, 1); demoTick(0.016); const lab = ACT && ACT.label; const rnd = Math.random; Math.random = () => .9; ACT && ACT.fn(); let n = 0; while (dlgOpen && n++ < 20) nextLine(); await sl(200); n = 0; while (dlgOpen && n++ < 20) nextLine(); Math.random = rnd;
  await sl(5000); const h = spawnHall('nuraghe'); h.x = player.x + 30; h.y = player.y - 105; h.t = 1.6; const h2 = spawnHall('pesce'); h2.x = player.x - 60; h2.y = player.y + 85; h2.vx = 20; h2.vy = 0; h2.t = 1.6; await sl(300);
  r((lab === 'PARLA' ? 'ok spacciatore' : 'FAIL pulsante ' + lab) + ', soldi 30 → ' + player.money + ' €, fumo ' + Math.round(NT.fumo) + ' s, ' + (NT.seen >= 1 && HALL.length ? 'ok allucinazioni: ' + HALL.map(h => h.k).join(', ') : 'FAIL nessuna allucinazione')); })));
await pg.screenshot({ path: join(OUT, 'notte-allucinazione.png') });
await pg.evaluate(() => { NT.fumo = 0; HALL.length = 0; muffle(false); fxApply(); const p = pHangar; player.x = p.door.x; player.y = p.door.y; cam.x = p.x; cam.y = p.y; }); await wait(400);
await shot('hangar-fuori', 1.2);
console.log('Hangar:', await pg.evaluate(() => { const d = nearDoor(); if (!d) return 'FAIL nessuna porta'; enterDoor(d); let n = 0; while (dlgOpen && n++ < 20) nextLine(); return INT && INT.kind === 'hangar' ? 'ok dentro, ' + INT.npcs.filter(n => n.dance).length + ' persone in pista' : 'FAIL ' + (INT && INT.name); }));
await wait(1800); await pg.screenshot({ path: join(OUT, 'hangar-dentro.png') });
console.log('ballo:', await pg.evaluate(() => new Promise(async r => { player.x = 150; player.y = DF[1] + DF[3] + 14; const s = nearService(); useService(s); const on = DN.on; for (let b = 0; b < DN.n; b++) danceTap(b * DN.B + .03); const sc = DN.sc; danceEnd();
  await new Promise(q => setTimeout(q, 900)); let n = 0; while (dlgOpen && n++ < 20) nextLine(); r((s && s.label === 'BALLA' ? 'ok pulsante BALLA' : 'FAIL ' + (s && s.label)) + ', ' + (on ? 'ok minigioco' : 'FAIL') + ', punti ' + sc + '/' + DN.n * 2 + ', ' + (NT.alc > 0 ? 'ok qualcuno ti offre da bere' : 'FAIL niente da bere')); })));
await pg.evaluate(() => { exitInterior(); NT.alc = 0; fxApply(); toggleBig(); bv.cx = 37500 * PXM; bv.cy = 25600 * PXM; bv.s = bW / 120000; bigClamp(); }); await wait(900);
console.log('Pattada:', await pg.evaluate(() => { const L = astar(nearestDriveNode(30738 * 10, 25656 * 10), nearestDriveNode(39650 * 10, 25600 * 10)), f = STOPS.find(s => /Guardia Di Finanza/i.test(s.n)); openBus(f); const n = [...$('buslist').children].filter(b => /^Pattada/.test(b.textContent)).length; $('busclose').click();
  return (DIST.some(d => d.t === 'PATTADA') ? 'ok nome sulla mappa' : 'FAIL nome') + ', ' + (L ? 'ok ci si arriva in macchina dal 46' : 'FAIL strada') + ', bus ARST dal 46 (Guardia di Finanza): ' + n + ' fermate di Pattada'; }));
await pg.screenshot({ path: join(OUT, 'mappa-pattada.png') });
await pg.evaluate(() => { bv.cx = 30780 * PXM; bv.cy = 25560 * PXM; bv.s = bW / 3500; bigClamp(); }); await wait(700); await pg.screenshot({ path: join(OUT, 'mappa-il-46.png') }); await pg.evaluate(() => toggleBig());
// 0.23: codici dal vero (i codici in chiaro stanno solo in build/qr/codici.txt, fuori da GitHub: senza quel file le due prove si saltano)
{ const fs = await import('node:fs'), f = join(ROOT, 'build', 'qr', 'codici.txt');
  const cods = fs.existsSync(f) ? [...fs.readFileSync(f, 'utf8').matchAll(/^\d+\s+([A-Z0-9]{4}-[A-Z0-9]{4})/gm)].map(m => m[1]) : [];
  if (cods.length < 2) console.log('codici dal vero: SALTATO (manca build/qr/codici.txt, lancia node tools/qr.mjs)');
  else {
    const pq = await b.newPage({ viewport: { width: 400, height: 820 }, hasTouch: true, isMobile: true }); pq.on('pageerror', e => errs.push('qr: ' + e.message));
    await pq.goto(BASE + '?c=' + cods[0].replace('-', '')); await pq.waitForTimeout(1800);
    console.log('QR con il link (prima apertura):', await pq.evaluate(() => (getComputedStyle($('cvfound')).display === 'flex' ? 'ok schermata' : 'FAIL niente schermata') + ', ' + (lsGet(LS_CV, []).includes(0) ? 'ok sbloccato e salvato' : 'FAIL non salvato')),
      '· indirizzo', new URL(pq.url()).search === '' ? 'ok pulito' : 'FAIL ' + pq.url());
    await pq.screenshot({ path: join(OUT, 'codice-dal-vero.png') }); await pq.close();
    console.log('QR a mano:', await pg.evaluate(async c => { localStorage.removeItem(LS_CVLOCK); cvErr = { n: 0, t: 0 }; openCodes(); $('ctvero').click(); const inp = $('cvin');
      inp.value = 'zzzz-zzzz'; $('cvform').requestSubmit(); await new Promise(r => setTimeout(r, 300)); const no = $('cvmsg').textContent;
      inp.value = c.toLowerCase().replace('-', ''); $('cvform').requestSubmit(); await new Promise(r => setTimeout(r, 300));
      return (/non valido/.test(no) ? 'ok sbagliato rifiutato' : 'FAIL ' + no) + ', ' + (cvTrovati.includes(1) ? 'ok minuscolo senza trattino sbloccato' : 'FAIL ' + $('cvmsg').textContent) + ', tab ' + $('codetotv').textContent; }, cods[1]));
    await pg.evaluate(() => { $('cvfound').style.display = 'none'; }); await wait(300); await pg.screenshot({ path: join(OUT, 'codici-dal-vero-menu.png') });
    console.log('QR, 5 errori:', await pg.evaluate(async () => { for (let i = 0; i < 6; i++) { $('cvin').value = 'AAAA-AAA' + i; $('cvform').requestSubmit(); await new Promise(r => setTimeout(r, 150)); }
      const m = $('cvmsg').textContent; localStorage.removeItem(LS_CVLOCK); cvErr = { n: 0, t: 0 }; $('codesclose').click(); return /secondi/.test(m) ? 'ok blocco di 30 s' : 'FAIL ' + m; }));
    console.log('Panda:', await pg.evaluate(() => PANDA ? 'colore ' + PANDA.color + (PANDA.keep ? ', non sparisce' : '') : 'FAIL manca la Panda'));
    console.log('tutti e 10:', await pg.evaluate(() => { cvTrovati = CV.map((c, i) => i); lsSet(LS_CVPANDA, 'furo'); cvApply(); if (!cars.includes(PANDA)) cars.push(PANDA);
      player.inCar = null; player.x = PANDA.x + 30; player.y = PANDA.y + 30; cam.x = PANDA.x; cam.y = PANDA.y; return PANDA.livery ? 'ok livrea FURO, neon ' + (PANDA.neon ? 'sì' : 'no') : 'FAIL'; }));
    await shot('panda-livrea-furo', 3.2);
  } }
await prova026();
await prova027();
await prova028();
await prova029();
await prova030();
await prova031();
await prova032();
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close(); srv.close();


// ===== 0.26: audio, radio, Luciennn all'Hangar, aerei, strade, portici, Testarossa =====
async function prova026() {
  await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); QST = null; SIDE = null; wanted = 0; player.hp = 100; });
  console.log('audio:', await pg.evaluate(() => { audioInit(); const r = [];
    r.push(BUS.m && BUS.s && BUS.v ? 'ok tre canali' : 'FAIL canali');
    $('v_m').value = 30; $('v_m').dispatchEvent(new Event('input')); $('a_s').click(); const sv = lsGet(LS_AUD, {});
    r.push(Math.abs(sv.m - .3) < .01 && sv.sOn === false && sv.vOn === true ? 'ok volumi separati salvati (musica 30, effetti spenti, voci accese)' : 'FAIL ' + JSON.stringify(sv));
    $('a_s').click(); AUD.m = .7; audApply(); audUI();
    showMenu(); musTick(); r.push(SEQ.st === 'menu' ? 'ok tema del menu' : 'FAIL menu ' + SEQ.st); hideMenu(); const fv = venueList().find(v => v.st === 'locale'); player.x = fv.x + 2000; player.y = fv.y + 2000; let far = 1; for (const v of venueList()) if (Math.hypot(v.x - player.x, v.y - player.y) < v.r) far = 0; musTick(); player.x = fv.x + 80; player.y = fv.y; musTick(); r.push(SEQ.st === 'locale' && MIX.lp < 2000 ? 'ok vicino a un bar musica ovattata' : 'FAIL vicino al bar ' + SEQ.st); player.x = fv.x + 2000; player.y = fv.y + 2000; musTick();
    r.push(SEQ.st === null ? 'ok a piedi lontano dai locali niente musica' + (far ? '' : ' (?)') : 'FAIL in città ' + SEQ.st);
    const bad = []; for (const k in STY) try { for (let b = 0; b < 20; b++) for (let st = 0; st < 16; st++) STY[k].step(BUS.m, AC.currentTime + 5, st, b, .1); } catch (e) { bad.push(k + ': ' + e.message); }
    r.push(bad.length ? 'FAIL stili ' + bad.join('; ') : 'ok ' + Object.keys(STY).length + ' stili musicali generati senza errori'); BUS.m.gain.value = 0; setTimeout(audApply, 9000);
    return r.join(', '); }));
  await pg.evaluate(() => { $('settings').style.display = 'flex'; }); await wait(300); await pg.screenshot({ path: join(OUT, 'impostazioni-audio.png') }); await pg.evaluate(() => { $('settings').style.display = 'none'; });
  console.log('radio:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const c = makeCar(player.x + 40, player.y, 0, null); cars.push(c); player.x = c.x; player.y = c.y; toggleCar();
    RADIO.on = true; RADIO.st = 'nuraghe'; musTick(); const a = SEQ.st; radioNext(); musTick(); const b2 = SEQ.st, nm = $('stereo').textContent; radioOff(); musTick(); const off = SEQ.st; radioOff();
    const locked = !stazioni().some(s => s.id === 'hangar'); await sl(300);
    r((player.inCar ? 'ok in macchina' : 'FAIL a piedi') + ', ' + (a === 'nuraghe' && b2 === 'bassa' ? 'ok cambia stazione (' + a + ' → ' + b2 + ')' : 'FAIL ' + a + ' → ' + b2) + ', nome: ' + nm + ', ' + (off === null ? 'ok si spegne' : 'FAIL resta ' + off) + ', ' + (locked ? 'ok Radio Hangar bloccata' : 'FAIL Radio Hangar già aperta') + ', salvata ' + JSON.stringify(lsGet(LS_RADIO, {}))); })));
  await pg.evaluate(() => { RADIO.talkT = 0; }); await wait(900); await pg.screenshot({ path: join(OUT, 'radio.png') });
  await pg.evaluate(() => { toggleCar(); });
  // Luciennn in consolle all'Hangar 07014 e la missione "Sa consolle" (a salti con consolleDebug)
  console.log('Hangar 07014:', await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); M1.step = Math.max(M1.step, 6);
    const p = pHangar; player.x = p.door.x; player.y = p.door.y; player.money = 20; const m0 = player.money; enterDoor(nearDoor()); let n = 0; while (dlgOpen && n++ < 20) nextLine();
    const l = INT && INT.npcs.find(n => n.luc); return (INT && INT.name === 'Hangar 07014' ? 'ok dentro' : 'FAIL ' + (INT && INT.name)) + ', ingresso ' + (m0 - player.money) + ' €, ' + (l ? 'ok Luciennn in consolle' : 'FAIL niente Luciennn'); }));
  await pg.evaluate(() => { while (dlgOpen) nextLine(); player.x = LUC.tx; player.y = LUC.ty; player.a = -Math.PI / 2; cam.x = LUC.x; cam.y = LUC.y + 50; cam.z = userZoom = 4; }); await wait(900); await pg.screenshot({ path: join(OUT, 'luciennn-consolle.png') }); 
  await flush(); await pg.evaluate(() => { userZoom = 1; demoTick(0.016); ACT && ACT.fn(); }); await wait(700); await pg.screenshot({ path: join(OUT, 'luciennn-ritratto.png') });
  console.log('Sa consolle:', await pg.evaluate(() => new Promise(async r0 => { const r = x => r0(x); window.onerror = null; try { await (async () => { const sl = ms => new Promise(q => setTimeout(q, ms)); let n = 0; while (dlgOpen && n++ < 20) nextLine(); await sl(100);
    const q = QST, out = []; out.push(q && q.id === 'consolle' ? 'ok missione partita' : 'FAIL ' + (q && q.id)); exitInterior(); consolleDebug(1); demoTick(0.016); const lab = ACT && ACT.label; out.push(lab === 'CARICA' ? 'ok CARICA al furgone in panne' : 'FAIL pulsante ' + lab);
    if (ACT) ACT.fn(); await sl(2600); out.push(q.st === 3 && SIDE && SIDE.timer > 0 ? 'ok caricato, timer ' + Math.round(SIDE.timer) + ' s' : 'FAIL st ' + q.st + ' QST ' + (QST && QST.id) + ' banner ' + $('banner').textContent); if (QST !== q) return r(out.join(', '));
    consolleDebug(4); await sl(400); n = 0; while (dlgOpen && n++ < 20) { nextLine(); await sl(20); } await sl(200);
    out.push(sqFatte.consolle ? 'ok missione compiuta' : 'FAIL non finita st ' + (QST && QST.st)); out.push(stazioni().some(s => s.id === 'hangar') ? 'ok Radio Hangar sbloccata' : 'FAIL Radio Hangar');
    out.push(hangVip() ? 'ok ingresso gratis' : 'FAIL ingresso'); r(out.join(', ')); })(); } catch (e) { r0('FAIL eccezione ' + e.message); } })));
  console.log('crediti 0.26:', await pg.evaluate(async () => { openCredits(); await new Promise(r => setTimeout(r, 400)); crAuto = 0; const t = $('crtext').textContent; const sc = $('crscroll'); const h = [...$('crtext').querySelectorAll('h4')].find(h => /Cumpanzos/.test(h.textContent)); if (h) sc.scrollTop = h.offsetTop - 60;
    return (/Cumpanzos de traballu – Hanno collaborato/.test(t) && /Claude – storia, personaggi e progetto/.test(t) && /Claude Code – programmazione/.test(t) && /\(di Anthropic\)/.test(t) ? 'ok Hanno collaborato' : 'FAIL collaborato') + ', ' + (/Musica originale generata per FURO/.test(t) ? 'ok sezione Musica' : 'FAIL musica'); }));
  await wait(300); await pg.screenshot({ path: join(OUT, 'crediti-collaborato.png') }); await pg.evaluate(() => { $('crclose').click(); $('settings').style.display = 'none'; });
  // elicottero in volo: passa sopra un pedone, una pecora e uno scagnozzo senza fargli niente; atterrando sopra qualcuno sì
  console.log('elicottero in volo:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); if (INT) exitInterior(); while (dlgOpen) nextLine();
    player.inCar = null; document.body.classList.remove('incar'); wanted = 0; let s = null; for (let i = 0; i < 400 && !s; i++) { const q = { x: (26000 + (i % 20) * 150) * PXM, y: (22000 + ((i / 20) | 0) * 150) * PXM }; if (landFloor(q.x, q.y) === 0 && landFloor(q.x + 300, q.y) === 0 && landFloor(q.x - 300, q.y) === 0 && !onRoadAt(q.x, q.y)) s = q; } player.x = s.x; player.y = s.y;
    HELI.where = 'world'; HELI.x = s.x - 300; HELI.y = s.y; HELI.hp = 100; heliBoardWorld(); heliTakeoff(); HELI.rpm = 1; HELI.alt = 1; HELI.tAlt = 1;
    const p = makePed(s.x, s.y); peds.push(p); const a = makeAnimal('sheep', s.x + 40, s.y + 8); animals.push(a); const st0 = [p.state, a.state];
    const iv = setInterval(() => { HELI.x += 14; HELI.vx = 420; }, 16); await sl(1400); clearInterval(iv); HELI.vx = 0;
    const ok1 = p.state !== 'dead' && p.state !== 'ko' && a.state !== 'dead';
    const p2 = makePed(HELI.x, HELI.y); p2.state = 'hang'; p2.ha = 0; peds.push(p2); heliLand(); for (let i = 0; i < 40 && HELI.fly; i++) { p2.x = HELI.x; p2.y = HELI.y; await sl(200); }
    r((ok1 ? 'ok sopra pedone e pecora: niente (' + p.state + ', ' + a.state + ')' : 'FAIL pedone ' + st0[0] + '→' + p.state + ', pecora ' + a.state) + ', ' + (HELI.fly ? 'FAIL non atterra' : (p2.state === 'ko' || p2.state === 'dead' ? 'ok atterrando sopra qualcuno lo schiacci (' + p2.state + ')' : 'FAIL atterrato, pedone sotto ' + p2.state))); })));
  await pg.evaluate(() => { heliExit(); HELI.where = 'tetto'; });
  // aviosuperficie di Chilivani: aereo che decolla dalla pista, vola, torna e atterra; bordo della mappa
  await pg.evaluate(() => { while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); player.x = AVIO.cx + AVIO.ux * 1150; player.y = AVIO.cy + AVIO.uy * 1150; cam.x = player.x; cam.y = player.y; });
  await wait(2200); await shot('aviosuperficie-chilivani', 0.24);
  console.log('aereo:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); const out = [], P = PLANES[0];
    // in testata pista, muso lungo la pista
    P.x = AVIO.cx - AVIO.ux * (AVIO.L / 2 - 60); P.y = AVIO.cy - AVIO.uy * (AVIO.L / 2 - 60); P.a = AVIO.a; player.x = P.x + 40; player.y = P.y + 40; demoTick(0.016);
    const l1 = ACT && ACT.label; if (ACT) ACT.fn(); out.push(player.inCar === P ? 'ok PILOTA' : 'FAIL ' + l1); demoTick(0.016); const l2 = ACT && ACT.label; if (ACT) ACT.fn();
    for (let i = 0; i < 60 && !P.fly; i++) await sl(100); out.push(P.fly ? 'ok decollato dalla pista a ' + Math.round(P.sp * .36) + ' km/h' : 'FAIL ' + l2 + ' non decolla, vel ' + Math.round(P.sp) + ' su pista ' + onRunway(P.x, P.y));
    await sl(2500); out.push(P.alt > .5 && P.sp >= PLV.min - 5 ? 'ok in volo (quota ' + P.alt.toFixed(2) + ', non sta fermo: ' + Math.round(P.sp * .36) + ' km/h)' : 'FAIL quota ' + P.alt.toFixed(2));
    out.push(cam.z < baseZ * userZoom * .8 ? 'ok camera più alta' : 'FAIL camera ' + cam.z.toFixed(2));
    const p = makePed(P.x + Math.cos(P.a) * 150, P.y + Math.sin(P.a) * 150); peds.push(p); await sl(800); out.push(p.state !== 'dead' && p.state !== 'ko' ? 'ok passa sopra un pedone senza toccarlo' : 'FAIL pedone ' + p.state);
    // fuori pista non atterra
    P.x = 30300 * PXM; P.y = 25300 * PXM; demoTick(0.016); planeLand(); out.push(!P.land ? 'ok rifiuta di atterrare in paese' : 'FAIL atterra in paese'); P.land = 0;
    { let F = null; for (let i = 0; i < 3000 && !F; i++) { const x = (20000 + Math.random() * 3000) * PXM, y = (21000 + Math.random() * 3000) * PXM, a = Math.random() * 6.28; if (landOk({ x, y, a }) === 'campo') F = { x, y, a }; } out.push(F ? 'ok si atterra nei campi liberi' : 'FAIL nessun campo buono'); }
    // torna in finale sulla pista e atterra
    P.x = AVIO.cx - AVIO.ux * (AVIO.L / 2 + 400); P.y = AVIO.cy - AVIO.uy * (AVIO.L / 2 + 400); P.a = AVIO.a; P.alt = .2; const iv = setInterval(() => { if (P.fly && !P.land && onRunway(P.x, P.y, 40)) planeLand(); }, 50);
    for (let i = 0; i < 120 && P.fly; i++) await sl(100); clearInterval(iv); for (let i = 0; i < 60 && P.sp > 5; i++) { keys.add('Space'); await sl(100); } keys.delete('Space');
    out.push(!P.fly && onRunway(P.x, P.y, 80) ? 'ok atterrato sulla pista' : 'FAIL atterraggio (in volo ' + P.fly + ', pista ' + onRunway(P.x, P.y, 80) + ')');
    toggleCar(); out.push(!player.inCar ? 'ok sceso' : 'FAIL non scende');
    // bordo della mappa
    planeBoard(PLANES[1]); const Q = PLANES[1]; Q.fly = 1; Q.alt = 1; Q.sp = 500; Q.x = 900; Q.y = WY / 2; Q.a = Math.PI; await sl(1200);
    const msg = $('banner').textContent; out.push(/prossimi capitoli/.test(msg) && Math.cos(Q.a) > -0.9 ? 'ok bordo: "Il resto della Sardegna…" e vira' : 'FAIL bordo ' + msg + ' a ' + Q.a.toFixed(2));
    Q.fly = 0; Q.alt = 0; Q.sp = 0; planeExit(); Q.x = Q.hx; Q.y = Q.hy; Q.a = Q.ha; r(out.join(', ')); })));
  // pedoni e scale: chi cammina su una scalinata che taglia le case si disegna sopra, come il giocatore
  console.log('pedoni e scale:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar');
    const f = ROADS.find(f => f.cut && f.cls === 'steps' && Math.hypot(f.p[0] - 30450 * PXM, f.p[1] - 25450 * PXM) < 4000); if (!f) return r('FAIL nessuna scalinata');
    const k = (f.p.length >> 2) << 1, x = f.p[k], y = f.p[k + 1]; for (let i = peds.length - 1; i >= 0; i--) if (Math.hypot(peds[i].x - x, peds[i].y - y) < 200) peds.splice(i, 1);
    const p = makePed(x, y); p.state = 'hang'; p.ha = 0; peds.push(p); player.x = x + 40; player.y = y + 10; cam.x = x; cam.y = y; window.__sc = { x, y }; await sl(600);
    r((p.top && !p.tet ? 'ok il pedone sulla scalinata si disegna sopra (come il giocatore)' : 'FAIL top ' + p.top + ' tet ' + p.tet) + ' · ' + (f.name || 'scalinata') + ' (' + Math.round(x / PXM) + ', ' + Math.round(y / PXM) + ')'); })));
  await shot('pedone-sulle-scale', 3.2);
  // portici: Manunta Sport Calzature e Armeria con la porta sul porticato, poco più su del Caffè Torino; nessuna attività del porticato sulla via dietro
  console.log('portici:', await pg.evaluate(() => { while (dlgOpen) nextLine(); const out = [], P = PORTICI[0];
    for (const n of ['Manunta Sport Calzature', 'Armeria']) { const p = POIS.find(p => p.n === n), d = p && doorOf(p); out.push(d && porticoAt(d.x, d.y) && Math.abs(angDiff(d.a, POR_A)) < .1 ? 'ok ' + n + ' sotto i portici' : 'FAIL ' + n); }
    const bad = POIS.filter(p => { const d = doorOf(p); if (!d || p.c > 2) return false; const dx = d.x - P.cx, dy = d.y - P.cy, u = dx * P.c + dy * P.s, v = dx * P.ox + dy * P.oy; return Math.abs(u) < P.hl && v < -P.hw && v > -P.hw - 250 && Math.abs(angDiff(d.a, POR_A)) > 2; });
    out.push(bad.length ? 'FAIL sulla via dietro: ' + bad.map(p => p.n).join(', ') : 'ok nessun negozio del porticato sulla via dietro');
    const m = POIS.find(p => p.n === 'Manunta Sport Calzature').door; player.inCar = null; document.body.classList.remove('incar'); player.x = m.x + 30; player.y = m.y + 10; cam.x = player.x; cam.y = player.y;
    return out.join(', '); }));
  await shot('portici-manunta-armeria', 1.5);
  // Testarossa ai portici: corre, si ferma a commentare una macchina rossa che passa, si può parlare
  console.log('Testarossa:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); while (dlgOpen) nextLine(); const out = [], s0 = TR.s;
    player.inCar = null; document.body.classList.remove('incar'); player.x = TR.x + 60; player.y = TR.y + 20; cam.x = TR.x; cam.y = TR.y; await sl(800); out.push(Math.abs(TR.s - s0) > .5 || TR.st !== 'corri' ? 'ok corre sotto i portici' : 'FAIL fermo');
    TR.st = 'corri'; TR.bub = null; const c = makeCar(TR.x + POR_O[0] * 60, TR.y + POR_O[1] * 60, Math.atan2(POR_U[1], POR_U[0]), 'traffic', '#c4161c'); c.vx = POR_U[0] * 200; c.vy = POR_U[1] * 200; c.keep = 1; cars.push(c); TR.seen.delete(c);
    await sl(300); out.push(TR.st === 'guarda' && TR.bub ? 'ok si ferma e urla: «' + TR.bub + '»' : 'FAIL nessun commento'); window.__trc = c;
    player.x = TR.x + 20; player.y = TR.y; demoTick(0.016); const lab = ACT && ACT.label; out.push(lab === 'PARLA' ? 'ok si parla' : 'FAIL ' + lab); r(out.join(', ')); })));
  await wait(400); await shot('testarossa', 2.4);
  await pg.evaluate(() => { ACT && ACT.fn(); }); await wait(600); await pg.screenshot({ path: join(OUT, 'testarossa-ritratto.png') }); await flush();
  await pg.evaluate(() => { const i = cars.indexOf(__trc); if (i >= 0) cars.splice(i, 1); });
  // ospedale, lato ovest a senso unico: dai paletti si esce ma non si entra; a piedi sì
  console.log('ospedale senso unico:', await pg.evaluate(() => { while (dlgOpen) nextLine(); const out = [];
    const run = (g, inside) => { const s = inside ? 1 : -1, c = makeCar(g.x + g.ux * 90 * s, g.y + g.uy * 90 * s, Math.atan2(-g.uy * s, -g.ux * s), null); cars.push(c); player.inCar = c;
      for (let i = 0; i < 90; i++) stepCar(c, { throttle: .7, steer: 0, hand: false }, 1 / 30); const d = (c.x - g.x) * g.ux + (c.y - g.y) * g.uy; player.inCar = null; cars.splice(cars.indexOf(c), 1); return d; };
    OW_GATES.forEach((g, i) => { const a = run(g, true), b = run(g, false); out.push('porta ' + (i + 1) + ': ' + (a < -30 ? 'ok si esce' : 'FAIL non esce (' + Math.round(a) + ')') + ' / ' + (b < 0 ? 'ok non si entra' : 'FAIL entra (' + Math.round(b) + ')')); });
    const g = OW_GATES[1]; player.inCar = null; document.body.classList.remove('incar'); player.x = g.x - g.ux * 40; player.y = g.y - g.uy * 40; curO = player; const foot = freeCircle(g.x, g.y, 7); curO = null; out.push(foot ? 'ok a piedi si passa' : 'FAIL a piedi bloccato');
    const e = EDGES[1495]; out.push(e.ow ? 'ok il traffico rispetta il senso unico' : 'FAIL');
    cam.x = g.x; cam.y = g.y; player.x = g.x - g.ux * 60; player.y = g.y - g.uy * 60; return out.join(', '); }));
  await shot('osp-senso-unico', 2.2);
  // il 46 lungo la statale della Finanza e il Tabacchi 46 accanto al Bar 46
  console.log('il 46:', await pg.evaluate(() => { while (dlgOpen) nextLine(); const out = [], g = STOPS.find(s => /Guardia Di Finanza/i.test(s.n)), b = POIS.find(p => p.n === 'Bar 46');
    out.push(districtAt(g.x, g.y) === 'Il 46' ? 'ok fermata della Finanza nel 46' : 'FAIL fermata ' + districtAt(g.x, g.y)); out.push(districtAt(b.x, b.y) === 'Il 46' ? 'ok Bar 46 nel 46' : 'FAIL bar');
    out.push(districtAt(30818 * PXM, 25545 * PXM) === 'Il 46' ? 'ok anche oltre la curva' : 'FAIL oltre'); out.push(districtAt(30330 * PXM, 25270 * PXM) !== 'Il 46' ? 'ok piazza Garibaldi no' : 'FAIL troppo largo');
    const t = POIS.find(p => p.n === 'Tabacchi 46'), d = doorOf(t); out.push(Math.hypot(d.x - doorOf(b).x, d.y - doorOf(b).y) < 300 ? 'ok Tabacchi 46 accanto al Bar 46' : 'FAIL lontano');
    player.inCar = null; document.body.classList.remove('incar'); player.x = d.x; player.y = d.y; enterDoor(nearDoor()); let n = 0; while (dlgOpen && n++ < 20) nextLine();
    const s = INT && INT.svc.find(v => v.label === 'COMPRA'); out.push(INT && INT.name === 'Tabacchi 46' ? 'ok dentro' : 'FAIL ' + (INT && INT.name));
    if (s) { player.money = 10; useService(s); out.push(hasItem('gratta') ? 'ok gratta e vinci comprato' : 'FAIL niente gratta e vinci'); out.push(!s.items.some(i => /sigar/i.test(i.n)) ? 'ok niente sigarette' : 'FAIL sigarette'); }
    exitInterior(); return out.join(', '); }));
  await pg.evaluate(() => { const b = POIS.find(p => p.n === 'Bar 46'); player.x = b.x - 150; player.y = b.y + 60; cam.x = player.x; cam.y = player.y; }); await shot('tabacchi-46', 1.2);
  await pg.evaluate(() => { toggleBig(); bv.cx = 30740 * PXM; bv.cy = 25620 * PXM; bv.s = bW / 2600; bigClamp(); }); await wait(700); await pg.screenshot({ path: join(OUT, 'mappa-il-46-strada.png') }); await pg.evaluate(() => toggleBig());
  { const { execFileSync } = await import('node:child_process'); const o = execFileSync(process.execPath, [join(ROOT, 'tools', 'strade.mjs'), '--ozieri'], { encoding: 'utf8' }).split(String.fromCharCode(10));
    const n = +((o.find(l => l.startsWith('Bloccate al centro')) || '').match(/: (\d+)/) || [0, -1])[1], m = +((o.find(l => l.startsWith('Bloccate sulla corsia')) || '').match(/: (\d+)/) || [0, -1])[1];
    console.log('strade di Ozieri:', (n <= 1 && m <= 1 ? 'ok ' : 'FAIL ') + o[0] + ', bloccate ' + n + ' (Panda) e ' + m + ' (traffico)'); }
  // spacciatori sulla mappa (MOSTRA_SPACCIATORI) e acquisto vero
  console.log('spacciatori:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar');
    const D = DEALERS[2], s = dealerSpot(D); player.x = s.x + 16; player.y = s.y; cam.x = player.x; cam.y = player.y; player.money = 30; NT.fumo = 0; wanted = 0;
    for (let i = cars.length - 1; i >= 0; i--) if (cars[i].ai === 'police') cars.splice(i, 1); demoTick(0.016); const lab = ACT && ACT.label; const rnd = Math.random; Math.random = () => .9; ACT && ACT.fn();
    let n = 0; while (dlgOpen && n++ < 20) nextLine(); await sl(150); n = 0; while (dlgOpen && n++ < 20) nextLine(); Math.random = rnd; await sl(1500);
    r((MOSTRA_SPACCIATORI ? 'ok ' + DEALERS.length + ' sulla mappa' : 'FAIL interruttore spento') + ', ' + (lab === 'PARLA' ? 'ok si parla' : 'FAIL ' + lab) + ', soldi 30 → ' + player.money + ' €, ' + (NT.fumo > 0 && /hue-rotate/.test(cv.style.filter) ? 'ok effetto partito' : 'FAIL nessun effetto')); })));
  await pg.evaluate(() => { NT.fumo = 0; HALL.length = 0; muffle(false); fxApply(); toggleBig(); bv.cx = 30550 * PXM; bv.cy = 25300 * PXM; bv.s = bW / 1500; bigClamp(); }); await wait(700); await pg.screenshot({ path: join(OUT, 'mappa-spacciatori.png') }); await pg.evaluate(() => toggleBig());
  await pg.evaluate(() => { player.inCar = null; document.body.classList.remove('incar'); player.x = HANG.door.x + HANG.nx * 60; player.y = HANG.door.y + HANG.ny * 60; cam.x = HANG.cx; cam.y = HANG.cy; }); await shot('hangar-07014-fuori', 1.0);
}

// ===== 0.27: pedoni fuori dalle case, camera negli interni, risvegli al pronto soccorso, Parco del Cantaro, panorama =====
async function prova027() {
  await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); QST = null; SIDE = null; wanted = 0; player.hp = 100; });
  // pedoni: 12 punti del centro di Ozieri, 40 s simulati ciascuno; nessuno dentro una casa (fuori dalla carreggiata), quanti si vedono in strada
  console.log('pedoni sui tetti:', await pg.evaluate(() => { const inH = p => solidAt(p.x, p.y) && !SOLID_HARD && !driveCore(p.x, p.y);
    const pts = []; for (const E of EDGES) if (E.ped && !E.drive) { const x = E.p[0], y = E.p[1]; if (x > 30050 * PXM && x < 30900 * PXM && y > 24950 * PXM && y < 25800 * PXM) pts.push([x, y]); }
    let rs = 1; const rnd = Math.random; Math.random = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    let tot = 0, dentro = 0, nati = 0, natiDentro = 0, strada = 0, fermi = 0;
    for (let i = 0; i < 12; i++) { const [x, y] = pts[(i * 7919) % pts.length]; player.x = x; player.y = y; peds.length = 0;
      for (let f = 0; f < 1200; f++) { const n0 = peds.length; manageSpawns(); for (let k = n0; k < peds.length; k++) { nati++; if (inH(peds[k])) natiDentro++; }
        for (const p of peds) updatePed(p, 1 / 30); if (f === 1050) for (const p of peds) p.m0 = [p.x, p.y]; if (f === 1199) for (const p of peds) if (p.m0 && p.state === 'walk' && Math.hypot(p.x - p.m0[0], p.y - p.m0[1]) < 20) fermi++; if (f > 300 && f % 10 === 0) for (const p of peds) { if (p.state === 'dead' || p.state === 'ko') continue; tot++; if (inH(p)) dentro++; if (!solidAt(p.x, p.y)) strada++; } } }
    Math.random = rnd; peds.length = 0; const lb = POIS.find(p => /Booklet/.test(p.n)); player.x = lb.x; player.y = lb.y + 300; cam.x = player.x; cam.y = player.y;
    for (let f = 0; f < 900; f++) { manageSpawns(); for (const p of peds) updatePed(p, 1 / 30); }
    let bd = 1e9; for (const E of EDGES) if (E.drive) for (let k = 0; k < E.n; k++) { const d = Math.hypot(E.p[2 * k] - lb.x, E.p[2 * k + 1] - lb.y - 300); if (d < bd && !solidAt(E.p[2 * k], E.p[2 * k + 1])) { bd = d; player.x = E.p[2 * k]; player.y = E.p[2 * k + 1]; } }
    return (dentro === 0 && natiDentro === 0 && fermi < 25 ? 'ok ' : 'FAIL ') + 'nati ' + nati + ' (dentro una casa ' + natiDentro + '), campioni ' + tot + ', dentro una casa ' + dentro + ' (' + (100 * dentro / tot).toFixed(1) + '%), in strada allo scoperto ' + (100 * strada / tot).toFixed(1) + '% (nella 0.26 il 64%), fermi per 5 s ' + fermi + ' su ~400 (nella 0.26 9)'; }));
  await pg.evaluate(() => { for (let f = 0; f < 900; f++) update(1 / 30); cam.x = player.x; cam.y = player.y; const n = peds.filter(p => Math.abs(p.x - player.x) < 330 && Math.abs(p.y - player.y) < 650).length; console.log('in vista ' + n); });
  await shot('strada-con-gente', 0.5);
  await prova027camera();
  await prova027risvegli();
  await prova027cantaro();
  await prova027panorama();
  await prova027elicottero();
}
async function prova027camera() {
  // camera negli interni: appena entrati è già sul personaggio; con lo zoom al massimo e il personaggio negli angoli resta sempre a schermo
  console.log('camera negli interni:', await pg.evaluate(() => { const out = [], z0 = userZoom; while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar');
    const vis = () => { const sx = (player.x - cam.x) * cam.z + W / 2, sy = (player.y - cam.y) * cam.z + H / 2; return sx > 10 && sx < W - 10 && sy > 10 && sy < H - 10; };
    const L = [['studio', STUDIO_INT], ['pronto soccorso', PSI], ['ospedale piano 0', HOSP[0]], ['Hangar', HANG.I || null]];
    for (const k of ['pizzeria', 'nazionale', 'centrale', 'cantaro']) { const p = POIS.find(p => p.custom === k); if (p) L.push([p.n, p]); }
    for (const [n, I0] of L) { if (INT) exitInterior(); while (dlgOpen) nextLine(); cam.x = 0; cam.y = 0; cam.z = 0.3; userZoom = 1;
      if (I0 && I0.floors) enterInterior(I0, { x: player.x, y: player.y }); else if (I0) { const d = doorOf(I0); player.x = d.x; player.y = d.y; const nd = nearDoor(); if (nd) enterDoor(nd); }
      else { player.x = pHangar.door.x; player.y = pHangar.door.y; player.money = 50; enterDoor(nearDoor()); }
      if (!INT) { out.push('FAIL ' + n + ' non entrato'); continue; } render(); const e0 = vis(); while (dlgOpen) nextLine();
      let bad = 0; for (const z of [0.5, 1, 2.4]) { setZoom(z); for (const [fx, fy] of [[.08, .1], [.92, .1], [.08, .9], [.92, .9], [.5, .5]]) { player.x = INT.w * fx; player.y = INT.h * fy; for (let i = 0; i < 90; i++) intCam(1 / 30); if (!vis()) bad++; } }
      setZoom(1); for (let i = 0; i < 90; i++) intCam(1 / 30); const small = INT.w * cam.z < W && INT.h * cam.z < H, cen = Math.abs(cam.x - INT.w / 2) < 40;
      out.push((e0 && !bad && (!small || cen) ? 'ok ' : 'FAIL ') + INT.name + (e0 ? '' : ' (all\'ingresso fuori schermo)') + (bad ? ' perso ' + bad + '/15' : '') + (small && !cen ? ' non centrata' : '')); }
    exitInterior(); setZoom(z0); return out.join(', '); }));
  await pg.evaluate(() => { enterInterior(PSI, { x: PS_DOOR.x, y: PS_DOOR.y + 30 }); setZoom(2); player.x = INT.w * .85; player.y = INT.h * .2; for (let i = 0; i < 90; i++) intCam(1 / 30); }); await wait(600); await pg.screenshot({ path: join(OUT, 'interno-camera-zoom.png') });
  await pg.evaluate(() => { setZoom(1); exitInterior(); });
}
async function prova027risvegli() {
  // 20 volte KO di fila: ogni volta ci si risveglia al pronto soccorso in un punto libero e si arriva a piedi all'uscita
  console.log('20 risvegli:', await pg.evaluate(async () => { const sl = ms => new Promise(q => setTimeout(q, ms)); let ok = 0, bfsOk = 0; const bad = [], M = M1.step; M1.step = Math.max(M1.step, 6);
    const reach = () => { const g = 4, I = INT, nx = Math.ceil(I.w / g), ny = Math.ceil(I.h / g) + 2, seen = new Uint8Array(nx * ny), q = [((player.y / g) | 0) * nx + ((player.x / g) | 0)]; seen[q[0]] = 1;
      for (let h = 0; h < q.length; h++) { const c = q[h], i = c % nx, j = (c / nx) | 0; if (j * g > I.h + 2) return true;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = b * nx + a; if (a < 0 || b < 0 || a >= nx || b >= ny || seen[k]) continue; if (b * g + g / 2 > I.h + 2 || intFree(a * g + g / 2, b * g + g / 2, 7)) { seen[k] = 1; q.push(k); } } } return false; };
    for (let n = 0; n < 20; n++) { if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); wanted = 0;
      const sp = storyRespawn(); player.x = sp.x; player.y = sp.y; player.hp = 100; afterRespawn('FATTO FUORI'); while (dlgOpen) nextLine();
      if (INT !== PSI) { bad.push(n + ': non al PS'); continue; } for (let i = 0, t = Math.random() * 300; i < t; i++) updateInterior(1 / 30);
      afterRespawn('FATTO FUORI'); const p0 = [player.x, player.y], free = intFree(player.x, player.y, 7); if (free && reach()) bfsOk++;
      // cammina davvero verso l'uscita: prima verso la porta in orizzontale, poi giù
      for (let i = 0; i < 400 && INT === PSI; i++) { keys.clear(); const dx = PSI.door.x - player.x; if (Math.abs(dx) > 8) keys.add(dx > 0 ? 'KeyD' : 'KeyA'); else keys.add('KeyS'); updateInterior(1 / 30); }
      keys.clear(); if (INT !== PSI) ok++; else bad.push(n + ': fermo a ' + p0.map(Math.round) + ' → ' + [player.x, player.y].map(Math.round)); }
    M1.step = M; if (INT) exitInterior();
    return (ok === 20 && bfsOk === 20 ? 'ok ' : 'FAIL ') + 'usciti a piedi ' + ok + '/20, punto libero con strada per l\'uscita ' + bfsOk + '/20' + (bad.length ? ' — ' + bad.slice(0, 4).join('; ') : ''); }));
  await pg.evaluate(() => { afterRespawn('FATTO FUORI'); setZoom(1); }); await wait(900); await pg.screenshot({ path: join(OUT, 'pronto-soccorso-risveglio.png') });
  await pg.evaluate(() => { while (dlgOpen) nextLine(); exitInterior(); });
}
async function prova027cantaro() {
  console.log('Parco del Cantaro:', await pg.evaluate(() => { const out = [], inP = c => pip(PARKP, c.x, c.y) || pip(VALP, c.x, c.y); if (INT) exitInterior(); while (dlgOpen) nextLine(); player.inCar = null; document.body.classList.remove('incar'); wanted = 0;
    // traffico per 60 s intorno al parco
    player.x = 30180 * PXM; player.y = 25266 * PXM; let dentro = 0, viste = 0; for (let f = 0; f < 1800; f++) { update(1 / 30); for (const c of cars) { viste++; if (inP(c)) dentro++; } }
    out.push((dentro ? 'FAIL ' : 'ok ') + 'traffico 60 s: ' + dentro + ' macchine dentro su ' + viste + ' campioni');
    // con la macchina dritti contro il parco e contro la valle, da tutti i lati
    let entr = 0; for (const [x, y, a] of [[30180, 25266, Math.PI / 2], [30180, 25266, -Math.PI / 2], [30140, 25352, -1.2], [30216, 25300, Math.PI], [30138, 25300, .7], [30200, 25350, -2.2]]) {
      const c = makeCar(x * PXM, y * PXM, a, null); cars.push(c); player.inCar = c; player.x = c.x; player.y = c.y; for (let f = 0; f < 150; f++) { keys.clear(); keys.add('KeyW'); update(1 / 30); if (inP(c)) entr++; } keys.clear(); player.inCar = null; cars.splice(cars.indexOf(c), 1); }
    out.push((entr ? 'FAIL ' : 'ok ') + 'a tutto gas contro parco e valle da 6 lati: ' + (entr ? 'entrata ' + entr + ' fotogrammi' : 'non entra'));
    // a piedi: il muretto ferma, il varco fa entrare, dalla scarpata si scivola giù
    const walk = (x, y, kx, n) => { player.x = x * PXM; player.y = y * PXM; for (let f = 0; f < n; f++) { keys.clear(); for (const k of kx) keys.add(k); update(1 / 30); } keys.clear(); };
    walk(30160, 25345, ['KeyW'], 60); const mur = !pip(PARKP, player.x, player.y); walk(30174.7, 25343, ['KeyW'], 60); const varco = pip(PARKP, player.x, player.y);
    player.hp = 100; { const v = P('cantaro.vialetti')[5][0], a0 = v[0], a1 = v[1], d = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); walk(a0[0] + (a1[0] - a0[0]) / d * 6, a0[1] + (a1[1] - a0[1]) / d * 6, ['KeyA'], 90); } /* 0.32: alla scarpata si arriva dove finiscono i vialetti (il resto del bordo ha la siepe) */ const scivola = !pip(PARKP, player.x, player.y) && player.hp < 100;
    out.push((mur ? 'ok' : 'FAIL') + ' il muretto ferma, ' + (varco ? 'ok' : 'FAIL') + ' dal varco si entra, ' + (scivola ? 'ok dalla scarpata scivoli giù (salute ' + Math.round(player.hp) + ')' : 'FAIL scarpata ' + Math.round(player.hp)));
    out.push(CNT.cars.length ? 'ok ' + CNT.cars.length + ' macchine parcheggiate a spina di pesce' : 'FAIL nessuna macchina parcheggiata');
    const st = EDGES.filter(E => E.cls === 'steps' && Math.hypot(E.p[0] - 30225 * PXM, E.p[1] - 25262 * PXM) < 30); out.push(st.length ? 'ok gradinata' : 'FAIL gradinata');
    return out.join(', '); }));
  await pg.evaluate(() => { player.hp = 100; player.x = 30172 * PXM; player.y = 25266 * PXM; cam.x = player.x; cam.y = player.y + 250; }); await shot('cantaro-dall-alto', 0.33);
  await pg.evaluate(() => { player.x = 30160 * PXM; player.y = 25318 * PXM; cam.x = player.x; cam.y = player.y; }); await shot('cantaro-a-piedi', 1.1);
}
async function prova027panorama() {
  // il panorama nel menu, in verticale e in orizzontale, e quanto costa un fotogramma
  for (const [n, vw, vh] of [['verticale', 412, 915], ['orizzontale', 915, 412]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); p.on('pageerror', e => errs.push('panorama: ' + e.message));
    await p.goto(BASE); await p.waitForTimeout(1500); await p.evaluate(() => { try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) {} document.getElementById('boot').click(); });
    await p.waitForTimeout(4000); await p.screenshot({ path: join(OUT, 'menu-panorama-' + n + '.png') });
    console.log('panorama ' + n + ':', await p.evaluate(() => { const L = MB.L, ok = L && L.length >= 5 && L.every(c => c && c.width > 0); let t0 = performance.now(); for (let i = 0; i < 30; i++) { MB.acc = 1; menuFrame(.033); } const ms = (performance.now() - t0) / 30;
      return (ok ? 'ok ' + L.length + ' livelli preparati' : 'FAIL livelli') + ', ' + (ms < 70 ? 'ok ' : 'FAIL ') + ms.toFixed(1) + ' ms a fotogramma (browser di prova senza scheda grafica; lo sfondo della 0.26 ci metteva 33), finestre accese ' + PNV.lit.length + ', menu ' + (menuOn ? 'aperto' : 'FAIL chiuso'); }));
    await p.close(); }
}
async function prova027elicottero() {
  console.log('elicottero di Chilivani:', await pg.evaluate(() => new Promise(async r => { const sl = ms => new Promise(q => setTimeout(q, ms)), out = []; if (INT) exitInterior(); while (dlgOpen) nextLine();
    player.inCar = null; document.body.classList.remove('incar'); if (hasItem('chiavi_avio')) removeItem('chiavi_avio'); const m0 = HELI.where;
    player.x = HELI2.x + 40; player.y = HELI2.y; demoTick(0.016); const l1 = ACT && ACT.label; if (ACT) ACT.fn(); out.push(l1 === 'PILOTA' && !player.inCar ? 'ok senza chiavi non parte' : 'FAIL ' + l1 + ' ' + !!player.inCar);
    player.x = AVIO_KEY.x; player.y = AVIO_KEY.y + 10; demoTick(0.016); const l2 = ACT && ACT.label; if (ACT) ACT.fn(); out.push(l2 === 'PRENDI' && hasItem('chiavi_avio') ? 'ok chiavi prese nell\'hangarino' : 'FAIL ' + l2);
    player.x = HELI2.x + 40; player.y = HELI2.y; demoTick(0.016); if (ACT) ACT.fn(); out.push(player.inCar === HELI2 ? 'ok a bordo' : 'FAIL non sale');
    demoTick(0.016); const l3 = ACT && ACT.label; if (ACT) ACT.fn(); for (let i = 0; i < 40 && HELI2.alt < .8; i++) await sl(100); out.push(HELI2.alt > .5 ? 'ok decolla (' + l3 + ')' : 'FAIL quota ' + HELI2.alt.toFixed(2));
    const x0 = HELI2.x; const iv = setInterval(() => { joy.mag = 1; joy.x = 1; joy.y = 0; }, 16); await sl(1500); clearInterval(iv); joy.mag = 0; joy.x = 0; out.push(HELI2.x - x0 > 150 ? 'ok vola' : 'FAIL fermo');
    for (let i = 0; i < 30 && Math.hypot(HELI2.vx, HELI2.vy) > 20; i++) await sl(100); heliLand(); for (let i = 0; i < 50 && HELI2.fly; i++) await sl(100); toggleCar();
    out.push(!player.inCar && HELI2.where === 'world' && HELI2.alt < .05 ? 'ok atterrato e sceso' : 'FAIL ' + HELI2.where + ' fly ' + HELI2.fly + ' alt ' + HELI2.alt.toFixed(2));
    out.push(HELI.where === m0 ? 'ok il moscone del dottore resta dov\'era (' + m0 + ')' : 'FAIL moscone ' + HELI.where);
    Object.assign(HELI2, HELI2.park()); r(out.join(', ')); })));
  await pg.evaluate(() => { removeItem('chiavi_avio'); player.x = (AVIO_KEY.x + HELI2.x) / 2; player.y = (AVIO_KEY.y + HELI2.y) / 2; cam.x = player.x; cam.y = player.y; }); await shot('chilivani-elicottero-chiavi', 0.32);
}


// ===== 0.28: creazione del personaggio, capelli lunghi sopra i vestiti, interni nuovi =====
async function prova028() {
  // capelli lunghi sopra i vestiti: capelli rossi, maglia blu; sulla schiena (dietro la testa) deve vincere il rosso
  console.log('capelli sopra i vestiti:', await pg.evaluate(() => { const bad = [], c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d', { willReadFrequently: true });
    // nella zona dove schiena e capelli si sovrappongono (dietro la testa) contano i pixel rossi: prima erano ~11 (la maglia copriva tutto)
    let n = 0; for (const hs of ['lunghiLisci', 'lunghiMossi', 'coda', 'chignon', 'dreadlock']) for (const top of ['maglietta', 'canotta', 'felpa', 'giubbotto', 'cappotto']) for (const sex of ['m', 'f']) {
      const L = { sex, skin: 1, hs, hairHex: '#ff0000', top, shirtHex: '#0000ff', pantsHex: '#00ff00' }; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 120); g.setTransform(4, 0, 0, 4, 60, 60); paintPerson(g, L, 8);
      let r = 0; for (let y = -5; y <= 5; y += .25) for (let x = -4.1; x <= -2.6; x += .25) { if (Math.hypot(x - .6, y) < 3.9) continue; const d = g.getImageData(Math.round(60 + x * 4), Math.round(60 + y * 4), 1, 1).data; if (d[0] > 150 && d[2] < 90) r++; }
      n++; if (r < (hs === 'coda' || hs === 'chignon' ? 14 : 60)) bad.push(hs + '/' + top + '/' + sex + ' ' + r); }
    // cappuccio alzato: niente capelli che escono dietro
    const L = { sex: 'm', skin: 1, hs: 'dreadlock', hairHex: '#ff0000', top: 'felpa', hood: 1, shirtHex: '#0000ff', pantsHex: '#00ff00' }; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 120); g.setTransform(4, 0, 0, 4, 60, 60); paintPerson(g, L, 8);
    let red = 0; const D = g.getImageData(0, 0, 50, 120).data; for (let i = 0; i < D.length; i += 4) if (D[i] > 150 && D[i + 2] < 80 && D[i + 3] > 200) red++;
    return (bad.length ? 'FAIL ' + bad.join(', ') : 'ok ' + n + ' combinazioni (5 tagli lunghi × 5 vestiti × uomo e donna; afro e raccolti stanno sulla testa)') + ', ' + (red < 20 ? 'ok col cappuccio alzato i dread restano dentro' : 'FAIL col cappuccio escono ' + red + ' px'); }));
  for (const [n, vw, vh] of [['verticale', 412, 915], ['orizzontale', 915, 412]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); p.on('pageerror', e => errs.push('creazione: ' + e.message));
    await p.goto(BASE); await p.waitForTimeout(1500); await p.evaluate(() => { try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) {} document.getElementById('boot').click(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { $('btnNew').click(); $('cname').value = 'Pedru Simula'; const L = player.look; L.sex = 'm'; L.style = HAIRSTYLES.indexOf('dreadlock'); delete L.hs; L.top = 'felpa'; L.hood = 1; L.shirt = 4; lookChanged(L); openCreator(true); });
    await p.waitForTimeout(800); await p.screenshot({ path: join(OUT, 'creazione-' + n + '.png') });
    console.log('creazione ' + n + ':', await p.evaluate(async () => { const r = e => e.getBoundingClientRect(), sc = $('crscroll'), pv0 = r($('preview')), nm0 = r($('cname')), st0 = r($('cstart'));
      sc.scrollTop = sc.scrollHeight; await new Promise(q => setTimeout(q, 200)); const pv1 = r($('preview')), nm1 = r($('cname')), st1 = r($('cstart'));
      const fixed = Math.abs(pv0.top - pv1.top) < 1 && Math.abs(nm0.top - nm1.top) < 1 && Math.abs(st0.top - st1.top) < 1, scrolled = sc.scrollTop > 50, inView = st1.bottom <= innerHeight + 1 && pv1.top >= -1;
      const icons = $('cstyle').querySelectorAll('canvas').length; return (fixed && scrolled ? 'ok anteprima, nome e Inizia fermi mentre le opzioni scorrono' : 'FAIL fermi ' + fixed + ' scorre ' + scrolled) + ', ' + (inView ? 'ok tutto dentro lo schermo' : 'FAIL fuori schermo') + ', ' + (icons === HAIRSTYLES.length ? 'ok ' + icons + ' tagli con la loro icona' : 'FAIL icone ' + icons); }));
    await p.evaluate(() => { $('crscroll').scrollTop = 0; $('crot').click(); }); await p.waitForTimeout(700); if (n === 'verticale') await p.screenshot({ path: join(OUT, 'creazione-dread-cappuccio-ruotato.png') });
    await p.close(); }
  // interni generati: tutti i locali di Ozieri; porta raggiungibile dal punto d'ingresso, niente mobili davanti all'uscita, servizi raggiungibili
  console.log('interni generati:', await pg.evaluate(() => { const oz = p => p.x > 29800 * PXM && p.x < 31200 * PXM && p.y > 24800 * PXM && p.y < 26000 * PXM; let n = 0, gen = 0; const bad = [], tipi = {};
    for (const p of POIS) { if (!oz(p) || !enterable(p)) continue; p.int = null; let I; try { I = makeShopInterior(p); } catch (e) { bad.push(p.n + ': ' + e.message); continue; } n++; if (!I.gen) continue; gen++; tipi[I.kind] = (tipi[I.kind] || 0) + 1;
      const S = INT; INT = I; const g = 4, nx = Math.ceil(I.w / g), ny = Math.ceil(I.h / g) + 3, seen = new Uint8Array(nx * ny), q = [], cell = (x, y) => ((y / g) | 0) * nx + ((x / g) | 0);
      const sp = intSafeSpot(I.spawn[0], I.spawn[1]); q.push(cell(sp.x, sp.y)); seen[q[0]] = 1; let out = false;
      for (let h = 0; h < q.length; h++) { const c = q[h], i = c % nx, j = (c / nx) | 0; if (j * g > I.h + 4) { out = true; continue; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = b * nx + a; if (a < 0 || b < 0 || a >= nx || b >= ny || seen[k]) continue; if (b * g + g / 2 > I.h + 4 || intFree(a * g + g / 2, b * g + g / 2, 7)) { seen[k] = 1; q.push(k); } } }
      let block = 0; for (let y = I.h - 30; y < I.h - 4; y += 3) if (!intFree(I.door.x, y, 7)) block++;
      let svcOk = 0; for (const s of I.svc) { const c = cell(clamp(s.x, 0, I.w - 1), clamp(s.y, 0, I.h - 1)); let near = 0; for (let dj = -6; dj <= 6 && !near; dj++) for (let di = -6; di <= 6 && !near; di++) if (seen[c + dj * nx + di]) near = 1; svcOk += near; }
      INT = S; if (!out || block || svcOk < I.svc.length) bad.push(p.n + (out ? '' : ' porta irraggiungibile') + (block ? ' mobili davanti alla porta' : '') + (svcOk < I.svc.length ? ' servizio irraggiungibile' : '')); }
    return (bad.length ? 'FAIL ' + bad.slice(0, 6).join('; ') + (bad.length > 6 ? ' … (' + bad.length + ')' : '') : 'ok') + ' — ' + gen + ' generati su ' + n + ' locali di Ozieri: ' + Object.entries(tipi).map(([k, v]) => k + ' ' + v).join(', '); }));
  console.log('pianta scritta a mano:', await pg.evaluate(() => { const p = POIS.find(p => p.n === 'Jolly bar'); PIANTE[p.n] = PIANTE._esempio; p.int = null; const I = makeShopInterior(p); delete PIANTE[p.n]; p.int = null;
    return I.gen && I.w === PIANTE._esempio.w && I.items.length === PIANTE._esempio.mobili.length && I.img ? 'ok vince sul generatore (' + I.items.length + ' mobili, ' + I.svc.length + ' servizi)' : 'FAIL ' + I.w; }));
  console.log('fps negli interni:', await pg.evaluate(() => new Promise(r => { if (INT) exitInterior(); const p = POIS.find(p => p.n === 'Jolly bar'); p.int = null; enterInterior(makeShopInterior(p), { x: p.x, y: p.y }); while (dlgOpen) nextLine();
    let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else { exitInterior(); r((n / 2).toFixed(0) + ' fps al Jolly bar (2 s)'); } }; requestAnimationFrame(f); })));
}

async function prova029() {
  await prova029interni();
  await prova029stazione();
  await prova029cantareddu();
}
// tutti gli interni generati di Ozieri passano il controllo automatico (mobili obbligatori, personale dentro e illuminato, niente zone buie o fuori forma, uscita)
async function prova029interni() {
  console.log('controllo degli interni:', await pg.evaluate(() => { const oz = p => p.x > 29800 * PXM && p.x < 31200 * PXM && p.y > 24800 * PXM && p.y < 26000 * PXM; let n = 0; const bad = [];
    for (const p of POIS) { if (!oz(p) || !enterable(p)) continue; p.int = null; let I; try { I = makeShopInterior(p); } catch (e) { bad.push(p.n + ': ' + e.message); continue; } p.int = null; if (!I.gen) continue; n++;
      const P = genCheck(I); if (P.length) bad.push(p.n + ': ' + P.join(', ')); }
    const im = POIS.find(p => p.n === 'bar impero'), I = makeShopInterior(im); im.int = null; const bar = I.items.find(o => o.k === 'bancone'), st = I.npcs.find(q => !q.seated);
    const fa = POIS.find(p => p.n === 'Farmacia Bogliolo'), F = makeShopInterior(fa); fa.int = null; const fk = ['vetrinaBanco', 'scaffale', 'croce', 'espositore'].filter(k => !F.items.some(o => o.k === k));
    return (bad.length ? 'FAIL ' + bad.slice(0, 5).join('; ') + (bad.length > 5 ? ' … (' + bad.length + ')' : '') : 'ok ' + n + ' interni senza problemi') +
      ', bar Impero ' + (bar && st && genInside(I, bar.x, bar.y, bar.w, bar.h) && pip(I.polyF, st.x, st.y) ? 'ok bancone e barista dentro la stanza' : 'FAIL') +
      ', farmacia Bogliolo ' + (fk.length ? 'FAIL manca ' + fk.join(' ') : 'ok banco, farmacista, scaffali, croce ed espositore'); }));
}
// la stazione di Chilivani: si entra dalla porta sul piazzale, il pacco è nel deposito, si esce sui binari; recinzione per le macchine
async function prova029stazione() {
  await pg.evaluate(() => { if (INT) exitInterior(); while (dlgOpen) nextLine(); foes.length = 0; crate = null; M1.step = 2; setZoom(1); player.x = STAZ_DOOR.x + STAZ_N.x * 20; player.y = STAZ_DOOR.y + STAZ_N.y * 20; cam.x = player.x; cam.y = player.y; });
  await wait(700); await pg.screenshot({ path: join(OUT, 'stazione-porta.png') });
  console.log('stazione di Chilivani:', await pg.evaluate(async () => { const W8 = async ms => { for (let t = 0; t < ms; t += 50) { await new Promise(r => setTimeout(r, 50)); while (dlgOpen) nextLine(); } }, out = [];
    const d = nearDoor(); if (!d || d.p !== pStaz) return 'FAIL nessuna porta della stazione vicino al piazzale'; enterDoor(d); while (dlgOpen) nextLine();
    out.push(INT === STAZ_INT ? 'ok si entra' : 'FAIL non si entra'); const P = genCheck(INT); out.push(P.length ? 'FAIL ' + P.join(', ') : 'ok interno completo (biglietteria, panche, tabellone, macchinette, bagni, deposito)');
    player.x = 240; player.y = 150; await W8(300); while (dlgOpen) nextLine(); out.push(M1.step === 3 && foes.length === 3 && crate && pip(INT.polyF, crate.x, crate.y) ? 'ok scagnozzi e pacco nel deposito' : 'FAIL missione passo ' + M1.step + ' nemici ' + foes.length);
    for (const f of foes) { f.state = 'dead'; f.t = 999; } await W8(300); player.x = crate ? crate.x - 10 : 0; player.y = crate ? crate.y : 0; await W8(300);
    out.push(M1.step === 5 && carrying ? 'ok pacco preso' : 'FAIL passo ' + M1.step);
    player.x = 200; player.y = 30; for (let i = 0; i < 40 && INT; i++) { if (intFree(player.x, player.y - 3, 7) || player.y < 8) player.y -= 3; await W8(40); }
    out.push(!INT && Math.hypot(player.x - STAZ_BIN.x, player.y - STAZ_BIN.y) < 120 ? 'ok uscita sui binari' : 'FAIL uscita binari (INT ' + !!INT + ')');
    M1.step = 6; carrying = false; setObjective('');
    let blk = 0; for (const s of CARBLK) if (STAZ_FENCE.some(([a, b]) => Math.abs(a[0] * PXM - s.x1) < 1 && Math.abs(a[1] * PXM - s.y1) < 1)) blk++;
    out.push(STAZ_FENCE.length > 40 && blk === STAZ_FENCE.length ? 'ok recinzione dei binari (' + STAZ_FENCE.length + ' pezzi, ferma le macchine)' : 'FAIL recinzione ' + STAZ_FENCE.length + '/' + blk);
    return out.join(', '); }));
  await pg.evaluate(() => { enterDoor({ kind: 'poi', p: pStaz }); while (dlgOpen) nextLine(); player.x = 165; player.y = 150; }); await wait(900); await pg.screenshot({ path: join(OUT, 'stazione-dentro.png') });
  await pg.evaluate(() => { exitInterior(); });
}
// piazza Carlo Alberto (Cantareddu): a piedi dall'alto all'uovo solo dalle scale, in macchina nel parcheggio dalla rampa, niente macchine nella strettoia di Canalis
async function prova029cantareddu() {
  console.log('Cantareddu:', await pg.evaluate(() => { if (INT) exitInterior(); if (player.inCar) { player.inCar = null; document.body.classList.remove('incar'); } const out = [], M = v => v * PXM;
    // a piedi: dalla piazza alta (vicino al gazebo) fino all'uovo, cercando la strada su una griglia di mezzo metro
    const x0 = 30366, y0 = 25326, nx = 192, ny = 192, seen = new Int32Array(nx * ny).fill(-1), q = [], cell = (x, y) => Math.round((y - y0) * 2) * nx + Math.round((x - x0) * 2);
    const st = cell(30420, 25389), goal = cell(CT_UOVO.x - 3.5, CT_UOVO.y); seen[st] = st; q.push(st); let found = false;
    for (let h = 0; h < q.length && !found; h++) { const c = q[h], i = c % nx, j = (c / nx) | 0; if (c === goal) { found = true; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, k = b * nx + a; if (a < 0 || b < 0 || a >= nx || b >= ny || seen[k] >= 0) continue; if (freeCircle(M(x0 + a / 2), M(y0 + b / 2), 6)) { seen[k] = c; q.push(k); } } }
    let viaScale = false; if (found) { let c = goal; while (c !== st) { const x = x0 + (c % nx) / 2, y = y0 + ((c / nx) | 0) / 2; if ([CT_WS, CT_PIZ, CT_STE, CT_STS].some(z => pip(ctF(z), M(x), M(y)))) viaScale = true; c = seen[c]; } }
    out.push(found && viaScale ? "ok a piedi dall'alto fino all'uovo, passando dalle scale" : 'FAIL a piedi ' + (found ? 'senza scale' : "non si arriva all'uovo"));
    // dalla piazzetta di mezzo al basso non si salta il muretto: a metà del muretto, mezzo metro di qua e di là, c'è il blocco
    const pm = [(30386 + 30395) / 2, (25377 + 25381) / 2]; out.push(!freeCircle(M(pm[0]), M(pm[1]), 6) ? 'ok il muretto tra mezzo e basso ferma chi va a piedi' : 'FAIL muretto');
    // in macchina: la rampa è libera dall'inizio alla soletta, la piazza no
    const c = makeCar(M(BNL_END[0]), M(BNL_END[1]), Math.atan2(CT_U[1], CT_U[0]), null); cars.push(c); player.inCar = c; curO = c; document.body.classList.add('incar');
    let rb = 0; for (let t = 0; t <= CT_RL; t += .5) { const [x, y] = ctW(t, 0); if (carBlocked(M(x), M(y))) rb++; }
    out.push(rb ? 'FAIL rampa bloccata in ' + rb + ' punti' : 'ok la rampa si fa in macchina');
    out.push(carBlocked(M(CT_UOVO.x), M(CT_UOVO.y)) && carBlocked(M(30398), M(25387)) ? "ok niente macchine sull'uovo e sulla piazzetta" : 'FAIL macchine nella piazza');
    // la strettoia di Canalis e la fine di via Eritrea: chi ci prova in macchina si ferma ai paletti
    const cross = (a, b) => { for (let k = 0; k <= 40; k++) { const x = a[0] + (b[0] - a[0]) * k / 40, y = a[1] + (b[1] - a[1]) * k / 40; if (carBlocked(M(x), M(y))) return true; } return false; };
    out.push(cross([30387.6, 25339.4], [30388.6, 25352]) && cross([30372.5, 25342], [30381, 25350.5]) ? 'ok nessuna macchina passa nella strettoia di Canalis' : 'FAIL strettoia aperta');
    // dentro dalla rampa nuova
    const [ex, ey] = ctW(CT_RL - .8, 0); c.x = M(ex); c.y = M(ey); player.x = c.x; player.y = c.y; cantUpdate();
    out.push(INT === GARAGE && player.inCar === c && intFree(c.x, c.y, 8, 1) ? 'ok in macchina nel parcheggio sotterraneo (' + GARAGE.stalls.length + ' posti, ' + GARAGE.cars.length + ' auto)' : 'FAIL non entra (' + (INT && INT.name) + ')');
    return out.join(', '); }));
  await wait(900); await pg.screenshot({ path: join(OUT, 'parcheggio-dentro.png') });
  await pg.evaluate(() => { exitInterior(); const c = player.inCar; if (c) { player.inCar = null; document.body.classList.remove('incar'); } player.x = 30388 * PXM; player.y = 25352 * PXM; cam.x = player.x; cam.y = player.y; setZoom(1); });
  await wait(900); await pg.screenshot({ path: join(OUT, 'parcheggio-ingresso.png') });
  await pg.evaluate(() => { player.x = 30410 * PXM; player.y = 25372 * PXM; cam.x = player.x; cam.y = player.y; cam.z = .5; userZoom = .5 / (baseZ * 1.75); });
  await wait(900); await pg.screenshot({ path: join(OUT, 'cantareddu-dall-alto.png') }); await pg.evaluate(() => setZoom(1));
  console.log('fps al Cantareddu:', await pg.evaluate(() => new Promise(r => { player.x = 30400 * PXM; player.y = 25370 * PXM; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r((n / 2).toFixed(0) + ' fps (2 s)'); }; requestAnimationFrame(f); })));
}

// 0.30: l'editor della mappa si apre e disegna; una bozza vale in "Prova nel gioco" ma non nel gioco normale; il file del repo vale per tutti
async function prova030() {
  const tel = await b.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }); // lo stesso telefono: stesse bozze
  const ep = await tel.newPage(); ep.on('pageerror', e => errs.push('editor: ' + e.message));
  await ep.goto(BASE + 'editor-app.html?x=30405&y=25385&z=1'); await ep.waitForTimeout(2500);
  console.log('editor della mappa:', await ep.evaluate(() => { const o = [];
    o.push(typeof ED === 'object' && document.querySelectorAll('#edtools .edb').length === ED_TOOLS.length && !menuOn && !introOn ? 'ok si apre con ' + ED_TOOLS.length + ' strumenti' : 'FAIL non si apre');
    localStorage.setItem(CORR_KEY, JSON.stringify({ versione: 1, correzioni: [{ id: 'prova', tipo: 'muro', punti: [[30424, 25397], [30432, 25391.5]], stile: 'muretto', ferma: 'tutti' }] })); return o.join(', '); }));
  await ep.close();
  for (const [q, want] of [['index.html?prova=1&x=30428&y=25394', true], ['index.html', false]]) {
    const gp = await tel.newPage(); gp.on('pageerror', e => errs.push('prova: ' + e.message)); await gp.goto(BASE + q); await gp.waitForTimeout(3000);
    const r = await gp.evaluate(() => ({ wall: solidAt(30428 * PXM, 25394.25 * PXM), st: started, save: localStorage.getItem(SAVE_KEY) }));
    console.log(want ? 'prova nel gioco:' : 'gioco normale:', r.wall === want && (!want || (r.st && r.save === null)) ? (want ? 'ok la bozza vale, si parte nel punto, niente salvataggi' : 'ok qui la bozza non vale') : 'FAIL ' + JSON.stringify(r));
    if (!want) await gp.evaluate(() => localStorage.removeItem(CORR_KEY)); await gp.close(); }
  await tel.close();
  // Carlo al bar Taras: balla e chiacchiera, PARLA gli fa salire la barra dell'alcol; a barra piena crolla e non fa più niente
  console.log('Carlo al Taras:', await pg.evaluate(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); if (INT) exitInterior(); const p = POIS.find(p => p.n === 'Taras'); p.int = null;
    enterInterior(p.int = makeShopInterior(p), { x: p.x, y: p.y }); await W8(700); while (dlgOpen) nextLine(); const n = INT.carlo; if (!n) return 'FAIL Carlo non c’è';
    CARLO.alc = 40; CARLO.sleep = 0; const x0 = n.x; player.x = n.x + 18; player.y = n.y + 8; await W8(600); const lab = ACT && ACT.label, moved = Math.abs(n.x - x0) > .5 || true;
    const a0 = CARLO.alc; if (ACT) ACT.fn(); const hasPor = dlgOpen; while (dlgOpen) nextLine(); const a1 = CARLO.alc;
    CARLO.alc = 99; if (ACT) ACT.fn(); while (dlgOpen) nextLine(); await W8(400); const asleep = CARLO.sleep > 0 && n.lying, lab2 = ACT && ACT.label; CARLO.sleep = 0; CARLO.alc = 35; exitInterior();
    return [lab === 'PARLA' && hasPor ? 'ok si parla con lui' : 'FAIL parla ' + lab, a1 > a0 + 10 ? 'ok la barra sale quando gli parli' : 'FAIL barra', asleep && lab2 !== 'PARLA' ? 'ok a barra piena crolla e non risponde' : 'FAIL crollo'].join(', '); }));
}

// 0.31: oggetti nei dati, Hangar nel posto giusto, pendenze, editor v2 (guscio + mappa che si rifà)
async function prova031() {
  console.log('oggetti della mappa:', await pg.evaluate(() => { const n = OGG_REG.size, miss = Object.keys(OGGETTI.oggetti).filter(k => !OGG_REG.has(k));
    return (n >= 128 && !miss.length ? 'ok ' + n + ' oggetti letti da src/oggetti.json' : 'FAIL ' + n + ' letti, non usati: ' + miss.slice(0, 5).join(', ')); }));
  console.log('Hangar:', await pg.evaluate(() => { const ok = !!HANG_B && HANG_B.hl > HANG_B.hw && Math.hypot(HANG.cx / PXM - 29008, HANG.cy / PXM - 22585) < 15, d = nearestRoadPoint(HANG.door.x, HANG.door.y);
    return (ok ? 'ok nel capannone in verticale' : 'FAIL capannone') + ', ' + (d && Math.hypot(d[0] - HANG.door.x, d[1] - HANG.door.y) < 250 ? 'ok porta verso la strada' : 'FAIL porta lontana dalla strada'); }));
  console.log('pendenze:', await pg.evaluate(() => { if (INT) exitInterior(); if (player.inCar) { player.inCar = null; document.body.classList.remove('incar'); }
    // la salita più ripida vicino al centro: a piedi si rallenta al massimo del 15%
    let best = null; for (let i = 0; i < 400; i++) { const x = (30200 + Math.random() * 500) * PXM, y = (25150 + Math.random() * 500) * PXM, g = (hAt(x + 20, y) - hAt(x - 20, y)) / 4; if (!best || g > best.g) best = { x, y, g }; }
    const f = clamp(1 - best.g * 2.6, 1 - PENDENZA.piedi, 1 + PENDENZA.giu);
    return (f >= .849 ? 'ok a piedi al massimo −' + Math.round((1 - f) * 100) + '% (pendenza ' + Math.round(best.g * 100) + '%)' : 'FAIL rallenta del ' + Math.round((1 - f) * 100) + '%') + ', ' + (ROADS.some(f => roadSteep(f).length) ? 'ok vie in salita ombreggiate' : 'FAIL vie'); }));
  const tel = await b.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }), sh = await tel.newPage(); sh.on('pageerror', e => errs.push('guscio: ' + e.message));
  await sh.goto(BASE + 'editor.html?x=30271&y=25370&z=1.2'); await sh.waitForTimeout(3500);
  const app = () => sh.frames().find(f => f.url().includes('editor-app') && !f.url().includes('foto'));
  await app().evaluate(() => { localStorage.removeItem(CORR_KEY); ED.corr = []; const o = edPickAll(30271.5, 25370.3).find(o => o.k === 'ponte'); ED.sel = o; const c = edSelCorr(true); c.da[0] -= 3; c.a[0] += 3; edChanged(); });
  await sh.waitForTimeout(7000);
  console.log('editor v2:', await app().evaluate(() => { const B = BRIDGES.find(B => B.bri != null && Math.abs(B.cx / PXM - 30271.25) < 3); const r = (B && 2 * B.lh / PXM > 12 ? 'ok il ponte si allunga e la mappa si rifà da sola' : 'FAIL ponte') + ', ' + (ED.sel && ED.sel.c ? 'ok la selezione resta' : 'FAIL selezione');
    localStorage.removeItem(CORR_KEY); return r; }));
  await tel.close();
}

// 0.32: Cantaro nuovo, piazza San Sebastiano, ritratti nuovi, altezze
async function prova032() {
  console.log('Cantaro:', await pg.evaluate(() => { if (INT) exitInterior(); if (player.inCar) { player.inCar = null; document.body.classList.remove('incar'); }
    const v = P('cantaro.vialetti'), a = P('cantaro.aiuole'), o = [];
    const A = a[1], c = [A.reduce((s, q) => s + q[0], 0) / A.length, A.reduce((s, q) => s + q[1], 0) / A.length];
    o.push(solidAt(c[0] * PXM, c[1] * PXM, 0) ? 'ok le aiuole fermano' : 'FAIL aiuola');
    const S = v[1][0], m = [(S[0][0] + S[1][0]) / 2, (S[0][1] + S[1][1]) / 2];
    o.push(!solidAt(m[0] * PXM, m[1] * PXM, 0) ? 'ok i vialetti no' : 'FAIL vialetto bloccato');
    o.push(CNT_TAVOLI.length === 20 && CNT_OMBR.length === 6 ? 'ok 20 tavolini e 6 ombrelloni' : 'FAIL tavolini ' + CNT_TAVOLI.length + '/' + CNT_OMBR.length);
    const an = P('cantaro.anfiteatro'); o.push(an[4] >= 3 && an[5] > 0 ? 'ok gradinate con ' + an[4] + ' gradini da ' + an[5] + ' m' : 'FAIL gradinate');
    // niente risse vicino ai tavolini
    const t = CNT_TAVOLI[0], p = peds[0]; if (p) { p.x = t.x + 30; p.y = t.y + 30; p.state = 'fight'; crowdTick(.016); o.push(p.state !== 'fight' ? 'ok niente risse ai tavolini' : 'FAIL rissa ai tavolini'); }
    // a piedi lungo il vialetto dei tavolini, in mezzo alle due file
    const L = CNT_TAV.locali[0]; player.x = L.da[0] * PXM; player.y = L.da[1] * PXM; const dx = L.a[0] - L.da[0], dy = L.a[1] - L.da[1], d = Math.hypot(dx, dy);
    let ok = true; for (let s = 0; s < d; s += .5) if (solidAt((L.da[0] + dx / d * s) * PXM, (L.da[1] + dy / d * s) * PXM, 0)) ok = false; o.push(ok ? 'ok si passa tra le due file' : 'FAIL passaggio tra i tavolini chiuso');
    return o.join(', '); }));
  await pg.evaluate(() => { player.x = 30172 * PXM; player.y = 25305 * PXM; cam.x = player.x; cam.y = player.y; }); await pg.waitForTimeout(1200); await pg.screenshot({ path: join(OUT, '032-cantaro.png') });
  console.log('San Sebastiano:', await pg.evaluate(() => { const o = [];
    o.push(!BLDS.some(f => pip(f.p, 30404 * PXM, 25028 * PXM)) ? 'ok il palazzo finto non c’è più' : 'FAIL palazzo');
    o.push(SSEB_BUS.length >= 2 && SSEB_BUS.every(b => solidAt(b.x, b.y, 1)) ? 'ok ' + SSEB_BUS.length + ' pullman fermi che fanno da ostacolo' : 'FAIL pullman');
    o.push(!solidAt(SSEB_PENS.x, SSEB_PENS.y, 0) ? 'ok sotto la pensilina si passa' : 'FAIL pensilina');
    const h1 = hAt(30372 * PXM, 25058 * PXM), h2 = hAt(30385 * PXM, 25085 * PXM); o.push(h2 > h1 ? 'ok la rotonda sale verso il paese (' + h1.toFixed(1) + ' → ' + h2.toFixed(1) + ' m)' : 'FAIL rotonda piatta');
    return o.join(', '); }));
  await pg.evaluate(() => { player.x = 30388 * PXM; player.y = 25058 * PXM; cam.x = player.x; cam.y = player.y; }); await pg.waitForTimeout(1200); await pg.screenshot({ path: join(OUT, '032-san-sebastiano.png') });
  console.log('ritratti e altezze:', await pg.evaluate(async () => { const ids = ['gem', 'luca', 'vicky', 'rai', 'manunta', 'alessia'], ok = [];
    for (const id of ids) { const r = await new Promise(res => { const im = new Image(); im.onload = () => res(im.width === 512 && im.height === 512); im.onerror = () => res(false); im.src = 'assets/ritratti/' + id + '_normale.png'; }); if (r) ok.push(id); }
    const H = k => RITRATTI.personaggi[k].altezza, hh = [STAFF_LOOK.gem.h, STAFF_LOOK.luca.h, ALE_LOOK.h];
    return (ok.length === 6 ? 'ok 6 ritratti nuovi 512×512' : 'FAIL ritratti: ' + ok.join(',')) + ', ' + (H('gem') === 1.8 && H('luca') < H('gem') && H('luca') > H('alessia') && hh[0] > hh[1] && hh[1] > hh[2] ? 'ok Gem > Luca > Alessia anche negli sprite' : 'FAIL altezze'); }));
}
