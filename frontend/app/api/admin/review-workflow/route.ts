import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
const noStore={"Cache-Control":"no-store"};
const base=()=>{const s=process.env.APDI_API_URL||process.env.BACKEND_URL||"http://localhost:8000";return s.endsWith("/")?s.slice(0,-1):s;};
const routes:Record<string,(id:string)=>string>={
 list:()=>"/api/v1/admin/candidates",
 checks:id=>`/api/v1/admin/candidates/${id}/checks`,
 verification:id=>`/api/v1/admin/candidates/${id}/verification`,
 audit:id=>`/api/v1/admin/candidates/${id}/audit`,
 save:id=>`/api/v1/admin/candidates/${id}`,
 evidence:id=>`/api/v1/admin/candidates/${id}/evidence`,
 publish:id=>`/api/v1/admin/candidates/${id}/publish`,
 reject:id=>`/api/v1/admin/candidates/${id}/reject`,
 release:id=>`/api/v1/admin/candidates/${id}/release-unverified`,
 withdraw:id=>`/api/v1/admin/candidates/${id}/withdraw-unverified`
};
const methods:Record<string,string>={list:"GET",checks:"GET",verification:"GET",audit:"GET",save:"PUT",evidence:"POST",publish:"POST",reject:"POST",release:"POST",withdraw:"POST"};
async function handler(req:NextRequest){
 const token=req.headers.get("x-admin-token");
 if(!token||token.length>512)return NextResponse.json({detail:"Admin token required"},{status:401,headers:noStore});
 const url=new URL(req.url),action=url.searchParams.get("action")||"";
 const id=url.searchParams.get("id")||"";
 if(!(action in routes)|| (action!=="list"&&!/^[1-9]\d*$/.test(id)))
  return NextResponse.json({detail:"Invalid action or candidate ID"},{status:400,headers:noStore});
 if(methods[action]!==req.method)return NextResponse.json({detail:"Method not allowed"},{status:405,headers:noStore});
 let body: string|undefined;
 if(req.method!=="GET"){
  body=await req.text();
  if(body.length>16000)return NextResponse.json({detail:"Request too large"},{status:413,headers:noStore});
  try{JSON.parse(body);}catch{return NextResponse.json({detail:"Invalid JSON"},{status:400,headers:noStore});}
 }
 try{
  const response=await fetch(base()+routes[action](id),{
   method:req.method,headers:{"X-Admin-Token":token,...(body?{"Content-Type":"application/json"}:{})},
   body,cache:"no-store",redirect:"manual",signal:AbortSignal.timeout(15000)
  });
  if(response.status>=300&&response.status<400)return NextResponse.json({detail:"Backend redirect rejected"},{status:502,headers:noStore});
  const data=await response.json();
  return NextResponse.json(data,{status:response.status,headers:noStore});
 }catch{return NextResponse.json({detail:"Backend unavailable or invalid response"},{status:503,headers:noStore});}
}
export const GET=handler;
export const POST=handler;
export const PUT=handler;
