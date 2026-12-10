'use client';
import {useEffect,useMemo,useState} from 'react';
import {districtPins} from '../lib/districtMap';
type Development={id:string;title:string;summary:string;district:string|null;category:string;stage:string;investment_inr_crore:number|null;expected_jobs:number|null;jobs_created:number|null;source_url:string;source_name:string|null;source_published_on:string|null;verification:string};
type Feed={items:Development[];limit:number;limited:boolean;notice:string};
const norm=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const aliases:Record<string,string>={'spsrnellore':'sripottisriramulunellore','nellore':'sripottisriramulunellore','kadapa':'ysrkadapa','ysrdistrict':'ysrkadapa','konaseema':'drbrambedkarkonaseema','allurisitaramaraju':'allurisitharamaraju'};
const canonical=(s:string)=>aliases[norm(s)]||norm(s);
const safe=(url:string)=>{try{return ['http:','https:'].includes(new URL(url).protocol);}catch{return false;}};
export default function DistrictIntelligence(){
 const [feed,setFeed]=useState<Feed|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [district,setDistrict]=useState('All districts'),[category,setCategory]=useState('All categories'),[query,setQuery]=useState('');
 useEffect(()=>{const controller=new AbortController();fetch('/api/district-intelligence',{signal:controller.signal,cache:'no-store'})
  .then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to load records');if(!Array.isArray(data.items))throw Error('Invalid response');return data as Feed;})
  .then(setFeed).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[]);
 const districts=useMemo(()=>districtPins.map(d=>d.name).sort((a,b)=>a.localeCompare(b)),[]);
 const categories=useMemo(()=>[...new Set((feed?.items||[]).map(x=>x.category).filter(Boolean))].sort(),[feed]);
 const selected=useMemo(()=>feed?.items.filter(r=>(district==='All districts'||canonical(r.district||'')===canonical(district))&&(category==='All categories'||r.category===category)&&`${r.title} ${r.summary} ${r.district||''}`.toLowerCase().includes(query.toLowerCase()))||[],[feed,district,category,query]);
 const counts=useMemo(()=>districts.map(name=>({name,count:(feed?.items||[]).filter(r=>canonical(r.district||'')===canonical(name)).length})),[feed,districts]);
 const unassigned=(feed?.items||[]).filter(r=>!districts.some(d=>canonical(d)===canonical(r.district||''))).length;
 return <main style={{maxWidth:1120,margin:'auto',padding:'38px 20px',color:'#193d46'}}>
  <p style={{fontWeight:700,letterSpacing:2,color:'#137d80',fontSize:13}}>ANDHRA PRADESH · EVIDENCE-BACKED INTELLIGENCE</p>
  <h1 style={{fontSize:'clamp(30px,5vw,48px)'}}>District development intelligence</h1>
  <p style={{lineHeight:1.7,maxWidth:850}}>Explore reviewed, source-linked developments across 26 Andhra Pradesh districts. Counts reflect records in this feed, not all actual development activity. Proposed investments and expected jobs are not realized outcomes.</p>
  {loading&&<p role="status">Loading verified developments…</p>}
  {error&&<p role="alert" style={{color:'#a32b2b'}}>Unable to load verified intelligence: {error}</p>}
  {feed&&<>
   <p style={{padding:15,background:'#eef8f7',borderRadius:10}}><strong>{feed.items.length}</strong> verified source-linked records in the current feed. {feed.limited?'The API reached its 100-record limit; counts may be incomplete.':''} {unassigned>0?`${unassigned} records have unspecified or unmatched districts.`:''}</p>
   <section aria-label="District coverage" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,margin:'24px 0'}}>
    {counts.map(d=><button key={d.name} onClick={()=>setDistrict(d.name)} aria-pressed={district===d.name} style={{textAlign:'left',padding:13,borderRadius:10,border:district===d.name?'2px solid #147e80':'1px solid #c9dddd',background:district===d.name?'#e9f7f5':'white',color:'#193d46',cursor:'pointer'}}><strong>{d.name}</strong><span style={{display:'block',marginTop:6,fontSize:13}}>{d.count} verified {d.count===1?'record':'records'}</span></button>)}
   </section>
   <section style={{display:'flex',flexWrap:'wrap',gap:12,margin:'20px 0'}}>
    <label>District<select value={district} onChange={e=>setDistrict(e.target.value)} style={{display:'block',padding:10,borderRadius:8}}><option>All districts</option>{districts.map(d=><option key={d}>{d}</option>)}</select></label>
    <label>Category<select value={category} onChange={e=>setCategory(e.target.value)} style={{display:'block',padding:10,borderRadius:8}}><option>All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search verified developments" style={{display:'block',padding:10,borderRadius:8,border:'1px solid #a5c5c7'}}/></label>
    <button onClick={()=>{setDistrict('All districts');setCategory('All categories');setQuery('');}} style={{alignSelf:'end',padding:11,borderRadius:8,border:'1px solid #a5c5c7',background:'white'}}>Clear filters</button>
   </section>
   <h2>{selected.length} matching verified {selected.length===1?'development':'developments'}</h2>
   {selected.length===0&&<p>No verified records match these filters. This does not mean the district has no development projects.</p>}
   <div style={{display:'grid',gap:14}}>{selected.map(r=><article key={r.id} style={{border:'1px solid #d3e3e2',borderRadius:13,padding:20,background:'white'}}>
    <p style={{fontSize:13,color:'#58767b'}}>{r.district||'District not assigned'} · {r.category} · Reported stage: {r.stage}</p>
    <h3 style={{margin:'8px 0'}}>{r.title}</h3><p style={{lineHeight:1.7}}>{r.summary}</p>
    {(r.investment_inr_crore!==null||r.expected_jobs!==null||r.jobs_created!==null)&&<p style={{fontSize:13}}>{r.investment_inr_crore!==null?`Recorded investment figure: ₹${r.investment_inr_crore} crore (stage/context must be checked) · `:''}{r.expected_jobs!==null?`Expected jobs: ${r.expected_jobs} · `:''}{r.jobs_created!==null?`Recorded jobs created: ${r.jobs_created}`:''}</p>}
    <p style={{fontSize:13}}>Source: {safe(r.source_url)?<a href={r.source_url} target="_blank" rel="noopener noreferrer">{r.source_name||'View original evidence'}</a>:'Unavailable'} · Source publication: {r.source_published_on||'Not specified'}</p>
   </article>)}</div>
  </>}
 </main>;
}
