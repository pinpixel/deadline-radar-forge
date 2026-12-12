
import {test} from "node:test"; import assert from "node:assert";
import {scoreIssue,radar,whatIf} from "../src/engine.js";
import {mockIssues} from "../src/mock.js";
test("overdue+blocked+highest is critical with reasons",()=>{
  const r=scoreIssue(mockIssues[0]); assert.equal(r.band,"critical");
  assert.ok(r.score>=70); assert.ok(r.reasons.length>=4); assert.match(r.nextAction,/Unblock/);});
test("done scores zero",()=>assert.equal(scoreIssue(mockIssues[4]).score,0));
test("healthy issue stays low",()=>assert.ok(scoreIssue(mockIssues[5]).score<25));
test("radar ranks and counts",()=>{const r=radar(mockIssues);
  assert.equal(r.queue[0].key,"APP-101"); assert.ok(r.shipConfidence<70); assert.ok(r.counts.critical>=1);});
test("what-if unblock+assign improves confidence",()=>{
  const w=whatIf(mockIssues,{"APP-101":{unblock:true,touch:true,linkDoc:"Decision"},"APP-102":{assign:"Citra",linkDoc:"Spec"}});
  assert.ok(w.after>w.before); assert.ok(w.delta>0);});
test("unassigned flagged",()=>assert.match(scoreIssue(mockIssues[1]).nextAction,/Assign/));
