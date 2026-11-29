import { useEffect, useState } from "react";
import { FileText, ArrowRight } from "lucide-react";
import { apiUrl } from "../lib/api";

type Agreement = { id: number; agreement_number: string | null; status: string };
type Props = { inquiryId: number; sessionToken: string; previewMode: boolean; refreshKey: number; onOpenAgreement: () => void };
const labels: Record<string, string> = {
  ready_for_signature: "Klar for signering",
  sent_for_signature: "Sendt til signering",
  partially_signed: "Avventer resterende signaturer",
};

export default function CustomerPendingAgreements({ inquiryId, sessionToken, previewMode, refreshKey, onOpenAgreement }: Props) {
  const [rows, setRows] = useState<Agreement[]>([]);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const refresh = () => setReload(n => n + 1);
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  useEffect(() => {
    setRows([]);
    setError(false);
    if (!inquiryId || (!previewMode && !sessionToken)) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(apiUrl("/customer_agreements_overview.php"), {
          method: "POST",
          credentials: previewMode ? "include" : "omit",
          cache: "no-store",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(previewMode ? { inquiry_id: inquiryId, admin_preview: true } : { inquiry_id: inquiryId, session_token: sessionToken }),
        });
        const data = await response.json();
        if (!response.ok || data.success !== true) throw new Error("Avtalestatus");
        const agreements: Agreement[] = Array.isArray(data.agreements) ? data.agreements : [];
        if (!controller.signal.aborted) setRows(Array.from(new Map(agreements.filter(a => Object.prototype.hasOwnProperty.call(labels, a.status)).map(a => [Number(a.id), a])).values()));
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [inquiryId, sessionToken, previewMode, refreshKey, reload]);
  if (error) return <div className="rounded-xl border border-slate-700 p-3 text-xs text-slate-400">Avtalestatus kunne ikke kontrolleres. <button type="button" onClick={() => setReload(n => n + 1)} className="text-amber-300 underline">Prøv igjen</button></div>;
  if (!rows.length) return null;
  return (
    <section aria-label="Arbeidsavtaler til signering" className="rounded-2xl border border-amber-500/35 bg-amber-500/[0.05] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <FileText className="h-6 w-6 shrink-0 text-amber-300" />
          <div>
            <h3 className="text-base font-black text-white">Arbeidsavtale til signering</h3>
            {rows.map(a => <p key={a.id} className="mt-2 text-xs font-semibold text-amber-200">{a.agreement_number || `Avtale #${a.id}`} · {labels[a.status]}</p>)}
          </div>
        </div>
        <button type="button" onClick={onOpenAgreement} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs font-black text-slate-950 hover:bg-amber-300">Åpne arbeidsavtale <ArrowRight className="h-4 w-4" /></button>
      </div>
    </section>
  );
}
