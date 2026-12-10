import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export async function GET(){
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||'http://localhost:8000';
 const base=raw.replace(/\/$/,'');
 try{
  const res=await fetch(`${base}/api/v1/public/unified-feed?limit=200`,{cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(10000)});
  if(!res.ok)return NextResponse.json({error:'Unified intelligence service unavailable'},{status:502});
  const data=await res.json();
  if(!Array.isArray(data.items))return NextResponse.json({error:'Invalid feed response'},{status:502});
  const items=data.items.filter((x:Record<string,unknown>)=>x&&['verified','reviewed_unverified'].includes(String(x.verification))&&typeof x.source_url==='string'&&/^https:\/\//.test(x.source_url));
  return NextResponse.json({...data,items},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Backend unreachable'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
