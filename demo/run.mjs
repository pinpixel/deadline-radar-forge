
import {radar,whatIf} from "../src/engine.js"; import {mockIssues} from "../src/mock.js";
const r=radar(mockIssues);
console.log(`\nDEADLINE RADAR  ship-confidence ${r.shipConfidence}/100`);
console.log(r.headline, r.counts);
for(const q of r.queue) console.log(` ${q.key} ${String(q.score).padStart(3)} [${q.band}] ${q.summary}\n      -> ${q.nextAction}  (${q.reasons.map(x=>x.why).join("; ")})`);
const w=whatIf(mockIssues,{"APP-101":{unblock:true,touch:true,linkDoc:"Decision doc"},"APP-102":{assign:"Citra",linkDoc:"Spec"}});
console.log(`\nWhat-if (unblock APP-101, assign APP-102): ${w.before} -> ${w.after} (+${w.delta})`);
