import {useEffect,useRef,useState} from 'react';
import {FileUp, X, Check, Images, FileText} from 'lucide-react';
import {fields,readReport,type Part,type Field,type Picture} from '../lib/reportPdf';

type Props={
 inquiry:number; report:number; disabled:boolean; completion?:boolean;
 refresh?:()=>Promise<void>; apply:(parts:Part[])=>void;
 upload?:(photo:Picture,order:number)=>Promise<void>;
};
const normal='aria-pressed:bg-cyan-900 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold hover:border-cyan-500 disabled:opacity-40';
const primary='rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40';
const input='w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm leading-6 text-slate-100 focus:border-cyan-300';
export default function ReportPdfImport({inquiry,report,disabled,completion,apply,upload,refresh}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const control=useRef<AbortController|null>(null);
 const [parts,setParts]=useState<Part[]>([]);
 const [photos,setPhotos]=useState<Picture[]>([]);
 const [tab,setTab]=useState<'text'|'photos'>('text');
 const [name,setName]=useState('');
 const [progress,setProgress]=useState('');
 const [error,fail]=useState('');
 const [note,notify]=useState('');
 const [info,setInfo]=useState('');
 const [sending,send]=useState(false);
 const [sent,mark]=useState<number[]>([]);
 const [uncertain,flag]=useState(false);
 const current=useRef({disabled,apply,upload});
 useEffect(()=>{current.current={disabled,apply,upload}});
 useEffect(()=>()=>{control.current?.abort()},[]);
 function clear(){
   control.current?.abort();setName('');setProgress('');setInfo('');fail('');
   setParts([]);setPhotos([]);mark([]);flag(false);setTab('text');
 }
 function close(){if(!sending){clear();dialog.current?.close()}}
 async function read(file:File){
   if(sending||disabled)return;
   clear();notify('');setName(file.name);setProgress('Åpner PDF …');
   const controller=new AbortController();control.current=controller;
   try{
     const result=await readReport(file,controller.signal,(n,total)=>{if(!controller.signal.aborted)setProgress('Leser side '+n+' av '+total)});
     if(controller.signal.aborted)return;
     setParts(result.parts);setPhotos(result.photos);
     setInfo(result.pages+' sider'+(result.empty.length?' · Ingen lesbare data på side '+result.empty.join(', '):''));
     if(!result.parts.length){setTab('photos');fail('Fant ingen lesbar tekst. Skannede sider krever tekstgjenkjenning før de kan brukes som tekst.')}
   }catch(e){
     if(controller.signal.aborted)return;
     fail(e instanceof Error&&e.name==='PasswordException'?'Fjern passordbeskyttelsen og prøv på nytt.':
       e instanceof Error&&/^(Velg |Del |For mye |Filen )/.test(e.message)?e.message:'Kunne ikke lese PDF-en. Kontroller filen eller prøv en annen PDF.');
   }finally{if(!controller.signal.aborted)setProgress('')}
 }
 const selected=parts.filter(p=>p.selected&&p.text.trim());
 const pictures=photos.map((p,i)=>({p,i})).filter(({p,i})=>p.selected&&!sent.includes(i));
 function change(i:number,props:Partial<Part>){setParts(old=>old.map((p,k)=>i===k?{...p,...props}:p))}
 async function transfer(){
   const controller=control.current;
   if(disabled||sending||uncertain||!controller||controller.signal.aborted)return;
   send(true);fail('');
   let count=sent.length;
   try{
     for(const {p,i} of pictures){
       if(controller.signal.aborted||current.current.disabled||!current.current.upload)throw Error();
       setProgress('Lagrer bilde '+(count+1)+' av '+(sent.length+pictures.length));
       await current.current.upload(p,i);
       count++;mark(old=>[...old,i]);
     }
     if(controller.signal.aborted||current.current.disabled)throw Error();
     if(selected.length)current.current.apply(selected);
     notify([selected.length?'Teksten er lagt til i utkastet. Kontroller feltene og trykk Lagre.':'',count?(count===1?'Ett bilde':count+' bilder')+' lagret. Kontroller «Øvrig dokumentasjon» og oppdater PDF.':''].filter(Boolean).join(' '));
     if(count>sent.length&&!controller.signal.aborted)await refresh?.();
     clear();dialog.current?.close();
   }catch{
     flag(true);fail('Stopper for å unngå dobbeltopplasting. '+count+' bilder bekreftet. Sjekk sakens bilder før nytt forsøk. Teksten kan fortsatt legges til separat.');
     if(pictures.length&&!controller.signal.aborted)await refresh?.();
   }finally{
     send(false);setProgress('')}
 }
 return <>
  <button type="button" className={normal+' inline-flex items-center gap-2 text-cyan-200'} disabled={disabled}
    onClick={()=>{clear();notify('');dialog.current?.showModal()}}><FileUp size={16}/>Importer PDF</button>
  {note&&<p role="status" className="text-xs text-emerald-200">{note}</p>}
  <dialog ref={dialog} aria-label="Importer PDF" onCancel={e=>{e.preventDefault();close()}}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0b0f17] p-0 text-slate-100 shadow-2xl backdrop:bg-black/75">
    <div className="flex max-h-[89dvh] flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 p-5">
       <div className="min-w-0"><p className="text-xs font-semibold text-cyan-300">Oppdrag #{inquiry} · Rapport {completion?'2':'1'} · #{report}</p>
        <h2 className="mt-1 truncate text-lg font-bold">{name||'Importer fra PDF'}</h2>
        {info&&<p className="text-xs text-slate-400">{info}</p>}</div>
       <button type="button" aria-label="Lukk" disabled={sending} onClick={close} className={normal}><X size={18}/></button>
      </header>
      <div className="min-h-0 space-y-4 overflow-y-auto p-5">
       {!progress&&!parts.length&&!photos.length&&<div className="rounded-xl border border-dashed border-cyan-800 bg-cyan-950/20 p-8 text-center"
         onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.files.length===1)void read(e.dataTransfer.files[0]);else fail('Velg én PDF om gangen.')}}>
         <FileUp className="mx-auto mb-3 text-cyan-300" size={32}/>
         <p className="mb-2 text-base font-semibold">Slipp en PDF her eller velg en fil</p>
         <p className="mb-5 text-xs text-slate-300">Inntil 40 MB og 50 sider. Filen leses lokalt i nettleseren.</p>
         <label className={primary+' relative inline-block cursor-pointer'}>Velg PDF<input aria-label="Velg PDF" type="file" accept="application/pdf,.pdf"
           className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void read(file)}}/></label>
       </div>}
       {progress&&<p role="status" className="text-sm text-cyan-200">{progress}</p>}
       {error&&<p role="alert" className="text-sm text-amber-300">{error}</p>}
       {(parts.length>0||photos.length>0)&&<>
        <div className="flex flex-wrap gap-2">
         <button type="button" className={normal} aria-pressed={tab==='text'} onClick={()=>setTab('text')}><FileText className="mr-2 inline" size={15}/>Tekst · {parts.length}</button>
         <button type="button" className={normal} aria-pressed={tab==='photos'} onClick={()=>setTab('photos')}><Images className="mr-2 inline" size={15}/>Bilder · {photos.length}</button>
         {!sent.length&&!sending&&!uncertain&&<button type="button" className={normal+' ml-auto'} onClick={clear}>Bytt PDF</button>}
        </div>
        {tab==='text'?<>
          <p className="text-sm text-slate-300">Kontroller teksten mot originalen. Valgte avsnitt legges til i {completion?'sluttrapporten':'malfeltene'}. Eksisterende tekst beholdes.</p>
          {parts.map((part,i)=><fieldset key={i} disabled={sending} className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
             <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={part.selected} onChange={e=>change(i,{selected:e.target.checked})}/>
             {part.heading||'Avsnitt '+(i+1)} <span className="text-xs text-slate-400">· s. {part.page}</span></label>
             {!completion&&<select aria-label={'Rapportfelt '+(i+1)} value={part.field} className="max-w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-cyan-200" onChange={e=>change(i,{field:e.target.value as Field})}>
              {Object.entries(fields).map(([key,title])=><option key={key} value={key}>{title}</option>)}</select>}
            </div>
            <textarea className={input} aria-label={'Avsnitt '+(i+1)} value={part.text} rows={Math.min(8,Math.ceil(part.text.length/80)+1)} onChange={e=>change(i,{text:e.target.value})}/>
          </fieldset>)}
        </>:<>
          <p className="text-sm text-slate-300">{upload?'Valgte bilder lagres på saken og tas med i neste PDF. Du kan ta dem ut under «Øvrig dokumentasjon». Kontroller utsnitt og bildetekster.':'Se bildene fra PDF-en. Bilder til sluttrapporten velges fra godkjent feltdokumentasjon.'}</p>
          {upload&&photos.length>0&&<button type="button" className={normal} disabled={sending||uncertain} onClick={()=>setPhotos(photos.map(p=>({...p,selected:!photos.every(x=>x.selected)})))}>{photos.every(p=>p.selected)?'Fjern alle valg':'Velg alle bilder'}</button>}
          <div className="grid gap-4 sm:grid-cols-2">{photos.map((photo,i)=><fieldset key={i} disabled={sending||uncertain} className="space-y-2 rounded-xl border border-slate-700 p-3">
            <label className="block text-sm">{upload&&<input type="checkbox" className="mr-2" checked={photo.selected} onChange={()=>setPhotos(photos.map((p,j)=>j===i?{...p,selected:!p.selected}:p))}/>}
            Bilde {i+1} · s. {photo.page}<img className="mt-2 h-48 w-full rounded-lg bg-black object-contain" alt={'Bilde '+(i+1)} src={photo.src}/></label>
            <textarea aria-label={'Bildetekst '+(i+1)} className={input} rows={3} readOnly={!upload} value={photo.caption} onChange={e=>setPhotos(photos.map((p,j)=>i===j?{...p,caption:e.target.value}:p))}/>
          </fieldset>)}</div>
        </>}
       </>}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 p-4">
        <p className="text-xs text-slate-300">{selected.length} avsnitt · {pictures.length} bilder{pictures.length?' lagres på saken':''}. Ingen publisering.</p>
        {uncertain?<button type="button" className={primary} disabled={disabled||!selected.length} onClick={()=>{apply(selected);notify('Tekst lagt til. Kontroller bildene og lagre utkastet.');close()}}>Legg til bare tekst</button>:
        <button type="button" className={primary} disabled={disabled||!!progress||sending||(!selected.length&&!pictures.length)} onClick={()=>void transfer()}>
          <Check size={16} className="mr-1 inline"/>{pictures.length?'Lagre bilder og bruk utvalg':'Legg til i utkast'}</button>}
      </footer>
    </div>
  </dialog>
 </>
}
