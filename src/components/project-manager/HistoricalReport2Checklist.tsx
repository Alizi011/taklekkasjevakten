import { useEffect, useState } from "react";
import { apiUrl } from "../../lib/api";
import ServiceCompletionWorkspace from "./ServiceCompletionWorkspace";
import type { WorkOverride } from "../AdminWorkOverride";

const reviewHeading = "OPPFØLGING AV ANBEFALINGER FRA RAPPORT 1";
const reviewStatuses = ["Ivaretatt","Delvis ivaretatt – tiltak gjenstår","Ikke bestilt – tiltak gjenstår","Bestilt, ikke utført","Ingen utbedring nødvendig","Ikke avklart"];
function readReview(text: string, recommendations: string[]): Record<number,{status:string;note:string}> {
  const out: Record<number,{status:string;note:string}> = {};
  for (const block of text.split(/\n(?=- )/)) {
    const match=block.match(/^- (.*?)\n  Vurdering: ([^\n]*)\n  Merknad: ([\s\S]*)$/);
    if (!match) continue;
    const index=recommendations.indexOf(match[1]);
    if(index>=0 && reviewStatuses.includes(match[2])) out[index]={status:match[2],note:match[3].trim()};
  }
  return out;
}
type OfferScope = { id: number; number: string; title: string; description: string; items: string[] };
function buildOfferScope(offer: any): OfferScope {
  const title = String(offer.title || "").trim();
  const description = String(offer.description || "").trim();
  // Extract known maintenance operations from the agreed text, not headings or prices.
  const agreedDescription = description.split(/(?:^|\n)\s*(?:\d+[.)]\s*)?(?:Forutsetninger og avgrensninger|Forbehold og avgrensninger|Pris og fremdrift)\b/i)[0];
  const lines = agreedDescription.split(/\r?\n/).map(line => line.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim()).filter(line => line.length > 3 && line.toLowerCase() !== title.toLowerCase() && !/^(prosjekt|omfang|adresse|kunde|arbeidsbeskrivelse|pris|sum|mva|vilkår|forbehold|antall|utførelse|arbeid|vedlikehold)\s*:/i.test(line));
  const rules: [RegExp,string][] = [
    [/mose|vegetasjon/i,"Fjerning av mose og vegetasjon"],
    [/papptekket\s+utkraging/i,"Rengjøring av papptekket utkraging"],
    [/nedsenkede\s+takrenner/i,"Rengjøring av nedsenkede takrenner"],
    [/taksluk/i,"Rengjøring av taksluk"],
    [/takrenner.{0,45}inngangspart/i,"Kontroll og rengjøring av takrenner ved inngangspartier"],
    [/nedløpsrør|nedløp/i,"Kontroll av nedløp"],
    [/tilstopping/i,"Rensing ved påvist tilstopping (angi i merknad hvis ikke nødvendig)"],
    [/vannavrenning/i,"Kontroll av fri vannavrenning"]
  ];
  const operativeLines = lines.filter(line => !/^(arbeidet omfatter|følgende arbeider inngår|det legges særlig vekt på|arbeidene utføres|arbeidet utføres|varige og teknisk forsvarlige|materialer tilpasset|reparasjon av undertak og takkonstruksjon|kvalitet og gjennomføring)/i.test(line));
  const items = Array.from(new Set(operativeLines.flatMap(line => {
    const matches = rules.filter(([pattern]) => pattern.test(line)).map(([,label])=>label);
    const temporary = line.match(/^(midlertidig tetting.*?rundt (?:en|én|1) pipe)\b/i);
    if (temporary) return [temporary[1]];
    return matches.length ? matches : [line.length > 250 ? line.slice(0,247)+"…" : line];
  })));
  if (!items.length && title) items.push(title);
  if (!items.length) throw new Error("Akseptert tilbud mangler arbeidsbeskrivelse.");
  return { id: Number(offer.id), number: String(offer.offer_number || "#"+offer.id), title, description, items };
}

