
// Synthetic demo data only — no real user/project data.
const d=(n)=>new Date(Date.now()+n*86400000).toISOString();
export const mockIssues=[
 {key:"APP-101",summary:"Checkout payment timeout on retry",status:"In Progress",priority:"Highest",dueDate:d(-2),updatedAt:d(-9),assignee:"Ari",storyPoints:8,blockedBy:[{key:"APP-88",status:"In Progress"}],linkedDocs:[],reopened:1},
 {key:"APP-102",summary:"Migrate session tokens",status:"To Do",priority:"High",dueDate:d(1),updatedAt:d(-4),assignee:null,storyPoints:5,blockedBy:[],linkedDocs:[]},
 {key:"APP-103",summary:"Onboarding email copy",status:"In Review",priority:"Medium",dueDate:d(4),updatedAt:d(-1),assignee:"Bima",storyPoints:3,blockedBy:[],linkedDocs:["Confluence: Launch decisions"]},
 {key:"APP-104",summary:"Search relevance tuning",status:"In Progress",priority:"High",dueDate:d(6),updatedAt:d(-15),assignee:"Ari",storyPoints:13,blockedBy:[{key:"APP-90",status:"To Do"}],linkedDocs:[]},
 {key:"APP-105",summary:"Fix flaky CI shard",status:"Done",priority:"Medium",dueDate:d(-1),updatedAt:d(-1),assignee:"Citra",storyPoints:2,blockedBy:[],linkedDocs:["Runbook"]},
 {key:"APP-106",summary:"Accessibility pass: forms",status:"To Do",priority:"Low",dueDate:d(12),updatedAt:d(-2),assignee:"Citra",storyPoints:3,blockedBy:[],linkedDocs:["WCAG checklist"]},
];
