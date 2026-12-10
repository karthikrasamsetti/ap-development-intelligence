"use client";
import {useState} from "react";
type Evidence={title:string;url:string;published_on:string|null};
type Entry={id:string;title:string;summary:string;district:string|null;stage:string;source:Evidence};
type Report={id:number;report_date:string;status:string;content:{sections:{category:string;items:Entry[]}[];methodology:string}};
function sourceUrl(value:string){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:null;}catch{return null;}}
function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
export default function AdminBriefingReview(){
 const [token,setToken]=useState("");const [date,setDate]=useState(localDate());
 const [reports,setReports]=useState<Report[]>([]);const [active,setActive]=useState("");
 const [error,setError]=useState("");const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 const [confirmed,setConfirmed]=useState(false);
 const selected=reports.find(r=>r.report_date===active)||reports[0];
 async function call(action?:"generate"|"publish"){
  if(!token.trim()){setError("Enter the administrator token first.");return;}
  setBusy(true);setError("");setMessage("");
  try{
   const path=action?`/api/admin/briefings?action=${action}&date=${encodeURIComponent(date)}`:"/api/admin/briefings";
   const res=await fetch(path,{method:action?"POST":"GET",headers:{"X-Admin-Token":token},cache:"no-store"});
   const json=await res.json();
   if(!res.ok)throw new Error(typeof json.detail==="string"?json.detail:`Request failed (${res.status})`);
   if(action){setMessage(action==="publish"?"Briefing published successfully.":"Draft generated. Review evidence before publishing.");setActive(date);setConfirmed(false);}
   const refreshed=await fetch("/api/admin/briefings",{headers:{"X-Admin-Token":token},cache:"no-store"});
   const listing=await refreshed.json();
   if(!refreshed.ok)throw new Error(typeof listing.detail==="string"?listing.detail:"Could not refresh reports");
   setReports(Array.isArray(listing.items)?listing.items:[]);
  }catch(e){setError(e instanceof Error?e.message:"Unknown error");}finally{setBusy(false);}
 }
 return <main style={{maxWidth:1050,margin:"0 auto",padding:"36px 20px",color:"#183c45"}}>
  <p style={{color:"#147e80",fontWeight:700,letterSpacing:2,fontSize:13}}>APDI · PRIVATE EDITORIAL WORKSPACE</p>
  <h1>Briefing review dashboard</h1>
  <p>Generate a draft from verified source-linked developments, review the evidence, and publish only after manual approval. No drafts are visible on the public archive.</p>
  <div style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"end",margin:"24px 0"}}>
   <label style={{display:"grid",gap:6}}>Admin token<input aria-label="Admin token" type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} style={{padding:11,border:"1px solid #9cbfc0",borderRadius:8}} /></label>
   <label style={{display:"grid",gap:6}}>Report date<input type="date" value={date} onChange={e=>{setDate(e.target.value);setConfirmed(false);}} style={{padding:11,border:"1px solid #9cbfc0",borderRadius:8}} /></label>
   <button disabled={busy} onClick={()=>call()} style={{padding:12,cursor:"pointer"}}>Load reports</button>
   <button disabled={busy||!date} onClick={()=>call("generate")} style={{padding:12,cursor:"pointer"}}>Generate draft</button>
  </div>
  <p style={{fontSize:13}}>Token stays in this page's memory only; it is not stored in localStorage or cookies. Use this dashboard only on a trusted device and network.</p>
  {error&&<p role="alert" style={{color:"#a12828"}}>{error}</p>}{message&&<p role="status">{message}</p>}
  {reports.length===0&&<p>No reports loaded. A draft requires at least one verified, source-linked development.</p>}
  {reports.length>0&&<label style={{display:"grid",gap:8,maxWidth:340}}>Select report
   <select value={selected?.report_date||""} onChange={e=>{setActive(e.target.value);setDate(e.target.value);setConfirmed(false);}} style={{padding:12}}>
   {reports.map(r=><option key={r.id} value={r.report_date}>{r.report_date} — {r.status}</option>)}
   </select></label>}
  {selected&&<article style={{marginTop:24,padding:22,border:"1px solid #bfd8d9",borderRadius:14}}>
   <h2>{selected.report_date} · {selected.status}</h2><p>{selected.content.methodology}</p>
   {selected.content.sections.map(s=><section key={s.category}><h3>{s.category} ({s.items.length})</h3>
    {s.items.map(item=><div key={item.id} style={{padding:"12px 0",borderTop:"1px solid #e0eceb"}}>
     <h4>{item.title}</h4><p>{item.summary}</p><p>{item.district||"District unspecified"} · {item.stage}</p>
     <p>Evidence: {sourceUrl(item.source.url)?<a href={sourceUrl(item.source.url)!} target="_blank" rel="noopener noreferrer">{item.source.title||"Open source"}</a>:"Link unavailable"} · Published: {item.source.published_on||"Not specified"}</p>
    </div>)}
   </section>)}
   {selected.status==="draft"&&<div style={{marginTop:20,borderTop:"2px solid #bfd8d9",paddingTop:16}}>
    <label style={{display:"flex",gap:10,alignItems:"start"}}><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
     I checked each cited source, dates, project stages and claims, and approve this briefing for public publication.</label>
    <button disabled={busy||!confirmed||date!==selected.report_date} onClick={()=>call("publish")} style={{marginTop:14,padding:12,cursor:"pointer"}}>Publish reviewed briefing</button>
   </div>}
  </article>}
 </main>;
}
