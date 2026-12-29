// Runs the prototype's own game logic. Usage: node design/check.mjs
import fs from 'node:fs';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('./screens.html',import.meta.url),'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const L=new Function(src+';return{HI,NICK,en,makeSheet,ticketFor,cellsFor,checkClaim,WORDS}')();
assert.equal(L.HI.length,90);assert.equal(new Set(L.HI).size,90);assert.equal(L.NICK.length,90);assert.equal(L.en(47),'Forty-seven');assert.equal(L.en(90),'Ninety');
let sheets=0;
for(const w of L.WORDS)for(let n=1;n<=99;n++){const s=L.makeSheet(`${w} ${n}`);sheets++;
  assert.deepEqual(s.flat(2).filter(Boolean).sort((a,b)=>a-b),Array.from({length:90},(_,i)=>i+1));
  for(const t of s){t.forEach(r=>assert.equal(r.filter(Boolean).length,5));
    for(let c=0;c<9;c++){const col=t.map(r=>r[c]).filter(Boolean);assert(col.length>=1&&col.length<=3);assert.deepEqual(col,[...col].sort((a,b)=>a-b));
      col.forEach(v=>assert(v>=(c?c*10:1)&&v<=(c===8?90:c*10+9)))}}}
assert.deepEqual(L.ticketFor('mango  42 b'),L.makeSheet('MANGO 42')[1]);assert.equal(L.ticketFor('MANGO 42 G'),null);assert.equal(L.ticketFor('WRONG 1 A'),null);
const t=L.ticketFor('MANGO 42 A'),top=L.cellsFor('top',t),all=t.flat().filter(Boolean),out=Array.from({length:90},(_,i)=>i+1).find(n=>!all.includes(n));
let v=L.checkClaim('top',t,top);assert(v.ok&&v.completedOn===top[4]&&v.ago===0);
v=L.checkClaim('top',t,[...top,out]);assert(v.ok&&v.ago===1&&v.completedOn===top[4]);
v=L.checkClaim('top',t,top.slice(1));assert(!v.ok);assert.deepEqual(v.missing,[top[0]]);
v=L.checkClaim('early',t,all.slice(0,6));assert(v.ok&&v.completedOn===all[4]&&v.ago===1);assert(!L.checkClaim('early',t,all.slice(0,4)).ok);
const cs=L.cellsFor('corners',t),bot=L.cellsFor('bottom',t);assert.deepEqual(cs,[top[0],top[4],bot[0],bot[4]]);assert(L.checkClaim('corners',t,cs).ok);
assert(L.checkClaim('full',t,all).ok);assert(!L.checkClaim('full',t,all.slice(1)).ok);
console.log(`ok: ${sheets} sheets, ${sheets*6} tickets`);
