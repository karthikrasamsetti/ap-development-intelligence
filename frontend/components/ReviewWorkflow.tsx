"use client";
import {useState} from "react";
import "./evidence-desk.css";
type Candidate={id:number;review_status:string;title:string;summary:string;category:string;district:string|null;sector:string|null;status:string;evidence_quote:string;investment_inr_crore:number|null;expected_jobs:number|null;jobs_created:number|null;source_url:string;source_excerpt:string};
type Evidence={snapshot_id:number;source_key:string;source_name:string;url:string;quote:string;source_date:string|null};
type Verification={corroborated:boolean;conflicts:unknown[];evidence:Evidence[]};
type Lead={url:string;publisher:string;snapshot_id?:number};
type Audit={action:string;after?:{leads?:Lead[];reason?:string;reference?:string}};
type Check={warnings:unknown[];possible_duplicates:unknown[];possible_cross_snapshot_duplicates:unknown[]};
const categories=["investment","infrastructure","scheme","policy","technology","other"];
const statuses=["unknown","announced","mou_signed","approved","grounded","operational","delayed","cancelled"];
const field={padding:10,border:"1px solid #b6cdce",borderRadius:8,width:"100%",boxSizing:"border-box" as const};
const button={padding:"10px 16px",borderRadius:8,border:"1px solid #147e80",background:"white",color:"#125e60",cursor:"pointer"};
const number=(v:string)=>v.trim()===""?null:Number(v);
function safeUrl(u:string){try{return new URL(u).protocol==="https:";}catch{return false;}}
export default function ReviewWorkflow(){
 const [token,setToken]=useState(""),[rows,setRows]=useState<Candidate[]>([]);
 const [id,setId]=useState<number|null>(null),[edit,setEdit]=useState<Candidate|null>(null);
 const [verification,setVerification]=useState<Verification|null>(null),[checks,setChecks]=useState<Check|null>(null);
 const [audit,setAudit]=useState<Audit[]>([]),[snapshot,setSnapshot]=useState(""),[quote,setQuote]=useState("");
 const [sourceDate,setSourceDate]=useState(""),[confirm,setConfirm]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function api(action:string,candidateId?:number,method="GET",payload?:unknown){
  const params=new URLSearchParams({action});if(candidateId)params.set("id",String(candidateId));
  const r=await fetch(`/api/admin/review-workflow?${params}`,{method,headers:{"X-Admin-Token":token,...(payload?{"Content-Type":"application/json"}:{})},
   ...(payload?{body:JSON.stringify(payload)}:{}),cache:"no-store"});
  const data=await r.json();
  if(!r.ok)throw new Error(typeof data.detail==="string"?data.detail:JSON.stringify(data.detail??data));
  return data;
 }
 async function run(task:()=>Promise<void>){setBusy(true);setError("");setMessage("");try{await task();}catch(e){setError(e instanceof Error?e.message:"Operation failed");}finally{setBusy(false);}}
 async function load(){await run(async()=>{const r=await api("list");if(!Array.isArray(r))throw Error("Invalid candidate list");setRows(r);setMessage(`Loaded ${r.length} candidates`);});}
 async function select(r:Candidate){setId(r.id);setEdit({...r});setVerification(null);setChecks(null);setAudit([]);setConfirm(false);await run(async()=>{await refresh(r.id);});}
 async function refresh(candidateId:number){
  const [v,c,a]=await Promise.all([api("verification",candidateId),api("checks",candidateId),api("audit",candidateId)]);
  setVerification(v);setChecks(c);setAudit(a);
 }
 function change(key:keyof Candidate,value:unknown){setEdit(v=>v?{...v,[key]:value}:v);}
 async function save(){if(!edit||id===null)return;await run(async()=>{
  const payload={title:edit.title,summary:edit.summary,category:edit.category,district:edit.district||null,
   sector:edit.sector||null,status:edit.status,investment_inr_crore:edit.investment_inr_crore,
   expected_jobs:edit.expected_jobs,jobs_created:edit.jobs_created,evidence_quote:edit.evidence_quote};
  await api("save",id,"PUT",payload);setMessage("Draft saved. Evidence still requires verification.");
  const r=await api("list");setRows(r);await refresh(id);
 });}
 async function linkEvidence(){if(id===null)return;await run(async()=>{
  if(!/^[1-9]\d*$/.test(snapshot))throw Error("Enter a valid existing snapshot ID");
  await api("evidence",id,"POST",{snapshot_id:Number(snapshot),quote,source_date:sourceDate||null});
  setQuote("");setSnapshot("");setSourceDate("");await refresh(id);setMessage("Evidence linked. Confirm independent sources.");
 });}
 async function decision(action:"publish"|"reject"){if(id===null)return;await run(async()=>{
  if(action==="publish"&&!confirm)throw Error("Confirm evidence review before publication");
  await api(action,id,"POST",action==="publish"?{confirm_evidence_checked:true}:{});
  const r=await api("list");setRows(r);const current=r.find((x:Candidate)=>x.id===id);if(current)setEdit({...current});
  await refresh(id);setConfirm(false);setMessage(action==="publish"?"Published after backend validation":"Draft rejected");
 });}
 const ready=edit?.review_status==="draft";
 const leads=[...audit].reverse().find(event=>event.action==="scheduled_source_search")?.after?.leads;
 const deferred=[...audit].reverse().find(event=>event.action==="editorial_review_deferred")?.after;
 const draftCount=rows.filter(row=>row.review_status==="draft").length;
 return <main className="apdi-evidence-desk">
  <h1>Development review</h1>
  <p>Compare sources and resolve conflicts before publishing a development.</p>
  <div style={{display:"flex",gap:12,alignItems:"end",flexWrap:"wrap",margin:"22px 0"}}>
   <label>Administrator token<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} style={{...field,display:"block",minWidth:230}}/></label>
   <button style={button} disabled={!token||busy} onClick={load}>Load candidates</button>
  </div>
  {error&&<p role="alert" style={{color:"#a52929",overflowWrap:"anywhere"}}>{error}</p>}
  {message&&<p role="status" style={{color:"#126f64"}}>{message}</p>}
  <div className="apdi-review-grid">
   <aside style={{border:"1px solid #cbdede",borderRadius:12,padding:14}}>
    <h2 style={{fontSize:18}}>Review queue</h2>
    {rows.length > 0 && <p>{draftCount} pending · {rows.length} total</p>}
    <div className="apdi-review-list">
    {[...rows].sort((a,b)=>Number(b.review_status==="draft")-Number(a.review_status==="draft")).map(r=><button key={r.id} onClick={()=>select(r)} disabled={busy} style={{...button,width:"100%",textAlign:"left",background:id===r.id?"#e8f5f3":"white"}}>
     <strong>{r.title}</strong><span style={{display:"block",fontSize:12}}>{r.review_status} · {r.category}</span>
    </button>)}
    </div>
   </aside>
   <section style={{border:"1px solid #cbdede",borderRadius:12,padding:20,minWidth:0}}>
    {!edit&&<p>Select a candidate to inspect its source evidence and review history.</p>}
    {edit&&<><h2>Candidate #{edit.id}</h2><p><strong>Review status:</strong> {edit.review_status}</p>
     <p>Primary source: {safeUrl(edit.source_url)?<a href={edit.source_url} target="_blank" rel="noopener noreferrer">Open original source</a>:"HTTPS source unavailable"}</p>
     <details><summary>Saved source excerpt</summary><p style={{whiteSpace:"pre-wrap"}}>{edit.source_excerpt}</p></details>
     <div style={{display:"grid",gap:12,marginTop:20}}>
      <label>Development title<input style={field} disabled={!ready} value={edit.title} onChange={e=>change("title",e.target.value)}/></label>
      <label>Summary<textarea style={field} rows={5} disabled={!ready} value={edit.summary} onChange={e=>change("summary",e.target.value)}/></label>
      <label>Evidence quote (must appear verbatim in saved primary snapshot)<textarea style={field} rows={3} disabled={!ready} value={edit.evidence_quote} onChange={e=>change("evidence_quote",e.target.value)}/></label>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
       <label>Category<select style={field} disabled={!ready} value={edit.category} onChange={e=>change("category",e.target.value)}>{categories.map(v=><option key={v}>{v}</option>)}</select></label>
       <label>Project stage<select style={field} disabled={!ready} value={edit.status} onChange={e=>change("status",e.target.value)}>{statuses.map(v=><option key={v}>{v}</option>)}</select></label>
       <label>District<input style={field} disabled={!ready} value={edit.district??""} onChange={e=>change("district",e.target.value)}/></label>
       <label>Sector<input style={field} disabled={!ready} value={edit.sector??""} onChange={e=>change("sector",e.target.value)}/></label>
       <label>Investment (₹ crore)<input style={field} type="number" min="0" disabled={!ready} value={edit.investment_inr_crore??""} onChange={e=>change("investment_inr_crore",number(e.target.value))}/></label>
       <label>Expected jobs<input style={field} type="number" min="0" step="1" disabled={!ready} value={edit.expected_jobs??""} onChange={e=>change("expected_jobs",number(e.target.value))}/></label>
       <label>Jobs created<input style={field} type="number" min="0" step="1" disabled={!ready} value={edit.jobs_created??""} onChange={e=>change("jobs_created",number(e.target.value))}/></label>
      </div>
      <button style={button} disabled={!ready||busy} onClick={save}>Save draft edits</button>
     </div>
     {(leads || deferred) && <section className="apdi-research-leads">
      <h3>Second-source research</h3>
      {deferred?.reason && <p>{deferred.reason} {deferred.reference && safeUrl(deferred.reference) &&
        <a href={deferred.reference} target="_blank" rel="noopener noreferrer">Read reference</a>}</p>}
      {leads && (leads.length ? <ul>{leads.filter(lead=>safeUrl(lead.url)).map(lead=>
        <li key={lead.url}><a href={lead.url} target="_blank" rel="noopener noreferrer">{lead.publisher}</a>
        {" · "}{lead.snapshot_id ? "Snapshot #" + lead.snapshot_id + " · requires review" : "Requires manual source review"}</li>)}</ul>
        : <p>The latest search found no eligible second source.</p>)}
     </section>}
     <h3>Independent evidence</h3>
     <p style={{fontSize:13}}>Ingest corroborating sources first. Add each existing snapshot ID and an exact quote from its saved text. Two distinct source keys and URLs are required by the backend.</p>
     {verification?.evidence?.map(e=><div key={e.snapshot_id} style={{padding:12,background:"#f3f9f8",borderRadius:9,marginBottom:8}}>
      <strong>{e.source_name}</strong> ({e.source_key}) · snapshot #{e.snapshot_id}
      <p>{e.quote}</p>{safeUrl(e.url)&&<a href={e.url} target="_blank" rel="noopener noreferrer">Open evidence</a>}
     </div>)}
     <p><strong>Corroborated:</strong> {verification?.corroborated?"Yes":"Not yet"} · <strong>Conflicts:</strong> {verification?.conflicts?.length??"Unknown"}</p>
     {ready&&<div style={{display:"grid",gap:10}}>
      <label>Existing source snapshot ID<input style={field} inputMode="numeric" value={snapshot} onChange={e=>setSnapshot(e.target.value)}/></label>
      <label>Exact supporting quote<textarea style={field} rows={3} value={quote} onChange={e=>setQuote(e.target.value)}/></label>
      <label>Source publication date (optional)<input style={field} type="date" value={sourceDate} onChange={e=>setSourceDate(e.target.value)}/></label>
      <button style={button} disabled={busy||!snapshot||quote.trim().length<15} onClick={linkEvidence}>Attach source evidence</button>
     </div>}
     <h3>Validation and audit</h3>
     <button style={button} disabled={busy} onClick={()=>id!==null&&run(async()=>{await refresh(id);setMessage("Checks refreshed");})}>Refresh checks</button>
     <p>Field warnings: {checks?.warnings?.length??"—"} · Same-snapshot duplicates: {checks?.possible_duplicates?.length??"—"} · Cross-snapshot duplicates: {checks?.possible_cross_snapshot_duplicates?.length??"—"}</p>
     <details><summary>View checks and conflicts</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{JSON.stringify({checks,conflicts:verification?.conflicts},null,2)}</pre></details>
     <details><summary>Review audit history ({audit.length})</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{JSON.stringify(audit,null,2)}</pre></details>
     {ready&&<div style={{marginTop:24,padding:16,border:"1px solid #cbdede",borderRadius:10}}>
      <label style={{display:"flex",gap:10,alignItems:"start"}}><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>
       I reviewed the original source quotes, independent corroboration, conflicting claims, project stage and any investment/job figures.</label>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:14}}>
       <button style={{...button,background:"#147e80",color:"white"}} disabled={busy||!confirm} onClick={()=>decision("publish")}>Publish verified development</button>
       <button style={button} disabled={busy} onClick={()=>decision("reject")}>Reject draft</button>
      </div>
     </div>}
    </>}
   </section>
  </div>
 </main>;
}
