"use client";
import {useState} from "react";
type Candidate={id:number;title:string;summary:string;review_status:string;category:string;district:string|null;status:string;source_url:string;source_title:string;evidence_quote:string;extraction_warning:string|null;published_development_id:string|null};
type Checks={warnings:unknown[];possible_duplicates:unknown[];possible_cross_snapshot_duplicates:unknown[];notice:string};
function safeUrl(v:string){try{return new URL(v).protocol==="https:";}catch{return false;}}
export default function DevelopmentQueue(){
 const [token,setToken]=useState("");const [items,setItems]=useState<Candidate[]>([]);
 const [checks,setChecks]=useState<Record<number,Checks>>({});const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");const [filter,setFilter]=useState("draft");const [loaded,setLoaded]=useState(false);
 async function request(path:string){
  const r=await fetch("/api/admin/development-queue"+path,{headers:{"X-Admin-Token":token},cache:"no-store"});
  const body=await r.json();if(!r.ok)throw new Error(typeof body.detail==="string"?body.detail:"Request failed");
  return body;
 }
 async function load(){
  setLoading(true);setError("");
  try{const data=await request("");if(!Array.isArray(data))throw new Error("Unexpected response");
   setItems(data);setLoaded(true);}catch(e){setError(e instanceof Error?e.message:"Load failed");}
  finally{setLoading(false);}
 }
 async function inspect(id:number){
  setLoading(true);setError("");
  try{const result=await request(`?id=${id}`);setChecks(v=>({...v,[id]:result}));}
  catch(e){setError(e instanceof Error?e.message:"Checks unavailable");}finally{setLoading(false);}
 }
 const visible=items.filter(x=>filter==="all"||x.review_status===filter);
 return <main style={{maxWidth:1100,margin:"0 auto",padding:"40px 20px",color:"#193e47"}}>
  <p style={{color:"#147e80",fontWeight:700,letterSpacing:2,fontSize:13}}>APDI · EDITORIAL WORKSPACE</p>
  <h1 style={{fontSize:"clamp(28px,5vw,46px)"}}>Verified development pipeline</h1>
  <p style={{maxWidth:800,lineHeight:1.7}}>Inspect AI extraction candidates, identify missing evidence and duplicate risks. Nothing on this page approves or publishes a claim automatically.</p>
  <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"end",margin:"22px 0"}}>
   <label style={{display:"grid",gap:6}}>Administrator token
    <input aria-label="Administrator token" type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} placeholder="APDI_ADMIN_TOKEN" style={{padding:11,minWidth:230,border:"1px solid #9dbfc0",borderRadius:8}}/>
   </label>
   <button disabled={loading||!token} onClick={load} style={{padding:"12px 18px",borderRadius:9,background:"#147e80",color:"white",border:0,cursor:"pointer"}}>{loading?"Working…":"Load candidates"}</button>
   <label style={{display:"grid",gap:6}}>Status
    <select value={filter} onChange={e=>setFilter(e.target.value)} style={{padding:11,border:"1px solid #9dbfc0",borderRadius:8}}>
     <option value="draft">Drafts</option><option value="published">Published</option><option value="rejected">Rejected</option><option value="all">All</option>
    </select>
   </label>
  </div>
  {error&&<p role="alert" style={{color:"#a32c2c"}}>{error}</p>}
  {loaded&&<p role="status">Showing {visible.length} of {items.length} candidates. Source content and claims require human verification.</p>}
  {loaded&&visible.length===0&&<p>No candidates match this filter. Run your existing collection/extraction workflow or choose another status.</p>}
  <div style={{display:"grid",gap:15}}>
  {visible.map(x=><article key={x.id} style={{padding:22,border:"1px solid #cbdede",borderRadius:14,background:"white"}}>
   <p style={{fontSize:13,color:"#52777b"}}>Candidate #{x.id} · {x.review_status} · {x.category} · {x.district||"District unspecified"}</p>
   <h2 style={{fontSize:21,margin:"8px 0"}}>{x.title}</h2>
   <p style={{lineHeight:1.6}}>{x.summary}</p>
   <p><strong>Claimed stage:</strong> {x.status} · <strong>Evidence quote:</strong> {x.evidence_quote||"Missing"}</p>
   {x.extraction_warning&&<p style={{color:"#9b5410"}}>Extraction warning: {x.extraction_warning}</p>}
   <p>Source: {safeUrl(x.source_url)?<a href={x.source_url} target="_blank" rel="noopener noreferrer">{x.source_title||"Open original"}</a>:<span>HTTPS source unavailable</span>}</p>
   {x.published_development_id&&<p>Published record: {x.published_development_id}</p>}
   <button disabled={loading} onClick={()=>inspect(x.id)} style={{padding:"9px 14px",border:"1px solid #147e80",borderRadius:8,background:"white",cursor:"pointer"}}>Run validation checks</button>
   {checks[x.id]&&<div style={{marginTop:14,padding:15,background:"#f3f9f8",borderRadius:10}}>
    <p><strong>Field warnings:</strong> {checks[x.id].warnings?.length??0}</p>
    <p><strong>Same-snapshot duplicate suggestions:</strong> {checks[x.id].possible_duplicates?.length??0}</p>
    <p><strong>Cross-snapshot duplicate suggestions:</strong> {checks[x.id].possible_cross_snapshot_duplicates?.length??0}</p>
    <details><summary>Inspect validation details</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",fontSize:12}}>{JSON.stringify(checks[x.id],null,2)}</pre></details>
    <p style={{fontSize:13}}>{checks[x.id].notice}</p>
   </div>}
  </article>)}
  </div>
  <p style={{marginTop:25,fontSize:13}}>This is a triage dashboard. Use the existing candidate review workflow to edit claims, attach independent corroborating sources, and approve publication. The backend enforces two distinct sources and evidence validation.</p>
 </main>;
}
