import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
const actions:Record<string,{method:string;path:(id:string)=>string}>={
 registry:{method:"GET",path:()=>"/api/v1/admin/discovery/registry"},
 proposals:{method:"GET",path:()=>"/api/v1/admin/discovery/proposals"},
 triage:{method:"GET",path:()=>"/api/v1/admin/discovery/triage"},
 events:{method:"GET",path:()=>"/api/v1/admin/discovery/events"},
 scan:{method:"POST",path:id=>`/api/v1/admin/discovery/scan/${encodeURIComponent(id)}`},
 approve:{method:"POST",path:id=>`/api/v1/admin/discovery/proposals/${id}/approve`},
 reject:{method:"POST",path:id=>`/api/v1/admin/discovery/proposals/${id}/reject`},
 ingest:{method:"POST",path:id=>`/api/v1/admin/discovery/proposals/${id}/ingest`},
 extract:{method:"POST",path:id=>`/api/v1/admin/discovery/proposals/${id}/extract`}
};
async function handle(req:NextRequest){
 const token=req.headers.get("x-admin-token")||"";
 if(!token||token.length>512)return NextResponse.json({detail:"Administrator token required"},{status:401,headers});
 const params=new URL(req.url).searchParams;
 const action=params.get("action")||"",id=params.get("id")||"";
 if(!Object.hasOwn(actions,action))return NextResponse.json({detail:"Invalid action"},{status:400,headers});
 const cfg=actions[action];
 if(req.method!==cfg.method)return NextResponse.json({detail:"Method not allowed"},{status:405,headers});
 if(["approve","reject","ingest","extract"].includes(action)&&!/^[1-9]\d*$/.test(id))return NextResponse.json({detail:"Invalid proposal ID"},{status:400,headers});
 if(action==="scan"&&!/^[a-zA-Z0-9_-]{1,80}$/.test(id))return NextResponse.json({detail:"Invalid source key"},{status:400,headers});
 let body:undefined|string;
 if(action==="approve"||action==="reject"){
  body=await req.text();if(body.length>1500)return NextResponse.json({detail:"Request too large"},{status:413,headers});
  try{const data=JSON.parse(body);if(typeof data.reason!=="string")throw Error();}
  catch{return NextResponse.json({detail:"A reason string is required"},{status:400,headers});}
 }
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||"http://localhost:8000";
 const base=raw.endsWith("/")?raw.slice(0,-1):raw;
 try{
  const r=await fetch(base+cfg.path(id),{method:req.method,headers:{"X-Admin-Token":token,...(body?{"Content-Type":"application/json"}:{})},body,cache:"no-store",redirect:"manual",signal:AbortSignal.timeout(20000)});
  if(r.status>=300&&r.status<400)return NextResponse.json({detail:"Unexpected backend redirect"},{status:502,headers});
  const payload=await r.json();return NextResponse.json(payload,{status:r.status,headers});
 }catch{return NextResponse.json({detail:"Backend unavailable or returned an invalid response"},{status:503,headers});}
}
export const GET=handle;export const POST=handle;
