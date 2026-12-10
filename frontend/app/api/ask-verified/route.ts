import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
export async function POST(req:NextRequest){
 let payload:{question?:unknown;limit?:unknown};
 try{payload=await req.json();}catch{return NextResponse.json({detail:"Invalid JSON"},{status:400});}
 if(typeof payload.question!=="string"||payload.question.length<5||payload.question.length>400)
  return NextResponse.json({detail:"Question must be 5–400 characters"},{status:422});
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||"http://localhost:8000";
 const base=raw.endsWith("/")?raw.slice(0,-1):raw;
 try{
  const r=await fetch(base+"/api/v1/public/ask-verified",{method:"POST",
   headers:{"Content-Type":"application/json"},body:JSON.stringify({question:payload.question,limit:5}),
   cache:"no-store",signal:AbortSignal.timeout(12000)});
  const body=await r.json();return NextResponse.json(body,{status:r.status,headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({detail:"Verified assistant unavailable"},{status:503});}
}
