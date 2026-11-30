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
for (const [k, how] of [['pizzeria', 'custom'], ['tabacchi', 'custom'], ['farmac', 'n'], ['cantaro', 'custom']]) {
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
console.log(errs.length ? 'ERRORI:\n' + errs.join('\n') : 'Nessun errore JS');
await b.close();