type Props = { inquiryId: number; address: string; adminPreview: boolean; onBack: () => void; onFinished: () => void };
export default function HistoricalReport2Checklist({ inquiryId, address, adminPreview, onBack, onFinished }: Props) {
  const [work,setWork] = useState<WorkOverride|null>(null);
  const [reportText,setReportText] = useState("");
  const [offerScope,setOfferScope] = useState<OfferScope|null>(null);
  const [recommendations,setRecommendations] = useState<string[]>([]);
  const [assessments,setAssessments] = useState<Record<number,{status:string;note:string}>>({});
  const [ready,setReady] = useState(false);
  const [draft,setDraft] = useState("");
  const [sending,setSending] = useState(false);
  const [notice,setNotice] = useState("");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    setLoading(true); setError(""); setWork(null); setOfferScope(null); setRecommendations([]); setAssessments({}); setReady(false); setDraft("");
    void (async () => {
      try {
        const res = adminPreview
          ? await fetch(apiUrl("/admin_work_override.php?inquiry_id="+inquiryId),{credentials:"include",cache:"no-store",signal})
          : await fetch(apiUrl("/project_manager_work_override.php"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({inquiry_id:inquiryId,action:"status",session_token:window.localStorage.getItem("taklekkasjevakten_project_manager_session")||""}),signal});
        const data = await res.json();
        if (!res.ok || !data.success || !data.work) throw new Error(data.message || "Administrator må registrere faktiske arbeidsdatoer først.");
        const reportRes = await fetch(apiUrl("/reports.php?inquiry_id="+inquiryId),{credentials:"include",cache:"no-store",signal});
        const reportData = await reportRes.json();
        if (!reportRes.ok || !reportData.success) throw new Error(reportData.message || "Kunne ikke hente rapportgrunnlaget.");
        let sourceRecommendations: string[] = [];
        {
          const token = adminPreview ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session");
          const offerRes = await fetch(apiUrl("/offers.php?inquiry_id="+inquiryId+"&all=1"), { credentials:"include",cache:"no-store",signal,headers:token?{"X-TLV-PM-Session":token}:{} });
          const offerData = await offerRes.json();
          if (!offerRes.ok || !offerData.success) throw new Error(offerData.message || "Kunne ikke hente akseptert tilbud.");
          const offers = Array.isArray(offerData.offers) ? offerData.offers : offerData.offer ? [offerData.offer] : [];
          const accepted = offers.filter((o:any)=>o.status==="akseptert" && (reportData.report ? o.offer_context==="followup" && Number(o.source_report_id)===Number(reportData.report.id) : (o.offer_context || "initial")==="initial" && !o.source_report_id && String(o.service || "").toLowerCase()==="service"));
          if (accepted.length > 1 || (!reportData.report && accepted.length!==1)) throw new Error("Kontrollisten krever ett entydig akseptert arbeidstilbud.");
          if (!signal.aborted && accepted.length===1) setOfferScope(buildOfferScope(accepted[0]));
          if (!signal.aborted && reportData.report?.status==="publisert") {
            const published=String(reportData.report.admin_final||"");
            const section=published.match(/(?:^|\n)\s*(?:\d+[.)]\s*)?(?:ANBEFALTE TILTAK|ANBEFALINGER)\s*:?\s*\n([\s\S]*?)(?=\n\s*\d+[.)]\s*[A-ZÆØÅ]|$)/i)?.[1]||"";
            sourceRecommendations = section.split(/\n+/).map(line=>line.trim()).filter(Boolean);
            setRecommendations(sourceRecommendations);
          }
        }
        if (!signal.aborted) {
          setWork(data.work);
          setReportText(reportData.report?.admin_final || reportData.report?.ai_draft || "");
          const [completionRes,report2Res]=await Promise.all([
            fetch(apiUrl("/work_completion.php?inquiry_id="+inquiryId),{credentials:"include",cache:"no-store",signal}),
            fetch(apiUrl("/completion_reports.php?inquiry_id="+inquiryId),{credentials:"include",cache:"no-store",signal})
          ]);
          const completion=await completionRes.json();
          const report2=await report2Res.json();
          if (!completionRes.ok || !completion.success || !report2Res.ok || !report2.success) throw new Error("Kunne ikke hente kontroll- og rapportstatus.");
          if (!signal.aborted) {
            // An earlier finished completion does not attest this task. Require a fresh successful save/finalization in this session.
            setReady(false);
            setDraft(String(report2.report?.ai_draft || "").split(/\n\n(?:SAMMENLIGNING MED RAPPORT 1|OPPFØLGING AV ANBEFALINGER FRA RAPPORT 1)\n/)[0]);
            setAssessments(readReview(String(completion.controls?.further_action_details || ""),sourceRecommendations));
          }
        }
      } catch(e) { if (!signal.aborted) setError(e instanceof Error ? e.message : "Kunne ikke hente kontrollisten."); }
      finally { if (!signal.aborted) setLoading(false); }
    })();
    return () => controller.abort();
  },[inquiryId,adminPreview]);
  const recommendationsReady = recommendations.every((_,i)=>!assessments[i]?.status || Boolean(assessments[i]?.note.trim()));
  const recommendationReview = recommendations.some((_,i)=>Boolean(assessments[i]?.status || assessments[i]?.note)) ? {
    text: recommendations.flatMap((item,i)=>assessments[i]?.status ? ["- "+item+"\n  Vurdering: "+(assessments[i]?.status||"Ikke vurdert")+"\n  Merknad: "+(assessments[i]?.note||"")] : []).join("\n"),
    hasRemaining: recommendations.some((_,i)=>Boolean(assessments[i]?.status) && !["Ivaretatt","Ingen utbedring nødvendig"].includes(assessments[i]?.status||"")),
    complete: recommendationsReady
  } : undefined;
  const submit = async () => {
    if (adminPreview || sending || !ready || !draft.trim() || !recommendationsReady) return;
    setSending(true); setNotice(""); setError("");
    try {
      const recommendationText = recommendationReview ? "\n\n"+reviewHeading+"\n\n"+recommendationReview.text : "";
      const res=await fetch(apiUrl("/project_manager_work_override.php"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({inquiry_id:inquiryId,action:"submit_report2",draft:draft.trim()+recommendationText,session_token:window.localStorage.getItem("taklekkasjevakten_project_manager_session")||""})});
      const data=await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Kunne ikke sende Rapport 2.");
      setNotice("Rapport 2 er sendt til administrator.");
      onFinished();
    } catch(e) {setNotice(e instanceof Error ? e.message : "Innsending feilet.");}
    finally {setSending(false);}
  };
  return <main className="min-h-screen bg-[#211612] p-4 text-white sm:p-6">
    <div className="mx-auto max-w-5xl space-y-4">
      <button type="button" onClick={onBack} className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-bold">Tilbake til oppdrag</button>
      <h1 className="text-lg font-black">Kontrolliste for Rapport 2 · Sak #{inquiryId}</h1>
      <p className="text-sm text-slate-300">{address}</p>
      {work && <p className="text-sm text-emerald-300">Utført arbeid: {work.work_type} · {work.started_on} – {work.completed_on}</p>}
      {loading && <p role="status">Henter kontrollgrunnlaget …</p>}
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {work && !loading && !error && <ServiceCompletionWorkspace inquiryId={inquiryId} reportText={reportText} historicalWork={work} offerScope={offerScope} recommendationReview={recommendationReview} readOnly={adminPreview} onChanged={adminPreview ? undefined : () => setReady(false)} onFinished={adminPreview ? undefined : () => setReady(true)}/>}
      {work && !loading && !error && recommendations.length>0 && <details className="rounded-xl border border-slate-700 bg-[#0b0f17] p-4">
        <summary className="cursor-pointer text-sm font-bold">Gjenværende anbefalte tiltak (valgfritt)</summary>
        <div className="mt-3 space-y-3">
          {recommendations.map((item,i)=><div key={i} className="space-y-2 border-t border-slate-700 pt-3">
            <p className="text-xs text-slate-300">{item}</p>
            <select aria-label="Videre oppfølging" disabled={adminPreview} value={assessments[i]?.status||""} onChange={e=>{setReady(false);setAssessments(prev=>({...prev,[i]:{status:e.target.value,note:prev[i]?.note||""}}));}} className="w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm"><option value="">Ikke vurdert</option>{reviewStatuses.map(status=><option key={status}>{status}</option>)}</select>
            {assessments[i]?.status && <textarea aria-label="Merknad" disabled={adminPreview} value={assessments[i]?.note||""} onChange={e=>{setReady(false);setAssessments(prev=>({...prev,[i]:{status:prev[i]?.status||"",note:e.target.value}}));}} placeholder="Kort merknad om resultat eller videre tiltak" className="w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm" rows={2}/>}
          </div>)}
        </div>
      </details>}
      {!adminPreview && !ready && !loading && !error && work && <p className="rounded-xl border border-amber-500/30 p-3 text-xs text-amber-200">Kontroller tiltak og bilder, og ferdigstill kontrollisten før rapporten sendes. Tidligere ferdigmelding er ikke tilstrekkelig.</p>}
      {!adminPreview && ready && !loading && !error && <section className="space-y-3 rounded-xl border border-emerald-500/30 p-4">
        <h2 className="font-bold">Rapport 2 – utførelsesrapport</h2>
        <p className="text-xs text-slate-300">Kontrollisten er ferdigstilt. Beskriv kun dokumentert arbeid og eventuelle begrensninger. Eksisterende rapportutkast beholdes.</p>
        {!recommendationsReady && <p className="text-xs text-amber-300">Legg inn merknad for anbefalinger du har valgt å vurdere.</p>}
        <textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={12} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm" placeholder="Rapporttekst"/>
        <button type="button" disabled={sending || !draft.trim() || !recommendationsReady} onClick={()=>void submit()} className="rounded-lg bg-emerald-400 p-3 text-xs font-bold text-slate-950 disabled:opacity-40">Send Rapport 2 til administrator</button>
        {notice && <p role="status">{notice}</p>}
      </section>}
    </div>
  </main>;
}
