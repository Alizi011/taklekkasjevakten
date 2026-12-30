import PerunAdminLink from '../PerunAdminLink'
import PortalSwitch from '../PortalSwitch'
import CustomerCasePhotoGallery from "../components/CustomerCasePhotoGallery";
import CustomerMyCases from "../components/CustomerMyCases";
import { messageFetch } from "../lib/messageApi";
import CustomerAgreementSchedule from "@/components/CustomerAgreementSchedule";
import CustomerFollowupTimeline from "@/components/CustomerFollowupTimeline";
import CustomerAgreementSignerCard from "../components/CustomerAgreementSignerCard";
import CustomerAgreementPdfViewer from "../components/CustomerAgreementPdfViewer";
import { UsersRound } from "lucide-react";
import CustomerMemberActivation from "../components/CustomerMemberActivation";
import CustomerBoardAccess from "../components/CustomerBoardAccess";
import CustomerAccountSwitcher from "@/components/CustomerAccountSwitcher";
import { useEffect, useState } from "react";
import LiveInspectionRoom from "../components/LiveInspectionRoom";
import CustomerInquiryMessages from "../components/CustomerInquiryMessages";
import { API_BASE, apiAssetUrl, apiUrl } from "../lib/api";
// API-konfigurasjonen er sentralisert i src/lib/api.ts.
// API_BASE brukes for eksisterende VPS-kall.
//
// apiUrl(...) brukes for alle tidligere relative /api-kall.
// apiAssetUrl(...) brukes for rapporter, vedlegg og andre filer.
// Kundeportalen bruker dermed samme VPS-backend som resten av løsningen.
// Ingen lokal API-konfigurasjon skal ligge i denne filen.
//

import {
  Download,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Clock3,
  ShieldCheck,
  Upload,
  Save,
  ClipboardList,
  Paperclip,
  Building2,
  Hammer,
  FileCheck2,
  ImagePlus,
  PhoneCall,
  Mail,
  Info,
  ChevronLeft,
  ChevronRight,
  Video,
  Home,
  X,
  Send,
  MessageSquare,
  Trash2,
} from "lucide-react";


interface CustomerDashboardProps {
  onBackToMain?: () => void;
  previewInquiryId?: number;
  previewMode?: boolean;
  onOpenBusinessPreview?: (customerId: number) => void;
  onPreviewCase?: (inquiryId: number) => void;
}

type ReportStatus =
  | "utkast"
  | "sendt_til_admin"
  | "under_gjennomgang"
  | "godkjent"
  | "publisert";

interface PublishedReport {
  id?: number;
  inquiry_id?: number;
  admin_final?: string | null;
  pdf_url?: string | null;
  status?: ReportStatus | string;
  published_at?: string | null;
  updated_at?: string | null;
}

interface PublishedCompletionReport extends PublishedReport {
  source_report_id?: number | null;
  work_completion_id?: number | null;
  revision_no?: number | null;
}

interface PropertyImageData {
  image_url: string;
  source: "streetview" | "satellite";
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

interface PreinspectionData {
  id?: number;
  inquiry_id?: number;
  problem_description?: string | null;
  problem_started_date?: string | null;
  problem_discovered_date?: string | null;

  insurance_case?: number | boolean | null;
  insurance_details?: string | null;

  other_companies_involved?: number | boolean | null;
  other_companies_details?: string | null;

  work_since_takeover?: number | boolean | null;
  work_description?: string | null;
  work_performed_by_professionals?: number | boolean | null;
  self_performed_work?: number | boolean | null;

  building_application?: number | boolean | null;
  building_application_details?: string | null;

  last_maintenance_date?: string | null;
  last_maintenance_details?: string | null;

  additional_information?: string | null;
  submitted_at?: string | null;
}

interface PreinspectionFile {
  id: number;
  inquiry_id: number;
  preinspection_id: number;
  category: string;
  file_url: string;
  original_name?: string | null;
  file_size_bytes?: number | null;
  created_at?: string | null;
}


interface DigitalInspectionSlot {
  id: number;
  inquiry_id: number;
  slot_date: string;
  start_time: string;
  end_time?: string | null;
  note?: string | null;
  status: string;
  selected_at?: string | null;
}

interface FollowupSchedule {
  id: number;
  inquiry_id: number;
  service: string;
  schedule_date: string;
  start_time: string;
  end_time?: string | null;
  comment?: string | null;
  proposed_by_name?: string | null;
  status:
    | "foreslatt"
    | "foreslatt_av_prosjektleder"
    | "foreslatt_av_kunde"
    | "bekreftet"
    | "utsatt"
    | "utlopt"
    | "avvist"
    | "avlyst"
    | string;
  locked?: boolean | number;
  locked_at?: string | null;
  locked_by_employee_id?: number | null;
  confirmation_source?: string | null;
  confirmed_by_employee_id?: number | null;
  confirmed_by_name?: string | null;
  confirmed_at?: string | null;
  confirmation_note?: string | null;
  customer_proposed_date?: string | null;
  customer_proposed_time?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  expires_at?: string | null;
  is_expired?: boolean;
  cancellation_deadline?: string | null;
  cancellation_allowed?: boolean;
  cancellation_notice?: string | null;
}

interface CustomerOffer {
  id: number;
  inquiry_id: number;
  service: string;
  title: string;
  offer_number?: string | null;
  pdf_url?: string | null;
  calculated_ex_vat?: number | string | null;
  calculated_inc_vat?: number | string | null;
  price_breakdown?: Array<{ category: string; label: string; amount_ex_vat: number }>;
  description?: string | null;
  pricing_mode?: "hourly" | "fixed" | string | null;
  fixed_price?: number | string | null;
  hourly_rate?: number | string | null;
  team_rate?: number | string | null;
  vehicle_rate?: number | string | null;
  offer_context?: string | null;
  material_note?: string | null;
  terms?: string | null;
  status: "utkast" | "publisert" | "akseptert" | "avvist" | string;
  published_at?: string | null;
  accepted_at?: string | null;
  rejected_at?: string | null;
  revision_parent_offer_id?: number | null;
  revision_resolution?: string | null;
  expires_at?: string | null;
  is_expired?: boolean;
}

interface CustomerNextStep {
  title: string;
  status: "registered" | "offer_in_progress" | "offer_ready" | "offer_accepted" | string;
  message: string;
  annual_roof_inspection_recommended: boolean;
}

type YesNoValue = "" | "yes" | "no";


function InlineYesNo({
  label,
  value,
  onChange,
}: {
  label: string;
  value: YesNoValue;
  onChange: (value: YesNoValue) => void;
}) {
  return (
    <div>
      {label && (
        <p className="text-xs font-bold text-slate-300 mb-2">{label}</p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange("yes")}
          className={`px-4 py-2 rounded-xl border text-xs font-extrabold ${
            value === "yes"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              : "bg-slate-950 border-slate-800 text-slate-400"
          }`}
        >
          Ja
        </button>
        <button
          type="button"
          onClick={() => onChange("no")}
          className={`px-4 py-2 rounded-xl border text-xs font-extrabold ${
            value === "no"
              ? "bg-red-500/10 border-red-500/30 text-red-300"
              : "bg-slate-950 border-slate-800 text-slate-400"
          }`}
        >
          Nei
        </button>
      </div>
    </div>
  );
}

function QuestionSection({
  title,
  icon,
  question,
  value,
  onChange,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  question: string;
  value: YesNoValue;
  onChange: (value: YesNoValue) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h4 className="text-sm font-extrabold text-white">{title}</h4>
      </div>
      <p className="text-xs text-slate-300 mb-3">{question}</p>
      <InlineYesNo
        label=""
        value={value}
        onChange={onChange}
      />
      {children}
    </div>
  );
}

function FileUploadBox({
  title,
  description,
  files,
  uploading,
  feedback,
  deletingFileId,
  canDelete = true,
  onFiles,
  onDelete,
  icon,
}: {
  title: string;
  description: string;
  category: string;
  files: PreinspectionFile[];
  uploading: boolean;
  feedback?: { type: "success" | "error"; message: string };
  deletingFileId?: number | null;
  canDelete?: boolean;
  onFiles: (files: FileList | File[] | null) => void;
  onDelete: (file: PreinspectionFile) => void;
  icon: React.ReactNode;
}) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    if (uploading) return;

    const droppedFiles = Array.from(event.dataTransfer.files || []);
    if (droppedFiles.length > 0) {
      onFiles(droppedFiles);
    }
  };

  const fileExtension = (file: PreinspectionFile) => {
    const source = String(file.original_name || file.file_url || "");
    const match = source.toLowerCase().match(/\.([a-z0-9]+)(?:$|\?)/);
    return match?.[1] || "";
  };

  const isPreviewableImage = (file: PreinspectionFile) =>
    ["jpg", "jpeg", "png", "webp"].includes(fileExtension(file));

  const formatFileSize = (bytes?: number | null) => {
    const value = Number(bytes || 0);
    if (!value) return "";

    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;

    return `${(value / 1024 / 1024).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
  };

  return (
    <div className="space-y-3">
      <label
        onDragEnter={(event) => {
          event.preventDefault();
          if (!uploading) setDragActive(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setDragActive(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (
            event.currentTarget === event.target ||
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setDragActive(false);
          }
        }}
        onDrop={handleDrop}
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-5 transition-all ${
          dragActive
            ? "border-amber-400 bg-amber-500/[0.08] shadow-[0_0_24px_rgba(245,184,0,0.12)]"
            : "border-slate-700 bg-slate-950/35 hover:border-slate-600 hover:bg-slate-950/55"
        } ${uploading ? "cursor-wait opacity-75" : ""}`}
      >
        <div className="flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-start gap-3">
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                dragActive
                  ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                icon
              )}
            </div>

            <div>
              <p className="text-xs font-extrabold text-slate-100">
                {title}
              </p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                {description}
              </p>
              <p className="mt-1 text-[10px] text-slate-600">
                Dra og slipp filer her, eller klikk for å velge. Maks 20 MB per fil.
              </p>
              <p className="mt-1 text-[10px] text-slate-600">
                PDF, Word, Excel, JPG, PNG, WEBP, HEIC/HEIF og TXT.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex min-w-[118px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-extrabold ${
              dragActive
                ? "border-amber-400/50 bg-amber-500/10 text-amber-300"
                : "border-slate-700 bg-slate-900 text-slate-200"
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Laster opp...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Velg filer
              </>
            )}
          </span>
        </div>

        <input
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,.xls,.xlsx,.txt,image/*"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            onFiles(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </label>

      {feedback && (
        <div
          className={`rounded-xl border px-3 py-2 text-[11px] ${
            feedback.type === "success"
              ? "border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-300"
              : "border-red-500/25 bg-red-500/[0.06] text-red-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {files.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/45 p-3.5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Lastet opp ({files.length})
            </p>
            {!canDelete && (
              <span className="text-[9px] font-bold text-slate-600">
                Innsendte filer er låst
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {files.map((file) => {
              const previewable = isPreviewableImage(file);
              const extension = fileExtension(file).toUpperCase() || "FIL";
              const fileUrl = apiAssetUrl(file.file_url);
              const deleting = deletingFileId === file.id;

              return (
                <div
                  key={file.id}
                  className="group relative overflow-hidden rounded-xl border border-slate-800 bg-[#0b0f17] transition hover:border-slate-700"
                >
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block"
                    title={file.original_name || "Åpne fil"}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-950">
                      {previewable ? (
                        <img
                          src={fileUrl}
                          alt={file.original_name || "Opplastet bilde"}
                          className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-500">
                          {extension === "PDF" ? (
                            <>
                              <div className="grid h-12 w-12 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-300">
                                <FileText className="h-6 w-6" />
                              </div>
                              <span className="rounded-md border border-red-500/25 bg-red-500/[0.08] px-2 py-1 text-[9px] font-black text-red-300">
                                PDF
                              </span>
                            </>
                          ) : (
                            <>
                              <Paperclip className="h-6 w-6" />
                              <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[9px] font-black text-slate-300">
                                {extension}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/75 to-transparent" />
                    </div>

                    <div className="px-2.5 py-2">
                      <p className="truncate text-[10px] font-bold text-slate-300">
                        {file.original_name || file.file_url}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[9px] text-slate-600">
                        <span>{extension || "FIL"}</span>
                        {formatFileSize(file.file_size_bytes) && (
                          <span>{formatFileSize(file.file_size_bytes)}</span>
                        )}
                      </div>
                    </div>
                  </a>

                  {canDelete && (
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onDelete(file);
                      }}
                      className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 bg-slate-950/90 text-red-300 shadow-lg transition hover:border-red-400/60 hover:bg-red-500/15 disabled:cursor-wait disabled:opacity-60"
                      title="Slett fil"
                      aria-label={`Slett ${file.original_name || "fil"}`}
                    >
                      {deleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}


type DigitalReportSection = {
  number: string;
  title: string;
  body: string;
};

function parseDigitalReport(text?: string | null): DigitalReportSection[] {
  const source = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!source) return [];

  const headingRegex = /(?:^|\n)\s*(\d+)\.\s+([^\n]+)\n?/g;
  const matches = [...source.matchAll(headingRegex)];

  if (matches.length === 0) {
    return [
      {
        number: "1",
        title: "Rapport",
        body: source,
      },
    ];
  }

  return matches.map((match, index) => {
    const start = (match.index || 0) + match[0].length;
    const end =
      index + 1 < matches.length
        ? matches[index + 1].index || source.length
        : source.length;

    return {
      number: match[1],
      title: match[2].trim(),
      body: source.slice(start, end).trim(),
    };
  });
}

function DigitalReportBody({ body }: { body: string }) {
  const lines = body.split("\n");

  return (
    <div className="space-y-2.5">
      {lines.map((line, index) => {
        const value = line.trim();

        if (!value) {
          return <div key={`space-${index}`} className="h-1" />;
        }

        if (value.startsWith("- ")) {
          return (
            <div
              key={`bullet-${index}`}
              className="flex items-start gap-2.5 text-xs md:text-[13px] leading-6 text-slate-300"
            >
              <span className="mt-[9px] h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <span>{value.slice(2)}</span>
            </div>
          );
        }

        return (
          <p
            key={`text-${index}`}
            className="text-xs md:text-[13px] leading-6 text-slate-300"
          >
            {value}
          </p>
        );
      })}
    </div>
  );
}

/** Read-only formatting of the exact stored offer text; no clauses are rewritten. */
function OfferDescriptionDocument({ value }: { value?: string | null }) {
  const raw = String(value || "").replace(/\r\n?/g, "\n").trim();
  if (!raw) return <p className="text-sm text-slate-400">Se tilbudsdokumentet for arbeidsomfang.</p>;
  const lines = raw.split("\n").map((line) => line.trim());
  const section = /^\d+[.)]\s+\S/;
  const subheadings = /^(?:Følgende arbeider inngår:?|Forberedelse og rengjøring|Reparasjon av murverk|Reparasjon av murpuss og overflatebehandling|Utbedring av rotbeslag og tetting mot taktekking|Montering av pipehetter|Kvalitet og gjennomføring|Forutsetninger og avgrensninger)$/i;
  return (
    <div className="space-y-0 text-[12px] leading-6 text-slate-200 md:text-[13px]">
      {lines.map((line, index) => {
        if (!line) return <div key={index} className="h-2" aria-hidden="true" />;
        if (section.test(line)) return (
          <h4 key={index} className="mb-3 mt-5 rounded-r-lg border-l-[3px] border-amber-400 bg-slate-800/35 px-3 py-2.5 text-[13px] font-bold leading-5 text-white first:mt-1">
            {line}
          </h4>
        );
        if (subheadings.test(line)) return (
          <h5 key={index} className="mb-2 mt-4 text-[12px] font-bold leading-5 text-amber-200 md:text-[13px]">{line}</h5>
        );
        if (/^(?:TILBUD\s*[–-]|TILBYDER:|PROSJEKT:)/i.test(line)) return (
          <p key={index} className="mb-2 text-xs font-semibold tracking-wide text-slate-300">{line}</p>
        );
        if (/^[•▪‣*-]\s+/.test(line)) return (
          <div key={index} className="flex items-start gap-2.5 py-1 pl-1 leading-6"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" /><p className="min-w-0 flex-1">{line.replace(/^[•▪‣*-]\s+/, "")}</p></div>
        );
        return <p key={index} className="mb-2 break-words leading-6 text-slate-300">{line}</p>;
      })}
    </div>
  );
}

const CUSTOMER_PORTAL_SESSION_STORAGE_KEY = "taklekkasjevakten_customer_session";

