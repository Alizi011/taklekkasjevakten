import {useEffect,useState} from 'react'
import {apiUrl} from './lib/api'
import CustomerDashboard from './pages/CustomerDashboard'

function back(){
 window.close()
 // A manually opened tab may not be closable.
 setTimeout(()=>location.replace('/admin'),250)
}

export default function PerunPreview({fragment}:{fragment:string}){
 const [status,setStatus]=useState<'loading'|'failed'|'ready'>('loading')
 const match=/^#perun-preview-([1-9]\d*)-([1-9]\d*)$/.exec(fragment)
 const project=Number(match?.[1])
 const inquiry=Number(match?.[2])
 useEffect(()=>{
  const abort=new AbortController()
  async function verify(){
   if(!Number.isSafeInteger(project)||!Number.isSafeInteger(inquiry))throw Error()
   const r=await fetch(apiUrl('/project_work_status.php'),{
    method:'POST',credentials:'include',cache:'no-store',signal:abort.signal,
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'admin_read',inquiry_id:inquiry})
   })
   if(!r.ok)throw Error()
   const data=await r.json()
   if(data.success!==true||Number(data.project_id)!==project||Number(data.inquiry_id)!==inquiry)throw Error()
   if(!abort.signal.aborted)setStatus('ready')
  }
  void verify().catch(()=>{if(!abort.signal.aborted)setStatus('failed')})
  return ()=>abort.abort()
 },[project,inquiry])
 return <div className="min-h-screen bg-slate-950 text-white">
  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-4 py-3 text-sm">
   <span>Administrativ forhåndsvisning · Taklekkasjevakten</span>
   <button type="button" className="rounded-lg bg-white px-4 py-2 font-bold text-slate-950" onClick={back}>← Tilbake til Perun</button>
  </div>
  {status==='loading'?<p role="status" className="p-6">Kontrollerer prosjektkoblingen …</p>:
   status==='failed'?<p role="alert" className="p-6">Kunne ikke bekrefte koblingen mellom Perun-prosjektet og TLV-saken. Kontroller prosjektkoblingen og administratortilgangen.</p>:
   <CustomerDashboard previewMode previewInquiryId={inquiry} onBackToMain={back}/>}
 </div>
}
