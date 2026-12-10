export type Development = {
 id:string;title:string;category:string;district:string|null;sector?:string|null;
 status:string;investment_inr_crore?:number|null;expected_jobs?:number|null;
 jobs_created?:number|null;summary:string;is_demo?:boolean;
};
export type Dashboard = {
 data_mode:string;notice:string;
 metrics:{tracked_records:number;mou_signed:number;grounded:number;operational:number;verified_jobs_created:number};
 recent_developments:Development[];
};
const empty:Dashboard={
 data_mode:"unavailable",notice:"The verified development service is unavailable. No demonstration data is shown as live information.",
 metrics:{tracked_records:0,mou_signed:0,grounded:0,operational:0,verified_jobs_created:0},
 recent_developments:[]
};
export async function getDashboard():Promise<Dashboard>{
 const raw=process.env.APDI_API_URL||process.env.BACKEND_URL||process.env.NEXT_PUBLIC_API_BASE_URL||"http://localhost:8000";
 const base=raw.endsWith("/")?raw.slice(0,-1):raw;
 try{
  const response=await fetch(`${base}/api/v1/dashboard`,{cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error("API unavailable");
  const payload=await response.json();
  if(!payload||typeof payload!=="object"||!Array.isArray(payload.recent_developments))throw new Error("Invalid dashboard response");
  // Preserve backend status but never expose demonstration records as published intelligence.
  const verified=payload.data_mode!=="demo"&&payload.data_mode!=="unavailable";
  if(!verified)return {...empty,data_mode:"unavailable",notice:"Backend returned demo or unavailable data; public metrics withheld."};
  const items=payload.recent_developments.filter((r:Development)=>r&&!r.is_demo);
  const m=payload.metrics||{};
  return {data_mode:"live",notice:"Live database snapshot. Figures describe recorded stages, not independently confirmed economic outcomes.",
   metrics:{tracked_records:Number(m.tracked_records)||0,mou_signed:Number(m.mou_signed)||0,
    grounded:Number(m.grounded)||0,operational:Number(m.operational)||0,verified_jobs_created:Number(m.verified_jobs_created)||0},
   recent_developments:items};
 }catch{return empty;}
}
