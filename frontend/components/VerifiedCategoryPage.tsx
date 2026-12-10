"use client";
import {useEffect,useMemo,useState} from "react";
type RecordItem={id:string;title:string;summary:string;category:string;sector:string|null;district:string|null;stage:string;source_url:string;source_name:string|null;source_published_on:string|null;investment_inr_crore:number|null;expected_jobs:number|null;jobs_created:number|null;record_created_at:string|null};
type Feed={items:RecordItem[];limited:boolean;notice:string};
type Mode="events"|"investments"|"schemes";
const config={events:{title:"Latest verified developments",description:"Reviewed source-linked development records, not a comprehensive calendar of government events."},
 investments:{title:"Verified investments and project stages",description:"Recorded investment figures and MoU stages are not proof of capital expenditure or jobs created."},
 schemes:{title:"Verified government scheme references",description:"Only reviewed scheme-related records appear here. Eligibility and application details must be checked against official notifications."}};
function secure(url:string){try{return new URL(url).protocol==="https:";}catch{return false;}}
export default function VerifiedCategoryPage({mode}:{mode:Mode}){
 const [feed,setFeed]=useState<Feed|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const [q,setQ]=useState(""),[district,setDistrict]=useState("All districts");
 useEffect(()=>{const c=new AbortController();fetch("/api/district-intelligence",{cache:"no-store",signal:c.signal})
  .then(async r=>{const d=await r.json();if(!r.ok||!Array.isArray(d.items))throw Error(d.error||"Invalid verified feed");return d as Feed;})
  .then(setFeed).catch(e=>{if(!c.signal.aborted)setError(e.message||"Feed unavailable");})
  .finally(()=>{if(!c.signal.aborted)setLoading(false);});return()=>c.abort();},[]);
 const items=useMemo(()=>feed?.items.filter(r=>{
  const kind=[r.category||"",r.sector||"",r.title||""].join(" ").toLowerCase();
  if(mode==="events")return true;
  if(mode==="investments")return /invest|industr|manufactur|mou|project|energy|port|steel|infrastructure/.test(kind)||r.investment_inr_crore!==null;
  return /scheme|welfare|benefit|subsidy|farmer|pension|housing|scholarship/.test(kind);
 })||[],[feed,mode]);
 const districts=useMemo(()=>Array.from(new Set(items.map(x=>x.district).filter((x):x is string=>!!x))).sort(),[items]);
 const shown=useMemo(()=>items.filter(r=>(district==="All districts"||r.district===district)&&[r.title,r.summary,r.category,r.sector,r.district].join(" ").toLowerCase().includes(q.toLowerCase())),[items,district,q]);
 const info=config[mode];
 return <main style={{maxWidth:1100,margin:"auto",padding:"38px 20px",color:"#173e45",minHeight:"75vh"}}>
  <a href="/" style={{color:"#147e80"}}>← AP Development Intelligence</a>
  <p style={{fontSize:12,letterSpacing:2,color:"#147e80",fontWeight:800,marginTop:28}}>ANDHRA PRADESH · VERIFIED RECORDS</p>
  <h1 style={{fontSize:"clamp(30px,5vw,48px)"}}>{info.title}</h1><p style={{lineHeight:1.7,maxWidth:790}}>{info.description}</p>
  {mode==="events"&&<p style={{padding:14,background:"#edf7f5",borderRadius:9}}>This is a development news feed, not a validated events calendar. Event dates are not inferred from source publication dates.</p>}
  {mode==="schemes"&&<p style={{padding:14,background:"#fff7e7",borderRadius:9}}>No scheme eligibility or application links are generated without verified official documentation.</p>}
  {loading&&<p role="status">Loading verified data…</p>}
  {error&&<p role="alert" style={{color:"#a32b2b"}}>Unable to load verified data: {error}</p>}
  {feed&&<><p>{items.length} matching verified records in the latest feed. {feed.limited?"The API limit was reached; this is not complete coverage.":""}</p>
   <div style={{display:"flex",flexWrap:"wrap",gap:12,margin:"22px 0"}}>
    <input aria-label="Search records" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search records" style={{padding:12,flex:"1 1 240px",border:"1px solid #b5d3d1",borderRadius:9}}/>
    <select aria-label="District" value={district} onChange={e=>setDistrict(e.target.value)} style={{padding:12,border:"1px solid #b5d3d1",borderRadius:9}}>
     <option>All districts</option>{districts.map(d=><option key={d}>{d}</option>)}
    </select>
   </div>
   {shown.length===0&&<p style={{padding:24,border:"1px solid #d3e5e2",borderRadius:12}}>No verified source-linked records match these filters. This does not mean no relevant projects or schemes exist.</p>}
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:15}}>
    {shown.map(r=><article key={r.id} style={{background:"#fff",padding:22,border:"1px solid #d3e5e2",borderRadius:12}}>
     <p style={{fontSize:13,color:"#59777b"}}>{r.district||"District unspecified"} · {r.category} · Recorded stage: {r.stage}</p>
     <h2 style={{fontSize:20}}>{r.title}</h2><p style={{lineHeight:1.6}}>{r.summary}</p>
     {r.investment_inr_crore!==null&&<p>Recorded investment figure: ₹{r.investment_inr_crore} crore — check commitment stage</p>}
     {r.expected_jobs!==null&&<p>Expected jobs: {r.expected_jobs} (projection)</p>}
     {r.jobs_created!==null&&<p>Recorded jobs created: {r.jobs_created} (source-dependent)</p>}
     <p style={{fontSize:13}}>Source published: {r.source_published_on||"Date not specified"}</p>
     {secure(r.source_url)?<a href={r.source_url} target="_blank" rel="noopener noreferrer" style={{color:"#147e80"}}>View original evidence: {r.source_name||"Source"}</a>:<span>Source URL unavailable</span>}
    </article>)}
   </div>
  </>}
 </main>;
}
