import Report2Editor from "./Report2Editor";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, FileText, Loader2, RotateCcw, X, ShieldCheck, AlertTriangle } from "lucide-react";
import { apiUrl, apiAssetUrl } from "../lib/api";

type WorkflowState = "editing" | "awaiting_pm" | "awaiting_admin" | "returned" | "approved" | "published" | string;
type WorkflowResponse = {
  success: boolean;
  state?: WorkflowState;
  report_id?: number;
  pdf_url?: string | null;
  message?: string;
  content_unchanged?: boolean;
  review_opened?: boolean;
  review_confirmed?: boolean;
  workflow?: { return_comment?: string; fingerprint?: string };
};

const SESSION_KEY = "taklekkasjevakten_project_manager_session";

/**
 * Faglig gjennomgang av Rapport 1.
 * Admin-forhåndsvisning er skrivebeskyttet; PHP verifiserer alle handlinger.
 * Merk: Bekreftelse er en sporbar erklæring, ikke teknisk bevis for at PDF er lest.
 */
function LegacyProjectManagerReportApproval({
  inquiryId,
  onUpdated,
  previewMode = false,
  reportType = "rapport1",
}: {
  inquiryId: number;
  onUpdated?: () => void;
  previewMode?: boolean;
  reportType?: "rapport1" | "rapport2";
}) {
  const [report, setReport] = useState<WorkflowResponse | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [readerOpen, setReaderOpen] = useState(false);
  const [previewOpened, setPreviewOpened] = useState(false);
  const [confirmedCheck, setConfirmedCheck] = useState(false);
  const [comment, setComment] = useState("");
  const [proposalText, setProposalText] = useState("");
  const [proposalMode, setProposalMode] = useState(false);
  const [originalText, setOriginalText] = useState("");
  const [reviewPhotos, setReviewPhotos] = useState<{id:number; photo_url:string; caption_text?:string; work_completion_item_id?:number}[]>([]);
  const [excludedPhotos, setExcludedPhotos] = useState<number[]>([]);
  const [proposalFiles, setProposalFiles] = useState<File[]>([]);
  const [proposalUrls, setProposalUrls] = useState<string[]>([]);
  const [evidenceError, setEvidenceError] = useState("");
  const [evidenceReady, setEvidenceReady] = useState(false);
  useEffect(()=>{const urls=proposalFiles.map(f=>URL.createObjectURL(f));setProposalUrls(urls);return ()=>urls.forEach(u=>URL.revokeObjectURL(u));},[proposalFiles]);
  const [refresh, setRefresh] = useState(0);
  const session = typeof window !== "undefined" ? window.localStorage.getItem(SESSION_KEY) : null;
  const canAct = !previewMode && Boolean(session);

  const callWorkflow = useCallback(async (action: string, extra: Record<string, unknown> = {}): Promise<WorkflowResponse> => {
    const response = await fetch(apiUrl(reportType === "rapport2" ? "/tlv_report2_approval_workflow.php" : "/tlv_report_approval_workflow.php"), {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiry_id: inquiryId,
        action,
        ...(canAct ? { session_token: session } : {}),
        ...extra,
      }),
    });
    const result: WorkflowResponse = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Kunne ikkebehandle rapporten.");
    return result;
  }, [inquiryId, canAct, session, reportType]);

  useEffect(() => {
    let mounted = true;
    setError("");
    setLoading(true);
    if (inquiryId <= 0 || (!previewMode && !session)) {
      setLoading(false);
      return;
    }
    callWorkflow(canAct ? "pm_status" : "status")
      .then((data) => { if (mounted) setReport(data); })
      .catch((err) => { if (mounted) setError(err instanceof Error ? err.message : "Kunne ikke hente status."); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [inquiryId, previewMode, session, canAct, callWorkflow, refresh]);

  useEffect(() => { setReaderOpen(false); setPreviewOpened(false); setConfirmedCheck(false); setComment(""); setMessage(""); }, [inquiryId, reportType]);

  useEffect(()=>{
    if(reportType!=="rapport2" || !report?.report_id) return;
    const controller=new AbortController();
    setEvidenceReady(false);setEvidenceError("");
    void fetch(apiUrl("/project_manager_report2_proposals.php"),{method:"POST",credentials:"include",cache:"no-store",signal:controller.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"status",inquiry_id:inquiryId,report_id:report.report_id,session_token:canAct?session:undefined})})
      .then(async res=>{const data=await res.json();if(!res.ok||!data.success)throw Error(data.message||"Kunne ikke hente rapportgrunnlaget.");if(!controller.signal.aborted){setOriginalText(data.report_text||"");setProposalText(data.report_text||"");setReviewPhotos(data.photos||[]);setEvidenceReady(true);}})
      .catch(e=>{if(!controller.signal.aborted)setEvidenceError(e instanceof Error?e.message:"Kunne ikke hente rapportgrunnlaget.");});
    return ()=>controller.abort();
  },[inquiryId,reportType,report?.report_id,canAct,session]);
  const refreshStatus = () => setRefresh((value) => value + 1);
  const contentValid = report?.content_unchanged !== false;
  const awaiting = report?.state === "awaiting_pm";
  const pdfUrl = report?.pdf_url ? apiAssetUrl(report.pdf_url) : null;

  const openReader = async () => {
    if (!pdfUrl) return;
    setError("");
    setReaderOpen(true);
    if (previewMode) setPreviewOpened(true);
    if (canAct && awaiting && contentValid) {
      setBusy(true);
      try {
        await callWorkflow("pm_review_open");
        refreshStatus();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Kunne ikke registrere åpning avrapporten.");
      } finally {
        setBusy(false);
      }
    }
  };

  const confirmReview = async () => {
    if (!canAct || !confirmedCheck || !report?.review_opened || busy) return;
    setBusy(true);
    setError("");
    try {
      await callWorkflow("pm_review_confirm", { confirmed: true });
      setMessage("Gjennomgangen er bekreftet for denne rapportversjonen.");
      refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke bekrefte gjennomgangen.");
    } finally {
      setBusy(false);
    }
  };

  const decide = async (action: "pm_approve" | "pm_return") => {
    if (!canAct || busy || !report?.review_confirmed || !contentValid) return;
    if (action === "pm_return" && !comment.trim()) {
      setError("Skriv en kommentar med hva administrator må korrigere.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await callWorkflow(action, { comment: comment.trim() });
      setComment("");
      setMessage(action === "pm_approve"
        ? "Rapporten er faglig godkjent og sendt til administrator for sluttgodkjenning."
        : "Rapporten er returnert til administrator med kommentaren din.");
      refreshStatus();
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Handlingen feilet.");
    } finally {
      setBusy(false);
    }
  };

  const sendProposal = async () => {
    if(!canAct || busy || !report?.review_confirmed || !contentValid || !evidenceReady || !report.report_id) return;
    if(!comment.trim() && proposalText===originalText && !excludedPhotos.length && !proposalFiles.length){setError("Skriv eller velg minst én endring.");return;}
    setBusy(true);setError("");setMessage("");
    try{
      const body=new FormData();body.append("action","submit");body.append("session_token",session||"");body.append("inquiry_id",String(inquiryId));body.append("report_id",String(report.report_id));body.append("proposed_text",proposalText);body.append("fingerprint",report.workflow?.fingerprint||"");body.append("comment",comment);body.append("excluded_photo_ids",JSON.stringify(excludedPhotos));
      proposalFiles.forEach(f=>body.append("photos[]",f));
      const res=await fetch(apiUrl("/project_manager_report2_proposals.php"),{method:"POST",body,credentials:"include"});
      const data=await res.json();if(!res.ok||!data.success)throw Error(data.message||"Kunne ikke lagre endringsforslaget.");
      if(data.state!=="returned") throw Error("Serveren bekreftet ikke retur til administrator.");
      setProposalFiles([]);setProposalMode(false);setMessage("Endringsforslaget er sendt til administrator.");refreshStatus();onUpdated?.();
    }catch(e){setError(e instanceof Error?e.message:"Innsending feilet.");}finally{setBusy(false);}
  };
  if (!previewMode && !session) return null;
  if (loading) return <div className="flex items-center gap-2 rounded-2xl border border-orange-500/25 bg-[#281a13] p-5 text-sm text-slate-200"><Loader2 className="h-4 w-4 animate-spin" /> Henter faglig godkjenning …</div>;
  if (!report && error) return <div role="alert" className="rounded-2xl border border-red-500/35 bg-red-500/10 p-5 text-sm text-red-200">{error}<button type="button" onClick={refreshStatus} className="ml-3 underline">Prøv igjen</button></div>;
  if (!report) return null;

  return (
    <section className="space-y-5 rounded-3xl border border-orange-500/35 bg-gradient-to-br from-[#302016] via-[#251914] to-[#1b1513] p-5 text-slate-100 shadow-[0_12px_35px_rgba(0,0,0,0.15)] sm:p-6" aria-label={`Faglig godkjenning ${reportType === "rapport2" ? "Rapport 2" : "Rapport 1"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-orange-300">{reportType === "rapport2" ? "Rapport 2" : "Rapport 1"} · faglig kontroll</p>
          <h3 className="mt-1 text-lg font-black text-white">{awaiting ? "Rapporten venter på faglig gjennomgang" : "Godkjenningsstatus"}</h3>
          <p className="mt-1 text-sm text-slate-300">{previewMode ? "Forhåndsvisning –bare prosjektansvarlig kan godkjenne." : "Åpne rapporten, kontroller innholdet og bekreft gjennomgang før du beslutter."}</p>
        </div>
        <span className="rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1.5 text-xs font-extrabold text-orange-200">
          {awaiting ? "Venter på prosjektansvarlig" : report.state === "awaiting_admin" ? "Faglig godkjent" : report.state === "returned" ? "Returnert til admin" : report.state === "approved" ? "Sluttgodkjent" : report.state === "published" ? "Publisert" : "Under behandling"}
        </span>
      </div>
      {!contentValid && <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"><AlertTriangle className="h-4 w-4" /> Rapportinnholdet er endret. Administrator må sende inn en ny gjennomgang.</p>}
      <div className="flex flex-col gap-3 rounded-xl border border-orange-500/20 bg-[#201510] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2"><FileText className="h-5 w-5 text-orange-300" /><span className="text-sm font-bold">Rapport #{report.report_id ?? "–"} · låst PDF</span></div>
        <button type="button" onClick={() => void openReader()} disabled={!pdfUrl || busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-orange-400 disabled:opacity-40"><Eye className="h-4 w-4" /> Les rapporten</button>
      </div>
      {reportType==="rapport2" && <>
        {evidenceError && <p role="alert" className="text-sm text-red-200">{evidenceError}</p>}
        {evidenceReady && <div className="grid gap-4 lg:grid-cols-2">
          <section className="space-y-3 rounded-xl border border-orange-500/20 p-4"><h3 className="font-bold">Rapporttekst</h3>
            <textarea rows={16} value={proposalMode?proposalText:originalText} readOnly={!proposalMode||!awaiting||busy} onChange={e=>setProposalText(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#160f0d] p-3 text-sm"/>
            {awaiting && <button type="button" disabled={busy} onClick={()=>setProposalMode(true)} className="rounded-lg border border-orange-400/40 px-4 py-2 text-sm">Foreslå endringer</button>}
          </section>
          <section className="space-y-3 rounded-xl border border-orange-500/20 p-4"><h3 className="font-bold">Gjeldende PDF</h3>{pdfUrl && <iframe title="Rapport 2" src={pdfUrl} className="h-[480px] w-full rounded-lg bg-white"/>}</section>
        </div>}
        {evidenceReady && <details className="rounded-xl border border-orange-500/20 p-4"><summary className="cursor-pointer font-bold">Bildedokumentasjon · {reviewPhotos.length} bilder</summary>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">{reviewPhotos.map(p=><div key={p.id} className="rounded-lg border border-slate-700 p-2"><a href={apiAssetUrl(p.photo_url)} target="_blank" rel="noreferrer"><img src={apiAssetUrl(p.photo_url)} className="h-28 w-full object-contain" alt={p.caption_text||"Bilde "+p.id}/></a><p className="text-xs">Bilde #{p.id}</p>{awaiting&&<label className="mt-2 flex gap-2 text-xs"><input type="checkbox" disabled={busy} checked={excludedPhotos.includes(p.id)} onChange={e=>{setProposalMode(true);setExcludedPhotos(old=>e.target.checked?[...old,p.id]:old.filter(id=>id!==p.id));}}/>Foreslå utelatt</label>}</div>)}</div>
          {awaiting && <><label className="mt-4 inline-block cursor-pointer rounded-lg border border-orange-400/40 p-3 text-sm">Legg til bilder<input type="file" accept="image/*" multiple disabled={busy} className="hidden" onChange={e=>{setProposalMode(true);setProposalFiles(old=>[...old,...Array.from(e.target.files||[])]);e.target.value="";}}/></label>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">{proposalFiles.map((f,i)=><div key={i}><img src={proposalUrls[i]} alt={f.name} className="h-24 w-full object-contain"/><p className="break-all text-xs">{f.name}</p><button type="button" disabled={busy} onClick={()=>setProposalFiles(old=>old.filter((_,n)=>n!==i))} className="text-xs text-red-300">Fjern</button></div>)}</div></>}
        </details>}
      </>}
      {awaiting && canAct && contentValid && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-200"><ShieldCheck className="h-4 w-4 text-emerald-300" /> {report.review_confirmed ? "Gjennomgang bekreftet" : report.review_opened ? "Rapport åpnet – bekreft gjennomgangen" : "Trinn 1: Åpne rapporten"}</div>
          {!report.review_confirmed && (
            <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-100">
                <input type="checkbox" checked={confirmedCheck} disabled={!report.review_opened || busy} onChange={(event) => setConfirmedCheck(event.target.checked)} className="mt-1 h-4 w-4 accent-orange-500" />
                Jeg bekrefter at jeg har gjennomgått rapporten, vurderingene og konklusjonen for denne versjonen.
              </label>
              <button type="button" disabled={!report.review_opened || !confirmedCheck|| busy} onClick={() => void confirmReview()} className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-bold text-emerald-200 disabled:opacity-40">Bekreft gjennomgang</button>
            </div>
          )}
          <div className="space-y-3 border-t border-orange-900/45 pt-4">
            <textarea rows={3} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Kommentar om hva som må korrigeres (påkrevd ved retur)" className="w-full resize-y rounded-xl border border-orange-900/50 bg-[#160f0d] p-3 text-sm text-white placeholder:text-slate-400" />
            {reportType==="rapport2" && proposalMode && <button type="button" disabled={busy} onClick={()=>{setProposalMode(false);setProposalText(originalText);setExcludedPhotos([]);setProposalFiles([]);}} className="text-xs underline">Forkast endringsforslag</button>}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={busy || !report.review_confirmed || (reportType==="rapport2" && (proposalMode || !evidenceReady))} onClick={() => void decide("pm_approve")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-black text-white disabled:opacity-40"><CheckCircle2 className="h-4 w-4" /> Godkjenn faglig</button>
              <button type="button" disabled={busy || !report.review_confirmed || (reportType==="rapport2" ? !evidenceReady || (!comment.trim() && proposalText===originalText && !excludedPhotos.length && !proposalFiles.length) : !comment.trim())} onClick={() => void (reportType==="rapport2"?sendProposal():decide("pm_return"))} className="inline-flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm font-black text-red-200 disabled:opacity-40"><RotateCcw className="h-4 w-4" /> {reportType==="rapport2"?"Send endringsforslag":"Returner med kommentar"}</button>
            </div>
          </div>
        </div>
      )}
      {awaiting && previewMode && (
        <div className="space-y-4 rounded-xl border border-amber-500/20 bg-[#1d1613] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-extrabold text-white">Slik fungerer faglig beslutning</h4>
              <p className="mt-1 text-xs leading-5 text-slate-300">Test av grensesnittet. Dine valg her blir ikke lagret og endrer ikke rapportstatus.</p>
            </div>
            <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-200">Forhåndsvisning</span>
          </div>
          <label className="flex items-start gap-3 rounded-xl border border-slate-700/50 bg-[#281d19] p-3 text-sm leading-6 text-slate-100">
            <input type="checkbox" checked={confirmedCheck} disabled={!previewOpened} onChange={(event) => { setConfirmedCheck(event.target.checked); setMessage(""); }} className="mt-1 h-4 w-4 accent-orange-500" />
            <span>Jeg bekrefter at jeg har gjennomgått {reportType === "rapport2" ? "Rapport 2" : "Rapport 1"}.
              {!previewOpened && <span className="block text-xs text-amber-200">Åpne rapporten først for å aktivere avkrysningen.</span>}
            </span>
          </label>
          <div>
            <label htmlFor={`pm-preview-comment-${inquiryId}`} className="mb-2 block text-xs font-bold text-slate-200">Kommentar ved retur</label>
            <textarea id={`pm-preview-comment-${inquiryId}`} rows={3} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Beskriv hva administrator bør korrigere …" className="w-full resize-y rounded-xl border border-slate-700 bg-[#130f10] p-3 text-sm text-white placeholder:text-slate-500" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={!confirmedCheck} onClick={() => setMessage("Testmodus: Rapporten ville blitt sendt til administrator for sluttgodkjenning. Ingen data ble endret.")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"><CheckCircle2 className="h-4 w-4" /> Godkjenn faglig (test)</button>
            <button type="button" disabled={!confirmedCheck || !comment.trim()} onClick={() => setMessage("Testmodus: Rapporten ville blitt returnert til administrator med kommentaren. Ingen data ble endret.")} className="inline-flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-200 disabled:cursor-not-allowed disabled:opacity-40"><RotateCcw className="h-4 w-4" /> Returner med kommentar (test)</button>
          </div>
        </div>
      )}
      {busy && <p className="flex items-center gap-2 text-sm text-orange-200"><Loader2 className="h-4 w-4 animate-spin" /> Behandler …</p>}
      {message && <p role="status" className="text-sm text-emerald-200">{message}</p>}
      {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
      {readerOpen && pdfUrl && (
        <div className="fixed inset-0 z-[150] flex flex-col bg-black/90 p-3 md:p-6" role="dialog" aria-modal="true" aria-label={`Les ${reportType === "rapport2" ? "Rapport 2" : "Rapport 1"}`}>
          <div className="mb-3 flex items-center justify-between gap-3 text-white">
            <div><h4 className="text-base font-black">{reportType === "rapport2" ? "Rapport 2" : "Rapport 1"} – gjennomgang</h4><p className="text-xs text-slate-300">Bla gjennom PDF-en. Lukk når du er ferdig.</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#ff951a] px-4 py-2 text-sm font-black text-slate-950 hover:bg-orange-400">
                <FileText className="h-4 w-4" /> Åpne hele PDF-en i ny fane
              </a>
              <button type="button" onClick={() => setReaderOpen(false)} className="flex items-center gap-2 rounded-xl border border-slate-600 px-4 py-2 text-sm font-bold"><X className="h-4 w-4" /> Lukk PDF</button>
            </div>
          </div>
          <iframe src={pdfUrl} title={`${reportType === "rapport2" ? "Rapport 2" : "Rapport 1"} – oppdrag ${inquiryId}`} className="min-h-0 w-full flex-1 rounded-lg bg-white" />
          <p className="mt-2 text-xs text-slate-300">Vises bare første side her? Trykk «Åpne hele PDF-en i ny fane». Bekreft gjennomgangen først etter at du har gjennomgått rapporten.</p>
        </div>
      )}
    </section>
  );
}

export default function ProjectManagerReportApproval(props: {inquiryId:number;onUpdated?:()=>void;previewMode?:boolean;reportType?:"rapport1"|"rapport2"}) {
  return props.reportType==="rapport2" ? <Report2Editor key={props.inquiryId} {...props}/> : <LegacyProjectManagerReportApproval {...props}/>;
}
