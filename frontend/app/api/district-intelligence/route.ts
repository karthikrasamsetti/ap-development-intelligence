import {NextResponse} from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET(){
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||'http://localhost:8000';
 const base=raw.endsWith('/')?raw.slice(0,-1):raw;
 try {
  const res=await fetch(`${base}/api/v1/public/intelligence?limit=100`,{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(10000)});
  if(!res.ok)return NextResponse.json({error:'Verified intelligence service unavailable'},{status:502,headers:{'Cache-Control':'no-store'}});
  const payload=await res.json();
  if(!payload||!Array.isArray(payload.verified?.items))return NextResponse.json({error:'Invalid intelligence response'},{status:502});
  // Whitelist verified records: do not forward unverified draft content, even if demo opt-in is enabled.
  const items=payload.verified.items.filter((item:unknown)=>{
   if(!item||typeof item!=='object')return false;
   const record=item as Record<string,unknown>;
   return record.verification==='verified'&&typeof record.source_url==='string'&&/^https?:\/\//.test(record.source_url);
  });
  return NextResponse.json({items,limit:100,limited:payload.verified.items.length>=100,notice:'Verified source-linked records only. Latest 100 maximum; not a complete historical census.'},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Cannot reach intelligence service'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
