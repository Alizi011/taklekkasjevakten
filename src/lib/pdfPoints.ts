import type {Part, Picture} from './reportPdf';
import {CHECKLIST_TEMPLATES} from './roofTemplates';

export type Row={text:string;page:number;point:string;src?:string;number?:number;reason:string};
const extra:Record<string,string>={
 scope:'Bakgrunn og omfang', repair:'Utført utbedring og tilbakemontering',
 test:'Funksjonskontroll og vanntest', follow:'Anbefalinger og oppfølging',
 limits:'Forbehold og begrensninger', cause:'Samlet lekkasjeårsak'
};
export function options(key:string){
 return [...CHECKLIST_TEMPLATES[key].map((v,i)=>({id:key+'-'+i,title:v.title})),
 ...Object.entries(extra).map(([k,title])=>({id:key+'-custom-pdf-'+k,title}))];
}
const terms:Record<string,RegExp[]>={
 skratak:[/takstein|primærtekking|shingel|takplate|teglstein/,/sløyfer|lekter|taklekt/,/undertak|sutak|underlagsduk/,/raft|fuglenett|musebånd|dryppblikk/,/møne|gavl|vindski/,/gradrenne|skvettbeslag|kilrenne/,/takvindu|glassfelt|glasskant|glassavslutning|aluminiumsprofil|skorstein|pipebeslag|gjennomføring|svellebånd|vinduskarm|\bpipe\b/,/takrenne|nedløp/,/snøfanger|taksikring|takstige/,/lufting av undertak|luftespalte/,/dampsperre|isolasjon/],
 flatt:[/membran|takpapp|bitumen|pvc|sveisesøm/,/slitelag|hellesystem|grus/,/avrenning|fallforhold|motfall|fall på tak/,/oppkant|gesims|oppbrett/,/sluk|klemring|nødoverløp/,/gjennomføring|lufterør|\bpipe\b/,/parapet|beslag/,/vindforankring|mekanisk fest/,/isolasjon|trykkfast/,/dampsperre|luftsperre/,/bærekonstruksjon|betongdekke/],
 balkong:[/slitelag|fliser|tregolv|gummidekke/,/membran|tekking|bitumen/,/oppkant|terrassedør|oppbrett/,/sluk|drenssikt|avrenning/,/rekkverk/,/frontbeslag|dryppnese/,/dilatasjon|riss|betongelement/]
};
function classify(key:string,text:string){
 const t=text.toLowerCase();
 if(key==='skratak'&&/undertaksduk\w* .{0,70}(ikke var teipet|uten tett|manglet|var løs)/i.test(t))return 'skratak-2';
 const hits=terms[key].flatMap((pattern,i)=>pattern.test(t)?[i]:[]);
 if(key==='skratak'&&hits.includes(9)&&hits.includes(2))hits.splice(hits.indexOf(2),1);
 return hits.length===1?key+'-'+hits[0]:hits.length?'?':'';
}
export function distribute(key:string,parts:Part[],photos:Picture[]):Row[]{
 const custom=(k:string)=>key+'-custom-pdf-'+k;
 const rows:Row[]=[];
 for(const part of parts){
  const h=part.heading.toLowerCase();
  const fixed=/utbedring|utført arbeid|tilbakemontering/.test(h)?'repair':
   part.field==='recommendations'?'follow':part.field==='limitations'?'limits':
   /funksjonskontroll|vanntest/.test(h)?'test':/bakgrunn|mandat/.test(h)?'scope':'';
  const blocks=part.field==='main_cause'&&!fixed?part.text.split(/(?<=[.!?])\s+(?=[A-ZÆØÅ])/):[part.text];
  let previous='';
  for(const block of blocks){
   let point=fixed?custom(fixed):classify(key,block);
   if(part.field==='main_cause'&&/kombinasjon|begge forhold/.test(block))point=custom('cause');
   if(!point&&part.field==='main_cause')point=previous||custom('cause');
   if(!point)point=classify(key,h);
   if(point==='?')point='';
   const last=rows.at(-1);
   if(point&&previous===point&&last)last.text+=' '+block;
   else rows.push({point,page:part.page,text:block,reason:point?part.heading||'Fagord i teksten':'Velg kontrollpunkt'});
   previous=point;
  }
 }
 photos.forEach((photo,i)=>{
  const split=photo.caption.split(' – ');
  const heading=split.length>1?split.shift()!:'';
  const text=split.join(' – ');
  const same=parts.filter(p=>p.page===photo.page);
  const section=heading||(same.length===1?same[0].heading:'');
  const group=/utbedring|tilbakemontering|utført arbeid/i.test(section)?custom('repair'):
   /funksjonskontroll|vanntest/i.test(section)?custom('test'):classify(key,section);
  const detail=classify(key,text);
  // A broad heading can disambiguate a close-up of two adjoining components.
  const choice=group.startsWith(key+'-custom-')?group:
   group&&detail&&detail!=='?'&&group!==detail?'':group||detail;
  const point=choice==='?'?'':choice;
  rows.push({point,page:photo.page,src:photo.src,number:i+1,text,reason:point?section||'Bildetekst':'Kontroller plassering'});
 });
 return rows;
}
