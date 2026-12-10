import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export async function GET(){
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||"http://localhost:8000";
 const base=raw.replace(/\/$/,"");
 try {const r=await fetch(`${base}/api/v1/public/daily-news?limit=100`,{cache:"no-store",signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(`Backend HTTP ${r.status}`);const data=await r.json();if(!Array.isArray(data.articles)||!Array.isArray(data.discovered_links))throw Error("Unexpected daily-news API response");return NextResponse.json(data,{headers:{"Cache-Control":"no-store"}})}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unavailable",hint:"If Next.js runs in Docker, set APDI_API_URL=http://api:8000. If Next.js runs on your Mac, use http://localhost:8000."},{status:503,headers:{"Cache-Control":"no-store"}})}
}
