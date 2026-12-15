import { invoke } from "@forge/bridge";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const demo={shipConfidence:51,headline:"1 issue(s) will miss unless unblocked/re-planned today",counts:{critical:1,"at-risk":2,watch:0,healthy:1},overloaded:[],queue:[
{key:"APP-101",summary:"Checkout payment timeout on retry",score:96,band:"critical",nextAction:"Unblock APP-88 first",reasons:[{pts:34,why:"Overdue by 3d"},{pts:18,why:"Priority Highest"},{pts:12,why:"Blocked by APP-88"},{pts:10,why:"No update for 9d"},{pts:8,why:"Large estimate (8 pts)"},{pts:8,why:"Reopened 1x"},{pts:6,why:"No linked decision/doc (context debt)"}]},
{key:"APP-102",summary:"Migrate session tokens",score:69,band:"at-risk",nextAction:"Assign an owner today",reasons:[{pts:28,why:"Due in 1d"},{pts:14,why:"Priority High"},{pts:12,why:"Unassigned"},{pts:6,why:"No linked decision/doc (context debt)"},{pts:5,why:"No update for 4d"}]},
{key:"APP-104",summary:"Search relevance tuning",score:66,band:"at-risk",nextAction:"Unblock APP-90 first",reasons:[{pts:16,why:"No update for 15d"},{pts:14,why:"Priority High"},{pts:12,why:"Blocked by APP-90"},{pts:10,why:"Due in 6d"},{pts:8,why:"Large estimate (13 pts)"},{pts:6,why:"No linked decision/doc (context debt)"}]},
{key:"APP-103",summary:"Onboarding email copy",score:18,band:"healthy",nextAction:"On track — keep cadence",reasons:[{pts:8,why:"Priority Medium"},{pts:6,why:"No linked decision/doc (context debt)"}]}]};
function render(r,live){
  $("score").textContent=r.shipConfidence;
  $("headline").textContent=r.headline;
  $("mode").textContent=live?"Live from your Jira data · read-only":"Demo data (open inside Jira for live scores)";
  const c=r.counts||{};
  $("counts").innerHTML=["critical","at-risk","watch","healthy"].map(b=>`<span class="b ${b}">${b}: ${c[b]||0}</span>`).join(" ");
  $("overload").innerHTML=(r.overloaded&&r.overloaded.length)?`<p class="warn">Overloaded: ${r.overloaded.map(o=>esc(o.name)+" ("+o.load+")").join(", ")}</p>`:"";
  $("queue").innerHTML=(r.queue||[]).map(q=>`<div class="card"><div class="row"><b>${esc(q.key)} · ${q.score}</b><span class="b ${esc(q.band)}">${esc(q.band.toUpperCase())}</span></div>
  <div>${esc(q.summary||"")}</div><div class="bar"><div class="fill" style="width:${q.score}%"></div></div>
  <p class="next">→ ${esc(q.nextAction)}</p><p class="why">${(q.reasons||[]).map(x=>esc(x.why)+" (+"+x.pts+")").join(" · ")}</p></div>`).join("")||"<p>No open issues found. Sprint looks shippable.</p>";
}
(async()=>{ try{ const r=await invoke("resolver",{}); if(r&&typeof r.shipConfidence==="number"){render(r,true);return;} throw new Error("bad payload"); }catch(e){ render(demo,false); } })();
