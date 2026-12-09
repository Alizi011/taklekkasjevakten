import { useEffect, useRef, useState } from "react";
import { apiUrl } from "../lib/api";

const labels = { planned:"Planlagt", active:"Aktiv", completed:"Fullført", cancelled:"Kansellert", archived:"Arkivert" } as const;
type WorkStatus = keyof typeof labels;
type Result = { success:boolean; inquiry_id:number; project_id:number; status:WorkStatus; allowed_statuses:WorkStatus[]; message?:string };
const isStatus=(v:unknown): v is WorkStatus=>typeof v==="string"&&Object.prototype.hasOwnProperty.call(labels,v);
export default function SharedProjectStatus({ inquiryId, admin }:{ inquiryId:number; admin:boolean }) {
  const [data,setData]=useState<Result|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
  const sequence=useRef(0),writing=useRef(false),mounted=useRef(false);
  async function request(action:"read"|"save", status?:WorkStatus, expected?:WorkStatus, signal?:AbortSignal) {
    const token=admin?undefined:window.localStorage.getItem("taklekkasjevakten_project_manager_session");
    if(!admin&&!token)throw Error("Prosjektlederinnlogging kreves.");
    const res=await fetch(apiUrl("/project_work_status.php"),{method:"POST",credentials:"include",cache:"no-store",signal,
      headers:{"Content-Type":"application/json"},body:JSON.stringify({action:(admin?"admin_":"pm_")+action,inquiry_id:inquiryId,session_token:token,status,expected_status:expected})});
    const result=await res.json() as Result;
    if(!res.ok||!result.success)throw Error(result.message||"Kunne ikke hente eller lagre prosjektstatus.");
    if(Number(result.inquiry_id)!==inquiryId||!isStatus(result.status)||!Array.isArray(result.allowed_statuses)||!result.allowed_statuses.every(isStatus))throw Error("Ugyldig statussvar.");
    return result;
  }
  useEffect(()=>{
    mounted.current=true;
    const abort=new AbortController();
    setData(null);setError("");setNotice("");
    async function refresh(){
      if(writing.current||abort.signal.aborted)return;
      const seq=++sequence.current;
      try{const result=await request("read",undefined,undefined,abort.signal);if(seq===sequence.current&&!abort.signal.aborted){setData(result);setError("");}}
      catch(e){if(seq===sequence.current&&!abort.signal.aborted){setData(null);setError(e instanceof Error?e.message:"Kunne ikke hente prosjektstatus.");}}
    }
    void refresh();
    const timer=window.setInterval(()=>void refresh(),15000);
    const focus=()=>void refresh();
    window.addEventListener("focus",focus);
    return()=>{mounted.current=false;abort.abort();++sequence.current;window.clearInterval(timer);window.removeEventListener("focus",focus);};
  },[inquiryId,admin]);
  async function save(next:WorkStatus){
    if(!data||writing.current||next===data.status||!data.allowed_statuses.includes(next))return;
    if(!window.confirm("Endre felles prosjektstatus til "+labels[next]+"? Tilbud, rapportgodkjenning, booking og fakturering endres ikke."))return;
    const seq=++sequence.current;writing.current=true;setBusy(true);setError("");setNotice("");
    try{const result=await request("save",next,data.status);if(mounted.current&&sequence.current===seq){setData(result);setNotice("Prosjektstatus lagret i Perun Core.");}}
    catch(e){if(mounted.current&&sequence.current===seq){setData(null);setError(e instanceof Error?e.message:"Kunne ikke lagre prosjektstatus.");}}
    finally{writing.current=false;if(mounted.current)setBusy(false);}
  }
  return <section className="rounded-xl border border-slate-700 bg-slate-950/50 p-3 text-slate-100">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label className="text-xs font-bold" htmlFor={"shared-project-status-"+inquiryId}>Prosjektstatus <span className="ml-1 font-normal text-slate-400">· Felles med Perun</span></label>
      {data?<select id={"shared-project-status-"+inquiryId} value={data.status} disabled={busy||!data.allowed_statuses.length}
        className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm font-semibold text-white [color-scheme:dark]"
        onChange={e=>{if(isStatus(e.target.value))void save(e.target.value);}}>
        {!data.allowed_statuses.includes(data.status)&&<option value={data.status}>{labels[data.status]}</option>}
        {data.allowed_statuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}
      </select>:<span className="text-xs text-slate-400">{error?"Ikke tilgjengelig":"Henter …"}</span>}
    </div>
    {notice&&<p role="status" className="mt-2 text-xs text-emerald-300">{notice}</p>}
    {error&&<p role="alert" className="mt-2 text-xs text-amber-300">{error}</p>}
    <p className="mt-2 text-xs text-slate-400">Arbeidsstatus. Saksfase, tilbud og rapportgodkjenning håndteres separat.</p>
  </section>;
}
