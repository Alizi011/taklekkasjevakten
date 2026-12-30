import PdfChecklistImport from "../components/PdfChecklistImport";
import EmployeeFieldNotes from './EmployeeFieldNotes';
import SharedProjectStatus from "../components/SharedProjectStatus";
import AdminCaseFinance from "../components/AdminCaseFinance";
import AdminCaseOrganizations from "../components/AdminCaseOrganizations";
import AdminPhotoVisibility from "../components/AdminPhotoVisibility";
import AdminLeakSearchCompletion from "../components/AdminLeakSearchCompletion";
import AdminWorkOverride, { type WorkOverride, type PhoneAcceptance, phoneScopeLabels } from "../components/AdminWorkOverride";
import AgreementPreviewButton from "@/components/AgreementPreviewButton";
import AdminAgreementProgress from "../components/AdminAgreementProgress";
import AdminAgreementSigningCaseNotice from "../components/AdminAgreementSigningCaseNotice";
import { useEffect, useMemo, useState } from "react";
import { 
  ArrowLeft,
  CalendarCheck,
  Clock3,
  Camera,
  ChevronDown,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Mail,
  Phone,
  Save,
  Search,
  Send,
  ShieldCheck,
  Info,
  UserCheck,
  Users,
  Wrench,
  AlertTriangle,
  ClipboardList,
  ClipboardCheck,
  Paperclip,
  Building2,
  Hammer,
  Activity,
  FileCheck2,
  X,
} from "lucide-react";
import AdminReportReview, {
  type ReportData,
} from "../components/AdminReportReview";
import { apiUrl, apiAssetUrl } from "../lib/api";
import {
  buildStandardOfferPayload,
  type StandardService,
} from "../config/serviceOfferTemplates";
import InquiryMessages from "../components/InquiryMessages";
import StageInvoicing from "../components/StageInvoicing";
import HeritageMaterialReview from "../components/HeritageMaterialReview";
import CombinedHeritageAssessment from "../components/CombinedHeritageAssessment";
import OfferGenerator from "../components/project-manager/OfferGenerator";
import DirectOfferCaseProcess from "../components/DirectOfferCaseProcess";
import DirectOfferPublishControl from "../components/DirectOfferPublishControl";
import AdminCaseContactEditor from "../components/AdminCaseContactEditor";
import InquiryCommunicationLog from "../components/project-manager/InquiryCommunicationLog";
import PropertyAndBuildingCase from "./PropertyAndBuildingCase";
import BrregBoardAndSignature from "../components/BrregBoardAndSignature";
import AdminInquiryPause from "../components/AdminInquiryPause";
import AdminOfferDecision from "../components/AdminOfferDecision";
import CasePhotoGallery from "../components/CasePhotoGallery";
import CaseClosureControl from "../components/CaseClosureControl";
import type { CoreCaseStatusView } from "../components/CoreCaseStatusBadge";
type CoreCasePhoto = { id: number; caption?: string | null; taken_at?: string | null; imported_at?: string | null };
type CoreCasePhotoResponse = { success?: boolean; inquiry_id?: number; photos?: CoreCasePhoto[]; message?: string };

export interface Inquiry {
  id: string;
  customer_id?: number | string | null;
  parent_id?: string | null;
  created_at?: string;
  createdAt?: string;
  inquiry_type?: string;
  type?: string;
  stage:
    | "digital_befaring"
    | "utfonring_felt"
    | "rapport_funn"
    | "varige_tiltak"
    | "garanti_5ar";
  recommended_service?: "lekkasjesok" | "service" | "takkontroll" | null;
  is_new?: boolean | number;
  customer_name?: string;
  customerName?: string;
  customer_type?: string;
  phone: string;
  email: string;
  address: string;
  postal_code?: string;
  city: string;
  roof_type?: string;
  roofType?: string;
  building_type?: string;
  estimated_price?: string;
  notes?: string;
  status?: string;
  assigned_to?: string | null;
  booking_date?: string | null;
  booking_time?: string | null;
  assigned_project_manager_id?: number | string | null;
  assigned_at?: string | null;
}

interface BrregSearchResult {
  organization_number: string;
  name: string;
  organization_form?: string | null;
  organization_form_description?: string | null;
  address?: string | null;
  postal_code?: string | null;
  city?: string | null;
}

interface InquiryDetailProps {
  inquiry: Inquiry;
  coreCaseStatus?: CoreCaseStatusView;
  initialTab?: "overview" | "offer";
  onBack: () => void;
  onUpdateInquiry: (updated: Inquiry) => void;
  onPreviewCustomer?: (inquiryId: number) => void;
  onPreviewProjectManager?: (employeeId: number, inquiryId: number) => void;
  onPreviewTechnician?: (employeeId: number, inquiryId: number) => void;
}

interface ChecklistRow {
  id: number;
  inquiry_id: number;
  item_id: string;
  item_title: string;
  status: string;
  comment?: string | null;
  photo_url?: string | null;
  audio_url?: string | null;
}

interface PhotoRow {
  id: number;
  inquiry_id: number;
  photo_url: string;
  checklist_item_id?: string | null;
  audio_url?: string | null;
  caption_text?: string | null;
}

interface PropertyImageData {
  image_url: string;
  source: "streetview" | "satellite";
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

interface CompletionReportMini {
  id: number;
  status?: string | null;
  pdf_url?: string | null;
  published_at?: string | null;
  revision_no?: number | null;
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
  created_at?: string | null;
}

interface Offer {
  id: number;
  offer_number?: string | null;
  inquiry_id: number;
  service: string;
  offer_context?: string;
  source_report_id?: number | null;
  title: string;
  description?: string | null;
  hourly_rate?: number | string | null;
  calculation_json?: string | null;
  pdf_url?: string | null;
  pricing_mode?: "hourly" | "fixed" | null;
  fixed_price?: number | string | null;
  calculated_ex_vat?: number | string | null;
  calculated_inc_vat?: number | string | null;
  team_rate?: number | string | null;
  vehicle_rate?: number | string | null;
  material_note?: string | null;
  terms?: string | null;
  status: "utkast" | "publisert" | "akseptert" | "avvist" | string;
  created_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  published_at?: string | null;
  accepted_at?: string | null;
  rejected_at?: string | null;
  revision_parent_offer_id?: number | null;
}

interface AdminFieldSchedule {
  id: number;
  inquiry_id: number;
  service: string;
  schedule_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  comment?: string | null;
  status?: string | null;
  confirmation_source?: string | null;
  confirmed_by_name?: string | null;
  confirmed_at?: string | null;
  confirmation_note?: string | null;
}

interface CustomerProfileData {
  id: number;
  core_id?: number;
  legacy_customer_id?: number | null;
  customer_number?: string | null;
  name: string;
  customer_type: string;
  organization_number?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  invoice_email?: string | null;
  address?: string | null;
  postal_code?: string | null;
  city?: string | null;
}

interface CustomerProfileForm {
  name: string;
  customer_type: string;
  organization_number: string;
  email: string;
  phone: string;
  website: string;
  invoice_email: string;
  address: string;
  postal_code: string;
  city: string;
}

interface Employee {
  id: number;
  name: string;
  role: "Prosjektleder" | "Tekniker" | "Blikkenslager" | "Lærling";
  email: string;
  phone: string;
  status: "Aktiv" | "Inaktiv";
}

interface TeamMember {
  id: number;
  inquiry_id: number;
  employee_id: number;
  role: "Prosjektleder" | "Tekniker";
  name: string;
  email?: string;
  phone?: string;
  employee_status?: string;
  employee_role?: string;
}

function serviceLabel(service?: Inquiry["recommended_service"]) {
  switch (service) {
    case "lekkasjesok":
      return "Lekkasjesøk";
    case "service":
      return "Service";
    case "takkontroll":
      return "Takkontroll";
    default:
      return "Ikke valgt";
  }
}


function orderedServiceLabel(value?: string | null) {
  switch (String(value || "").trim().toLowerCase()) {
    case "lekkasjesok":
    case "lekkasjesøk":
      return "Lekkasjesøk";
    case "takkontroll":
      return "Takkontroll";
    case "service":
      return "Servicearbeid";
    case "akutt":
      return "Akutt utbedring";
    case "digital":
    case "digital_befaring":
      return "Digital konsultasjon";
    default:
      return "Ikke oppgitt";
  }
}

function reportStatusLabel(status?: string) {
  switch (status) {
    case "utkast":
      return "Utkast hos feltteam";
    case "sendt_til_admin":
      return "Sendt til admin";
    case "under_gjennomgang":
      return "Under admin-gjennomgang";
    case "returnert_til_prosjektansvarlig":
      return "Returnert til prosjektansvarlig";
    case "godkjent":
      return "Godkjent";
    case "publisert":
      return "Publisert";
    default:
      return "Ikke startet";
  }
}


// Bruk felles URL-håndtering for bilder og vedlegg fra TLV-API-et.
function customerAttachmentUrl(raw: string): string {
  const value = String(raw || "").trim();

  if (!value) return "";
  if (/^(javascript|data|blob):/i.test(value)) return "";

  return apiAssetUrl(value);
}

function isCustomerImage(file: PreinspectionFile): boolean {
  return /\.(?:jpg|jpeg|png|webp|gif|avif|bmp)(?:$|[?#])/i.test(
    file.original_name || file.file_url || ""
  ) || /\.(?:jpg|jpeg|png|webp|gif|avif|bmp)(?:$|[?#])/i.test(file.file_url);
}

function CustomerAttachment({ file }: { file: PreinspectionFile }) {
  const url = customerAttachmentUrl(file.file_url);
  if (!url) return null;
  const image = isCustomerImage(file);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-950/70 transition hover:border-cyan-500/50">
      {image && (
        <div className="flex h-44 items-center justify-center overflow-hidden bg-slate-900/70">
          <img src={url} alt={file.original_name || "Bilde fra kunden"} loading="lazy"
            className="h-full w-full object-contain transition-transform group-hover:scale-[1.025]" />
        </div>
      )}
      <div className="flex min-w-0 items-start gap-2 p-3">
        {image ? <Camera className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          : <Paperclip className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />}
        <div className="min-w-0">
          <span className="block break-words text-xs font-semibold text-slate-100">
            {file.original_name || `Vedlegg #${file.id}`}
          </span>
          <span className="mt-1 block text-[11px] text-slate-400">
            {image ? "Klikk for å åpne bildet i full størrelse" : "Åpne dokument"}
          </span>
        </div>
      </div>
    </a>
  );
}

function InfoCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
      <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1">
        {label}
      </span>
      <span className="text-xs font-bold text-slate-200">{value}</span>
    </div>
  );
}

function DetailBlock({
  title,
  icon,
  yesNo,
  details,
  extra = [],
  files = [],
}: {
  title: string;
  icon: React.ReactNode;
  yesNo?: string;
  details?: string | null;
  extra?: string[];
  files?: PreinspectionFile[];
}) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xs font-extrabold text-white flex items-center gap-2">
          {icon}
          {title}
        </h4>
        {yesNo && (
          <span className="text-[10px] font-extrabold px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            {yesNo}
          </span>
        )}
      </div>

      {details && (
        <p className="text-[11px] text-slate-300 whitespace-pre-wrap leading-5">
          {details}
        </p>
      )}

