import {useEffect,useRef,useState} from 'react';
import {FileUp,X} from 'lucide-react';
import {apiUrl} from '../lib/api';
import {readReport} from '../lib/reportPdf';
import {distribute,options,type Row} from '../lib/pdfPoints';
import {getTemplateKey} from '../lib/roofTemplates';

const btn='rounded-xl border border-slate-600 px-3 py-2 text-xs font-semibold text-cyan-200 hover:border-cyan-400 disabled:opacity-40';
const control='max-w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white';
type Props={inquiry:number;roof:string;disabled:boolean;refresh:()=>Promise<void>};
export default function PdfChecklistImport({inquiry,roof,disabled,refresh}:Props){
 const dlg=useRef<HTMLDialogElement>(null);
 const job=useRef<AbortController|null>(null);
 const [key,setKey]=useState('');
 const [rows,setRows]=useState<Row[]>([]);
 const [name,setName]=useState('');
 const [digest,setDigest]=useState('');
 const [busy,setBusy]=useState('');
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [saving,setSaving]=useState(false);
 const [filter,setFilter]=useState('*');
 const [review,setReview]=useState(false);
 const points=key?options(key):[];
 const active=rows.filter(r=>r.point&&r.point!=='omit');
 const pending=rows.filter(r=>!r.point).length;
 const used=points.filter(o=>active.some(r=>r.point===o.id));
 const images=active.filter(r=>r.src).length;
 useEffect(()=>()=>job.current?.abort(),[]);
 function reset(){
  job.current?.abort();setBusy('');setRows([]);setDigest('');setError('');setName('');setFilter('*');setReview(false);
 }
 async function read(file:File){
  if(!key||disabled||saving||busy)return;
  reset();setName(file.name);setBusy('Leser PDF …');
  const c=new AbortController();job.current=c;
  try{
   const result=await readReport(file,c.signal,(n,t)=>{if(!c.signal.aborted)setBusy('Leser side '+n+' av '+t)});
   const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
   if(c.signal.aborted)return;
   setDigest(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join(''));
   const next=distribute(key,result.parts,result.photos);
   setRows(next);
   if(!next.length)setError('Ingen lesbare avsnitt eller bilder. Sjekk PDF-en eller bruk tekstgjenkjenning.');
   else if(result.empty.length)setError('Fant ikke lesbart innhold på side '+result.empty.join(', '));
  }catch(e){if(!c.signal.aborted)setError(e instanceof Error&&/^(Del |Velg |For mye |Filen )/.test(e.message)?e.message:'Kunne ikke åpne PDF-en. Sjekk filformat og passordbeskyttelse.')}
  finally{if(!c.signal.aborted)setBusy('')}
 }
 async function save(){
  if(!review||pending||disabled||saving||!active.length||!digest)return;
  setSaving(true);setError('');
  try{
   const body=JSON.stringify({inquiry_id:inquiry,template:key,digest,points:used.map(o=>({
    id:o.id,notes:active.filter(r=>r.point===o.id&&!r.src).map(r=>({page:r.page,text:r.text.trim()})),
    photos:active.filter(r=>r.point===o.id&&r.src).map(r=>({page:r.page,number:r.number,caption:r.text.trim(),jpeg:r.src!.split(',')[1]}))
   }))});
   if(new Blob([body]).size>15500000)throw Error('Del PDF-en i mindre filer. Utvalget er for stort.');
   const res=await fetch(apiUrl('/admin_pdf_checklist.php'),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body});
   const data=await res.json();
   if(!res.ok||!data.success||data.inquiry_id!==inquiry||data.digest!==digest)throw Error(data.message||'Kontroller sjekklisten før nytt forsøk.');
   setNotice((data.duplicate?'Allerede importert. ':'Lagret i sjekklisten. ')+data.points+' punkter · '+data.photos+' bilder. Kontroller tilstandsgrad og oppdater rapporten separat.');
   reset();dlg.current?.close();
   await refresh();
  }catch(e){setError(e instanceof Error&&!(e instanceof TypeError||e instanceof SyntaxError)?e.message:'Mangler bekreftelse fra serveren. Sjekk forbindelsen og prøv samme PDF på nytt.')}
  finally{setSaving(false)}
 }
 return <div>
 <button type="button" disabled={disabled} className={btn+' inline-flex items-center gap-2'} onClick={()=>{reset();setNotice('');setKey(roof&&/skrå|skra|flatt|papp|terrasse|altan|balkong/i.test(roof)?getTemplateKey(roof):'');dlg.current?.showModal()}}><FileUp size={16}/>Importer PDF til sjekkliste</button>
 {notice&&<p role="status" className="mt-2 text-sm text-emerald-300">{notice}</p>}
 <dialog ref={dlg} aria-label="PDF til sjekkliste" onCancel={e=>{e.preventDefault();if(!saving){reset();dlg.current?.close()}}} className="fixed inset-0 m-auto w-[95vw] max-w-5xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0b101b] p-0 text-slate-100 backdrop:bg-black/75">
 <div className="flex max-h-[88dvh] flex-col">
 <header className="flex items-center justify-between gap-2 border-b border-slate-700 p-4">
 <div className="min-w-0"><p className="text-xs font-bold text-cyan-300">Oppdrag #{inquiry} · Sjekkliste</p>
 <h2 className="truncate text-lg font-bold">{name||'Importer fra PDF'}</h2></div>
 <button className={btn} type="button" aria-label="Avbryt import" disabled={saving} onClick={()=>{reset();dlg.current?.close()}}><X size={17}/></button></header>
 {rows.length>0&&<div className="flex flex-wrap items-center gap-2 border-b border-slate-700 p-3">
 <select aria-label="Vis utvalg" disabled={saving} value={filter} onChange={e=>setFilter(e.target.value)} className={control}>
 <option value="*">Alle ({rows.length})</option><option value="">Må fordeles ({pending})</option>
 {points.map(o=><option value={o.id} key={o.id}>{o.title} ({rows.filter(r=>r.point===o.id).length})</option>)}
 <option value="omit">Utelatt ({rows.length-active.length-pending})</option></select>
 <button type="button" className={btn} disabled={saving} onClick={reset}>Bytt PDF eller mal</button>
 </div>}
 <div className="min-h-0 space-y-3 overflow-y-auto p-4">
 {!rows.length&&!busy&&<div className="space-y-5 rounded-xl border border-dashed border-cyan-800 bg-cyan-950/20 p-6 text-center"
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!key)setError('Velg en mal først.');else if(e.dataTransfer.files.length===1)void read(e.dataTransfer.files[0]);else setError('Velg én PDF.')}}>
 <label className="block text-sm">Sjekklistemal <select className={control} value={key} onChange={e=>{setKey(e.target.value);setError('')}}>
 <option value="">Velg mal</option><option value="skratak">Skråtak</option><option value="flatt">Flatt tak</option><option value="balkong">Balkong / terrasse</option></select></label>
 <p>Slipp én PDF her. Overskrifter, fagord og bildetekster brukes til å foreslå kontrollpunkter.</p>
 <label className={btn+' relative inline-block'}>Velg PDF<input disabled={!key} type="file" accept="application/pdf,.pdf" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void read(f)}}/></label>
 <p className="text-xs text-slate-400">Inntil 40 MB og 50 sider. Originalfilen blir på maskinen.</p>
 </div>}
 {busy&&<p role="status">{busy}</p>}
 {!!rows.length&&<p className="text-xs text-slate-300">Kontroller forslagene. Bildeteksten følger bildet når du flytter det. Nye punkter får ingen automatisk tilstandsgrad.</p>}
 {rows.map((r,i)=>filter!=='*'&&filter!==r.point?null:<fieldset disabled={saving} key={i} className={'grid gap-3 rounded-xl border p-3 sm:grid-cols-[150px_1fr] '+(r.point?'border-slate-700':'border-amber-500')}>
 <div className="text-xs"><strong>{r.src?'Bilde '+r.number:'Kommentar'} · s. {r.page}</strong>
 {r.src&&<img src={r.src} alt={'Bilde '+r.number} className="mt-2 h-32 w-full rounded-lg bg-black object-contain"/>}
 <p className="mt-1 text-slate-400">{r.reason}</p></div>
 <div className="min-w-0 space-y-2">
 <select className={control+' w-full'} aria-label={'Kontrollpunkt '+(i+1)} value={r.point} onChange={e=>{setReview(false);setRows(rows.map((x,j)=>i===j?{...x,point:e.target.value}:x))}}>
 <option value="">Må fordeles</option>{points.map(o=><option key={o.id} value={o.id}>{o.title}</option>)}<option value="omit">Utelat fra import</option></select>
 <textarea aria-label={'Tekst '+(i+1)} className={control+' w-full'} rows={r.src?2:4} value={r.text} onChange={e=>{setReview(false);setRows(rows.map((x,j)=>i===j?{...x,text:e.target.value}:x))}}/>
 </div></fieldset>)}
 </div>
 {error&&<p role="alert" className="px-4 py-2 text-sm text-amber-300">{error}</p>}
 {!!rows.length&&<footer className="space-y-2 border-t border-slate-700 p-4 text-sm">
 <p>{used.length} punkter · {images} bilder · {active.length-images} kommentarer {pending>0&&<strong className="text-amber-300"> · {pending} må fordeles eller utelates</strong>}</p>
 <label className="block text-xs"><input type="checkbox" disabled={saving} checked={review} onChange={e=>setReview(e.target.checked)}/> Jeg har kontrollert fordelingen. Nye notater legges til eksisterende tekst. Valgte bilder tas med i neste admin-PDF.</label>
 <button type="button" disabled={!review||disabled||saving||!!pending||!active.length||active.some(x=>!x.src&&!x.text.trim())} className="rounded-xl bg-cyan-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-40" onClick={()=>void save()}>{saving?'Lagrer …':'Lagre i sjekklisten'}</button>
 </footer>}
 </div></dialog></div>
}