export default function CustomerDashboard({
  onBackToMain,
  previewInquiryId,
  previewMode = false,
  onOpenBusinessPreview,
  onPreviewCase,
}: CustomerDashboardProps) {
  const messagesRequest = (url: string, init?: RequestInit) => messageFetch(url, init, previewMode ? "admin" : "customer");
  const [showSubmittedSummary, setShowSubmittedSummary] = useState(false);
  const [serviceSlide, setServiceSlide] = useState(0);
  const [expandedProcessStep, setExpandedProcessStep] = useState<number | null>(null);
  const [liveInspectionOpen, setLiveInspectionOpen] = useState(false);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [boardViewOpen, setBoardViewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tokenLoginLoading, setTokenLoginLoading] = useState(() => {
    if (previewMode || typeof window === "undefined") return false;

    const magicToken = new URLSearchParams(window.location.search).get("t");
    const savedSession = window.localStorage.getItem(
      CUSTOMER_PORTAL_SESSION_STORAGE_KEY
    );

    return Boolean(magicToken || savedSession);
  });
  const [tokenLoginError, setTokenLoginError] = useState("");
  const [customerNextStep, setCustomerNextStep] = useState<CustomerNextStep | null>(null);
  const [inquiryData, setInquiryData] = useState<any>(null);
  const [projectManagerContact, setProjectManagerContact] = useState<{
    name: string;
    phone: string;
  } | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationId, setVerificationId] = useState("");
  const [verificationInquiryId, setVerificationInquiryId] = useState<number | null>(null);

  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [offer, setOffer] = useState<CustomerOffer | null>(null);
  const [offers, setOffers] = useState<CustomerOffer[]>([]);
  const [agreementSignerRefresh, setAgreementSignerRefresh] = useState(0);
  const [agreementPdfOpen, setAgreementPdfOpen] = useState(false);
  const [resolvedSignerAgreement, setResolvedSignerAgreement] = useState<{ inquiryId: number; agreementId: number; documentSha256: string } | null>(null);
  const [customerStartDateApproved, setCustomerStartDateApproved] = useState(false);
  // TLV_SIMPLE_ORDER_DASHBOARD_V1
  const [simpleOrderView, setSimpleOrderView] = useState<{
    inquiryId: number;
    simplified: boolean;
  } | null>(null);
  const [customerStartDatePending, setCustomerStartDatePending] = useState(false);
  const [expandedOfferId, setExpandedOfferId] = useState<number | null>(null);
  const [offersTab, setOffersTab] = useState<"current" | "accepted" | "declined" | "history" | "appointments">("current");
  const [reportExpanded, setReportExpanded] = useState(false);
  const [completionReportExpanded, setCompletionReportExpanded] = useState(false);
  const [completionReport, setCompletionReport] =
    useState<PublishedCompletionReport | null>(null);
  const [propertyImage, setPropertyImage] =
    useState<PropertyImageData | null>(null);
  type CustomerPortalView =
    | "overview"
    | "report"
    | "offers"
    | "schedule"
    | "documents"
    | "photos"
    | "messages";

  const [customerPortalView, setCustomerPortalView] =
    useState<CustomerPortalView>("overview");
  const [messageComposerOpen, setMessageComposerOpen] = useState(false);
  const [messageDraft, setMessageDraft] = useState("");
  const [messageSending, setMessageSending] = useState(false);
  const [messageComposerError, setMessageComposerError] = useState("");
  const [messageRefreshKey, setMessageRefreshKey] = useState(0);
  const [showPreinspectionForm, setShowPreinspectionForm] = useState(false);
  const [customerUnreadMessages, setCustomerUnreadMessages] = useState(0);
  const [loadingOffer, setLoadingOffer] = useState(false);
  const [updatingOffer, setUpdatingOffer] = useState(false);
  const [offerError, setOfferError] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerTermsConfirmed, setOfferTermsConfirmed] = useState(false);
  const [digitalSlots, setDigitalSlots] = useState<DigitalInspectionSlot[]>([]);
  const [loadingDigitalSlots, setLoadingDigitalSlots] = useState(false);
  const [selectingDigitalSlot, setSelectingDigitalSlot] = useState(false);
  const [digitalSlotError, setDigitalSlotError] = useState("");
  const [selectedDigitalSlotId, setSelectedDigitalSlotId] = useState<number | null>(null);

  const [followupSchedule, setFollowupSchedule] = useState<FollowupSchedule | null>(null);
  const [loadingFollowup, setLoadingFollowup] = useState(false);
  const [updatingFollowup, setUpdatingFollowup] = useState(false);
  const [followupError, setFollowupError] = useState("");
  const [followupMessage, setFollowupMessage] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [followupTime, setFollowupTime] = useState("");
  const [showCustomerTimeProposal, setShowCustomerTimeProposal] = useState(false);

  const [preinspection, setPreinspection] = useState<PreinspectionData | null>(null);
  const [preinspectionFiles, setPreinspectionFiles] = useState<PreinspectionFile[]>([]);
  const [loadingPreinspection, setLoadingPreinspection] = useState(false);
  const [savingPreinspection, setSavingPreinspection] = useState(false);
  const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);
  const [deletingPreinspectionFileId, setDeletingPreinspectionFileId] = useState<number | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<
    Record<string, { type: "success" | "error"; message: string }>
  >({});
  const [preinspectionMessage, setPreinspectionMessage] = useState("");
  const [preinspectionError, setPreinspectionError] = useState("");

  const [problemDescription, setProblemDescription] = useState("");
  const [problemStartedDate, setProblemStartedDate] = useState("");
  const [problemDiscoveredDate, setProblemDiscoveredDate] = useState("");

  const [insuranceCase, setInsuranceCase] = useState<YesNoValue>("");
  const [insuranceDetails, setInsuranceDetails] = useState("");

  const [otherCompaniesInvolved, setOtherCompaniesInvolved] =
    useState<YesNoValue>("");
  const [otherCompaniesDetails, setOtherCompaniesDetails] = useState("");

  const [workSinceTakeover, setWorkSinceTakeover] = useState<YesNoValue>("");
  const [workDescription, setWorkDescription] = useState("");
  const [workPerformedByProfessionals, setWorkPerformedByProfessionals] =
    useState<YesNoValue>("");
  const [selfPerformedWork, setSelfPerformedWork] =
    useState<YesNoValue>("");

  const [buildingApplication, setBuildingApplication] =
    useState<YesNoValue>("");
  const [buildingApplicationDetails, setBuildingApplicationDetails] =
    useState("");

  const [lastMaintenanceDate, setLastMaintenanceDate] = useState("");
  const [lastMaintenanceDetails, setLastMaintenanceDetails] = useState("");
  const [additionalInformation, setAdditionalInformation] = useState("");

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone.trim()) return;

    setLoading(true);

    try {
      const res = await fetch(apiUrl("/customer_portal.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_code",
          email: emailOrPhone.trim(),
          phone: emailOrPhone.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setVerificationId(String(data.verification_id || ""));
        setVerificationInquiryId(Number(data.inquiry_id || 0) || null);
        setVerificationSent(true);
        setAccessCode("");
      } else {
        alert(data.message || "Kunne ikke sende engangskode.");
      }
    } catch (err) {
      console.error(err);
      alert("Feil ved sending av engangskode. Prøv igjen.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verificationId || !accessCode.trim()) return;

    setLoading(true);

    try {
      const res = await fetch(apiUrl("/customer_portal.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_code",
          inquiry_id: verificationInquiryId,
          verification_id: verificationId,
          code: accessCode.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || "Feil tilgangskode. Sjekk koden du mottok.");
        return;
      }

      const inquiryId = Number(data.inquiry_id || 0);

      if (!inquiryId) {
        alert("Kundeportalen returnerte ingen gyldig sak.");
        return;
      }

      if (data.session_token) {
        window.localStorage.setItem(
          CUSTOMER_PORTAL_SESSION_STORAGE_KEY,
          String(data.session_token)
        );
      }

      await fetchCustomerData(inquiryId);
      setIsLoggedIn(true);
    } catch (err) {
      console.error(err);
      alert("Kunne ikke bekrefte engangskoden. Prøv igjen.");
    } finally {
      setLoading(false);
    }
  };

  const toYesNo = (value: unknown): YesNoValue => {
    if (value === 1 || value === true || value === "1" || value === "true") {
      return "yes";
    }

    if (value === 0 || value === false || value === "0" || value === "false") {
      return "no";
    }

    return "";
  };

  const yesNoPayload = (value: YesNoValue): boolean | null => {
    if (value === "yes") return true;
    if (value === "no") return false;
    return null;
  };

  const populatePreinspectionForm = (data: PreinspectionData | null) => {
    setPreinspection(data);

    setProblemDescription(data?.problem_description || "");
    setProblemStartedDate(data?.problem_started_date || "");
    setProblemDiscoveredDate(data?.problem_discovered_date || "");

    setInsuranceCase(toYesNo(data?.insurance_case));
    setInsuranceDetails(data?.insurance_details || "");

    setOtherCompaniesInvolved(toYesNo(data?.other_companies_involved));
    setOtherCompaniesDetails(data?.other_companies_details || "");

    setWorkSinceTakeover(toYesNo(data?.work_since_takeover));
    setWorkDescription(data?.work_description || "");
    setWorkPerformedByProfessionals(
      toYesNo(data?.work_performed_by_professionals)
    );
    setSelfPerformedWork(toYesNo(data?.self_performed_work));

    setBuildingApplication(toYesNo(data?.building_application));
    setBuildingApplicationDetails(
      data?.building_application_details || ""
    );

    setLastMaintenanceDate(data?.last_maintenance_date || "");
    setLastMaintenanceDetails(data?.last_maintenance_details || "");
    setAdditionalInformation(data?.additional_information || "");
  };

  const fetchPreinspection = async (inquiryId: number) => {
    setLoadingPreinspection(true);
    setPreinspectionError("");

    try {
      const res = await fetch(
        apiUrl(`/preinspection.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke hente forhåndskartleggingen."
        );
      }

      populatePreinspectionForm(data.preinspection || null);
      setPreinspectionFiles(
        Array.isArray(data.files) ? data.files : []
      );
    } catch (err) {
      setPreinspectionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente forhåndskartleggingen."
      );
    } finally {
      setLoadingPreinspection(false);
    }
  };

  const buildPreinspectionPayload = () => ({
    inquiry_id: inquiryData?.inquiry?.id,
    problem_description: problemDescription,
    problem_started_date: problemStartedDate || null,
    problem_discovered_date: problemDiscoveredDate || null,

    insurance_case: yesNoPayload(insuranceCase),
    insurance_details:
      insuranceCase === "yes" ? insuranceDetails : "",

    other_companies_involved: yesNoPayload(otherCompaniesInvolved),
    other_companies_details:
      otherCompaniesInvolved === "yes"
        ? otherCompaniesDetails
        : "",

    work_since_takeover: yesNoPayload(workSinceTakeover),
    work_description:
      workSinceTakeover === "yes" ? workDescription : "",
    work_performed_by_professionals:
      workSinceTakeover === "yes"
        ? yesNoPayload(workPerformedByProfessionals)
        : null,
    self_performed_work:
      workSinceTakeover === "yes"
        ? yesNoPayload(selfPerformedWork)
        : null,

    building_application: yesNoPayload(buildingApplication),
    building_application_details:
      buildingApplication === "yes"
        ? buildingApplicationDetails
        : "",

    last_maintenance_date: lastMaintenanceDate || null,
    last_maintenance_details: lastMaintenanceDetails,
    additional_information: additionalInformation,
  });

  const savePreinspection = async (submit: boolean) => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    const currentInquiryId = Number(inquiryData?.inquiry?.id || 0);
    if (!currentInquiryId) return;

    setSavingPreinspection(true);
    setPreinspectionError("");
    setPreinspectionMessage("");

    try {
      const res = await fetch(apiUrl("/preinspection.php"), {
        method: preinspection ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildPreinspectionPayload(),
          inquiry_id: currentInquiryId,
          submit,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke lagre opplysningene."
        );
      }

      populatePreinspectionForm(data.preinspection || null);
      setPreinspectionFiles(
        Array.isArray(data.files) ? data.files : preinspectionFiles
      );

      if (submit) {
        // Hent saken på nytt slik at ny status (f.eks. planlagt)
        // og innsendt skjema vises korrekt i kundeportalen.
        await fetchCustomerData(currentInquiryId);
      }

      setPreinspectionMessage(
        submit
          ? "Opplysningene er sendt inn."
          : "Utkastet er lagret."
      );

      // Både lagring av utkast og ferdig innsending skal føre
      // kunden tilbake til oversikten.
      setShowPreinspectionForm(false);
      setCustomerPortalView("overview");

      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    } catch (err) {
      setPreinspectionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke lagre opplysningene."
      );
    } finally {
      setSavingPreinspection(false);
    }
  };

  const uploadPreinspectionFiles = async (
    category: string,
    files: FileList | File[] | null
  ) => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    const inquiryId = Number(inquiryData?.inquiry?.id || 0);
    const selectedFiles = files ? Array.from(files) : [];

    if (selectedFiles.length === 0 || !inquiryId) return;

    const allowedExtensions = [
      ".pdf",
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
      ".heic",
      ".heif",
      ".doc",
      ".docx",
      ".xls",
      ".xlsx",
      ".txt",
    ];
    const maxBytes = 20 * 1024 * 1024;

    const invalidType = selectedFiles.find((file) => {
      const lowerName = file.name.toLowerCase();
      return !allowedExtensions.some((extension) =>
        lowerName.endsWith(extension)
      );
    });

    if (invalidType) {
      const message = `${invalidType.name} har en filtype som ikke støttes.`;
      setUploadFeedback((current) => ({
        ...current,
        [category]: { type: "error", message },
      }));
      setPreinspectionError(message);
      return;
    }

    const tooLarge = selectedFiles.find((file) => file.size > maxBytes);
    if (tooLarge) {
      const sizeMb = (tooLarge.size / 1024 / 1024).toFixed(1);
      const message = `${tooLarge.name} er ${sizeMb} MB. Maks størrelse er 20 MB per fil.`;
      setUploadFeedback((current) => ({
        ...current,
        [category]: { type: "error", message },
      }));
      setPreinspectionError(message);
      return;
    }

    setUploadingCategory(category);
    setPreinspectionError("");
    setPreinspectionMessage("");
    setUploadFeedback((current) => ({
      ...current,
      [category]: {
        type: "success",
        message:
          selectedFiles.length === 1
            ? `Laster opp ${selectedFiles[0].name}...`
            : `Laster opp ${selectedFiles.length} filer...`,
      },
    }));

    try {
      const formData = new FormData();
      formData.append("inquiry_id", String(inquiryId));
      formData.append("category", category);

      selectedFiles.forEach((file) => {
        formData.append("files[]", file, file.name);
      });

      const res = await fetch(apiUrl("/preinspection.php"), {
        method: "POST",
        body: formData,
      });

      const rawResponse = await res.text();
      let data: any = null;

      try {
        data = rawResponse ? JSON.parse(rawResponse) : null;
      } catch {
        throw new Error(
          `Serveren svarte med ugyldig respons (${res.status}).`
        );
      }

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message ||
            `Opplastingen feilet med status ${res.status}.`
        );
      }

      await fetchPreinspection(inquiryId);

      const uploadedCount = Array.isArray(data.files)
        ? data.files.length
        : selectedFiles.length;

      const message =
        uploadedCount === 1
          ? "1 fil er lastet opp og lagret i saken."
          : `${uploadedCount} filer er lastet opp og lagret i saken.`;

      setUploadFeedback((current) => ({
        ...current,
        [category]: { type: "success", message },
      }));
      setPreinspectionMessage(message);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Kunne ikke laste opp dokumentene.";

      setUploadFeedback((current) => ({
        ...current,
        [category]: { type: "error", message },
      }));
      setPreinspectionError(message);
    } finally {
      setUploadingCategory(null);
    }
  };

  const deletePreinspectionFile = async (file: PreinspectionFile) => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    const inquiryId = Number(inquiryData?.inquiry?.id || 0);
    if (!inquiryId || !file?.id) return;

    if (preinspection?.submitted_at) {
      setPreinspectionError(
        "Opplysningene er allerede sendt inn. Innsendte filer kan ikke slettes fra kundeportalen."
      );
      return;
    }

    const confirmed = window.confirm(
      `Vil du slette ${file.original_name || "denne filen"}?`
    );

    if (!confirmed) return;

    setDeletingPreinspectionFileId(file.id);
    setPreinspectionError("");
    setPreinspectionMessage("");

    try {
      const res = await fetch(apiUrl("/preinspection.php"), {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          file_id: file.id,
        }),
      });

      const rawResponse = await res.text();
      let data: any = null;

      try {
        data = rawResponse ? JSON.parse(rawResponse) : null;
      } catch {
        throw new Error(`Serveren svarte med ugyldig respons (${res.status}).`);
      }

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message || "Kunne ikke slette filen."
        );
      }

      await fetchPreinspection(inquiryId);

      setUploadFeedback((current) => ({
        ...current,
        [file.category || "general"]: {
          type: "success",
          message: "Filen er slettet.",
        },
      }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Kunne ikke slette filen.";

      setPreinspectionError(message);
      setUploadFeedback((current) => ({
        ...current,
        [file.category || "general"]: {
          type: "error",
          message,
        },
      }));
    } finally {
      setDeletingPreinspectionFileId(null);
    }
  };


  const filesForCategory = (category: string) =>
    preinspectionFiles.filter(
      (file) => file.category === category
    );

  const formatBookingDate = (dateString: string) => {
    const raw = String(dateString ?? "").trim();

    if (!raw || raw === "0000-00-00") {
      return "Dato ikke registrert";
    }

    const datePart = raw.match(/^\d{4}-\d{2}-\d{2}/)?.[0];

    if (!datePart) {
      return "Dato ikke registrert";
    }

    const date = new Date(`${datePart}T12:00:00`);

    if (
      !Number.isFinite(date.getTime()) ||
      date.getFullYear() !== Number(datePart.slice(0, 4)) ||
      date.getMonth() + 1 !== Number(datePart.slice(5, 7)) ||
      date.getDate() !== Number(datePart.slice(8, 10))
    ) {
      return "Dato ikke registrert";
    }

    return new Intl.DateTimeFormat("nb-NO", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(date);
  };

  const fetchDigitalInspectionSlots = async (inquiryId: number) => {
    setLoadingDigitalSlots(true);
    setDigitalSlotError("");

    try {
      const res = await fetch(
        apiUrl(`/digital_inspection_slots.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke hente foreslåtte tidspunkt."
        );
      }

      const slots: DigitalInspectionSlot[] =
        Array.isArray(data.slots) ? data.slots : [];

      setDigitalSlots(slots);

      const selected = slots.find(
        (slot) => slot.status === "valgt"
      );

      setSelectedDigitalSlotId(selected?.id || null);
    } catch (err) {
      setDigitalSlots([]);
      setDigitalSlotError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente foreslåtte tidspunkt."
      );
    } finally {
      setLoadingDigitalSlots(false);
    }
  };

  const chooseDigitalInspectionSlot = async () => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    if (
      !inquiryData?.inquiry?.id ||
      !selectedDigitalSlotId
    ) {
      setDigitalSlotError("Velg et tidspunkt først.");
      return;
    }

    setSelectingDigitalSlot(true);
    setDigitalSlotError("");

    try {
      const res = await fetch(
        apiUrl("/digital_inspection_slots.php"),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiry_id: inquiryData.inquiry.id,
            slot_id: selectedDigitalSlotId,
            action: "select",
          }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke bekrefte tidspunktet."
        );
      }

      await fetchCustomerData(inquiryData.inquiry.id);
      await fetchDigitalInspectionSlots(
        inquiryData.inquiry.id
      );
    } catch (err) {
      setDigitalSlotError(
        err instanceof Error
          ? err.message
          : "Kunne ikke bekrefte tidspunktet."
      );
    } finally {
      setSelectingDigitalSlot(false);
    }
  };

  const fetchFollowupSchedule = async (inquiryId: number) => {
    setLoadingFollowup(true);
    setFollowupError("");

    try {
      const res = await fetch(apiUrl(`/field_schedule.php?inquiry_id=${inquiryId}`));
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente videre oppfølging.");
      }

      const schedule: FollowupSchedule | null = data.schedule || null;
      setFollowupSchedule(schedule);
      setFollowupDate(schedule?.schedule_date || "");
      setFollowupTime(schedule?.start_time ? String(schedule.start_time).substring(0, 5) : "");
    } catch (err) {
      setFollowupSchedule(null);
      setFollowupError(
        err instanceof Error ? err.message : "Kunne ikke hente videre oppfølging."
      );
    } finally {
      setLoadingFollowup(false);
    }
  };

  const respondToFollowup = async (
    action:
      | "customer_confirm"
      | "customer_propose_time"
      | "customer_defer"
      | "customer_decline"
      | "customer_reopen"
  ) => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    if (!followupSchedule?.id || !inquiryData?.inquiry?.id) return;

    if (
      (action === "customer_propose_time" || action === "customer_reopen") &&
      (!followupDate || !followupTime)
    ) {
      setFollowupError("Velg dato og tidspunkt først.");
      return;
    }

    setUpdatingFollowup(true);
    setFollowupError("");
    setFollowupMessage("");

    try {
      const payload: Record<string, unknown> = {
        id: followupSchedule.id,
        inquiry_id: inquiryData.inquiry.id,
        action,
      };

      // Ved bekreftelse godtar kunden prosjektlederens eksisterende tidspunkt.
      // Dato/tid sendes bare når kunden foreslår et annet tidspunkt.
      if (action === "customer_propose_time" || action === "customer_reopen") {
        payload.schedule_date = followupDate;
        payload.start_time = followupTime;
      }

      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke oppdatere oppfølgingen.");
      }

      setShowCustomerTimeProposal(false);
      setFollowupMessage(data.message || "Oppfølgingen er oppdatert.");
      await fetchFollowupSchedule(inquiryData.inquiry.id);
      await fetchCustomerData(inquiryData.inquiry.id);
    } catch (err) {
      setFollowupError(
        err instanceof Error ? err.message : "Kunne ikke oppdatere oppfølgingen."
      );
    } finally {
      setUpdatingFollowup(false);
    }
  };

  const fetchOffer = async (inquiryId: number) => {
    setLoadingOffer(true);
    setOfferError("");

    try {
      /*
       * customer_portal.php er hovedkilden for kundesynlige tilbud.
       * Den returnerer hele historikken for saken i offers[].
       * offers.php beholdes som fallback fordi eldre backend-versjoner
       * bare returnerer ett enkelt offer-objekt.
       */
      let rawOffers: CustomerOffer[] = [];

      try {
        const portalRes = await fetch(
          apiUrl(`/customer_portal.php?inquiry_id=${inquiryId}`)
        );
        const portalData = await portalRes.json();

        if (portalRes.ok && portalData.success) {
          rawOffers = Array.isArray(portalData.offers)
            ? portalData.offers
            : portalData.offer
            ? [portalData.offer]
            : [];
        }
      } catch {
        rawOffers = [];
      }



      // Interne utkast skal aldri vises i kundeportalen.
      const customerOffers = rawOffers
        .filter((item) => item && item.status !== "utkast")
        .sort((a, b) => Number(b.id || 0) - Number(a.id || 0));

      setOffers(customerOffers);

      // Nyeste tilbud er gjeldende. Eldre publiserte tilbud må ikke
      // overstyre en nyere utløpt/akseptert versjon.
      const primaryOffer = customerOffers[0] || null;

      setOffer(primaryOffer);

      const openOffer = customerOffers.find(
        (item) => item.status === "publisert"
      );

      setExpandedOfferId((current) => {
        if (
          current &&
          customerOffers.some(
            (item) => item.id === current && item.status === "publisert"
          )
        ) {
          return current;
        }
        return openOffer?.id || null;
      });

      if (openOffer) {
        setOfferTermsConfirmed(false);
      }
    } catch (err) {
      setOffer(null);
      setOffers([]);
      setExpandedOfferId(null);
      setOfferError(
        err instanceof Error ? err.message : "Kunne ikke hente tilbud."
      );
    } finally {
      setLoadingOffer(false);
    }
  };

  const respondToOffer = async (
    offerId: number,
    action: "accept" | "reject"
  ) => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    const targetOffer = offers.find((item) => item.id === offerId) || offer;

    if (!targetOffer?.id || !inquiryData?.inquiry?.id) return;
    if (offerExpired(targetOffer)) {
      setOfferError("Tilbudet er utløpt. Be om ny tid i kundeportalen.");
      return;
    }

    if (action === "accept" && offers.some((other) =>
      other.id !== targetOffer.id && other.status === "publisert" &&
      ((targetOffer.revision_parent_offer_id || targetOffer.id) ===
        (other.revision_parent_offer_id || other.id))
    ) && !window.confirm(`Akseptere ${targetOffer.offer_number || "det valgte tilbudet"}? Andre publiserte revisjoner av samme tilbud blir automatisk avvist.`)) return;

    if (action === "accept" && !offerTermsConfirmed) {
      setOfferError(
        "Bekreft oppgitte satser og betingelser før du aksepterer tilbudet."
      );
      return;
    }

    setUpdatingOffer(true);
    setOfferError("");
    setOfferMessage("");

    try {
      const res = await fetch(apiUrl("/offers.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetOffer.id,
          action,
          session_token: window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            (action === "accept"
              ? "Kunne ikke akseptere tilbudet."
              : "Kunne ikke avvise tilbudet.")
        );
      }

      const hasProposedTime =
        followupSchedule &&
        ["foreslatt", "foreslatt_av_prosjektleder"].includes(
          String(followupSchedule.status || "").toLowerCase()
        );

      setOfferMessage(
        action === "accept"
          ? hasProposedTime
            ? "Oppdraget er godkjent. Bekreft også foreslått tidspunkt for å fullføre avtalen."
            : "Oppdraget er godkjent. Vi varsler deg når tidspunktet er klart for bekreftelse."
          : "Vi har registrert at du ikke ønsker å gå videre med dette oppdraget."
      );

      setOfferTermsConfirmed(false);

      // Hent hele tilbudslisten på nytt. Dette er viktig når en sak har flere tilbud.
      await fetchOffer(inquiryData.inquiry.id);
      await fetchCustomerData(inquiryData.inquiry.id);
    } catch (err) {
      setOfferError(
        err instanceof Error ? err.message : "Kunne ikke oppdatere tilbudet."
      );
    } finally {
      setUpdatingOffer(false);
    }
  };

  const [requestingNewTime, setRequestingNewTime] = useState(false);
  const [newTimeRequestSent, setNewTimeRequestSent] = useState(false);
  const [newTimeRequestError, setNewTimeRequestError] = useState("");
  useEffect(() => {
    setNewTimeRequestSent(false);
    setNewTimeRequestError("");
  }, [inquiryData?.inquiry?.id]);
  const requestNewTime = async () => {
    if (previewMode) { window.alert("Forhåndsvisningen er skrivebeskyttet."); return; }
    if (!inquiryData?.inquiry?.id || requestingNewTime) return;
    setRequestingNewTime(true);
    setNewTimeRequestError("");
    try {
      const sessionToken = window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY);
      if (!sessionToken) throw new Error("Logg inn med sikker kundeportallenke før du ber om ny tid.");
      const res = await fetch(apiUrl("/customer_request_new_time.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_token: sessionToken }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Kunne ikke sende forespørselen.");
      setNewTimeRequestSent(true);
      setMessageRefreshKey((n) => n + 1);
    } catch (error) {
      setNewTimeRequestError(error instanceof Error ? error.message : "Kunne ikke sende forespørselen.");
    } finally {
      setRequestingNewTime(false);
    }
  };

  const formatOfferAmount = (value?: number | string | null) => {
    if (value === null || value === undefined || value === "") return null;
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return String(value);

    return new Intl.NumberFormat("nb-NO", {
      maximumFractionDigits: 2,
    }).format(numeric);
  };

  const fetchPropertyImage = async (inquiryId: number) => {
    try {
      const res = await fetch(
        apiUrl(`/property_image.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (res.ok && data.success && data.image_url) {
        setPropertyImage({
          image_url: apiAssetUrl(data.image_url),
          source: data.source,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          address: data.address ?? null,
        });
      } else {
        setPropertyImage(null);
      }
    } catch (err) {
      console.error("Kunne ikke hente eiendomsbilde:", err);
      setPropertyImage(null);
    }
  };

  // Oppfølging leses kun med verifisert kundeportaløkt. Admin-forhåndsvisning
  // skal ikke bruke en eventuell kundeøkt som ligger lagret i nettleseren.
  const fetchCustomerNextStep = async () => {
    const sessionToken = previewMode ? null : window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY);
    if (!previewMode && !sessionToken) {
      setCustomerNextStep(null);
      return;
    }
    const previewId = Number(previewInquiryId || 0);
    if (previewMode && !previewId) {
      setCustomerNextStep(null);
      return;
    }
    try {
      const response = await fetch(
        previewMode ? apiUrl(`/tlv_customer_next_step_admin.php?inquiry_id=${previewId}`) : apiUrl("/customer_next_step.php"),
        previewMode ? { method: "GET", credentials: "include" } : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_token: sessionToken }),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        setCustomerNextStep(null);
        return;
      }
      setCustomerNextStep(result.next_step || null);
    } catch (error) {
      console.error("Kunne ikke hente neste tiltak:", error);
      setCustomerNextStep(null);
    }
  };

  const fetchCustomerData = async (inquiryId: number) => {
    try {
      const res = await fetch(
        apiUrl(`/customer_portal.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente kundedata.");
      }

      /*
       * Kundegrunnlaget vises med en gang.
       * Rapport, tidspunkt, dokumenter og eiendomsbilde hentes etterpå,
       * slik at portalen ikke må vente på alle tilleggskall før den kan åpnes.
       */
      // customer_portal.php only returns finalized published reports with PDF.
      // Legacy responses omit status, so normalize this trusted response.
      const portalPublishedReport = data.report &&
        (data.report.status === "publisert" || data.report.status == null) &&
        typeof data.report.admin_final === "string" && data.report.admin_final.trim() &&
        typeof data.report.pdf_url === "string" && data.report.pdf_url.trim()
        ? { ...data.report, status: "publisert" } : null;
      setInquiryData({
        ...data,
        report: portalPublishedReport,
      });

      const portalOffers: CustomerOffer[] = Array.isArray(data.offers)
        ? data.offers.filter(
            (item: CustomerOffer) => item && item.status !== "utkast"
          )
        : data.offer
        ? [data.offer]
        : [];

      if (portalOffers.length > 0) {
        const sortedPortalOffers = [...portalOffers].sort(
          (a, b) => Number(b.id || 0) - Number(a.id || 0)
        );

        setOffers(sortedPortalOffers);
        setOffer(
          sortedPortalOffers[0] || null
        );
      } else {
        setOffers([]);
        setOffer(null);
      }

      setBookingSuccess(
        Boolean(
          data.inquiry?.booking_date &&
            data.inquiry?.booking_time
        )
      );

      const currentInquiryId = Number(data.inquiry?.id || inquiryId);
      const currentStage = String(data.inquiry?.stage || "").toLowerCase();

      const reportTask = (async () => {
        try {
          const reportRes = await fetch(
            `${API_BASE}/reports.php?inquiry_id=${currentInquiryId}&published=1`
          );
          const reportData = await reportRes.json();

          const publishedReport =
            reportRes.ok &&
            reportData.success &&
            reportData.report?.status === "publisert"
              ? reportData.report
              : null;

          setInquiryData((current: any) => {
            if (Number(current?.inquiry?.id || 0) !== currentInquiryId) {
              return current;
            }

            return {
              ...current,
              report: publishedReport || portalPublishedReport,
            };
          });
        } catch (reportErr) {
          console.error(
            "Kunne ikke hente publisert rapport fra VPS:",
            reportErr
          );

          setInquiryData((current: any) => {
            if (Number(current?.inquiry?.id || 0) !== currentInquiryId) {
              return current;
            }

            return {
              ...current,
              report: portalPublishedReport,
            };
          });
        }
      })();

      const completionTask = (async () => {
        try {
          const completionRes = await fetch(
            previewMode
              ? apiUrl(`/completion_reports.php?inquiry_id=${currentInquiryId}&published=1`)
              : apiUrl("/customer_completion_report.php"),
            previewMode
              ? { credentials: "include" }
              : {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    inquiry_id: currentInquiryId,
                    session_token: window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY),
                  }),
                }
          );
          const completionData = await completionRes.json();

          if (
            completionRes.ok &&
            completionData.success &&
            completionData.report?.status === "publisert" &&
            completionData.report?.admin_final &&
            completionData.report?.pdf_url
          ) {
            setCompletionReport(completionData.report);
          } else {
            setCompletionReport(null);
          }
        } catch (completionErr) {
          console.error(
            "Kunne ikke hente publisert Rapport 2:",
            completionErr
          );
          setCompletionReport(null);
        }
      })();

      const actualProgressTask = (async () => {
        try {
          const token = previewMode ? null : window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY);
          if (!previewMode && !token) return;
          const response = await fetch(apiUrl(previewMode ? `/customer_actual_progress.php?inquiry_id=${currentInquiryId}` : "/customer_actual_progress.php"),
            previewMode ? { credentials: "include", cache: "no-store" } : {
              method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ inquiry_id: currentInquiryId, session_token: token }),
            });
          const payload = await response.json();
          if (!response.ok || !payload.success || Number(payload.inquiry_id) !== currentInquiryId) return;
          setInquiryData((current: any) => Number(current?.inquiry?.id) === currentInquiryId ? { ...current, actual_progress: payload.progress } : current);
        } catch (error) { console.error("Kunne ikke hente registrert utførelsesstatus:", error); }
      })();
      // Hent kun kundetilpasset tiltak; aldri hent interne oppfølgingsnotater.
      setCustomerNextStep(null);
      const enrichmentTasks: Promise<unknown>[] = [
        fetchCustomerNextStep(),
        actualProgressTask,
        reportTask,
        completionTask,
        fetchPreinspection(currentInquiryId),
        fetchFollowupSchedule(currentInquiryId),
        fetchPropertyImage(currentInquiryId),
      ];

      // Digitale tidsvalg hentes bare for faktiske digitale saker.
      if (currentStage === "digital_befaring") {
        enrichmentTasks.push(fetchDigitalInspectionSlots(currentInquiryId));
      } else {
        setDigitalSlots([]);
        setSelectedDigitalSlotId(null);
      }

      // Kundeportalen har allerede levert tilbudene. Fallback brukes bare
      // dersom hovedkilden ikke returnerte et kundesynlig tilbud.
      if (portalOffers.length === 0) {
        enrichmentTasks.push(fetchOffer(currentInquiryId));
      }

      await Promise.allSettled(enrichmentTasks);
    } catch (err) {
      console.error("Feil ved henting av kundedata:", err);
    }
  };

  const getServiceLabel = (service?: string | null) => {
    switch (service) {
      case "lekkasjesok":
        return "Taklekkasjesøk";
      case "service":
        return "Servicearbeid";
      case "takkontroll":
        return "Takkontroll";
      case "akutt":
        return "Akutt utbedring";
      case "digital":
        return "Digital konsultasjon";
      default:
        return "Oppfølging i felt";
    }
  };



  const getCustomerProcessStep = () => {
    if (completionReportPublished) {
      return 7;
    }

    const stage = String(
      inquiryData?.inquiry?.stage || ""
    ).toLowerCase();

    const status = String(
      inquiryData?.inquiry?.status || ""
    ).toLowerCase();

    const currentOfferStatus = String(
      offer?.status || ""
    ).toLowerCase();

    const isFieldFlow =
      stage !== "digital_befaring" &&
      ["lekkasjesok", "takkontroll", "service", "akutt"].includes(
        String(inquiryData?.inquiry?.recommended_service || inquiryData?.inquiry?.inquiry_type || "").toLowerCase()
      );

    if (!reportPublished && isFieldFlow) {
      if (actualLeakDate) return 6;
      const accepted = oralInitial ||
        offers.some((item) => String(item.status || "").toLowerCase() === "akseptert") ||
        currentOfferStatus === "akseptert" ||
        status === "tilbud_akseptert";
      const scheduleStatus = String(followupSchedule?.status || "").toLowerCase();

      if (stage === "rapport_funn") return 6;
      if (
        accepted &&
        scheduleStatus === "bekreftet" &&
        preinspection?.submitted_at
      ) {
        return 5;
      }
      if (accepted && scheduleStatus === "bekreftet") return 4;
      if (accepted) return 3;
      return 2;
    }

    // Etter publisert rapport går saken videre til oppfølging når prosjektleder har opprettet den.
    if (reportPublished && followupSchedule) {
      return 6;
    }

    if (reportPublished || stage === "rapport_funn") {
      return 5;
    }

    // Feltarbeid skal først være aktivt når tilbudet faktisk er akseptert.
    if (
      currentOfferStatus === "akseptert" ||
      status === "tilbud_akseptert"
    ) {
      return 4;
    }

    // Så lenge anbefalt oppfølging/tilbud behandles, er kunden på steg 3.
    if (
      stage === "utfonring_felt" ||
      currentOfferStatus === "publisert" ||
      status === "venter_pa_tilbud" ||
      status === "tilbud_sendt" ||
      inquiryData?.inquiry?.recommended_service
    ) {
      return 3;
    }

    if (
      status === "digital_befaring_tid_forslag" ||
      status === "digital_befaring_bekreftet" ||
      status === "tildelt_prosjektansvarlig" ||
      preinspection?.submitted_at
    ) {
      return 2;
    }

    return 1;
  };

  const getCustomerStatusMessage = () => {
    if (reportPublished && followupOfferAccepted) return currentFollowupDescription;
    if (reportPublished && followupOfferReady) return currentFollowupDescription;
    if (reportPublished && followupOfferRejected) return currentFollowupDescription;
    if (reportPublished && followupUnderPreparation) return currentFollowupDescription;
    if (customerNextStep && reportPublished) return customerNextStep.message;
    if (completionReportPublished) {
      return "Servicearbeidet er fullført og Rapport 2 er publisert. Saken er avsluttet med oppdatert dokumentasjon.";
    }

    const stage = String(
      inq.stage || ""
    ).toLowerCase();

    const status = String(
      inq.status || ""
    ).toLowerCase();

    const serviceKey = String(
      inq.recommended_service || inq.inquiry_type || ""
    ).toLowerCase();
    const isFieldFlow =
      stage !== "digital_befaring" &&
      ["lekkasjesok", "takkontroll", "service", "akutt"].includes(serviceKey);

    if (offers[0] && offerExpired(offers[0])) {
      return "Tilbudet og tidspunktet er utløpt. Du kan be om nytt tidspunkt under tilbud.";
    }

    if (!reportPublished && isFieldFlow) {
      if (actualProgressHeadline) return actualProgressHeadline + ". " + actualProgressDescription;
      const accepted = oralInitial ||
        offers.some((item) => String(item.status || "").toLowerCase() === "akseptert") ||
        offer?.status === "akseptert" ||
        status === "tilbud_akseptert";
      const scheduleStatus = String(followupSchedule?.status || "").toLowerCase();

      if (stage === "rapport_funn") {
        return `${getServiceLabel(serviceKey)} er gjennomført. Rapport og dokumentasjon kvalitetssikres før publisering.`;
      }
      if (accepted && scheduleStatus === "bekreftet" && preinspection?.submitted_at) {
        return `Alt er klart for ${getServiceLabel(serviceKey).toLowerCase()}. Oppdrag og tidspunkt er bekreftet, og opplysningene dine er mottatt.`;
      }
      if (accepted && scheduleStatus === "bekreftet") {
        return `Oppdrag og tidspunkt er bekreftet. Fyll gjerne inn opplysninger før ${getServiceLabel(serviceKey).toLowerCase()} slik at teamet kan forberede besøket.`;
      }
      if (accepted && ["foreslatt", "foreslatt_av_prosjektleder"].includes(scheduleStatus)) {
        return "Oppdraget er godkjent. Bekreft foreslått tidspunkt for å fullføre avtalen.";
      }
      if (accepted) {
        return "Oppdraget er godkjent. Vi gjør tidspunktet klart for bekreftelse.";
      }
      if (offer?.status === "publisert" || status === "tilbud_sendt") {
        return "Pris, vilkår og foreslått tidspunkt er klart. Gå gjennom oppdraget og godkjenn når alt ser riktig ut.";
      }
      return "Bestillingen er mottatt. Pris og tidspunkt gjøres klart i kundeportalen.";
    }

    if (
      reportPublished &&
      ["foreslatt", "foreslatt_av_prosjektleder"].includes(
        String(followupSchedule?.status || "")
      )
    ) {
      return "Rapporten er klar. Prosjektansvarlig har også lagt inn anbefalt videre oppfølging som venter på ditt svar.";
    }

    if (reportPublished && followupSchedule?.status === "bekreftet") {
      return "Lekkasjesøket er gjennomført og rapporten er publisert. Vi oppdaterer saken når videre oppfølging er avklart.";
    }

    if (reportPublished && followupSchedule) {
      return "Rapporten er klar. Videre oppfølging kan håndteres her i kundeportalen.";
    }

  if (reportPublished) {
      return "Rapporten er ferdig kvalitetssikret og tilgjengelig i kundeportalen.";
    }

    if (stage === "rapport_funn") {
      return "Feltarbeidet er gjennomført. Rapport og dokumentasjon kvalitetssikres før publisering.";
    }

    if (offer?.status === "akseptert" || status === "tilbud_akseptert") {
      return "Tilbudet er akseptert. Prosjektansvarlig planlegger nå tidspunkt for utførelse.";
    }

    if (offer?.status === "publisert" || status === "tilbud_sendt") {
      return "Tilbudet er klart. Gå gjennom vilkårene og gi oss ditt svar i portalen.";
    }

    if (
      status === "venter_pa_tilbud" ||
      stage === "utfonring_felt" ||
      inq.recommended_service
    ) {
      return "Digital befaring er gjennomført. Vi utarbeider og kvalitetssikrer tilbudet for anbefalt videre oppfølging.";
    }

    if (status === "digital_befaring_bekreftet" || appointmentBooked) {
      return "Digital befaring er bekreftet.";
    }

    if (status === "digital_befaring_tid_forslag") {
      return "Prosjektansvarlig har foreslått tidspunkt. Velg det alternativet som passer deg best.";
    }

    if (preinspection?.submitted_at) {
      return "Opplysningene dine er mottatt og blir kontrollert før saken går videre til prosjektansvarlig.";
    }

    return "Fyll ut opplysningene om saken slik at vi får et godt grunnlag før den digitale befaringen.";
  };

  const handleDownloadPreinspectionPdf = () => {
    if (!preinspection?.submitted_at) return;

    const yesNo = (value: any) => {
      if (value === 1 || value === "1" || value === true || value === "yes") return "Ja";
      if (value === 0 || value === "0" || value === false || value === "no") return "Nei";
      return "Ikke oppgitt";
    };

    const safe = (value: any) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const rows = [
      ["Hva er problemet?", preinspection.problem_description],
      ["Når oppstod problemet?", preinspection.problem_started_date],
      ["Når ble problemet oppdaget?", preinspection.problem_discovered_date],
      ["Forsikringssak", yesNo(preinspection.insurance_case)],
      ["Detaljer om forsikring", preinspection.insurance_details],
      ["Andre selskaper/fagpersoner involvert", yesNo(preinspection.other_companies_involved)],
      ["Detaljer om andre aktører", preinspection.other_companies_details],
      ["Arbeid utført siden overtakelse", yesNo(preinspection.work_since_takeover)],
      ["Beskrivelse av tidligere arbeid", preinspection.work_description],
      ["Utført av fagfolk", yesNo(preinspection.work_performed_by_professionals)],
      ["Egenutført fagmessig arbeid", yesNo(preinspection.self_performed_work)],
      ["Byggesak", yesNo(preinspection.building_application)],
      ["Detaljer om byggesak", preinspection.building_application_details],
      ["Siste vedlikehold/kontroll", preinspection.last_maintenance_date],
      ["Detaljer om vedlikehold", preinspection.last_maintenance_details],
      ["Andre opplysninger", preinspection.additional_information],
    ].filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "");

    const fileRows = preinspectionFiles
      .map(
        (file) =>
          `<li>${safe(file.original_name || file.file_url)}${
            file.category ? ` <span style="color:#64748b">(${safe(file.category)})</span>` : ""
          }</li>`
      )
      .join("");

    const submittedAt = preinspection.submitted_at
      ? new Date(String(preinspection.submitted_at).replace(" ", "T")).toLocaleString("nb-NO")
      : "";

    const popup = window.open("", "_blank", "width=900,height=1100");
    if (!popup) {
      alert("Nettleseren blokkerte PDF-vinduet. Tillat popup-vinduer og prøv igjen.");
      return;
    }

    popup.document.write(`
      <!doctype html>
      <html lang="no">
        <head>
          <meta charset="utf-8" />
          <title>Innsendte opplysninger - sak #${safe(inq.id)}</title>
          <style>
            body { font-family: Arial, sans-serif; color:#111827; margin:40px; line-height:1.45; }
            h1 { margin:0 0 4px; font-size:24px; }
            .meta { color:#64748b; margin-bottom:28px; font-size:12px; }
            .row { padding:12px 0; border-bottom:1px solid #e5e7eb; }
            .label { font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; margin-bottom:4px; }
            .value { white-space:pre-wrap; font-size:13px; }
            h2 { margin-top:28px; font-size:16px; }
            li { margin:6px 0; font-size:12px; }
            .footer { margin-top:36px; color:#64748b; font-size:10px; }
            @media print { body { margin:20mm; } }
          </style>
        </head>
        <body>
          <h1>Innsendte opplysninger</h1>
          <div class="meta">
            Sak #${safe(inq.id)} · ${safe(inq.customer_name || "")}<br/>
            Innsendt: ${safe(submittedAt)}
          </div>
          ${rows
            .map(
              ([label, value]) =>
                `<div class="row"><div class="label">${safe(label)}</div><div class="value">${safe(value)}</div></div>`
            )
            .join("")}
          ${
            fileRows
              ? `<h2>Vedlegg</h2><ul>${fileRows}</ul>`
              : ""
          }
          <div class="footer">Kundeportal · innsendte opplysninger før ${safe(isInitialFieldFlow ? initialServiceLabelLower : "digital befaring")}</div>
          <script>
            window.onload = () => {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    popup.document.close();
  };

  const fetchCustomerUnreadMessages = async (inquiryId: number) => {
    if (!inquiryId) {
      setCustomerUnreadMessages(0);
      return;
    }

    try {
      const res = await messagesRequest(
        apiUrl(`/messages.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) return;

      const rows = Array.isArray(data.messages) ? data.messages : [];

      const unread = rows.filter(
        (item: any) =>
          !Boolean(Number(item.is_internal)) &&
          item.sender_type !== "customer" &&
          item.recipient_type === "customer" &&
          !item.read_at
      ).length;

      setCustomerUnreadMessages(unread);
    } catch (err) {
      console.error("Kunne ikke hente uleste meldinger:", err);
    }
  };

  const openCustomerPortalView = (view: CustomerPortalView) => {
    setCustomerPortalView(view);

    if (view === "messages") {
      setCustomerUnreadMessages(0);
    }

    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const openMessageComposer = () => {
    setMessageComposerError("");
    setMessageComposerOpen(true);
  };

  const sendCustomerPortalMessage = async () => {
    if (previewMode) { setMessageComposerError("Administratorens forhåndsvisning er kun for lesing."); return; }
    const message = messageDraft.trim();

    if (!message || messageSending || !inquiryData?.inquiry?.id) {
      return;
    }

    setMessageSending(true);
    setMessageComposerError("");

    try {
      const res = await messagesRequest(apiUrl("/messages.php"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inquiry_id: Number(inquiryData.inquiry.id),
          sender_type: "customer",
          sender_id:
            inquiryData.inquiry.customer_id !== null &&
            inquiryData.inquiry.customer_id !== undefined
              ? Number(inquiryData.inquiry.customer_id)
              : undefined,
          sender_name: inquiryData.inquiry.customer_name || "Kunde",
          recipient_type: "project_manager",
          subject: `Sak #${inquiryData.inquiry.id}`,
          message,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke sende meldingen.");
      }

      setMessageDraft("");
      setMessageComposerOpen(false);
      setMessageRefreshKey((current) => current + 1);
      openCustomerPortalView("messages");
    } catch (err) {
      setMessageComposerError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende meldingen."
      );
    } finally {
      setMessageSending(false);
    }
  };

  const handleDownloadReport = () => {
    const report: PublishedReport | null =
      inquiryData?.report || null;

    if (
      report?.status !== "publisert" ||
      !report?.admin_final ||
      !report?.pdf_url
    ) {
      alert("Rapporten er ikke publisert ennå.");
      return;
    }

    window.open(
      apiAssetUrl(report.pdf_url),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleDownloadCompletionReport = () => {
    if (
      completionReport?.status !== "publisert" ||
      !completionReport?.admin_final ||
      !completionReport?.pdf_url
    ) {
      alert("Rapport 2 er ikke publisert ennå.");
      return;
    }

    window.open(
      apiAssetUrl(completionReport.pdf_url),
      "_blank",
      "noopener,noreferrer"
    );
  };

  useEffect(() => {
    if (previewMode) {
      setTokenLoginLoading(false);
      return;
    }

    const magicToken = new URLSearchParams(window.location.search).get("t");
    const savedSession = window.localStorage.getItem(
      CUSTOMER_PORTAL_SESSION_STORAGE_KEY
    );

    if (!magicToken && !savedSession) {
      setTokenLoginLoading(false);
      return;
    }

    let cancelled = false;

    const openPortal = async () => {
      setTokenLoginLoading(true);
      setTokenLoginError("");

      try {
        const res = magicToken
          ? await fetch(apiUrl('/customer_portal_access.php?t='+encodeURIComponent(magicToken)))
          : await fetch(apiUrl('/customer_portal_access.php'),{
              method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({action:'resume',session_token:savedSession})
            });
        const data = await res.json();

        if (!res.ok || !data.success || !data.access?.inquiry_id) {
          if (!cancelled) {
            if (!magicToken) {
              window.localStorage.removeItem(
                CUSTOMER_PORTAL_SESSION_STORAGE_KEY
              );
              setTokenLoginError("");
            } else {
              setTokenLoginError(
                data.message || "Tilgangslenken er ugyldig eller utløpt."
              );
            }
          }
          return;
        }

        if (data.session_token) {
          window.localStorage.setItem(
            CUSTOMER_PORTAL_SESSION_STORAGE_KEY,
            String(data.session_token)
          );
        }

        const inquiryId = Number(data.access.inquiry_id);
        await fetchCustomerData(inquiryId);

        if (!cancelled) {
          setIsLoggedIn(true);

          if (magicToken) {
            window.history.replaceState(
              {},
              document.title,
              `${window.location.pathname}${window.location.hash}`
            );
          }
        }
      } catch (err) {
        console.error("Kunne ikke åpne kundeportalen:", err);

        if (!cancelled) {
          if (!magicToken) {
            window.localStorage.removeItem(
              CUSTOMER_PORTAL_SESSION_STORAGE_KEY
            );
            setTokenLoginError("");
          } else {
            setTokenLoginError(
              "Kunne ikke åpne den sikre kundeportal-lenken."
            );
          }
        }
      } finally {
        if (!cancelled) {
          setTokenLoginLoading(false);
        }
      }
    };

    openPortal();

    return () => {
      cancelled = true;
    };
  }, [previewMode]);

  useEffect(() => {
    if (!previewMode || !previewInquiryId) return;

    setIsLoggedIn(true);
    fetchCustomerData(previewInquiryId);
  }, [previewMode, previewInquiryId]);

  useEffect(() => {
    if (!isLoggedIn || !inquiryData?.inquiry?.id) return;

    fetchCustomerUnreadMessages(Number(inquiryData.inquiry.id));

    // Booking styres nå av admin/prosjektansvarlig.
    // Kunden skal ikke hente ledige tider eller booke direkte.
    // Ingen direkte booking i kundeportalen.
  }, [
    isLoggedIn,
    inquiryData?.inquiry?.id,
    inquiryData?.inquiry?.stage,
    inquiryData?.inquiry?.booking_date,
    inquiryData?.inquiry?.booking_time,
  ]);

  useEffect(() => {
    const inquiryId = Number(inquiryData?.inquiry?.id || 0);

    setProjectManagerContact(null);

    if (!isLoggedIn || !inquiryId) return;

    const controller = new AbortController();

    const fetchProjectManager = async () => {
      try {
        const token = previewMode
          ? ""
          : window.localStorage.getItem(
              CUSTOMER_PORTAL_SESSION_STORAGE_KEY
            ) || "";

        if (!previewMode && !token) return;

        const response = await fetch(
          apiUrl("/customer_project_manager.php"),
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json"
            },
            signal: controller.signal,
            body: JSON.stringify({
              inquiry_id: inquiryId,
              preview_mode: previewMode,
              session_token: token
            })
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Kunne ikke hente prosjektansvarlig."
          );
        }

        if (!controller.signal.aborted) {
          setProjectManagerContact(data.project_manager || null);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Prosjektansvarlig:", error);
        }
      }
    };

    void fetchProjectManager();

    return () => controller.abort();
  }, [isLoggedIn, inquiryData?.inquiry?.id, previewMode]);
  const memberParams = new URLSearchParams(window.location.search);
  const activationInquiryId = Number(
    memberParams.get("member_inquiry") || 0
  );
  const activationMemberId = Number(
    memberParams.get("member_id") || 0
  );

  if (
    !previewMode &&
    Number.isSafeInteger(activationInquiryId) &&
    Number.isSafeInteger(activationMemberId) &&
    activationInquiryId > 0 &&
    activationMemberId > 0
  ) {
    return (
      <CustomerMemberActivation
        inquiryId={activationInquiryId}
        memberId={activationMemberId}
        endpoint={apiUrl("/customer_member_login.php")}
        onSuccess={async (token, inquiryId) => {
          window.localStorage.setItem(
            CUSTOMER_PORTAL_SESSION_STORAGE_KEY,
            token
          );

          await fetchCustomerData(inquiryId);

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );

          setIsLoggedIn(true);
        }}
      />
    );
  }
  if (tokenLoginLoading) {
    return (
      <div className="min-h-screen bg-[#070a11] text-white flex flex-col justify-center items-center px-4">
        <div className="max-w-md w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
          <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-[#F5B800]">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-white">
            Åpner sikker kundeportal
          </h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Vi kontrollerer den sikre lenken og åpner riktig sak.
          </p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#070a11] text-white flex flex-col justify-center items-center px-4">
        <div className="max-w-md w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          {tokenLoginError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs leading-5 text-red-300">
              {tokenLoginError} Du kan logge inn med telefonnummer eller e-post nedenfor.
            </div>
          )}

          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-[#F5B800]">
              <Lock className="w-6 h-6" />
            </div>

            <h2 className="text-2xl font-extrabold text-white">
              Kundeportal
            </h2>

            <p className="text-xs text-slate-400">
              Se status på ditt oppdrag, bestill anbefalt
              oppfølging og få tilgang til ferdig
              tilstandsrapport når den er publisert.
            </p>
          </div>

          {!verificationSent ? (
            <form
              onSubmit={handleRequestCode}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  E-post eller telefonnummer
                </label>

                <input
                  type="text"
                  placeholder="f.eks. ola@nordmann.no eller 99887766"
                  value={emailOrPhone}
                  onChange={(e) =>
                    setEmailOrPhone(e.target.value)
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Send tilgangskode
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleVerifyCode}
              className="space-y-4"
            >
              <div className="p-3 bg-slate-900 border border-amber-500/30 rounded-xl text-xs text-amber-400">
                Engangskoden er sendt på SMS og er gyldig i 15 minutter.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Oppgi 6-sifret tilgangskode
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="6-sifret kode"
                  value={accessCode}
                  onChange={(e) =>
                    setAccessCode(e.target.value)
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-center tracking-widest font-mono text-lg text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || accessCode.trim().length !== 6}
                className="w-full py-3.5 bg-[#F5B800] hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Kontrollerer kode...
                  </>
                ) : (
                  "Bekreft kode og logg inn"
                )}
              </button>
            </form>
          )}

          {onBackToMain && (
            <button
              type="button"
              onClick={onBackToMain}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              ← Tilbake til hovedsiden
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!inquiryData?.inquiry?.id) {
    return (
      <div className="min-h-screen bg-[#06101d] text-white flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0b0f17] p-8 text-center shadow-2xl">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-[#F5B800]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <h2 className="mt-5 text-xl font-black">Henter kundeportalen</h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Laster saken og kundeopplysningene.
          </p>
        </div>
      </div>
    );
  }

  const inq = inquiryData.inquiry;
  const report: PublishedReport | null =
    inquiryData?.report || null;

  const recommendedService =
    inq.recommended_service || null;

  const reportPublished =
    report?.status === "publisert" &&
    Boolean(report?.admin_final?.trim()) &&
    Boolean(report?.pdf_url);

  const digitalReportSections = parseDigitalReport(report?.admin_final);

  const reportPublishedDate = report?.published_at
    ? new Date(String(report.published_at).replace(" ", "T")).toLocaleDateString(
        "nb-NO",
        {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }
      )
    : null;

  const completionReportPublished =
    completionReport?.status === "publisert" &&
    Boolean(completionReport?.admin_final?.trim()) &&
    Boolean(completionReport?.pdf_url);

  const completionReportSections = parseDigitalReport(
    completionReport?.admin_final
  );

  const completionReportPublishedDate = completionReport?.published_at
    ? new Date(
        String(completionReport.published_at).replace(" ", "T")
      ).toLocaleDateString("nb-NO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  const appointmentBooked =
    bookingSuccess ||
    Boolean(inq.booking_date && inq.booking_time);



  const orderedService = String(
    inq.inquiry_type || inq.type || ""
  ).toLowerCase();
  const initialFieldService = String(
    orderedService || inq.recommended_service || ""
  ).toLowerCase();
  const isInitialFieldFlow =
    String(inq.stage || "").toLowerCase() !== "digital_befaring" &&
    ["lekkasjesok", "takkontroll", "service", "akutt"].includes(orderedService) &&
    !reportPublished;
  const offerExpired = (item: CustomerOffer): boolean => {
    if (item.status === "utlopt" || item.is_expired === true) return true;
    if (item.status !== "publisert" || !item.expires_at) return false;
    const deadline = new Date(String(item.expires_at).replace(" ", "T")).getTime();
    return Number.isFinite(deadline) && Date.now() >= deadline;
  };
  // Kundeportal: grupper tilbud etter faktisk status.
  const offerInSelectedTab = (item: CustomerOffer): boolean => {
    const status = String(item.status || "").toLowerCase();

    switch (offersTab) {
      case "current":
        return status === "publisert" && !offerExpired(item);
      case "accepted":
        return status === "akseptert";
      case "declined":
        return status === "avvist" || status === "avslatt";
      case "history":
        return status !== "utkast" &&
          status !== "akseptert" &&
          status !== "avvist" &&
          status !== "avslatt" &&
          !(status === "publisert" && !offerExpired(item));
      default:
        return false;
    }
  };
  // Tilbudslisten er sortert med nyeste id først. Historiske tilbud
  // må aldri overstyre et nyere tilbud eller en aktiv avtale.
  const latestCustomerOffer = offers[0] || null;
  const pendingOfferExpired = Boolean(latestCustomerOffer && offerExpired(latestCustomerOffer));

  const initialOfferAccepted =
    offers.some((item) => String(item.status || "").toLowerCase() === "akseptert") ||
    String(inq.status || "").toLowerCase() === "tilbud_akseptert";
  // Direkte fastpristilbud kan ha et reelt oppstartsforslag i Core selv om
  // offer_context er "initial". Dette er ikke et oppfølgingstilbud.
  const acceptedDirectFixedOffer = offers.some((item) =>
    String(item.status || "").toLowerCase() === "akseptert" &&
    String(item.offer_context || "initial").toLowerCase() === "initial" &&
    String(item.pricing_mode || "").toLowerCase() === "fixed"
  );
  const initialScheduleStatus = String(followupSchedule?.status || "").toLowerCase();
  const initialScheduleConfirmed = initialScheduleStatus === "bekreftet";
  const initialScheduleReady =
    initialOfferAccepted && initialScheduleConfirmed;
  const scheduleConfirmedByPhone =
    String(followupSchedule?.confirmation_source || "").toLowerCase() === "phone";
  const initialSchedulePending = [
    "foreslatt",
    "foreslatt_av_prosjektleder",
  ].includes(initialScheduleStatus);
  const initialServiceLabel = getServiceLabel(initialFieldService);
  const initialServiceLabelLower = initialServiceLabel.toLowerCase();
  // Publisert sluttrapport markerer at opprinnelig tjeneste er gjennomført.
  // Dato fra den opprinnelige avtalen brukes som oppdragsdato, ikke som
  // en oppdiktet/selvstendig verifisert ferdigstillelsesdato.
  const originalWorkFinished = reportPublished || completionReportPublished;
  const actualProgress = inquiryData?.actual_progress;
  const checklistProgress = actualProgress?.documentation_status === 'delivered' ? 'Sjekklisten er levert til kvalitetssikring.' : actualProgress?.documentation_status === 'started' ? 'Dokumentasjon er under arbeid.' : '';
  const actualLeakDate = actualProgress?.leak_performed_on || null;
  const isLeakSearchReport = initialFieldService === "lekkasjesok" || Boolean(actualLeakDate);
  const customerReportLabel = isLeakSearchReport ? "Lekkasjesøkrapport" : "Tilstandsrapport";
  const actualWork = actualProgress?.work;
  const oralScope = String(actualProgress?.phone_acceptance?.scope || "");
  const oralInitial = oralScope === "lekkasjesok" || oralScope === "lekkasjesok_og_service";
  const oralFollowup = ["service", "vedlikehold", "varig_utbedring", "lekkasjesok_og_service"].includes(oralScope);
  const actualLeakLabel = actualLeakDate ? "Lekkasjesøk utført " + String(actualLeakDate).split("-").reverse().join(".") : "";
  const actualWorkLabel = actualWork?.completed_on ? (actualWork.work_type === "service" ? "Servicearbeid" : actualWork.work_type === "vedlikehold" ? "Vedlikehold" : "Utbedring") + " utført " + String(actualWork.completed_on).split("-").reverse().join(".") : "";
  const actualProgressHeadline = actualWorkLabel || (oralFollowup ? "Videre arbeid avtalt muntlig" : actualLeakLabel || (oralInitial ? "Lekkasjesøk avtalt muntlig" : ""));
  const actualProgressDescription = actualWorkLabel
    ? "Arbeidet er registrert som utført. " + (completionReportPublished ? "Utførelsesrapporten er publisert." : "Utførelsesdokumentasjon følges opp.")
    : actualLeakDate ? (reportPublished ? "Rapporten er tilgjengelig." : actualProgress?.report_approved ? "Rapporten er godkjent og avventer publisering." : checklistProgress || "Rapporten er under behandling.") + (oralFollowup ? " Videre arbeid er registrert som muntlig avtalt." : "")
    : oralInitial || oralFollowup ? "Kundeaksept er registrert muntlig. Ingen digital signatur er registrert på grunnlag av denne aksepten." : "";

  const originalWorkLabel = initialServiceLabel === "Taklekkasjesøk" ? "Lekkasjesøk" : initialServiceLabel;
  // Tilbudshistorikken inneholder bare kundesynlige tilbud. Interne utkast
  // skal kun gi status via kundeautorisert next_step-API, aldri via offers.php.
  const visibleFollowupOffers = offers.filter((item) => item.offer_context === "followup");
  const newestFollowupOffer = visibleFollowupOffers[0] || null;
  const followupStatus = String(newestFollowupOffer?.status || "").toLowerCase();
  const nextStepStatus = String(customerNextStep?.status || "").toLowerCase();
  const followupUnderPreparation = reportPublished && nextStepStatus === "offer_in_progress";
  const followupOfferReady = reportPublished && (
    (followupStatus === "publisert" && !!newestFollowupOffer && !offerExpired(newestFollowupOffer)) ||
    nextStepStatus === "offer_ready"
  );
  const followupOfferAccepted = reportPublished && (
    followupStatus === "akseptert" || nextStepStatus === "offer_accepted"
  );
  const followupOfferRejected = reportPublished && followupStatus === "avvist";
  // Historical / oral cases use factual milestones, not mandatory digital steps.
  const factualTimeline = Boolean(actualLeakDate || actualWorkLabel || oralInitial || oralFollowup);
  const historicalWorkDone = Boolean(actualLeakDate || actualWorkLabel);
  const workName = actualWork?.work_type === "vedlikehold" || oralScope === "vedlikehold" ? "Vedlikehold"
    : actualWork?.work_type === "varig_utbedring" || oralScope === "varig_utbedring" ? "Utbedring" : "Servicearbeid";
  const actualDateLabel = (value: string | null | undefined) => value ? String(value).split("-").reverse().join(".") : "";
  const oralDateLabel = actualDateLabel(actualProgress?.phone_acceptance?.accepted_on);
  // Actual completion takes priority over obsolete agreement prompts.
  const completedWorkNoAgreement = Boolean(actualWorkLabel || completionReportPublished);
  const skipAgreementForWork = completedWorkNoAgreement || oralFollowup;
  // Korsgata: preserve access to the existing agreement for TLV offer 17.
  const restoreKorsgataAgreement = Number(inq.id) === 17;
  const factualNextTitle = completionReportPublished ? "Arbeidet er utført og dokumentert"
    : actualWorkLabel ? "Avventer sluttdokumentasjon"
    : oralFollowup ? "Videre arbeid er avtalt muntlig"
    : actualLeakDate && !reportPublished ? "Avventer Rapport 1"
    : oralInitial && !actualLeakDate && !reportPublished ? "Avventer gjennomføring"
    : "";
  const factualNextText = completionReportPublished ? "Arbeidet er gjennomført. Utførelsesrapporten er tilgjengelig under Dokumenter."
    : actualWorkLabel ? "Arbeidet er gjennomført. " + (completionReportPublished ? "Rapport 2 er tilgjengelig." : "Prosjektansvarlig følger opp utførelsesrapporten.") + (!reportPublished && actualLeakDate ? " Rapport 1 avventer også publisering." : "")
    : oralFollowup ? "Prosjektansvarlig følger opp videre arbeid og dokumentasjon."
    : actualLeakDate && !reportPublished ? (actualProgress?.report_approved ? "Rapporten er godkjent og avventer publisering." : checklistProgress || "Rapporten kvalitetssikres før publisering.")
    : oralInitial ? "Oppdraget er avtalt muntlig. Prosjektansvarlig følger opp gjennomføringen." : "";
  const showFactualNext = Boolean(factualNextTitle) && (skipAgreementForWork || (factualTimeline && !followupOfferReady && !(followupOfferAccepted || acceptedDirectFixedOffer)));
  const documentedHistoricalWork = showFactualNext && completionReportPublished;
  type Milestone = { title: string; detail: string; state: "done" | "current" | "pending" };
  const phaseOne: Milestone[] = [
    { title: "Bestilling mottatt", detail: "Oppdrag registrert", state: "done" },
    ...(oralInitial ? [{ title: "Muntlig kundeaksept", detail: oralDateLabel || "Registrert", state: "done" as const }] : []),
    { title: originalWorkLabel + " gjennomført", detail: actualDateLabel(actualLeakDate) || (reportPublished ? "Dokumentert i rapport" : "Avventer gjennomføring"), state: actualLeakDate || reportPublished ? "done" : "current" },
    { title: "Rapport 1 godkjent", detail: actualProgress?.report_approved || reportPublished ? "Kvalitetssikret" : "Avventer kvalitetssikring", state: actualProgress?.report_approved || reportPublished ? "done" : actualLeakDate ? "current" : "pending" },
    { title: "Rapport 1 publisert", detail: reportPublished ? "Tilgjengelig i Dokumenter" : "Avventer publisering", state: reportPublished ? "done" : actualProgress?.report_approved ? "current" : "pending" },
  ];
  const phaseTwo: Milestone[] = [
    ...(oralFollowup ? [{ title: "Muntlig kundeaksept", detail: oralDateLabel || "Registrert", state: "done" as const }] : []),
    { title: workName + " gjennomført", detail: actualDateLabel(actualWork?.completed_on) || (completionReportPublished ? "Dokumentert i rapport" : "Avventer utførelse"), state: actualWorkLabel || completionReportPublished ? "done" : "current" },
    { title: "Rapport 2 – utførelsesrapport", detail: completionReportPublished ? "Publisert og tilgjengelig" : actualWorkLabel ? "Avventer sluttdokumentasjon" : "Etter gjennomføring", state: completionReportPublished ? "done" : actualWorkLabel ? "current" : "pending" },
  ];
  const renderFactualPhase = (number: number, heading: string, milestones: Milestone[]) => {
    const done = milestones.filter(item => item.state === "done").length;
    return (
      <section data-testid={`actual-progress-phase-${number}`} className="min-w-0 p-4">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><p className={`text-[9px] font-black uppercase tracking-[0.15em] ${number === 1 ? "text-slate-500" : "text-amber-400"}`}>Fase {number} · {heading}</p><h3 className="mt-1 text-sm font-black text-white">{number === 1 ? "Undersøkelse og rapport" : workName + " og dokumentasjon"}</h3></div>
          <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-300">{done === milestones.length ? "Fullført" : `${done} av ${milestones.length}`}</span>
        </div>
        <ol className="grid gap-y-4" style={{gridTemplateColumns: `repeat(${Math.min(milestones.length, 5)}, minmax(0, 1fr))`}}>
          {milestones.map((item, index) => (
            <li key={item.title} className="relative min-w-0 px-1 text-center">
              {index < milestones.length - 1 && <div aria-hidden="true" className={`absolute left-1/2 right-[-50%] top-[18px] h-px ${item.state === "done" && milestones[index+1].state === "done" ? "bg-emerald-500/60" : "bg-slate-700"}`}/>}
              <div className={`relative z-10 mx-auto grid h-9 w-9 place-items-center rounded-full border ${item.state === "done" ? "border-emerald-500/40 bg-[#123329] text-emerald-300" : item.state === "current" ? "border-amber-400/50 bg-[#362b16] text-amber-300" : "border-slate-700 bg-slate-900 text-slate-500"}`}>
                {item.state === "done" ? <CheckCircle2 className="h-4 w-4"/> : item.state === "current" ? <Clock3 className="h-4 w-4"/> : <span className="text-xs">{index+1}</span>}
              </div>
              <p className={`mt-2 break-words text-[10px] font-bold ${item.state === "done" ? "text-emerald-300" : item.state === "current" ? "text-amber-200" : "text-slate-500"}`}>{item.title}</p>
              <p className="mt-1 break-words text-[10px] leading-4 text-slate-400">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  };

  const simplifiedBusinessOrder =
    simpleOrderView?.inquiryId === Number(inq.id) &&
    simpleOrderView.simplified === true;
  const currentFollowupHeadline = followupOfferAccepted && customerStartDateApproved ? "Utbedring avtalt"
    : followupOfferAccepted ? "Bekreft oppstartsdato"
    : followupOfferReady ? "Nytt tilbud på utbedring er klart"
    : followupOfferRejected ? "Tilbud på videre utbedring er avslått"
    : followupUnderPreparation ? "Vi utarbeider et tilbud på varig utbedring"
    : customerNextStep?.title || "Rapporten er klar";
  const currentFollowupDescription = followupOfferAccepted && customerStartDateApproved
    ? "Oppstartsdato og varighet er bekreftet. Åpne arbeidsavtalen og kontroller hvem som skal signere."
    : followupOfferAccepted
    ? "Prosjektansvarlig har valgt oppstartsdato for utbedringsarbeidet. Kontroller datoen og forventet varighet, og bekreft at opplysningene stemmer. Deretter går du videre til arbeidsavtalen."
    : followupOfferReady
    ? "Et nytt tilbud er publisert. Du kan se priser og vilkår og svare under Tilbud og avtaler."
    : followupOfferRejected
    ? "Svaret ditt er registrert. Rapporten fra lekkasjesøket er fortsatt tilgjengelig."
    : followupUnderPreparation
    ? "Lekkasjesøket er gjennomført og Rapport 1 er publisert. Vi utarbeider videre tilbud basert på funnene."
    : customerNextStep?.message || "Lekkasjesøket er gjennomført og Rapport 1 er publisert. Vi oppdaterer saken når videre oppfølging er avklart.";




  if (
    !reportPublished &&
    (
      String(inq.stage || "").toLowerCase() === "digital_befaring" ||
      isInitialFieldFlow
    ) &&
    showPreinspectionForm
  ) {
    return (
      <div className="min-h-screen bg-[#06101d] text-white">
        <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#06101d]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between px-4 py-4 md:px-8">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Taklekkasjevakten" className="h-11 w-auto" />
              <div className="hidden sm:block">
                <p className="text-sm font-black tracking-wide">TAKLEKKASJEVAKTEN</p>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-400">
                  Kundeportal
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPreinspectionForm(false);
                setCustomerPortalView("overview");
              }}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Tilbake til dashboard
            </button>
          </div>
        </header>
      {previewMode&&previewInquiryId&&!location.hash.startsWith('#perun-preview-')&&<PerunAdminLink key={previewInquiryId} inquiry={previewInquiryId}/>}
      {!previewMode&&<div className="mx-auto max-w-[1440px] px-4 md:px-8"><PortalSwitch /></div>}

        <main className="mx-auto max-w-[1240px] px-4 py-6 md:px-8">
          <div className="mb-5 rounded-3xl border border-slate-800 bg-gradient-to-r from-[#0a1a2d] to-[#081522] p-5 md:p-6">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-400">
              {isInitialFieldFlow
                ? `Før ${initialServiceLabelLower} · Sak #${inq.id}`
                : `Før digital befaring · Sak #${inq.id}`}
            </p>
            <h1 className="mt-2 text-2xl font-black md:text-3xl">
              Opplysninger om saken
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Fyll ut det du kjenner til. Du kan lagre utkast underveis og fortsette senere.
            </p>
          </div>

          <section id="customer-documents" className="scroll-mt-24 bg-[#0b0f17] border border-emerald-500/30 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setShowPreinspectionForm(false)}
                    className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 transition hover:text-slate-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Tilbake til dashboard
                  </button>

                  <h3 className="font-extrabold text-lg text-white">
                    {isInitialFieldFlow
                      ? `Opplysninger før ${initialServiceLabelLower}`
                      : "Opplysninger før digital befaring"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    {isInitialFieldFlow
                      ? `Gi teamet et best mulig grunnlag før ${initialServiceLabelLower}. Du kan laste opp bilder, rapporter og annen dokumentasjon som er relevant for besøket.`
                      : "Gi prosjektansvarlig et best mulig grunnlag før den digitale vurderingen. Du kan lagre underveis og sende inn når du er ferdig."}
                  </p>
                </div>
              </div>

              {preinspection?.submitted_at && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Sendt inn
                </span>
              )}
            </div>

            {preinspectionError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300">
                {preinspectionError}
              </div>
            )}

            {preinspectionMessage && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-xs text-emerald-300">
                {preinspectionMessage}
              </div>
            )}

            {loadingPreinspection ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                Henter skjema...
              </div>
            ) : (
              <div className="space-y-7">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-white mb-1.5">
                      Hva er problemet? *
                    </label>
                    <textarea
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="Beskriv hva du opplever, hvor problemet er og hvordan det viser seg..."
                      className="w-full min-h-[140px] bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white leading-6 outline-none focus:border-emerald-500 resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Når oppstod problemet?
                      </label>
                      <input
                        type="date"
                        value={problemStartedDate}
                        onChange={(e) => setProblemStartedDate(e.target.value)}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Når ble problemet oppdaget?
                      </label>
                      <input
                        type="date"
                        value={problemDiscoveredDate}
                        onChange={(e) => setProblemDiscoveredDate(e.target.value)}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  <FileUploadBox
                    title="Bilder av problemet"
                    description="Last gjerne opp oversiktsbilder og nærbilder."
                    category="photo"
                    files={filesForCategory("photo")}
                    uploading={uploadingCategory === "photo"}
                    feedback={uploadFeedback["photo"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                    onFiles={(files) =>
                      uploadPreinspectionFiles("photo", files)
                    }
                    icon={<ImagePlus className="w-4 h-4" />}
                  />
                </div>

                <QuestionSection
                  title="Forsikring"
                  icon={<ShieldCheck className="w-4 h-4 text-amber-400" />}
                  question="Har det vært en forsikringssak knyttet til problemet eller bygningsdelen?"
                  value={insuranceCase}
                  onChange={setInsuranceCase}
                >
                  {insuranceCase === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={insuranceDetails}
                        onChange={(e) => setInsuranceDetails(e.target.value)}
                        placeholder="Beskriv forsikringssaken, eventuelt skadenummer og hva som ble vurdert..."
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-y"
                      />
                      <FileUploadBox
                        title="Forsikringsdokumenter"
                        description="Takst, skadebrev, korrespondanse eller annen dokumentasjon."
                        category="insurance"
                        files={filesForCategory("insurance")}
                        uploading={uploadingCategory === "insurance"}
                    feedback={uploadFeedback["insurance"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("insurance", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Andre selskaper"
                  icon={<Building2 className="w-4 h-4 text-blue-400" />}
                  question="Har andre selskaper, håndverkere eller fagpersoner vært involvert?"
                  value={otherCompaniesInvolved}
                  onChange={setOtherCompaniesInvolved}
                >
                  {otherCompaniesInvolved === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={otherCompaniesDetails}
                        onChange={(e) => setOtherCompaniesDetails(e.target.value)}
                        placeholder="Hvem var involvert, når og hva gjorde eller vurderte de?"
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500 resize-y"
                      />
                      <FileUploadBox
                        title="Dokumenter fra andre aktører"
                        description="Rapporter, fakturaer, e-poster, tilbud eller annen dokumentasjon."
                        category="other_company"
                        files={filesForCategory("other_company")}
                        uploading={uploadingCategory === "other_company"}
                    feedback={uploadFeedback["other_company"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("other_company", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Arbeid på boligen / eiendommen"
                  icon={<Hammer className="w-4 h-4 text-purple-400" />}
                  question="Har det blitt utført arbeid på boligen eller eiendommen siden kjøp/overtakelse?"
                  value={workSinceTakeover}
                  onChange={setWorkSinceTakeover}
                >
                  {workSinceTakeover === "yes" && (
                    <div className="space-y-4 mt-4">
                      <textarea
                        value={workDescription}
                        onChange={(e) => setWorkDescription(e.target.value)}
                        placeholder="Beskriv hvilket arbeid som er utført, når det ble gjort og på hvilken del av bygget..."
                        className="w-full min-h-[110px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-purple-500 resize-y"
                      />

                      <InlineYesNo
                        label="Ble arbeidet utført av fagfolk?"
                        value={workPerformedByProfessionals}
                        onChange={setWorkPerformedByProfessionals}
                      />

                      {workPerformedByProfessionals === "yes" && (
                        <FileUploadBox
                          title="Dokumentasjon fra fagfolk"
                          description="Faktura, kontrakt, samsvarserklæring, FDV eller lignende."
                          category="professional_work"
                          files={filesForCategory("professional_work")}
                          uploading={uploadingCategory === "professional_work"}
                    feedback={uploadFeedback["professional_work"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                          onFiles={(files) =>
                            uploadPreinspectionFiles("professional_work", files)
                          }
                          icon={<FileCheck2 className="w-4 h-4" />}
                        />
                      )}

                      <InlineYesNo
                        label="Har du selv utført fagmessig arbeid?"
                        value={selfPerformedWork}
                        onChange={setSelfPerformedWork}
                      />

                      <FileUploadBox
                        title="Dokumentasjon / bilder av tidligere arbeid"
                        description="Bilder, beskrivelser, fakturaer eller annen dokumentasjon."
                        category="previous_work"
                        files={filesForCategory("previous_work")}
                        uploading={uploadingCategory === "previous_work"}
                    feedback={uploadFeedback["previous_work"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("previous_work", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Byggesak"
                  icon={<FileText className="w-4 h-4 text-cyan-400" />}
                  question="Har det blitt søkt om tiltak i forbindelse med byggesak?"
                  value={buildingApplication}
                  onChange={setBuildingApplication}
                >
                  {buildingApplication === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={buildingApplicationDetails}
                        onChange={(e) =>
                          setBuildingApplicationDetails(e.target.value)
                        }
                        placeholder="Beskriv tiltaket, kommunen/saksnummeret dersom kjent og hva søknaden gjaldt..."
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-cyan-500 resize-y"
                      />
                      <FileUploadBox
                        title="Byggesaksdokumenter"
                        description="Vedtak, søknader, tegninger eller annen kommunal dokumentasjon."
                        category="building_case"
                        files={filesForCategory("building_case")}
                        uploading={uploadingCategory === "building_case"}
                    feedback={uploadFeedback["building_case"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("building_case", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-white">
                      Vedlikehold og kontroll
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Oppgi når det sist ble utført vedlikehold, kontroll eller reparasjon.
                    </p>
                  </div>

                  <input
                    type="date"
                    value={lastMaintenanceDate}
                    onChange={(e) => setLastMaintenanceDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    className="w-full sm:w-72 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                  />

                  <textarea
                    value={lastMaintenanceDetails}
                    onChange={(e) => setLastMaintenanceDetails(e.target.value)}
                    placeholder="Hva ble kontrollert, vedlikeholdt eller reparert, og hvem utførte arbeidet?"
                    className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 resize-y"
                  />

                  <FileUploadBox
                    title="Vedlikeholdsdokumentasjon"
                    description="Servicehistorikk, fakturaer, kontrollrapporter eller bilder."
                    category="maintenance"
                    files={filesForCategory("maintenance")}
                    uploading={uploadingCategory === "maintenance"}
                    feedback={uploadFeedback["maintenance"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                    onFiles={(files) =>
                      uploadPreinspectionFiles("maintenance", files)
                    }
                    icon={<Paperclip className="w-4 h-4" />}
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-white mb-1.5">
                    Er det noe annet prosjektansvarlig bør vite?
                  </label>
                  <textarea
                    value={additionalInformation}
                    onChange={(e) => setAdditionalInformation(e.target.value)}
                    placeholder="Andre opplysninger som kan være relevante før den digitale befaringen..."
                    className="w-full min-h-[120px] bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white leading-6 outline-none focus:border-emerald-500 resize-y"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:justify-end border-t border-slate-800 pt-5">
                  <button
                    type="button"
                    onClick={() => savePreinspection(false)}
                    disabled={savingPreinspection}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingPreinspection ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Lagre utkast
                  </button>

                  <button
                    type="button"
                    onClick={() => savePreinspection(true)}
                    disabled={savingPreinspection || !problemDescription.trim()}
                    className="px-5 py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingPreinspection ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                    Send inn opplysninger
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06101d] text-white">
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#06101d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Taklekkasjevakten"
              className="h-11 w-auto object-contain shrink-0"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-black tracking-wide">TAKLEKKASJEVAKTEN</p>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-400">
                Perun AS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Kontakt og styretilgang i toppbaren */}
            <details className="group relative">
              <summary
                className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-3 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/10 [&::-webkit-details-marker]:hidden"
                aria-label="Vis prosjektansvarlig"
              >
                <PhoneCall className="h-4 w-4" />
                <span className="hidden sm:inline">Kontakt din prosjektansvarlig</span>
              </summary>

              <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-700 bg-[#111d2c] p-4 shadow-2xl">
                <p className="text-[10px] font-black uppercase tracking-wide text-amber-300">
                  Prosjektansvarlig
                </p>
                <p className="mt-2 text-sm font-bold text-white">
                  {String(projectManagerContact?.name || "Ikke oppgitt")}
                </p>

                {(() => {
                  const phone = String(projectManagerContact?.phone || "").trim();
                  return /^\+?[0-9\s-]{6,20}$/.test(phone) ? (
                    <a
                      href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                      className="mt-3 flex items-center gap-2 text-xs font-semibold text-amber-200 hover:underline"
                    >
                      <PhoneCall className="h-4 w-4" />
                      {phone}
                    </a>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      Telefon ikke tilgjengelig
                    </p>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => {
                    setBoardViewOpen(false);
                    openCustomerPortalView("messages");
                  }}
                  className="mt-4 w-full rounded-lg bg-amber-400 px-3 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300"
                >
                  Send melding
                </button>
              </div>
            </details>

            <button
              type="button"
              onClick={() => setBoardViewOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.06] px-3 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
              title="Personer og tilganger"
              aria-label="Personer og tilganger"
            >
              <UsersRound className="h-4 w-4" />
              <span className="hidden sm:inline">Personer og tilganger</span>
            </button>

            {/* TLV_CUSTOMER_ACCOUNT_HEADER_V1 */}
            <CustomerAccountSwitcher
              inquiryId={Number(inq.id)}
              endpoint={apiUrl("/customer_accounts.php")}
              previewMode={previewMode}
              currentAccountName={String(inq.customer_name || "")}
              placement="header"
              onOpenBusinessPreview={
                previewMode &&
                onOpenBusinessPreview &&
                Number(inq.customer_id) > 0
                  ? () => onOpenBusinessPreview(Number(inq.customer_id))
                  : undefined
              }
            />


{previewMode && onBackToMain ? (
              <button
                type="button"
                onClick={onBackToMain}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-slate-600 hover:text-white"
              >
                Tilbake til admin
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const session_token=localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY);
                  localStorage.removeItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY);
                  if(session_token)void fetch(apiUrl("/customer_portal_access.php"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout",session_token})}).catch(()=>{});
                  setIsLoggedIn(false);
                  setAccessCode("");
                }}
                className="grid h-10 w-10 place-items-center rounded-full border border-slate-700 bg-slate-900 text-xs font-black text-slate-200"
                title="Logg ut"
                aria-label="Logg ut"
              >
                {String(inq.customer_name || "K")
                  .trim()
                  .split(/\s+/)
                  .map((x: string) => x[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </button>
            )}
          </div>
        </div>
      </header>
      {previewMode&&previewInquiryId&&!location.hash.startsWith('#perun-preview-')&&<PerunAdminLink key={previewInquiryId} inquiry={previewInquiryId}/>}
      {!previewMode&&<div className="mx-auto max-w-[1440px] px-4 md:px-8"><PortalSwitch /></div>}


<div className="border-b border-slate-800/70 bg-[#071321]">
  <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-3 py-3 sm:px-6 lg:pl-[230px] lg:pr-10">

    <nav className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto" aria-label="Kundemeny">
            {[
              { key: "overview" as const, label: "Oversikt", icon: Home },
              { key: "offers" as const, label: "Tilbud og avtaler", icon: ShieldCheck },
              { key: "schedule" as const, label: "Avtalt service", icon: CalendarCheck },
              { key: "documents" as const, label: "Dokumenter", icon: Paperclip },
              { key: "photos" as const, label: "Bilder", icon: ImagePlus },
              { key: "messages" as const, label: "Meldinger", icon: Mail },
            ].map(({ key, label, icon: Icon }) => {
              const active = customerPortalView === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => { setBoardViewOpen(false); openCustomerPortalView(key); }}
                  className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? "border border-amber-500/15 bg-amber-500/10 text-amber-300"
                      : key === "messages" && customerUnreadMessages > 0
                      ? "border border-amber-500/20 bg-amber-500/[0.04] text-slate-200 hover:bg-amber-500/[0.08]"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        key === "messages" && customerUnreadMessages > 0
                          ? "text-[#F5B800]"
                          : ""
                      }`}
                    />
                    {label}
                  </span>

                  {key === "messages" && customerUnreadMessages > 0 && (
                    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#F5B800] px-1.5 py-0.5 text-[9px] font-black text-slate-950">
                      {customerUnreadMessages > 9 ? "9+" : customerUnreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
<CustomerMyCases
  inquiryId={Number(inq.id)}
  previewMode={previewMode}
  onPreviewCase={onPreviewCase}
/>
  </div>
</div>
<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[190px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-73px)] border-r border-slate-800/80 bg-[#071321] px-3 py-6 lg:block">




                    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
            <p className="text-xs font-black">Trenger du hjelp?</p>
            <p className="mt-1 text-[10px] text-slate-500">Ring oss gjerne</p>
            <a
              href="tel:92029090"
              className="mt-3 block text-sm font-black text-amber-400"
            >
              92 02 90 90
            </a>
          </div>

          {/* TLV_SIDEBAR_SERVICES_V1 */}
          <section
            aria-label="Våre tjenester"
            className="mt-8 min-w-0 border-t border-slate-800 pt-5"
          >
            <p className="mb-3 px-1 text-[10px] font-black uppercase tracking-wider text-amber-400">
              Våre tjenester
            </p>

            {(() => {
              const portalServices = [
              {
                image: "/service-lekkasjesok.jpg",
                title: "Lekkasjesøk & Service Tak",
                badge: "Kjernetjeneste",
                shortDesc:
                  "Vårt spesialteam rykker ut, lokaliserer den eksakte lekkasjekilden på takflaten og utfører reparasjon på stedet.",
                highlights: [
                  "Søker kilde fra over- & underside",
                  "Midlertidig tetting på stedet",
                  "Forsikrings- & tilstandsrapport",
                ],
                imagePosition: "center 28%",
              },
              {
                image: "/service-takkontroll.jpg",
                title: "Takkontroll og Inspeksjon",
                badge: "Forebyggende",
                shortDesc:
                  "Regelmessig inspeksjon for å opprettholde garantier og forlenge takets levetid.",
                highlights: [
                  "Gjennomgang av beslag & sluk",
                  "Opprettholder garantier",
                  "Avdekker slitasje tidlig",
                ],
                imagePosition: "center 42%",
              },
              {
                image: "/service-vedlikehold.jpg",
                title: "Vedlikeholdsavtaler Tak",
                badge: "Langsiktig trygghet",
                shortDesc:
                  "Skreddersydde avtaler med årlig sjekk, takrennevask og utskifting av skadd stein.",
                highlights: [
                  "Vask & rense av takrenner",
                  "Bytte av skadde takstein",
                  "Skreddersydd for eiendommen",
                ],
                imagePosition: "center 48%",
              },
              {
                image: "/service-flatt-tak.jpg",
                title: "Flatt tak & Membran",
                badge: "Spesialistfag",
                shortDesc:
                  "Profesjonell feilsøking, legging og tetting av flate tak med kvalitetssikring av fall.",
                highlights: [
                  "Sikrer minst 2% fall & drenering",
                  "Testing før overlevering",
                  "Næringsbygg & bolig",
                ],
                imagePosition: "center 48%",
              },
              {
                image: "/service-terrasse.jpg",
                title: "Terrasser / Takterrasser",
                badge: "Uteområde",
                shortDesc:
                  "Tetting av fuktinnsig, membranarbeid og konstruksjonsfeil på terrasser og balkonger.",
                highlights: [
                  "Tetting mot fasade & overganger",
                  "Membran & konstruksjonsfeil",
                  "Varig & estetisk resultat",
                ],
                imagePosition: "center 50%",
              },
              {
                image: "/service-takfornying.jpg",
                title: "Takfornying",
                badge: "Estetisk & Teknisk",
                shortDesc:
                  "Helhetlig fornying av betongtakstein og metalltak for forlenget levetid.",
                highlights: [
                  "Fornyer betongstein & metall",
                  "Grundig teknisk kontroll",
                  "Forlenger takets levetid",
                ],
                imagePosition: "center 42%",
              },
            ];

              const page = serviceSlide % 2;

              const visibleServices = portalServices.slice(
                page * 3,
                page * 3 + 3
              );

              return (
                <div className="space-y-3">
                  {visibleServices.map((service) => (
                    <article
                      key={service.title}
                      className="min-w-0 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/70"
                    >
                      <div className="relative h-24 overflow-hidden">
                        <img
                          src={service.image}
                          alt={service.title}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: service.imagePosition }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent" />

                        <span className="absolute bottom-2 left-2 right-2 text-[9px] font-bold text-amber-300">
                          {service.badge}
                        </span>
                      </div>

                      <div className="space-y-1.5 p-3">
                        <h3 className="break-words text-[11px] font-black leading-4 text-white">
                          {service.title}
                        </h3>

                        <p className="line-clamp-2 text-[10px] leading-4 text-slate-400">
                          {service.shortDesc}
                        </p>
                      </div>
                    </article>
                  ))}

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <span className="text-[10px] text-slate-400">
                      Side {page + 1} av 2
                    </span>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setServiceSlide(prev => (prev + 1) % 2)}
                        aria-label="Forrige tjenester"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceSlide(prev => (prev + 1) % 2)}
                        aria-label="Neste tjenester"
                        className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </section>


        </aside>

        <main className="space-y-8 px-4 py-6 md:px-7 lg:px-10">
        {boardViewOpen && (
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Personer og tilganger"
            className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
          >
            <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0d1929] p-5 shadow-2xl sm:p-8">
              <button
                type="button"
                onClick={() => setBoardViewOpen(false)}
                aria-label="Lukk invitasjonsvindu"
                className="absolute right-4 top-4 rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Lukk
              </button>
            <div>
              <h1 className="text-2xl font-black text-white">
                Personer og tilganger
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Se registrerte personer, legg til kontaktpersoner
                og administrer tilgangene til oppdraget.
              </p>
            </div>

            <CustomerBoardAccess
              inquiryId={Number(inq.id)}
              sessionToken={window.localStorage.getItem(
                CUSTOMER_PORTAL_SESSION_STORAGE_KEY
              ) || ""}
              boardEndpoint={apiUrl("/customer_board_candidates.php")}
              membersEndpoint={apiUrl("/customer_case_members.php")}
              previewMode={previewMode}
              embedded
            />
                      </div>
          </section>
        )}

        <div className="contents">
        

          {customerPortalView !== "overview" && (
            <section className="rounded-3xl border border-slate-800 bg-[#0b0f17] p-6 shadow-xl md:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-400">
                    Kundeportal · Sak #{inq.id}
                  </p>
                  <h1 className="mt-2 text-2xl font-black text-white">
                    {customerPortalView === "report"
                      ? "Rapport"
                      : customerPortalView === "offers"
                      ? "Tilbud og avtaler"
                      : customerPortalView === "schedule"
                      ? "Avtalt service"
                      : customerPortalView === "documents"
                      ? "Dokumenter"
                      : customerPortalView === "photos"
                      ? "Bilder"
                      : "Meldinger"}
                  </h1>
                  <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-400">
                    {customerPortalView === "report"
                      ? "Rapporter og faglig dokumentasjon som er publisert i saken."
                      : customerPortalView === "offers"
                      ? "Bekreft oppstartsdato, administrer signatarer og se tilbud og avtaledokumenter."
                      : customerPortalView === "schedule"
                      ? "Gjeldende avtale, tidspunkt og status for oppdraget."
                      : customerPortalView === "documents"
                      ? "Dokumenter, vedlegg og rapporter som tilhører saken."
                      : customerPortalView === "photos"
                      ? "Bilder som Taklekkasjevakten har delt fra denne saken."
                      : "All kommunikasjon med prosjektansvarlig samlet på ett sted."}
                  </p>
                </div>

                {customerPortalView === "messages" && (
                  <button
                    type="button"
                    onClick={openMessageComposer}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#F5B800] px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-amber-400"
                  >
                    <Send className="h-4 w-4" />
                    Ny melding
                  </button>
                )}
              </div>

              {customerPortalView === "report" && (
                <div className="mt-6 space-y-4">
                  {reportPublished ? (
                    <>
                      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                              <FileCheck2 className="h-5 w-5 text-emerald-300" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-white">{customerReportLabel}</p>
                              <p className="mt-1 text-[11px] text-slate-400">
                                Publisert {reportPublishedDate || "og tilgjengelig nå"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleDownloadReport}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-black text-emerald-200"
                          >
                            <Download className="h-4 w-4" />
                            Åpne PDF
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {digitalReportSections.map((section) => (
                          <article
                            key={`portal-report-${section.number}-${section.title}`}
                            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/55"
                          >
                            <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-900/45 px-4 py-3">
                              <span className="grid h-7 w-7 place-items-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-[10px] font-black text-amber-300">
                                {section.number}
                              </span>
                              <h3 className="text-xs font-extrabold text-white md:text-sm">
                                {section.title}
                              </h3>
                            </div>
                            <div className="p-4 md:p-5">
                              <DigitalReportBody body={section.body} />
                            </div>
                          </article>
                        ))}
                      </div>

                      {completionReportPublished && (
                        <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/[0.05] p-5">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-sm font-black text-white">Rapport 2 – etter utbedring</p>
                              <p className="mt-1 text-[11px] text-slate-400">
                                Publisert {completionReportPublishedDate || "og tilgjengelig nå"}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={handleDownloadCompletionReport}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-black text-cyan-200"
                            >
                              <Download className="h-4 w-4" />
                              Åpne Rapport 2
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/55 p-8 text-center">
                      <FileText className="mx-auto h-8 w-8 text-slate-700" />
                      <p className="mt-3 text-sm font-black text-white">Rapporten er ikke klar ennå</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Rapporten blir tilgjengelig her når den er ferdig og kvalitetssikret.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {customerPortalView === "offers" && (
                <div className="mt-6 space-y-5">
                  <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                    {([ ["current", "Til svar"], ["accepted", "Akseptert"], ["declined", "Avslått"], ["history", "Historikk"], ["appointments", "Avtaler og oppdrag"] ] as const).map(([key, label]) => (
                      <button key={key} type="button" onClick={() => setOffersTab(key)} className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${offersTab === key ? "border-amber-500/50 bg-amber-500/10 text-amber-200" : "border-slate-700 bg-slate-950/55 text-slate-400 hover:text-white"}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                  {(oralInitial || oralFollowup) && (offersTab === "accepted" || offersTab === "appointments") && (
                    <section className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                      <div className="flex items-center gap-3"><PhoneCall className="h-5 w-5 text-emerald-300"/><div><h3 className="text-sm font-black text-white">Muntlig kundeaksept</h3><p className="mt-1 text-xs text-slate-300">{oralScope === "lekkasjesok_og_service" ? "Lekkasjesøk og service" : oralInitial ? "Lekkasjesøk" : workName}{oralDateLabel ? " · "+oralDateLabel : ""}</p></div></div>
                      <p className="mt-3 text-xs text-slate-400">Aksept er registrert av prosjektansvarlig. Dette er ikke et digitalt signert tilbud eller en arbeidsavtale.</p>
                      {actualWorkLabel && <p className="mt-2 text-xs font-bold text-emerald-300">{actualWorkLabel}</p>}
                    </section>
                  )}
                  {offerError && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">{offerError}</div>}
                  {offerMessage && <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">{offerMessage}</div>}
                  {offersTab === "appointments" && !skipAgreementForWork && acceptedDirectFixedOffer && !followupOfferAccepted && (
                    <CustomerAgreementSchedule
                      inquiryId={Number(inq.id)}
                      sessionToken={previewMode ? "" : (window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || "")}
                      endpoint={apiUrl("/customer_agreement_schedule.php")}
                      previewMode={previewMode}
                      hideWhenEmpty
                      onAgreementCreated={() => setAgreementSignerRefresh(n => n + 1)}
                      onStatusChange={() => setAgreementSignerRefresh(n => n + 1)}
                      onPendingChange={setCustomerStartDatePending}
                      onApprovalChange={setCustomerStartDateApproved}
                      onSimplifiedChange={(simplified) =>
                        setSimpleOrderView({
                          inquiryId: Number(inq.id),
                          simplified
                        })
                      }
                      onOpenAgreement={() => setAgreementPdfOpen(true)}
                    />
                  )}
                  {offersTab === "appointments" ? (
                    followupSchedule ? (
                      <div className="rounded-2xl border border-slate-700 bg-slate-950/55 p-5">
                        <h3 className="text-sm font-bold text-white">{originalWorkLabel}</h3>
                        <p className="mt-2 text-xs text-slate-300">{originalWorkFinished ? "Gjennomført" : "Registrert avtale"} · {formatBookingDate(followupSchedule.schedule_date)} kl. {String(followupSchedule.start_time || "").slice(0,5)}</p>
                        <p className="mt-2 text-xs text-slate-500">{originalWorkFinished ? "Tidligere oppdrag er bevart i sakshistorikken." : "Gjeldende avtale og planlegging."}</p>
                      </div>
                    ) : <p className="rounded-2xl border border-slate-800 p-6 text-sm text-slate-400">Ingen registrerte avtaler.</p>
                  ) : (
                    <div className="space-y-5">
                      {offersTab === "current" && pendingOfferExpired && !offers.some(item => item.status === "publisert" && !offerExpired(item)) && (
                        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-5">
                          <h3 className="text-sm font-black text-white">Tidligere tilbud er utløpt</h3>
                          <p className="mt-2 text-xs text-slate-400">Kontakt oss for et oppdatert tilbud eller be om nytt tidspunkt.</p>
                          {newTimeRequestError && <p className="mt-2 text-xs text-red-300">{newTimeRequestError}</p>}
                          {newTimeRequestSent ? <p className="mt-3 text-xs text-emerald-300">Forespørselen er registrert.</p> : <button type="button" onClick={requestNewTime} disabled={requestingNewTime} className="mt-3 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-50">{requestingNewTime ? "Sender…" : "Be om nytt tidspunkt"}</button>}
                        </div>
                      )}
                      {offers.filter(offerInSelectedTab).length === 0 ? (
                        <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-8 text-center">
                          <ShieldCheck className="mx-auto h-8 w-8 text-slate-600" />
                          <p className="mt-3 text-sm font-black">{offersTab === "history" ? "Ingen tidligere avtaler" : "Ingen åpne tilbud akkurat nå"}</p>
                          <p className="mt-2 text-xs text-slate-400">Publiserte tilbud vises her når de er tilgjengelige.</p>
                        </div>
                      ) : offers.filter(offerInSelectedTab).map(item => {
                        const isOpen = item.status === "publisert" && !offerExpired(item);
                        const isFollowup = item.offer_context === "followup";
                        const expanded = isOpen || (followupOfferAccepted && item.id === newestFollowupOffer?.id && item.status === "akseptert") || expandedOfferId === item.id;
                        const fixed = String(item.pricing_mode || "").toLowerCase() === "fixed";
                        const fixedPrice = formatOfferAmount(item.fixed_price ?? item.calculated_ex_vat);
                        const incPrice = formatOfferAmount(item.calculated_inc_vat);
                        return (
                          <article key={`offer-design-${item.id}`} className={`overflow-hidden rounded-3xl border shadow-xl ${isOpen ? "border-amber-500/35 bg-[#0b1422]" : "border-slate-700 bg-[#0b1422]"}`}>
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 p-5 md:p-7">
                              <div className="min-w-0 flex-1">
                                <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black ${isOpen ? "bg-emerald-400 text-slate-950" : "bg-slate-800 text-slate-200"}`}>{isOpen ? (item.revision_parent_offer_id ? "Revidert tilbud – kan aksepteres" : "Tilbud – kan aksepteres") : item.status === "akseptert" ? "Akseptert tilbud" : ["avvist", "avslatt"].includes(item.status) ? "Avslått tilbud" : offerExpired(item) ? "Utløpt tilbud" : "Tidligere tilbud"}</span>
                                <h2 className="mt-3 text-xl font-black leading-tight md:text-2xl">{item.title || (isFollowup ? "Tilbud på videre utbedring" : getServiceLabel(item.service))}</h2>
                                <p className="mt-2 text-xs leading-6 text-slate-400">{isFollowup ? "Et nytt tilbud om videre utbedring. Den opprinnelige avtalen og rapporten er bevart." : "Gjennomgå pris, arbeidsbeskrivelse og avtalte vilkår."}</p>
                              </div>
                              <div className="text-left text-xs text-slate-400 md:text-right">
                                {item.offer_number && <p className="font-black text-slate-200">{item.offer_number}</p>}
                                {item.published_at && <p className="mt-1">Publisert {new Date(String(item.published_at).replace(" ", "T")).toLocaleDateString("nb-NO")}</p>}
                                {item.expires_at && <p className="mt-1">Gyldig til {new Date(String(item.expires_at).replace(" ", "T")).toLocaleDateString("nb-NO")}</p>}
                              </div>
                            </div>
                            {!isOpen && <button type="button" className="flex w-full items-center justify-between px-5 py-3 text-left text-xs font-bold text-cyan-200 hover:bg-white/5" onClick={() => setExpandedOfferId(expanded ? null : item.id)}>{expanded ? "Skjul detaljer" : "Vis tidligere tilbud og vilkår"}<ChevronRight className={`h-4 w-4 ${expanded ? "rotate-90" : ""}`} /></button>}
                            {expanded && <>
                              <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)] md:p-7">
                                <div className="space-y-5">
                                  <div className="rounded-2xl border border-slate-700/70 bg-slate-950/40 p-5">
                                    <div className="flex items-center gap-2 text-sm font-black"><ClipboardList className="h-5 w-5 text-amber-400" /> Beskrivelse av arbeidet</div>
                                    <div className="mt-5 border-t border-white/10 pt-3"><OfferDescriptionDocument value={item.description} /></div>
                                  </div>
                                  {item.material_note?.trim() && <div className="rounded-2xl border border-slate-700/70 bg-slate-950/40 p-5"><p className="flex items-center gap-2 text-sm font-black"><Hammer className="h-4 w-4 text-amber-400" /> Materialer og tillegg</p><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-300">{item.material_note}</p></div>}
                                  {item.terms?.trim() && <div className="rounded-2xl border border-slate-700/70 bg-slate-950/40 p-5"><p className="flex items-center gap-2 text-sm font-black"><ShieldCheck className="h-4 w-4 text-amber-400" /> Betingelser</p><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-300">{item.terms}</p></div>}
                                  {item.pdf_url && <a href={apiAssetUrl(item.pdf_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-3 text-xs font-black text-cyan-100 hover:bg-cyan-500/20"><Download className="h-4 w-4" /> Åpne tilbud som PDF</a>}
                                </div>
                                <div className="space-y-4">
                                  {propertyImage?.image_url && <img src={propertyImage.image_url} alt="Eiendommen tilbudet gjelder" className="h-44 w-full rounded-2xl border border-slate-700 object-cover" />}
                                  <div className="rounded-2xl border border-slate-700 bg-[#0d2034] p-5">
                                    <p className="flex items-center gap-2 text-sm font-black"><FileText className="h-5 w-5 text-amber-400" /> Prisoversikt</p>
                                    {fixed && fixedPrice ? <>
                                      {Array.isArray(item.price_breakdown) && item.price_breakdown.length > 0 && (
                                        <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
                                          <div className="border-b border-white/10 bg-white/[0.06] px-3 py-2 text-[10px] font-black uppercase tracking-wider text-amber-300">Prisspesifikasjon – fordelt fastpris</div>
                                          <div className="divide-y divide-white/10 px-3">
                                            {item.price_breakdown.map(row => (
                                              <div key={row.category} className="flex items-start justify-between gap-3 py-2.5 text-[11px]">
                                                <span className="text-slate-300">{row.label}</span>
                                                <strong className="shrink-0 text-right tabular-nums text-slate-100">kr {formatOfferAmount(row.amount_ex_vat)},-</strong>
                                              </div>
                                            ))}
                                          </div>
                                          <p className="border-t border-white/10 px-3 py-2 text-[10px] leading-4 text-slate-400">Fordeling av avtalt fastpris per kalkylekategori, som i tilbuds-PDF-en.</p>
                                        </div>
                                      )}
                                      <p className="mt-5 text-[11px] text-slate-400">Fastpris eks. mva.</p><p className="mt-1 text-2xl font-black text-emerald-300">kr {fixedPrice},-</p>{incPrice && <div className="mt-3 border-t border-white/10 pt-3 text-[11px] text-slate-300">Mva.: kr {formatOfferAmount(Number(item.calculated_inc_vat) - Number(item.fixed_price ?? item.calculated_ex_vat))},-</div>}{incPrice && <p className="mt-2 text-sm font-bold text-white">Inkl. mva.: kr {incPrice},-</p>}</> : <div className="mt-4 space-y-3 text-xs">{(item.team_rate != null || item.hourly_rate != null) && <div className="flex justify-between gap-2"><span className="text-slate-400">{item.team_rate != null ? "Team per time" : "Timesats"}</span><strong>kr {formatOfferAmount(item.team_rate ?? item.hourly_rate)},- eks. mva.</strong></div>}{item.vehicle_rate != null && <div className="flex justify-between gap-2 border-t border-white/10 pt-3"><span className="text-slate-400">Bil / drift</span><strong>kr {formatOfferAmount(item.vehicle_rate)},- eks. mva.</strong></div>}{item.team_rate == null && item.hourly_rate == null && item.vehicle_rate == null && <p className="text-slate-400">Se avtalt pris i tilbudsdokumentet.</p>}</div>}
                                  </div>
                                </div>
                              </div>
                              {isOpen && <div className="grid gap-4 border-t border-slate-700/70 p-5 md:grid-cols-[minmax(0,1fr)_minmax(270px,.8fr)] md:p-7">
                                <div><p className="text-sm font-black">Før du svarer</p><p className="mt-2 text-xs leading-6 text-slate-400">Les hele tilbudet, omfanget og vilkårene. Aksepten gjelder dette tilbudet, ikke den tidligere avtalen.</p></div>
                                <div className="rounded-2xl border border-slate-700 bg-slate-950/50 p-4">
                                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-200"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-emerald-500" checked={expandedOfferId === item.id && offerTermsConfirmed} onChange={event => { setExpandedOfferId(item.id); setOfferTermsConfirmed(event.target.checked); if (event.target.checked) setOfferError(""); }} /><span>Jeg har lest og godtar oppgitte priser, betingelser og arbeidsomfang.</span></label>
                                  <button type="button" disabled={updatingOffer || !offerTermsConfirmed || expandedOfferId !== item.id} onClick={() => respondToOffer(item.id, "accept")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"><CheckCircle2 className="h-4 w-4" /> Aksepter tilbud</button>
                                  <button type="button" disabled={updatingOffer} onClick={() => { if (window.confirm("Vil du avvise dette tilbudet?")) void respondToOffer(item.id, "reject"); }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/60 bg-rose-500/15 px-4 py-3 text-xs font-black text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"><X className="h-4 w-4" /> Avvis tilbud</button>
                                </div>
                              </div>}
                            </>}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {customerPortalView === "schedule" && (
                <div className="mt-6">
                  {completedWorkNoAgreement ? (
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5"><h3 className="font-bold text-emerald-300">{actualWorkLabel || "Arbeidet er gjennomført"}</h3><p className="mt-2 text-xs text-slate-300">{completionReportPublished ? "Utførelsesrapporten er tilgjengelig under Dokumenter." : "Prosjektansvarlig følger opp sluttdokumentasjonen."}</p>{completionReportPublished && <button type="button" onClick={handleDownloadCompletionReport} className="mt-3 rounded-lg border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-200">Åpne Rapport 2</button>}</div>
                  ) : followupSchedule ? (
                    <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.04] p-5 md:p-6">
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                            {followupSchedule.status === "bekreftet"
                              ? scheduleConfirmedByPhone
                                ? "Avtalt per telefon"
                                : "Bekreftet avtale"
                              : "Planlagt oppfølging"}
                          </p>
                          <h2 className="mt-2 text-xl font-black text-white">
                            {getServiceLabel(followupSchedule.service)}
                          </h2>
                          <p className="mt-2 text-xs leading-5 text-slate-400">
                            {followupSchedule.comment || "Gjeldende tidspunkt og status for saken."}
                          </p>
                        </div>

                        <div className="min-w-[250px] rounded-2xl border border-slate-800 bg-slate-950/65 p-4">
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                            Tidspunkt
                          </p>
                          <p className="mt-2 text-base font-black text-white">
                            {formatBookingDate(followupSchedule.schedule_date)}
                          </p>
                          <p className="mt-1 text-sm font-black text-cyan-300">
                            kl. {String(followupSchedule.start_time).substring(0, 5)}
                          </p>
                          <p className="mt-3 text-[10px] text-slate-500">
                            Status: {followupSchedule.status.replaceAll("_", " ")}
                          </p>
                        </div>
                      </div>

                      {initialSchedulePending && !skipAgreementForWork && (
                        <div className="mt-5 border-t border-slate-800 pt-5">
                          {!initialOfferAccepted && (
                            <p className="mb-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-3 text-[10px] text-amber-100/80">
                              Godkjenn tilbudet før tidspunktet kan bekreftes.
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={updatingFollowup || !initialOfferAccepted}
                              onClick={() => respondToFollowup("customer_confirm")}
                              className="rounded-xl bg-[#F5B800] px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-40"
                            >
                              Bekreft tidspunkt
                            </button>
                            <button
                              type="button"
                              disabled={updatingFollowup || !initialOfferAccepted}
                              onClick={() => {
                                setFollowupDate(followupSchedule.schedule_date || "");
                                setFollowupTime(
                                  followupSchedule.start_time
                                    ? String(followupSchedule.start_time).substring(0, 5)
                                    : ""
                                );
                                setShowCustomerTimeProposal((current) => !current);
                              }}
                              className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 disabled:opacity-40"
                            >
                              Foreslå annen tid
                            </button>
                          </div>

                          {showCustomerTimeProposal && initialOfferAccepted && (
                            <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <input
                                  type="date"
                                  value={followupDate}
                                  onChange={(e) => setFollowupDate(e.target.value)}
                                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]"
                                />
                                <input
                                  type="time"
                                  value={followupTime}
                                  onChange={(e) => setFollowupTime(e.target.value)}
                                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]"
                                />
                              </div>
                              <div className="mt-3 flex gap-2">
                                <button
                                  type="button"
                                  disabled={updatingFollowup || !followupDate || !followupTime}
                                  onClick={() => respondToFollowup("customer_propose_time")}
                                  className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-50"
                                >
                                  Send forslag
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowCustomerTimeProposal(false)}
                                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300"
                                >
                                  Avbryt
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/55 p-8 text-center">
                      <CalendarCheck className="mx-auto h-8 w-8 text-slate-700" />
                      <p className="mt-3 text-sm font-black text-white">Ingen avtalt tid ennå</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Når tidspunktet er registrert, vises det her.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TLV_CUSTOMER_GALLERY_V1 */}
              {customerPortalView === "photos" && (
                <div className="mt-6">
                  <CustomerCasePhotoGallery
                    inquiryId={Number(inq.id)}
                    sessionToken={
                      window.localStorage.getItem(
                        CUSTOMER_PORTAL_SESSION_STORAGE_KEY
                      ) || ""
                    }
                    previewMode={previewMode}
                  />
                </div>
              )}

              {customerPortalView === "documents" && (
                <div className="mt-6 space-y-4">
                  {reportPublished && report?.pdf_url && (
                    <a
                      href={apiAssetUrl(report.pdf_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 transition hover:border-emerald-500/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FileText className="h-5 w-5 shrink-0 text-emerald-300" />
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white">{customerReportLabel}</p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            Publisert {reportPublishedDate || ""}
                          </p>
                        </div>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-slate-400" />
                    </a>
                  )}

                  {completionReportPublished && completionReport?.pdf_url && (
                    <a
                      href={apiAssetUrl(completionReport.pdf_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.04] p-4 transition hover:border-cyan-500/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FileCheck2 className="h-5 w-5 shrink-0 text-cyan-300" />
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white">Rapport 2 – etter utbedring</p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            Publisert {completionReportPublishedDate || ""}
                          </p>
                        </div>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-slate-400" />
                    </a>
                  )}

                  {preinspectionFiles.map((file) => (
                    <a
                      key={`portal-document-${file.id}`}
                      href={apiAssetUrl(file.file_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/55 p-4 transition hover:border-slate-700"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Paperclip className="h-5 w-5 shrink-0 text-amber-300" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-black text-white">
                            {file.original_name || "Vedlegg"}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            {file.category || "Dokument"}
                          </p>
                        </div>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-slate-500" />
                    </a>
                  ))}

                  {!reportPublished &&
                    !completionReportPublished &&
                    preinspectionFiles.length === 0 && (
                      <div className="rounded-2xl border border-slate-800 bg-slate-950/55 p-8 text-center">
                        <Paperclip className="mx-auto h-8 w-8 text-slate-700" />
                        <p className="mt-3 text-sm font-black text-white">Ingen dokumenter ennå</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Dokumenter og vedlegg vises her når de er tilgjengelige.
                        </p>
                      </div>
                    )}
                </div>
              )}

              {customerPortalView === "messages" && (
                <div id="customer-messages" className="mt-6">
                  <CustomerInquiryMessages
                    inquiryId={Number(inq.id)}
                    customerId={
                      inq.customer_id !== null && inq.customer_id !== undefined
                        ? Number(inq.customer_id)
                        : null
                    }
                    customerName={inq.customer_name || "Kunde"}
                    showComposer={false}
                    previewMode={previewMode}
                    refreshKey={messageRefreshKey}
                  />
                </div>
              )}
            </section>
          )}

          <div className={customerPortalView === "overview" ? "contents" : "hidden"}>

        <section className="overflow-hidden rounded-[28px] border border-slate-800 bg-[#0b0f17] shadow-xl">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_330px]">
            <div className="p-6 md:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                  {propertyImage?.image_url ? (
                    <div className="hidden h-24 w-36 shrink-0 overflow-hidden rounded-2xl bg-slate-950 sm:block">
                      <img
                        src={propertyImage.image_url}
                        alt="Eiendommen"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="hidden h-20 w-20 shrink-0 place-items-center rounded-2xl bg-slate-950 text-amber-300 sm:grid">
                      <Home className="h-8 w-8" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
                      Sak #{inq.id}
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-white md:text-3xl">
                      {(() => {
                        const address = [inq.address, inq.postal_code, inq.city]
                          .filter(Boolean)
                          .join(", ");
                        return address
                          ? address.charAt(0).toUpperCase() + address.slice(1)
                          : "Adresse ikke oppgitt";
                      })()}
                    </h2>
                    <p className="mt-2 text-xs text-slate-400">
                      {getServiceLabel(initialFieldService || inq.inquiry_type)}
                      <span className="mx-2 text-slate-700">•</span>
                      Taktype: {inq.roof_type || "Ikke oppgitt"}
                    </p>
                  </div>
                </div>

                
              </div>

                            {/* VARSEL OM NYTT PUBLISERT TILBUD PÅ OVERSIKT */}
              {(() => {
                const pendingOffer = offers.find(
                  item => item.status === "publisert" && !offerExpired(item)
                );

                if (!pendingOffer) return null;

                return (
                  <section
                    role="status"
                    className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/[0.08] p-4 md:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <FileText className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
                        <div>
                          <h3 className="text-sm font-black text-amber-300">
                            Dere har fått et nytt tilbud!
                          </h3>
                          <p className="mt-2 text-sm font-bold text-white">
                            {pendingOffer.title || "Nytt pristilbud"}
                          </p>
                          <p className="mt-1 text-xs text-slate-300">
                            {pendingOffer.offer_number || `Tilbud #${pendingOffer.id}`}
                          </p>
                          {pendingOffer.calculated_inc_vat != null && (
                            <p className="mt-2 text-sm font-black text-emerald-300">
                              kr {formatOfferAmount(pendingOffer.calculated_inc_vat)} inkl. mva.
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="rounded-full border border-amber-500/30 px-3 py-1 text-[10px] font-bold text-amber-300">
                        Avventer svar
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setOffersTab("current");
                        setExpandedOfferId(pendingOffer.id);
                        openCustomerPortalView("offers");
                      }}
                      className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 hover:bg-amber-300"
                    >
                      <FileText className="h-4 w-4" />
                      Se det nye tilbudet
                    </button>
                  </section>
                );
              })()}

              {acceptedDirectFixedOffer && !followupOfferAccepted && customerStartDatePending && (
                <section role="status" className="mt-6 rounded-2xl border border-amber-500/50 bg-amber-500/[0.08] p-4 md:p-5">
                  <div className="flex items-start gap-3">
                    <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    <div>
                      <h3 className="text-sm font-black text-amber-200">Oppstartsdato venter på ditt svar</h3>
                      <p className="mt-2 text-xs leading-5 text-slate-300">Prosjektansvarlig har foreslått oppstart for et akseptert tilbud. Kontroller dato og varighet, og godkjenn eller be om endring.</p>
                      <button type="button" onClick={() => { setOffersTab("appointments"); openCustomerPortalView("offers"); }} className="mt-3 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300">Se og besvar datoforslag</button>
                    </div>
                  </div>
                </section>
              )}

              {factualTimeline && (reportPublished || completionReportPublished) && (
                <section className="mt-6 overflow-hidden rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04]" data-testid="customer-published-reports">
                  <div className="border-b border-emerald-500/15 px-4 py-4 md:px-5">
                    <div className="flex items-center gap-2 text-emerald-300"><FileCheck2 className="h-5 w-5 shrink-0"/><h3 className="text-sm font-black">{documentedHistoricalWork ? "Arbeidet er utført og dokumentert" : "Dine rapporter"}</h3></div>
                    <p className="mt-1 text-xs leading-5 text-slate-400">{documentedHistoricalWork ? "Begge rapportene er kvalitetssikret og tilgjengelige nedenfor." : "Publiserte rapporter fra arbeidet på eiendommen."}</p>
                  </div>
                  <div className="divide-y divide-slate-700/50 px-4 md:px-5">
                    {reportPublished && <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-300"><FileText className="h-5 w-5"/></div><div className="min-w-0"><p className="text-xs font-bold text-white">Rapport 1 – {customerReportLabel}</p><p className="mt-1 text-[11px] leading-4 text-slate-400">{isLeakSearchReport ? "Lekkasjesøk og tekniske funn" : "Undersøkelse og tekniske funn"}</p><p className="mt-1 text-[10px] font-semibold text-emerald-300">Publisert{reportPublishedDate ? " " + reportPublishedDate : ""}</p></div></div>
                      <button type="button" onClick={handleDownloadReport} className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20">Åpne PDF →</button>
                    </div>}
                    {completionReportPublished && <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-300"><FileText className="h-5 w-5"/></div><div className="min-w-0"><p className="text-xs font-bold text-white">Rapport 2 – Utførelsesrapport</p><p className="mt-1 text-[11px] leading-4 text-slate-400">Utført arbeid og sluttdokumentasjon</p><p className="mt-1 text-[10px] font-semibold text-emerald-300">Publisert</p></div></div>
                      <button type="button" onClick={handleDownloadCompletionReport} className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20">Åpne PDF →</button>
                    </div>}
                  </div>
                </section>
              )}
              {/* DITT PROSJEKT - OVERSIKT */}
              {!documentedHistoricalWork && <div className="mt-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500">
                      Ditt prosjekt
                    </p>
                    <h3 className="mt-2 text-lg font-black text-white">
                      Arbeidet på eiendommen
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Fra skadeundersøkelse til ferdig utbedring og dokumentasjon.
                    </p>
                  </div>
                  <Hammer className="mt-1 h-6 w-6 shrink-0 text-amber-400" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-slate-800 bg-[#111d2c] px-2 py-3 text-center">
                    {(reportPublished || actualLeakDate) ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-400" />
                    ) : (
                      <Clock3 className="mx-auto h-5 w-5 text-slate-500" />
                    )}
                    <p className="mt-2 text-xs font-bold text-white">Undersøkt</p>
                    <p className="mt-1 text-[10px] leading-4 text-slate-400">
                      {reportPublished ? "Rapport klar" : actualLeakLabel || "Under behandling"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#111d2c] px-2 py-3 text-center">
                    {(followupOfferAccepted || oralFollowup) ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-400" />
                    ) : (
                      <Clock3 className="mx-auto h-5 w-5 text-slate-500" />
                    )}
                    <p className="mt-2 text-xs font-bold text-white">Bestilt</p>
                    <p className="mt-1 text-[10px] leading-4 text-slate-400">
                      {oralFollowup ? "Muntlig avtalt" : followupOfferAccepted
                        ? "Tilbud akseptert"
                        : followupOfferReady
                        ? "Tilbud til vurdering"
                        : "Avventer"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-2 py-3 text-center">
                    {(completionReportPublished || actualWorkLabel) ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-400" />
                    ) : (
                      <Clock3 className="mx-auto h-5 w-5 text-amber-400" />
                    )}
                    <p className="mt-2 text-xs font-bold text-white">Utbedring</p>
                    <p className="mt-1 text-[10px] leading-4 text-slate-400">
                      {completionReportPublished
                        ? "Rapport 2 klar"
                        : actualWorkLabel || (followupOfferAccepted
                        ? "Videre arbeid"
                        : "Neste fase")}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-800/70">
                      <ClipboardList className="h-4 w-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        Siste prosjektstatus
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-400">
                        {actualProgressHeadline ? actualProgressHeadline + ". " + actualProgressDescription : completionReportPublished
                          ? "Utbedringen er dokumentert og Rapport 2 er publisert."
                          : followupOfferAccepted
                          ? "Oppfølgingstilbudet er akseptert. Følg oppstart og avtale i høyrepanelet."
                          : followupOfferReady
                          ? "Oppfølgingstilbudet er klart for gjennomgang."
                          : reportPublished
                          ? "Undersøkelsen er gjennomført og Rapport 1 er publisert."
                          : "Saken er registrert og følges opp av prosjektansvarlig."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>}

          {factualTimeline && (
            <div className="mt-6 min-w-0 divide-y divide-slate-700/60 overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/40" data-testid="customer-factual-timeline">
              {(actualLeakDate || oralInitial || reportPublished || initialFieldService === "lekkasjesok") && renderFactualPhase(1, "Undersøkelse og rapport", phaseOne)}
              {(oralFollowup || actualWorkLabel || completionReportPublished) && renderFactualPhase(2, workName + " og dokumentasjon", phaseTwo)}
            </div>
          )}
          {!factualTimeline && (
          <div className={followupOfferAccepted ? "mt-6 min-w-0 rounded-t-2xl border border-b-0 border-slate-700/70 bg-slate-900/40 p-4" : "mt-6 min-w-0 rounded-2xl border border-slate-700/70 bg-slate-900/40 p-4"}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-600">Fase 1 · Undersøkelse og rapport</p>
                <p className="mt-1 text-xs text-slate-400">Fra bestilling til gjennomført undersøkelse og rapport.</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-300">
                {originalWorkFinished ? `${originalWorkLabel} fullført` : `Steg ${Math.min(getCustomerProcessStep(), 6)} av 6`}
              </span>
            </div>

            <div className="relative min-w-0">
  <div
    aria-hidden="true"
    className="pointer-events-none absolute left-[10%] right-[10%] top-[18px] hidden h-[2px] bg-slate-700 lg:block"
  />
  {originalWorkFinished && (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-[10%] right-[10%] top-[18px] hidden h-[2px] bg-emerald-500/50 lg:block"
    />
  )}
  <div className="relative grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-5">
                {(originalWorkFinished
                  ? ["Bestilling", oralInitial ? "Muntlig aksept" : "Tilbud og avtale", "Avtalt tid", originalWorkLabel, "Rapport 1"]
                  : isInitialFieldFlow
                  ? ["Bestilling", oralInitial ? "Muntlig aksept" : "Pris og vilkår", "Tidspunkt", "Opplysninger", initialServiceLabel, actualProgress?.report_approved ? "Rapport godkjent" : "Rapport"]
                  : ["Opplysninger", "Digital befaring", "Tilbud & plan", "Feltarbeid", "Rapport", "Videre oppfølging"]
                ).map((title, index, arr) => {
                  const step = index + 1;
                   const current = originalWorkFinished ? arr.length + 1 : getCustomerProcessStep();
                  const historical = Boolean(actualLeakDate && !originalWorkFinished && isInitialFieldFlow);
                  const complete = historical ? step === 1 || (step === 2 && oralInitial) || step === 5 || (step === 3 && initialScheduleConfirmed) || (step === 4 && Boolean(preinspection?.submitted_at)) : step < current;
                  const active = !complete && step === current;

                  return (
                    <div key={`${step}-${title}`} className="min-w-0">
                      <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                        <div
                          className={`grid h-9 w-9 place-items-center rounded-full border text-xs font-black ${
                            complete
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                              : active
                              ? "border-amber-400/60 bg-amber-500/15 text-amber-300 ring-4 ring-amber-500/5"
                              : "border-slate-700 bg-slate-950 text-slate-600"
                          }`}
                        >
                          {complete ? <CheckCircle2 className="h-4 w-4" /> : step}
                        </div>
                        <p className={`mt-2 text-[10px] font-extrabold ${active ? "text-white" : complete ? "text-emerald-300" : "text-slate-600"}`}>
                          {title}
                        </p>
                      </div>
                      {index < arr.length - 1 && (
                        <div className={`hidden mt-[18px] h-px flex-1 ${step < current ? "bg-emerald-500/35" : "bg-slate-800"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          )}
              <div className="mt-0 min-w-0">
                          {!skipAgreementForWork && followupOfferAccepted && !simplifiedBusinessOrder && (
            <CustomerFollowupTimeline
              inquiryId={Number(inq.id)}
              sessionToken={previewMode ? "" : (window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || "")}
              offerAccepted={followupOfferAccepted}
              report2Published={Boolean(completionReportPublished)}
              workCompleted={Boolean(actualWorkLabel)}
              refreshKey={agreementSignerRefresh}
              previewMode={previewMode}
              onOpenAgreement={() => setAgreementPdfOpen(true)}
            />
          )}
              </div>
            </div>

            <aside className="tlv-start-date-attention border-t border-slate-800/80 bg-slate-950/35 p-6 lg:border-l lg:border-t-0 md:p-7">
              <style>{`
                @keyframes tlvStartDateGlow {
                  0%, 100% {
                    box-shadow: inset 0 0 0 1px rgba(245,184,0,0.12),
                                0 0 0 rgba(245,184,0,0);
                  }
                  50% {
                    box-shadow: inset 0 0 0 2px rgba(245,184,0,0.85),
                                0 0 26px rgba(245,184,0,0.16);
                  }
                }

                .tlv-start-date-attention:has([data-start-date-pending="true"]) {
                  animation: tlvStartDateGlow 3s ease-in-out infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                  .tlv-start-date-attention:has([data-start-date-pending="true"]) {
                    animation: none;
                    box-shadow: inset 0 0 0 1px rgba(245,184,0,0.55);
                  }
                }
              `}</style>
              <p className={`text-[9px] font-black uppercase tracking-[0.16em] ${documentedHistoricalWork ? "text-emerald-300" : "text-amber-400"}`}>{documentedHistoricalWork ? "Oppdragsstatus" : "Neste steg"}</p>
              <h3 className="mt-2 text-lg font-black text-white">
                {showFactualNext ? factualNextTitle : acceptedDirectFixedOffer && !followupOfferAccepted && customerStartDatePending ? "Godkjenn foreslått oppstartsdato"
                  : (followupOfferAccepted || acceptedDirectFixedOffer) && customerStartDateApproved ? "Utbedring avtalt"
                  : followupOfferAccepted ? "Bekreft oppstart" : actualProgressHeadline || (originalWorkFinished
                  ? currentFollowupHeadline
                  : offer?.status === "publisert" && !offerExpired(offer) ? "Godkjenn oppdraget"
                  : initialSchedulePending ? "Bekreft tidspunkt"
                  : initialScheduleConfirmed && !preinspection?.submitted_at ? "Send inn opplysninger"
                  : "Følg saken videre")}
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                {showFactualNext ? factualNextText : acceptedDirectFixedOffer && !followupOfferAccepted && customerStartDatePending
                  ? "Prosjektansvarlig har foreslått oppstartsdato og varighet. Godkjenn datoen nedenfor, eller be om endring."
                  : (followupOfferAccepted || acceptedDirectFixedOffer) && customerStartDateApproved
                  ? "Oppstart og varighet er bekreftet. Gå til Tilbud og avtaler for å lese arbeidsavtalen og bekrefte signatar."
                  : followupOfferAccepted ? "Prosjektansvarlig har registrert oppstartsdato og forventet varighet. Kontroller og svar nedenfor." : actualProgressDescription || (originalWorkFinished
                  ? currentFollowupDescription
                  : offer?.status === "publisert" && !offerExpired(offer)
                  ? "Pris og vilkår er klare. Åpne tilbudet og godkjenn når alt ser riktig ut."
                  : initialSchedulePending ? "Prosjektansvarlig har foreslått et tidspunkt som venter på ditt svar."
                  : initialScheduleConfirmed && !preinspection?.submitted_at
                  ? "Tidspunktet er registrert. Legg inn bilder og opplysninger slik at teamet kan forberede besøket."
                  : "Du kan følge status, avtaler og dokumentasjon fra menyen.")}
              </p>

              {showFactualNext && (
                <div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
                  <div className={`flex items-center gap-2 ${documentedHistoricalWork ? "text-emerald-300" : "text-cyan-200"}`}>{documentedHistoricalWork ? <CheckCircle2 className="h-4 w-4"/> : <Info className="h-4 w-4"/>}<p className="text-xs font-bold">{documentedHistoricalWork ? (restoreKorsgataAgreement ? "Arbeidet er gjennomført" : "Ingen handling kreves fra deg") : "Prosjektansvarlig følger opp"}</p></div>
                  <p className="mt-2 text-[11px] leading-5 text-slate-400">{documentedHistoricalWork ? "Ta gjerne kontakt med prosjektansvarlig hvis du har spørsmål om rapportene eller arbeidet." : "Ingen handling kreves fra deg for dette steget nå."}</p>
                  {completionReportPublished && !documentedHistoricalWork && <button type="button" onClick={handleDownloadCompletionReport} className="mt-3 flex items-center gap-2 text-xs font-bold text-cyan-300"><FileText className="h-4 w-4"/>Åpne utførelsesrapport (PDF)</button>}
                </div>
              )}
              {!skipAgreementForWork && (followupOfferAccepted || acceptedDirectFixedOffer) ? (
                <CustomerAgreementSchedule
                  inquiryId={Number(inq.id)}
                  sessionToken={previewMode ? "" : (window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || "")}
                  endpoint={apiUrl("/customer_agreement_schedule.php")}
                  previewMode={previewMode}
                  compact
                  hideWhenEmpty={!followupOfferAccepted}
                  onPendingChange={setCustomerStartDatePending}
                  onAgreementCreated={() => setAgreementSignerRefresh(n => n + 1)}
                  onStatusChange={() => setAgreementSignerRefresh(n => n + 1)}
                  onApprovalChange={setCustomerStartDateApproved}
                      onSimplifiedChange={(simplified) =>
                        setSimpleOrderView({
                          inquiryId: Number(inq.id),
                          simplified
                        })
                      }
                  onOpenAgreement={() => setAgreementPdfOpen(true)}
                />
              ) : (originalWorkFinished || historicalWorkDone) ? null : followupSchedule?.schedule_date ? (
                <div className="mt-5 border-t border-slate-800/80 pt-4">
                  <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{initialScheduleConfirmed ? "Registrert tidspunkt" : "Foreslått tidspunkt"}</p>
                  <p className="mt-2 text-sm font-bold text-white">{formatBookingDate(followupSchedule.schedule_date)} kl. {String(followupSchedule.start_time || "").substring(0, 5)}</p>
                </div>
              ) : null}

              {(restoreKorsgataAgreement || (!skipAgreementForWork && (followupOfferAccepted || acceptedDirectFixedOffer) && customerStartDateApproved && !simplifiedBusinessOrder)) && (
                <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/[0.06] p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-amber-400" />
                    <div>
                      <h4 className="text-sm font-black text-white">
                        Arbeidsavtale
                      </h4>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Knyttet til godkjent oppstart
                      </p>
                    </div>
                  </div>

                  <CustomerAgreementPdfViewer
                    inquiryId={Number(inq.id)}
                    expectedTlvOfferId={restoreKorsgataAgreement ? 17 : (String(newestFollowupOffer?.status || "").toLowerCase() === "akseptert" ? Number(newestFollowupOffer?.id) : undefined)}
                    sessionToken={previewMode ? "" : (
                      window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || ""
                    )}
                    previewMode={previewMode}
                    compactPreview
                    onAgreementResolved={(agreementId, documentSha256) => setResolvedSignerAgreement(agreementId && documentSha256 ? { inquiryId: Number(inq.id), agreementId, documentSha256 } : null)}
                    onClose={() => setAgreementPdfOpen(true)}
                  />

                  <button
                    type="button"
                    onClick={() => setAgreementPdfOpen(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-amber-300"
                  >
                    <FileText className="h-4 w-4" />
                    Les arbeidsavtalen
                  </button>

                  <div className="mt-5 border-t border-slate-700/70 pt-4">
  <CustomerAgreementSignerCard
    inquiryId={Number(inq.id)}
    agreementId={resolvedSignerAgreement?.inquiryId === Number(inq.id) && (!restoreKorsgataAgreement || resolvedSignerAgreement.agreementId === 1) ? resolvedSignerAgreement.agreementId : null}
    expectedDocumentHash={resolvedSignerAgreement?.inquiryId === Number(inq.id) && (!restoreKorsgataAgreement || resolvedSignerAgreement.agreementId === 1) ? resolvedSignerAgreement.documentSha256 : null}
    sessionToken={previewMode ? "" : (window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || "")}
    previewMode={previewMode}
  />
</div>
                </div>
              )}

              <div className="mt-6 grid gap-2">
                {followupOfferReady && <button type="button" onClick={() => { setOffersTab("current"); openCustomerPortalView("offers"); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs font-black text-slate-950 hover:bg-amber-300"><FileText className="h-4 w-4" />Se nytt tilbud</button>}
                {!originalWorkFinished && !historicalWorkDone && offer?.status === "publisert" && !offerExpired(offer) && (
                  <button
                    type="button"
                    onClick={() => openCustomerPortalView("offers")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-amber-400"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Åpne tilbudet
                  </button>
                )}
                {!originalWorkFinished && !historicalWorkDone && pendingOfferExpired && !newTimeRequestSent && (
                  <button type="button" onClick={() => openCustomerPortalView("offers")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-4 py-3 text-xs font-black text-slate-950">Be om nytt tidspunkt</button>
                )}
                {!originalWorkFinished && !historicalWorkDone && initialSchedulePending && !pendingOfferExpired && (
                  <button
                    type="button"
                    onClick={() => openCustomerPortalView("schedule")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-cyan-400"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    Se tidspunkt
                  </button>
                )}
                {!originalWorkFinished && !historicalWorkDone && initialScheduleConfirmed && !preinspection?.submitted_at && (
                  <button
                    type="button"
                    onClick={() => setShowPreinspectionForm(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-emerald-400"
                  >
                    <ClipboardList className="h-4 w-4" />
                    Fyll ut opplysninger
                  </button>
                )}
                {reportPublished && !followupOfferAccepted && !factualTimeline && (
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-black text-emerald-200"
                  >
                    <FileText className="h-4 w-4" />
                    Åpne rapport (PDF)
                  </button>
                )}
              </div>
            </aside>
          </div>






          {!followupOfferAccepted && (
          <div className="flex flex-col gap-4 border-t border-slate-800/80 bg-slate-950/20 px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div>
              <p className="text-xs font-black text-white">Trenger du hjelp med saken?</p>
              <p className="mt-1 text-[11px] text-slate-500">Ring oss eller send en melding direkte til prosjektansvarlig.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <a
                href="tel:92029090"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs font-black text-amber-300"
              >
                <PhoneCall className="h-4 w-4" />
                92 02 90 90
              </a>
              <button
                type="button"
                onClick={openMessageComposer}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-black text-slate-200 transition hover:bg-slate-800"
              >
                <Mail className="h-4 w-4" />
                Send melding
              </button>
            </div>
          </div>
          )}
        </section>

        {inq.stage === "digital_befaring" &&
          preinspection?.submitted_at &&
          !appointmentBooked && (
            <section className="bg-[#0b0f17] border border-amber-500/40 rounded-3xl p-6 md:p-8 space-y-5 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                  {appointmentBooked ? (
                    <CalendarCheck className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Clock3 className="w-5 h-5 text-amber-400" />
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="font-extrabold text-lg text-white">
                    {appointmentBooked
                      ? "Digital befaring er bekreftet"
                      : digitalSlots.some(
                          (slot) => slot.status === "foreslatt"
                        )
                      ? "Velg tidspunkt for digital befaring"
                      : "Opplysningene er mottatt"}
                  </h3>

                  {appointmentBooked ? (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-slate-300">
                        Tidspunktet for digital befaring er bekreftet.
                      </p>

                      <div className="inline-flex flex-wrap items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-xs text-emerald-300 font-bold">
                        <CalendarCheck className="w-4 h-4" />
                        <span>
                          {formatBookingDate(String(inq.booking_date))}
                          {inq.booking_time
                            ? ` kl. ${String(inq.booking_time).substring(0, 5)}`
                            : ""}
                        </span>
                      </div>
                    </div>
                  ) : loadingDigitalSlots ? (
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                      Henter foreslåtte tidspunkt...
                    </div>
                  ) : digitalSlots.some(
                      (slot) => slot.status === "foreslatt"
                    ) ? (
                    <div className="mt-4 space-y-4">
                      <p className="text-xs text-slate-300">
                        Prosjektansvarlig har foreslått følgende tidspunkt.
                        Velg det som passer best.
                      </p>

                      {digitalSlotError && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300">
                          {digitalSlotError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {digitalSlots
                          .filter(
                            (slot) => slot.status === "foreslatt"
                          )
                          .map((slot) => {
                            const selected =
                              selectedDigitalSlotId === slot.id;

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={() =>
                                  setSelectedDigitalSlotId(slot.id)
                                }
                                className={`text-left rounded-2xl border p-4 transition-all ${
                                  selected
                                    ? "bg-amber-500/10 border-amber-400 ring-1 ring-amber-400/30"
                                    : "bg-slate-950 border-slate-800 hover:border-slate-700"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-extrabold text-white">
                                      {formatBookingDate(slot.slot_date)}
                                    </p>
                                    <p className="text-xs font-bold text-amber-400 mt-1">
                                      {String(slot.start_time).substring(0, 5)}
                                      {slot.end_time
                                        ? `–${String(slot.end_time).substring(0, 5)}`
                                        : ""}
                                    </p>
                                    {slot.note && (
                                      <p className="text-[11px] text-slate-500 mt-2">
                                        {slot.note}
                                      </p>
                                    )}
                                  </div>

                                  <div
                                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                      selected
                                        ? "border-amber-400 bg-amber-400"
                                        : "border-slate-700"
                                    }`}
                                  >
                                    {selected && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />
                                    )}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={chooseDigitalInspectionSlot}
                          disabled={
                            selectingDigitalSlot ||
                            !selectedDigitalSlotId
                          }
                          className="px-5 py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {selectingDigitalSlot ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <CalendarCheck className="w-4 h-4" />
                          )}
                          Bekreft valgt tidspunkt
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-slate-300 leading-5">
                        Opplysningene dine er sendt inn og ligger nå til behandling hos oss.
                        Admin kontrollerer saken og overfører den til prosjektansvarlig.
                      </p>
                      <p className="text-[11px] text-slate-500 leading-5">
                        Når prosjektansvarlig har foreslått tidspunkt for digital befaring,
                        vil du få 3–4 valg her i kundeportalen.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

        <section id="customer-process" className="hidden scroll-mt-24 relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0b0f17] p-6 md:p-8 shadow-2xl">
          <div className="absolute -top-24 -right-20 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-slate-300">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  Saksforløp
                </div>
                <h2 className="mt-3 text-xl md:text-2xl font-black text-white">
                  Status og fremdrift
                </h2>
                <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-slate-400">
                  Her ser du hvor saken står, hva som er fullført og neste steg i prosessen.
                </p>
              </div>

              <div className="lg:max-w-sm rounded-2xl border border-slate-700/80 bg-slate-950/70 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  Status akkurat nå
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-200">
                  {getCustomerStatusMessage()}
                </p>

                {appointmentBooked &&
                  inq.stage === "digital_befaring" &&
                  inq.booking_date && (
                    <div className="mt-3 space-y-2">
                      <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold text-emerald-300">
                        <CalendarCheck className="w-4 h-4" />
                        <span>
                          {formatBookingDate(String(inq.booking_date))}
                          {inq.booking_time
                            ? ` kl. ${String(inq.booking_time).substring(0, 5)}`
                            : ""}
                        </span>
                      </div>

                      {!previewMode && (
                        <button
                          type="button"
                          onClick={() => setLiveInspectionOpen(true)}
                          className="w-full px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2"
                        >
                          <Video className="w-4 h-4" />
                          Bli med i digital befaring
                        </button>
                      )}
                    </div>
                  )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              {(isInitialFieldFlow
                ? [
                    { step: 1, title: "Bestilling", tone: "emerald" },
                    { step: 2, title: "Pris og vilkår", tone: "purple" },
                    { step: 3, title: "Tidspunkt", tone: "cyan" },
                    { step: 4, title: "Opplysninger", tone: "emerald" },
                    { step: 5, title: initialServiceLabel, tone: "amber" },
                    { step: 6, title: "Rapport", tone: "emerald" },
                  ]
                : [
                    { step: 1, title: "Opplysninger", tone: "emerald" },
                    { step: 2, title: "Digital befaring", tone: "cyan" },
                    { step: 3, title: "Tilbud & plan", tone: "purple" },
                    { step: 4, title: "Feltarbeid", tone: "amber" },
                    { step: 5, title: "Rapport", tone: "emerald" },
                    { step: 6, title: "Videre oppfølging", tone: "cyan" },
                  ]
              ).map((item) => {
                const current = getCustomerProcessStep();
                const complete = item.step < current;
                const active = item.step === current;

                const toneClasses =
                  item.tone === "cyan"
                    ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-300"
                    : item.tone === "purple"
                    ? "border-purple-500/40 bg-purple-500/10 text-purple-300"
                    : item.tone === "amber"
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300";

                return (
                  <div
                    key={item.step}
                    className={`relative rounded-2xl border p-4 min-h-[112px] transition-all ${
                      active
                        ? `${toneClasses} shadow-lg`
                        : complete
                        ? "border-emerald-500/20 bg-emerald-500/5"
                        : "border-slate-800 bg-slate-950/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`text-2xl font-black leading-none ${
                          active
                            ? "text-white"
                            : complete
                            ? "text-emerald-400"
                            : "text-slate-600"
                        }`}
                      >
                        {item.step}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProcessStep((prev) =>
                            prev === item.step ? null : item.step
                          )
                        }
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                          expandedProcessStep === item.step
                            ? "border-amber-500/50 bg-amber-500/10 text-amber-300"
                            : "border-slate-700 bg-slate-900/80 text-slate-500 hover:text-slate-200"
                        }`}
                        title={`Mer informasjon om ${item.title}`}
                        aria-label={`Mer informasjon om ${item.title}`}
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-5">
                      <p
                        className={`text-xs font-extrabold ${
                          active
                            ? "text-white"
                            : complete
                            ? "text-emerald-300"
                            : "text-slate-500"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-600">
                        {item.step === 5 && reportPublished
                          ? "Tilgjengelig"
                          : item.step === 6 && followupSchedule?.status === "bekreftet"
                          ? "Bekreftet"
                          : complete
                          ? "Fullført"
                          : active
                          ? "Pågår nå"
                          : "Kommer senere"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {expandedProcessStep !== null && (
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                {isInitialFieldFlow ? (
                  <div>
                    {expandedProcessStep === 1 && (
                      <>
                        <p className="text-sm font-extrabold text-white">Bestilling mottatt</p>
                        <p className="mt-2 text-xs text-slate-400">Vi har registrert bestillingen din og knyttet den til saken.</p>
                      </>
                    )}
                    {expandedProcessStep === 2 && (
                      <>
                        <p className="text-sm font-extrabold text-white">Pris og vilkår</p>
                        <p className="mt-2 text-xs text-slate-400">Gå gjennom prisene og betingelsene i avtalen nedenfor. Godkjenn oppdraget når alt ser riktig ut.</p>
                      </>
                    )}
                    {expandedProcessStep === 3 && (
                      <>
                        <p className="text-sm font-extrabold text-white">Tidspunkt</p>
                        <p className="mt-2 text-xs text-slate-400">{initialScheduleConfirmed ? "Tidspunktet er bekreftet." : initialSchedulePending ? "Vi har foreslått et tidspunkt. Etter at oppdraget er godkjent kan du bekrefte tiden eller foreslå en annen." : "Tidspunktet blir tilgjengelig her når prosjektansvarlig har foreslått en tid."}</p>
                      </>
                    )}
                    {expandedProcessStep === 4 && (
                      <>
                        <p className="text-sm font-extrabold text-white">Opplysninger før besøket</p>
                        <p className="mt-2 text-xs text-slate-400">Når oppdrag og tidspunkt er bekreftet kan du sende inn bilder, dokumenter og andre opplysninger som hjelper teamet å forberede besøket.</p>
                      </>
                    )}
                    {expandedProcessStep === 5 && (
                      <>
                        <p className="text-sm font-extrabold text-white">{initialServiceLabel}</p>
                        <p className="mt-2 text-xs text-slate-400">Teamet gjennomfører det avtalte oppdraget og dokumenterer relevante funn.</p>
                      </>
                    )}
                    {expandedProcessStep === 6 && (
                      <>
                        <p className="text-sm font-extrabold text-white">Rapport og dokumentasjon</p>
                        <p className="mt-2 text-xs text-slate-400">Rapport og dokumentasjon blir tilgjengelig i kundeportalen når arbeidet er ferdig og kvalitetssikret.</p>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                {expandedProcessStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-extrabold text-white">
                          Opplysninger
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {preinspection?.submitted_at
                            ? `Opplysningene er mottatt og låst. Innsendt ${new Date(
                                String(preinspection.submitted_at).replace(" ", "T")
                              ).toLocaleString("nb-NO")}.`
                            : "Opplysningene er ikke sendt inn ennå."}
                        </p>
                      </div>

                      {preinspection?.submitted_at && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setShowSubmittedSummary((prev) => !prev)}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-extrabold text-slate-200"
                          >
                            {showSubmittedSummary ? "Skjul sammendrag" : "Vis sammendrag"}
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadPreinspectionPdf}
                            className="px-4 py-2 bg-[#F5B800] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center gap-2"
                          >
                            <Download className="w-4 h-4" />
                            Last ned PDF
                          </button>
                        </div>
                      )}
                    </div>

                    {showSubmittedSummary && preinspection?.submitted_at && (
                      <div className="border-t border-slate-800 pt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="md:col-span-2 rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Hva er problemet?
                            </p>
                            <p className="text-xs text-slate-200 whitespace-pre-wrap">
                              {preinspection.problem_description || "Ikke oppgitt"}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Problem oppstod
                            </p>
                            <p className="text-xs text-slate-200">
                              {preinspection.problem_started_date || "Ikke oppgitt"}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Problem oppdaget
                            </p>
                            <p className="text-xs text-slate-200">
                              {preinspection.problem_discovered_date || "Ikke oppgitt"}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Forsikringssak
                            </p>
                            <p className="text-xs text-slate-200">
                              {toYesNo(preinspection.insurance_case) === "yes"
                                ? "Ja"
                                : toYesNo(preinspection.insurance_case) === "no"
                                ? "Nei"
                                : "Ikke oppgitt"}
                            </p>
                            {preinspection.insurance_details && (
                              <p className="mt-2 text-[11px] text-slate-400 whitespace-pre-wrap">
                                {preinspection.insurance_details}
                              </p>
                            )}
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Tidligere arbeid
                            </p>
                            <p className="text-xs text-slate-200">
                              {toYesNo(preinspection.work_since_takeover) === "yes"
                                ? "Ja"
                                : toYesNo(preinspection.work_since_takeover) === "no"
                                ? "Nei"
                                : "Ikke oppgitt"}
                            </p>
                            {preinspection.work_description && (
                              <p className="mt-2 text-[11px] text-slate-400 whitespace-pre-wrap">
                                {preinspection.work_description}
                              </p>
                            )}
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Byggesak
                            </p>
                            <p className="text-xs text-slate-200">
                              {toYesNo(preinspection.building_application) === "yes"
                                ? "Ja"
                                : toYesNo(preinspection.building_application) === "no"
                                ? "Nei"
                                : "Ikke oppgitt"}
                            </p>
                            {preinspection.building_application_details && (
                              <p className="mt-2 text-[11px] text-slate-400 whitespace-pre-wrap">
                                {preinspection.building_application_details}
                              </p>
                            )}
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                            <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                              Vedlikehold
                            </p>
                            <p className="text-xs text-slate-200">
                              {preinspection.last_maintenance_date || "Dato ikke oppgitt"}
                            </p>
                            {preinspection.last_maintenance_details && (
                              <p className="mt-2 text-[11px] text-slate-400 whitespace-pre-wrap">
                                {preinspection.last_maintenance_details}
                              </p>
                            )}
                          </div>

                          {preinspection.additional_information && (
                            <div className="md:col-span-2 rounded-xl border border-slate-800 bg-[#0b0f17] p-4">
                              <p className="text-[10px] uppercase font-extrabold text-slate-500 mb-1.5">
                                Andre opplysninger
                              </p>
                              <p className="text-xs text-slate-200 whitespace-pre-wrap">
                                {preinspection.additional_information}
                              </p>
                            </div>
                          )}
                        </div>

                        {preinspectionFiles.length > 0 && (
                          <div>
                            <p className="text-xs font-extrabold text-white mb-2">
                              Vedlegg ({preinspectionFiles.length})
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {preinspectionFiles.map((file) => (
                                <a
                                  key={file.id}
                                  href={file.file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0b0f17] px-3 py-2.5 text-[11px] text-amber-400"
                                >
                                  <Paperclip className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">
                                    {file.original_name || file.file_url}
                                  </span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {expandedProcessStep === 2 && (
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Digital befaring
                    </p>
                    {appointmentBooked && inq.booking_date ? (
                      <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-extrabold text-emerald-300">
                        <CalendarCheck className="w-4 h-4" />
                        {formatBookingDate(String(inq.booking_date))}
                        {inq.booking_time
                          ? ` kl. ${String(inq.booking_time).substring(0, 5)}`
                          : ""}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        Tidspunkt er ikke bekreftet ennå.
                      </p>
                    )}
                  </div>
                )}

                {expandedProcessStep === 3 && (
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Tilbud & plan
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {offer?.status === "akseptert"
                        ? "Tilbudet er akseptert og oppdraget planlegges."
                        : offer?.status === "publisert"
                        ? "Tilbudet er tilgjengelig for gjennomgang."
                        : "Tilbud og videre plan blir tilgjengelig her når digital befaring er gjennomført."}
                    </p>
                  </div>
                )}

                {expandedProcessStep === 4 && (
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Feltarbeid
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Feltarbeid planlegges etter at tilbudet er akseptert. Tidspunkt og videre fremdrift vises i portalen.
                    </p>
                  </div>
                )}

                {expandedProcessStep === 5 && (
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Rapport
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {reportPublished
                        ? customerReportLabel + " er ferdig og tilgjengelig i kundeportalen."
                        : "Rapporten blir tilgjengelig her når feltarbeid, dokumentasjon og kvalitetssikring er ferdig."}
                    </p>
                    {reportPublished && (
                      <button
                        type="button"
                        onClick={() => setReportExpanded(true)}
                        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-extrabold text-amber-300 hover:bg-amber-500/15"
                      >
                        <FileText className="w-4 h-4" />
                        Åpne rapport
                      </button>
                    )}
                  </div>
                )}

                {expandedProcessStep === 6 && (
                  <div>
                    <p className="text-sm font-extrabold text-white">Videre oppfølging</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {followupSchedule
                        ? "Her følger du anbefalingen fra prosjektansvarlig etter at rapporten er publisert."
                        : "Når rapporten er vurdert, vil eventuell anbefalt videre oppfølging vises her."}
                    </p>
                  </div>
                )}
                  </>
                )}
              </div>
            )}
          </div>
        </section>


        {!originalWorkFinished && reportPublished && !customerNextStep && (loadingFollowup || followupSchedule || followupError) && (
          <section className="rounded-3xl border border-cyan-500/30 bg-[#0b0f17] p-5 md:p-7 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-cyan-300">
                  <CalendarCheck className="w-3.5 h-3.5" />
                  Planlegging av videre arbeid
                </div>

                <h2 className="mt-3 text-xl md:text-2xl font-black text-white">
                  {followupSchedule?.service === "service"
                    ? "Tidspunkt for service"
                    : followupSchedule?.service === "takkontroll"
                    ? "Tidspunkt for vedlikeholdskontroll"
                    : "Tidspunkt for videre oppfølging"}
                </h2>

                {loadingFollowup ? (
                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                    Henter planlegging...
                  </div>
                ) : followupSchedule ? (
                  <>
                    <p className="mt-2 text-xs md:text-sm leading-6 text-slate-400">
                      {followupSchedule.comment ||
                        `Prosjektansvarlig har foreslått tidspunkt for ${getServiceLabel(
                          followupSchedule.service
                        ).toLowerCase()}.`}
                    </p>

                    {followupSchedule.proposed_by_name && (
                      <p className="mt-2 text-[11px] text-slate-500">
                        Foreslått av {followupSchedule.proposed_by_name}
                      </p>
                    )}
                  </>
                ) : null}
              </div>

              {followupSchedule && (
                <div className="min-w-[240px] rounded-2xl border border-slate-800 bg-slate-950/65 p-4">
                  <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-black text-white">
                    {["foreslatt", "foreslatt_av_prosjektleder"].includes(
                      followupSchedule.status
                    )
                      ? "Venter på ditt svar"
                      : followupSchedule.status === "foreslatt_av_kunde"
                      ? "Ditt forslag er sendt"
                      : followupSchedule.status === "bekreftet"
                      ? scheduleConfirmedByPhone
                        ? "Avtalt per telefon"
                        : "Bekreftet"
                      : followupSchedule.status === "utsatt"
                      ? "Avtales senere"
                      : followupSchedule.status === "utlopt"
                      ? "Forslaget er utløpt"
                      : followupSchedule.status === "avvist"
                      ? "Nei takk registrert"
                      : followupSchedule.status}
                  </p>

                  {followupSchedule.expires_at &&
                    ["foreslatt", "foreslatt_av_prosjektleder"].includes(
                      followupSchedule.status
                    ) && (
                      <p className="mt-1 text-[10px] text-slate-500">
                        Forslaget gjelder til{" "}
                        {new Date(
                          String(followupSchedule.expires_at).replace(" ", "T")
                        ).toLocaleDateString("nb-NO")}
                      </p>
                    )}
                </div>
              )}
            </div>

            {followupError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {followupError}
              </div>
            )}
            {followupMessage && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                {followupMessage}
              </div>
            )}

            {followupSchedule &&
              ["foreslatt", "foreslatt_av_prosjektleder"].includes(
                followupSchedule.status
              ) &&
              !Boolean(Number(followupSchedule.locked)) && (
                <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/55 p-4 md:p-5">
                  <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                    Prosjektleders forslag
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="text-lg font-black text-white">
                      {formatBookingDate(followupSchedule.schedule_date)}
                    </span>
                    <span className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-sm font-black text-cyan-300">
                      kl. {String(followupSchedule.start_time).substring(0, 5)}
                    </span>
                  </div>

                  <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-3">
                    <p className="text-[10px] leading-5 text-amber-100/80">
                      Ved bekreftelse gjelder avbestillingsfrist: senest 7 dager før avtalt tidspunkt.
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={updatingFollowup}
                      onClick={() => respondToFollowup("customer_confirm")}
                      className="rounded-xl bg-[#F5B800] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                    >
                      {updatingFollowup ? "Lagrer..." : "Godta tidspunkt"}
                    </button>
                    <button
                      type="button"
                      disabled={updatingFollowup}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Vil du takke nei til den foreslåtte vedlikeholdskontrollen?"
                          )
                        ) {
                          void respondToFollowup("customer_decline");
                        }
                      }}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-extrabold text-red-200 hover:bg-red-500/15 disabled:opacity-50"
                    >
                      Nei takk
                    </button>
                    <button
                      type="button"
                      disabled={updatingFollowup}
                      onClick={() => {
                        setShowCustomerTimeProposal((current) => !current);
                        setFollowupDate(followupSchedule.schedule_date || "");
                        setFollowupTime(
                          followupSchedule.start_time
                            ? String(followupSchedule.start_time).substring(0, 5)
                            : ""
                        );
                      }}
                      className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/15 disabled:opacity-50"
                    >
                      Foreslå annet tidspunkt
                    </button>
                  </div>

                  {showCustomerTimeProposal && (
                    <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                      <p className="text-xs font-extrabold text-white">
                        Foreslå et tidspunkt som passer bedre
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-slate-500">
                        Forslaget sendes til prosjektleder. Det opprinnelige
                        tidspunktet beholdes til prosjektleder har tatt stilling.
                      </p>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
                        <input
                          type="date"
                          value={followupDate}
                          onChange={(e) => setFollowupDate(e.target.value)}
                          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]"
                        />
                        <input
                          type="time"
                          value={followupTime}
                          onChange={(e) => setFollowupTime(e.target.value)}
                          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]"
                        />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={
                            updatingFollowup || !followupDate || !followupTime
                          }
                          onClick={() =>
                            respondToFollowup("customer_propose_time")
                          }
                          className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                        >
                          Send nytt forslag
                        </button>
                        <button
                          type="button"
                          disabled={updatingFollowup}
                          onClick={() => setShowCustomerTimeProposal(false)}
                          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                        >
                          Avbryt
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            {followupSchedule?.status === "foreslatt_av_kunde" && (
              <div className="mt-5 rounded-2xl border border-violet-500/25 bg-violet-500/[0.05] p-4 md:p-5">
                <p className="text-xs font-black text-violet-200">
                  Forslaget ditt er sendt til prosjektleder
                </p>
                <p className="mt-2 text-sm font-black text-white">
                  {followupSchedule.customer_proposed_date
                    ? formatBookingDate(followupSchedule.customer_proposed_date)
                    : "Ny dato"}{" "}
                  kl.{" "}
                  {followupSchedule.customer_proposed_time
                    ? String(followupSchedule.customer_proposed_time).substring(
                        0,
                        5
                      )
                    : "--:--"}
                </p>
                <p className="mt-2 text-[11px] leading-5 text-slate-400">
                  Prosjektleder kan godta forslaget eller sende et nytt tidspunkt
                  tilbake til deg.
                </p>
              </div>
            )}

            {followupSchedule?.status === "bekreftet" && (
              <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <CalendarCheck className="mt-0.5 h-5 w-5 text-emerald-300" />
                    <div>
                      <p className="text-xs font-black text-emerald-200">
                        {scheduleConfirmedByPhone
                          ? "Tidspunkt avtalt per telefon"
                          : "Tidspunkt bekreftet"}
                      </p>
                      <p className="mt-1 text-sm font-black text-white">
                        {formatBookingDate(followupSchedule.schedule_date)} kl.{" "}
                        {String(followupSchedule.start_time).substring(0, 5)}
                      </p>

                      {followupSchedule.cancellation_deadline && (
                        <p className="mt-2 text-[10px] text-slate-400">
                          Ordinær avbestillingsfrist:{" "}
                          <strong className="text-slate-200">
                            {new Date(
                              String(followupSchedule.cancellation_deadline).replace(
                                " ",
                                "T"
                              )
                            ).toLocaleString("nb-NO", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>
                        </p>
                      )}

                      <p className="mt-1 text-[10px] text-slate-500">
                        Avbestilling må skje senest 7 dager før avtalt tidspunkt.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={
                      updatingFollowup ||
                      followupSchedule.cancellation_allowed === false
                    }
                    onClick={() => {
                      if (
                        window.confirm(
                          "Vil du avbestille den bekreftede avtalen?"
                        )
                      ) {
                        void respondToFollowup("customer_decline");
                      }
                    }}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-extrabold text-red-200 hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {followupSchedule.cancellation_allowed === false
                      ? "Avbestillingsfrist utløpt"
                      : "Avbestill avtale"}
                  </button>
                </div>

                {followupSchedule.cancellation_allowed === false && (
                  <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-[10px] leading-5 text-amber-100/80">
                    Fristen for ordinær avbestilling er utløpt. Kontakt oss dersom
                    avtalen må endres.
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {false && reportPublished && (
          <section id="customer-report" className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-emerald-500/35 bg-[#0b0f17] p-5 md:p-7 shadow-2xl">
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/[0.06] blur-3xl" />

            <div className="relative">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.7fr)_280px] gap-5">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Rapport klar
                  </div>

                  <div className="mt-3 flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center shrink-0">
                      <FileCheck2 className="w-5 h-5 text-emerald-400" />
                    </div>

                    <div>
                      <h2 className="text-2xl md:text-3xl font-black text-white">
                        {customerReportLabel}
                      </h2>
                      <p className="mt-1.5 max-w-2xl text-xs md:text-sm leading-6 text-slate-400">
                        Rapporten er ferdig kvalitetssikret og tilgjengelig i kundeportalen.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 md:grid-cols-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/55">
                    <div className="p-4 border-b md:border-b-0 border-r border-slate-800">
                      <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                        Kvalitetssikret av
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-white">
                        Fagansvarlig
                      </p>
                    </div>
                    <div className="p-4 border-b md:border-b-0 md:border-r border-slate-800">
                      <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                        Klar dato
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-white">
                        {reportPublishedDate || "Tilgjengelig nå"}
                      </p>
                    </div>
                    <div className="p-4 border-r border-slate-800">
                      <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                        Sist oppdatert
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-white">
                        {report?.updated_at
                          ? new Date(
                              String(report?.updated_at).replace(" ", "T")
                            ).toLocaleDateString("nb-NO", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })
                          : reportPublishedDate || "Tilgjengelig nå"}
                      </p>
                    </div>
                    <div className="p-4">
                      <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                        Rapportens lengde
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-white">
                        {digitalReportSections.length} faglige deler
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => setReportExpanded((current) => !current)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-5 py-3 text-xs font-black text-slate-950 hover:bg-amber-400"
                    >
                      <FileText className="w-4 h-4" />
                      {reportExpanded ? "Skjul rapport" : "Åpne rapport"}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadReport}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-xs font-extrabold text-slate-100 hover:bg-slate-900"
                    >
                      <Download className="w-4 h-4" />
                      Last ned PDF
                    </button>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 min-h-[230px]">
                  <iframe
                    src={`${apiAssetUrl(
                      report?.pdf_url
                    )}#page=1&zoom=page-width&toolbar=0&navpanes=0&scrollbar=0`}
                    title="Forhåndsvisning av tilstandsrapport"
                    className="absolute inset-0 h-full w-full bg-white pointer-events-none"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />

                  <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-red-500/95 px-2 py-1 text-[9px] font-black text-white shadow-lg">
                    PDF
                  </span>

                  <button
                    type="button"
                    onClick={() => setReportExpanded(true)}
                    className="absolute inset-0 z-10 cursor-pointer"
                    aria-label="Åpne tilstandsrapport"
                    title="Åpne tilstandsrapport"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReportExpanded((current) => !current)}
                className="mt-5 w-full rounded-2xl border border-slate-800 bg-slate-950/65 px-4 py-4 text-left hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white">
                      Rapportens innhold – {digitalReportSections.length} faglige deler
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500 truncate md:whitespace-normal">
                      {digitalReportSections.map((section) => section.title).join("  •  ")}
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 shrink-0 text-slate-400 transition-transform ${
                      reportExpanded ? "rotate-90" : ""
                    }`}
                  />
                </div>
              </button>

              {reportExpanded && (
                <div className="mt-4 space-y-3">
                  {digitalReportSections.map((section) => (
                    <article
                      key={`${section.number}-${section.title}`}
                      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/55"
                    >
                      <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-900/45 px-4 py-3.5">
                        <div className="w-7 h-7 rounded-lg border border-amber-500/20 bg-amber-500/10 flex items-center justify-center text-[10px] font-black text-amber-300">
                          {section.number}
                        </div>
                        <h3 className="text-xs md:text-sm font-extrabold text-white">
                          {section.title}
                        </h3>
                      </div>
                      <div className="p-4 md:p-5">
                        <DigitalReportBody body={section.body} />
                      </div>
                    </article>
                  ))}

                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-white">
                        Trenger du rapporten som dokument?
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Last ned komplett PDF for arkiv, forsikring eller videre dokumentasjon.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadReport}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-slate-100 hover:bg-slate-800"
                    >
                      <Download className="w-4 h-4" />
                      Last ned PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {false && reportPublished && customerNextStep && (
          <section className="mb-6 rounded-3xl border border-amber-500/30 bg-[#0b0f17] p-5 shadow-xl md:p-7" aria-label="Neste tiltak">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-300">Neste tiltak etter Rapport 1</p>
                <h2 className="mt-2 text-lg font-black text-white">{customerNextStep?.title}</h2>
                <p className="mt-2 text-xs font-bold text-amber-200">
                  {customerNextStep?.status === "offer_in_progress" ? "Pristilbud under utarbeidelse" :
                   customerNextStep?.status === "offer_ready" ? "Pristilbud klart" :
                   customerNextStep?.status === "offer_accepted" ? "Pristilbud akseptert" : "Videre oppfølging registrert"}
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{customerNextStep?.message}</p>
                {customerNextStep?.annual_roof_inspection_recommended && (
                  <p className="mt-4 border-t border-slate-800 pt-3 text-xs leading-5 text-slate-400">
                    Vi anbefaler også årlig takkontroll som forebyggende vedlikehold, uavhengig av videre utbedring.
                  </p>
                )}
                {customerNextStep?.status === "offer_ready" && (
                  <button type="button" onClick={() => openCustomerPortalView("offers")}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#F5B800] px-4 py-2.5 text-xs font-black text-slate-950">
                    Se pristilbud <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </section>
        )}


        {false && completionReportPublished && (
          <section
            id="customer-report-2"
            className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-[#0b0f17] p-5 md:p-7 shadow-2xl"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10">
                  <FileCheck2 className="h-6 w-6 text-cyan-300" />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300">
                    Oppdatert dokumentasjon
                  </p>
                  <h2 className="mt-1 text-xl font-black text-white">
                    Rapport 2 – etter utbedring
                  </h2>
                  <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-400">
                    Servicearbeidet er ferdigstilt og den oppdaterte rapporten viser
                    utførte tiltak og registrert tilstand etter utbedring.
                  </p>
                  <p className="mt-2 text-[10px] text-slate-500">
                    Publisert {completionReportPublishedDate || "Tilgjengelig nå"}
                    {completionReport?.revision_no
                      ? ` · Revisjon ${completionReport?.revision_no}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCompletionReportExpanded((current) => !current)
                  }
                  className="rounded-xl bg-cyan-500 px-5 py-3 text-xs font-black text-slate-950 hover:bg-cyan-400"
                >
                  {completionReportExpanded ? "Skjul Rapport 2" : "Se Rapport 2"}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCompletionReport}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 text-xs font-black text-cyan-200"
                >
                  <Download className="h-4 w-4" />
                  Åpne PDF
                </button>
              </div>
            </div>

            {completionReportExpanded && (
              <div className="mt-5 space-y-3">
                {completionReportSections.map((section) => (
                  <article
                    key={`completion-${section.number}-${section.title}`}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/55"
                  >
                    <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-900/45 px-4 py-3.5">
                      <div className="grid h-7 w-7 place-items-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-[10px] font-black text-cyan-300">
                        {section.number}
                      </div>
                      <h3 className="text-xs font-extrabold text-white md:text-sm">
                        {section.title}
                      </h3>
                    </div>
                    <div className="p-4 md:p-5">
                      <DigitalReportBody body={section.body} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {isInitialFieldFlow && followupSchedule && !initialScheduleConfirmed && (
          <section id="customer-schedule" className={`scroll-mt-24 rounded-3xl border p-5 md:p-7 shadow-xl ${
            initialScheduleReady
              ? "border-emerald-500/35 bg-emerald-500/[0.05]"
              : "border-cyan-500/30 bg-[#0b0f17]"
          }`}>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] ${
                  initialScheduleReady
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                    : "border-cyan-500/25 bg-cyan-500/10 text-cyan-300"
                }`}>
                  <CalendarCheck className="w-3.5 h-3.5" />
                  {initialScheduleReady
                    ? scheduleConfirmedByPhone
                      ? "Tidspunkt avtalt per telefon"
                      : "Tidspunkt bekreftet"
                    : `Foreslått tidspunkt for ${initialServiceLabelLower}`}
                </div>
                <h2 className="mt-3 text-xl md:text-2xl font-black text-white">
                  {initialScheduleReady
                    ? `${initialServiceLabel} er avtalt`
                    : initialScheduleConfirmed
                    ? "Tidspunktet er registrert"
                    : "Passer dette tidspunktet?"}
                </h2>
                <p className="mt-2 text-xs md:text-sm leading-6 text-slate-400">
                  {initialScheduleReady
                    ? scheduleConfirmedByPhone
                      ? "Oppdrag og tidspunkt er bekreftet. Tidspunktet ble avtalt med oss per telefon."
                      : "Oppdraget er godkjent og tidspunktet er bekreftet. Vi kommer til adressen som avtalt."
                    : initialScheduleConfirmed
                    ? "Tidspunktet er registrert. Oppdraget blir endelig planlagt når pris og vilkår er akseptert."
                    : initialOfferAccepted
                    ? "Oppdraget er godkjent. Bekreft tidspunktet eller foreslå en annen tid som passer bedre."
                    : "Tidspunktet er foreslått og holdes av til deg. Godkjenn oppdraget i pris- og vilkårsseksjonen nedenfor før du bekrefter tidspunktet."}
                </p>
                {followupSchedule.comment && (
                  <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/55 px-4 py-3 text-[11px] leading-5 text-slate-300">{followupSchedule.comment}</p>
                )}
              </div>
              <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-950/65 p-4 sm:min-w-[330px]">
                <p className="text-[9px] uppercase tracking-wider font-black text-slate-500">
                  {initialScheduleReady ? "Avtalt tidspunkt" : "Foreslått tidspunkt"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="text-base font-black text-white">{formatBookingDate(followupSchedule.schedule_date)}</span>
                  <span className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-sm font-black text-cyan-300">kl. {String(followupSchedule.start_time).substring(0, 5)}</span>
                </div>
                {!initialScheduleConfirmed && initialSchedulePending && (
                  <div className="mt-4 space-y-3">
                    {!initialOfferAccepted && (
                      <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-3 text-[10px] leading-5 text-amber-100/80">Godkjenn oppdraget først. Deretter kan du bekrefte eller foreslå et annet tidspunkt.</div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={updatingFollowup || !initialOfferAccepted} onClick={() => respondToFollowup("customer_confirm")} className="rounded-xl bg-[#F5B800] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40">{updatingFollowup ? "Lagrer..." : "Bekreft tidspunkt"}</button>
                      <button type="button" disabled={updatingFollowup || !initialOfferAccepted} onClick={() => { setFollowupDate(followupSchedule.schedule_date || ""); setFollowupTime(followupSchedule.start_time ? String(followupSchedule.start_time).substring(0, 5) : ""); setShowCustomerTimeProposal((current) => !current); }} className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/15 disabled:cursor-not-allowed disabled:opacity-40">Foreslå annen tid</button>
                    </div>
                    {showCustomerTimeProposal && initialOfferAccepted && (
                      <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-4">
                        <p className="text-xs font-extrabold text-white">Foreslå et tidspunkt som passer bedre</p>
                        <p className="mt-1 text-[10px] leading-4 text-slate-500">Forslaget sendes til prosjektansvarlig for bekreftelse.</p>
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"><input type="date" value={followupDate} onChange={(e) => setFollowupDate(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]" /><input type="time" value={followupTime} onChange={(e) => setFollowupTime(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white [color-scheme:dark]" /></div>
                        <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={updatingFollowup || !followupDate || !followupTime} onClick={() => respondToFollowup("customer_propose_time")} className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-400 disabled:opacity-50">Send nytt forslag</button><button type="button" disabled={updatingFollowup} onClick={() => setShowCustomerTimeProposal(false)} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300">Avbryt</button></div>
                      </div>
                    )}
                  </div>
                )}
                {initialScheduleStatus === "foreslatt_av_kunde" && (
                  <div className="mt-4 rounded-xl border border-violet-500/25 bg-violet-500/[0.05] px-4 py-3 text-xs text-violet-200">Tidsforslaget ditt er sendt til prosjektansvarlig og venter på svar.</div>
                )}
                {initialScheduleReady && !preinspection?.submitted_at && (
                  <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] px-4 py-3 text-[10px] leading-5 text-emerald-100/80">Neste steg: send inn opplysninger, bilder eller dokumenter som kan hjelpe oss å forberede besøket.</div>
                )}
              </div>
            </div>
          </section>
        )}

        {((inq.stage === "digital_befaring" && !preinspection?.submitted_at) ||
          (isInitialFieldFlow && initialOfferAccepted && initialScheduleConfirmed && !preinspection?.submitted_at)) && (
          <section id="customer-documents" className="scroll-mt-24 bg-[#0b0f17] border border-emerald-500/30 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setShowPreinspectionForm(false)}
                    className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 transition hover:text-slate-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Tilbake til dashboard
                  </button>

                  <h3 className="font-extrabold text-lg text-white">
                    {isInitialFieldFlow ? `Opplysninger før ${initialServiceLabelLower}` : "Opplysninger før digital befaring"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                    {isInitialFieldFlow
                      ? `Gi teamet et best mulig grunnlag før ${initialServiceLabelLower}. Du kan laste opp bilder, rapporter og annen dokumentasjon som er relevant for besøket.`
                      : "Gi prosjektansvarlig et best mulig grunnlag før den digitale vurderingen. Du kan lagre underveis og sende inn når du er ferdig."}
                  </p>
                </div>
              </div>

              {preinspection?.submitted_at && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Sendt inn
                </span>
              )}
            </div>

            {preinspectionError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300">
                {preinspectionError}
              </div>
            )}

            {preinspectionMessage && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-xs text-emerald-300">
                {preinspectionMessage}
              </div>
            )}

            {loadingPreinspection ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                Henter skjema...
              </div>
            ) : (
              <div className="space-y-7">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-white mb-1.5">
                      Hva er problemet? *
                    </label>
                    <textarea
                      value={problemDescription}
                      onChange={(e) => setProblemDescription(e.target.value)}
                      placeholder="Beskriv hva du opplever, hvor problemet er og hvordan det viser seg..."
                      className="w-full min-h-[140px] bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white leading-6 outline-none focus:border-emerald-500 resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Når oppstod problemet?
                      </label>
                      <input
                        type="date"
                        value={problemStartedDate}
                        onChange={(e) => setProblemStartedDate(e.target.value)}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Når ble problemet oppdaget?
                      </label>
                      <input
                        type="date"
                        value={problemDiscoveredDate}
                        onChange={(e) => setProblemDiscoveredDate(e.target.value)}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  <FileUploadBox
                    title="Bilder av problemet"
                    description="Last gjerne opp oversiktsbilder og nærbilder."
                    category="photo"
                    files={filesForCategory("photo")}
                    uploading={uploadingCategory === "photo"}
                    feedback={uploadFeedback["photo"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                    onFiles={(files) =>
                      uploadPreinspectionFiles("photo", files)
                    }
                    icon={<ImagePlus className="w-4 h-4" />}
                  />
                </div>

                <QuestionSection
                  title="Forsikring"
                  icon={<ShieldCheck className="w-4 h-4 text-amber-400" />}
                  question="Har det vært en forsikringssak knyttet til problemet eller bygningsdelen?"
                  value={insuranceCase}
                  onChange={setInsuranceCase}
                >
                  {insuranceCase === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={insuranceDetails}
                        onChange={(e) => setInsuranceDetails(e.target.value)}
                        placeholder="Beskriv forsikringssaken, eventuelt skadenummer og hva som ble vurdert..."
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-amber-500 resize-y"
                      />
                      <FileUploadBox
                        title="Forsikringsdokumenter"
                        description="Takst, skadebrev, korrespondanse eller annen dokumentasjon."
                        category="insurance"
                        files={filesForCategory("insurance")}
                        uploading={uploadingCategory === "insurance"}
                    feedback={uploadFeedback["insurance"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("insurance", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Andre selskaper"
                  icon={<Building2 className="w-4 h-4 text-blue-400" />}
                  question="Har andre selskaper, håndverkere eller fagpersoner vært involvert?"
                  value={otherCompaniesInvolved}
                  onChange={setOtherCompaniesInvolved}
                >
                  {otherCompaniesInvolved === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={otherCompaniesDetails}
                        onChange={(e) => setOtherCompaniesDetails(e.target.value)}
                        placeholder="Hvem var involvert, når og hva gjorde eller vurderte de?"
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500 resize-y"
                      />
                      <FileUploadBox
                        title="Dokumenter fra andre aktører"
                        description="Rapporter, fakturaer, e-poster, tilbud eller annen dokumentasjon."
                        category="other_company"
                        files={filesForCategory("other_company")}
                        uploading={uploadingCategory === "other_company"}
                    feedback={uploadFeedback["other_company"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("other_company", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Arbeid på boligen / eiendommen"
                  icon={<Hammer className="w-4 h-4 text-purple-400" />}
                  question="Har det blitt utført arbeid på boligen eller eiendommen siden kjøp/overtakelse?"
                  value={workSinceTakeover}
                  onChange={setWorkSinceTakeover}
                >
                  {workSinceTakeover === "yes" && (
                    <div className="space-y-4 mt-4">
                      <textarea
                        value={workDescription}
                        onChange={(e) => setWorkDescription(e.target.value)}
                        placeholder="Beskriv hvilket arbeid som er utført, når det ble gjort og på hvilken del av bygget..."
                        className="w-full min-h-[110px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-purple-500 resize-y"
                      />

                      <InlineYesNo
                        label="Ble arbeidet utført av fagfolk?"
                        value={workPerformedByProfessionals}
                        onChange={setWorkPerformedByProfessionals}
                      />

                      {workPerformedByProfessionals === "yes" && (
                        <FileUploadBox
                          title="Dokumentasjon fra fagfolk"
                          description="Faktura, kontrakt, samsvarserklæring, FDV eller lignende."
                          category="professional_work"
                          files={filesForCategory("professional_work")}
                          uploading={uploadingCategory === "professional_work"}
                    feedback={uploadFeedback["professional_work"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                          onFiles={(files) =>
                            uploadPreinspectionFiles("professional_work", files)
                          }
                          icon={<FileCheck2 className="w-4 h-4" />}
                        />
                      )}

                      <InlineYesNo
                        label="Har du selv utført fagmessig arbeid?"
                        value={selfPerformedWork}
                        onChange={setSelfPerformedWork}
                      />

                      <FileUploadBox
                        title="Dokumentasjon / bilder av tidligere arbeid"
                        description="Bilder, beskrivelser, fakturaer eller annen dokumentasjon."
                        category="previous_work"
                        files={filesForCategory("previous_work")}
                        uploading={uploadingCategory === "previous_work"}
                    feedback={uploadFeedback["previous_work"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("previous_work", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <QuestionSection
                  title="Byggesak"
                  icon={<FileText className="w-4 h-4 text-cyan-400" />}
                  question="Har det blitt søkt om tiltak i forbindelse med byggesak?"
                  value={buildingApplication}
                  onChange={setBuildingApplication}
                >
                  {buildingApplication === "yes" && (
                    <div className="space-y-3 mt-4">
                      <textarea
                        value={buildingApplicationDetails}
                        onChange={(e) =>
                          setBuildingApplicationDetails(e.target.value)
                        }
                        placeholder="Beskriv tiltaket, kommunen/saksnummeret dersom kjent og hva søknaden gjaldt..."
                        className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-cyan-500 resize-y"
                      />
                      <FileUploadBox
                        title="Byggesaksdokumenter"
                        description="Vedtak, søknader, tegninger eller annen kommunal dokumentasjon."
                        category="building_case"
                        files={filesForCategory("building_case")}
                        uploading={uploadingCategory === "building_case"}
                    feedback={uploadFeedback["building_case"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                        onFiles={(files) =>
                          uploadPreinspectionFiles("building_case", files)
                        }
                        icon={<Paperclip className="w-4 h-4" />}
                      />
                    </div>
                  )}
                </QuestionSection>

                <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-extrabold text-white">
                      Vedlikehold og kontroll
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Oppgi når det sist ble utført vedlikehold, kontroll eller reparasjon.
                    </p>
                  </div>

                  <input
                    type="date"
                    value={lastMaintenanceDate}
                    onChange={(e) => setLastMaintenanceDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    className="w-full sm:w-72 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 cursor-pointer [color-scheme:dark]"
                  />

                  <textarea
                    value={lastMaintenanceDetails}
                    onChange={(e) => setLastMaintenanceDetails(e.target.value)}
                    placeholder="Hva ble kontrollert, vedlikeholdt eller reparert, og hvem utførte arbeidet?"
                    className="w-full min-h-[100px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 resize-y"
                  />

                  <FileUploadBox
                    title="Vedlikeholdsdokumentasjon"
                    description="Servicehistorikk, fakturaer, kontrollrapporter eller bilder."
                    category="maintenance"
                    files={filesForCategory("maintenance")}
                    uploading={uploadingCategory === "maintenance"}
                    feedback={uploadFeedback["maintenance"]}

                    deletingFileId={deletingPreinspectionFileId}

                    canDelete={!Boolean(preinspection?.submitted_at)}

                    onDelete={deletePreinspectionFile}
                    onFiles={(files) =>
                      uploadPreinspectionFiles("maintenance", files)
                    }
                    icon={<Paperclip className="w-4 h-4" />}
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-white mb-1.5">
                    Er det noe annet prosjektansvarlig bør vite?
                  </label>
                  <textarea
                    value={additionalInformation}
                    onChange={(e) => setAdditionalInformation(e.target.value)}
                    placeholder={isInitialFieldFlow ? `Andre opplysninger som kan være relevante før ${initialServiceLabelLower}...` : "Andre opplysninger som kan være relevante før den digitale befaringen..."}
                    className="w-full min-h-[120px] bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white leading-6 outline-none focus:border-emerald-500 resize-y"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:justify-end border-t border-slate-800 pt-5">
                  <button
                    type="button"
                    onClick={() => savePreinspection(false)}
                    disabled={savingPreinspection}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingPreinspection ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Lagre utkast
                  </button>

                  <button
                    type="button"
                    onClick={() => savePreinspection(true)}
                    disabled={savingPreinspection || !problemDescription.trim()}
                    className="px-5 py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {savingPreinspection ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                    Send inn opplysninger
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {!originalWorkFinished && (offers.length > 0 || recommendedService) &&
          inq.stage !== "digital_befaring" && (
            <section id="customer-offers" className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0b0f17] p-5 md:p-7 shadow-2xl">
              <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-500/[0.04] blur-3xl" />

              <div className="relative">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#F5B800] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-xl md:text-2xl text-white">
                        {isInitialFieldFlow ? `Bekreft ${initialServiceLabelLower}` : "Tilbud og avtaler"}
                      </h3>
                      <p className="mt-1.5 text-xs md:text-sm text-slate-400">
                        {isInitialFieldFlow
                          ? initialScheduleConfirmed
                            ? "Her ser du hva vi skal gjøre, avtalte satser og avtalt tidspunkt. Godkjenn oppdraget for å gå videre til opplysningene før besøket."
                            : "Her ser du hva vi skal gjøre, avtalte satser og foreslått tidspunkt. Godkjenn oppdraget først, og bekreft deretter tidspunktet."
                          : "Her ser du tilbud som er sendt i denne saken. Åpne tilbud krever svar, mens tidligere tilbud ligger samlet som historikk."}
                      </p>
                    </div>
                  </div>

                  {offers.length > 1 && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2 text-[10px] font-extrabold text-slate-300">
                      <FileCheck2 className="w-4 h-4 text-amber-300" />
                      {offers.length} tilbud i saken
                    </div>
                  )}
                </div>

                {offerError && (
                  <div className="mb-4 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300">
                    {offerError}
                  </div>
                )}

                {offerMessage && (
                  <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-xs text-emerald-300">
                    {offerMessage}
                  </div>
                )}

                {loadingOffer ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                    Henter tilbud...
                  </div>
                ) : offers.length === 0 ? (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex items-start gap-3">
                    {String(inq.status || "").toLowerCase() === "planlagt" ||
                    Boolean(inq.booking_date && inq.booking_time) ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-extrabold text-white">
                            Avtale registrert
                          </p>
                          <p className="text-xs text-slate-400 mt-1 leading-5">
                            Videre arbeid er avtalt og planlagt. Tilbuds- og avtalehistorikken vises her når den er tilgjengelig.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <Clock3 className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-extrabold text-white">
                            Tilbud under utarbeidelse
                          </p>
                          <p className="text-xs text-slate-400 mt-1 leading-5">
                            Vi har registrert anbefalt videre oppfølging. Tilbudet blir tilgjengelig her når det er kontrollert og publisert.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {offers
                      .filter((item) => item.status === "publisert" && !offerExpired(item))
                      .map((item) => {
                        // Åpne tilbud krever handling fra kunden og skal derfor
                        // alltid vises utvidet. Det gjør pris, vilkår og knapper
                        // synlige uten at kunden må forstå at raden kan åpnes.
                        const expanded = true;

                        return (
                          <div
                            key={item.id}
                            className="overflow-hidden rounded-2xl border border-amber-500/45 bg-gradient-to-r from-amber-500/[0.035] to-slate-950/50"
                          >
                            <button
                              type="button"
                              onClick={() => undefined}
                              className="w-full flex items-center justify-between gap-4 px-4 md:px-5 py-4 text-left"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="text-sm font-black text-amber-300">
                                  {item.offer_number || "Tilbud"}
                                </span>
                                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-300">
                                  Åpent
                                </span>
                                <span className="truncate text-sm text-slate-300">
                                  {item.title || getServiceLabel(item.service)}
                                </span>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                {item.published_at && (
                                  <div className="hidden sm:block text-right">
                                    <p className="text-[9px] uppercase font-black text-slate-600">
                                      Publisert
                                    </p>
                                    <p className="text-[10px] font-bold text-slate-400">
                                      {new Date(
                                        String(item.published_at).replace(" ", "T")
                                      ).toLocaleDateString("nb-NO")}
                                    </p>
                                  </div>
                                )}
                                <ChevronRight
                                  className={`w-4 h-4 text-slate-400 transition-transform ${
                                    expanded ? "rotate-90" : ""
                                  }`}
                                />
                              </div>
                            </button>

                            {expanded && (
                              <div className="border-t border-amber-500/15 p-4 md:p-5">
                                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(270px,0.85fr)] gap-4">
                                  <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                                      <div>
                                        <p className="text-[10px] uppercase tracking-[0.14em] font-black text-slate-300">
                                          Bestillingsoppsummering
                                        </p>
                                        {item.title && (
                                          <p className="mt-1 text-[11px] text-slate-500">
                                            {item.title}
                                          </p>
                                        )}
                                      </div>

                                      <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-extrabold text-emerald-300">
                                        {getServiceLabel(
                                          item.service || recommendedService
                                        )}
                                      </span>
                                    </div>

                                    <div className="divide-y divide-slate-800 text-xs md:text-sm">
                                      {String(item.pricing_mode || "").toLowerCase() === "fixed" && formatOfferAmount(item.fixed_price) ? (
                                        <div className="flex items-center justify-between gap-5 py-3.5"><span className="text-slate-400">Fastpris</span><strong className="text-white text-right">kr {formatOfferAmount(item.fixed_price)},- eks. mva</strong></div>
                                      ) : (
                                        <>
                                          {(formatOfferAmount(item.team_rate) || formatOfferAmount(item.hourly_rate)) && (
                                            <div className="flex items-center justify-between gap-5 py-3.5"><span className="text-slate-400">{formatOfferAmount(item.team_rate) ? "Team (2 personer)" : "Timesats"}</span><strong className="text-white text-right">kr {formatOfferAmount(item.team_rate ?? item.hourly_rate)},- eks. mva / time</strong></div>
                                          )}
                                          {formatOfferAmount(item.vehicle_rate) && (
                                            <div className="flex items-center justify-between gap-5 py-3.5"><span className="text-slate-400">Bil / drift</span><strong className="text-white text-right">kr {formatOfferAmount(item.vehicle_rate)},- eks. mva</strong></div>
                                          )}
                                        </>
                                      )}
                                      {item.material_note?.trim() && (
                                        <div className="flex items-start justify-between gap-5 py-3.5"><span className="text-slate-400">Eventuelt materiell</span><strong className="max-w-[65%] text-right text-white">{item.material_note}</strong></div>
                                      )}
                                    </div>

                                    <div className="pt-3.5 border-t border-slate-800">
                                      <p className="flex items-start gap-2 text-[11px] md:text-xs text-slate-300">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                        <span>
                                          {item.service === "service"
                                            ? "Relevant dokumentasjon av utført arbeid legges i saken."
                                            : "Relevante funn og observasjoner dokumenteres i saken."}
                                        </span>
                                      </p>
                                    </div>

                                    {item.description && (
                                      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/45 px-4 py-3.5">
                                        <p className="text-[10px] uppercase tracking-wider font-black text-slate-500">
                                          Om tjenesten
                                        </p>
                                        <p className="mt-1.5 text-[11px] md:text-xs leading-5 text-slate-300 whitespace-pre-wrap">
                                          {item.description}
                                        </p>
                                      </div>
                                    )}

                                    {item.terms && (
                                      <div className="mt-3 rounded-xl border border-amber-500/15 bg-amber-500/[0.04] px-4 py-3.5">
                                        <p className="text-[10px] uppercase tracking-wider font-black text-amber-300/80">
                                          Betingelser
                                        </p>
                                        <p className="mt-1.5 text-[11px] md:text-xs leading-5 text-slate-300 whitespace-pre-wrap">
                                          {item.terms}
                                        </p>
                                      </div>
                                    )}

                                    <label
                                      className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                                        expandedOfferId === item.id && offerTermsConfirmed
                                          ? "border-emerald-500/25 bg-emerald-500/[0.05]"
                                          : "border-amber-500/25 bg-amber-500/[0.05] animate-pulse"
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={
                                          expandedOfferId === item.id &&
                                          offerTermsConfirmed
                                        }
                                        onChange={(e) => {
                                          setExpandedOfferId(item.id);
                                          setOfferTermsConfirmed(
                                            e.target.checked
                                          );
                                          if (e.target.checked)
                                            setOfferError("");
                                        }}
                                        className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-950 accent-[#F5B800]"
                                      />
                                      <span className="text-[11px] font-bold text-slate-200 leading-5">
                                        Jeg har lest og godtar oppgitte priser og betingelser for dette oppdraget.
                                      </span>
                                    </label>
                                  </div>

                                  <div className="rounded-2xl border border-slate-800 bg-slate-950/65 p-5 flex flex-col">
                                    <p className="text-sm font-black text-white">
                                      Hva skjer videre?
                                    </p>

                                    <div className="mt-4 space-y-4">
                                      {(isInitialFieldFlow
                                        ? initialScheduleConfirmed
                                          ? [
                                              ["1", "Godkjenn oppdraget", "Les pris og vilkår, og godkjenn oppdraget når alt ser riktig ut."],
                                              [
                                                "2",
                                                "Tidspunkt avtalt",
                                                followupSchedule
                                                  ? `${formatBookingDate(
                                                      followupSchedule.schedule_date
                                                    )} kl. ${String(
                                                      followupSchedule.start_time
                                                    ).substring(0, 5)} er allerede avtalt og registrert. Du trenger ikke bekrefte tidspunktet på nytt.`
                                                  : "Tidspunktet er allerede avtalt og registrert.",
                                              ],
                                              ["3", "Forbered besøket", "Etter at oppdraget er godkjent kan du sende inn bilder, dokumenter og praktiske opplysninger før besøket."],
                                            ]
                                          : [
                                              ["1", "Godkjenn oppdraget", "Les pris og vilkår, og godkjenn oppdraget når alt ser riktig ut."],
                                              ["2", "Bekreft tidspunkt", followupSchedule ? "Vi har allerede foreslått et tidspunkt. Etter godkjenning kan du bekrefte tiden eller foreslå en annen." : "Når tidspunktet er klart kan du bekrefte det i kundeportalen."],
                                              ["3", "Forbered besøket", "Etter bekreftet tidspunkt kan du sende inn bilder, dokumenter og praktiske opplysninger før besøket."],
                                            ]
                                        : [
                                            ["1", "Godkjenn tilbudet", "Bekreft betingelsene for å akseptere tilbudet."],
                                            ["2", "Vi avtaler tidspunkt", "Vi kontakter deg for å avtale tidspunkt for utførelse."],
                                            ["3", "Utførelse og rapport", "Arbeidet gjennomføres og dokumenteres i saken."],
                                          ]
                                      ).map(([number, title, description]) => (
                                        <div
                                          key={number}
                                          className="flex items-start gap-3"
                                        >
                                          <div className="w-7 h-7 rounded-full border border-amber-500/30 bg-amber-500/[0.07] flex items-center justify-center text-[10px] font-black text-amber-300 shrink-0">
                                            {number}
                                          </div>
                                          <div>
                                            <p className="text-xs font-extrabold text-white">
                                              {title}
                                            </p>
                                            <p className="mt-0.5 text-[11px] leading-5 text-slate-500">
                                              {description}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="mt-auto pt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                      <button
                                        type="button"
                                        disabled={updatingOffer}
                                        onClick={() =>
                                          respondToOffer(item.id, "reject")
                                        }
                                        className="px-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-extrabold disabled:opacity-50"
                                      >
                                        {isInitialFieldFlow ? "Jeg ønsker ikke å gå videre" : "Avvis tilbud"}
                                      </button>

                                      <button
                                        type="button"
                                        disabled={
                                          updatingOffer ||
                                          !offerTermsConfirmed ||
                                          expandedOfferId !== item.id
                                        }
                                        onClick={() =>
                                          respondToOffer(item.id, "accept")
                                        }
                                        className={`px-4 py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed ${
                                          expandedOfferId === item.id && offerTermsConfirmed && !updatingOffer
                                            ? "animate-pulse"
                                            : ""
                                        }`}
                                      >
                                        {updatingOffer ? (
                                          <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                          <CheckCircle2 className="w-4 h-4" />
                                        )}
                                        {isInitialFieldFlow ? `Godta ${initialServiceLabelLower}` : "Aksepter tilbud"}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                    {offers
                      .filter(
                        (item) =>
                          item.status === "akseptert" ||
                          item.status === "avvist" || offerExpired(item)
                      )
                      .map((item) => {
                        const isAccepted = item.status === "akseptert";

                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl border px-4 md:px-5 py-4 ${
                              isAccepted
                                ? "border-emerald-500/20 bg-emerald-500/[0.045]"
                                : "border-slate-800 bg-slate-950/45"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="text-xs font-black text-slate-300">
                                  {item.offer_number || "Tilbud"}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${
                                    isAccepted
                                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                      : "border-slate-700 bg-slate-900 text-slate-400"
                                  }`}
                                >
                                  {isAccepted ? "Akseptert" : offerExpired(item) ? "Utløpt" : item.revision_resolution === "other_revision_accepted" ? "Annen revisjon valgt" : "Avvist"}
                                </span>
                                <span className="truncate text-sm text-slate-300">
                                  {item.title || getServiceLabel(item.service)}
                                </span>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="text-[9px] uppercase font-black text-slate-600">
                                  {isAccepted ? "Akseptert" : item.revision_resolution === "other_revision_accepted" ? "Annen revisjon akseptert" : "Avvist"}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400">
                                  {(() => {
                                    const date =
                                      item.accepted_at ||
                                      item.rejected_at ||
                                      item.published_at;
                                    return date
                                      ? new Date(
                                          String(date).replace(" ", "T")
                                        ).toLocaleDateString("nb-NO")
                                      : "";
                                  })()}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                    <div className="rounded-2xl border border-slate-800 bg-slate-950/55 p-4 md:p-5">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] flex items-center justify-center shrink-0">
                          <Info className="w-4 h-4 text-amber-300" />
                        </div>
                        <div>
                          <p className="text-xs md:text-sm font-extrabold text-white">
                            Fakturering skjer etter faktisk medgått tid og eventuelt materiell
                          </p>
                          <p className="mt-1 text-[11px] md:text-xs leading-5 text-slate-500">
                            Du får oversikt over avtalte satser i hvert tilbud. Endelig omfang fastslås når de tekniske forholdene undersøkes på stedet.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}



          </div>
                </div>
      </main>
      </div>

      {messageComposerOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !messageSending) {
              setMessageComposerOpen(false);
            }
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0b0f17] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 p-5 md:p-6">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-500/25 bg-amber-500/10">
                  <MessageSquare className="h-5 w-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">Send melding</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Meldingen sendes direkte til prosjektansvarlig for sak #{inq.id}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={messageSending}
                onClick={() => setMessageComposerOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-700 bg-slate-900 text-slate-400 transition hover:text-white disabled:opacity-50"
                aria-label="Lukk"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 md:p-6">
              {messageComposerError && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  {messageComposerError}
                </div>
              )}

              <textarea
                autoFocus
                rows={6}
                value={messageDraft}
                onChange={(e) => {
                  setMessageDraft(e.target.value);
                  if (messageComposerError) setMessageComposerError("");
                }}
                placeholder="Skriv meldingen din her..."
                className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950 p-4 text-sm leading-6 text-white outline-none transition focus:border-amber-500"
              />

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={messageSending}
                  onClick={() => setMessageComposerOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-xs font-bold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  disabled={messageSending || !messageDraft.trim()}
                  onClick={sendCustomerPortalMessage}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-5 py-3 text-xs font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {messageSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {messageSending ? "Sender..." : "Send melding"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {agreementPdfOpen && (restoreKorsgataAgreement || (!skipAgreementForWork && !simplifiedBusinessOrder)) && inquiryData?.inquiry?.id && (
        <CustomerAgreementPdfViewer
          inquiryId={Number(inquiryData.inquiry.id)}
          expectedTlvOfferId={restoreKorsgataAgreement ? 17 : (String(newestFollowupOffer?.status || "").toLowerCase() === "akseptert" ? Number(newestFollowupOffer?.id) : undefined)}
          sessionToken={previewMode ? "" : (
            window.localStorage.getItem(CUSTOMER_PORTAL_SESSION_STORAGE_KEY) || ""
          )}
          previewMode={previewMode}
          onClose={() => setAgreementPdfOpen(false)}
        />
      )}

      {liveInspectionOpen && !previewMode && inquiryData?.inquiry?.id && (
        <LiveInspectionRoom
          inquiryId={Number(inquiryData.inquiry.id)}
          role="customer"
          displayName={inq.customer_name || "Kunde"}
          onClose={() => setLiveInspectionOpen(false)}
        />
      )}
      
    </div>
  );
}





