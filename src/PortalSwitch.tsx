import {useState,useEffect} from 'react'

const tlv = true
const tokenKey = 'taklekkasjevakten_customer_session'
const other = tlv ? 'https://perun.no/kunde' : 'https://taklekkasjevakten.no/kunde'
const endpoint = tlv ? 'https://api.taklekkasjevakten.no/api/portal_switch.php' : 'https://api.perun.no/api/core/portal_switch.php'
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)))
const hex = (bytes:Uint8Array) => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const valid = (s:unknown):s is string => typeof s==='string' && /^[a-f0-9]{64}$/.test(s)
async function call(action:string,fields:Record<string,unknown>={}){
 const r=await fetch(endpoint,{method:'POST',credentials:'include',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
  headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields,...(tlv?{session:localStorage.getItem(tokenKey)}:{})})})
 if(!r.ok) throw Error()
 return await r.json()
}

function remember(key:string,value:string){
 sessionStorage.setItem('portal-'+key,JSON.stringify({value,time:Date.now()}))
}
function take(key:string):string{
 const raw=sessionStorage.getItem('portal-'+key)
 sessionStorage.removeItem('portal-'+key)
 const data=JSON.parse(raw||'null')
 if(!data || Date.now()-data.time>90000 || !valid(data.value)) throw Error()
 return data.value
}

// Each portal retains its own secret in this tab. Neither session crosses domains.
async function transfer(fragment:string){
 const [step,a,b]=fragment.split('.')
 if(!valid(a)) throw Error()
 if(step==='start'||step==='start-www'){
  const verifier=random()
  remember('destination',verifier)
  const challenge=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
  location.replace((step==='start-www'?other.replace('https://','https://www.'):other)+'#portal-approve.'+a+'.'+challenge)
 }else if(step==='approve' && valid(b)){
  if(take('source')!==a) throw Error()
  const result=await call('issue',{challenge:b})
  if(!valid(result.code)) throw Error()
  location.replace(other+'#portal-finish.'+result.code)
 }else if(step==='finish'){
  const result=await call('redeem',{code:a,verifier:take('destination')})
  if(!result.ok) throw Error()
  if(tlv){
   if(!valid(result.session)) throw Error()
   localStorage.setItem(tokenKey,result.session)
  }
  location.replace('/kunde')
 }else throw Error()
}

export function switching(){
 if(location.pathname!=='/kunde'||!location.hash.startsWith('#portal-')) return false
 const fragment=location.hash.slice(8)
 history.replaceState(null,'','/kunde')
 const el=document.getElementById('root')!
 el.style.cssText='padding:3rem 1rem;text-align:center;font:600 16px system-ui;background:white;color:#0f172a'
 el.textContent='Bytter kundeportal …'
 void transfer(fragment).catch(()=>{
  el.textContent='Kunne ikke bytte portal. '
  const link=document.createElement('a')
  link.href='/kunde'
  link.style.textDecoration='underline'
  link.textContent='Åpne innlogging'
  el.append(link)
 })
 return true
}

export default function PortalSwitch(){
 const [visible,show]=useState(false)
 const [error,fail]=useState(false)
 useEffect(()=>{
  let live=true
  void call('available').then(d=>{if(live)show(d.available===true)}).catch(()=>{})
  return ()=>{live=false}
 },[])
 if(!visible)return null
 function start(){
  try{
   const state=random()
   remember('source',state)
   location.assign(other+(location.hostname.startsWith('www.')?'#portal-start-www.':'#portal-start.')+state)
  }catch{fail(true)}
 }
 return <div className="flex flex-wrap items-center gap-2 py-2">
  <button type="button" onClick={start} className={tlv?'rounded-xl border border-cyan-500/40 bg-slate-900 px-3 py-2 text-sm font-semibold text-cyan-100':'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50'}>
   <span aria-hidden="true">⇄ </span>Bytt til {tlv?'Perun':'Taklekkasjevakten'}
  </button>
  {error&&<span role="alert">Tillat nettleserlagring for å bytte portal.</span>}
 </div>
}
