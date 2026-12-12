
// Deadline Radar — deterministic, explainable risk engine (no LLM, no network).
// Every point is traceable to a Jira field, so a lead can audit the score.
const DAY=86400000;
const PRIORITY={Highest:18,High:14,Medium:8,Low:3,Lowest:0};
function clamp(n,a=0,b=100){return Math.max(a,Math.min(b,Math.round(n)))}
function daysBetween(a,b){return (new Date(b)-new Date(a))/DAY}

export function scoreIssue(issue, now=new Date()){
  const reasons=[]; let s=0;
  const add=(pts,why)=>{if(pts>0){s+=pts;reasons.push({pts,why})}};
  const done=/done|closed|resolved/i.test(issue.status||"");
  if(done) return {key:issue.key,score:0,band:"done",reasons:[{pts:0,why:"Done"}],nextAction:"No action"};
  add(PRIORITY[issue.priority]??8,`Priority ${issue.priority||"Medium"}`);
  if(issue.dueDate){
    const d=daysBetween(now,issue.dueDate);
    if(d<0) add(34,`Overdue by ${Math.ceil(-d)}d`);
    else if(d<=1) add(28,`Due in ${Math.max(0,Math.ceil(d))}d`);
    else if(d<=3) add(20,`Due in ${Math.ceil(d)}d`);
    else if(d<=7) add(10,`Due in ${Math.ceil(d)}d`);
  } else add(6,"No due date set");
  const stale=issue.updatedAt?daysBetween(issue.updatedAt,now):0;
  if(stale>=14) add(16,`No update for ${Math.floor(stale)}d`);
  else if(stale>=7) add(10,`No update for ${Math.floor(stale)}d`);
  else if(stale>=3) add(5,`No update for ${Math.floor(stale)}d`);
  const blockers=(issue.blockedBy||[]).filter(b=>!/done|closed/i.test(b.status||""));
  add(Math.min(24,blockers.length*12), blockers.length?`Blocked by ${blockers.map(b=>b.key).join(", ")}`:"");
  if(!issue.assignee) add(12,"Unassigned");
  if((issue.storyPoints??0)>=8) add(8,`Large estimate (${issue.storyPoints} pts)`);
  else if((issue.storyPoints??0)>=5) add(4,`Estimate ${issue.storyPoints} pts`);
  if(!issue.linkedDocs?.length) add(6,"No linked decision/doc (context debt)");
  if(issue.reopened) add(8,`Reopened ${issue.reopened}x`);
  const score=clamp(s);
  const band=score>=70?"critical":score>=45?"at-risk":score>=25?"watch":"healthy";
  const nextAction = blockers.length?`Unblock ${blockers[0].key} first`
    : !issue.assignee?"Assign an owner today"
    : issue.dueDate&&daysBetween(now,issue.dueDate)<0?"Re-plan or descope now — overdue"
    : stale>=7?"Ask owner for a status update"
    : !issue.linkedDocs?.length?"Link the decision/doc that defines done"
    : "On track — keep cadence";
  return {key:issue.key,summary:issue.summary,assignee:issue.assignee||null,score,band,reasons:reasons.sort((a,b)=>b.pts-a.pts),nextAction};
}

export function radar(issues, now=new Date()){
  const scored=issues.map(i=>scoreIssue(i,now)).sort((a,b)=>b.score-a.score);
  const open=scored.filter(x=>x.band!=="done");
  const counts={critical:0,"at-risk":0,watch:0,healthy:0,done:0};
  scored.forEach(x=>counts[x.band]++);
  // Ship-confidence: 100 minus weighted risk of open work (critical hurts most).
  const penalty=open.reduce((t,x)=>t+x.score,0)/Math.max(1,open.length);
  const shipConfidence=clamp(100-penalty*0.9-(counts.critical*4));
  const owners={};
  open.forEach(x=>{const o=x.assignee||"Unassigned";owners[o]=(owners[o]||0)+x.score});
  const overloaded=Object.entries(owners).filter(([,v])=>v>=120).map(([name,load])=>({name,load}));
  return {generatedAt:new Date(now).toISOString(),shipConfidence,counts,overloaded,
    queue:open.slice(0,10),all:scored,
    headline: counts.critical?`${counts.critical} issue(s) will miss unless unblocked/re-planned today`
      : counts["at-risk"]?`${counts["at-risk"]} issue(s) at risk this sprint`:"Sprint looks shippable"};
}

// What-if: simulate interventions without touching Jira.
export function whatIf(issues, fixes, now=new Date()){
  const before=radar(issues,now);
  const patched=issues.map(i=>{
    const f=fixes[i.key]; if(!f) return i;
    const copy={...i};
    if(f.unblock) copy.blockedBy=[];
    if(f.assign) copy.assignee=f.assign;
    if(f.extendDays&&copy.dueDate) copy.dueDate=new Date(new Date(copy.dueDate).getTime()+f.extendDays*DAY).toISOString();
    if(f.linkDoc) copy.linkedDocs=[...(copy.linkedDocs||[]),f.linkDoc];
    if(f.touch) copy.updatedAt=new Date(now).toISOString();
    return copy;
  });
  const after=radar(patched,now);
  return {before:before.shipConfidence,after:after.shipConfidence,delta:after.shipConfidence-before.shipConfidence,afterRadar:after};
}
