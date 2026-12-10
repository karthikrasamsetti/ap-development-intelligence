import {NextRequest,NextResponse} from "next/server";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
const base=()=>{const s=process.env.APDI_API_URL||process.env.BACKEND_URL||"http://localhost:8000";return s.endsWith("/")?s.slice(0,-1):s;};
export async function GET(req:NextRequest) {
 const token=req.headers.get("x-admin-token");
 if(!token||token.length>512)return NextResponse.json({detail:"Admin token required"},{status:401,headers});
 const url=new URL(req.url);
 const id=url.searchParams.get("id");
 if(id&&!/^\d+$/.test(id))return NextResponse.json({detail:"Invalid candidate ID"},{status:400,headers});
 const path=id?`/api/v1/admin/candidates/${id}/checks`:"/api/v1/admin/candidates";
 try{
  const r=await fetch(base()+path,{headers:{"X-Admin-Token":token},cache:"no-store",redirect:"manual",signal:AbortSignal.timeout(12000)});
  if(r.status>=300&&r.status<400)return NextResponse.json({detail:"Unexpected backend redirect"},{status:502,headers});
  const payload=await r.json();return NextResponse.json(payload,{status:r.status,headers});
 }catch{return NextResponse.json({detail:"Backend unavailable or returned invalid JSON"},{status:503,headers});}
}
