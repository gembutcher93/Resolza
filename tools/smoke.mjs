// Prova veloce nel browser: avvia la partita, entra in qualche locale, fa una rissa e salva screenshot.
// Uso:  npm i -D playwright && npx playwright install chromium   (una volta sola)
//       node tools/smoke.mjs        → screenshot in tools/shots/, errori stampati a schermo
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'tools', 'shots'); mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 400, height: 820 }, hasTouch: true, isMobile: true });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(pathToFileURL(join(ROOT, 'index.html')).href); await pg.waitForTimeout(2500);
await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} document.getElementById('boot')?.click(); });
await pg.waitForTimeout(300);
await pg.evaluate(() => { endIntro(false); hideMenu(); player.name = 'Test'; player.inv = {}; beginGame(3); });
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
// viste della mappa: ponte, piazza, campo da calcio, parcheggio, La Centrale
for (const [n, x, y, z] of [['ponte', 30273, 25371, 2], ['piazza-intera', 30325, 25238, .48], ['portico', 30298, 25212, 1.6], ['fontana', 30332, 25226, 2.4], ['veranda-torino', 30335, 25265.5, 1.6], ['gazebo-cardinale', 30352, 25290, 1.6], ['calcio', 30517, 25068, .5], ['parcheggio', 30532, 25807, .7], ['centrale', 30305, 25368, 1.4], ['studio', 30487, 25375, 2.2]]) {
  await pg.evaluate(([x, y, z]) => { if (INT) exitInterior(); player.x = x * 10; player.y = y * 10; updLv(player); cam.x = player.x; cam.y = player.y; cam.z = z; userZoom = z / (baseZ * 1.75); }, [x, y, z]);
  await pg.waitForTimeout(1500); await pg.screenshot({ path: join(OUT, 'map-' + n + '.png') });
}
console.log('FPS (2 s a piazza Garibaldi):', await pg.evaluate(() => new Promise(r => { player.x = 303400; player.y = 252750; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); })));
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close();
