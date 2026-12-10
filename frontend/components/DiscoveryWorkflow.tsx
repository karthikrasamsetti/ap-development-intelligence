"use client";
import {useState} from "react";
type Source={key:string;name:string;url:string};
type Proposal={id:number;parent_source_key:string;url:string;title:string;status:string;last_snapshot_id:number|null;created_at:string};
type Rank={id:number;score?:number;priority?:string;reasons?:string[];similar_title_proposal_ids?:number[]};
type Event={id:number;proposal_id:number|null;action:string;detail:string;created_at:string};
const button={padding:"10px 14px",border:"1px solid #147e80",borderRadius:8,background:"white",color:"#125e60",cursor:"pointer"};
function safeUrl(s:string){try{return new URL(s).protocol==="https:";}catch{return false;}}
export default function DiscoveryWorkflow(){
 const [token,setToken]=useState(""),[sources,setSources]=useState<Source[]>([]),[proposals,setProposals]=useState<Proposal[]>([]);
 const [ranking,setRanking]=useState<Rank[]>([]),[events,setEvents]=useState<Event[]>([]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState(""),[reason,setReason]=useState("");
 const [status,setStatus]=useState("proposed"),[loaded,setLoaded]=useState(false);
 async function api(action:string,id?:string,body?:unknown){
  const q=new URLSearchParams({action});if(id)q.set("id",id);
  const response=await fetch(`/api/admin/discovery-workflow?${q}`,{method:body!==undefined||["scan","ingest","extract"].includes(action)?"POST":"GET",
   headers:{"X-Admin-Token":token,...(body!==undefined?{"Content-Type":"application/json"}:{})},
   ...(body!==undefined?{body:JSON.stringify(body)}:{}),cache:"no-store"});
  const result=await response.json();if(!response.ok)throw Error(typeof result.detail==="string"?result.detail:JSON.stringify(result.detail??result));
  return result;
 }
 async function run(task:()=>Promise<void>){setBusy(true);setError("");setMessage("");try{await task();}catch(e){setError(e instanceof Error?e.message:"Operation failed");}finally{setBusy(false);}}
 async function refresh(){const [s,p,t,e]=await Promise.all([api("registry"),api("proposals"),api("triage"),api("events")]);
  if(!Array.isArray(s)||!Array.isArray(p)||!Array.isArray(t.items)||!Array.isArray(e))throw Error("Unexpected backend response");
  setSources(s);setProposals(p);setRanking(t.items);setEvents(e);setLoaded(true);
 }
 async function load(){await run(async()=>{await refresh();setMessage("Discovery queue refreshed");});}
 async function scan(key:string){await run(async()=>{const r=await api("scan",key);await refresh();setMessage(`Scan completed for ${key}: ${r.new_proposals??0} new proposals`);});}
 async function decide(id:number,action:"approve"|"reject"){
  if(!reason.trim()){setError("Enter a review reason before making a decision");return;}
  if(!window.confirm(`${action==="approve"?"Approve":"Reject"} proposal #${id}?`))return;
  await run(async()=>{await api(action,String(id),{reason:reason.trim()});await refresh();setReason("");setMessage(`Proposal #${id} ${action==="approve"?"approved":"rejected"}`);});
 }
 async function advance(id:number,action:"ingest"|"extract"){
  if(!window.confirm(action==="extract"?`Run LLM extraction for proposal #${id}? This may incur API charges. Drafts remain unpublished.`:`Fetch and archive approved proposal #${id}?`))return;
  await run(async()=>{const r=await api(action,String(id));await refresh();setMessage(`${action} completed for #${id}: ${JSON.stringify(r).slice(0,400)}`);});
 }
 const visible=proposals.filter(p=>status==="all"||p.status===status);
 const rankById=new Map(ranking.map(r=>[r.id,r]));
 return <main style={{maxWidth:1100,margin:"0 auto",padding:"40px 20px",color:"#193d45"}}>
  <p style={{color:"#147e80",fontWeight:700,letterSpacing:2,fontSize:13}}>APDI · SOURCE OPERATIONS</p>
  <h1>Discovery & extraction workflow</h1>
  <p style={{lineHeight:1.7,maxWidth:850}}>Scan registered sources, triage proposed links, approve URLs, archive their content and optionally extract draft developments. Every step remains separately controlled.</p>
  <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"end",margin:"22px 0"}}>
   <label>Admin token<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} style={{display:"block",padding:11,border:"1px solid #abc9c8",borderRadius:8,minWidth:230}}/></label>
   <button style={button} disabled={!token||busy} onClick={load}>{busy?"Working…":"Load discovery queue"}</button>
  </div>
  {error&&<p role="alert" style={{color:"#a62c2c",overflowWrap:"anywhere"}}>{error}</p>}
  {message&&<p role="status" style={{color:"#12716c",overflowWrap:"anywhere"}}>{message}</p>}
  <section><h2>Registered sources ({sources.length})</h2>
   {sources.length===0&&loaded&&<p>No sources configured in the registry.</p>}
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:12}}>
    {sources.map(s=><article key={s.key} style={{padding:16,border:"1px solid #c9dddd",borderRadius:12}}>
     <h3 style={{margin:"0 0 8px"}}>{s.name}</h3><p style={{fontSize:13}}>{s.key}</p>
     {safeUrl(s.url)&&<p><a href={s.url} target="_blank" rel="noopener noreferrer">Visit registered source</a></p>}
     <button style={button} disabled={busy} onClick={()=>scan(s.key)}>Scan for links</button>
    </article>)}
   </div>
  </section>
  <section style={{marginTop:32}}><h2>Link proposals ({proposals.length})</h2>
   <p>Advisory ranking does not mean a link is reliable or a development claim is verified.</p>
   <div style={{display:"flex",gap:12,alignItems:"end",flexWrap:"wrap",marginBottom:16}}>
    <label>Status<select value={status} onChange={e=>setStatus(e.target.value)} style={{display:"block",padding:10,borderRadius:8}}><option value="proposed">Proposed</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All</option></select></label>
    <label>Review reason<input value={reason} onChange={e=>setReason(e.target.value)} placeholder="Required for approval or rejection" style={{display:"block",padding:10,minWidth:270,border:"1px solid #abc9c8",borderRadius:8}}/></label>
   </div>
   {loaded&&visible.length===0&&<p>No proposals in this status.</p>}
   <div style={{display:"grid",gap:12}}>{visible.map(p=>{const rank=rankById.get(p.id);return <article key={p.id} style={{padding:18,border:"1px solid #c9dddd",borderRadius:12}}>
    <p style={{fontSize:13,color:"#537378"}}>#{p.id} · {p.parent_source_key} · {p.status} · Snapshot: {p.last_snapshot_id??"not ingested"}</p>
    <h3 style={{margin:"8px 0"}}>{p.title}</h3>
    <p style={{overflowWrap:"anywhere",fontSize:13}}>{safeUrl(p.url)?<a href={p.url} target="_blank" rel="noopener noreferrer">{p.url}</a>:"URL unavailable or not HTTPS"}</p>
    {rank&&<details><summary>Discovery relevance & duplicate hints</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{JSON.stringify(rank,null,2)}</pre></details>}
    <div style={{display:"flex",gap:9,flexWrap:"wrap",marginTop:14}}>
     {p.status==="proposed"&&<><button style={button} disabled={busy||!reason.trim()} onClick={()=>decide(p.id,"approve")}>Approve URL</button><button style={button} disabled={busy||!reason.trim()} onClick={()=>decide(p.id,"reject")}>Reject URL</button></>}
     {p.status==="approved"&&<><button style={button} disabled={busy} onClick={()=>advance(p.id,"ingest")}>Ingest source</button><button style={button} disabled={busy||!p.last_snapshot_id} onClick={()=>advance(p.id,"extract")}>Extract draft with LLM</button></>}
    </div>
   </article>;})}</div>
  </section>
  <section style={{marginTop:30}}><h2>Recent discovery activity</h2><details><summary>Show {events.length} audit events</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{JSON.stringify(events,null,2)}</pre></details></section>
  <p style={{fontSize:13,marginTop:26}}>LLM extraction requires OPENAI_API_KEY in the backend and may incur costs. Generated candidates require independent source corroboration and human approval in the v28 evidence review dashboard before appearing publicly.</p>
 </main>;
}
