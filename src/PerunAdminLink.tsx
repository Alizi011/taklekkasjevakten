import {useEffect,useState} from 'react'
import {apiUrl} from './lib/api'

export default function PerunAdminLink({inquiry}:{inquiry:number}){
 const [project,setProject]=useState<number>()
 const [failed,setFailed]=useState(false)
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  const abort=new AbortController()
  setFailed(false)
  setProject(undefined)
  fetch(apiUrl('/project_work_status.php'),{method:'POST',credentials:'include',cache:'no-store',signal:abort.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'admin_read',inquiry_id:inquiry})})
  .then(async r=>{
    if(!r.ok)throw Error()
    const d=await r.json()
    const id=Number(d.project_id)
    if(d.success!==true||Number(d.inquiry_id)!==inquiry||!Number.isSafeInteger(id)||id<1)throw Error()
    if(!abort.signal.aborted)setProject(id)
  }).catch(()=>{if(!abort.signal.aborted)setFailed(true)})
  return ()=>abort.abort()
 },[inquiry,retry])
 return <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-4 py-2 md:px-8">
  {project?<a className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300" target="_blank" rel="noopener noreferrer" href={'https://perun.no/admin#tlv-preview-'+project+'-'+inquiry}>Vis i Perun ↗</a>:
  failed?<button type="button" className="text-sm text-amber-200 underline" onClick={()=>setRetry(x=>x+1)}>Kunne ikke bekrefte Perun-prosjektet. Prøv igjen</button>:
  <span role="status" className="text-sm text-slate-300">Kontrollerer Perun-prosjekt …</span>}
 </div>
}
