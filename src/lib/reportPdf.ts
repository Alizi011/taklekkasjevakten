import {getDocument,GlobalWorkerOptions,OPS,Util,type PDFPageProxy} from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerCode from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?raw';

export const fields={
 summary:'Sammendrag og hovedkonklusjon',main_cause:'Hovedårsak til lekkasjen',
 scope:'Oppdrag og omfang',recommendations:'Anbefalte tiltak',
 consequences:'Konsekvenser ved utsatt utbedring',limitations:'Forbehold og begrensninger'
};
export type Field=keyof typeof fields;
export type Part={page:number;heading:string;text:string;field:Field;selected:boolean};
export type Picture={page:number;caption:string;src:string;selected:boolean};
type Line={y:number;x:number;size:number;text:string};
type Box={x:number;y:number;w:number;h:number};
const rules:[RegExp,Field][]=[
 [/^(?:bakgrunn|oppdrag(?: og omfang)?|omfang|mandat|utført (?:arbeid|utbedring|tiltak)|utbedring|gjennomføring)$/i,'scope'],
 [/^(?:avdekket |sannsynlig |hoved)?(?:lekkasje)?årsak(?: til lekkasjen)?$|^skadeårsak$/i,'main_cause'],
 [/^(?:sammendrag|konklusjon|observasjoner|funn|vurdering|funksjonskontroll|resultat|kontroll)(?: og .+)?$/i,'summary'],
 [/^(?:anbefalt.*|videre oppfølging|tiltak|oppfølging)$/i,'recommendations'],
 [/^konsekvens(er)?( ved .*)?$/i,'consequences'],[/^(forbehold|begrensninger)( og .*)?$/i,'limitations']
];
function sections(lines:Line[],page:number):Part[]{
 const parts:Part[]=[];
 let field:Field='summary',heading='',body:string[]=[];
 function flush(){
  if(!body.length)return;
  const text=body.join(' ').trim();
  const start=text.search(/(?<=\. )(?=[^.]{0,55}\b(?:bør|anbefales)\b)/i);
  if(field==='summary'&&start>0){
   parts.push({page,heading,text:text.slice(0,start).trim(),field,selected:true},
    {page,heading:'Oppfølging',text:text.slice(start),field:'recommendations',selected:true});
  }else if(text)parts.push({page,heading,text,field,selected:true});
  body=[];
 }
 for(const line of lines){
  const title=line.text.replace(/^\d+[.)]?\s+/,'').replace(/:$/,'');
  const rule=title.length<80&&rules.find(([pattern])=>pattern.test(title));
  if(rule){flush();heading=title;field=rule[1];continue}
  body.push(line.text);
 }
 flush();
 return parts;
}
async function bounds(page:PDFPageProxy,transform:number[],width:number,height:number){
 const ops=await page.getOperatorList();
 let matrix=transform;
 const stack:number[][]=[],boxes:Box[]=[];
 for(let i=0;i<ops.fnArray.length;i++){
  const op=ops.fnArray[i];
  if(op===OPS.save)stack.push(matrix);
  if(op===OPS.restore)matrix=stack.pop()||transform;
  if(op===OPS.transform)matrix=Util.transform(matrix,ops.argsArray[i]);
  if(op!==OPS.paintImageXObject&&op!==OPS.paintInlineImageXObject)continue;
  const [a,b,c,d,e,f]=matrix;
  const x=Math.max(0,Math.min(e,e+a,e+c,e+a+c)),y=Math.max(0,Math.min(f,f+b,f+d,f+b+d));
  const w=Math.min(width,Math.max(e,e+a,e+c,e+a+c))-x,h=Math.min(height,Math.max(f,f+b,f+d,f+b+d))-y;
  if(w>=75&&h>=65&&w*h>=width*height*.025)boxes.push({x,y,w,h});
 }
 return boxes.sort((a,b)=>a.y-b.y||a.x-b.x);
}
export async function readReport(file:File,signal:AbortSignal,progress:(n:number,total:number)=>void){
 if(file.size>40*1024*1024)throw Error('Velg en PDF under 40 MB.');
 const data=new Uint8Array(await file.arrayBuffer());
 if(!new TextDecoder().decode(data.slice(0,1024)).includes('%PDF-'))throw Error('Filen er ikke en gyldig PDF.');
 signal.throwIfAborted();
 if(!GlobalWorkerOptions.workerSrc)GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
 const task=getDocument({data,isEvalSupported:false,enableXfa:false,disableFontFace:false,maxImageSize:32000000,useWasm:false});
 const stop=()=>{void task.destroy()};
 signal.addEventListener('abort',stop,{once:true});
 try{
  const pdf=await task.promise;
  if(pdf.numPages>50)throw Error('Del dokumentet i filer på maks 50 sider.');
  const parts:Part[]=[],photos:Picture[]=[],empty:number[]=[];
  let chars=0;
  for(let n=1;n<=pdf.numPages;n++){
   signal.throwIfAborted();progress(n,pdf.numPages);
   const page=await pdf.getPage(n);
   const view=page.getViewport({scale:1});
   const {width,height}=view;
   const content=await page.getTextContent();
   const lines:Line[]=[];
   for(const item of content.items){
    if(!('str' in item)||!item.str.trim())continue;
    chars+=item.str.length;
    if(chars>180000)throw Error('For mye tekst. Del opp dokumentet.');
    const [x,y]=view.convertToViewportPoint(item.transform[4],item.transform[5]);
    const str=item.str.trim();
    if((y<height*.055||y>height*.94)&&/^(?:PERUN\s*\/?|BYGGTEKNISK DOKUMENTASJON|Perun AS\s*\|.*|(?:Side )?\d+(?: av \d+)?)$/i.test(str))continue;
    const prev=lines.at(-1);
    if(prev&&Math.abs(prev.y-y)<2&&x>=prev.x)prev.text+=' '+str;
    else lines.push({x,y,size:item.height,text:str});
   }
   lines.sort((a,b)=>a.y-b.y||a.x-b.x);
   const boxes=await bounds(page,view.transform,width,height);
   if(photos.length+boxes.length>64)throw Error('Del opp PDF-en i dokumenter med inntil 64 bilder.');
   const used=new Set<Line>();
   if(boxes.length){
    const scale=Math.min(3,2048/Math.max(width,height),Math.sqrt(3500000/(width*height)));
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
    await page.render({canvas,viewport:page.getViewport({scale})}).promise;
    for(const box of boxes){
     signal.throwIfAborted();
     const line=lines.find(l=>!used.has(l)&&l.y>=box.y+box.h-2&&l.y<=box.y+box.h+50&&/^(bilde|foto|figur)\s*\d+/i.test(l.text));
     if(line)used.add(line);
     const crop=document.createElement('canvas');
     crop.width=Math.max(1,Math.floor(box.w*scale));crop.height=Math.max(1,Math.floor(box.h*scale));
     crop.getContext('2d')!.drawImage(canvas,box.x*scale,box.y*scale,box.w*scale,box.h*scale,0,0,crop.width,crop.height);
     photos.push({page:n,caption:line?.text.replace(/^(bilde|foto|figur)\s*\d+[.: –-]*/i,'')||'',src:crop.toDataURL('image/jpeg',.9),selected:false});
     crop.width=0;
    }
    canvas.width=0;
   }
   const body=lines.filter(l=>!used.has(l));
   if(!body.length&&!boxes.length)empty.push(n);
   if(boxes.length&&body.length===1&&body[0].text.length<110&&used.size){
    for(const pic of photos.filter(p=>p.page===n))pic.caption=body[0].text+(pic.caption?' – '+pic.caption:'');
   }else parts.push(...sections(body,n));
   page.cleanup();
  }
  return {parts,photos,empty,pages:pdf.numPages};
 }finally{signal.removeEventListener('abort',stop);if(!signal.aborted)await task.destroy()}
}

export function appendPart(previous:string,part:Part){
 const title=part.heading.trim();
 const block=[title.toLowerCase()===fields[part.field].toLowerCase()?'':title,part.text.trim()].filter(Boolean).join('\n');
 if(!part.selected||!part.text.trim()||('\n\n'+previous.trim()+'\n\n').includes('\n\n'+block+'\n\n'))return previous;
 return [previous,block].filter(Boolean).join('\n\n');
}
export function mergeParts<T extends Record<Field,string>>(current:T,parts:Part[]):T{
 const next={...current};
 for(const p of parts)Object.assign(next,{[p.field]:appendPart(next[p.field]||'',p)});
 return next;
}
