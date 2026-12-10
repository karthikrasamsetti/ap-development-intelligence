import {NextResponse} from 'next/server';
export const dynamic = 'force-dynamic';
export async function GET(){
 const base=(process.env.APDI_API_URL||process.env.BACKEND_URL||'http://localhost:8000').replace(/\/+$/,'');
 try {
  const r=await fetch(`${base}/api/v1/public/apdi-overview`,{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error(`Backend HTTP ${r.status}`);
  return NextResponse.json(await r.json(),{headers:{'Cache-Control':'no-store'}});
 } catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Backend unavailable'},{status:503});}
}
