import {apiUrl} from '../lib/api';
async function read(id:number,signal:AbortSignal):Promise<Data>{
 const res=await fetch(apiUrl('/admin_employee_notes.php'),{method:'POST',credentials:'include',cache:'no-store',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({inquiry_id:id})});
 if(!res.ok)throw Error();
 return res.json();
}
import {useEffect,useState} from 'react';
type Entry={employee_id:number;manager:number;kind:string;object_id:number;body:string;edited:string};
type Data={success:boolean;rows:Entry[]};
const labels:Record<string,string>={
 workSummary:'Utført arbeid',materialsSummary:'Materialer',customerNote:'Utkast til kundenotat',
 materialDescription:'Materialbeskrivelse',documentDescription:'Dokumentbeskrivelse',photo:'Bildekommentar',
 check:'Sjekkpunkt','task-note':'Oppgavekommentar','task-detail':'Oppgavebeskrivelse'
};
const date=new Intl.DateTimeFormat('nb-NO',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Oslo'});
export default function EmployeeFieldNotes({id}:{id:number}){
 const [rows,setRows]=useState<Entry[]>([]);
 const [failed,fail]=useState(false);
 const [refresh,reload]=useState(0);
 const [all,expand]=useState(false);
 useEffect(()=>{
  let alive=true,busy=false;
  const controller=new AbortController();
  async function update(){
   if(busy||document.hidden||!Number.isSafeInteger(id)||id<1)return;
   busy=true;
   try{
    const data=await read(id,controller.signal);
    if(!data.success||!Array.isArray(data.rows))throw Error();
    if(alive){setRows(data.rows);fail(false)}
   }catch{if(alive){setRows([]);fail(true)}}finally{busy=false}
  }
  void update();
  const timer=window.setInterval(update,30000);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('focus',update);
  return ()=>{alive=false;controller.abort();window.clearInterval(timer);document.removeEventListener('visibilitychange',update);window.removeEventListener('focus',update)};
 },[id,refresh]);
 const link='text-sm font-semibold underline underline-offset-4 text-cyan-300';
 return <section aria-label="Fra Employee" className="mb-4 rounded-2xl border p-4 bg-slate-950 text-slate-100 border-slate-700">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <h3 className="text-base font-semibold">Arbeidsnotater fra Employee {rows.length>0?'('+rows.length+')':''}</h3>
   <button type="button" className={link} onClick={()=>reload(n=>n+1)}>Oppdater</button>
  </div>
  <p className="mt-1 text-xs text-slate-300">Interne utkast · kan endres underveis · ikke delt med kunden</p>
  {failed?<p role="status" className="mt-3 text-sm">Kunne ikke hente notatene. Sjekk administratortilgangen og prøv igjen.</p>:
   !rows.length?<p className="mt-2 text-sm">Ingen synkroniserte arbeidsnotater ennå.</p>:
   rows.slice(0,all?rows.length:3).map(row=><article key={[row.employee_id,row.kind,row.object_id].join(':')} className="mt-3 border-t pt-3 border-slate-700">
    <div className="flex flex-wrap items-baseline justify-between gap-1">
     <strong className="text-sm">{labels[row.kind]||'Notat'}{Number(row.object_id)>0?' #'+row.object_id:''}</strong>
     <span className="text-xs text-slate-300">{Number(row.manager)===1?'Prosjektansvarlig':'Ansatt #'+row.employee_id} · <time dateTime={row.edited}>{date.format(new Date(row.edited))}</time></span>
    </div>
    <p className="mt-1 whitespace-pre-wrap text-sm leading-6" style={{overflowWrap:'anywhere'}}>{row.body}</p>
   </article>)}
  {rows.length>3&&<button type="button" className={'mt-3 '+link} onClick={()=>expand(!all)}>{all?'Vis færre':'Vis alle '+rows.length+' notater'}</button>}
 </section>
}