      {extra.length > 0 && (
        <div className="space-y-1">
          {extra.map((item) => (
            <p key={item} className="text-[11px] text-slate-500">
              {item}
            </p>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="grid gap-3 border-t border-slate-800 pt-3 sm:grid-cols-2">
          {files.map((file) => <CustomerAttachment key={file.id} file={file} />)}
        </div>
      )}
    </div>
  );
}

function CoreGallery({ photos, url }: { photos: CoreCasePhoto[]; url: (id:number)=>string }) {
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<number|null>(null);
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState<number[]>([]);
  const size = 8;
  const start = Math.min(page * size, Math.floor((photos.length-1)/size)*size);
  const current = active === null ? null : photos[active];
  const action = "rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40";
  function move(index:number) {
    setActive(index);
    setPage(Math.floor(index / size));
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h4 className="font-bold text-white">Bilder fra Perun Core</h4>
        <p className="mt-1 text-xs text-slate-400">Intern visning · Bildene deles ikke automatisk med kunden. Opptaksdato er ikke bekreftet.</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={action} disabled={!start} onClick={()=>setPage(start/size-1)}>Forrige</button>
        <span aria-live="polite" className="text-xs text-slate-200">{start+1}–{Math.min(start+size,photos.length)} av {photos.length}</span>
        <button type="button" className={action} disabled={start+size>=photos.length} onClick={()=>setPage(start/size+1)}>Neste</button>
      </div>
    </div>
    {!!failed.length && <button type="button" className={action} onClick={()=>{setFailed([]);setRetry(x=>x+1)}}>Prøv å laste manglende bilder på nytt</button>}
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {photos.slice(start,start+size).map((photo,i)=>
        <button type="button" key={photo.id} onClick={()=>move(start+i)}
          className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-left hover:border-cyan-400">
          <div className="relative grid aspect-[4/3] place-items-center bg-slate-950 text-xs text-slate-400">
            {failed.includes(photo.id) ? "Forhåndsvisning mangler" : <>
              <span>Laster bilde …</span>
              <img className="absolute inset-0 h-full w-full object-cover" alt="" decoding="async"
                src={url(photo.id)+"&preview=1"+(retry?"&retry="+retry:"")}
                onError={()=>setFailed(ids=>[...ids,photo.id])}/>
            </>}
          </div>
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-200">
            <span className="text-cyan-300">{start+i+1}</span><span className="truncate">{photo.caption || "Core-bilde #"+photo.id}</span>
          </div>
        </button>)}
    </div>
    {current && active!==null && <dialog aria-label="Bildevisning" ref={el=>{if(el&&!el.open)el.showModal()}}
      onClose={()=>setActive(null)} className="fixed inset-0 m-auto w-[94vw] max-w-5xl rounded-2xl bg-slate-950 p-4 text-white backdrop:bg-black/80">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <span>Bilde {active+1} av {photos.length}</span>
        <a className="text-sm text-cyan-300" target="_blank" rel="noopener noreferrer" href={url(current.id)}>Åpne original ↗</a>
        <button type="button" className={action} onClick={()=>setActive(null)}>Lukk</button>
      </div>
      <img key={current.id} src={url(current.id)} className="mx-auto max-h-[65vh] max-w-full object-contain" alt="Kunne ikke laste originalbildet"/>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button className={action} type="button" disabled={active===0} onClick={()=>move(active-1)}>Forrige bilde</button>
        <span className="max-h-24 overflow-auto break-words text-sm">{current.caption || "Core-bilde #"+current.id}</span>
        <button className={action} type="button" disabled={active===photos.length-1} onClick={()=>move(active+1)}>Neste bilde</button>
      </div>
    </dialog>}
  </div>;
}

export default function InquiryDetail({
  inquiry,
  coreCaseStatus = { state: "unavailable" },
  initialTab = "overview",
  onBack,
  onUpdateInquiry,
  onPreviewCustomer,
  onPreviewProjectManager,
  onPreviewTechnician,
}: InquiryDetailProps) {
  const inquiryId = Number(inquiry.id);
  const [actualLeakDate,setActualLeakDate]=useState<string|null>(null);
  const [actualWork,setActualWork]=useState<WorkOverride|null>(null);
  const [phoneAcceptance,setPhoneAcceptance]=useState<PhoneAcceptance|null>(null);
  const [leakStatusError,setLeakStatusError]=useState("");
  const originalLeakSearch=[inquiry.inquiry_type,inquiry.recommended_service].some(v=>String(v||"").toLowerCase()==="lekkasjesok");
  useEffect(()=>{
    const controller=new AbortController();
    setActualLeakDate(null);setLeakStatusError("");setActualWork(null);setPhoneAcceptance(null);
    if(originalLeakSearch) void fetch(apiUrl("/admin_leak_search_completion.php?inquiry_id="+inquiryId),{credentials:"include",cache:"no-store",signal:controller.signal})
      .then(async res=>{const data=await res.json();if(!res.ok||!data.success)throw new Error(data.message||"Kunne ikke hente utførelsesdato.");if(!controller.signal.aborted)setActualLeakDate(data.completion?.performed_on||null);})
      .catch(e=>{if(!controller.signal.aborted)setLeakStatusError(e instanceof Error?e.message:"Kunne ikke hente utførelsesdato.");});
    return ()=>controller.abort();
  },[inquiryId,originalLeakSearch]);

  const isDigitalBefaring = inquiry.stage === "digital_befaring";
  const orderedService = orderedServiceLabel(
    inquiry.inquiry_type || inquiry.type
  );
  const recommendedService = inquiry.recommended_service
    ? serviceLabel(inquiry.recommended_service)
    : null;
  const activeService = recommendedService || orderedService;

  const [checklists, setChecklists] = useState<ChecklistRow[]>([]);
  const [photos, setPhotos] = useState<PhotoRow[]>([]);
  const [coreCasePhotos, setCoreCasePhotos] = useState<CoreCasePhoto[]>([]);
  const [coreCasePhotosError, setCoreCasePhotosError] = useState("");
  const corePhotoUrl = (id: number) =>
    apiUrl(`/admin_core_case_photos.php?inquiry_id=${encodeURIComponent(String(inquiryId))}&photo_id=${encodeURIComponent(String(id))}`);
  const [report, setReport] = useState<ReportData | null>(null);
  const [completionReport, setCompletionReport] =
    useState<CompletionReportMini | null>(null);
  const [propertyImage, setPropertyImage] =
    useState<PropertyImageData | null>(null);
  const [loadingFieldStatus, setLoadingFieldStatus] = useState(true);
  // Hold saksoversikten skjult til første datalast er fullført.
  const [initialCaseReady, setInitialCaseReady] = useState(false);
  const [fieldError, setFieldError] = useState("");

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projectManagerId, setProjectManagerId] = useState("");
  const [technicianId, setTechnicianId] = useState("");
  const [currentProjectManager, setCurrentProjectManager] = useState<TeamMember | null>(null);
  const [currentTechnician, setCurrentTechnician] = useState<TeamMember | null>(null);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [savingTeam, setSavingTeam] = useState(false);
  const [teamError, setTeamError] = useState("");
  const [teamMessage, setTeamMessage] = useState("");

  const [preinspection, setPreinspection] = useState<PreinspectionData | null>(null);
  const [preinspectionFiles, setPreinspectionFiles] = useState<PreinspectionFile[]>([]);
  const [customerAttachmentTab, setCustomerAttachmentTab] = useState<"images" | "documents">("images");
  const [loadingPreinspection, setLoadingPreinspection] = useState(false);
  const [preinspectionError, setPreinspectionError] = useState("");
  const [offer, setOffer] = useState<Offer | null>(null);
  const [caseOffers, setCaseOffers] = useState<Offer[]>([]);
  const [caseContactName, setCaseContactName] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    setCaseContactName(null);

    fetch(
      `${apiUrl("/admin_case_contact.php")}?inquiry_id=${encodeURIComponent(inquiry.id)}`,
      { credentials: "include", cache: "no-store" }
    )
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data?.success) {
          setCaseContactName(data.contact?.name || null);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [inquiry.id]);
  const [showDirectOfferGenerator, setShowDirectOfferGenerator] = useState(false);
  const [showFollowupOfferGenerator, setShowFollowupOfferGenerator] = useState(false);
  const [followupOfferForGenerator, setFollowupOfferForGenerator] = useState<Offer | null>(null);
  const [followupBusy, setFollowupBusy] = useState(false);
  const [revisionBusyId, setRevisionBusyId] = useState<number | null>(null);
  const [reportStatusBeforeRefresh, setReportStatusBeforeRefresh] = useState<string | null>(null);
  const [followupMessage, setFollowupMessage] = useState("");
  const [followupChoice, setFollowupChoice] = useState<"none" | "temporary" | "permanent" | null>(null);
  const [editingFollowup, setEditingFollowup] = useState(false);
  const [showFollowupSelection, setShowFollowupSelection] = useState(false);
  const [savedFollowupChoice, setSavedFollowupChoice] = useState<"none" | "temporary" | "permanent" | null>(null);
  const [followupNote, setFollowupNote] = useState("");
  const [, setFollowupSaved] = useState(false);
  const [loadingOffer, setLoadingOffer] = useState(false);
  const [savingOffer, setSavingOffer] = useState(false);
  const [offerError, setOfferError] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [showPublishedOfferDetails, setShowPublishedOfferDetails] = useState(false);
  const [handlingRejectedOffer, setHandlingRejectedOffer] = useState(false);

  const [adminFieldSchedule, setAdminFieldSchedule] =
    useState<AdminFieldSchedule | null>(null);
  const [adminScheduleDate, setAdminScheduleDate] = useState("");
  const [adminScheduleTime, setAdminScheduleTime] = useState("09:00");
  const [adminScheduleNote, setAdminScheduleNote] = useState("");
  const [loadingAdminSchedule, setLoadingAdminSchedule] = useState(false);
  const [savingAdminSchedule, setSavingAdminSchedule] = useState(false);
  const [cancellingAdminSchedule, setCancellingAdminSchedule] = useState(false);
  const [adminScheduleError, setAdminScheduleError] = useState("");
  const [adminScheduleMessage, setAdminScheduleMessage] = useState("");
  const [showScheduleEditor, setShowScheduleEditor] = useState(false);
  const [importRevision,bumpImport]=useState(0);
  const [selectedChecklistTemplate, setSelectedChecklistTemplate] = useState("");
  const [listView,setListView] = useState("points");
  const [coreLoading,setCoreLoading] = useState(true);
  const [pointQuery,setPointQuery] = useState("");
  useEffect(()=>{setListView("points");setPointQuery("");setSelectedChecklistTemplate("")},[inquiryId]);
  const hasLeakFlow = [inquiry.inquiry_type, inquiry.recommended_service].some(value => String(value || "").toLowerCase() === "lekkasjesok");
  const otherDocs=photos.filter(photo=>!photo.checklist_item_id || !checklists.some(item=>item.item_id===photo.checklist_item_id));
  const shownPoints=checklists
  .filter((item) => {

    if (!selectedChecklistTemplate) return true;

    const key = item.item_id.toLowerCase();


    if (selectedChecklistTemplate === "tlv_flatt")

      return key.startsWith("flatt-");


    if (selectedChecklistTemplate === "tlv_skratak")

      return key.startsWith("skra") ||

        key.startsWith("skrå");


    if (selectedChecklistTemplate === "tlv_balkong")

      return key.startsWith("balk") ||

        key.startsWith("terrasse");


    return true;

  }).filter(item=>[item.item_id,item.item_title,item.comment].join(" ").toLowerCase().includes(pointQuery.trim().toLowerCase()));

  const checklistTemplateOptions = [
    { key: "tlv_flatt", label: "Flatt tak", details: "Takbelegg, sluk, oppkanter og gjennomføringer" },
    { key: "tlv_skratak", label: "Skråtak", details: "Taktekking, undertak, beslag og gjennomføringer" },
    { key: "tlv_balkong", label: "Balkong / terrasse", details: "Tetthet, fall, sluk og tilslutninger" },
  ];
  const [offerForm, setOfferForm] = useState({
    title: "",
    description: "",
    hourly_rate: "",
    team_rate: "",
    vehicle_rate: "",
    material_note: "",
    terms: "",
  });

  const [showServiceChange, setShowServiceChange] = useState(false);
  const [serviceChangeContactName, setServiceChangeContactName] = useState("");
  const [serviceChangeContactPhone, setServiceChangeContactPhone] = useState("");
  const [serviceChangeNote, setServiceChangeNote] = useState("");
  const [savingServiceChange, setSavingServiceChange] = useState(false);
  const [serviceChangeError, setServiceChangeError] = useState("");
  const [serviceChangeMessage, setServiceChangeMessage] = useState("");

  const [showCustomerConversion, setShowCustomerConversion] = useState(false);
  const [customerConversionType, setCustomerConversionType] =
    useState<"Borettslag/Sameie" | "B2B">("Borettslag/Sameie");
  const [brregSearchQuery, setBrregSearchQuery] = useState(() => {
    const address = String(inquiry.address || "")
      .replace(/,?\s*\d{4}\s+.*$/i, "")
      .trim();
    return address ? `${address} sameie` : "";
  });
  const [brregSearchResults, setBrregSearchResults] = useState<BrregSearchResult[]>([]);
  const [selectedBrregCompany, setSelectedBrregCompany] =
    useState<BrregSearchResult | null>(null);
  const [searchingBrreg, setSearchingBrreg] = useState(false);
  const [savingCustomerConversion, setSavingCustomerConversion] = useState(false);
  const [customerConversionError, setCustomerConversionError] = useState("");
  const [customerConversionMessage, setCustomerConversionMessage] = useState("");

  const searchBrregForCustomerConversion = async () => {
    const query = brregSearchQuery.trim();

    if (query.length < 2) {
      setCustomerConversionError("Skriv minst 2 tegn i BRREG-søket.");
      return;
    }

    setSearchingBrreg(true);
    setCustomerConversionError("");
    setCustomerConversionMessage("");
    setSelectedBrregCompany(null);

    try {
      const res = await fetch(
        apiUrl(`/brreg_search.php?q=${encodeURIComponent(query)}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke søke i BRREG.");
      }

      const rows = Array.isArray(data.results) ? data.results : [];
      setBrregSearchResults(rows);

      if (rows.length === 0) {
        setCustomerConversionError(
          "Ingen BRREG-treff. Juster navnet og søk på nytt."
        );
      }
    } catch (err) {
      setBrregSearchResults([]);
      setCustomerConversionError(
        err instanceof Error ? err.message : "Kunne ikke søke i BRREG."
      );
    } finally {
      setSearchingBrreg(false);
    }
  };

  const convertInquiryCustomer = async () => {
    if (!selectedBrregCompany?.organization_number) {
      setCustomerConversionError("Velg riktig virksomhet fra BRREG først.");
      return;
    }

    setSavingCustomerConversion(true);
    setCustomerConversionError("");
    setCustomerConversionMessage("");

    try {
      const res = await fetch(apiUrl("/convert_inquiry_customer.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          organization_number: selectedBrregCompany.organization_number,
          target_customer_type: customerConversionType,
          contact_name:
            inquiry.customer_name || inquiry.customerName || "Kontaktperson",
          contact_email: inquiry.email || "",
          contact_phone: inquiry.phone || "",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.inquiry) {
        throw new Error(
          data.message || "Kunne ikke konvertere kunden."
        );
      }

      onUpdateInquiry(data.inquiry);
      setCustomerConversionMessage(
        data.message || "Kunden er konvertert og saken er oppdatert."
      );
      setShowCustomerConversion(false);
      setBrregSearchResults([]);
      setSelectedBrregCompany(null);
    } catch (err) {
      setCustomerConversionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke konvertere kunden."
      );
    } finally {
      setSavingCustomerConversion(false);
    }
  };

  type AdminCaseTab =
    | "overview"
    | "customer"
    | "property"
    | "team"
    | "offer"
    | "messages"
    | "checklists"
    | "field"
    | "documents"
    | "reports";

  // Les organisasjonsnummer fra eksisterende kundeprofil, uten å lagre eller endre kunden.
  const [overviewOrganizationNumber, setOverviewOrganizationNumber] = useState<string | null>(null);
  const [overviewCustomerType, setOverviewCustomerType] = useState<string>("");
  useEffect(() => {
    const controller = new AbortController();
    setOverviewOrganizationNumber(null);
    setOverviewCustomerType("");
    if (!inquiryId) return () => controller.abort();
    void fetch(apiUrl(`/customer_profile.php?inquiry_id=${inquiryId}`), {
      credentials: "include", signal: controller.signal,
    }).then(async response => {
      if (!response.ok) return;
      const data: { success?: boolean; customer?: { organization_number?: string | null; customer_type?: string | null } } = await response.json();
      if (!controller.signal.aborted && data.success) {
        setOverviewOrganizationNumber(String(data.customer?.organization_number || "").trim());
        setOverviewCustomerType(String(data.customer?.customer_type || "").trim());
      }
    }).catch(() => { /* Vis utilgjengelig, ikke et oppdiktet organisasjonsnummer. */ });
    return () => controller.abort();
  }, [inquiryId]);

  const [showHeritageModal, setShowHeritageModal] = useState(false);


  // HERITAGE_BUTTON_STATUS_V1
  const [heritageButtonLabel, setHeritageButtonLabel] =
    useState("Kontrollerer vern …");

  useEffect(() => {
    const controller = new AbortController();

    setHeritageButtonLabel("Kontrollerer vern …");

    const url = new URL(
      apiUrl("/tlv_heritage_lookup_bridge.php")
    );

    url.searchParams.set("inquiry_id", String(inquiryId));

    fetch(url.toString(), {
      credentials: "include",
      cache: "no-store",
      signal: controller.signal
    })
      .then(async (response) => {
        const body = await response.json();

        if (!response.ok || !body.success) {
          throw new Error("Vernestatus kunne ikke hentes");
        }

        const matches = Array.isArray(body.direct_matches)
          ? body.direct_matches
          : [];

        const primary =
          matches.find(
            (item: { layer?: string }) =>
              item.layer === "app:Enkeltminne"
          ) || matches[0];

        const code = String(
          primary?.attributes?.vernetype || ""
        ).toUpperCase();

        const labels: Record<string, string> = {
          KOM: "Kommunalt listeført",
          AUT: "Automatisk fredet",
          VED: "Vedtaksfredet",
          FOR: "Forskriftsfredet",
          PBL: "Vern etter PBL"
        };

        let label = "Ingen direkte registrering";

        if (primary) {
          label = labels[code] ||
            (code ? `Registrert vern: ${code}` : "Registrert vern – ukjent type");
        } else if (
          Array.isArray(body.warnings) &&
          body.warnings.length > 0
        ) {
          label = "Vernestatus uavklart";
        }

        if (!controller.signal.aborted) {
          setHeritageButtonLabel(label);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHeritageButtonLabel("Status utilgjengelig");
        }
      });

    return () => controller.abort();
  }, [inquiryId]);

  const [adminSignaturePending, setAdminSignaturePending] = useState(false);
  const [adminCaseTab, setAdminCaseTabValue] =
    useState<AdminCaseTab>(initialTab);
  const [requestedReport, setRequestedReport] = useState<"rapport1" | "rapport2" | undefined>();
  const setAdminCaseTab = (tab: AdminCaseTab) => {
    setRequestedReport(undefined);
    setAdminCaseTabValue(tab);
  };
  const openReportEditor = (kind: "rapport1" | "rapport2") => {
    setRequestedReport(kind);
    setAdminCaseTabValue("reports");
  };
  const openSpecificReport = (kind: "rapport1" | "rapport2") => {
    const selected = kind === "rapport1" ? report : completionReport;
    if (selected?.status === "publisert" && selected.pdf_url) {
      window.open(customerAttachmentUrl(selected.pdf_url), "_blank", "noopener,noreferrer");
      return;
    }
    openReportEditor(kind);
  };
  const [showBrregInline, setShowBrregInline] = useState(false);
  const [showDocumentsInOverview, setShowDocumentsInOverview] = useState(false);
  // Separate read-only tabs inside the existing case overview; do not switch adminCaseTab.
  const [overviewInlineMedia, setOverviewInlineMedia] = useState<"overview" | "photos" | "report" | "offers" | "messages" | "organisations">("overview");
  const [rightPanelTab, setRightPanelTab] = useState<"process" | "details" | "activity" | "override" | "offers" | "finance">("process");
  const [repairOfferTab, setRepairOfferTab] = useState<"akseptert" | "avvist" | "ovrige">("akseptert");

  const [brregOrgNumber, setBrregOrgNumber] = useState("");
  const [communicationView, setCommunicationView] = useState<
    "messages" | "log"
  >("messages");
  const [sendingQuickReminder, setSendingQuickReminder] = useState(false);
  const [quickActionMessage, setQuickActionMessage] = useState("");
  const [quickActionError, setQuickActionError] = useState("");
  const [showCustomerProfile, setShowCustomerProfile] = useState(false);
  const [customerProfileTab, setCustomerProfileTab] = useState<"profile" | "cases" | "contact" | "board">("cases");
  const [customerProfile, setCustomerProfile] = useState<CustomerProfileData | null>(null);
  const [customerCases, setCustomerCases] = useState<Array<{
    id: number | null; project_id: number; project_number?: string | null;
    title?: string; address?: string | null; status?: string;
    brand?: string; service?: string | null; tlv_inquiry_id?: number | null;
  }>>([]);
  const [customerCasesAvailable, setCustomerCasesAvailable] = useState(false);
  const [customerCasesError, setCustomerCasesError] = useState("");
  const [customerProfileForm, setCustomerProfileForm] = useState<CustomerProfileForm>({
    name: "",
    customer_type: "",
    organization_number: "",
    email: "",
    phone: "",
    website: "",
    invoice_email: "",
    address: "",
    postal_code: "",
    city: "",
  });
  const [loadingCustomerProfile, setLoadingCustomerProfile] = useState(false);
  const [savingCustomerProfile, setSavingCustomerProfile] = useState(false);
  const [customerProfileError, setCustomerProfileError] = useState("");
  const [customerProfileMessage, setCustomerProfileMessage] = useState("");

  const hydrateCustomerProfileForm = (profile: CustomerProfileData) => {
    setCustomerProfileForm({
      name: profile.name || "",
      customer_type: profile.customer_type || "",
      organization_number: profile.organization_number || "",
      email: profile.email || "",
      phone: profile.phone || "",
      website: profile.website || "",
      invoice_email: profile.invoice_email || "",
      address: profile.address || "",
      postal_code: profile.postal_code || "",
      city: profile.city || "",
    });
  };

  const fetchCustomerProfile = async () => {
    if (!inquiryId) return;

    setLoadingCustomerProfile(true);
    setCustomerProfileError("");
    setCustomerProfileMessage("");
    setCustomerCases([]);
    setCustomerCasesAvailable(false);
    setCustomerCasesError("");

    try {
      const res = await fetch(
        apiUrl(`/customer_profile.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success || !data.customer) {
        throw new Error(data.message || "Kunne ikke hente kundeprofilen.");
      }

      setCustomerProfile(data.customer);
      hydrateCustomerProfileForm(data.customer);
      // Separat administratorbeskyttet saksliste. Perun Core er master.
      try {
        const casesRes = await fetch(apiUrl(`/customer_cases_admin.php?inquiry_id=${inquiryId}`), {
          method: "GET", credentials: "include", cache: "no-store",
        });
        const casesData = await casesRes.json();
        if (!casesRes.ok || !casesData.success || !Array.isArray(casesData.cases)) {
          throw new Error(casesData.message || "Kunne ikke hente kundens saker.");
        }
        setCustomerCases(casesData.cases);
        setCustomerCasesAvailable(true);
      } catch (casesError) {
        setCustomerCasesError(casesError instanceof Error ? casesError.message : "Kunne ikke hente kundens saker.");
      }
    } catch (err) {
      setCustomerProfileError(
        err instanceof Error ? err.message : "Kunne ikke hente kundeprofilen."
      );
    } finally {
      setLoadingCustomerProfile(false);
    }
  };

  // BRREG: kun lesing av organisasjonsnummer fra eksisterende kundeprofil.
  useEffect(() => {
    if (adminCaseTab !== "customer" || !inquiryId) return;
    let cancelled = false;
    setBrregOrgNumber("");

    const load = async () => {
      try {
        const response = await fetch(
          apiUrl(`/customer_profile.php?inquiry_id=${inquiryId}`),
          { credentials: "include" }
        );
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && data.success) {
          setBrregOrgNumber(
            String(data.customer?.organization_number || "").replace(/\s/g, "")
          );
        }
      } catch (error) {
        console.error("Kunne ikke hente organisasjonsnummer til BRREG:", error);
      }
    };

    void load();
    return () => { cancelled = true; };
  }, [adminCaseTab, inquiryId]);
  const openCustomerProfile = async () => {
    setCustomerProfileTab("cases");
    setShowCustomerProfile(true);
    await fetchCustomerProfile();
  };

  const saveCustomerProfile = async () => {
    if (!customerProfile?.id) {
      setCustomerProfileError("Fant ikke kunden som skal oppdateres.");
      return;
    }

    if (!customerProfileForm.name.trim()) {
      setCustomerProfileError("Kundenavn kan ikke være tomt.");
      return;
    }

    setSavingCustomerProfile(true);
    setCustomerProfileError("");
    setCustomerProfileMessage("");

    try {
      const res = await fetch(apiUrl("/customer_profile.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          customer_id: customerProfile.id,
          ...customerProfileForm,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.customer) {
        throw new Error(data.message || "Kunne ikke lagre kundeprofilen.");
      }

      setCustomerProfile(data.customer);
      hydrateCustomerProfileForm(data.customer);
      setCustomerProfileMessage("Kundeprofilen er oppdatert.");

      if (data.inquiry) {
        onUpdateInquiry(data.inquiry);
      } else {
        onUpdateInquiry({
          ...inquiry,
          customer_name: data.customer.name,
          customerName: data.customer.name,
          customer_type: data.customer.customer_type,
          email: data.customer.email || "",
          phone: data.customer.phone || "",
          address: data.customer.address || "",
          postal_code: data.customer.postal_code || "",
          city: data.customer.city || "",
        });
      }
    } catch (err) {
      setCustomerProfileError(
        err instanceof Error ? err.message : "Kunne ikke lagre kundeprofilen."
      );
    } finally {
      setSavingCustomerProfile(false);
    }
  };

  const getStageBadge = (stage: Inquiry["stage"] | string) => {
    const rawStage = String(stage || "").toLowerCase();
    const currentOfferStatus = String(offer?.status || "").toLowerCase();
    const currentInquiryStatus = String(inquiry.status || "").toLowerCase();

    let statusBadge: React.ReactNode;

    if (rawStage === "garanti_5ar") {
      statusBadge = (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          Garanti aktiv
        </span>
      );
    } else if (rawStage === "varige_tiltak") {
      statusBadge = (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/40 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Wrench className="w-4 h-4" />
          Varige tiltak
        </span>
      );
    } else if (rawStage === "rapport_funn") {
      statusBadge = (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <FileText className="w-4 h-4" />
          Rapport og funn
        </span>
      );
    } else if (
      ["akseptert", "publisert", "avvist", "utkast"].includes(currentOfferStatus) ||
      ["tilbud_akseptert", "tilbud_sendt", "tilbud_avvist"].includes(currentInquiryStatus)
    ) {
      statusBadge = null;
    } else if (currentInquiryStatus === "planlagt") {
      statusBadge = (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <CalendarCheck className="w-4 h-4" />
          Oppdrag: Planlagt
        </span>
      );
    } else if (
      currentInquiryStatus === "pagaende" ||
      currentInquiryStatus === "pågående"
    ) {
      statusBadge = (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Wrench className="w-4 h-4" />
          Oppdrag: Pågår
        </span>
      );
    } else if (currentInquiryStatus === "tildelt_prosjektansvarlig") {
      statusBadge = (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Users className="w-4 h-4" />
          Prosjektansvarlig tildelt
        </span>
      );
    } else if (currentInquiryStatus === "venter_pa_prosjektansvarlig") {
      statusBadge = (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Clock3 className="w-4 h-4" />
          Venter på prosjektansvarlig
        </span>
      );
    } else if (currentInquiryStatus === "kundeopplysninger_mottatt") {
      statusBadge = (
        <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <UserCheck className="w-4 h-4" />
          Kundeopplysninger mottatt
        </span>
      );
    } else if (currentInquiryStatus === "venter_pa_kundeopplysninger") {
      statusBadge = (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Clock3 className="w-4 h-4" />
          Venter på kundeopplysninger
        </span>
      );
    } else if (isDigitalBefaring) {
      statusBadge = (
        <span className="px-3 py-1 bg-green-500/10 text-green-300 border border-green-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Eye className="w-4 h-4" />
          Digital konsultasjon
        </span>
      );
    } else {
      statusBadge = (
        <span className="px-3 py-1 bg-slate-500/10 text-slate-300 border border-slate-500/30 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
          <Activity className="w-4 h-4" />
          Aktiv sak
        </span>
      );
    }

    return statusBadge;
  };


  const yesNoLabel = (value: unknown) => {
    if (value === 1 || value === true || value === "1" || value === "true") {
      return "Ja";
    }

    if (value === 0 || value === false || value === "0" || value === "false") {
      return "Nei";
    }

    return "Ikke oppgitt";
  };

  const formatDate = (value?: string | null) => {
    if (!value) return "Ikke oppgitt";

    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("nb-NO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const filesForCategory = (category: string) =>
    preinspectionFiles.filter((file) => file.category === category);

  const fetchPreinspection = async () => {
    if (!inquiryId) return;

    setLoadingPreinspection(true);
    setPreinspectionError("");

    try {
      const res = await fetch(
        apiUrl(`/preinspection.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke hente kundens forhåndskartlegging."
        );
      }

      setPreinspection(data.preinspection || null);
      setPreinspectionFiles(
        Array.isArray(data.files) ? data.files : []
      );
    } catch (err) {
      setPreinspectionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente kundens forhåndskartlegging."
      );
    } finally {
      setLoadingPreinspection(false);
    }
  };

  const buildLeakSearchOfferDescription = () => {
    const parts: string[] = [];

    if (preinspection?.problem_description?.trim()) {
      parts.push(
        `Kundens beskrivelse av problemet: ${preinspection.problem_description.trim()}`
      );
    }

    const notes = String(inquiry.notes || "");
    const changeBlocks = [
      ...notes.matchAll(
        /\[Bestillingsendring[^\]]*\]\s*([\s\S]*?)(?=\n\n\[|$)/giu
      ),
    ];

    const latestChange = changeBlocks.at(-1)?.[1]?.trim();

    if (latestChange) {
      const noteMatch = latestChange.match(
        /Notat:\s*([\s\S]*?)(?=\nRegistrert av:|$)/iu
      );
      const contactMatch = latestChange.match(/Kontaktperson:\s*(.+)/iu);

      if (noteMatch?.[1]?.trim()) {
        parts.push(`Avtalt med kunden: ${noteMatch[1].trim()}`);
      }

      if (contactMatch?.[1]?.trim()) {
        parts.push(`Kontaktperson: ${contactMatch[1].trim()}`);
      }
    }

    if (parts.length === 0) {
      parts.push(
        "Lekkasjesøk for å lokalisere årsaken til den registrerte lekkasjen og avklare nødvendige videre tiltak."
      );
    }

    return parts.join("\n\n");
  };

  const hydrateOfferForm = (value: Offer | null) => {
    const service = inquiry.recommended_service;
    const isLeakSearch = service === "lekkasjesok";

    setOfferForm({
      title:
        value?.title ||
        (isLeakSearch
          ? "Pristilbud – lekkasjesøk"
          : service === "takkontroll"
          ? "Tilbud på takkontroll"
          : service === "service"
          ? "Tilbud på service"
          : "Tilbud på videre oppfølging"),
      description:
        value?.description ||
        (isLeakSearch
          ? [
              buildLeakSearchOfferDescription(),
              "Oppdraget utføres etter medgått tid. Endelig omfang og årsak fastslås etter teknisk undersøkelse på stedet.",
            ]
              .filter(Boolean)
              .join("\n\n")
          : ""),
      hourly_rate:
        value?.hourly_rate !== null && value?.hourly_rate !== undefined
          ? String(value.hourly_rate)
          : isLeakSearch
          ? "980"
          : "",
      team_rate:
        value?.team_rate !== null && value?.team_rate !== undefined
          ? String(value.team_rate)
          : isLeakSearch
          ? "1960"
          : "",
      vehicle_rate:
        value?.vehicle_rate !== null && value?.vehicle_rate !== undefined
          ? String(value.vehicle_rate)
          : isLeakSearch
          ? "340"
          : "",
      material_note: value?.material_note || "",
      terms:
        value?.terms ||
        (isLeakSearch
          ? "Arbeid utover beskrevet omfang avklares med kunden før utførelse. Fakturering skjer etter faktisk medgått tid og eventuelt materiell."
          : ""),
    });
  };

  const fetchOffer = async () => {
    if (!inquiryId) return;

    setLoadingOffer(true);
    setOfferError("");

    try {
      const res = await fetch(apiUrl(`/offers.php?inquiry_id=${inquiryId}`));
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente tilbudet.");
      }

      // A case may have several offers. The original agreement must not be
      // replaced by the latest repair follow-up offer.
      const allRes = await fetch(apiUrl(`/offers.php?inquiry_id=${inquiryId}&all=1`));
      const allData = await allRes.json();
      if (!allRes.ok || !allData.success || !Array.isArray(allData.offers)) {
        throw new Error(allData.message || "Kunne ikke hente tilbudshistorikken.");
      }
      const allOffers = allData.offers as Offer[];
      setCaseOffers(allOffers);
      const original = allOffers
        .filter((item) => (item.offer_context || "initial") !== "followup")
        .sort((a, b) => Number(b.id) - Number(a.id))[0] || null;
      setOffer(original);
      hydrateOfferForm(original);
    } catch (err) {
      setOfferError(
        err instanceof Error ? err.message : "Kunne ikke hente tilbudet."
      );
    } finally {
      setLoadingOffer(false);
    }
  };

  const fetchAdminFieldSchedule = async () => {
    if (!inquiryId) return;

    setLoadingAdminSchedule(true);
    setAdminScheduleError("");

    try {
      const res = await fetch(
        apiUrl(`/field_schedule.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente tidspunktet.");
      }

      const schedule: AdminFieldSchedule | null = data.schedule || null;
      setAdminFieldSchedule(schedule);

      if (schedule) {
        setAdminScheduleDate(schedule.schedule_date || "");
        setAdminScheduleTime(
          schedule.start_time
            ? String(schedule.start_time).substring(0, 5)
            : "09:00"
        );
        setAdminScheduleNote(schedule.confirmation_note || "");
      } else {
        setAdminScheduleDate(inquiry.booking_date || "");
        setAdminScheduleTime(
          inquiry.booking_time
            ? String(inquiry.booking_time).substring(0, 5)
            : "09:00"
        );
        setAdminScheduleNote("");
      }
    } catch (err) {
      setAdminFieldSchedule(null);
      setAdminScheduleError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente tidspunktet."
      );
    } finally {
      setLoadingAdminSchedule(false);
    }
  };

  const ensurePhoneAgreementOfferPublished = async (
    service: "lekkasjesok" | "takkontroll" | "service"
  ): Promise<{ offer: Offer; newlyPublished: boolean }> => {
    const currentStatus = String(offer?.status || "").toLowerCase();

    if (
      offer &&
      String(offer.service || "").toLowerCase() === service &&
      ["publisert", "akseptert"].includes(currentStatus)
    ) {
      return {
        offer,
        newlyPublished: false,
      };
    }

    const standardPayload = buildStandardOfferPayload(
      inquiryId,
      service as StandardService,
      "Admin",
      false
    );

    if (
      offer &&
      String(offer.service || "").toLowerCase() === service &&
      currentStatus === "utkast"
    ) {
      const publishRes = await fetch(apiUrl("/offers.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: offer.id,
          ...standardPayload,
          publish: true,
        }),
      });
      const publishData = await publishRes.json();

      if (!publishRes.ok || !publishData.success || !publishData.offer) {
        throw new Error(
          publishData.message ||
            "Kunne ikke publisere standardtilbudet til kundeportalen."
        );
      }

      setOffer(publishData.offer);
      hydrateOfferForm(publishData.offer);

      return {
        offer: publishData.offer as Offer,
        newlyPublished: true,
      };
    }

    const createRes = await fetch(apiUrl("/offers.php"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        buildStandardOfferPayload(
          inquiryId,
          service as StandardService,
          "Admin",
          true
        )
      ),
    });
    const createData = await createRes.json();

    if (!createRes.ok || !createData.success || !createData.offer) {
      throw new Error(
        createData.message ||
          "Kunne ikke opprette standardtilbudet i kundeportalen."
      );
    }

    setOffer(createData.offer);
    hydrateOfferForm(createData.offer);

    return {
      offer: createData.offer as Offer,
      newlyPublished: true,
    };
  };

  const confirmPhoneAgreement = async () => {
    if (!inquiryId) return;
    if (!adminScheduleDate || !adminScheduleTime) {
      setAdminScheduleError("Velg dato og starttid.");
      return;
    }

    const service = String(
      adminFieldSchedule?.service ||
        inquiry.recommended_service ||
        inquiry.inquiry_type ||
        inquiry.type ||
        ""
    ).toLowerCase();

    if (!["lekkasjesok", "takkontroll", "service"].includes(service)) {
      setAdminScheduleError(
        "Telefonavtale for tidspunkt støttes foreløpig for lekkasjesøk, takkontroll og service."
      );
      return;
    }

    setSavingAdminSchedule(true);
    setAdminScheduleError("");
    setAdminScheduleMessage("");

    try {
      // Et akseptert tilbud skal aldri republiseres når admin endrer dato.
      // Bare den opprinnelige bestillingsflyten kan publisere standardtilbudet.
      const existingAcceptedOffer = isOfferAccepted || inquiryStatus === "tilbud_akseptert";
      const publication = existingAcceptedOffer
        ? { offer, newlyPublished: false }
        : await ensurePhoneAgreementOfferPublished(
            service as "lekkasjesok" | "takkontroll" | "service"
          );
      const publishedOffer = publication.offer;
      const offerWasNewlyPublished = publication.newlyPublished;

      const commonPayload = {
        inquiry_id: inquiryId,
        service,
        schedule_date: adminScheduleDate,
        start_time: adminScheduleTime,
        confirmation_note: adminScheduleNote.trim() || null,
        confirmed_by_name: "Admin",
      };

      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: adminFieldSchedule?.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          adminFieldSchedule?.id
            ? {
                id: adminFieldSchedule.id,
                ...commonPayload,
                action: "admin_confirm_phone",
              }
            : {
                ...commonPayload,
                mode: "admin_phone_confirmed",
              }
        ),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke registrere telefonavtalen."
        );
      }

      if (data.schedule) {
        setAdminFieldSchedule(data.schedule);
        setAdminScheduleDate(data.schedule.schedule_date || adminScheduleDate);
        setAdminScheduleTime(
          data.schedule.start_time
            ? String(data.schedule.start_time).substring(0, 5)
            : adminScheduleTime
        );
      }

      if (data.inquiry) {
        onUpdateInquiry(data.inquiry);
      } else {
        onUpdateInquiry({
          ...inquiry,
          // Tidspunktendring skal aldri endre statusen på en akseptert sak.
          status: existingAcceptedOffer ? inquiry.status : "tilbud_sendt",
          booking_date: adminScheduleDate,
          booking_time: adminScheduleTime,
        });
      }

      let customerNotificationMessage = "";

      if (
        offerWasNewlyPublished &&
        publishedOffer !== null &&
        String(publishedOffer.status || "").toLowerCase() === "publisert"
      ) {
        try {
          const notificationResult = await sendOfferNotifications(
            Number(publishedOffer.id)
          );

          const smsSent = Boolean(notificationResult?.channels?.sms?.success);
          const emailSent = Boolean(notificationResult?.channels?.email?.success);

          customerNotificationMessage =
            smsSent && emailSent
              ? " Kunden er varslet om tilbudet med SMS og e-post."
              : smsSent
              ? " Kunden er varslet om tilbudet med SMS."
              : emailSent
              ? " Kunden er varslet om tilbudet med e-post."
              : "";
        } catch (notificationError) {
          console.error(
            "Kundevarsling etter telefonbooking feilet:",
            notificationError
          );

          customerNotificationMessage =
            " Tilbudet er publisert, men kundevarslingen feilet. Kontroller kommunikasjonsloggen.";
        }
      }

      setAdminScheduleMessage(
        existingAcceptedOffer
          ? "Nytt tidspunkt er lagret. Eksisterende akseptert tilbud er ikke endret."
          : offerWasNewlyPublished
          ? `Tidspunktet er booket og standardtilbudet er publisert i kundeportalen.${customerNotificationMessage} Kunden må godkjenne tilbudet før opplysningsskjemaet åpnes.`
          : "Tidspunktet er oppdatert. Tilbudet var allerede publisert, så kunden er ikke varslet på nytt om tilbudet."
      );

