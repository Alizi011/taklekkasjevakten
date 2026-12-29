import {useEffect,useState} from 'react';
import {apiUrl} from '../lib/api';

type State={manager:string;manager_id:number;template_key:string;performed_on:string;delivered:boolean;requested:boolean;done:number;total:number;label:string};
export default function AdminRetrospectiveChecklistTask({inquiryId}:{inquiryId:number}){
 const [state,set]=useState<State|null>(null);
 const [choice,choose]=useState('');
 const [error,fail]=useState('');
 const [busy,wait]=useState(true);
 const [previous,show]=useState('');
 const [refresh,reload]=useState(0);
 async function call(data:Record<string,unknown>){
   const r=await fetch(apiUrl('/admin_tlv_lists.php'),{method:'POST',credentials:'include',cache:'no-store',
     headers:{'Content-Type':'application/json'},body:JSON.stringify({inquiry_id:inquiryId,...data})});
   const body=await r.json();
   if(!r.ok||!body.success||!body.state||body.inquiry_id!==inquiryId)throw Error(body.message||'Sjekklisten kunne ikke bekreftes.');
   return body.state as State;
 }
 useEffect(()=>{
   let live=true;
   wait(true);fail('');set(null);
   call({action:'read'}).then(s=>{if(live){set(s);choose(s.template_key||'')}})
     .catch(e=>{if(live)fail(e.message)}).finally(()=>{if(live)wait(false)});
   fetch(apiUrl('/admin_retrospective_checklist_task.php?inquiry_id='+inquiryId),{credentials:'include',cache:'no-store'})
    .then(r=>r.ok?r.json():null).then(b=>{if(live&&b?.success&&b.task)show(b.task.title+' · '+b.task.status)}).catch(()=>{});
   return ()=>{live=false};
 },[inquiryId,refresh]);
 async function request(){
   if(!state||busy||!choice||state.requested)return;
   wait(true);fail('');
   try{set(await call({action:'request',manager_id:state.manager_id,performed_on:state.performed_on,template_key:choice}))}
   catch(e){set(null);fail(e instanceof Error?e.message:'Oppdater for å kontrollere status.')}
   finally{wait(false)}
 }
 return <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/50 p-4" aria-label="Sjekkliste i Employee">
   <div className="flex flex-wrap items-center justify-between gap-2">
    <h4 className="text-sm font-black text-white">Sjekkliste i Employee</h4>
    <button type="button" className="text-xs font-bold text-cyan-300" disabled={busy} onClick={()=>reload(n=>n+1)}>Oppdater</button>
   </div>
   {previous&&<p className="text-xs text-slate-400">Tidligere portaloppgave · {previous}</p>}
   {busy&&<p role="status">Kontrollerer tildeling …</p>}
   {error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
   {state&&<>
     <p className="text-sm text-slate-300">Prosjektansvarlig · {state.manager}</p>
     {state.requested?<div role="status">
       <p className="font-bold text-emerald-300">{state.delivered?'Levert til admin':'Etterspurt'} · {state.label}</p>
       <p className="text-sm text-slate-300">{state.done} av {state.total} punkter vurdert</p>
     </div>:<>
       <label className="block text-xs text-slate-300">Velg sjekkliste
        <select className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white" value={choice} disabled={busy} onChange={e=>choose(e.target.value)}>
         <option value="">Velg mal …</option>
         <option value="tlv_flatt">Flatt tak</option><option value="tlv_skratak">Skråtak</option><option value="tlv_balkong">Balkong / terrasse</option>
        </select>
       </label>
       <p className="text-xs leading-5 text-slate-300">Prosjektansvarlig varsles i Employee. Lagrede svar og bilder beholdes. Kunden får ingen melding.</p>
       <button type="button" className="rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-40" disabled={busy||!choice} onClick={()=>void request()}>Etterspør sjekkliste</button>
     </>}
   </>}
 </section>
}
