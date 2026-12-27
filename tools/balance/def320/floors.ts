import { ITEMS, itemByKey } from '../../../apps/web/src/items.ts';
import { FLOORS, MONSTERS, monsterToHit, fieldHpMul, fieldDmgMul, floorCurve, knightMul } from '../../../apps/web/src/hell.ts';
import { armorClass } from '../../../packages/shared/src/rules.ts';
import fs from 'fs';
const src=fs.readFileSync('../../../apps/web/src/main.ts','utf8'); const m=/const ARMOR_SLOT[^=]*= (\{[^;]*\});/.exec(src) ?? /ARMOR_SLOT[^=]*= (\{[^;]*\});/.exec(fs.readFileSync('../../../apps/web/src/items.ts','utf8')); const AS=eval('('+m![1]+')');
const slot=(it:any)=>it.clothes?(it.clothes.part==='top'?'top':'legs'):it.wear?it.wear:AS[it.sprite??it.key];
const hellDmgMul=(f:number)=>1+0.15*(Math.min(f,5)-1)+0.09*Math.max(0,f-5);
const out:any={floors:[],best:{}};
for(const F of FLOORS){ const f=F.floor; const ms=F.monsters.map(k=>MONSTERS[k]).filter(m=>m&&!m.swarm&&!m.meek); const c=floorCurve(f); const avg=(g:(m:any)=>number)=>ms.reduce((s,m)=>s+g(m),0)/ms.length; const b=MONSTERS[F.boss];
 out.floors.push({f,hp:avg(m=>m.hp*fieldHpMul(f)*c.hp*(1+0.25*Math.min(f-1,7)+0.05*Math.max(0,f-8))),dmg:avg(m=>(m.dmg[0]+m.dmg[1])/2*fieldDmgMul(f)*c.dmg*knightMul(m.key,f)*hellDmgMul(f)),ai:avg(m=>m.atk),hit:avg(m=>monsterToHit(m.key)),bhit:b?monsterToHit(b.key):0,bdmg:b?(b.dmg[0]+b.dmg[1])/2:0,n:ms.length}); }
const SL=['offhand','head','top','body','hands','legs','shins','feet','back','ring','ring2','neck','ear'];
for(const f of [1,3,5,8,10,13,15]) { const row:any={}; let sum=0; for(const s of SL){ const q=s==='ring2'?'ring':s; const l=(ITEMS as any[]).filter(i=>i.hell&&i.cat==='armor'&&slot(i)===q&&i.def&&!i.femOnly&&(i.floor?i.floor<=f:i.sale?Math.min(...i.sale)<=f:(i.store==='drop'||i.store==='star'?f>=13:true))).sort((a,b)=>b.def-a.def); const it=l[s==='ring2'?1:0]??l[0]; row[s]=it?`${it.name.ko} ${it.def}`:'-'; sum+=it?.def??0; } out.best[f]={sum,row}; }
fs.writeFileSync('floors.json',JSON.stringify(out,null,1)); for(const r of out.floors) console.log(r.f,'hp',r.hp.toFixed(0),'한대',r.dmg.toFixed(0),'간격',r.ai.toFixed(2),'명중+',r.hit.toFixed(0),'층주명중+',r.bhit);
for(const f in out.best) console.log(f+'층 가게+드랍 최고 방어 합',out.best[f].sum, f==='15'||f==='8'?JSON.stringify(out.best[f].row):'');