      await Promise.all([fetchAdminFieldSchedule(), fetchOffer()]);
      setShowScheduleEditor(false);
    } catch (err) {
      setAdminScheduleError(
        err instanceof Error
          ? err.message
          : "Kunne ikke registrere telefonavtalen."
      );
    } finally {
      setSavingAdminSchedule(false);
    }
  };

  // Annullering skal håndteres av serveren og aldri endre tilbudets status.
  // Krever at field_schedule.php støtter action=admin_cancel_schedule.
  const cancelIncorrectSchedule = async () => {
    if (!adminFieldSchedule?.id || cancellingAdminSchedule) {
      setAdminScheduleError("Kunne ikke identifisere en lagret tidsavtale. Oppdater saken før du prøver igjen.");
      return;
    }
    const reason = window.prompt(
      "Hvorfor skal tidspunktet annulleres? (f.eks. registrert på feil kunde)"
    );
    if (reason === null) return;
    if (!reason.trim()) {
      setAdminScheduleError("Begrunnelse er påkrevd ved annullering.");
      return;
    }
    if (!window.confirm(`Annullere avtalt tidspunkt for sak #${inquiryId}?\n\n${displayedSchedule}\n\nTilbudet skal beholdes uendret.`)) return;

    setCancellingAdminSchedule(true);
    setAdminScheduleError("");
    setAdminScheduleMessage("");
    try {
      const response = await fetch(apiUrl("/field_schedule.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: adminFieldSchedule.id,
          inquiry_id: inquiryId,
          action: "admin_cancel_schedule",
          cancellation_reason: reason.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.schedule ||
          !["avlyst", "annullert", "cancelled", "canceled"].includes(String(data.schedule.status || "").toLowerCase())) {
        throw new Error(data.message || "API-et bekreftet ikke annullering. Ingen endring er bekreftet.");
      }
      setAdminFieldSchedule(data.schedule);
      setShowScheduleEditor(false);
      setAdminScheduleDate("");
      setAdminScheduleTime("09:00");
      setAdminScheduleMessage("Tidspunktet er annullert. Tilbudet er ikke endret.");
      if (data.inquiry) onUpdateInquiry(data.inquiry);
      else onUpdateInquiry({ ...inquiry, booking_date: null, booking_time: null });
      await fetchAdminFieldSchedule();
    } catch (error) {
      setAdminScheduleError(error instanceof Error ? error.message : "Kunne ikke annullere tidspunktet.");
    } finally {
      setCancellingAdminSchedule(false);
    }
  };

  const loadReportFollowup = async () => {
    setSavedFollowupChoice(null);
    try {
      const res = await fetch(apiUrl("/tlv_report_followup.php"), {
        method: "POST", credentials: "include", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", inquiry_id: inquiryId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) return;
      const savedChoice = ["none", "temporary", "permanent"].includes(String(json.followup?.choice || ""))
        ? json.followup.choice as "none" | "temporary" | "permanent" : null;
      setFollowupChoice(null);
      setEditingFollowup(false);
      setSavedFollowupChoice(savedChoice);
      if (savedChoice) setShowFollowupSelection(false);
      setFollowupNote(String(json.followup?.note || ""));
      setFollowupSaved(Boolean(json.followup));
    } catch (error) { console.error("Kunne ikke hente rapportoppfølging:", error); }
  };

  const saveReportFollowup = async () => {
    if (!editingFollowup || (followupChoice !== "none" && followupChoice !== "temporary") || followupBusy || report?.status !== "publisert") return;
    setFollowupBusy(true); setFollowupMessage("");
    try {
      const res = await fetch(apiUrl("/tlv_report_followup.php"), {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", inquiry_id: inquiryId, choice: followupChoice, note: followupNote }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Kunne ikke lagre oppfølging.");
      setFollowupSaved(true);
      setSavedFollowupChoice(followupChoice);
      setEditingFollowup(false);
      setFollowupChoice(null);
      setShowFollowupSelection(false);
      setFollowupMessage("Oppfølgingsbeslutningen er lagret i Perun Core.");
    } catch (error) { setFollowupMessage(error instanceof Error ? error.message : "Lagring feilet."); }
    finally { setFollowupBusy(false); }
  };

  useEffect(() => { if (report?.status === "publisert") void loadReportFollowup(); }, [inquiryId, report?.id, report?.status]);

  // Oppfølgingstilbud opprettes serverstyrt og idempotent.

  // En publisert Rapport 1 er påkrevd. Ingen kundemelding sendes her.
  const createPermanentRepairFollowup = async () => {
    if (!report || report.status !== "publisert" || followupBusy) return;
    if (!window.confirm("Opprette et nytt, internt tilbudsutkast for varig utbedring? Ingen melding sendes til kunden.")) return;
    setFollowupBusy(true);
    setFollowupMessage("");
    try {
      const response = await fetch(apiUrl("/tlv_report_followup.php"), {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_offer", inquiry_id: inquiryId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.offer) {
        throw new Error(result.message || "Kunne ikke opprette oppfølgingstilbud.");
      }
      // Keep the original agreement visible in the case history.
      // Follow-up offers are managed separately by the offer generator.
      setOfferMessage(result.existing ? "Eksisterende oppfølgingstilbud er funnet." : "Nytt tilbudsutkast er opprettet. Kontroller omfang og pris før publisering.");
      if (result.offer.status === "utkast") {
        setFollowupOfferForGenerator(result.offer);
        setShowFollowupOfferGenerator(true);
      } else {
        setShowFollowupOfferGenerator(false);
        setOfferMessage("Oppfølgingstilbudet er allerede " + result.offer.status + ". Det åpnes skrivebeskyttet i tilbudsfanen.");
      }
      setFollowupChoice(null);
      setEditingFollowup(false);
      setSavedFollowupChoice("permanent");
      setShowFollowupSelection(false);
      setFollowupSaved(true);
      await fetchOffer();
      setFollowupMessage(result.existing ? "Eksisterende oppfølgingstilbud er funnet – ingen ny kopi ble opprettet." : "Oppfølgingstilbud opprettet som utkast – ingen kundemelding er sendt.");
      setAdminCaseTab("offer");
    } catch (error) {
      setFollowupMessage(error instanceof Error ? error.message : "Kunne ikke opprette tilbudet.");
    } finally {
      setFollowupBusy(false);
    }
  };

  const beginOfferRevision = async (item: Offer) => {
    if (revisionBusyId !== null || item.offer_context !== "followup" ||
        !["publisert", "avvist"].includes(item.status)) return;
    if (!window.confirm(`Opprette nytt revisjonsutkast av ${item.offer_number || `tilbud #${item.id}`}? Ingen kundemelding sendes.`)) return;
    setRevisionBusyId(item.id);
    setOfferError("");
    try {
      const response = await fetch(apiUrl("/offers.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revise", source_offer_id: item.id, inquiry_id: inquiryId }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.offer?.id)
        throw new Error(data.message || "Kunne ikke opprette revisjonen.");
      await fetchOffer();
      setFollowupOfferForGenerator(data.offer as Offer);
      setShowFollowupOfferGenerator(true);
      setOfferMessage(`Revisjon ${data.offer.offer_number} er opprettet som internt utkast.`);
    } catch (error) {
      setOfferError(error instanceof Error ? error.message : "Kunne ikke opprette revisjonen.");
    } finally {
      setRevisionBusyId(null);
    }
  };

  const offerPayload = () => ({
    service: offer?.offer_context === "followup" ? offer.service : inquiry.recommended_service,
    title: offerForm.title.trim(),
    description: offerForm.description.trim(),
    hourly_rate: offerForm.hourly_rate,
    team_rate: offerForm.team_rate,
    vehicle_rate: offerForm.vehicle_rate,
    material_note: offerForm.material_note.trim(),
    terms: offerForm.terms.trim(),
  });

  const saveOfferDraft = async () => {
    if (!inquiry.recommended_service) {
      setOfferError("Prosjektansvarlig har ikke valgt anbefalt tjeneste.");
      return;
    }

    setSavingOffer(true);
    setOfferError("");
    setOfferMessage("");

    try {
      const res = await fetch(apiUrl("/offers.php"), {
        method: offer ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          offer
            ? { id: offer.id, ...offerPayload() }
            : { inquiry_id: inquiryId, ...offerPayload(), created_by: "Admin" }
        ),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke lagre tilbudet.");
      }

      setOffer(data.offer || null);
      hydrateOfferForm(data.offer || null);
      setOfferMessage("Tilbudsutkastet er lagret.");
    } catch (err) {
      setOfferError(
        err instanceof Error ? err.message : "Kunne ikke lagre tilbudet."
      );
    } finally {
      setSavingOffer(false);
    }
  };

  const handleRejectedOfferAction = async (
    action: "revise_offer" | "close_case"
  ) => {
    if (!offer?.id || offer.status !== "avvist") {
      setOfferError("Fant ikke et avvist tilbud å følge opp.");
      return;
    }

    if (
      action === "close_case" &&
      !window.confirm(
        "Avslutte saken etter at kunden har avvist tilbudet? Tilbud og kommunikasjon beholdes i historikken."
      )
    ) {
      return;
    }

    setHandlingRejectedOffer(true);
    setOfferError("");
    setOfferMessage("");

    try {
      const res = await fetch(apiUrl("/admin_offer_rejection.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          offer_id: offer.id,
          action,
          changed_by: "Admin",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message ||
            (action === "revise_offer"
              ? "Kunne ikke opprette revidert tilbud."
              : "Kunne ikke avslutte saken.")
        );
      }

      if (data.inquiry) {
        onUpdateInquiry(data.inquiry);
      }

      if (action === "revise_offer") {
        const nextOffer = data.offer || null;
        setOffer(nextOffer);
        hydrateOfferForm(nextOffer);
        setShowPublishedOfferDetails(true);
        setOfferMessage(
          data.message ||
            "Nytt tilbudsutkast er opprettet. Kontroller endringene før du publiserer."
        );
      } else {
        setOfferMessage(
          data.message ||
            "Saken er avsluttet. Tilbud og kommunikasjon er beholdt i historikken."
        );
      }
    } catch (err) {
      setOfferError(
        err instanceof Error
          ? err.message
          : "Kunne ikke følge opp det avviste tilbudet."
      );
    } finally {
      setHandlingRejectedOffer(false);
    }
  };

  const handleChangeToLeakSearch = async () => {
    const contactName = serviceChangeContactName.trim();
    const contactPhone = serviceChangeContactPhone.trim();
    const note = serviceChangeNote.trim();

    if (!contactName) {
      setServiceChangeError("Oppgi hvem som tok kontakt.");
      return;
    }

    if (!contactPhone) {
      setServiceChangeError("Oppgi telefonnummeret kontakten kom fra.");
      return;
    }

    if (!note) {
      setServiceChangeError("Skriv et kort notat om hva kunden ba om.");
      return;
    }

    setSavingServiceChange(true);
    setServiceChangeError("");
    setServiceChangeMessage("");

    try {
      const res = await fetch(apiUrl("/admin_service_change.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          action: "cancel_free_inspection_and_order_leak_search",
          contact_name: contactName,
          contact_phone: contactPhone,
          note,
          changed_by: "Admin",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.inquiry) {
        throw new Error(
          data.message || "Kunne ikke endre bestillingen til lekkasjesøk."
        );
      }

      onUpdateInquiry(data.inquiry);
      setServiceChangeMessage(
        "Gratis befaring er avbestilt og saken er endret til lekkasjesøk. Opprett og send tilbudet i fanen «Tilbud og avtale»."
      );
      setShowServiceChange(false);
      setAdminCaseTab("offer");
    } catch (err) {
      setServiceChangeError(
        err instanceof Error
          ? err.message
          : "Kunne ikke endre bestillingen til lekkasjesøk."
      );
    } finally {
      setSavingServiceChange(false);
    }
  };

  const sendOfferNotifications = async (offerId: number) => {
    const res = await fetch(apiUrl("/send_offer_notifications.php"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiry_id: inquiryId,
        offer_id: offerId,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(
        data.message ||
          "Tilbudet ble publisert, men kundevarslingen kunne ikke fullføres."
      );
    }

    return data;
  };

  const publishOffer = async () => {
    // Direkte servicetilbud publiseres bare fra riktig tilbudskort.
    if (
      (offer?.offer_context || "initial") === "initial" &&
      offer?.service === "service" &&
      !offer?.source_report_id
    ) {
      setOfferError(
        "Direkte servicetilbud skal kontrolleres og publiseres fra tilbudskortet øverst."
      );
      return;
    }
    if (!inquiry.recommended_service) {
      setOfferError("Prosjektansvarlig har ikke valgt anbefalt tjeneste.");
      return;
    }

    setSavingOffer(true);
    setOfferError("");
    setOfferMessage("");

    try {
      let offerToPublish = offer;

      if (!offerToPublish) {
        const createRes = await fetch(apiUrl("/offers.php"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiry_id: inquiryId,
            ...offerPayload(),
            created_by: "Admin",
          }),
        });
        const createData = await createRes.json();

        if (!createRes.ok || !createData.success || !createData.offer) {
          throw new Error(
            createData.message || "Kunne ikke opprette tilbudsutkastet."
          );
        }
        offerToPublish = createData.offer as Offer;
      } else {
        const saveRes = await fetch(apiUrl("/offers.php"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: offerToPublish.id,
            ...offerPayload(),
          }),
        });
        const saveData = await saveRes.json();

        if (!saveRes.ok || !saveData.success || !saveData.offer) {
          throw new Error(saveData.message || "Kunne ikke lagre tilbudet.");
        }
        offerToPublish = saveData.offer;
      }

      if (!offerToPublish) {
        throw new Error("Tilbudsutkastet mangler og kan ikke publiseres.");
      }

      const publishRes = await fetch(apiUrl("/offers.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: offerToPublish.id,
          publish: true,
        }),
      });
      const publishData = await publishRes.json();

      if (!publishRes.ok || !publishData.success) {
        throw new Error(
          publishData.message || "Kunne ikke publisere tilbudet."
        );
      }

      const publishedOffer = publishData.offer || offerToPublish;

      setOffer(publishedOffer);
      hydrateOfferForm(publishedOffer);
      onUpdateInquiry({ ...inquiry, status: "tilbud_sendt" });

      try {
        await sendOfferNotifications(Number(publishedOffer.id));
        setOfferMessage(
          "Tilbudet er publisert. Kunden er varslet med SMS og e-post."
        );
      } catch (notificationError) {
        console.error("Kundevarsling etter publisering feilet:", notificationError);
        setOfferMessage(
          "Tilbudet er publisert til kundeportalen, men én eller flere varslinger feilet. Kontroller kommunikasjonsloggen."
        );
      }
    } catch (err) {
      setOfferError(
        err instanceof Error ? err.message : "Kunne ikke publisere tilbudet."
      );
    } finally {
      setSavingOffer(false);
    }
  };

  const fetchTeamData = async () => {
    if (!inquiryId) return;

    setLoadingTeam(true);
    setTeamError("");

    try {
      const [employeesRes, teamRes] = await Promise.all([
        fetch(apiUrl("/employees.php")),
        fetch(apiUrl(`/inquiry_team.php?inquiry_id=${inquiryId}`)),
      ]);

      const [employeesData, teamData] = await Promise.all([
        employeesRes.json(),
        teamRes.json(),
      ]);

      if (!employeesRes.ok || !Array.isArray(employeesData)) {
        throw new Error(
          employeesData?.message || "Kunne ikke hente ansattregisteret."
        );
      }

      setEmployees(employeesData);

      if (!teamRes.ok || !teamData.success) {
        throw new Error(teamData.message || "Kunne ikke hente oppdragsteamet.");
      }

      const projectManager = teamData.project_manager || null;
      const technician = teamData.technician || null;

      setCurrentProjectManager(projectManager);
      setCurrentTechnician(technician);

      setProjectManagerId(
        projectManager?.employee_id
          ? String(projectManager.employee_id)
          : ""
      );

      setTechnicianId(
        technician?.employee_id
          ? String(technician.employee_id)
          : ""
      );
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente teamtildeling."
      );
    } finally {
      setLoadingTeam(false);
    }
  };

  const saveTeamAssignment = async (
    employeeId: number,
    role: "Prosjektleder" | "Tekniker"
  ) => {
    const res = await fetch(apiUrl("/inquiry_team.php"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiry_id: inquiryId,
        employee_id: employeeId,
        role,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(
        data.message ||
          `Kunne ikke lagre ${role.toLowerCase()} på oppdraget.`
      );
    }
  };

  const markTransferredToProjectManager = async (
    managerId: number,
    managerName: string
  ) => {
    // Prosjektansvarlig lagres allerede via inquiry_team.php.
    // inquiries.php skal her kun flytte saken videre i workflowen.
    const res = await fetch(apiUrl("/inquiries.php"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: inquiryId,
        status: "tildelt_prosjektansvarlig",
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(
        data.message ||
          "Prosjektansvarlig ble lagret, men saken kunne ikke overføres."
      );
    }

    return (
      data.inquiry ||
      data.updated || {
        ...inquiry,
        status: "tildelt_prosjektansvarlig",
        assigned_to: managerName,
        assigned_project_manager_id: managerId,
      }
    );
  };

  const handleSaveTeam = async () => {
    const managerId = Number(projectManagerId);
    const techId = Number(technicianId);

    if (!managerId) {
      setTeamError("Velg prosjektansvarlig før tildelingen lagres.");
      return;
    }

    if (!isDigitalBefaring && !techId) {
      setTeamError(
        "Velg både prosjektansvarlig og tekniker før teamet lagres."
      );
      return;
    }

    if (!isDigitalBefaring && managerId === techId) {
      setTeamError(
        "Prosjektansvarlig og tekniker må være to forskjellige ansatte."
      );
      return;
    }

    setSavingTeam(true);
    setTeamError("");
    setTeamMessage("");

    try {
      await saveTeamAssignment(managerId, "Prosjektleder");

      // Digital befaring utføres kun av prosjektansvarlig.
      if (!isDigitalBefaring) {
        await saveTeamAssignment(techId, "Tekniker");
      }

      await fetchTeamData();

      const selectedManager = employees.find(
        (employee) => employee.id === managerId
      );

      if (selectedManager) {
        if (isDigitalBefaring) {
          const updatedFromApi =
            await markTransferredToProjectManager(
              managerId,
              selectedManager.name
            );

          onUpdateInquiry(
            updatedFromApi || {
              ...inquiry,
              status: "tildelt_prosjektansvarlig",
              assigned_to: selectedManager.name,
              assigned_project_manager_id: managerId,
            }
          );
        } else {
          onUpdateInquiry({
            ...inquiry,
            assigned_to: selectedManager.name,
          });
        }
      }

      setTeamMessage(
        isDigitalBefaring
          ? "Saken er kontrollert og overført til prosjektansvarlig."
          : "Oppdragsteamet er lagret."
      );
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : isDigitalBefaring
          ? "Kunne ikke lagre prosjektansvarlig."
          : "Kunne ikke lagre oppdragsteamet."
      );
    } finally {
      setSavingTeam(false);
    }
  };

  const fetchPropertyImage = async () => {
    if (!inquiryId) return;

    try {
      const res = await fetch(
        apiUrl(`/property_image.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (res.ok && data.success && data.image_url) {
        setPropertyImage({
          image_url: apiAssetUrl(String(data.image_url)),
          source: data.source,
          latitude: data.latitude ?? null,
          longitude: data.longitude ?? null,
          address: data.address ?? null,
        });
      } else {
        setPropertyImage(null);
      }
    } catch (err) {
      console.error("Kunne ikke hente eiendomsbilde i admin:", err);
      setPropertyImage(null);
    }
  };

  // Independent admin-only lookup: no changes to legacy TLV photos or customer access.
  useEffect(() => {
    if (!Number.isInteger(inquiryId) || inquiryId < 1) return;
    let active = true;
    setCoreLoading(true);
    setCoreCasePhotos([]);
    setCoreCasePhotosError("");
    fetch(apiUrl(`/admin_core_case_photos.php?inquiry_id=${encodeURIComponent(String(inquiryId))}`), {
      credentials: "include",
      cache: "no-store"
    })
      .then(async res => {
        const data = await res.json() as CoreCasePhotoResponse;
        if (!res.ok || !data.success || data.inquiry_id !== inquiryId || !Array.isArray(data.photos)) {
          throw new Error(data.message || "Core-bilder kunne ikke lastes.");
        }
        return data.photos;
      })
      .then(items => { if (active) setCoreCasePhotos(items); })
      .catch(err => { if (active) setCoreCasePhotosError(err instanceof Error ? err.message : "Core-bilder kunne ikke lastes."); })
      .finally(()=>{if(active)setCoreLoading(false)});
    return () => { active = false; };
  }, [inquiryId]);

  const fetchFieldStatus = async () => {
    if (!inquiryId) return;

    setLoadingFieldStatus(true);
    setFieldError("");

    try {
      const [checkRes, photoRes, reportRes, completionRes] = await Promise.all([
        fetch(apiUrl(`/checklists.php?inquiry_id=${inquiryId}`)),
        fetch(apiUrl(`/photos.php?inquiry_id=${inquiryId}`)),
        fetch(apiUrl(`/reports.php?inquiry_id=${inquiryId}`)),
        fetch(apiUrl(`/completion_reports.php?inquiry_id=${inquiryId}`), { credentials: "include" }),
      ]);

      const [checkData, photoData, reportData, completionData] =
        await Promise.all([
          checkRes.json(),
          photoRes.json(),
          reportRes.json(),
          completionRes.json(),
        ]);

      setChecklists(
        checkRes.ok && checkData.success && Array.isArray(checkData.checklists)
          ? checkData.checklists
          : []
      );

      setPhotos(
        photoRes.ok && photoData.success && Array.isArray(photoData.photos)
          ? photoData.photos
          : []
      );

      setReport(
        reportRes.ok && reportData.success ? reportData.report || null : null
      );

      setCompletionReport(
        completionRes.ok && completionData.success
          ? completionData.report || null
          : null
      );
    } catch (err) {
      setFieldError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente feltstatus."
      );
    } finally {
      setLoadingFieldStatus(false);
    }
  };

  useEffect(() => {
    let active = true;
    setInitialCaseReady(false);

    // Behold de seks eksisterende oppslagene, men vent med å vise saksoversikten
    // til alle er ferdige. Feil i ett oppslag skal ikke blokkere resten.
    void Promise.allSettled([
      fetchFieldStatus(),
      fetchTeamData(),
      fetchPreinspection(),
      fetchOffer(),
      fetchAdminFieldSchedule(),
      fetchPropertyImage(),
    ]).then(() => {
      if (active) setInitialCaseReady(true);
    });

    return () => { active = false; };
  }, [inquiryId]);

  useEffect(() => {
    if (!inquiry.recommended_service) {
      return;
    }

    hydrateOfferForm(offer);
  }, [inquiry.recommended_service, offer?.id, offer?.status]);

  useEffect(() => {
    if (reportStatusBeforeRefresh !== null && reportStatusBeforeRefresh !== "publisert" && report?.status === "publisert" && requestedReport !== "rapport2") {
      setReportStatusBeforeRefresh(null);
      setAdminCaseTab("overview");
      requestAnimationFrame(() => {
        document.getElementById("rapport1-oppfolging")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [report?.status, reportStatusBeforeRefresh, requestedReport]);

  const activeChecklistItems = useMemo(
    () =>
      checklists.filter(
        (item) =>
          item.status &&
          item.status.toLowerCase() !== "ikke_aktuell"
      ),
    [checklists]
  );

  const deviations = useMemo(
    () =>
      checklists.filter((item) =>
        ["tg1", "tg2", "tg3"].includes(
          (item.status || "").toLowerCase()
        )
      ),
    [checklists]
  );

  const audioCount = useMemo(
    () =>
      checklists.filter((item) => Boolean(item.audio_url)).length +
      photos.filter((photo) => Boolean(photo.audio_url)).length,
    [checklists, photos]
  );

  const highDeviations = useMemo(
    () =>
      deviations.filter((item) =>
        ["tg2", "tg3"].includes(
          (item.status || "").toLowerCase()
        )
      ).length,
    [deviations]
  );

  const activeProjectManagers = useMemo(
    () =>
      employees.filter(
        (employee) =>
          employee.status === "Aktiv" &&
          employee.role === "Prosjektleder"
      ),
    [employees]
  );

  const activeTechnicians = useMemo(
    () =>
      employees.filter(
        (employee) =>
          employee.status === "Aktiv" &&
          ["Tekniker", "Blikkenslager", "Lærling"].includes(
            employee.role
          )
      ),
    [employees]
  );

  const addressLabel = [
    inquiry.address,
    inquiry.postal_code,
    inquiry.city,
  ]
    .filter(Boolean)
    .join(", ");

  const offerStatus = String(offer?.status || "").toLowerCase();
  const inquiryStatus = String(inquiry.status || "").toLowerCase();
  const isOfferPendingCustomer = offerStatus === "publisert";
  const isOfferAccepted = offerStatus === "akseptert" || (offer?.offer_context !== "followup" && inquiryStatus === "tilbud_akseptert");
  const isCaseClosed =
    coreCaseStatus.state === "available"
      ? ["completed", "closed", "stopped"].includes(coreCaseStatus.status)
      : inquiryStatus === "avsluttet";

  const openCustomerMessages = () => {
    setCommunicationView("messages");
    setAdminCaseTab("messages");
  };

  const openCustomerEmail = () => {
    if (!inquiry.email) {
      setQuickActionError("Kunden mangler e-postadresse.");
      setQuickActionMessage("");
      return;
    }

    setQuickActionError("");
    setQuickActionMessage("");

    const subject = encodeURIComponent(`Oppdrag #${inquiryId} – Taklekkasjevakten`);
    window.location.href = `mailto:${inquiry.email}?subject=${subject}`;
  };

  const callCustomer = () => {
    if (!inquiry.phone) {
      setQuickActionError("Kunden mangler telefonnummer.");
      setQuickActionMessage("");
      return;
    }

    setQuickActionError("");
    setQuickActionMessage("");
    window.location.href = `tel:${inquiry.phone}`;
  };

  const hasConfirmedCustomerSchedule =
    String(adminFieldSchedule?.status || "").toLowerCase() === "bekreftet";
  // Bruk faktisk lagrede datoer, aldri datoen som bare er skrevet i skjemaet.
  const recordedScheduleDate =
    adminFieldSchedule?.schedule_date || inquiry.booking_date || "";
  const recordedScheduleTime =
    (adminFieldSchedule?.start_time || inquiry.booking_time || "").slice(0, 5);
  const hasRecordedSchedule = Boolean(recordedScheduleDate && recordedScheduleTime);
  const displayedSchedule = hasRecordedSchedule
    ? `${formatDate(recordedScheduleDate)} kl. ${recordedScheduleTime}`
    : "Tidspunkt ikke avtalt";

  const quickReminderTemplate = isOfferPendingCustomer
    ? hasConfirmedCustomerSchedule
      ? "offer_reminder_booked"
      : "offer_reminder"
    : inquiry.booking_date
    ? "booking_reminder"
    : null;

  const isOfferReminder =
    quickReminderTemplate === "offer_reminder" ||
    quickReminderTemplate === "offer_reminder_booked";

  const sendQuickReminder = async () => {
    if (!quickReminderTemplate || sendingQuickReminder) return;

    const reminderLabel = isOfferReminder
      ? "påminnelse om tilbudet"
      : "påminnelse om tidspunktet";

    if (
      !window.confirm(
        `Vil du sende ${reminderLabel} som SMS til kunden?`
      )
    ) {
      return;
    }

    setSendingQuickReminder(true);
    setQuickActionError("");
    setQuickActionMessage("");

    try {
      const res = await fetch(apiUrl("/send_customer_sms_template.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          template: quickReminderTemplate,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke sende påminnelsen.");
      }

      setQuickActionMessage(
        isOfferReminder
          ? "Påminnelse om tilbudet er sendt på SMS."
          : "Påminnelse om tidspunktet er sendt på SMS."
      );
    } catch (err) {
      setQuickActionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende påminnelsen."
      );
    } finally {
      setSendingQuickReminder(false);
    }
  };


  // Dette er status fra rapport-API-et, ikke en separat godkjenningsbeslutning.
  // Godkjenningshandlinger og eventuell returhistorikk eies av Perun Core.
  const latestCaseReport = completionReport || report;
  const caseReportType = completionReport ? "Rapport 2 – Utførelsesrapport" : "Rapport 1 – Teknisk rapport";
  const caseReportUpdatedAt = report?.updated_at || report?.submitted_at || report?.created_at;
  const caseReportUpdatedLabel = caseReportUpdatedAt && !Number.isNaN(new Date(caseReportUpdatedAt.replace(" ", "T")).getTime())
    ? new Date(caseReportUpdatedAt.replace(" ", "T")).toLocaleString("nb-NO", { dateStyle: "short", timeStyle: "short" })
    : null;

  // DIRECT_OFFER_REOPEN_V1
  // Gjenåpne eksisterende direkte tilbudsutkast.
  // Ikke bruk rapportbaserte tilbud eller oppfølgingstilbud.
  const directDraftOffer = caseOffers
    .filter((item) =>
      item.status === "utkast" &&
      (item.offer_context || "initial") === "initial" &&
      item.service === "service" &&
      !item.source_report_id
    )
    .sort((a, b) => Number(b.id) - Number(a.id))[0] ?? null;

  // DIRECT_CASE_PROCESS_CONNECTED_V1
  // Bare direkte, rapportfrie tilbud for vedlikehold/reparasjon/annet.
  // Rapportbaserte lekkasjesøk og oppfølgingstilbud bruker gammel flyt.
  const directProcessOffer = !report &&
    ["vedlikehold", "reparasjon", "annet"].includes(
      String(inquiry.inquiry_type || inquiry.type || "").trim().toLowerCase()
    )
    ? [...caseOffers]
        .filter(item =>
          (item.offer_context || "initial") === "initial" &&
          item.service === "service" &&
          !item.source_report_id &&
          !item.revision_parent_offer_id
        )
        .sort((a, b) => Number(b.id) - Number(a.id))[0] ?? null
    : null;
  // FOLLOWUP_OFFER_CARD_ACTION_V1
  const followupOffers = caseOffers.filter((item) => item.offer_context === "followup");
  const activeFollowupOffer = followupOffers.find((item) => item.status === "akseptert")
    || followupOffers.find((item) => item.status === "publisert")
    || followupOffers.find((item) => item.status === "utkast") || null;
  // TLV_ACCEPTED_REPAIR_STATUS_V2
  const acceptedRepairOffer = caseOffers
    .filter(item =>
      item.status === "akseptert" &&
      (
        item.offer_context === "followup" ||
        (
          item.offer_context === "initial" &&
          /utbedr|reparasjon|tetting/i.test(String(item.title || ""))
        )
      )
    )
    .sort((a, b) => Number(b.id) - Number(a.id))[0] || null;
  const isReportPublished = report?.status === "publisert";
  const workDocumented = completionReport?.status === "publisert";
  const followupAlreadyExecuted = Boolean(actualWork || workDocumented || isCaseClosed);
  const isFollowupDecided = isReportPublished && savedFollowupChoice !== null;
  const followupStageTitle = savedFollowupChoice === "none" ? "Ingen videre utbedring"
    : savedFollowupChoice === "temporary" ? "Midlertidig tetting / service"
    : activeFollowupOffer?.status === "akseptert" ? "Varig utbedring – tilbud akseptert"
    : activeFollowupOffer?.status === "publisert" ? "Varig utbedring – tilbud sendt"
    : "Varig utbedring – pristilbud under utarbeidelse";
  const followupStageDetail = savedFollowupChoice === "none"
    ? "Årlig takkontroll anbefales."
    : savedFollowupChoice === "temporary"
    ? "Registrert for videre oppfølging. Se faglig notat i Rapport 1-oppfølging."
    : activeFollowupOffer?.status === "akseptert" ? "Neste fase er planlegging av utbedring."
    : activeFollowupOffer?.status === "publisert" ? "Avventer kundens svar på pristilbudet."
    : "Tilbudet er internt utkast og er ikke sendt til kunden.";

  const openFollowupSelection = () => {
    setShowFollowupSelection(true);
    requestAnimationFrame(() => {
      document.getElementById("rapport1-oppfolging")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const [adminPauseStatus, setAdminPauseStatus] = useState<{
    inquiryId: number;
    paused: boolean;
    reason: string;
    note: string;
  } | null>(null);

  const isAdminPaused =
    adminPauseStatus?.inquiryId === Number(inquiry.id) &&
    adminPauseStatus.paused === true;

  const adminPauseReason = isAdminPaused
    ? ({
        insurance: "Avventer forsikring / ansvarsavklaring",
        customer: "Avventer kunden",
        third_parties: "Avventer andre involverte parter",
        other: "Avventer videre avklaring",
      } as Record<string, string>)[adminPauseStatus?.reason || ""] ||
      "Avventer videre avklaring"
    : "";

  const nextStepLabel = isCaseClosed
    ? "Saken avsluttet"
    : isAdminPaused
    ? "På vent – videre arbeid stanset"
    : workDocumented
    ? "Arbeid utført og dokumentert"
    : actualWork
    ? "Arbeid utført – dokumentasjon og Rapport 2"
    : actualLeakDate && !isReportPublished
    ? "Lekkasjesøk utført – Rapport 1"
    : isReportPublished && acceptedRepairOffer
    ? "Utbedringstilbud akseptert – avtaleoppfølging"
    : isFollowupDecided
    ? followupStageTitle
    : isReportPublished
    ? "Rapport 1 publisert – velg videre tiltak"
    : isCaseClosed
    ? "Saken avsluttet"
    : isOfferPendingCustomer
    ? "Avventer kundens svar"
    : isOfferAccepted
    ? hasRecordedSchedule
      ? `Gjennomfør ${activeService.toLowerCase()}`
      : `Planlegg ${activeService.toLowerCase()}`
    : offerStatus === "utkast"
    ? "Publiser tilbud"
    : !offer
    ? "Opprett tilbud"
    : "Avklar neste steg";

  const nextStepSubtitle = isCaseClosed
    ? "Ingen videre handling"
    : isAdminPaused
    ? adminPauseReason
    : workDocumented
    ? "Rapport 2 er publisert. Se fakturering og økonomi for betalingsstatus."
    : actualWork
    ? `Ferdigstilt ${formatDate(actualWork.completed_on)}. Følg opp kontrollisten for Rapport 2.`
    : actualLeakDate && !isReportPublished
    ? `Utført ${formatDate(actualLeakDate)}. Følg opp sjekklisten og Rapport 1.`
    : isReportPublished && acceptedRepairOffer
    ? "Tilbudet er akseptert. Kontroller oppstart, arbeidsavtale og signatarer."
    : isFollowupDecided
    ? followupStageDetail
    : isReportPublished
    ? "Oppfølgingsbeslutningen registreres i Perun Core."
    : isCaseClosed
    ? "Ingen videre handling"
    : isOfferPendingCustomer
    ? "Lekkasjesøk og Rapport 1 aktiveres først ved aksept"
    : isOfferAccepted
    ? hasRecordedSchedule
      ? displayedSchedule
      : "Tidspunkt må avtales"
    : `Bestilt: ${orderedService}`;

  const resolvedCustomerType = String(customerProfileForm.customer_type || overviewCustomerType || inquiry.customer_type || "").trim().toLowerCase();
  const brregCaseTypes = [resolvedCustomerType].filter(Boolean);

  const isExplicitPrivateCustomer = brregCaseTypes.some(type =>
    /^(privatperson|privat|private|person)$/.test(type)
  );

  const showBrregTab =
    !isExplicitPrivateCustomer &&
    brregCaseTypes.some(type =>
      /borettslag|sameie|bedrift|foretak|firma|aksjeselskap|organisasjon|næring|business|company|^as$|^asa$|b2b/.test(type)
    );

  const brregCaseOrgNumber = String(
    brregOrgNumber ||
    customerProfileForm.organization_number ||
    overviewOrganizationNumber ||
    ""
  ).replace(/\s/g, "");
  // Both placements share the existing offer data, cards and action handlers.
  // Only the visible placement mounts invoice/agreement components.
  const currentAcceptedOffer = caseOffers
    .filter((item) => item.status === "akseptert")
    .sort((a, b) => Number(b.offer_context === "followup") - Number(a.offer_context === "followup") || Number(b.id) - Number(a.id))[0];
  const renderOfferHistory = (compact = false) => (
          <section className={`rounded-2xl border border-rose-800/50 bg-[#2b111a] space-y-4 ${compact ? "min-w-0 p-3" : "p-5"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wide text-rose-300">Oppdragets tilbudshistorikk</p>
                <h3 className="mt-1 text-base font-black text-white">Tilbud og avtaler</h3>
                <p className="mt-1 text-xs text-rose-100/70">Hvert tilbud har sitt eget nummer og sin egen status. Den opprinnelige avtalen forblir historikk.</p>
              </div>
              {report?.status === "publisert" && <span className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-300">Rapport 1 publisert</span>}
            </div>
            {caseOffers.length === 0 ? (
              <p className="text-xs text-slate-400">Ingen tilbud er registrert på saken.</p>
            ) : (
              <div className="space-y-5">
                {(["initial", "followup"] as const).map((groupKey) => {
                  const groupedOffers = caseOffers
                    .filter((item) => groupKey === "followup"
                      ? item.offer_context === "followup"
                      : item.offer_context !== "followup")
                    .sort((a, b) => Number(a.id) - Number(b.id));
                  if (groupedOffers.length === 0) return null;
                  const groupTitle = groupKey === "followup" ? "Utbedring" : orderedService;
                  const Group = compact ? "details" : "section";
                  const GroupHeading = compact ? "summary" : "div";
                  return (
                    <Group open={compact ? true : undefined} key={groupKey} className={`rounded-2xl border border-rose-800/40 bg-[#230e18] space-y-4 ${compact ? "min-w-0 p-3" : "p-4"}`}>
                      <GroupHeading className={`flex flex-wrap items-center justify-between gap-2 border-b border-rose-800/40 pb-3 ${compact ? "cursor-pointer" : ""}`}>
                        <div className="flex items-center gap-2">
                          {groupKey === "followup" ? <Hammer className="h-5 w-5 text-amber-300" /> : <Search className="h-5 w-5 text-cyan-300" />}
                          <h4 className="text-base font-black text-white">{groupKey === "followup" ? "2. " : "1. "}{groupTitle}</h4>
                        </div>
                        <span className="rounded-full border border-rose-700/50 bg-[#381724] px-3 py-1 text-[10px] font-bold text-rose-100">
                          {groupedOffers.length} {groupedOffers.length === 1 ? "tilbud" : "tilbud/revisjoner"}
                        </span>
                        {compact && <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-200" />}
                      </GroupHeading>
                      {!compact && groupKey === "followup" && (
                        <div role="tablist" aria-label="Tilbudsstatus for utbedring" className="flex flex-wrap gap-2">
                          {([
                            { id: "akseptert", label: "Akseptert", count: groupedOffers.filter(item => item.status === "akseptert").length },
                            { id: "avvist", label: "Avvist", count: groupedOffers.filter(item => item.status === "avvist").length },
                            { id: "ovrige", label: "Øvrige", count: groupedOffers.filter(item => !["akseptert", "avvist"].includes(item.status)).length },
                          ] as const).filter(tab => tab.id !== "ovrige" || tab.count > 0).map(tab => (
                            <button key={tab.id} type="button" role="tab"
                              aria-selected={repairOfferTab === tab.id}
                              onClick={() => setRepairOfferTab(tab.id)}
                              className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${repairOfferTab === tab.id
                                ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                                : "border-rose-800/50 bg-[#170b12] text-rose-100/75 hover:border-amber-500/40"}`}>
                              {tab.label} <span className="ml-1 opacity-70">({tab.count})</span>
                            </button>
                          ))}
                        </div>
                      )}
                      <div className={`grid gap-3 ${compact ? "" : "md:grid-cols-2"}`}>
                        {groupedOffers.filter(item => compact || groupKey !== "followup" || (
                          repairOfferTab === "ovrige"
                            ? !["akseptert", "avvist"].includes(item.status)
                            : item.status === repairOfferTab
                        )).map(item => {
                  const followup = item.offer_context === "followup";
                  // DIRECT_OFFER_CARD_SAFETY_V1
                  const directService =
                    (item.offer_context || "initial") === "initial" &&
                    item.service === "service" &&
                    !item.source_report_id;
                  const OfferCard = compact ? "details" : "div";
                  const OfferHeading = compact ? "summary" : "div";
                  return (
                    <OfferCard key={item.id} open={compact && item.id === currentAcceptedOffer?.id ? true : undefined}
                      className={`rounded-xl border bg-[#170b12] ${compact ? "min-w-0 break-words p-3" : "p-4"} ${compact && item.id === currentAcceptedOffer?.id ? "border-emerald-400/60" : "border-rose-800/40"}`}>
                      <OfferHeading className={`flex items-start justify-between gap-3 ${compact ? "cursor-pointer" : ""}`}>
                        <div>
                          {compact && item.id === currentAcceptedOffer?.id && <p className="mb-1 text-[10px] font-bold text-emerald-300">Gjeldende akseptert tilbud</p>}
                          <p className="text-[10px] font-bold uppercase tracking-wide text-rose-300">{followup ? "Videre oppfølging" : "Opprinnelig tilbud"}</p>
                          <p className="mt-1 text-sm font-extrabold text-white">{item.title}</p>
                          <p className="mt-1 text-xs text-slate-300">{item.offer_number || `Internt tilbud #${item.id}`} · {item.status}</p><p className="mt-2 text-xs text-slate-400">{item.published_at || item.created_at || "Dato ikke registrert"}</p><p className="mt-1 text-xs font-bold text-white">{item.pricing_mode === "fixed" && Number(item.fixed_price ?? item.calculated_ex_vat) > 0 ? `kr ${Number(item.fixed_price ?? item.calculated_ex_vat).toLocaleString("nb-NO")} eks. mva.` : item.team_rate && Number(item.team_rate) > 0 ? `kr ${Number(item.team_rate).toLocaleString("nb-NO")} / time (team)` : "Se tilbud for pris"}</p>
                        </div>
                        {item.status === "akseptert" && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />}
                        {compact && <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-200" />}
                      </OfferHeading>
                      {/* DIRECT_OFFER_CARD_EDITOR_V3 */}
<div className="mt-4 flex flex-wrap items-center gap-2">
  {directService && item.status === "utkast" && (
    Number(directDraftOffer?.id) === Number(item.id) ? (
      <button
        type="button"
        onClick={() => setShowDirectOfferGenerator(true)}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
      >
        <FileText className="h-4 w-4" />
        Rediger
      </button>
    ) : (
      <span className="text-xs text-amber-300">
        Redigering krever samsvarende tilbuds-ID.
      </span>
    )
  )}

  {item.pdf_url && (
    <a
      href={customerAttachmentUrl(item.pdf_url)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-cyan-500/40 px-4 text-xs font-bold text-cyan-200 hover:bg-cyan-500/10"
    >
      <FileText className="h-4 w-4" />
      Vis PDF
    </a>
  )}

    {followup && item.pricing_mode === "fixed" &&
    ["publisert", "akseptert"].includes(item.status) && (
      <AgreementPreviewButton
        inquiryId={inquiryId}
        offer={item}
        customerName={customerProfile?.name || inquiry.customer_name || inquiry.customerName}
        address={inquiry.address}
        customerOrgNumber={customerProfile?.organization_number || overviewOrganizationNumber || undefined}
        customerPostalAddress={[
          customerProfile?.address,
          [customerProfile?.postal_code, customerProfile?.city]
            .filter(Boolean).join(" ")
        ].filter(Boolean).join(", ") || undefined}
        customerPhone={customerProfile?.phone || inquiry.phone || undefined}
        customerEmail={customerProfile?.email || inquiry.email || undefined}
        customerContact={caseContactName || undefined}
      />
    )}



  {/* DIRECT_OFFER_PUBLISH_CONTROL_V1 */}
  {directService && directProcessOffer?.id === item.id && item.status === "utkast" && item.pdf_url && (
    <div className="sm:ml-auto">
      <DirectOfferPublishControl
        offerId={Number(item.id)}
        offerNumber={item.offer_number || `Tilbud #${item.id}`}
        title={item.title || "Tilbud"}
        amountLabel={
          Number(item.fixed_price ?? item.calculated_ex_vat) > 0
            ? `kr ${Number(item.fixed_price ?? item.calculated_ex_vat).toLocaleString("nb-NO")} eks. mva.`
            : "Se PDF for avtalt pris"
        }
        pdfUrl={customerAttachmentUrl(item.pdf_url)}
        onPublished={async () => {
          await fetchOffer();
        }}
      />
    </div>
  )}
  {followup && ["publisert", "avvist"].includes(item.status) && report?.status === "publisert" && (
    <button type="button" disabled={revisionBusyId !== null}
      onClick={() => void beginOfferRevision(item)}
      className="inline-flex h-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 text-xs font-bold text-amber-200 hover:bg-amber-500/20 disabled:opacity-50">
      {revisionBusyId === item.id ? "Oppretter revisjon…" : "Opprett revisjon"}
    </button>
  )}</div>
{item.status === "akseptert" && (
  <StageInvoicing
    inquiryId={inquiryId}
    stageKey={followup
      ? "varig_utbedring"
      : item.service === "takkontroll"
        ? "takkontroll"
        : item.service === "service"
          ? "service"
          : "lekkasjesok"}
  />
)}

                      {followup && item.status === "utkast" && report?.status === "publisert" && (
                        <button type="button" onClick={() => {setFollowupOfferForGenerator(item);setShowFollowupOfferGenerator(true);}}
                          className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/25">
                          Rediger / kontroller og publiser →
                        </button>
                      )}
                    </OfferCard>
                  );
                        })}
                        {!compact && groupKey === "followup" && !groupedOffers.some(item => repairOfferTab === "ovrige"
                          ? !["akseptert", "avvist"].includes(item.status)
                          : item.status === repairOfferTab) && (
                          <p className="col-span-full rounded-xl border border-rose-800/30 bg-[#170b12] p-4 text-xs text-rose-100/70">
                            Ingen tilbud med denne statusen.
                          </p>
                        )}
                      </div>
                    </Group>
                  );
                })}
              </div>
            )}
          </section>
  );

  // ADMIN_CASE_INLINE_MESSAGES_V1: one shared message view, mounted in only one location.
  const renderCaseMessages = () => (
        <div
          id="messages"
          className="scroll-mt-6 space-y-4"
        >
          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-[#1b0b12] p-2">
            <button
              type="button"
              onClick={() => setCommunicationView("messages")}
              className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                communicationView === "messages"
                  ? "bg-[#F5B800] text-slate-950"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              Samtaler
            </button>

            <button
              type="button"
              onClick={() => setCommunicationView("log")}
              className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                communicationView === "log"
                  ? "bg-[#F5B800] text-slate-950"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              Kommunikasjonslogg
            </button>
          </div>

          {communicationView === "messages" ? (
            <InquiryMessages
              inquiryId={inquiryId}
              projectManagerName={
                currentProjectManager?.name ||
                inquiry.assigned_to ||
                null
              }
            />
          ) : (
            <InquiryCommunicationLog inquiryId={inquiryId} />
          )}
        </div>
  );

  return (
    <div className="min-h-screen bg-[#200910] text-white p-4 md:p-8">
      {!initialCaseReady && (
        <div role="status" aria-live="polite" className="fixed inset-0 z-[90] flex items-center justify-center bg-[#200910] text-white">
          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-[#171020] px-6 py-5 text-sm font-semibold text-slate-200 shadow-xl">
            <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
            Henter saksopplysninger …
          </div>
        </div>
      )}
      {showCustomerProfile && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowCustomerProfile(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0a1624] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-cyan-400">
                  Kundeprofil
                </p>
                <h2 className="mt-1 text-lg font-black text-white">
                  {customerProfile?.name ||
                    inquiry.customer_name ||
                    inquiry.customerName ||
                    "Ukjent kunde"}
                </h2>
                <p className="mt-1 text-[10px] text-slate-500">
                  Faste kundeopplysninger. perun_core er hovedregister; nødvendige felt speiles til Taklekkasjevakten og denne saken.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomerProfile(false)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-700 bg-slate-950/70 text-slate-400 transition hover:text-white"
                aria-label="Lukk kundeprofil"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[calc(90vh-150px)] overflow-y-auto p-5">
              {loadingCustomerProfile ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                  Henter kundeprofil...
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex gap-2 border-b border-slate-800 pb-3">
                    <button type="button" onClick={() => setCustomerProfileTab("cases")}
                      className={`rounded-xl px-4 py-2 text-xs font-bold ${customerProfileTab === "cases" ? "bg-cyan-500/15 text-cyan-200" : "text-slate-400"}`}>Alle kundens saker</button>
                    <button type="button" onClick={() => setCustomerProfileTab("profile")}
                      className={`rounded-xl px-4 py-2 text-xs font-bold ${customerProfileTab === "profile" ? "bg-cyan-500/15 text-cyan-200" : "text-slate-400"}`}>Kundeopplysninger / rediger</button>
<button
  type="button"
  onClick={() => setCustomerProfileTab("contact")}
  className={`rounded-xl px-4 py-2 text-xs font-bold ${customerProfileTab === "contact" ? "bg-cyan-500/15 text-cyan-200" : "text-slate-400"}`}
>
  Kontaktperson / henvendelse
</button>
                    <button
                      type="button"
                      onClick={() => setCustomerProfileTab("board")}
                      className={`rounded-xl px-4 py-2 text-xs font-bold ${customerProfileTab === "board" ? "bg-cyan-500/15 text-cyan-200" : "text-slate-400"}`}
                    >
                      Styret og signaturrett
                    </button>
                  </div>
                  {customerProfileError && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                      {customerProfileError}
                    </div>
                  )}

                  {customerProfileMessage && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      {customerProfileMessage}
                    </div>
                  )}

                  {customerProfileTab === "board" ? (
  <section className="space-y-4">
    <div>
      <h3 className="text-base font-extrabold text-white">
        Styret og signaturrett
      </h3>
      <p className="mt-1 text-xs text-slate-400">
        Registrerte opplysninger fra Brønnøysundregistrene.
      </p>
    </div>

    <BrregBoardAndSignature orgnr={brregOrgNumber || customerProfileForm.organization_number.replace(/\s/g, "")} />
  </section>
) : customerProfileTab === "contact" ? (
  <AdminCaseContactEditor
    inquiryId={Number(inquiry.id)}
    onSaved={(saved) => setCaseContactName(saved.name)}
  />) : customerProfileTab === "cases" ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-400">Sakene vises kun når kunderegisterets API returnerer bekreftede koblinger til denne kunden.</p>
                      {!customerCasesAvailable ? (
                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-amber-200">
                          {customerCasesError || "Sakslisten kunne ikke hentes fra det administratorbeskyttede API-et."}
                        </div>
                      ) : customerCases.length === 0 ? (
                        <p className="rounded-xl border border-slate-700 p-4 text-xs text-slate-400">Ingen tilknyttede saker returnert.</p>
                      ) : customerCases.map((customerCase) => (
                        <div key={customerCase.project_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950 p-4">
                          <div>
                            <p className="text-sm font-bold text-white">{customerCase.project_number || `Prosjekt #${customerCase.project_id}`} · {customerCase.title || "Prosjekt"}</p>
                            <p className="mt-1 text-xs text-slate-400">{customerCase.address || "Adresse ikke registrert på saken"}</p>
                            <p className="mt-1 text-xs text-cyan-300">{customerCase.status || "Ukjent status"} · {customerCase.brand || "Perun"}</p>
                          </div>
                          {customerCase.tlv_inquiry_id === inquiryId ? <span className="text-xs text-emerald-300">Åpen sak</span> :
                            <span className="text-xs text-slate-400">{customerCase.tlv_inquiry_id ? `TLV-sak #${customerCase.tlv_inquiry_id}` : `Core-prosjekt #${customerCase.project_id}`}</span>}
                        </div>
                      ))}
                    </div>
                  ) : <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Kundenavn
                      </label>
                      <input
                        value={customerProfileForm.name}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Kundetype
                      </label>
                      <select
                        value={customerProfileForm.customer_type}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            customer_type: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      >
                        <option value="Privatperson">Privatperson</option>
                        <option value="B2B">B2B</option>
                        <option value="Borettslag/Sameie">Borettslag/Sameie</option>
                      </select>
                    </div>

                    {!isExplicitPrivateCustomer && <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Organisasjonsnummer
                      </label>
                      <input
                        value={customerProfileForm.organization_number}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            organization_number: e.target.value,
                          }))
                        }
                        placeholder="9 siffer"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>}

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        E-post
                      </label>
                      <input
                        type="email"
                        value={customerProfileForm.email}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Telefon
                      </label>
                      <input
                        value={customerProfileForm.phone}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Nettside
                      </label>
                      <input
                        value={customerProfileForm.website}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            website: e.target.value,
                          }))
                        }
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Faktura-e-post
                      </label>
                      <input
                        type="email"
                        value={customerProfileForm.invoice_email}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            invoice_email: e.target.value,
                          }))
                        }
                        placeholder="faktura@..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Adresse
                      </label>
                      <input
                        value={customerProfileForm.address}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Postnummer
                      </label>
                      <input
                        value={customerProfileForm.postal_code}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            postal_code: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                        Sted
                      </label>
                      <input
                        value={customerProfileForm.city}
                        onChange={(e) =>
                          setCustomerProfileForm((prev) => ({
                            ...prev,
                            city: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[10px] leading-5 text-slate-500">
                      Kundenummer: {customerProfile?.customer_number || "–"} · Core-ID:{" "}
                      {customerProfile?.core_id || customerProfile?.id || "–"} · Taklekkasjevakten-ID:{" "}
                      {customerProfile?.legacy_customer_id || inquiry.customer_id || "–"}
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCustomerProfile(false)}
                        className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-xs font-black text-slate-300"
                      >
                        Avbryt
                      </button>
                      <button
                        type="button"
                        onClick={saveCustomerProfile}
                        disabled={savingCustomerProfile}
                        className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
                      >
                        {savingCustomerProfile ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Lagre kundeprofil
                      </button>
                    </div>
                  </div>
                  </>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showHeritageModal && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowHeritageModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Vernestatus og veiledning"
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#171020] p-4 shadow-2xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHeritageModal(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
                Lukk
              </button>
            </div>

            {/* SAMLET_VERNESTATUS_V1 */}
            <CombinedHeritageAssessment
              inquiryId={inquiryId}
              address={inquiry.address || ""}
            />
          </div>
        </div>
      )}
      <div className="mx-auto max-w-[1800px] space-y-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Tilbake til oversikt
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {onPreviewCustomer && (
              <button
                type="button"
                onClick={() => onPreviewCustomer(inquiryId)}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/15"
                title="Vis saken slik kunden ser den i kundeportalen"
              >
                <Eye className="h-4 w-4" />
                Vis som kunde
              </button>
            )}

            {onPreviewProjectManager && (
              <button
                type="button"
                onClick={() => {
                  const managerId = Number(
                    currentProjectManager?.employee_id ||
                      inquiry.assigned_project_manager_id ||
                      0
                  );

                  if (!managerId) {
                    window.alert(
                      "Dette oppdraget har ingen prosjektansvarlig ennå. Tildel prosjektansvarlig først."
                    );
                    return;
                  }

                  onPreviewProjectManager(managerId, inquiryId);
                }}
                disabled={loadingTeam}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-black text-amber-200 transition hover:border-amber-400/50 hover:bg-amber-500/15 disabled:cursor-wait disabled:opacity-50"
                title="Vis saken slik den tildelte prosjektansvarlige ser den"
              >
                {loadingTeam ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserCheck className="h-4 w-4" />
                )}
                Se som prosjektleder
              </button>
            )}

            {onPreviewTechnician && !isDigitalBefaring && (
              <button type="button"
                disabled={loadingTeam || !currentTechnician?.employee_id}
                title={!currentTechnician?.employee_id ? "Ingen tekniker er tildelt saken" : "Forhåndsvis den tildelte teknikerens ansattvisning"}
                onClick={() => {
                  const technicianId = Number(currentTechnician?.employee_id || 0);
                  if (technicianId) onPreviewTechnician(technicianId, inquiryId);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 text-xs font-black text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40">
                <Wrench className="h-4 w-4" /> Se som tekniker
              </button>
            )}
            {getStageBadge(inquiry.stage)}
          </div>
        </div>

        <AdminAgreementSigningCaseNotice
          inquiryId={inquiryId}
          onPendingChange={setAdminSignaturePending}
          onOpenAgreement={() => setAdminCaseTab("offer")}
        />
        {adminCaseTab !== "overview" && (
          <nav aria-label="Saksnavigasjon" className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-700/50 bg-[#17111e] p-3">
            <button type="button" onClick={() => setAdminCaseTab("overview")}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20">
              <ArrowLeft className="h-4 w-4" /> Saksoversikt
            </button>
            <label htmlFor="case-section-select" className="text-xs font-semibold text-slate-400">Vis område</label>
            <select id="case-section-select" value={adminCaseTab}
              onChange={(event) => setAdminCaseTab(event.target.value as AdminCaseTab)}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white sm:max-w-xs">
              <option value="customer">Kundeopplysninger</option>
              <option value="property">Eiendom og byggesak</option>
              <option value="team">Oppdragsteam</option>
              <option value="offer">Tilbud og avtaler</option>
              <option value="messages">Meldinger</option>
              <option value="checklists">Sjekklister</option>
              <option value="field">Feltstatus</option>
              <option value="documents">Dokumenter</option>
              <option value="reports">Rapport</option>
            </select>
          </nav>
        )}

        {/* Kompakt saksoversikt – all forretningslogikk og alle eksisterende faner beholdes. */}
        <section id="overview" className={`${adminCaseTab === "overview" ? "" : "hidden"} scroll-mt-6 space-y-4`}>
          {adminCaseTab === "overview" && <EmployeeFieldNotes key={inquiry.id} id={Number(inquiry.id)}/>}
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(420px,0.9fr)]">
            <div className="min-w-0 space-y-4">
              <div className="overflow-hidden rounded-[24px] border border-cyan-500/20 bg-gradient-to-br from-[#142439] via-[#1b1525] to-[#190d18] shadow-xl">
                <div className="relative grid gap-6 p-5 lg:grid-cols-[minmax(260px,0.83fr)_minmax(0,1.17fr)] lg:p-6">
                  <div className="relative min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-950">
                    <div className="h-72 lg:h-[350px]">
                      {propertyImage?.image_url ? <img src={propertyImage.image_url} alt={`Eiendommen ${addressLabel}`} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-slate-500"><Building2 className="h-12 w-12" /></div>}
                    </div>
                    <button type="button" onClick={() => setAdminCaseTab("documents")} className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-slate-950/85 px-3 py-2 text-xs font-bold text-white"><Camera className="h-4 w-4" />{photos.length ? `${photos.length} bilder` : "Vis bilder"}</button>
                  </div>
                  <div className="min-w-0 pr-9">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400"><span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-bold text-cyan-200">SAK #{inquiry.id}</span><span>{orderedService}</span></div>
                    <h1 className="mt-4 break-words text-2xl font-black tracking-tight text-white lg:text-3xl">{addressLabel || `Oppdrag #${inquiry.id}`}</h1>
                    <div className="mt-4"><SharedProjectStatus key={String(inquiry.id)} inquiryId={Number(inquiry.id)} admin /></div>
                    <p className="mt-2 text-sm text-slate-300">{inquiry.customer_name || inquiry.customerName || "Ukjent kunde"}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {inquiry.building_type && <span className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-semibold text-slate-200">{inquiry.building_type}</span>}
                      <button type="button" onClick={() => setShowHeritageModal(true)} className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200"><ShieldCheck className="h-4 w-4" />{heritageButtonLabel}<Info className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="mt-4 grid gap-x-4 gap-y-4 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
                      {(!isExplicitPrivateCustomer && (showBrregTab || Boolean(brregCaseOrgNumber))) && <div className="min-w-0"><p className="text-xs text-slate-400">Org.nr</p><p className="mt-1 font-bold text-white">{(() => { const raw = String(customerProfile?.organization_number?.trim() || overviewOrganizationNumber || "").replace(/\s/g, ""); return /^\d{9}$/.test(raw) ? raw.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : raw || (overviewOrganizationNumber === null ? "Hentes …" : "Ikke registrert"); })()}</p></div>}
                      <div className="min-w-0"><p className="text-xs text-slate-400">Adresse</p><p className="mt-1 font-bold text-white">{inquiry.address || "Ikke oppgitt"}</p></div>
                      <div className="min-w-0"><p className="text-xs text-slate-400">Kontaktperson</p><p className="mt-1 break-words font-bold text-white">{caseContactName || (inquiry as Inquiry & { contact_name?: string; contact_person?: string }).contact_name || (inquiry as Inquiry & { contact_person?: string }).contact_person || "Ikke oppgitt"}</p></div>
                      <div className="min-w-0"><p className="text-xs text-slate-400">Postnr / poststed</p><p className="mt-1 font-bold text-white">{[inquiry.postal_code, inquiry.city].filter(Boolean).join(" ") || "Ikke oppgitt"}</p></div>
                      <div className="min-w-0"><p className="text-xs text-slate-400">Telefon</p>{inquiry.phone ? <a href={`tel:${inquiry.phone}`} className="mt-1 block font-bold text-cyan-300 hover:underline">{inquiry.phone}</a> : <p className="mt-1 text-slate-300">Ikke oppgitt</p>}</div>
                      <div className="min-w-0"><p className="text-xs text-slate-400">E-post</p>{inquiry.email ? <a href={`mailto:${inquiry.email}`} className="mt-1 block break-all font-bold text-cyan-300 hover:underline">{inquiry.email}</a> : <p className="mt-1 text-slate-300">Ikke oppgitt</p>}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => void openCustomerProfile()} className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-xl border border-cyan-500/40 bg-slate-950/80 text-cyan-200" aria-label="Kundeopplysninger"><Info className="h-5 w-5" /></button>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-4 lg:px-6">
                  <button type="button" onClick={openCustomerEmail} disabled={!inquiry.email} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-3 text-xs font-bold text-cyan-200 disabled:opacity-40"><Mail className="h-4 w-4" />Send e-post</button>
                  <button type="button" onClick={callCustomer} disabled={!inquiry.phone} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-3 text-xs font-bold text-cyan-200 disabled:opacity-40"><Phone className="h-4 w-4" />Ring kunde</button>
                  <button type="button" onClick={() => setAdminCaseTab("property")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-3 text-xs font-bold text-cyan-200"><Building2 className="h-4 w-4" />Eiendom og byggesak</button>
                  <button type="button" onClick={() => setShowHeritageModal(true)} className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-3 text-xs font-bold text-amber-200"><ShieldCheck className="h-4 w-4" />Vernestatus</button>
                  <button type="button" onClick={openCustomerMessages} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-3 text-xs font-bold text-slate-200"><Mail className="h-4 w-4" />Meldinger</button>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#171020]">
                <div className="flex flex-wrap gap-1 border-b border-slate-700/70 p-2" role="tablist" aria-label="Snarveier for saken">
                  {([{ label:"Oversikt",icon:Building2,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("overview"); setShowBrregInline(false); } },{ label:"Dokumenter",icon:FileText,action:()=>{ setShowDocumentsInOverview(true); setOverviewInlineMedia("overview"); setShowBrregInline(false); } },{ label:"Bilder",icon:Camera,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("photos"); setShowBrregInline(false); } },{ label:"Rapport",icon:FileCheck2,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("report"); setShowBrregInline(false); } },{ label:"Tilbud",icon:ClipboardList,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("offers"); setShowBrregInline(false); } },{ label:"Meldinger",icon:Mail,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("messages"); setShowBrregInline(false); setCommunicationView("messages"); } },{ label:"Virksomheter",icon:Building2,action:()=>{ setShowDocumentsInOverview(false); setOverviewInlineMedia("organisations"); setShowBrregInline(false); } }] as const).map(tab => <button key={tab.label} type="button" onClick={tab.action} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-200"><tab.icon className="h-4 w-4" />{tab.label}</button>)}
                  {showBrregTab && (
                    <button type="button" onClick={() => setShowBrregInline(value => !value)}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-200">
                      <Building2 className="h-4 w-4" />BRREG
                    </button>
                  )}
                </div>
        {showBrregInline && showBrregTab && (
          <section className="rounded-2xl border border-slate-800 bg-[#171020] p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-white">
                BRREG – styre og signaturrett
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Registrerte rolleopplysninger gir ikke automatisk signaturfullmakt.
              </p>
            </div>
            {/^\d{9}$/.test(brregCaseOrgNumber) ? (
              <BrregBoardAndSignature orgnr={brregCaseOrgNumber} />
            ) : (
              <p className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-amber-200">
                Organisasjonsnummer mangler eller er ugyldig. Kontroller kundeopplysningene.
              </p>
            )}
          </section>
        )}
                {showDocumentsInOverview && !showBrregInline && (
                  <section className="space-y-4 p-4" aria-label="Dokumenter i saksoversikten">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <FileText className="h-4 w-4 text-cyan-300" /> Dokumenter for sak #{inquiry.id}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">Rapporter, tilbud og dokumenter sendt inn av kunden.</p>
                      </div>
                      <button type="button" onClick={() => setShowDocumentsInOverview(false)}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
                        Tilbake til oversikt
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="min-w-0 space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                        <h4 className="text-xs font-bold text-slate-100">Rapporter</h4>
                        {report ? (
                          <div className="space-y-2 rounded-lg border border-white/10 p-3 text-xs text-slate-200">
                            <p className="font-semibold">Rapport 1 · {reportStatusLabel(report.status)}</p>
                            {report.pdf_url ? (
                              <a href={customerAttachmentUrl(report.pdf_url)} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-cyan-300 hover:underline"><FileText className="h-4 w-4" /> Åpne Rapport 1 (PDF)</a>
                            ) : <p className="text-slate-400">Ingen PDF tilgjengelig.</p>}
                          </div>
                        ) : <p className="text-xs text-slate-400">Ingen Rapport 1 registrert.</p>}
                        {completionReport && (
                          <div className="space-y-2 rounded-lg border border-white/10 p-3 text-xs text-slate-200">
                            <p className="font-semibold">Rapport 2 · {reportStatusLabel(completionReport.status || undefined)}</p>
                            {completionReport.pdf_url ? (
                              <a href={customerAttachmentUrl(completionReport.pdf_url)} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-cyan-300 hover:underline"><FileText className="h-4 w-4" /> Åpne Rapport 2 (PDF)</a>
                            ) : <p className="text-slate-400">Ingen PDF tilgjengelig.</p>}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                        <h4 className="text-xs font-bold text-slate-100">Tilbud og avtaler ({caseOffers.length})</h4>
                        {caseOffers.length === 0 ? <p className="text-xs text-slate-400">Ingen tilbud registrert.</p> :
                          [...caseOffers].sort((a, b) => b.id - a.id).map(item => (
                            <div key={item.id} className="space-y-1 rounded-lg border border-white/10 p-3 text-xs text-slate-200">
                              <p className="break-words font-semibold">{item.offer_number || `Tilbud #${item.id}`} · {item.status}</p>
                              <p className="break-words text-slate-400">{item.title}</p>
                              {item.pdf_url ? <a href={customerAttachmentUrl(item.pdf_url)} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-cyan-300 hover:underline"><FileText className="h-4 w-4" /> Åpne tilbud (PDF)</a> :
                                <p className="text-slate-400">Ingen PDF tilgjengelig.</p>}
                            </div>
                          ))}
                      </div>
                    </div>
                    <div className="space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                      <h4 className="text-xs font-bold text-slate-100">Kundens dokumentvedlegg</h4>
                      {loadingPreinspection ? <p className="text-xs text-slate-400">Henter vedlegg …</p> :
                        preinspectionError ? <p role="alert" className="text-xs text-amber-200">{preinspectionError}</p> :
                        preinspectionFiles.filter(file => !isCustomerImage(file)).length === 0 ?
                          <p className="text-xs text-slate-400">Ingen dokumentvedlegg registrert i kundeskjemaet.</p> :
                          <div className="grid gap-3 sm:grid-cols-2">
                            {preinspectionFiles.filter(file => !isCustomerImage(file)).map(file => (
                              <CustomerAttachment key={file.id} file={file} />
                            ))}
                          </div>}
                    </div>
                  </section>
                )}
                {overviewInlineMedia === "organisations" && !showBrregInline && !showDocumentsInOverview && (
                  <div className="p-4">
                    <AdminCaseOrganizations inquiryId={inquiryId} />
                  </div>
                )}
                {overviewInlineMedia === "photos" && !showBrregInline && !showDocumentsInOverview && (
                  <section className="space-y-4 p-4" aria-label="Bilder i saksoversikten">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white"><Camera className="h-4 w-4 text-cyan-300" /> Bilder fra sak #{inquiry.id}</h3>
                        <p className="mt-1 text-xs text-slate-400">Feltbilder og bilder kunden har lagt ved.</p>
                      </div>
                      <button type="button" onClick={() => setOverviewInlineMedia("overview")} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">Tilbake til oversikt</button>
                    </div>
                    {/* TLV_ADMIN_PHOTOS_INLINE_V2 */}
                    <div className="space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                      <div>
                        <h4 className="text-sm font-bold text-white">Importerte prosjektbilder fra Perun Core ({coreCasePhotos.length})</h4>
                        <p className="mt-1 text-xs text-slate-400">
                          Bildene tilhører dette TLV-prosjektet og er kun tilgjengelige for administrator.
                          De er ikke automatisk godkjent for kundevisning eller markedsføring.
                        </p>
                      </div>
                      {coreCasePhotosError && (
                        <p role="alert" className="text-xs text-amber-300">{coreCasePhotosError}</p>
                      )}
                      {coreCasePhotos.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                          {coreCasePhotos.map(photo => (
                            <a key={photo.id} href={corePhotoUrl(photo.id)} target="_blank"
                              rel="noopener noreferrer"
                              className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
                              <img src={corePhotoUrl(photo.id)} alt={photo.caption || `Prosjektbilde #${photo.id}`}
                                loading="lazy" className="h-40 w-full object-cover" />
                              <div className="space-y-1 p-3">
                                <p className="break-words text-xs text-white">{photo.caption || `Bilde #${photo.id}`}</p>
                                <p className="text-[11px] text-slate-400">Core-bilde #{photo.id} · Kun administrator</p>
                              </div>
                            </a>
                          ))}
                        </div>
                      ) : !coreCasePhotosError ? (
                        <p className="text-xs text-slate-400">Ingen importerte Core-bilder registrert på saken.</p>
                      ) : null}
                    </div>
                    <AdminPhotoVisibility inquiryId={inquiryId} photos={photos} />
                    <div className="space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                      <h4 className="text-xs font-bold text-slate-100">Bilder sendt inn av kunden</h4>
                      {loadingPreinspection ? <p className="text-xs text-slate-400">Henter kundevedlegg …</p> :
                        preinspectionError ? <p role="alert" className="text-xs text-amber-200">{preinspectionError}</p> :
                        preinspectionFiles.filter(isCustomerImage).length === 0 ? <p className="text-xs text-slate-400">Ingen bilder fra kundeskjemaet.</p> :
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                          {preinspectionFiles.filter(isCustomerImage).map(file => <CustomerAttachment key={file.id} file={file} />)}
                        </div>}
                    </div>
                  </section>
                )}
                {overviewInlineMedia === "report" && !showBrregInline && !showDocumentsInOverview && (
                  <section className="space-y-4 p-4" aria-label="Rapporter i saksoversikten">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white"><FileCheck2 className="h-4 w-4 text-cyan-300" /> Rapporter for sak #{inquiry.id}</h3>
                        <p className="mt-1 text-xs text-slate-400">Skrivebeskyttet status og PDF-visning i samme panel.</p>
                      </div>
                      <button type="button" onClick={() => setOverviewInlineMedia("overview")} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">Tilbake til oversikt</button>
                    </div>
                    {loadingFieldStatus ? <p className="text-xs text-slate-400">Henter rapporter …</p> : (
                      <div className="space-y-4">
                        {([ { key: "rapport-1", label: "Rapport 1 – Teknisk rapport", data: report }, { key: "rapport-2", label: "Rapport 2 – Utførelsesrapport", data: completionReport } ] as const).filter(item => !directProcessOffer || item.key === "rapport-2").map(item => (
                          <article key={item.key} className="space-y-3 rounded-xl border border-slate-700/70 bg-slate-950/40 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm font-bold text-white">{item.label}</h4>
                              <span className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300">{item.data ? reportStatusLabel(item.data.status || undefined) : "Ikke registrert"}</span>
                            </div>
                            {item.data?.status === "publisert" && item.key === "rapport-1" && <button type="button" onClick={() => openReportEditor("rapport1")} className="text-xs font-semibold text-slate-400 hover:text-white">Administrer revisjon av Rapport 1</button>}
                            {!item.data ? <><p className="text-xs text-slate-400">Rapporten er ikke opprettet.</p>{item.key === "rapport-2" && directProcessOffer?.status === "akseptert" && <button type="button" onClick={() => { if (actualWork) { openSpecificReport("rapport2"); } else { setRightPanelTab("override"); requestAnimationFrame(() => { const el = document.getElementById(`work-registration-${inquiryId}`) as HTMLDetailsElement | null; if (el) { el.open = true; el.scrollIntoView({behavior:"smooth",block:"start"}); } }); } }} className="text-xs font-bold text-cyan-300">{actualWork ? "Åpne rapportarbeid →" : "Registrer utført arbeid →"}</button>}</> :
                              item.data.pdf_url ? (
                                <div className="space-y-2">
                                  {item.data.status !== "publisert" && <iframe src={customerAttachmentUrl(item.data.pdf_url)} title={`${item.label} for sak ${inquiry.id}`} loading="lazy" className="h-[520px] w-full rounded-lg border border-slate-700 bg-white" />}
                                  <a href={customerAttachmentUrl(item.data.pdf_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:underline"><FileText className="h-4 w-4" /> Åpne PDF i egen fane</a>
                                </div>
                              ) : <p className="text-xs text-slate-400">Rapportstatus er tilgjengelig, men PDF er ikke opprettet ennå.</p>}
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}
                {overviewInlineMedia === "offers" && !showBrregInline && !showDocumentsInOverview && (
                  <section className="min-w-0 space-y-4 p-4" aria-label="Tilbud og avtaler i saksoversikten">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <ClipboardList className="h-4 w-4 text-cyan-300" /> Tilbud og avtaler for sak #{inquiry.id}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">Eksisterende tilbud, revisjoner, PDF-er og avtalefunksjoner vises her i saksoversikten.</p>
                      </div>
                      <button type="button" onClick={() => setOverviewInlineMedia("overview")}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
                        Tilbake til oversikt
                      </button>
                    </div>
                    {loadingOffer ? (
                      <p className="text-xs text-slate-400">Henter tilbud …</p>
                    ) : (
                      <div className="min-w-0">{renderOfferHistory()}</div>
                    )}
                  </section>
                )}
                {overviewInlineMedia === "messages" && !showBrregInline && !showDocumentsInOverview && (
                  <section className="min-w-0 space-y-4 p-4" aria-label="Meldinger i saksoversikten">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <Mail className="h-4 w-4 text-cyan-300" /> Meldinger for sak #{inquiry.id}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">Samtaler og kommunikasjonslogg for denne saken vises her.</p>
                      </div>
                      <button type="button" onClick={() => setOverviewInlineMedia("overview")}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
                        Tilbake til oversikt
                      </button>
                    </div>
                    {renderCaseMessages()}
                  </section>
                )}
                <div className={showBrregInline || showDocumentsInOverview || overviewInlineMedia !== "overview" ? "hidden" : "grid gap-3 p-4 md:grid-cols-2"}>
                  <div className="rounded-xl border border-slate-700/70 bg-slate-950/40 p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Siste dokumenter</h3><button type="button" onClick={() => { setShowDocumentsInOverview(true); setShowBrregInline(false); }} className="text-xs font-semibold text-cyan-300">Vis alle →</button></div><div className="mt-4 space-y-2">{report && <button type="button" onClick={() => openSpecificReport("rapport1")} className="flex w-full items-center gap-2 border-b border-white/10 py-2 text-left text-xs text-slate-200"><FileText className="h-4 w-4 text-cyan-300" />Rapport 1 · {reportStatusLabel(report.status)}</button>}{caseOffers.slice().sort((a,b)=>b.id-a.id).slice(0,2).map(o=><button type="button" key={o.id} onClick={() => setAdminCaseTab("offer")} className="flex w-full items-center gap-2 border-b border-white/10 py-2 text-left text-xs text-slate-200"><FileText className="h-4 w-4 text-cyan-300" /><span className="min-w-0 truncate">{o.offer_number || `Tilbud #${o.id}`} · {o.status}</span></button>)}{!report && caseOffers.length===0 && <p className="text-xs text-slate-400">Ingen dokumenter registrert</p>}</div></div>
                  <div className="min-w-0">
                    <CasePhotoGallery key={inquiryId} images={[
                      ...photos.filter(photo => Boolean(photo.photo_url)).map(photo => ({ id: photo.id, src: apiAssetUrl(photo.photo_url), caption: photo.caption_text })),
                      ...coreCasePhotos.map(photo => ({ id: -photo.id, src: corePhotoUrl(photo.id), caption: photo.caption || "Importert prosjektbilde" })),
                    ]} />
                    {coreCasePhotos.length > 0 && <p className="mt-2 text-[11px] text-slate-400">Inkluderer {coreCasePhotos.length} importerte Core-bilder · kun administrator</p>}
                    {coreCasePhotosError && <p role="alert" className="mt-2 text-xs text-amber-300">{coreCasePhotosError}</p>}
                  </div>
                </div>
              </div>
            </div>
            <aside className="min-w-0 rounded-[24px] border border-slate-700/70 bg-[#171020] p-5 lg:p-6">
              <div role="tablist" aria-label="Saksoversikt" className="mb-5 grid grid-cols-2 gap-2">
                {([
                  ["process", "Saksprosess"],
                  ["details", "Saksdetaljer"],
                  ["activity", "Siste aktivitet"],
                  ["override", "Admin overstyring"],
                  ["offers", "Tilbud og avtaler"],
                  ["finance", "Fakturering og økonomi"],
                ] as const).map(([key, label]) => (
                  <button key={key} type="button" role="tab" aria-selected={rightPanelTab === key}
                    onClick={() => setRightPanelTab(key)}
                    className={`min-w-0 min-h-12 rounded-xl border px-3 py-2.5 text-center text-xs font-bold leading-5 transition ${rightPanelTab === key
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950/40 text-slate-300 hover:border-cyan-500/30 hover:text-white"}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className={rightPanelTab === "override" ? "" : "hidden"}>
                <AdminInquiryPause
                  inquiryId={Number(inquiry.id)}
                  endpoint={apiUrl("/admin_inquiry_pause.php")}
                  onPauseChange={(paused, reason, note) =>
                    setAdminPauseStatus({
                      inquiryId: Number(inquiry.id),
                      paused,
                      reason,
                      note,
                    })
                  }
                />
              </div>

              {adminCaseTab === "overview" && !directProcessOffer && acceptedRepairOffer && (
                <div className={rightPanelTab === "details" || (rightPanelTab === "process" && !followupAlreadyExecuted && !isAdminPaused) ? "mb-4" : "hidden"}>
                  <AdminAgreementProgress key={`primary-agreement-${inquiryId}`} inquiryId={inquiryId} primary={rightPanelTab === "process"} compact={rightPanelTab === "process"} onOpenDetails={() => setRightPanelTab("details")} />
                </div>
              )}
              {adminCaseTab === "overview" && rightPanelTab === "process" && (
                <div role="tabpanel">
                  {isAdminPaused && (
                    <div role="status" className="mb-4 rounded-xl border-2 border-amber-400/50 bg-amber-400/10 p-4">
                      <p className="text-sm font-black text-amber-200">
                        Oppdraget er satt på vent
                      </p>
                      <p className="mt-2 text-xs text-slate-200">
                        {adminPauseReason}
                      </p>
                      {adminPauseStatus?.note && (
                        <p className="mt-2 whitespace-pre-wrap text-xs text-slate-300">
                          {adminPauseStatus.note}
                        </p>
                      )}
                    </div>
                  )}
{directProcessOffer ? (
  <DirectOfferCaseProcess
    key={`direct-process-${inquiryId}`}
    offer={directProcessOffer}
    actualWorkOverride={actualWork}
    reportStatus={completionReport?.status}
    closed={isCaseClosed}
    onRegisterWork={() => { setRightPanelTab("override"); requestAnimationFrame(() => { const el = document.getElementById(`work-registration-${inquiryId}`) as HTMLDetailsElement | null; if (el) { el.open = true; el.scrollIntoView({behavior:"smooth",block:"start"}); } }); }}
    onOpenReport2={() => openSpecificReport("rapport2")}
    onOpenOffer={() => setAdminCaseTab("offer")}
  />
) : (
  <>

              {!(acceptedRepairOffer && !followupAlreadyExecuted && !isAdminPaused) && <>
                <h2 className="mt-3 text-lg font-extrabold leading-snug text-white">{nextStepLabel}</h2>
                <p className="mt-2 text-xs leading-5 text-slate-400">{nextStepSubtitle}</p>
                {!acceptedRepairOffer && !isCaseClosed && !isAdminPaused && <button type="button" onClick={() => setRightPanelTab("offers")} className="mt-3 text-xs font-bold text-cyan-300 hover:underline">Opprett eller administrer tilbud →</button>}
              </>}

              <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
                <p className="text-[10px] font-black uppercase tracking-wide text-cyan-300">Sakens steg</p>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] items-start gap-2 border-b border-white/[0.06] pb-3"><div className="flex min-w-0 items-start gap-2"><CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${actualLeakDate || isReportPublished ? "text-emerald-300" : "text-amber-300"}`} /><div className="min-w-0"><p className="text-sm font-bold text-white">{orderedService} {actualLeakDate ? "utført" : isReportPublished ? "gjennomført" : "bestilt"}</p><p className="mt-1 text-[11px] text-slate-400">{actualLeakDate ? `Utført ${formatDate(actualLeakDate)}` : leakStatusError ? "Utførelsesstatus kunne ikke hentes" : hasRecordedSchedule ? displayedSchedule : "Tidspunkt ikke registrert"}</p></div></div><div className="flex min-w-0 flex-col items-end gap-1.5 pt-0.5 text-right"><button type="button" onClick={() => {setListView("points");setAdminCaseTab("checklists")}} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">Åpne sjekkliste →</button><button type="button" onClick={() => setAdminCaseTab("field")} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">Feltdokumentasjon →</button></div></div>
              {[inquiry.inquiry_type, inquiry.recommended_service].some(value => String(value || "").toLowerCase() === "lekkasjesok") && !isReportPublished && (
                <button type="button" onClick={() => {setListView("team");setAdminCaseTab("checklists")}}
                  className="mt-3 w-full rounded-xl border border-emerald-500/35 bg-emerald-500/[0.06] px-4 py-3 text-left text-xs font-bold text-emerald-200 hover:bg-emerald-500/15">
                  {actualLeakDate ? "Lekkasjesøk utført – følg opp i Employee" : "Registrer utført lekkasjesøk / etterspør sjekkliste"}
                </button>
              )}
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] items-start gap-2 border-b border-white/[0.06] pb-3"><div className="flex min-w-0 items-start gap-2"><FileCheck2 className={`mt-0.5 h-5 w-5 shrink-0 ${isReportPublished ? "text-emerald-300" : "text-amber-300"}`} /><div className="min-w-0"><p className="text-sm font-bold text-white">{isReportPublished ? "Rapport 1 publisert" : report ? `Rapport 1 – ${reportStatusLabel(report.status)}` : "Rapport 1 avventer"}</p><p className="mt-1 text-[11px] text-slate-400">{isReportPublished ? "Kvalitetssikret og publisert" : "Rapportstatus og behandling"}</p></div></div><div className="flex min-w-0 flex-col items-end gap-1.5 pt-0.5 text-right"><button type="button" onClick={() => openSpecificReport("rapport1")} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">{report?.status === "publisert" && report.pdf_url ? "Åpne PDF →" : report ? "Åpne rapport →" : "Åpne rapportarbeid →"}</button></div></div>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] items-start gap-2 border-b border-white/[0.06] pb-3"><div className="flex min-w-0 items-start gap-2"><Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" /><div className="min-w-0"><p className="text-sm font-bold text-white">{followupAlreadyExecuted ? "Videre arbeid utført" : isFollowupDecided ? followupStageTitle : "Videre oppfølging"}</p><p className="mt-1 text-[11px] text-slate-400">{workDocumented ? "Utførelsesrapport publisert" : actualWork ? "Arbeidet er registrert utført" : isCaseClosed ? "Saken er avsluttet" : isFollowupDecided ? followupStageDetail : isReportPublished ? "Avventer valg av tiltak" : "Etter rapportpublisering"}</p>{activeFollowupOffer?.offer_number && <p className="mt-1 text-[11px] text-slate-500">{activeFollowupOffer.offer_number} · {activeFollowupOffer.status}</p>}</div></div><div className="flex min-w-0 flex-col items-end gap-1.5 pt-0.5 text-right">{followupAlreadyExecuted ? <button type="button" onClick={() => setRightPanelTab("finance")} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">Se fakturering →</button> : activeFollowupOffer?.status === "utkast" && isReportPublished ? <button type="button" onClick={() => {setFollowupOfferForGenerator(activeFollowupOffer);setShowFollowupOfferGenerator(true);}} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">Åpne tilbudsutkast →</button> : isReportPublished ? <button type="button" onClick={() => activeFollowupOffer ? setAdminCaseTab("offer") : openFollowupSelection()} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">Administrer tiltak →</button> : null}</div></div>
              </div>
                
  </>
)}

                  {actualWork && !directProcessOffer && <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] items-start gap-2 rounded-xl border border-emerald-500/30 p-3"><div className="min-w-0"><p className="text-sm font-bold text-emerald-300">Arbeid utført</p><p className="mt-1 text-[11px] text-slate-400">{formatDate(actualWork.completed_on)}</p></div><button type="button" onClick={()=>openSpecificReport("rapport2")} className="max-w-full break-words text-right text-xs font-semibold leading-snug text-cyan-300 hover:underline">{completionReport?.status === "publisert" && completionReport.pdf_url ? "Rapport 2 – PDF →" : "Rapport 2 – Utførelsesrapport →"}</button></div>}
                  {!directProcessOffer && acceptedRepairOffer && !actualWork && !workDocumented && !isCaseClosed && !isAdminPaused && <button type="button" onClick={() => { setRightPanelTab("override"); requestAnimationFrame(() => { const el = document.getElementById(`work-registration-${inquiryId}`) as HTMLDetailsElement | null; if (el) { el.open = true; el.scrollIntoView({behavior:"smooth",block:"start"}); } }); }} className="mt-4 w-full rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-left text-xs font-bold text-amber-200 hover:bg-amber-500/20">Registrer utført arbeid / etterspør Rapport 2 →</button>}
                  <button type="button" onClick={() => setRightPanelTab("details")} className="mt-4 text-xs font-bold text-cyan-300 hover:underline">Se saksdetaljer →</button>
</div>
              )}
              {adminCaseTab === "overview" && (
                <div className={rightPanelTab === "override" || (rightPanelTab === "process" && !workDocumented && !isCaseClosed) ? "" : "hidden"}>
                  <AdminWorkOverride key={`admin-work-override-${inquiryId}`} compact={rightPanelTab !== "override"} onOpenOverride={() => { setRightPanelTab("override"); requestAnimationFrame(() => { const el = document.getElementById(`work-registration-${inquiryId}`) as HTMLDetailsElement | null; if (el) el.open = true; }); }} directWork={Boolean(directProcessOffer?.status === "akseptert")} inquiryId={inquiryId} projectManagerName={currentProjectManager?.name} onSaved={setActualWork} onAcceptance={setPhoneAcceptance}/>
                </div>
              )}
              {adminCaseTab === "overview" && rightPanelTab === "details" && (
                <div role="tabpanel" className="space-y-4">
                  {!directProcessOffer && <div className="space-y-4">
                  {(() => {
                    const current = acceptedRepairOffer;
                    const otherOffers = caseOffers.filter(item => item.id !== current?.id).length;
                    return current ? (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300">Gjeldende avtaleoppfølging</p>
                            <h2 className="mt-2 text-base font-black text-white">{current.offer_number || `Tilbud #${current.id}`}</h2>
                          </div>
                          <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300">Akseptert</span>
                        </div>
                        <details className="rounded-xl border border-slate-700/70 p-3 text-xs text-slate-300">
                          <summary className="cursor-pointer font-semibold">Tilbudsbeskrivelse</summary>
                          <p className="mt-2 leading-5">{current.title}</p>
                        </details>
                        <button type="button" onClick={() => setAdminCaseTab("offer")}
                          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20">
                          <FileText className="h-4 w-4" />Vis tilbud, PDF og avtale
                        </button>
                        <button type="button" onClick={() => setAdminCaseTab("offer")}
                          className="flex w-full items-center justify-between rounded-xl border border-slate-700/80 bg-slate-950/50 px-3 py-3 text-left text-xs text-slate-300 hover:border-cyan-500/30">
                          <span>Tidligere tilbud og revisjoner</span>
                          <span className="font-bold text-slate-400">{otherOffers} · Vis historikk →</span>
                        </button>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300">Avtaleoppfølging</p>
                        {phoneAcceptance ? <><p className="text-sm font-bold text-emerald-300">Muntlig kundeaksept registrert</p><p className="text-xs text-slate-300">{phoneScopeLabels[phoneAcceptance.scope]} · mottatt av {phoneAcceptance.received_by}{phoneAcceptance.accepted_on ? " · "+formatDate(phoneAcceptance.accepted_on) : ""}</p><p className="text-xs text-slate-400">Ingen digital utbedringstilbudsaksept registrert.</p></> : <><p className="text-sm font-bold text-white">Ingen digital utbedringstilbudsaksept registrert</p><p className="text-xs text-slate-400">Muntlig aksept kan registreres under Administrativ overstyring. {caseOffers.length} tilbud i historikken.</p></>}
                        <button type="button" onClick={() => setAdminCaseTab("offer")} className="text-xs font-bold text-cyan-300 hover:underline">Åpne tilbudshistorikk →</button>
                      </div>
                    );
                  })()}
                  </div>}
                  {directProcessOffer && <button type="button" onClick={() => setRightPanelTab("offers")} className="text-xs font-bold text-cyan-300 hover:underline">Vis tilbud og avtaler →</button>}
                  <button type="button" onClick={() => setRightPanelTab("override")} className="text-xs font-bold text-amber-200 hover:underline">Åpne administrativ overstyring →</button>
                  <CaseClosureControl key={`case-closure-${inquiryId}`} inquiryId={inquiryId} coreStatus={coreCaseStatus} offers={caseOffers} pendingAdminSignature={adminSignaturePending} />
                </div>
              )}
              {rightPanelTab === "finance" && <AdminCaseFinance key={inquiryId} inquiryId={Number(inquiryId)} />}
              {rightPanelTab === "activity" && (
                <div role="tabpanel">
              <section className="rounded-2xl border border-slate-700/60 bg-[#17111d] p-4 md:p-5">
                <h2 className="text-sm font-black text-white">Siste aktivitet</h2>
                <div className="mt-3 divide-y divide-white/10">
                  {latestCaseReport && <button type="button" onClick={() => openSpecificReport(completionReport ? "rapport2" : "rapport1")} className="flex w-full items-start justify-between gap-3 py-3 text-left hover:text-cyan-300"><span className="flex items-start gap-3"><FileCheck2 className="mt-0.5 h-4 w-4 text-emerald-300" /><span><span className="block text-xs font-bold">{caseReportType} – {reportStatusLabel(latestCaseReport.status || undefined)}</span><span className="mt-1 block text-[11px] text-slate-400">{latestCaseReport.status === "publisert" && latestCaseReport.pdf_url ? "Åpne publisert PDF" : "Åpne rapport og godkjenning"}</span></span></span><span className="shrink-0 text-[10px] text-slate-500">{caseReportUpdatedLabel || ""}</span></button>}
                  {caseOffers.slice().sort((a,b) => Number(b.id)-Number(a.id)).slice(0,3).map(item => <button key={item.id} type="button" onClick={() => { setAdminCaseTab("offer"); if (item.offer_context === "followup" && item.status === "utkast") { setFollowupOfferForGenerator(item); setShowFollowupOfferGenerator(true); } }} className="flex w-full items-start justify-between gap-3 py-3 text-left hover:text-cyan-300"><span className="flex items-start gap-3"><FileText className="mt-0.5 h-4 w-4 text-cyan-300" /><span><span className="block text-xs font-bold">{item.offer_context === "followup" ? "Oppfølgingstilbud" : "Opprinnelig tilbud"} · {item.status}</span><span className="mt-1 block text-[11px] text-slate-400">{item.offer_number || `Internt tilbud #${item.id}`}</span></span></span><span className="shrink-0 text-[10px] text-slate-500">{item.created_at ? formatDate(item.created_at.slice(0,10)) : ""}</span></button>)}
                  {(inquiry.created_at || inquiry.createdAt) && <div className="flex items-start justify-between gap-3 py-3"><span className="flex items-start gap-3"><ClipboardList className="mt-0.5 h-4 w-4 text-slate-400" /><span className="text-xs font-bold">Sak registrert</span></span><span className="text-[10px] text-slate-500">{formatDate(String(inquiry.created_at || inquiry.createdAt).slice(0,10))}</span></div>}
                </div>
              </section>
                </div>
              )}
              {adminCaseTab === "overview" && rightPanelTab === "offers" && (
                <section role="tabpanel" className="space-y-4">
                  {!directProcessOffer && (<> 
              <button
                type="button"
                onClick={() => setShowDirectOfferGenerator(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-3 text-sm font-bold text-cyan-100 hover:bg-cyan-500/25"
              >
                <FileText className="h-4 w-4" />
                Opprett nytt tilbud
              </button>
                  </>)}
                  {renderOfferHistory(true)}
                  <div className="space-y-3">
                    <h3 className="text-sm font-black text-amber-300">
                      Administrativ godkjenning
                    </h3>
                    {caseOffers
                      .filter((item) => ["publisert", "akseptert"].includes(item.status))
                      .sort((a, b) => Number(b.id) - Number(a.id))
                      .map((item) => (
                        <AdminOfferDecision
                          key={item.id}
                          inquiryId={Number(inquiryId)}
                          offer={item}
                          onUpdated={fetchOffer}
                        />
                      ))}
                  </div>
                  {quickReminderTemplate && !isReportPublished && (
                    <button type="button" onClick={() => void sendQuickReminder()} disabled={sendingQuickReminder}
                      className="text-xs font-bold text-amber-300 hover:underline disabled:opacity-40">
                      {sendingQuickReminder ? "Sender …" : isOfferReminder ? "Send tilbudspåminnelse →" : "Send bookingpåminnelse →"}
                    </button>
                  )}
                  {(quickActionError || quickActionMessage) && <p role="status" className="text-xs text-amber-200">{quickActionError || quickActionMessage}</p>}
                </section>
              )}
              {rightPanelTab === "override" && (
                <div role="tabpanel">

        {inquiry.stage !== "digital_befaring" &&
          ["lekkasjesok", "takkontroll", "service"].includes(
            String(
              adminFieldSchedule?.service ||
                inquiry.recommended_service ||
                inquiry.inquiry_type ||
                inquiry.type ||
                ""
            ).toLowerCase()
          ) && (
            <section className="rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.04] p-3">
              <div className="flex flex-col gap-4">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-cyan-300" />
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-cyan-300">
                      Admin-overstyring
                    </p>
                  </div>
                  <h3 className="mt-2 text-sm font-black text-white">
                    {hasRecordedSchedule ? "Avtalt tidspunkt" : "Sett opp nytt tidspunkt"}
                  </h3>
                  <p className="mt-1 text-[10px] leading-5 text-slate-400">
                    {hasRecordedSchedule ? `Registrert: ${displayedSchedule}. Du kan sette opp et nytt tidspunkt uten å endre tilbudet.` : "Velg dato og klokkeslett som allerede er avtalt med kunden."}
                  </p>

                  {adminFieldSchedule?.status === "bekreftet" && (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[10px] font-black text-emerald-300">
                      <CalendarCheck className="h-3.5 w-3.5" />
                      {String(adminFieldSchedule.confirmation_source || "").toLowerCase() === "phone"
                        ? "Avtalt per telefon"
                        : "Tidspunkt bekreftet"}
                    </div>
                  )}
                </div>

                <div className="w-full rounded-2xl border border-slate-800 bg-slate-950/55 p-4">
                  {(showScheduleEditor || !hasRecordedSchedule) && showScheduleEditor && (
                    <button type="button" onClick={() => {
                      setShowScheduleEditor(false);
                      setAdminScheduleDate(adminFieldSchedule?.schedule_date || inquiry.booking_date || "");
                      setAdminScheduleTime((adminFieldSchedule?.start_time || inquiry.booking_time || "09:00").slice(0, 5));
                    }} className="mb-3 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300">Avbryt endring</button>
                  )}
                  {adminScheduleError && (
                    <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[10px] text-red-300">
                      {adminScheduleError}
                    </div>
                  )}

                  {adminScheduleMessage && (
                    <div className="mb-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-[10px] text-emerald-300">
                      {adminScheduleMessage}
                    </div>
                  )}

                  {loadingAdminSchedule ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-[10px] text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Henter tidspunkt...
                    </div>
                  ) : hasRecordedSchedule && !showScheduleEditor ? (
                    <div className="space-y-2">
                      <button type="button" onClick={() => { setAdminScheduleError(""); setAdminScheduleMessage(""); setShowScheduleEditor(true); }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-xs font-black text-slate-950 hover:bg-cyan-400">
                        <CalendarCheck className="h-4 w-4" /> Sett opp nytt tidspunkt
                      </button>
                      {adminFieldSchedule?.id && ["bekreftet", "confirmed", "planlagt"].includes(String(adminFieldSchedule.status || "").toLowerCase()) && (
                        <button type="button" onClick={() => void cancelIncorrectSchedule()}
                          disabled={cancellingAdminSchedule}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/20 disabled:opacity-50">
                          {cancellingAdminSchedule ? "Annullerer…" : "Annuller feilregistrert tidspunkt"}
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                            Dato
                          </label>
                          <input
                            type="date"
                            value={adminScheduleDate}
                            onChange={(event) =>
                              setAdminScheduleDate(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-800 bg-[#08111d] px-3 py-2.5 text-xs text-white outline-none focus:border-cyan-500/40 [color-scheme:dark]"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                            Starttid
                          </label>
                          <input
                            type="time"
                            value={adminScheduleTime}
                            onChange={(event) =>
                              setAdminScheduleTime(event.target.value)
                            }
                            className="w-full rounded-xl border border-slate-800 bg-[#08111d] px-3 py-2.5 text-xs text-white outline-none focus:border-cyan-500/40 [color-scheme:dark]"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                          Merknad (valgfritt)
                        </label>
                        <textarea
                          rows={2}
                          value={adminScheduleNote}
                          onChange={(event) =>
                            setAdminScheduleNote(event.target.value)
                          }
                          placeholder="F.eks. Kunden ringte og bekreftet tirsdag kl. 09:00."
                          className="w-full resize-y rounded-xl border border-slate-800 bg-[#08111d] px-3 py-2.5 text-xs text-white outline-none focus:border-cyan-500/40"
                        />
                      </div>

                      <div className="mt-3 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] px-3 py-2.5 text-[10px] leading-4 text-cyan-200">
                        Tidspunktet lagres som bekreftet. Eksisterende aksepterte tilbud endres ikke.
                      </div>

                      <button
                        type="button"
                        onClick={confirmPhoneAgreement}
                        disabled={
                          savingAdminSchedule ||
                          !adminScheduleDate ||
                          !adminScheduleTime
                        }
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {savingAdminSchedule ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Phone className="h-4 w-4" />
                        )}
                        {hasRecordedSchedule ? "Lagre nytt tidspunkt" : "Lagre avtalt tidspunkt"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}
                </div>
              )}
            </aside>
          </div>
        </section>

        {requestedReport !== "rapport2" && report?.status === "publisert" && (showFollowupSelection || (!followupAlreadyExecuted && !savedFollowupChoice && !activeFollowupOffer)) && (
          <section id="rapport1-oppfolging" className="scroll-mt-28 rounded-2xl border border-emerald-500/25 bg-[#21131c] p-5 space-y-4" aria-label="Videre oppfølging etter Rapport 1">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wide text-emerald-300">Rapport 1 er publisert</p>
              <h2 className="mt-1 text-base font-black text-white">Velg videre oppfølging</h2>
              <p className="mt-1 text-xs text-slate-300">Publisert rapport beholdes uendret. Beslutninger lagres i Perun Core, og tilbud opprettes som egne utkast.</p>
            </div>
            {showFollowupSelection && (
              <button type="button" onClick={() => { setShowFollowupSelection(false); setEditingFollowup(false); setFollowupChoice(null); }}
                className="w-fit rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">Lukk valg av tiltak</button>
            )}
            <div className="grid gap-3 md:grid-cols-3">
              <button type="button" onClick={() => { setFollowupChoice("none"); setEditingFollowup(true); setFollowupSaved(false); setFollowupMessage(""); }}
                className={`rounded-xl border p-4 text-left transition ${(editingFollowup ? followupChoice : savedFollowupChoice) === "none" ? "border-emerald-400 bg-emerald-500/10" : "border-[#653444] bg-[#28131d] hover:border-emerald-400/50"}`}>
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                <span className="mt-2 block text-sm font-bold text-white">Ingen tiltak</span>
                <span className="mt-1 block text-xs text-slate-300">Anbefal årlig takkontroll.</span>
              </button>
              <button type="button" onClick={() => { setFollowupChoice("temporary"); setEditingFollowup(true); setFollowupSaved(false); setFollowupMessage(""); }}
                className={`rounded-xl border p-4 text-left transition ${(editingFollowup ? followupChoice : savedFollowupChoice) === "temporary" ? "border-amber-400 bg-amber-500/10" : "border-[#653444] bg-[#28131d] hover:border-amber-400/50"}`}>
                <Wrench className="h-5 w-5 text-amber-300" />
                <span className="mt-2 block text-sm font-bold text-white">Midlertidig tetting / service</span>
                <span className="mt-1 block text-xs text-slate-300">Dokumenter tiltak. Anbefal årlig takkontroll.</span>
              </button>
              <button type="button" disabled={followupBusy} onClick={() => void createPermanentRepairFollowup()}
                className={`rounded-xl border p-4 text-left transition hover:bg-[#60283d] disabled:opacity-50 ${!editingFollowup && savedFollowupChoice === "permanent" ? "border-emerald-400 bg-emerald-500/10" : "border-rose-400/50 bg-[#482033]"}`}>
                <FileText className="h-5 w-5 text-rose-200" />
                <span className="mt-2 block text-sm font-bold text-white">Tilbud på varig utbedring</span>
                <span className="mt-1 block text-xs text-slate-300">Opprett eller åpne tilbudsutkast fra Rapport 1.</span>
              </button>
            </div>
            {editingFollowup && (followupChoice === "none" || followupChoice === "temporary") && <div className="space-y-3 rounded-xl border border-amber-500/20 bg-[#351b23] p-4">
              <p className="text-xs font-bold text-amber-100">{followupChoice === "none" ? "Ingen utbedring anbefalt nå. Anbefal årlig takkontroll." : "Midlertidig tetting / service. Anbefal årlig takkontroll."}</p>
              <label className="block text-xs font-semibold text-white">{followupChoice === "temporary" ? "Beskriv utført eller anbefalt tiltak (påkrevd)" : "Begrunnelse / saksnotat (valgfritt)"}</label>
              <textarea rows={3} maxLength={4000} value={followupNote} onChange={(e) => { setFollowupNote(e.target.value); setFollowupSaved(false); }}
                placeholder="Registrer faglig vurdering. Ikke beskriv et tiltak som utført dersom det bare er anbefalt."
                className="w-full rounded-lg border border-[#754453] bg-[#1b0b12] p-3 text-xs text-white" />
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={followupBusy || (followupChoice === "temporary" && !followupNote.trim())}
                  onClick={() => void saveReportFollowup()} className="rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-black text-[#231018] disabled:opacity-40">
                  {followupBusy ? "Lagrer…" : "Lagre oppfølgingsbeslutning"}
                </button>
                <button type="button" disabled={followupBusy} onClick={() => { setEditingFollowup(false); setFollowupChoice(null); setFollowupMessage(""); }} className="rounded-lg border border-slate-600 px-4 py-2.5 text-xs font-bold text-slate-200">Avbryt</button>
              </div>
            </div>}
            {savedFollowupChoice && <p className="text-xs font-semibold text-emerald-300">Registrert tiltak: {followupStageTitle}</p>}
            {followupMessage && <p role="status" className="text-xs text-amber-200">{followupMessage}</p>}
          </section>
        )}

        {adminCaseTab === "overview" && (
          <>
        {["venter_pa_tilbud", "tilbud_sendt", "tilbud_akseptert"].includes(
          String(inquiry.status || "").toLowerCase()
        ) && (
          <section className="rounded-2xl border border-slate-800 bg-[#0a1624] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
                  Arbeidsflyt
                </p>
                <h3 className="mt-1 text-sm font-black text-white">
                  {String(inquiry.status || "").toLowerCase() === "venter_pa_tilbud"
                    ? "Admin skal sende pristilbud til kunden"
                    : String(inquiry.status || "").toLowerCase() === "tilbud_sendt"
                    ? "Tilbudet er sendt – kunden har neste handling"
                    : "Tilbudet er akseptert – prosjektansvarlig overtar"}
                </h3>
                <p className="mt-1 text-[10px] leading-5 text-slate-500">
                  {String(inquiry.status || "").toLowerCase() === "venter_pa_tilbud"
                    ? "Kontroller tilbudet i «Tilbud og avtale» og publiser det. Kunden varsles via SMS og e-post."
                    : String(inquiry.status || "").toLowerCase() === "tilbud_sendt"
                    ? "Prosjektansvarlig kan følge statusen, men skal ikke planlegge feltarbeid før kunden har akseptert tilbudet."
                    : hasRecordedSchedule
                    ? `Tidspunkt er avtalt: ${displayedSchedule}. Prosjektansvarlig kan forberede oppdraget.`
                    : "Tidspunkt må avtales før oppdraget gjennomføres."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  ["1", "Tilbud", true],
                  [
                    "2",
                    "Kundesvar",
                    ["tilbud_sendt", "tilbud_akseptert"].includes(
                      String(inquiry.status || "").toLowerCase()
                    ),
                  ],
                  [
                    "3",
                    "Planlegging",
                    hasRecordedSchedule,
                  ],
                ].map(([step, label, done]: any) => (
                  <div
                    key={step}
                    className={`rounded-xl border px-3 py-2 ${
                      done
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-800 bg-slate-950/50 text-slate-500"
                    }`}
                  >
                    <span className="text-[9px] font-black">{step}. {label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}





          </>
        )}

        {adminCaseTab === "customer" &&
          (brregOrgNumber || /b2b|bedrift|foretak|borettslag|sameie/i.test(String(inquiry.customer_type || ""))) && (
          <BrregBoardAndSignature orgnr={brregOrgNumber || customerProfileForm.organization_number.replace(/\s/g, "")} />
        )}
        {adminCaseTab === "customer" &&
          ["privatperson", "private"].includes(
            String(inquiry.customer_type || "Privatperson").toLowerCase()
          ) && (
            <section className="rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.05] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-cyan-300" />
                    <h3 className="text-sm font-black text-white">
                      Kundetype: Privatperson
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Hvis oppdraget egentlig gjelder et sameie, borettslag eller
                    foretak, kan admin koble denne saken til riktig juridisk enhet
                    fra BRREG. Personen beholdes som kontaktperson.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowCustomerConversion((current) => !current);
                    setCustomerConversionError("");
                    setCustomerConversionMessage("");
                  }}
                  className="shrink-0 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/15"
                >
                  Endre kundetype
                </button>
              </div>

              {customerConversionMessage && (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                  {customerConversionMessage}
                </div>
              )}

              {showCustomerConversion && (
                <div className="mt-5 space-y-5 border-t border-cyan-500/15 pt-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Ny kundetype
                      </label>
                      <select
                        value={customerConversionType}
                        onChange={(e) =>
                          setCustomerConversionType(
                            e.target.value as "Borettslag/Sameie" | "B2B"
                          )
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      >
                        <option value="Borettslag/Sameie">
                          Borettslag / Sameie
                        </option>
                        <option value="B2B">Bedrift / Foretak</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Kontaktperson beholdes
                      </label>
                      <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-slate-300">
                        <span className="font-black text-white">
                          {inquiry.customer_name || inquiry.customerName}
                        </span>
                        <span className="ml-2 text-slate-500">
                          {inquiry.phone || ""}
                          {inquiry.email ? ` · ${inquiry.email}` : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Søk virksomhet i BRREG
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        value={brregSearchQuery}
                        onChange={(e) => setBrregSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            searchBrregForCustomerConversion();
                          }
                        }}
                        placeholder="F.eks. Mandalls gate 16-18 sameie"
                        className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-cyan-500"
                      />
                      <button
                        type="button"
                        onClick={searchBrregForCustomerConversion}
                        disabled={searchingBrreg}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/15 disabled:opacity-50"
                      >
                        {searchingBrreg ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                        Søk i BRREG
                      </button>
                    </div>
                  </div>

                  {brregSearchResults.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Velg riktig juridisk enhet
                      </p>

                      {brregSearchResults.map((company) => {
                        const selected =
                          selectedBrregCompany?.organization_number ===
                          company.organization_number;

                        return (
                          <button
                            key={company.organization_number}
                            type="button"
                            onClick={() => setSelectedBrregCompany(company)}
                            className={`w-full rounded-xl border p-4 text-left transition ${
                              selected
                                ? "border-cyan-400/60 bg-cyan-500/10"
                                : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-xs font-black text-white">
                                  {company.name}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                  Org.nr. {company.organization_number}
                                  {company.organization_form_description
                                    ? ` · ${company.organization_form_description}`
                                    : ""}
                                </p>
                                {(company.address || company.city) && (
                                  <p className="mt-1 text-[10px] text-slate-500">
                                    {[company.address, company.postal_code, company.city]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </p>
                                )}
                              </div>

                              <span
                                className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border ${
                                  selected
                                    ? "border-cyan-300 bg-cyan-300 shadow-[inset_0_0_0_3px_#07111d]"
                                    : "border-slate-600"
                                }`}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedBrregCompany && (
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                        Klar til konvertering
                      </p>
                      <p className="mt-2 text-xs font-black text-white">
                        {selectedBrregCompany.name}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Org.nr. {selectedBrregCompany.organization_number}
                      </p>
                      <div className="mt-3 space-y-1 text-[11px] leading-5 text-slate-400">
                        <p>• Sak #{inquiry.id} beholdes med all historikk og dokumentasjon.</p>
                        <p>• Bare denne saken flyttes til den juridiske enheten.</p>
                        <p>• {inquiry.customer_name || inquiry.customerName} beholdes som hovedkontakt.</p>
                        <p>• Privatkundeprofilen slettes eller overskrives ikke.</p>
                      </div>
                    </div>
                  )}

                  {customerConversionError && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                      {customerConversionError}
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCustomerConversion(false);
                        setCustomerConversionError("");
                        setSelectedBrregCompany(null);
                        setBrregSearchResults([]);
                      }}
                      disabled={savingCustomerConversion}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-black text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      Avbryt
                    </button>

                    <button
                      type="button"
                      onClick={convertInquiryCustomer}
                      disabled={
                        savingCustomerConversion || !selectedBrregCompany
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                    >
                      {savingCustomerConversion ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Building2 className="h-4 w-4" />
                      )}
                      Konverter til valgt juridisk enhet
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

        
        {adminCaseTab === "customer" &&
          inquiry.stage === "digital_befaring" &&
          !["venter_pa_tilbud", "tilbud_sendt", "tilbud_akseptert"].includes(
            String(inquiry.status || "").toLowerCase()
          ) && (
            <section className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-amber-300" />
                    <h3 className="text-sm font-black text-white">
                      Kunden ønsker en annen bestilling
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Bruk denne funksjonen når kunden tar kontakt og vil avbestille
                    gratis befaring og bestille lekkasjesøk i stedet. Tidligere
                    historikk og dokumentasjon beholdes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowServiceChange((current) => !current);
                    setServiceChangeError("");
                    setServiceChangeMessage("");
                    if (!serviceChangeContactPhone) {
                      setServiceChangeContactPhone(inquiry.phone || "");
                    }
                  }}
                  className="shrink-0 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-black text-amber-200 transition hover:bg-amber-500/15"
                >
                  Avbestill gratis befaring / bestill lekkasjesøk
                </button>
              </div>

              {serviceChangeMessage && (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                  {serviceChangeMessage}
                </div>
              )}

              {showServiceChange && (
                <div className="mt-5 border-t border-amber-500/15 pt-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Hvem tok kontakt?
                      </label>
                      <input
                        value={serviceChangeContactName}
                        onChange={(e) =>
                          setServiceChangeContactName(e.target.value)
                        }
                        placeholder="Navn på kontaktperson"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Telefonnummer kontakten kom fra
                      </label>
                      <input
                        value={serviceChangeContactPhone}
                        onChange={(e) =>
                          setServiceChangeContactPhone(e.target.value)
                        }
                        placeholder="+47 ..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Notat fra telefonsamtalen
                    </label>
                    <textarea
                      rows={4}
                      value={serviceChangeNote}
                      onChange={(e) => setServiceChangeNote(e.target.value)}
                      placeholder="Eksempel: Kunden ønsker ikke gratis befaring. Bestiller lekkasjesøk og ønsker tilbud tilsendt før tidspunkt avtales."
                      className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Dette skjer når du bekrefter
                    </p>
                    <div className="mt-3 space-y-2 text-xs text-slate-300">
                      <p>• Gratis befaring registreres som avbestilt.</p>
                      <p>• Tjenesten endres til lekkasjesøk.</p>
                      <p>• Saken går til «Venter tilbud» hos admin.</p>
                      <p>• Prosjektansvarlig får ikke ny oppgave før tilbudet er akseptert.</p>
                      <p>• Kontaktperson, telefon og notat lagres i sakshistorikken.</p>
                    </div>
                  </div>

                  {serviceChangeError && (
                    <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                      {serviceChangeError}
                    </div>
                  )}

                  <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setShowServiceChange(false)}
                      disabled={savingServiceChange}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-black text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      Avbryt
                    </button>
                    <button
                      type="button"
                      onClick={handleChangeToLeakSearch}
                      disabled={savingServiceChange}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-50"
                    >
                      {savingServiceChange ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Bekreft endring til lekkasjesøk
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

        {String(inquiry.status || "").toLowerCase() ===
          "kundeopplysninger_mottatt" && (
          <section className={`${adminCaseTab === "customer" ? "" : "hidden"} bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-5`}>
            <div className="flex items-start gap-3">
              <UserCheck className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-cyan-200 text-sm">
                  Kundeopplysninger mottatt
                </p>
                <p className="text-xs text-slate-300 mt-1 leading-5">
                  Kunden har sendt inn forhåndskartleggingen. Kontroller opplysningene
                  og dokumentasjonen nedenfor før saken overføres til prosjektansvarlig.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Bestillingsskjemaet finnes også når kunden ikke har levert forhåndskartlegging. */}
        
        {adminCaseTab === "customer" && (
          <section className="rounded-2xl border border-rose-900/45 bg-[#21121a] p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rose-900/40 pb-4">
              <div>
                <h3 className="flex items-center gap-2 text-base font-black text-white">
                  <ClipboardCheck className="h-5 w-5 text-amber-300" />
                  Opprinnelig bestilling · oppdrag #{inquiry.id}
                </h3>
                <p className="mt-1 text-xs text-[#e4c4cd]">
                  Opplysninger registrert ved bestilling, adskilt fra det frivillige tilleggsskjemaet.
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold text-emerald-200">
                Bestilling registrert
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <InfoCard label="Bestilt tjeneste" value={orderedService} />
              <InfoCard label="Kundetype" value={inquiry.customer_type || "Ikke oppgitt"} />
              <InfoCard label="Registrert" value={inquiry.created_at || inquiry.createdAt || "Ikke oppgitt"} />
              <InfoCard label="Kunde / bestiller" value={inquiry.customer_name || inquiry.customerName || "Ikke oppgitt"} />
              <InfoCard label="Telefon" value={inquiry.phone || "Ikke oppgitt"} />
              <InfoCard label="E-post" value={inquiry.email || "Ikke oppgitt"} />
              <InfoCard label="Eiendom / adresse" value={addressLabel || "Ikke oppgitt"} />
              <InfoCard label="Registrert taktype" value={inquiry.roof_type || inquiry.roofType || "Ikke oppgitt"} />
              <InfoCard label="Registrert bygningstype" value={inquiry.building_type || "Ikke oppgitt i eget felt"} />
            </div>
            {(() => {
              // Inquiries.notes inneholder nøkkel/svar fra bestillingsskjemaet.
              // Behold hele råteksten i tillegg, slik at ingen ukjente svar forsvinner.
              const raw = String(inquiry.notes || "").trim();
              const knownLabels: Record<string, string> = {
                "bygning": "Bygning",
                "taktype": "Taktype",
                "skadested": "Skadested",
                "bilder/dokumentasjon": "Bilder / dokumentasjon",
                "beskrivelse": "Kundens beskrivelse",
              };
              const matches = [...raw.matchAll(/(?:^|\n)(Bygning|Taktype|Skadested|Bilder\/Dokumentasjon|Beskrivelse):\s*/gi)];
              const answers = matches.map((match, index) => {
                const start = (match.index ?? 0) + match[0].length;
                const end = index + 1 < matches.length ? matches[index + 1].index ?? raw.length : raw.length;
                return {
                  label: knownLabels[match[1].toLowerCase()] || match[1],
                  value: raw.slice(start, end).trim() || "Ikke oppgitt",
                };
              });
              return (
                <div className="space-y-3">
                  <h4 className="text-sm font-extrabold text-white">Svar fra bestillingsskjemaet</h4>
                  {answers.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {answers.map((answer, index) => (
                        <div key={`${answer.label}-${index}`} className={`rounded-xl border border-rose-900/35 bg-[#150d13] p-4 ${answer.label === "Kundens beskrivelse" ? "md:col-span-2" : ""}`}>
                          <p className="mb-2 text-[10px] font-black uppercase tracking-wide text-[#ceadb7]">{answer.label}</p>
                          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-white">{answer.value}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <details className="rounded-xl border border-rose-900/35 bg-[#150d13] p-4">
                    <summary className="cursor-pointer text-xs font-bold text-amber-200">Vis komplett bestillingstekst / øvrige notater</summary>
                    <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-6 text-[#f1dce3]">
                      {raw || "Ingen ytterligere bestillingstekst er registrert."}
                    </p>
                  </details>
                  <p className="text-[11px] text-[#c8aab4]">
                    Vises fra oppdragets registrerte data. Dette er ikke et separat låst bestillingsarkiv.
                  </p>
                </div>
              );
            })()}
          </section>
        )}

        {(
          <section className={`${adminCaseTab === "customer" ? "" : "hidden"} bg-[#1b0b12] border border-slate-800 rounded-2xl p-5 space-y-5`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-cyan-400" />
                  Kundens forhåndskartlegging
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Kundens innsendte opplysninger og tilhørende dokumentasjon.
                </p>
              </div>

              {preinspection?.submitted_at && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Innsendt
                </span>
              )}
            </div>

            {preinspectionError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                {preinspectionError}
              </div>
            )}

            {loadingPreinspection ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                Henter kundeopplysninger...
              </div>
            ) : !preinspection ? (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-xs text-slate-500">
                Kunden har ikke sendt inn forhåndskartlegging ennå.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                    Hva er problemet?
                  </span>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-5">
                    {preinspection.problem_description || "Ikke oppgitt"}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCard
                    label="Når oppstod problemet?"
                    value={formatDate(preinspection.problem_started_date)}
                  />
                  <InfoCard
                    label="Når ble det oppdaget?"
                    value={formatDate(preinspection.problem_discovered_date)}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <DetailBlock
                    title="Forsikring"
                    icon={<ShieldCheck className="w-4 h-4 text-amber-400" />}
                    yesNo={yesNoLabel(preinspection.insurance_case)}
                    details={preinspection.insurance_details}
                    files={filesForCategory("insurance")}
                  />

                  <DetailBlock
                    title="Andre selskaper / fagpersoner"
                    icon={<Building2 className="w-4 h-4 text-blue-400" />}
                    yesNo={yesNoLabel(preinspection.other_companies_involved)}
                    details={preinspection.other_companies_details}
                    files={filesForCategory("other_company")}
                  />

                  <DetailBlock
                    title="Arbeid siden overtakelse"
                    icon={<Hammer className="w-4 h-4 text-purple-400" />}
                    yesNo={yesNoLabel(preinspection.work_since_takeover)}
                    details={preinspection.work_description}
                    extra={[
                      `Utført av fagfolk: ${yesNoLabel(
                        preinspection.work_performed_by_professionals
                      )}`,
                      `Egenutført fagmessig arbeid: ${yesNoLabel(
                        preinspection.self_performed_work
                      )}`,
                    ]}
                    files={[
                      ...filesForCategory("professional_work"),
                      ...filesForCategory("previous_work"),
                    ]}
                  />

                  <DetailBlock
                    title="Byggesak / søknad"
                    icon={<FileText className="w-4 h-4 text-cyan-400" />}
                    yesNo={yesNoLabel(preinspection.building_application)}
                    details={preinspection.building_application_details}
                    files={filesForCategory("building_case")}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <DetailBlock
                    title="Vedlikehold og kontroll"
                    icon={<Wrench className="w-4 h-4 text-emerald-400" />}
                    details={[
                      `Sist utført: ${formatDate(
                        preinspection.last_maintenance_date
                      )}`,
                      preinspection.last_maintenance_details || "",
                    ]
                      .filter(Boolean)
                      .join("\n")}
                    files={filesForCategory("maintenance")}
                  />

                  <DetailBlock
                    title="Andre opplysninger"
                    icon={<FileText className="w-4 h-4 text-slate-400" />}
                    details={
                      preinspection.additional_information ||
                      "Ingen ekstra opplysninger."
                    }
                    files={filesForCategory("photo")}
                  />
                </div>
              </div>
            )}
          </section>
        )}

        <section
          id="property"
          className={`${adminCaseTab === "property" ? "" : "hidden"} scroll-mt-6`}
        >
          <PropertyAndBuildingCase
            inquiryId={inquiryId}
            customerName={inquiry.customer_name || inquiry.customerName || ""}
            onBack={() => setAdminCaseTab("overview")}
          />
        </section>

        {adminCaseTab === "property" && (
  <HeritageMaterialReview inquiryId={inquiryId} address={inquiry.address || ""} />
)}
        <section id="team" className={`${adminCaseTab === "team" ? "" : "hidden"} scroll-mt-6 bg-[#1b0b12] border border-slate-800 rounded-2xl p-5 space-y-4`}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#F5B800]" />
                {isDigitalBefaring ? "Ansvarlig for digital befaring" : "Oppdragsteam"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {isDigitalBefaring
                  ? "Admin kontrollerer kundegrunnlaget og overfører deretter saken til valgt prosjektansvarlig."
                  : "Tildel én prosjektansvarlig og én tekniker til oppdraget."}
              </p>
            </div>

            {(currentProjectManager || currentTechnician) && (
              <div className="text-right text-[10px] text-slate-500">
                <div>
                  Prosjektansvarlig:{" "}
                  <span className="text-amber-400 font-bold">
                    {currentProjectManager?.name || "Ikke tildelt"}
                  </span>
                </div>
                {!isDigitalBefaring && (
                  <div className="mt-0.5">
                    Tekniker:{" "}
                    <span className="text-blue-400 font-bold">
                      {currentTechnician?.name || "Ikke tildelt"}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {teamError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {teamError}
            </div>
          )}

          {teamMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              {teamMessage}
            </div>
          )}

          {!loadingTeam && currentProjectManager && (isDigitalBefaring || currentTechnician) ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-[10px] font-bold uppercase text-slate-500">Prosjektansvarlig</p>
                <p className="mt-2 text-sm font-bold text-white">{currentProjectManager.name}</p>
              </div>
              {!isDigitalBefaring && <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-[10px] font-bold uppercase text-slate-500">Tekniker</p>
                <p className="mt-2 text-sm font-bold text-white">{currentTechnician?.name}</p>
              </div>}
              <p className="text-xs text-slate-500 sm:col-span-2">Teamet er allerede tildelt og vises derfor som lesbart sammendrag.</p>
            </div>
          ) : loadingTeam ? (
            <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-[#F5B800]" />
              Henter oppdragsteam...
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-3 items-end ${
                isDigitalBefaring
                  ? "lg:grid-cols-[1fr_auto]"
                  : "lg:grid-cols-[1fr_1fr_auto]"
              }`}
            >
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                  Prosjektansvarlig
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={projectManagerId}
                    onChange={(e) => {
                      setProjectManagerId(e.target.value);
                      setTeamMessage("");
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="">Velg prosjektansvarlig</option>
                    {activeProjectManagers.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!isDigitalBefaring && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                    Tekniker
                  </label>
                  <div className="relative">
                    <Wrench className="w-4 h-4 text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={technicianId}
                      onChange={(e) => {
                        setTechnicianId(e.target.value);
                        setTeamMessage("");
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-3 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="">Velg tekniker</option>
                      {activeTechnicians.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} · {employee.role}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveTeam}
                disabled={
                  savingTeam ||
                  !projectManagerId ||
                  (!isDigitalBefaring && !technicianId)
                }
                className="px-5 py-3 bg-[#F5B800] hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {savingTeam ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {isDigitalBefaring
                  ? String(inquiry.status || "").toLowerCase() ===
                    "tildelt_prosjektansvarlig"
                    ? "Oppdater prosjektansvarlig"
                    : "Overfør saken"
                  : "Lagre team"}
              </button>
            </div>
          )}
        </section>

        {adminCaseTab === "offer" && adminSignaturePending && (
          <section aria-label="Signeringsoppfølging" className="rounded-2xl border border-amber-500/30 bg-slate-950/60 p-4">
            <AdminAgreementProgress inquiryId={inquiryId} />
          </section>
        )}
        {adminCaseTab === "offer" && renderOfferHistory()}

        {adminCaseTab === "offer" &&
          !(offer || isOfferAccepted || ["venter_pa_tilbud", "tilbud_sendt", "tilbud_avvist"].includes(inquiryStatus)) && (
            <section className="rounded-2xl border border-slate-800 bg-[#1b0b12] p-6">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 text-slate-500" />
                <div>
                  <p className="text-sm font-black text-slate-300">
                    Ingen aktiv tilbudsbehandling
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Tilbudsfanen blir aktiv når saken går inn i tilbuds- eller avtaleprosessen.
                  </p>
                </div>
              </div>
            </section>
          )}

        {(!(isOfferAccepted && offer && caseOffers.some(item => item.id === offer.id)) && (offer || isOfferAccepted || ["venter_pa_tilbud", "tilbud_sendt", "tilbud_avvist"].includes(inquiryStatus))) && (
            <section className={`${adminCaseTab === "offer" &&
!caseOffers.some(item =>
  (item.offer_context || "initial") === "initial" &&
  item.service === "service" &&
  !item.source_report_id
) ? "" : "hidden"} bg-[#1b0b12] border border-purple-500/30 rounded-2xl p-5 space-y-5`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-400" />
                    Tilbud til kunde
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {report ? "Opprinnelig avtale om lekkasjesøk. Nye utbedringstilbud håndteres separat under tilbudshistorikken." : `Prosjektansvarlig anbefaler ${serviceLabel(inquiry.recommended_service)}. Admin kontrollerer tilbudet før publisering.`}
                  </p>
                </div>

                <span className="px-3 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-extrabold uppercase text-slate-300">
                  {offer?.status === "publisert"
                    ? "Publisert"
                    : offer?.status === "akseptert"
                    ? "Akseptert"
                    : offer?.status === "avvist"
                    ? "Avvist"
                    : offer?.status === "utkast"
                    ? "Utkast"
                    : "Ikke opprettet"}
                </span>
              </div>

              {isOfferAccepted && offer && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" /> Opprinnelig tilbud akseptert av kunde
                      </p>
                      <h4 className="mt-2 text-sm font-extrabold text-white">{offer.title || "Pristilbud – lekkasjesøk"}</h4>
                      <p className="mt-1 text-xs text-slate-400">
                        {offer.offer_number || `Internt tilbud #${offer.id}`}
                        {offer.accepted_at ? ` · Akseptert ${offer.accepted_at.slice(0, 10).split("-").reverse().join(".")}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-300">Låst avtale</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#170b12] p-3">
                      <p className="text-[10px] font-bold uppercase text-rose-200/60">Avtalt tjeneste</p>
                      <p className="mt-1 text-xs font-semibold text-white">{offer.service === "lekkasjesok" ? "Lekkasjesøk" : offer.service === "takkontroll" ? "Takkontroll" : "Service / utbedring"}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#170b12] p-3">
                      <p className="text-[10px] font-bold uppercase text-rose-200/60">Prismodell</p>
                      <p className="mt-1 text-xs font-semibold text-white">{offer.pricing_mode === "fixed" ? "Fastpris" : "Etter medgått tid"}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#170b12] p-3">
                      <p className="text-[10px] font-bold uppercase text-rose-200/60">Avtalt pris eks. mva.</p>
                      <p className="mt-1 text-xs font-semibold text-white">
                        {offer.pricing_mode === "fixed"
                          ? (() => { const amount = Number(offer.fixed_price ?? offer.calculated_ex_vat); return Number.isFinite(amount) && amount > 0 ? `kr ${amount.toLocaleString("nb-NO")}` : "Ikke oppgitt"; })()
                          : offer.team_rate != null && Number(offer.team_rate) > 0
                            ? `kr ${Number(offer.team_rate).toLocaleString("nb-NO")} / time (team)`
                            : offer.hourly_rate != null && Number(offer.hourly_rate) > 0
                              ? `kr ${Number(offer.hourly_rate).toLocaleString("nb-NO")} / time`
                              : "Se avtalte satser"}
                      </p>
                    </div>
                  </div>

                  <details className="group rounded-xl border border-rose-800/40 bg-[#170b12] p-4">
                    <summary className="cursor-pointer text-xs font-extrabold text-rose-100">
                      Vis avtalt arbeidsbeskrivelse, tillegg og betingelser
                    </summary>
                    <div className="mt-4 space-y-4 border-t border-rose-800/30 pt-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-rose-200/60">Arbeidsbeskrivelse</p>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-200">{offer.description?.trim() || "Ingen egen arbeidsbeskrivelse registrert."}</p>
                      </div>
                      {offer.material_note?.trim() && <div>
                        <p className="text-[10px] font-bold uppercase text-rose-200/60">Materialer og tillegg</p>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-200">{offer.material_note}</p>
                      </div>}
                      {offer.terms?.trim() && <div>
                        <p className="text-[10px] font-bold uppercase text-rose-200/60">Betingelser</p>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-200">{offer.terms}</p>
                      </div>}
                      {offer.pricing_mode !== "fixed" && offer.vehicle_rate != null && Number(offer.vehicle_rate) > 0 && (
                        <p className="text-xs text-slate-300">Bil/drift: kr {Number(offer.vehicle_rate).toLocaleString("nb-NO")} / dag eks. mva.</p>
                      )}
                    </div>
                  </details>

                  {offer.pdf_url && (
                    <a href={customerAttachmentUrl(offer.pdf_url)} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-100 hover:bg-rose-500/20">
                      <FileText className="h-4 w-4" /> Åpne opprinnelig tilbud som PDF
                    </a>
                  )}
                  <p className="text-[11px] text-slate-400">Dette er en skrivebeskyttet avtale. Nye utbedringstilbud behandles separat og endrer ikke denne avtalen.</p>
                </div>
              )}

              {offerError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  {offerError}
                </div>
              )}

              {offerMessage && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-xs text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  {offerMessage}
                </div>
              )}

              {isOfferAccepted ? null : loadingOffer ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  Henter tilbud...
                </div>
              ) : offer?.status === "avvist" ? (
                <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                    <div>
                      <p className="text-sm font-black text-white">
                        Tilbud avvist – saken er avsluttet
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-400">
                        Kunden har takket nei til tilbudet. Saken avsluttes automatisk og fjernes fra aktive oppdrag.
                        Kunden takkes via SMS og e-post. Rapport, tilbud og kommunikasjon beholdes i historikken.
                      </p>
                      {offer.rejected_at && (
                        <p className="mt-2 text-[10px] font-bold text-slate-400">
                          Avvist {new Date(offer.rejected_at).toLocaleString("nb-NO")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCommunicationView("messages");
                        setAdminCaseTab("messages");
                      }}
                      className="rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-xs font-black text-slate-200 transition hover:border-slate-600 hover:text-white"
                    >
                      Se kommunikasjon
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRejectedOfferAction("revise_offer")}
                      disabled={handlingRejectedOffer}
                      className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-xs font-black text-purple-200 transition hover:bg-purple-500/15 disabled:opacity-50"
                    >
                      {handlingRejectedOffer ? "Behandler..." : "Gjenåpne med revidert tilbud"}
                    </button>
                  </div>
                </div>
              ) : offer?.status === "publisert" && !showPublishedOfferDetails ? (
                <div className="rounded-2xl border border-purple-500/25 bg-purple-500/[0.06] p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-purple-300" />
                      <div>
                        <p className="text-sm font-black text-white">
                          Tilbud sendt – venter på kundens svar
                        </p>
                        <p className="mt-1 text-[11px] leading-5 text-slate-400">
                          {serviceLabel(inquiry.recommended_service)} · Teampris{" "}
                          {offer?.team_rate ? `${Number(offer.team_rate).toLocaleString("nb-NO")} kr/time` : "se tilbud"}{" "}
                          {offer?.vehicle_rate ? `· Bil/drift ${Number(offer.vehicle_rate).toLocaleString("nb-NO")} kr` : ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPublishedOfferDetails(true)}
                      className="shrink-0 rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2.5 text-[10px] font-black text-slate-300 transition hover:border-slate-600 hover:text-white"
                    >
                      Vis tilbud
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {offer?.status === "publisert" && showPublishedOfferDetails && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setShowPublishedOfferDetails(false)}
                        className="rounded-xl border border-slate-700 bg-slate-950/60 px-3.5 py-2 text-[10px] font-black text-slate-400 transition hover:text-white"
                      >
                        Skjul tilbud
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Tjeneste
                      </label>
                      <div className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs font-bold text-amber-400">
                        {serviceLabel(inquiry.recommended_service)}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Tittel
                      </label>
                      <input
                        value={offerForm.title}
                        onChange={(e) =>
                          setOfferForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500 disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                      Beskrivelse
                    </label>
                    <textarea
                      rows={4}
                      value={offerForm.description}
                      onChange={(e) =>
                        setOfferForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white resize-y focus:outline-none focus:border-purple-500 disabled:opacity-60"
                      placeholder="Beskriv hva tilbudet omfatter..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Timesats
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={offerForm.hourly_rate}
                        onChange={(e) =>
                          setOfferForm((prev) => ({
                            ...prev,
                            hourly_rate: e.target.value,
                          }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500 disabled:opacity-60"
                        placeholder="kr/time"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Teampris
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={offerForm.team_rate}
                        onChange={(e) =>
                          setOfferForm((prev) => ({
                            ...prev,
                            team_rate: e.target.value,
                          }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500 disabled:opacity-60"
                        placeholder="kr/time"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Bil / drift
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={offerForm.vehicle_rate}
                        onChange={(e) =>
                          setOfferForm((prev) => ({
                            ...prev,
                            vehicle_rate: e.target.value,
                          }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500 disabled:opacity-60"
                        placeholder="kr"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Materialer / tillegg
                      </label>
                      <textarea
                        rows={3}
                        value={offerForm.material_note}
                        onChange={(e) =>
                          setOfferForm((prev) => ({
                            ...prev,
                            material_note: e.target.value,
                          }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white resize-y focus:outline-none focus:border-purple-500 disabled:opacity-60"
                        placeholder="Materialer, kjøring eller andre tillegg..."
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                        Betingelser
                      </label>
                      <textarea
                        rows={3}
                        value={offerForm.terms}
                        onChange={(e) =>
                          setOfferForm((prev) => ({ ...prev, terms: e.target.value }))
                        }
                        disabled={["publisert", "akseptert", "avvist"].includes(String(offer?.status || ""))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white resize-y focus:outline-none focus:border-purple-500 disabled:opacity-60"
                        placeholder="Betingelser for oppdraget..."
                      />
                    </div>
                  </div>

                  {offer?.status === "akseptert" ? (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-emerald-300">
                          Kunden har akseptert tilbudet
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Prosjektansvarlig overtar saken. Avtalt tidspunkt vises i saksoversikten.
                        </p>
                      </div>
                    </div>
                  ) : offer?.status === "publisert" ? (
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 flex items-start gap-3">
                      <Clock3 className="w-5 h-5 text-purple-300 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-purple-200">
                          Tilbud sendt – venter på kundens svar
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 leading-5">
                          Tilbudet er låst mens kunden vurderer det. Prosjektansvarlig kan følge saken,
                          men planlegging starter først når kunden har akseptert tilbudet.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={saveOfferDraft}
                        disabled={savingOffer}
                        className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {savingOffer ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4" />
                        )}
                        Lagre utkast
                      </button>

                      <button
                        type="button"
                        onClick={publishOffer}
                        disabled={savingOffer || !offerForm.title.trim()}
                        className="px-5 py-3 bg-purple-500 hover:bg-purple-400 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {savingOffer ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Publiser til kunde
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

        <section id="documents" className={`${adminCaseTab === "documents" ? "" : "hidden"} scroll-mt-6 rounded-2xl border border-slate-800 bg-[#1b0b12] p-5`}>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-white">Kundens informasjon og vedlegg</h3>
              <p className="mt-1 text-sm text-slate-400">Beskrivelse til venstre, bilder og dokumenter til høyre.</p>
            </div>
            <button type="button" onClick={() => setAdminCaseTab("customer")}
              className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/15">
              Vis hele kundeskjemaet
            </button>
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <h4 className="text-sm font-black text-white">Beskrivelse fra kunden</h4>
              <p className="mt-1 text-xs text-slate-500">Opplysninger mottatt i skjemaet</p>
              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-200">
                {preinspection?.problem_description || "Ingen problembeskrivelse er registrert i kundeskjemaet."}
              </p>
              <div className="mt-6 border-t border-slate-800 pt-5">
                <h4 className="text-sm font-black text-white">Saksnotater</h4>
                <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-6 text-slate-400">
                  {inquiry.notes || "Ingen saksnotater."}
                </p>
              </div>
            </div>
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/40">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 p-3">
                <div className="flex gap-2" role="tablist" aria-label="Kundevedlegg">
                  {(["images", "documents"] as const).map((tab) => {
                    const count = preinspectionFiles.filter((file) =>
                      tab === "images" ? isCustomerImage(file) : !isCustomerImage(file)
                    ).length;
                    return (
                      <button key={tab} type="button" role="tab"
                        aria-selected={customerAttachmentTab === tab}
                        onClick={() => setCustomerAttachmentTab(tab)}
                        className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${customerAttachmentTab === tab
                          ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
                        {tab === "images" ? "Bilder" : "Dokumenter"} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="min-h-[230px] p-4" role="tabpanel">
                {loadingPreinspection ? (
                  <p className="text-sm text-slate-400">Henter vedlegg fra kunden...</p>
                ) : preinspectionError ? (
                  <p className="text-sm text-red-300">{preinspectionError}</p>
                ) : (
                  (() => {
                    const visibleFiles = preinspectionFiles.filter((file) =>
                      customerAttachmentTab === "images" ? isCustomerImage(file) : !isCustomerImage(file)
                    );
                    return visibleFiles.length ? (
                      <div className={`grid gap-3 ${customerAttachmentTab === "images" ? "sm:grid-cols-2" : "grid-cols-1"}`}>
                        {visibleFiles.map((file) => <CustomerAttachment key={file.id} file={file} />)}
                      </div>
                    ) : (
                      <div className="flex min-h-[190px] items-center justify-center rounded-xl border border-dashed border-slate-800 p-5 text-center text-sm text-slate-500">
                        {customerAttachmentTab === "images" ? "Ingen bilder registrert i kundeskjemaet." : "Ingen dokumenter registrert i kundeskjemaet."}
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          </div>
        </section>

        {adminCaseTab === "messages" && renderCaseMessages()}

        {!isDigitalBefaring && (
          <>
        <section id="checklist-administration"
          className={`${adminCaseTab === "checklists" ? "" : "hidden"} scroll-mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#0c1019] text-white`}>
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111927] p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">Oppdrag #{inquiryId} · {inquiry.roof_type || inquiry.roofType || "Ukjent taktype"}</p>
              <h3 className="mt-1 text-2xl font-black">Sjekkliste</h3>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-300">
                {actualLeakDate && <span className="text-emerald-300">✓ Lekkasjesøk utført {formatDate(actualLeakDate)}</span>}
                {currentProjectManager?.name && <span>Prosjektansvarlig · {currentProjectManager.name}</span>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {hasLeakFlow && <button type="button" className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                onClick={()=>setListView("team")}>{actualLeakDate?"Følg opp i Employee":"Registrer utførelse"}</button>}
          {!isDigitalBefaring && report?.status!=="godkjent" && report?.status!=="publisert" &&
            <PdfChecklistImport key={inquiryId} inquiry={inquiryId} roof={inquiry.roof_type||inquiry.roofType||""}
              disabled={loadingFieldStatus||!!fieldError} refresh={async()=>{
                setListView("points");setPointQuery("");setSelectedChecklistTemplate("");bumpImport(v=>v+1);await fetchFieldStatus();
              }}/> }
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 border-b border-slate-700 px-5">
            {[
              {key:"points",label:"Kontrollpunkter",count:checklists.length},
              ...(hasLeakFlow?[{key:"team",label:"Utførelse og Employee"}]:[]),
              {key:"core",label:"Core-bilder",count:coreCasePhotos.length},
              {key:"other",label:"Andre vedlegg",count:otherDocs.length}
            ].map(tab=><button type="button" key={tab.key} aria-pressed={listView===tab.key} onClick={()=>setListView(tab.key)}
              className={"flex items-center gap-2 border-b-2 py-3 text-sm font-semibold "+(listView===tab.key?"border-cyan-300 text-cyan-200":"border-transparent text-slate-400 hover:text-white")}>
              {tab.label}{tab.count!==undefined && <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs">{tab.count}</span>}
            </button>)}
          </div>
          {hasLeakFlow && <div hidden={listView!=="team"} className="p-4">
            <AdminLeakSearchCompletion inquiryId={inquiryId} onCompletion={setActualLeakDate}/>
          </div>}
          {adminCaseTab==="checklists" && listView==="core" && <div className="p-4">
            {coreCasePhotosError ? <p role="alert" className="text-amber-300">{coreCasePhotosError}</p> :
              coreCasePhotos.length ? <CoreGallery key={inquiryId} photos={coreCasePhotos} url={corePhotoUrl}/> :
              <p className="text-sm text-slate-300">{coreLoading?"Henter bilder …":"Ingen bilder fra Perun Core."}</p>}
          </div>}
          {adminCaseTab==="checklists" && (listView==="points"||listView==="other") && <div className="space-y-4 p-4 md:p-5">
            {loadingFieldStatus ? (
              <p className="text-sm text-slate-400">
                Henter registreringer...
              </p>
            ) : fieldError ? (
              <p className="text-sm text-red-300">
                Kunne ikke hente dokumentasjonen: {fieldError}
              </p>
            ) : (
              <>
              {listView==="points" ? <>
                {!!checklists.length && <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[{key:"",label:"Alle",details:"Alle kontrollpunkter"},...checklistTemplateOptions].map(item=>
                      <button key={item.key} type="button" title={item.details} aria-pressed={selectedChecklistTemplate===item.key}
                        className={"rounded-lg border px-3 py-2 text-xs font-semibold "+(selectedChecklistTemplate===item.key?"border-cyan-500/60 bg-cyan-500/10 text-cyan-200":"border-slate-700 text-slate-300")}
                        onClick={()=>setSelectedChecklistTemplate(item.key)}>{item.label}</button>)}
                  </div>
                  <input aria-label="Søk i kontrollpunkter" value={pointQuery} onChange={e=>setPointQuery(e.target.value)}
                    placeholder="Søk i punkter og notater" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm sm:w-60"/>
                </div>}
                {checklists.length>0 && <p className="text-xs text-slate-400">{shownPoints.length} av {checklists.length} kontrollpunkter · Registrerte punkter betyr ikke at sjekklisten er ferdigstilt.</p>}
                <div className="space-y-3">
                  {shownPoints
                    .map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-700 bg-slate-900/60 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-white">
                              {item.item_title}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              Kontrollpunkt: {item.item_id}
                            </p>
                          </div>

                          <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase text-amber-200">
                            {item.status === "ikke_aktuell"
                              ? "Ikke aktuell"
                              : item.status || "Ikke vurdert"}
                          </span>
                        </div>

                        <div className="mt-3 rounded-lg bg-slate-950 p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                            Notat
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">
                            {item.comment?.trim() || "Ingen notat registrert"}
                          </p>
                        </div>

                        {photos
                          .filter((photo) => photo.checklist_item_id === item.item_id)
                          .map((photo) => (
                            <div
                              key={photo.id}
                              className="mt-3 rounded-xl border border-slate-700 bg-slate-950 p-3 space-y-2"
                            >
                              {photo.photo_url && (
                                <a
                                  href={new URL(photo.photo_url, apiUrl("/")).href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <img
                                    src={new URL(photo.photo_url, apiUrl("/")).href}
                                    alt={photo.caption_text || "Dokumentasjon"}
                                    loading="lazy"
                                    className="max-h-64 w-full rounded-lg object-contain"
                                  />
                                </a>
                              )}

                              {photo.caption_text && (
                                <p className="whitespace-pre-wrap text-xs text-slate-300">
                                  {photo.caption_text}
                                </p>
                              )}

                              {photo.audio_url && (
                                <audio
                                  controls
                                  preload="none"
                                  className="w-full"
                                  src={new URL(photo.audio_url, apiUrl("/")).href}
                                />
                              )}
                            </div>
                          ))}

                        {item.photo_url && (
                          <a
                            href={new URL(item.photo_url, apiUrl("/")).href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-xs text-amber-300 underline"
                          >
                            Åpne tilknyttet bilde
                          </a>
                        )}

                        {item.audio_url && (
                          <audio
                            controls
                            preload="none"
                            className="mt-3 w-full"
                            src={new URL(item.audio_url, apiUrl("/")).href}
                          />
                        )}
                      </div>
                    ))}
                  {!checklists.length ? <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-10 text-center">
                    <ClipboardCheck className="mx-auto mb-3 h-7 w-7 text-cyan-300"/>
                    <h4 className="font-bold">Ingen registrerte kontrollpunkter ennå</h4>
                    <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
                      {report?.status==="godkjent"||report?.status==="publisert"?"Rapporten er låst for PDF-import.":hasLeakFlow?"Importer en PDF eller følg opp sjekklisten i Employee.":"Importer en PDF for å fordele bilder og kommentarer på kontrollpunkter."}
                    </p>
                    {!!coreCasePhotos.length && <button type="button" className="mt-4 text-sm font-semibold text-cyan-300" onClick={()=>setListView("core")}>Se {coreCasePhotos.length} bilder fra Perun Core →</button>}
                  </div> : !shownPoints.length && <p className="text-sm text-slate-300">Ingen punkter passer til søket og filteret.</p>}
                </div>
              </> : <>
                {!otherDocs.length && <p className="text-sm text-slate-300">Ingen vedlegg uten kontrollpunkt.</p>}
                {otherDocs.length > 0 && (
                  <div className="space-y-3 border-t border-slate-800 pt-4">
                    <h4 className="text-sm font-bold text-white">
                      Prosjektdokumentasjon ({otherDocs.length})
                    </h4>
                    <p className="text-xs text-slate-400">
                      Dokumentasjon som ikke er knyttet til et registrert kontrollpunkt.
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {otherDocs.map((photo) => (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900"
                        >
                          {photo.photo_url && (
                            <a
                              href={new URL(photo.photo_url, apiUrl("/")).href}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img
                                src={new URL(photo.photo_url, apiUrl("/")).href}
                                alt={photo.caption_text || "Prosjektbilde"}
                                loading="lazy"
                                className="h-44 w-full object-cover"
                              />
                            </a>
                          )}

                          <div className="space-y-2 p-3">
                            <p className="whitespace-pre-wrap text-xs text-slate-200">
                              {photo.caption_text || "Ingen bildetekst"}
                            </p>

                            {photo.audio_url && (
                              <audio
                                controls
                                preload="none"
                                className="w-full"
                                src={new URL(photo.audio_url, apiUrl("/")).href}
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>}
              </>
            )}
          </div>}
        </section>

        <section id="field-status" className={`${adminCaseTab === "field" ? "" : "hidden"} scroll-mt-6 bg-[#1b0b12] border border-slate-800 rounded-2xl p-6 space-y-5`}>
          {adminCaseTab === "field" && <EmployeeFieldNotes key={inquiry.id} id={Number(inquiry.id)}/>}

          <div className="border-b border-slate-800/80 pb-4">
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#F5B800]" />
              Feltstatus
            </h3>
          </div>

          {fieldError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {fieldError}
            </div>
          )}

          {loadingFieldStatus ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-[#F5B800]" />
              Henter feltstatus...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    Kontrollpunkter
                  </span>
                  <strong className="text-xl font-black text-white block mt-1">
                    {activeChecklistItems.length}
                  </strong>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    Avvik TG1–TG3
                  </span>
                  <strong className="text-xl font-black text-amber-400 block mt-1">
                    {deviations.length}
                  </strong>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    TG2 / TG3
                  </span>
                  <strong className="text-xl font-black text-red-400 block mt-1">
                    {highDeviations}
                  </strong>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    Bilder
                  </span>
                  <strong className="text-xl font-black text-white block mt-1">
                    {photos.length}
                  </strong>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    Lydnotater
                  </span>
                  <strong className="text-xl font-black text-white block mt-1">
                    {audioCount}
                  </strong>
                </div>
              </div>

              {deviations.length > 0 && (
                <div>
                  <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-3">
                    Registrerte avvik
                  </h4>

                  <div className="space-y-2">
                    {deviations.slice(0, 8).map((item) => (
                      <div
                        key={item.id}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-200">
                            {item.item_title}
                          </p>
                          {item.comment && (
                            <p className="text-[11px] text-slate-500 mt-1">
                              {item.comment}
                            </p>
                          )}
                        </div>

                        <span className="shrink-0 uppercase text-[10px] font-black px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <Camera className="w-5 h-5 text-blue-400" />
                  <div>
                    <span className="block text-[9px] uppercase text-slate-500 font-extrabold">
                      Dokumentasjon
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {photos.length} feltbilder
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <FileText className="w-5 h-5 text-amber-400" />
                  <div>
                    <span className="block text-[9px] uppercase text-slate-500 font-extrabold">
                      Rapportstatus
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {reportStatusLabel(report?.status)}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <Wrench className="w-5 h-5 text-emerald-400" />
                  <div>
                    <span className="block text-[9px] uppercase text-slate-500 font-extrabold">
                      Feltansvar
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {isDigitalBefaring
                        ? "Kun prosjektansvarlig"
                        : "Prosjektansvarlig + tekniker"}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

          </>
        )}

        

        <OfferGenerator
          open={showDirectOfferGenerator}
          inquiry={inquiry}
          initialService="service"
          mode="initial"
          publicationFlow="direct"
          sourceReportId={null}
          initialOffer={directDraftOffer ? {
            id: directDraftOffer.id,
            offer_number: directDraftOffer.offer_number,
            status: directDraftOffer.status,
            service: "service",
            title: directDraftOffer.title,
            description: directDraftOffer.description ?? "",
            team_rate: Number(directDraftOffer.team_rate ?? directDraftOffer.hourly_rate ?? 1960),
            vehicle_rate: Number(directDraftOffer.vehicle_rate ?? 340),
            material_note: directDraftOffer.material_note ?? "",
            terms: directDraftOffer.terms ?? "",
            pricing_mode: directDraftOffer.pricing_mode ?? undefined,
            calculation_json: directDraftOffer.calculation_json ?? undefined,
            pdf_url: directDraftOffer.pdf_url ?? null,
            fixed_price: directDraftOffer.fixed_price == null
              ? undefined
              : Number(directDraftOffer.fixed_price),
          } : null}
          allowPublish={true}
          onDraftSaved={async () => {
            await fetchOffer();
            setAdminCaseTab("offer");
          }}
          onPublished={async () => { await fetchOffer(); }}
          onClose={() => {
            setShowDirectOfferGenerator(false);
            void fetchOffer();
          }}
        />
        <OfferGenerator
          open={showFollowupOfferGenerator}
          inquiry={inquiry}
          initialService="service"
          mode="followup"
          followUpType="varig_utbedring"
          followUpReason={followupNote}
          sourceReportId={report?.id ?? null}
          initialOffer={followupOfferForGenerator ? {
            ...followupOfferForGenerator,
            service: "service",
            team_rate: Number(followupOfferForGenerator.team_rate ?? 1960),
            vehicle_rate: Number(followupOfferForGenerator.vehicle_rate ?? 340),
            material_note: followupOfferForGenerator.material_note ?? "",
            terms: followupOfferForGenerator.terms ?? "",
            description: followupOfferForGenerator.description ?? "",
            calculation_json: followupOfferForGenerator.calculation_json ?? undefined,
            pricing_mode: followupOfferForGenerator.pricing_mode ?? undefined,
            fixed_price: followupOfferForGenerator.fixed_price == null ? undefined : Number(followupOfferForGenerator.fixed_price),
          } : null}
          allowPublish={report?.status === "publisert"}
          onDraftSaved={async () => {
            await fetchOffer();
          }}
          onPublished={async () => {
            await fetchOffer();
            await loadReportFollowup();
          }}
          onClose={() => {
            setShowFollowupOfferGenerator(false);
            setFollowupOfferForGenerator(null);
            void fetchOffer();
          }}
        />

        <div id="history" className="hidden" />

        {!isDigitalBefaring && (
          <div id="reports" className={`${adminCaseTab === "reports" ? "" : "hidden"} scroll-mt-6`}>
            <AdminReportReview importRevision={importRevision} inquiryId={inquiryId} requestedReport={requestedReport} onBack={requestedReport ? () => setAdminCaseTab("overview") : undefined} onChanged={() => {
              setReportStatusBeforeRefresh(requestedReport === "rapport2" || report?.status === "publisert" ? null : report?.status || null);
              void fetchFieldStatus();
            }} />
          </div>
        )}
      </div>
    </div>
  );
}
