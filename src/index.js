
// Forge entry points. In production @forge/api provides Jira REST access as the
// app/user; locally the same handlers run against mock data (see demo/).
import { radar, whatIf } from "./engine.js";
import { mockIssues } from "./mock.js";

async function fetchIssues(projectKey){
  try{
    const { default: api, route } = await import("@forge/api");
    const jql = projectKey ? `project = ${projectKey} AND statusCategory != Done` : "statusCategory != Done";
    const res = await api.asApp().requestJira(route`/rest/api/3/search/jql`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({jql, maxResults:100,
        fields:["summary","status","priority","duedate","updated","assignee","issuelinks","customfield_10016"]})});
    const data = await res.json();
    return (data.issues||[]).map(i=>({key:i.key,summary:i.fields.summary,
      status:i.fields.status?.name,priority:i.fields.priority?.name,
      dueDate:i.fields.duedate,updatedAt:i.fields.updated,
      assignee:i.fields.assignee?.displayName||null,
      storyPoints:i.fields.customfield_10016||0,
      blockedBy:(i.fields.issuelinks||[]).filter(l=>l.type?.name==="Blocks"&&l.inwardIssue)
        .map(l=>({key:l.inwardIssue.key,status:l.inwardIssue.fields?.status?.name})),
      linkedDocs:[]}));
  }catch{ return mockIssues; } // local/demo fallback, clearly synthetic
}
export async function getRadar(payload={}){ return radar(await fetchIssues(payload.projectKey)); }
export async function simulate(payload={}){ return whatIf(await fetchIssues(payload.projectKey), payload.fixes||{}); }
// Rovo agent actions (declared in manifest.yml)
export async function agentRadar(payload={}){ const r=await getRadar(payload);
  return {headline:r.headline,shipConfidence:r.shipConfidence,counts:r.counts,
    topActions:r.queue.slice(0,5).map(q=>`${q.key} (${q.score}/100): ${q.nextAction}`)}; }
