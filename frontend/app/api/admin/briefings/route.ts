import {NextRequest, NextResponse} from "next/server";
export const dynamic = "force-dynamic";
const noStore = {"Cache-Control":"no-store"};
function backend() {
  const base = process.env.APDI_API_URL || process.env.BACKEND_URL || "http://localhost:8000";
  return base.endsWith("/") ? base.slice(0,-1) : base;
}
async function proxy(request:NextRequest, method:"GET"|"POST") {
  const token=request.headers.get("x-admin-token");
  if (!token || token.length>512) return NextResponse.json({detail:"Admin token required"},{status:401,headers:noStore});
  const url=new URL(request.url);
  const action=url.searchParams.get("action");
  const date=url.searchParams.get("date");
  if (method==="POST" && (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !["generate","publish"].includes(action||""))) {
    return NextResponse.json({detail:"Valid date and action required"},{status:400,headers:noStore});
  }
  const path=method==="GET" ? "/api/v1/admin/briefings" : `/api/v1/admin/briefings/${date}/${action}`;
  try {
    const response=await fetch(`${backend()}${path}`,{
      method,headers:{"X-Admin-Token":token,...(method==="POST"?{"Content-Type":"application/json"}:{})},
      body:method==="POST"?JSON.stringify(action==="publish"?{confirm_evidence_checked:true}:{}):undefined,
      cache:"no-store",signal:AbortSignal.timeout(12000),redirect:"manual",
    });
    if (response.status>=300 && response.status<400) return NextResponse.json({detail:"Unexpected backend redirect"},{status:502,headers:noStore});
    const body=await response.text();
    let data:unknown;
    try {data=JSON.parse(body);} catch {return NextResponse.json({detail:"Invalid backend response"},{status:502,headers:noStore});}
    return NextResponse.json(data,{status:response.status,headers:noStore});
  } catch {return NextResponse.json({detail:"Backend unreachable"},{status:503,headers:noStore});}
}
export async function GET(req:NextRequest){return proxy(req,"GET");}
export async function POST(req:NextRequest){return proxy(req,"POST");}
