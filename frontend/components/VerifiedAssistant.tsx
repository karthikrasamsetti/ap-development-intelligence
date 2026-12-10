"use client";
import {useState} from "react";
type Item={id:string;title:string;summary:string;district:string|null;stage:string;source:{title:string;url:string;published_on:string|null}};
type Answer={answer:string;items:Item[];notice:string};
function safe(u:string){try{return new URL(u).protocol==="https:";}catch{return false;}}
export default function VerifiedAssistant(){
 const [q,setQ]=useState(""),[data,setData]=useState<Answer|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function ask(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setData(null);
  try{const r=await fetch("/api/ask-verified",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q})});
   const body=await r.json();if(!r.ok)throw Error(body.detail||"Assistant unavailable");setData(body);
  }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setBusy(false);}
 }
 return <main style={{maxWidth:900,margin:"auto",padding:"40px 20px",color:"#173e45"}}>
  <p style={{color:"#147e80",fontWeight:700,letterSpacing:2,fontSize:13}}>AP DEVELOPMENT INTELLIGENCE</p>
  <h1>Ask verified AP intelligence</h1>
  <p>Ask about districts, sectors, projects or project stages. Answers use only reviewed, source-linked records. This version provides evidence-ranked retrieval rather than free-form AI synthesis.</p>
  <form onSubmit={ask} style={{display:"flex",gap:10,flexWrap:"wrap"}}>
   <input aria-label="Question" value={q} onChange={e=>setQ(e.target.value)} minLength={5} maxLength={400} placeholder="Which projects are grounded in Visakhapatnam?" style={{flex:"1 1 300px",padding:14,border:"1px solid #b9d4d3",borderRadius:10}}/>
   <button disabled={busy||q.trim().length<5} style={{padding:"12px 20px",background:"#147e80",color:"white",border:0,borderRadius:10}}>{busy?"Searching…":"Ask"}</button>
  </form>
  {error&&<p role="alert">{error}</p>}
  {data&&<section aria-live="polite" style={{marginTop:26}}>
   <h2>Evidence-backed results</h2><p>{data.answer}</p><p style={{fontSize:13}}>{data.notice}</p>
   {data.items.map(x=><article key={x.id} style={{borderTop:"1px solid #d3e4e3",padding:"18px 0"}}>
    <h3>{x.title}</h3><p>{x.summary}</p><p>District: {x.district||"Not specified"} · Recorded stage: {x.stage}</p>
    {safe(x.source.url)?<a href={x.source.url} target="_blank" rel="noopener noreferrer">{x.source.title||"Original source"}</a>:<span>Source unavailable</span>}
    <p style={{fontSize:13}}>Source publication date: {x.source.published_on||"Not specified"}</p>
   </article>)}
  </section>}
 </main>;
}
