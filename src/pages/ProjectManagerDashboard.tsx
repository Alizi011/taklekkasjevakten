import SharedProjectStatus from "../components/SharedProjectStatus";
import { messageFetch } from "../lib/messageApi";
import AgreementPlanning from "@/components/project-manager/AgreementPlanning";
import CustomerCancellation from "@/components/project-manager/CustomerCancellation";
import QuickAgreementPlanning from "@/components/project-manager/QuickAgreementPlanning";
import AgreementScheduleStatus from "@/components/project-manager/AgreementScheduleStatus";
import ProjectManagerHeritage from "../components/project-manager/ProjectManagerHeritage";
import InquiryWorkflowOverview from "../components/project-manager/InquiryWorkflowOverview";
import ProjectManagerReportApproval from "../components/ProjectManagerReportApproval";
import NewManualInquiryModal from "../components/NewManualInquiryModal";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Download,
  FileText,
  Funnel,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
  Upload,
  CalendarDays,
  Paperclip,
  Plus,
  Building2,
  Hammer,
  ShieldCheck,
  FileAudio,
  Image,
  Eye,
  Save,
  Home,
} from "lucide-react";
import ChecklistManager from "../components/checklist/ChecklistManager";
import ProjectManagerRetrospectivePhotos from "../components/ProjectManagerRetrospectivePhotos";
import ProjectManagerLeakSearchCompletion from "../components/ProjectManagerLeakSearchCompletion";
import { isActiveCustomerMessageNotification } from "../lib/customerMessageAlerts";
import PhotoWithAudioNote from "../components/PhotoWithAudioNote";
import LiveInspectionRoom from "../components/LiveInspectionRoom";
import OfferGenerator, { type FollowUpType, type OfferService } from "../components/project-manager/OfferGenerator";
import ProjectManagerCommunication from "../components/project-manager/ProjectManagerCommunication";
import ProjectManagerCustomers from "../components/project-manager/ProjectManagerCustomers";
import ServiceCompletionWorkspace from "../components/project-manager/ServiceCompletionWorkspace";
import HistoricalReport2Checklist from "../components/project-manager/HistoricalReport2Checklist";
import PropertyAndBuildingCase from "./PropertyAndBuildingCase";
import { API_BASE, apiAssetUrl, apiUrl } from "../lib/api";
import {
  buildStandardOfferPayload,
  getStandardServiceOfferTemplate,
  type StandardService,
} from "../config/serviceOfferTemplates";
type View = "oversikt" | "felt" | "eiendom" | "meldinger" | "kunder" | "rapporter" | "sjekklister" | "dokumenter" | "team";


interface PreviewEmployee {
  id?: number;
  name: string;
  role: "Prosjektleder" | "Tekniker" | "Blikkenslager" | "Lærling" | "Daglig leder";
  email: string;
  phone: string;
  status: "Aktiv" | "Inaktiv";
}

interface StaffEmployee {
  id?: number;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  status?: string;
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

interface InquiryTeam {
  project_manager: TeamMember | null;
  technician: TeamMember | null;
}

interface ProjectManagerDashboardProps {
  previewEmployee?: PreviewEmployee | null;
  onBackToAdmin?: () => void;
}

type ReportStatus =
  | "utkast"
  | "sendt_til_admin"
  | "under_gjennomgang"
  | "returnert_til_prosjektansvarlig"
  | "godkjent"
  | "publisert";

interface Inquiry {
  id: number | string;
  customer_id?: number | string | null;
  customer_name?: string;
  customerName?: string;
  customer_type?: string;
  phone?: string;
  email?: string;
  address?: string;
  postal_code?: string;
  city?: string;
  roof_type?: string;
  roofType?: string;
  building_type?: string;
  roof_area_sqm?: number | string | null;
  leak_severity?: string | null;
  estimated_price?: string | number | null;
  inquiry_type?: string;
  type?: string;
  status?: string;
  stage?: string;
  recommended_service?: string | null;
  assigned_to?: string | null;
  assigned_project_manager_id?: number | string | null;
  assigned_at?: string | null;
  booking_date?: string | null;
  booking_time?: string | null;
  notes?: string;
  created_at?: string;
  createdAt?: string;
  is_new?: boolean | number;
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
  created_at?: string | null;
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

interface PhotoData {
  id: number;
  inquiry_id: number;
  checklist_item_id?: string | null;
  documentation_phase?: number | null;
  work_completion_item_id?: number | null;
  custom_point_title?: string | null;
  photo_url: string;
  audio_url: string | null;
  audio_transcript?: string | null;
  caption_text?: string | null;
  include_in_report?: number | boolean;
  report_sort_order?: number | null;
  created_at?: string | null;
}

interface FieldSchedule {
  id: number;
  inquiry_id: number;
  service: string;
  schedule_date: string | null;
  start_time: string | null;
  end_time?: string | null;
  comment?: string | null;
  proposed_by_employee_id?: number | null;
  proposed_by_name?: string | null;
  status: string;
  confirmation_note?: string | null;
  locked?: boolean | number;
  locked_at?: string | null;
  locked_by_employee_id?: number | null;
  customer_proposed_date?: string | null;
  customer_proposed_time?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface BookingSlot {
  id: number;
  service: string;
  slot_date: string;
  start_time: string;
  end_time?: string | null;
  capacity?: number;
  booked_count?: number;
  available_count?: number;
  available?: boolean;
  note?: string | null;
}

interface DigitalInspectionSlot {
  id?: number;
  inquiry_id?: number;
  slot_date: string;
  start_time: string;
  end_time?: string | null;
  note?: string | null;
  status?: string;
  selected_at?: string | null;
}

interface DigitalSlotDraft {
  date: string;
  start_time: string;
  end_time: string;
  note: string;
}


interface ReportData {
  id: number;
  inquiry_id: number;
  ai_draft: string | null;
  admin_final: string | null;
  admin_notes?: string | null;
  pdf_url?: string | null;
  status: ReportStatus;
  created_at?: string | null;
  submitted_at?: string | null;
  returned_at?: string | null;
  approved_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
}

interface FollowUpOffer {
  id: number;
  offer_number?: string | null;
  inquiry_id?: number;
  service?: string | null;
  title?: string | null;
  description?: string | null;
  pricing_mode?: string | null;
  offer_context?: string | null;
  follow_up_reason?: string | null;
  source_report_id?: number | null;
  status?: string | null;
  published_at?: string | null;
  accepted_at?: string | null;
  rejected_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface CaseCardScheduleProposal {
  id: number;
  offer_number?: string | null;
  proposed_start_date?: string | null;
  estimated_duration?: string | null;
  status: string;
}

interface CaseCardWorkflow {
  offer: FollowUpOffer | null;
  proposal: CaseCardScheduleProposal | null;
  scheduleChecked: boolean;
}

interface WorkCompletionSnapshot {
  id: number;
  inquiry_id?: number;
  status?: string | null;
  completed_at?: string | null;
  completed_by_name?: string | null;
  warranty_years?: number | null;
  warranty_start_date?: string | null;
}

interface CompletionReportData {
  id: number;
  inquiry_id: number;
  source_report_id: number;
  work_completion_id: number;
  revision_no?: number | null;
  supersedes_completion_report_id?: number | null;
  ai_draft?: string | null;
  admin_final?: string | null;
  admin_notes?: string | null;
  pdf_url?: string | null;
  status: ReportStatus;
  submitted_at?: string | null;
  returned_at?: string | null;
  approved_at?: string | null;
  published_at?: string | null;
}

// API-konfigurasjonen er sentralisert i src/lib/api.ts.
// API_BASE brukes for eksisterende absolutte API-kall.
//
// apiUrl(...) brukes for alle tidligere relative /api-kall.
// apiAssetUrl(...) brukes for filer/PDF/bilder fra API-serveren.
// Dette holder hele prosjektansvarlig-modulen på samme VPS-backend.
// Ingen lokal API-konfigurasjon skal ligge i denne filen.
//

const FIELD_STAGES = new Set([
  "utfonring_felt",
  "rapport_funn",
  "varige_tiltak",
  "garanti_5ar",
]);

type CalendarView = "maaned" | "uke" | "dag";
type FieldWorkspaceTab = "oversikt" | "kontroll" | "oppsummering" | "dokumentasjon" | "rapport";
type CasePanelTab = "oversikt" | "sjekklister" | "bilder" | "rapporter" | "dokumenter" | "meldinger" | "team";

type PostReportAction =
  | "service"
  | "varig_utbedring"
  | "vedlikeholdskontroll";

type MaintenanceInterval = 3 | 6 | 9 | 12;

function postReportActionLabel(
  action: PostReportAction,
  interval: MaintenanceInterval
): string {
  if (action === "service") return "Service på timesats";
  if (action === "varig_utbedring") return "Varig utbedring – nytt pristilbud";
  return `Vedlikeholdskontroll om ${interval === 12 ? "1 år" : `${interval} måneder`}`;
}

function upsertReportRecommendation(
  source: string,
  action: PostReportAction,
  interval: MaintenanceInterval,
  reason: string,
  deviationCount: number
): string {
  const cleaned = String(source || "")
    .replace(
      /\n{2,}VIDERE ANBEFALING TIL KUNDE\n[\s\S]*?\nSLUTT VIDERE ANBEFALING\s*$/i,
      ""
    )
    .trim();

  const recommendation = [
    "VIDERE ANBEFALING TIL KUNDE",
    `Tekniske mangler registrert: ${deviationCount}`,
    `Anbefalt tiltak: ${postReportActionLabel(action, interval)}`,
    "",
    "Faglig begrunnelse:",
    reason.trim(),
    "SLUTT VIDERE ANBEFALING",
  ].join("\n");

  return `${cleaned}\n\n${recommendation}`.trim();
}

const NORWEGIAN_MONTHS: Record<string, number> = {
  januar: 0,
  februar: 1,
  mars: 2,
  april: 3,
  mai: 4,
  juni: 5,
  juli: 6,
  august: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
};

function parseInquiryBooking(inquiry: Inquiry): Date | null {
  if (inquiry.booking_date) {
    const time = String(inquiry.booking_time || "00:00").substring(0, 5);
    const [year, month, day] = inquiry.booking_date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);

    if (year && month && day) {
      return new Date(year, month - 1, day, hour || 0, minute || 0);
    }
  }

  const notes = inquiry.notes || "";

  // 1) DD.MM.YYYY (HH:MM), evt. med norsk ukedag foran.
  const dotted = notes.match(
    /Valgt dato\/tid:\s*(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)?\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*\((\d{1,2}):(\d{2})\)/i
  );

  if (dotted) {
    return new Date(
      Number(dotted[3]),
      Number(dotted[2]) - 1,
      Number(dotted[1]),
      Number(dotted[4]),
      Number(dotted[5])
    );
  }

  // 2) YYYY-MM-DD (HH:MM), brukt ved booking fra kundeportalen.
  const iso = notes.match(
    /Valgt dato\/tid:\s*(\d{4})-(\d{2})-(\d{2})\s*\((\d{1,2}):(\d{2})\)/i
  );

  if (iso) {
    return new Date(
      Number(iso[1]),
      Number(iso[2]) - 1,
      Number(iso[3]),
      Number(iso[4]),
      Number(iso[5])
    );
  }

  // 3) Eksempel: "15. august 2026 (11:00)"
  const written = notes.match(
    /Valgt dato\/tid:\s*(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)?\s*(\d{1,2})\.?\s+([a-zæøå]+)\s+(\d{4})\s*\((\d{1,2}):(\d{2})\)/i
  );

  if (written) {
    const month = NORWEGIAN_MONTHS[written[2].toLowerCase()];
    if (month !== undefined) {
      return new Date(
        Number(written[3]),
        month,
        Number(written[1]),
        Number(written[4]),
        Number(written[5])
      );
    }
  }

  return null;
}

function formatBooking(date: Date | null): string {
  if (!date) return "Ikke satt";

  return new Intl.DateTimeFormat("nb-NO", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function normalizeInquiryId(value: number | string | undefined): number {
  const id = Number(value);
  return Number.isFinite(id) ? id : 0;
}

function customerName(inquiry: Inquiry): string {
  return inquiry.customer_name || inquiry.customerName || "Ukjent kunde";
}

function fullAddress(inquiry: Inquiry): string {
  const address = String(inquiry.address || "").trim();
  const formattedAddress = address
    ? address.charAt(0).toUpperCase() + address.slice(1)
    : "";

  return [formattedAddress, inquiry.postal_code, inquiry.city]
    .filter(Boolean)
    .join(", ");
}

function streetAddress(inquiry: Inquiry): string {
  const address = String(inquiry.address || "").trim();
  return address
    ? address.charAt(0).toUpperCase() + address.slice(1)
    : "";
}

function postalPlace(inquiry: Inquiry): string {
  return [inquiry.postal_code, inquiry.city].filter(Boolean).join(" ");
}

function serviceLabel(value?: string | null): string {
  switch ((value || "").toLowerCase()) {
    case "lekkasjesok":
      return "Lekkasjesøk";
    case "service":
      return "Service";
    case "takkontroll":
      return "Takkontroll";
    case "akutt":
      return "Akutt utbedring";
    case "digital":
      return "Digital konsultasjon";
    case "digital_befaring":
      return "Digital befaring";
    default:
      return "Feltkontroll";
  }
}

function fieldServiceForInquiry(
  inquiry?: Inquiry | null
): OfferService | null {
  if (!inquiry) return null;

  const value = String(
    inquiry.recommended_service ||
    inquiry.inquiry_type ||
    ""
  ).toLowerCase();

  if (
    value === "lekkasjesok" ||
    value === "takkontroll" ||
    value === "service"
  ) {
    return value as OfferService;
  }

  return null;
}


function standardServiceForInquiry(
  inquiry?: Inquiry | null
): StandardService | null {
  if (!inquiry) return null;

  const value = String(
    inquiry.recommended_service ||
      inquiry.inquiry_type ||
      ""
  )
    .trim()
    .toLowerCase();

  if (
    value === "lekkasjesok" ||
    value === "takkontroll" ||
    value === "service" ||
    value === "akutt" ||
    value === "digital"
  ) {
    return value as StandardService;
  }

  return null;
}

function formatKr(value?: number | null): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }

  return new Intl.NumberFormat("nb-NO", {
    maximumFractionDigits: 0,
  }).format(Number(value));
}


function reportStatusLabel(status?: ReportStatus): string {
  switch (status) {
    case "utkast":
      return "Rapportutkast";
    case "sendt_til_admin":
      return "Sendt til admin";
    case "under_gjennomgang":
      return "Under admin-gjennomgang";
    case "returnert_til_prosjektansvarlig":
      return "Returnert fra admin";
    case "godkjent":
      return "Godkjent";
    case "publisert":
      return "Publisert til kunde";
    default:
      return "Ikke startet";
  }
}


function extractFollowUpReasonFromReport(report?: ReportData | null): string {
  if (!report) return "";

  const source = String(report.admin_final || report.ai_draft || "").trim();
  if (!source) return "";

  const normalized = source.replace(/\r\n/g, "\n");

  const extractSection = (headings: string[]): string => {
    for (const heading of headings) {
      const pattern = new RegExp(
        String.raw`(?:^|\n)\s*(?:#+\s*)?(?:\d+[\.\)]?\s*)?${heading}\s*:?\s*\n([\s\S]*?)(?=\n\s*(?:#+\s*)?(?:\d+[\.\)]?\s*)?[A-ZÆØÅ][A-ZÆØÅ0-9 /&().,\-]{3,}\s*:?\s*\n|$)`,
        "i"
      );

      const match = normalized.match(pattern);
      if (match?.[1]?.trim()) {
        return match[1]
          .trim()
          .replace(/\n{3,}/g, "\n\n");
      }
    }

    return "";
  };

  const deviations = extractSection([
    "AVVIK OG FAGLIG VURDERING",
    "AVVIK",
    "FAGLIG VURDERING",
    "REGISTRERTE AVVIK",
  ]);

  const recommendations = extractSection([
    "ANBEFALTE TILTAK",
    "ANBEFALINGER",
    "ANBEFALT VIDERE OPPFØLGING",
    "VIDERE OPPFØLGING",
  ]);

  const parts: string[] = [];

  if (deviations) {
    parts.push(`Registrerte avvik / faglig vurdering:\n${deviations}`);
  }

  if (recommendations) {
    parts.push(`Anbefalt videre oppfølging:\n${recommendations}`);
  }

  if (parts.length > 0) {
    return parts.join("\n\n");
  }

  // Fallback: bruk rapportens konklusjon dersom de strukturerte seksjonene
  // ikke finnes i en eldre rapport.
  const conclusion = extractSection([
    "SAMMENDRAG OG HOVEDKONKLUSJON",
    "HOVEDKONKLUSJON",
    "KONKLUSJON",
  ]);

  return conclusion
    ? `Rapportens konklusjon:\n${conclusion}`
    : "";
}

function stageLabel(stage?: string): string {
  switch (stage) {
    case "digital_befaring":
      return "Digital befaring";
    case "utfonring_felt":
      return "Lekkasjesøk";
    case "rapport_funn":
      return "Rapport & funn";
    case "varige_tiltak":
      return "Varige tiltak";
    case "garanti_5ar":
      return "Garanti";
    default:
      return stage || "Planlagt";
  }
}

function statusClass(status?: string): string {
  switch ((status || "").toLowerCase()) {
    case "pagaende":
      return "bg-blue-500/10 text-blue-400 border-blue-500/30";
    case "tildelt_prosjektansvarlig":
      return "bg-cyan-500/10 text-cyan-300 border-cyan-500/30";
    case "venter_pa_tilbud":
    case "tilbud_sendt":
      return "bg-purple-500/10 text-purple-300 border-purple-500/30";
    case "tilbud_akseptert":
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/30";
    case "utfort":
    case "avsluttet":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    case "avvik":
    case "avvist":
      return "bg-red-500/10 text-red-400 border-red-500/30";
    default:
      return "bg-slate-800 text-slate-300 border-slate-700";
  }
}

function projectProgressStep(inquiry: Inquiry): number {
  const stage = String(inquiry.stage || "").toLowerCase();
  const status = String(inquiry.status || "").toLowerCase();

  if (
    stage === "rapport_funn" ||
    ["utfort", "avsluttet"].includes(status)
  ) {
    return 5;
  }

  if (
    stage === "utfonring_felt" &&
    ["tilbud_akseptert", "planlagt", "pagaende"].includes(status)
  ) {
    return 4;
  }

  if (
    stage === "utfonring_felt" ||
    ["venter_pa_tilbud", "tilbud_sendt"].includes(status)
  ) {
    return 3;
  }

  if (
    stage === "digital_befaring" ||
    [
      "tildelt_prosjektansvarlig",
      "digital_befaring_tid_forslag",
      "digital_befaring_bekreftet",
    ].includes(status)
  ) {
    return 2;
  }

  return 1;
}



function projectNextAction(inquiry: Inquiry, booking: Date | null): string {
  const step = projectProgressStep(inquiry);
  const time = booking
    ? booking.toLocaleTimeString("nb-NO", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  if (step === 2) {
    if ((inquiry.status || "").toLowerCase() === "digital_befaring_tid_forslag") {
      return "Venter på at kunden velger tidspunkt";
    }

    if (booking && time) {
      return `Gjennomfør digital befaring kl. ${time}`;
    }

    return "Foreslå tidspunkt for digital befaring";
  }

  if (step === 3) {
    const status = String(inquiry.status || "").toLowerCase();

    if (status === "tilbud_sendt") {
      return "Venter på at kunden aksepterer eller avslår tilbudet";
    }

    if (status === "venter_pa_tilbud") {
      return "Pristilbud må ferdigstilles og sendes";
    }

    return "Følg opp tilbud";
  }

  if (step === 4) {
    if (booking && time) {
      return `Gjennomfør ${serviceLabel(inquiry.recommended_service).toLowerCase()} kl. ${time}`;
    }

    return `Planlegg tidspunkt for ${serviceLabel(inquiry.recommended_service).toLowerCase()}`;
  }

  if (step === 5) {
    return "Ferdigstill og send rapport til admin";
  }

  return "Kontroller kundeopplysningene";
}


// PM_OVERVIEW_PROPERTY_CARDS_V1: Read-only property imagery for active case cards.
// Uses the existing property_image.php endpoint; missing/unavailable images retain the plain gradient.
function ProjectManagerCasePhoto({ inquiryId }: { inquiryId: number }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setImageUrl(null);
    setImageFailed(false);
    if (inquiryId <= 0) return;

    void (async () => {
      try {
        const response = await fetch(apiUrl(`/property_image.php?inquiry_id=${inquiryId}`), {
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) return;
        const result = await response.json();
        const candidate = result?.success && typeof result.image_url === "string"
          ? result.image_url.trim()
          : "";
        if (!cancelled && candidate) setImageUrl(apiAssetUrl(candidate));
      } catch {
        // Property imagery is optional; never block the case card.
      }
    })();

    return () => { cancelled = true; };
  }, [inquiryId]);

  if (!imageUrl || imageFailed) return null;

  return (
    <img
      src={imageUrl}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setImageFailed(true)}
      className="pointer-events-none absolute inset-x-0 top-0 h-[72%] w-full object-cover opacity-70"
    />
  );
}

function InquiryPhotosManager({ inquiryId }: { inquiryId: number }) {
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingPhotoId, setSavingPhotoId] = useState<number | null>(null);
  const [savedPhotoId, setSavedPhotoId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const fetchPhotos = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(apiUrl(`/photos.php?inquiry_id=${inquiryId}`));
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente feltbilder.");
      }

      setPhotos(Array.isArray(data.photos) ? data.photos : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke hente feltbilder.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (inquiryId > 0) fetchPhotos();
  }, [inquiryId]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("inquiry_id", inquiryId.toString());
        formData.append("photo", file);
        // Felt-/lekkasjesøk-dokumentasjon er alltid fase 1 · Før.
        formData.append("documentation_phase", "1");
        formData.append("include_in_report", "0");

        const res = await fetch(apiUrl("/photos.php"), {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || `Kunne ikke laste opp ${file.name}.`);
        }
      }

      await fetchPhotos();
      event.target.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bildeopplasting feilet.");
    } finally {
      setUploading(false);
    }
  };

  const handleAudioSaved = (photoId: number, audioUrl: string) => {
    setPhotos((prev) =>
      prev.map((photo) =>
        photo.id === photoId ? { ...photo, audio_url: audioUrl } : photo
      )
    );
  };

  const patchLocalPhoto = (photoId: number, patch: Partial<PhotoData>) => {
    setPhotos((prev) =>
      prev.map((photo) =>
        photo.id === photoId ? { ...photo, ...patch } : photo
      )
    );
  };

  const savePhotoReportSettings = async (photo: PhotoData) => {
    setSavingPhotoId(photo.id);
    setSavedPhotoId(null);
    setError("");

    try {
      const formData = new FormData();
      formData.append("photo_id", String(photo.id));
      formData.append("inquiry_id", String(inquiryId));
      formData.append(
        "include_in_report",
        photo.include_in_report ? "1" : "0"
      );
      formData.append("caption_text", photo.caption_text || "");

      if (photo.documentation_phase) {
        formData.append(
          "documentation_phase",
          String(photo.documentation_phase)
        );
      }

      if (photo.work_completion_item_id) {
        formData.append(
          "work_completion_item_id",
          String(photo.work_completion_item_id)
        );
      }

      if (photo.custom_point_title) {
        formData.append("custom_point_title", photo.custom_point_title);
      }

      if (
        photo.report_sort_order !== null &&
        photo.report_sort_order !== undefined
      ) {
        formData.append("report_sort_order", String(photo.report_sort_order));
      } else {
        formData.append("report_sort_order", "");
      }

      const res = await fetch(apiUrl("/photos.php"), {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke lagre rapportvalget.");
      }

      if (data.photo) {
        patchLocalPhoto(photo.id, data.photo);
      }

      setSavedPhotoId(photo.id);
      window.setTimeout(() => {
        setSavedPhotoId((current) => (current === photo.id ? null : current));
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Kunne ikke lagre rapportvalget."
      );
    } finally {
      setSavingPhotoId(null);
    }
  };

  const selectedForReport = photos.filter(
    (photo) => Boolean(Number(photo.include_in_report))
  ).length;

  return (
    <section className="bg-[#211612] border border-slate-800 rounded-3xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-white flex items-center gap-2">
            <Camera className="w-5 h-5 text-orange-300" />
            Felt-dokumentasjon
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">
            Bilder og lydnotater fra prosjektansvarlig og tekniker. Velg selv hvilke
            bilder som skal inngå i den endelige rapporten.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-[11px] font-extrabold text-slate-300">
            <FileText className="w-3.5 h-3.5 text-red-400" />
            {selectedForReport} valgt til rapport
          </span>

          <label className="bg-[#ff951a] hover:bg-orange-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploading ? "Laster opp..." : "Legg til bilder"}
            <input
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          Henter feltbilder...
        </div>
      ) : photos.length === 0 ? (
        <div className="border border-dashed border-slate-800 rounded-2xl py-10 text-center text-xs text-slate-500">
          Ingen feltbilder er lastet opp ennå.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {photos.map((photo) => {
            const included = Boolean(Number(photo.include_in_report));
            const isSaving = savingPhotoId === photo.id;
            const isSaved = savedPhotoId === photo.id;

            return (
              <article
                key={photo.id}
                className={`overflow-hidden rounded-2xl border transition-all ${
                  included
                    ? "border-red-500/40 bg-red-500/[0.035] shadow-[0_0_0_1px_rgba(239,68,68,0.04)]"
                    : "border-slate-800 bg-slate-950/50"
                }`}
              >
                <div className="p-3">
                  <PhotoWithAudioNote
                    photoId={photo.id}
                    photoUrl={photo.photo_url}
                    onAudioSaved={handleAudioSaved}
                  />
                </div>

                <div className="border-t border-slate-800 p-4 space-y-4">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={included}
                      onChange={(event) =>
                        patchLocalPhoto(photo.id, {
                          include_in_report: event.target.checked ? 1 : 0,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-red-500"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-extrabold text-white">
                        Ta med i rapport
                      </span>
                      <span className="block text-[10px] leading-4 text-slate-500 mt-0.5">
                        Bare valgte bilder blir med i PDF-rapporten.
                      </span>
                    </span>
                  </label>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                      Bildetekst
                    </label>
                    <textarea
                      value={photo.caption_text || ""}
                      onChange={(event) =>
                        patchLocalPhoto(photo.id, {
                          caption_text: event.target.value,
                        })
                      }
                      rows={2}
                      placeholder="Beskriv hva bildet viser..."
                      className="w-full resize-none rounded-xl border border-slate-800 bg-[#211410] px-3 py-2.5 text-xs text-slate-200 outline-none transition focus:border-red-500/40"
                    />
                  </div>

                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-end">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                        Rekkefølge i rapport
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={photo.report_sort_order ?? ""}
                        onChange={(event) =>
                          patchLocalPhoto(photo.id, {
                            report_sort_order:
                              event.target.value === ""
                                ? null
                                : Number(event.target.value),
                          })
                        }
                        placeholder="1"
                        className="w-full rounded-xl border border-slate-800 bg-[#211410] px-3 py-2.5 text-xs text-slate-200 outline-none transition focus:border-red-500/40"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => savePhotoReportSettings(photo)}
                      disabled={isSaving}
                      className="h-[38px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-[11px] font-extrabold text-white transition hover:border-red-500/40 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {isSaving ? (
                        <span className="flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Lagrer
                        </span>
                      ) : isSaved ? (
                        <span className="flex items-center gap-1.5 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Lagret
                        </span>
                      ) : (
                        "Lagre"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function PreinspectionInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">
        {label}
      </span>
      <p className="text-xs font-bold text-slate-200 mt-1">{value}</p>
    </div>
  );
}

function PreinspectionBlock({
  title,
  icon,
  status,
  details,
  extra = [],
  files = [],
}: {
  title: string;
  icon: React.ReactNode;
  status?: string;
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
        {status && (
          <span className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-extrabold text-slate-300">
            {status}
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
        <div className="pt-2 border-t border-slate-800 space-y-1.5">
          {files.map((file) => (
            <a
              key={file.id}
              href={file.file_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-[11px] text-amber-400 hover:text-amber-300"
            >
              <Paperclip className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {file.original_name || file.file_url}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

interface WorkCompletionItem {
  id: number;
  title: string;
  description?: string | null;
  item_status?: string | null;
  result_status?: string | null;
  result_tg?: string | null;
  comment?: string | null;
  sort_order?: number | null;
}

interface WorkDocumentation {
  id: number;
  inquiry_id: number;
  checklist_item_id?: string | null;
  documentation_phase?: number | null;
  work_completion_item_id?: number | null;
  custom_point_title?: string | null;
  photo_url?: string | null;
  audio_url?: string | null;
  audio_transcript?: string | null;
  caption_text?: string | null;
  created_at?: string | null;
}

interface CustomPoint {
  key: string;
  title: string;
}

interface Props {
  inquiryId: number;
}

const phaseMeta = {
  1: {
    label: "1 · Før",
    description: "Dokumentasjon av mangelen før utbedring.",
  },
  2: {
    label: "2 · Under arbeid",
    description: "Dokumentasjon av selve utførelsen.",
  },
  3: {
    label: "3 · Resultat",
    description: "Dokumentasjon av ferdig resultat.",
  },
} as const;

export function LegacyWorkDocumentationWorkspace({ inquiryId }: Props) {
  const [items, setItems] = useState<WorkCompletionItem[]>([]);
  const [documents, setDocuments] = useState<WorkDocumentation[]>([]);
  const [customPoints, setCustomPoints] = useState<CustomPoint[]>([]);
  const [newPointTitle, setNewPointTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [savingCaptionId, setSavingCaptionId] = useState<number | null>(null);
  const [captionDrafts, setCaptionDrafts] = useState<Record<number, string>>({});
  const [linkTarget, setLinkTarget] = useState<Record<number, number | "">>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [completionRes, photosRes] = await Promise.all([
        fetch(apiUrl(`/work_completion.php?inquiry_id=${inquiryId}`)),
        fetch(apiUrl(`/photos.php?inquiry_id=${inquiryId}`)),
      ]);

      const completionData = await completionRes.json();
      const photosData = await photosRes.json();

      if (!completionRes.ok || !completionData.success) {
        throw new Error(
          completionData.message || "Kunne ikke hente utbedringstiltak."
        );
      }

      if (!photosRes.ok || !photosData.success) {
        throw new Error(
          photosData.message || "Kunne ikke hente dokumentasjon."
        );
      }

      const nextItems = Array.isArray(completionData.items)
        ? completionData.items
        : [];
      const nextDocuments = Array.isArray(photosData.photos)
        ? photosData.photos
        : [];

      setItems(nextItems);
      setDocuments(nextDocuments);

      const persistedCustomTitles: string[] = Array.from(
        new Set<string>(
          (nextDocuments as WorkDocumentation[])
            .map((doc) => String(doc.custom_point_title || "").trim())
            .filter((title): title is string => title.length > 0)
        )
      );

      setCustomPoints((current) => {
        const merged = [
          ...current,
          ...persistedCustomTitles.map((title) => ({
            key: `persisted-${title}`,
            title,
          })),
        ];

        const seen = new Set<string>();
        return merged.filter((point) => {
          const normalized = point.title.trim().toLowerCase();
          if (!normalized || seen.has(normalized)) return false;
          seen.add(normalized);
          return true;
        });
      });

      setCaptionDrafts(
        Object.fromEntries(
          nextDocuments.map((doc: WorkDocumentation) => [
            doc.id,
            doc.caption_text || "",
          ])
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente dokumentasjonen."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [inquiryId]);

  const documentsForItem = (itemId: number, phase: 1 | 2 | 3) =>
    documents.filter(
      (doc) =>
        Number(doc.work_completion_item_id || 0) === itemId &&
        Number(doc.documentation_phase || 0) === phase
    );

  const documentsForCustomPoint = (title: string, phase: 1 | 2 | 3) =>
    documents.filter(
      (doc) =>
        String(doc.custom_point_title || "").trim() === title.trim() &&
        !doc.work_completion_item_id &&
        Number(doc.documentation_phase || 0) === phase
    );

  const unlinkedPreviousDocuments = useMemo(
    () =>
      documents.filter(
        (doc) =>
          !doc.work_completion_item_id &&
          !doc.custom_point_title &&
          !doc.documentation_phase
      ),
    [documents]
  );

  const upload = async ({
    file,
    phase,
    itemId,
    customTitle,
    kind,
  }: {
    file: File;
    phase: 1 | 2 | 3;
    itemId?: number;
    customTitle?: string;
    kind: "photo" | "audio";
  }) => {
    const identity = itemId ? `item-${itemId}` : `custom-${customTitle}`;
    const key = `${identity}-${phase}-${kind}`;

    setUploadingKey(key);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("inquiry_id", String(inquiryId));
      formData.append("documentation_phase", String(phase));

      if (itemId) {
        formData.append("work_completion_item_id", String(itemId));
      }

      if (customTitle) {
        formData.append("custom_point_title", customTitle);
      }

      formData.append(kind, file);

      const res = await fetch(apiUrl("/photos.php"), {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke laste opp dokumentasjon.");
      }

      setMessage("Dokumentasjonen er lagret.");
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Kunne ikke laste opp dokumentasjonen."
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const linkExistingAsBefore = async (doc: WorkDocumentation) => {
    const targetItemId = Number(linkTarget[doc.id] || 0);
    if (!targetItemId) {
      setError("Velg hvilket utbedringstiltak dokumentasjonen tilhører.");
      return;
    }

    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("photo_id", String(doc.id));
      formData.append("inquiry_id", String(inquiryId));
      formData.append("documentation_phase", "1");
      formData.append("work_completion_item_id", String(targetItemId));

      const res = await fetch(apiUrl("/photos.php"), {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke koble dokumentasjonen til tiltaket."
        );
      }

      setMessage("Tidligere dokumentasjon er koblet som fase 1 · Før.");
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Kunne ikke koble dokumentasjonen."
      );
    }
  };

  const saveCaption = async (doc: WorkDocumentation) => {
    setSavingCaptionId(doc.id);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("photo_id", String(doc.id));
      formData.append("inquiry_id", String(inquiryId));
      formData.append("caption_text", captionDrafts[doc.id] || "");

      if (doc.documentation_phase) {
        formData.append(
          "documentation_phase",
          String(doc.documentation_phase)
        );
      }

      if (doc.work_completion_item_id) {
        formData.append(
          "work_completion_item_id",
          String(doc.work_completion_item_id)
        );
      }

      if (doc.custom_point_title) {
        formData.append("custom_point_title", doc.custom_point_title);
      }

      const res = await fetch(apiUrl("/photos.php"), {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke lagre kommentaren.");
      }

      setMessage("Kommentaren er lagret.");
      await fetchData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Kunne ikke lagre kommentaren."
      );
    } finally {
      setSavingCaptionId(null);
    }
  };

  const addCustomPoint = () => {
    const title = newPointTitle.trim();
    if (!title) return;

    setCustomPoints((current) => [
      ...current,
      {
        key: `local-${Date.now()}`,
        title,
      },
    ]);
    setNewPointTitle("");
  };

  const renderDocuments = (docs: WorkDocumentation[]) => {
    if (docs.length === 0) {
      return (
        <p className="mt-3 text-[9px] text-slate-700">
          Ingen dokumentasjon registrert.
        </p>
      );
    }

    return (
      <div className="mt-3 space-y-2">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
          >
            <div className="flex items-center gap-3">
              {doc.photo_url ? (
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-blue-500/20 bg-blue-500/10">
                  <Camera className="h-4 w-4 text-blue-400" />
                </div>
              ) : (
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-violet-500/20 bg-violet-500/10">
                  <FileAudio className="h-4 w-4 text-violet-400" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-black text-slate-300">
                  {doc.photo_url ? "Bilde" : "Lydfil"}
                </p>

                <div className="mt-1 flex flex-wrap gap-2">
                  {doc.photo_url && (
                    <a
                      href={apiAssetUrl(doc.photo_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] font-bold text-blue-400 hover:text-blue-300"
                    >
                      Åpne bilde
                    </a>
                  )}
                  {doc.audio_url && (
                    <a
                      href={apiAssetUrl(doc.audio_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] font-bold text-violet-400 hover:text-violet-300"
                    >
                      Åpne lyd
                    </a>
                  )}
                </div>
              </div>

              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={captionDrafts[doc.id] ?? ""}
                onChange={(event) =>
                  setCaptionDrafts((current) => ({
                    ...current,
                    [doc.id]: event.target.value,
                  }))
                }
                placeholder="Kommentar til dokumentasjonen..."
                className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-[#211410] px-3 py-2 text-[10px] text-white outline-none focus:border-cyan-500/40"
              />
              <button
                type="button"
                onClick={() => saveCaption(doc)}
                disabled={savingCaptionId === doc.id}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-50"
                aria-label="Lagre kommentar"
              >
                {savingCaptionId === doc.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPhase = ({
    phase,
    docs,
    itemId,
    customTitle,
  }: {
    phase: 1 | 2 | 3;
    docs: WorkDocumentation[];
    itemId?: number;
    customTitle?: string;
  }) => {
    const identity = itemId ? `item-${itemId}` : `custom-${customTitle}`;
    const photoKey = `${identity}-${phase}-photo`;
    const audioKey = `${identity}-${phase}-audio`;

    return (
      <section className="rounded-2xl border border-slate-800 bg-[#211410] p-4">
        <div>
          <p className="text-[10px] font-black text-white">
            {phaseMeta[phase].label}
          </p>
          <p className="mt-1 text-[9px] leading-4 text-slate-600">
            {phaseMeta[phase].description}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 py-2 text-[9px] font-black text-blue-300 transition hover:bg-blue-500/15">
            {uploadingKey === photoKey ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Camera className="h-3.5 w-3.5" />
            )}
            Bilde
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              disabled={Boolean(uploadingKey)}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  upload({
                    file,
                    phase,
                    itemId,
                    customTitle,
                    kind: "photo",
                  });
                }
                event.target.value = "";
              }}
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-3 py-2 text-[9px] font-black text-violet-300 transition hover:bg-violet-500/15">
            {uploadingKey === audioKey ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileAudio className="h-3.5 w-3.5" />
            )}
            Lyd
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              disabled={Boolean(uploadingKey)}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  upload({
                    file,
                    phase,
                    itemId,
                    customTitle,
                    kind: "audio",
                  });
                }
                event.target.value = "";
              }}
            />
          </label>
        </div>

        {renderDocuments(docs)}
      </section>
    );
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-cyan-500/20 bg-[#211612] px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-500/20 bg-cyan-500/10">
            <Image className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-wider text-cyan-400">
              Arbeidssteg 3
            </p>
            <h3 className="mt-1 text-base font-black text-white">
              Dokumentasjon av utbedring
            </h3>
            <p className="mt-1 text-[11px] leading-5 text-slate-400">
              Dokumenter hvert tiltak i tre faser: før, under arbeid og ferdig
              resultat. Bilder, lyd og kommentarer følger tiltaket videre til
              sluttrapporten.
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
          Henter dokumentasjon...
        </div>
      ) : (
        <>
          {unlinkedPreviousDocuments.length > 0 && items.length > 0 && (
            <section className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.035] p-5">
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider text-amber-400">
                  Tidligere dokumentasjon fra lekkasjesøk
                </p>
                <h4 className="mt-1 text-sm font-black text-white">
                  Koble eksisterende funn til riktig tiltak
                </h4>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  Disse filene mangler prosesskobling. Velg tiltak, så registreres
                  de som fase 1 · Før.
                </p>
              </div>

              <div className="mt-4 space-y-2">
                {unlinkedPreviousDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3 lg:flex-row lg:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {doc.photo_url ? (
                        <Camera className="h-4 w-4 shrink-0 text-blue-400" />
                      ) : (
                        <FileAudio className="h-4 w-4 shrink-0 text-violet-400" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-bold text-slate-300">
                          {doc.caption_text ||
                            (doc.photo_url ? "Bilde fra lekkasjesøk" : "Lydnotat")}
                        </p>
                        <p className="mt-1 text-[9px] text-slate-600">
                          Dokumentasjon #{doc.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <select
                        value={linkTarget[doc.id] ?? ""}
                        onChange={(event) =>
                          setLinkTarget((current) => ({
                            ...current,
                            [doc.id]:
                              event.target.value === ""
                                ? ""
                                : Number(event.target.value),
                          }))
                        }
                        className="rounded-lg border border-slate-700 bg-[#211410] px-3 py-2 text-[10px] text-slate-300 outline-none"
                      >
                        <option value="">Velg tiltak</option>
                        {items.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => linkExistingAsBefore(doc)}
                        className="rounded-lg bg-amber-500 px-3 py-2 text-[10px] font-black text-slate-950 hover:bg-orange-400"
                      >
                        Koble som 1 · Før
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl border border-slate-800 bg-[#211612] p-5"
              >
                <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-blue-400">
                      Utbedringstiltak
                    </p>
                    <h4 className="mt-1 text-sm font-black text-white">
                      {item.title}
                    </h4>
                    {item.comment && (
                      <p className="mt-1 text-[10px] text-slate-500">
                        {item.comment}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {item.result_status && (
                      <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-black text-emerald-300">
                        {String(item.result_status).replaceAll("_", " ")}
                      </span>
                    )}
                    {item.result_tg &&
                      item.result_tg !== "ikke_vurdert" && (
                        <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[9px] font-black text-slate-300">
                          {item.result_tg}
                        </span>
                      )}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 xl:grid-cols-3">
                  {renderPhase({
                    phase: 1,
                    itemId: item.id,
                    docs: documentsForItem(item.id, 1),
                  })}
                  {renderPhase({
                    phase: 2,
                    itemId: item.id,
                    docs: documentsForItem(item.id, 2),
                  })}
                  {renderPhase({
                    phase: 3,
                    itemId: item.id,
                    docs: documentsForItem(item.id, 3),
                  })}
                </div>
              </article>
            ))}

            {items.length === 0 && (
              <section className="rounded-2xl border border-dashed border-slate-800 bg-[#211612] px-5 py-10 text-center">
                <Paperclip className="mx-auto h-6 w-6 text-slate-700" />
                <p className="mt-3 text-xs font-bold text-slate-400">
                  Ingen utbedringstiltak er lagret ennå.
                </p>
                <p className="mt-1 text-[10px] text-slate-600">
                  Registrer tiltak under Arbeid først.
                </p>
              </section>
            )}
          </div>

          {customPoints.map((point) => (
            <article
              key={point.key}
              className="rounded-3xl border border-violet-500/20 bg-[#211612] p-5"
            >
              <div className="border-b border-slate-800/80 pb-4">
                <p className="text-[9px] font-black uppercase tracking-wider text-violet-400">
                  Eget dokumentasjonspunkt
                </p>
                <h4 className="mt-1 text-sm font-black text-white">
                  {point.title}
                </h4>
              </div>

              <div className="mt-4 grid gap-3 xl:grid-cols-3">
                {([1, 2, 3] as const).map((phase) =>
                  renderPhase({
                    phase,
                    customTitle: point.title,
                    docs: documentsForCustomPoint(point.title, phase),
                  })
                )}
              </div>
            </article>
          ))}

          <section className="rounded-2xl border border-dashed border-slate-700 bg-[#211612] p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                  Legg til eget dokumentasjonspunkt
                </label>
                <input
                  value={newPointTitle}
                  onChange={(event) => setNewPointTitle(event.target.value)}
                  placeholder="F.eks. Ekstra kontroll av gesims"
                  className="w-full rounded-xl border border-slate-800 bg-[#211410] px-4 py-3 text-xs text-white outline-none focus:border-violet-500/40"
                />
              </div>
              <button
                type="button"
                onClick={addCustomPoint}
                disabled={!newPointTitle.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-xs font-black text-violet-300 hover:bg-violet-500/15 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                Legg til punkt
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default function ProjectManagerDashboard({
  previewEmployee,
  onBackToAdmin,
}: ProjectManagerDashboardProps) {
  const messagesRequest = (url: string, init?: RequestInit) => messageFetch(url, init, onBackToAdmin ? "admin" : "project_manager");
  const [view, setView] = useState<View>("oversikt");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // TLV_PM_NEW_INQUIRY_V1
  const [newManualInquiryOpen, setNewManualInquiryOpen] = useState(false);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [unansweredCustomerMessages, setUnansweredCustomerMessages] = useState<Array<{ inquiryId: number; threadId: number; oldestAt: string; count: number }>>([]);

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [closedCoreInquiryIds, setClosedCoreInquiryIds] = useState<Set<number>>(new Set());
  const [heldCoreInquiryIds, setHeldCoreInquiryIds] = useState<Set<number>>(new Set());
  const [teamOverview, setTeamOverview] = useState<Record<string, InquiryTeam>>({});
  const [staffEmployees, setStaffEmployees] = useState<StaffEmployee[]>([]);
  const [teamTechnicianDrafts, setTeamTechnicianDrafts] = useState<Record<string, string>>({});
  const [teamScheduleDrafts, setTeamScheduleDrafts] = useState<
    Record<
      string,
      {
        date: string;
        startTime: string;
        endTime: string;
        comment: string;
      }
    >
  >({});
  const [teamSavingId, setTeamSavingId] = useState<string | null>(null);
  const [teamMessage, setTeamMessage] = useState("");
  const [teamError, setTeamError] = useState("");
  const [loadingInquiries, setLoadingInquiries] = useState(true);
  const [inquiryError, setInquiryError] = useState("");

  const [activeInquiryId, setActiveInquiryId] = useState<number | null>(null);
  const [propertyImage, setPropertyImage] =
    useState<PropertyImageData | null>(null);
  // Dashboard V3: separate read-only photo previews, no changes to uploads.
  const [dashboardPhotos, setDashboardPhotos] = useState<PhotoData[]>([]);
  const [dashboardPhotosLoading, setDashboardPhotosLoading] = useState(false);
  // PM_CASE_INLINE_TABS_V1: Read-only case information, independent of work editor pages.
  const [casePanelTab, setCasePanelTab] = useState<CasePanelTab>("oversikt");
  // Open the existing checklist alone for delegated retrospective tasks.
  const [focusedChecklistInquiryId, setFocusedChecklistInquiryId] = useState<number | null>(null);
  const [standaloneChecklistInquiry, setStandaloneChecklistInquiry] = useState<Inquiry | null>(null);
  const [standaloneWorkInquiry, setStandaloneWorkInquiry] = useState<Inquiry | null>(null);
  const [standaloneApprovalInquiry, setStandaloneApprovalInquiry] = useState<Inquiry | null>(null);
  const [casePanelFiles, setCasePanelFiles] = useState<PreinspectionFile[]>([]);
  const [casePanelFilesBusy, setCasePanelFilesBusy] = useState(false);
  const [casePanelFilesError, setCasePanelFilesError] = useState("");
  const [fullCustomerRequestOpen, setFullCustomerRequestOpen] = useState(false);
  const [heritagePanelOpen, setHeritagePanelOpen] = useState(false);
  const [legacyInfoOpen, setLegacyInfoOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [detailInquiry, setDetailInquiry] = useState<Inquiry | null>(null);
  const [overviewDisplay, setOverviewDisplay] = useState<"liste" | "kalender">("liste");
  const [overviewBottomTab, setOverviewBottomTab] = useState<"active" | "activity">("active");
  const [overviewTopTab, setOverviewTopTab] = useState<"upcoming" | "actions">("actions");
  const [overviewStatusFilter, setOverviewStatusFilter] = useState<string | null>(null);
  const [calendarView, setCalendarView] = useState<CalendarView>("uke");
  const [calendarCursor, setCalendarCursor] = useState(new Date());

  const [checklistRows, setChecklistRows] = useState<ChecklistRow[]>([]);
  const [loadingChecklistSummary, setLoadingChecklistSummary] = useState(false);
  const [checklistOverview, setChecklistOverview] = useState<Record<string, ChecklistRow[]>>({});
  const [documentOverview, setDocumentOverview] = useState<Record<string, number>>({});

  const [report, setReport] = useState<ReportData | null>(null);
  const [reportOverview, setReportOverview] = useState<Record<string, ReportData | null>>({});
  // Faglig godkjenning fra Perun Core er autoritativ, ikke gammel TLV-rapportstatus.
  const [approvalStates, setApprovalStates] = useState<Record<string, string>>({});
  const [report2ApprovalStates, setReport2ApprovalStates] = useState<Record<string, string>>({});
  const [approvalRefresh, setApprovalRefresh] = useState(0);
  const [approvalLoadError, setApprovalLoadError] = useState("");
  const [offerOverview, setOfferOverview] = useState<Record<string, FollowUpOffer | null>>({});
  // Separate read-only card status: current remediation offer and Core agreement date.
  // Never derive remediation status from the original leak-search booking.
  const [caseCardWorkflow, setCaseCardWorkflow] = useState<Record<string, CaseCardWorkflow>>({});
  const [fieldScheduleOverview, setFieldScheduleOverview] = useState<
    Record<string, FieldSchedule | null>
  >({});
  const [reportDraft, setReportDraft] = useState("");
  const [loadingReport, setLoadingReport] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [savingReport, setSavingReport] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportError, setReportError] = useState("");
  const [reportSectionEditor, setReportSectionEditor] = useState<{
    index: number;
    heading: string;
    body: string;
  } | null>(null);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [savingReportSection, setSavingReportSection] = useState(false);
  const [reportDetailsOpen, setReportDetailsOpen] = useState(false);

  const [workCompletionSnapshot, setWorkCompletionSnapshot] =
    useState<WorkCompletionSnapshot | null>(null);
  const [completionReport, setCompletionReport] =
    useState<CompletionReportData | null>(null);
  const [completionReportDraft, setCompletionReportDraft] = useState("");
  const [loadingCompletionReport, setLoadingCompletionReport] = useState(false);
  const [generatingCompletionReport, setGeneratingCompletionReport] = useState(false);
  const [savingCompletionReport, setSavingCompletionReport] = useState(false);
  const [sendingCompletionReport, setSendingCompletionReport] = useState(false);
  const [generatingCompletionPdf, setGeneratingCompletionPdf] = useState(false);
  const [completionReportMessage, setCompletionReportMessage] = useState("");
  const [completionReportError, setCompletionReportError] = useState("");

  const [digitalInspectionComment, setDigitalInspectionComment] = useState("");
  const [savingDigitalInspection, setSavingDigitalInspection] = useState(false);
  const [digitalInspectionMessage, setDigitalInspectionMessage] = useState("");
  const [digitalInspectionError, setDigitalInspectionError] = useState("");
  const [digitalInspectionSlots, setDigitalInspectionSlots] = useState<DigitalInspectionSlot[]>([]);
  const [loadingDigitalSlots, setLoadingDigitalSlots] = useState(false);
  const [savingDigitalSlots, setSavingDigitalSlots] = useState(false);
  const [digitalSlotsError, setDigitalSlotsError] = useState("");
  const [digitalSlotsMessage, setDigitalSlotsMessage] = useState("");
  const [digitalSlotDrafts, setDigitalSlotDrafts] = useState<DigitalSlotDraft[]>([]);
  const [selectedDigitalSlotKeys, setSelectedDigitalSlotKeys] = useState<string[]>([]);
  const [liveInspectionOpen, setLiveInspectionOpen] = useState(false);
  const [showCustomerInfo, setShowCustomerInfo] = useState(false);
  const [showDigitalAssessment, setShowDigitalAssessment] = useState(false);

  const [preinspection, setPreinspection] = useState<PreinspectionData | null>(null);
  const [preinspectionFiles, setPreinspectionFiles] = useState<PreinspectionFile[]>([]);
  const [loadingPreinspection, setLoadingPreinspection] = useState(false);
  const [preinspectionError, setPreinspectionError] = useState("");
  const [fieldSchedule, setFieldSchedule] = useState<FieldSchedule | null>(null);
  const [loadingFieldSchedule, setLoadingFieldSchedule] = useState(false);
  const [savingFieldSchedule, setSavingFieldSchedule] = useState(false);
  const [fieldScheduleError, setFieldScheduleError] = useState("");
  const [fieldScheduleMessage, setFieldScheduleMessage] = useState("");
  const [sendingStandardOffer, setSendingStandardOffer] = useState(false);
  const [standardOfferError, setStandardOfferError] = useState("");
  const [standardOfferMessage, setStandardOfferMessage] = useState("");
  const [suggestedBookingSlots, setSuggestedBookingSlots] = useState<BookingSlot[]>([]);
  const [loadingSuggestedBookingSlots, setLoadingSuggestedBookingSlots] = useState(false);
  const [suggestedBookingSlotsError, setSuggestedBookingSlotsError] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleStartTime, setScheduleStartTime] = useState("09:00");
  const [scheduleEndTime, setScheduleEndTime] = useState("");
  const [scheduleComment, setScheduleComment] = useState("");
  const [editingFieldSchedule, setEditingFieldSchedule] = useState(false);
  const [fieldWorkspaceTab, setFieldWorkspaceTab] =
    useState<FieldWorkspaceTab>("oversikt");
  const [leakCompletionByInquiry, setLeakCompletionByInquiry] = useState<
    Record<number, "loading" | "not_completed" | "completed" | "error">
  >({});
  const onLeakCompletionStateChange = useCallback((inquiryId: number,
    status: "loading" | "not_completed" | "completed" | "error") => {
    setLeakCompletionByInquiry(previous =>
      previous[inquiryId] === status ? previous : { ...previous, [inquiryId]: status });
  }, []);
  const [offerGeneratorOpen, setOfferGeneratorOpen] = useState(false);
  const [offerGeneratorService, setOfferGeneratorService] =
    useState<OfferService>("lekkasjesok");
  const [offerGeneratorMode, setOfferGeneratorMode] =
    useState<"initial" | "followup">("initial");
  const [offerGeneratorFollowUpType, setOfferGeneratorFollowUpType] =
    useState<FollowUpType | null>(null);
  const [followUpReason, setFollowUpReason] = useState("");
  const [postReportAction, setPostReportAction] =
    useState<PostReportAction | null>(null);
  const [maintenanceInterval, setMaintenanceInterval] =
    useState<MaintenanceInterval>(12);
  const [followUpOfferPrepared, setFollowUpOfferPrepared] = useState(false);
  const [followUpOfferDraftId, setFollowUpOfferDraftId] =
    useState<number | null>(null);
  const [followUpOffer, setFollowUpOffer] = useState<FollowUpOffer | null>(null);
  const [v2WorkGate, setV2WorkGate] = useState<{
    inquiryId: number;
    offerId: number;
    allowed: boolean;
    status: string;
  } | null>(null);

  useEffect(() => {
    const offer = followUpOffer;
    const inquiryId = Number(activeInquiryId || 0);
    const offerId = Number(offer?.id || 0);

    setV2WorkGate(null);

    if (
      !inquiryId ||
      !offerId ||
      offer?.status?.toLowerCase() !== "akseptert" ||
      offer?.offer_context !== "followup" ||
      offer?.pricing_mode !== "fixed"
    ) {
      return;
    }

    let cancelled = false;

    const loadWorkGate = async () => {
      const token = window.localStorage.getItem(
        "taklekkasjevakten_project_manager_session"
      );

      if (!token) return;

      try {
        const response = await fetch(
          apiUrl("/project_manager_work_gate.php"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiry_id: inquiryId,
              session_token: token,
            }),
          }
        );

        const data = await response.json();

        if (cancelled) return;

        setV2WorkGate({
          inquiryId,
          offerId,
          allowed:
            response.ok &&
            data.success === true &&
            data.requires_v2 === true &&
            data.work_allowed === true &&
            (data.agreement_status === "signed" || data.work_authorization === "admin_release") &&
            Number(data.tlv_offer_id) === offerId,
          status: String(data.agreement_status || "unknown"),
        });
      } catch {
        if (!cancelled) {
          setV2WorkGate({
            inquiryId,
            offerId,
            allowed: false,
            status: "unavailable",
          });
        }
      }
    };

    void loadWorkGate();

    const refresh = () => {
      void loadWorkGate();
    };

    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", refresh);
    };
  }, [
    activeInquiryId,
    followUpOffer?.id,
    followUpOffer?.status,
    followUpOffer?.offer_context,
    followUpOffer?.pricing_mode,
    fieldWorkspaceTab,
  ]);

  const [, setLoadingFollowUpOffer] = useState(false);
  const [postReportMessage, setPostReportMessage] = useState("");
  const [postReportError, setPostReportError] = useState("");
  const [savingMaintenanceFollowUp, setSavingMaintenanceFollowUp] = useState(false);

  const assignedInquiryIds = useMemo(
    () => inquiries.map((item) => normalizeInquiryId(item.id)).filter((id) => id > 0).join(","),
    [inquiries]
  );
  // PM_CORE_TASKS_V1 – åpne TLV-oppgaver fra Perun Core.
  const [coreTasks, setCoreTasks] = useState<Array<{
    id: number;
    inquiry_id: number;
    offer_id?: number;
    offer_number?: string;
    title: string;
    description?: string | null;
    status: string;
    on_hold?: boolean;
    actual_work?: { work_type: string; completed_on: string } | null;
  }>>([]);
  const [quickAgreementTaskId, setQuickAgreementTaskId] = useState<number | null>(null);
  const isRetrospectiveTask = (task: { title: string }) =>
    task.title === "Fullfør manglende sjekkliste" ||
    task.title === "Etterregistrer sjekkliste og Rapport 1";
  const [coreTasksError, setCoreTasksError] = useState("");
  const [coreTasksLoading, setCoreTasksLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setCoreTasksLoading(true);
      try {
        const adminPreview = Boolean(onBackToAdmin);
        const previewEmployeeId = Number(previewEmployee?.id || 0);
        const token = adminPreview ? null : window.localStorage.getItem(
          "taklekkasjevakten_project_manager_session"
        );
        if (adminPreview && previewEmployeeId <= 0) {
          throw new Error("Velg en prosjektansvarlig med gyldig ansatt-ID i forhåndsvisningen.");
        }
        if (!adminPreview && !token) throw new Error("Prosjektlederinnlogging kreves.");

        const response = await fetch(apiUrl("/project_manager_tasks.php"), {
          method: "POST",
          cache: "no-store",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(adminPreview
            ? { admin_preview_employee_id: previewEmployeeId }
            : { session_token: token }),
        });

        const data = await response.json();
        if (!response.ok || data.success !== true ||
            !Array.isArray(data.tasks)) {
          throw new Error(data.message || "Kunne ikke hente oppgaver.");
        }

        if (!cancelled) {
          setCoreTasks(data.tasks);
          setCoreTasksError("");
        }
      } catch (error) {
        if (!cancelled) {
          setCoreTasks([]);
          setCoreTasksError(
            error instanceof Error ? error.message : "Oppgavehenting feilet."
          );
        }
      } finally {
        if (!cancelled) setCoreTasksLoading(false);
      }
    };

    void load();
    const refresh = () => { void load(); };
    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", refresh);
    };
  }, [onBackToAdmin, previewEmployee?.id, view]);
  const approvalQueue = useMemo(
    () => inquiries.filter((item) => !heldCoreInquiryIds.has(normalizeInquiryId(item.id)) && (approvalStates[String(normalizeInquiryId(item.id))] === "awaiting_pm" || report2ApprovalStates[String(normalizeInquiryId(item.id))] === "awaiting_pm")),
    [inquiries, approvalStates, report2ApprovalStates, heldCoreInquiryIds]
  );

  useEffect(() => {
    // Admin-forhåndsvisning leser bare status med admin-cookie.
    // Faglige handlinger krever fortsatt prosjektansvarliges SMS-sesjon.
    const adminPreview = Boolean(onBackToAdmin);
    const session = adminPreview ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session");
    if ((!adminPreview && !session) || !assignedInquiryIds) {
      setApprovalStates({});
      setReport2ApprovalStates({});
      setApprovalLoadError("");
      return;
    }
    let cancelled = false;
    const ids = assignedInquiryIds.split(",").map(Number);
    const load = async () => {
      const loadType = (reportType: "rapport1" | "rapport2") => Promise.all(ids.map(async (id) => {
        try {
          const res = await fetch(apiUrl(reportType === "rapport2" ? "/tlv_report2_approval_workflow.php" : "/tlv_report_approval_workflow.php"), {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify(adminPreview
              ? { inquiry_id: id, action: "status" }
              : { inquiry_id: id, action: "pm_status", session_token: session }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) return { id, state: "", ok: false };
          return { id, state: String(data.state || ""), ok: true };
        } catch {
          return { id, state: "", ok: false };
        }
      }));
      const [rows, report2Rows] = await Promise.all([loadType("rapport1"), loadType("rapport2")]);
      if (cancelled) return;
      setApprovalStates(Object.fromEntries(rows.filter((item) => item.ok).map((item) => [String(item.id), item.state])));
      setReport2ApprovalStates(Object.fromEntries(report2Rows.filter((item) => item.ok).map((item) => [String(item.id), item.state])));
      setApprovalLoadError([...rows, ...report2Rows].some((item) => !item.ok) ? "Noen godkjenningsstatuser kunne ikke hentes. Prøv å oppdatere." : "");
    };
    void load();
    return () => { cancelled = true; };
  }, [assignedInquiryIds, approvalRefresh, onBackToAdmin]);

  const openApproval = (inquiry: Inquiry) => {
    if (report2ApprovalStates[String(normalizeInquiryId(inquiry.id))] === "awaiting_pm") { setStandaloneApprovalInquiry(inquiry); return; }
    setActiveInquiryId(normalizeInquiryId(inquiry.id));
    setFieldWorkspaceTab("rapport");
    setView("felt");
  };

  const activeInquiry = useMemo(
    () =>
      inquiries.find(
        (item) => normalizeInquiryId(item.id) === activeInquiryId
      ) || null,
    [inquiries, activeInquiryId]
  );

  const fetchActivePropertyImage = async (inquiryId: number) => {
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

  useEffect(() => {
    let cancelled = false;
    setDashboardPhotos([]);
    setCasePanelTab("oversikt");
    setFullCustomerRequestOpen(false);
    if (!activeInquiryId) return;
    setDashboardPhotosLoading(true);
    void (async () => {
      try {
        const response = await fetch(apiUrl(`/photos.php?inquiry_id=${activeInquiryId}`));
        const payload = await response.json();
        if (!cancelled && response.ok && payload?.success) {
          setDashboardPhotos(Array.isArray(payload.photos) ? payload.photos.filter((p: PhotoData) => Boolean(p.photo_url)) : []);
        }
      } catch { /* Gallery is optional; original documentation remains available. */ }
      finally { if (!cancelled) setDashboardPhotosLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [activeInquiryId]);

  useEffect(() => {
    if (!activeInquiryId || casePanelTab !== "dokumenter") return;
    let cancelled = false;
    setCasePanelFiles([]);
    setCasePanelFilesBusy(true);
    setCasePanelFilesError("");
    void (async () => {
      try {
        const res = await fetch(apiUrl(`/preinspection.php?inquiry_id=${activeInquiryId}`), { credentials: "include", cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Vedlegg kunne ikke hentes.");
        if (!cancelled) setCasePanelFiles(Array.isArray(data.files) ? data.files : []);
      } catch (error) {
        if (!cancelled) setCasePanelFilesError(error instanceof Error ? error.message : "Vedlegg kunne ikke hentes.");
      } finally {
        if (!cancelled) setCasePanelFilesBusy(false);
      }
    })();
    return () => { cancelled = true; };
  }, [activeInquiryId, casePanelTab]);

  useEffect(() => {
    setPostReportAction(null);
    setMaintenanceInterval(12);
    setFollowUpReason("");
    setOfferGeneratorFollowUpType(null);
    setFollowUpOfferPrepared(false);
    setFollowUpOfferDraftId(null);
    setFollowUpOffer(null);
    setPostReportMessage("");
    setPostReportError("");
    setStandardOfferError("");
    setStandardOfferMessage("");
    setReportDetailsOpen(false);
    setWorkCompletionSnapshot(null);
    setCompletionReport(null);
    setCompletionReportDraft("");
    setCompletionReportMessage("");
    setCompletionReportError("");

    if (activeInquiryId) {
      fetchActivePropertyImage(activeInquiryId);
    } else {
      setPropertyImage(null);
    }
  }, [activeInquiryId]);

  // Pending commercial offers are not operative assignments. Prefer the
  // current remediation offer over an older accepted inspection offer.
  const waitingOfferIds = useMemo(() => {
    const pending = new Set(["publisert","sendt","sendt_til_kunde","tilbud_sendt","utkast"]);
    return new Set(inquiries.filter(inquiry=>{
      const id=normalizeInquiryId(inquiry.id);
      const offer=caseCardWorkflow[String(id)]?.offer || offerOverview[String(id)];
      if (offer) return pending.has(String(offer.status||"").toLowerCase());
      return ["tilbud_sendt","venter_pa_tilbud"].includes(String(inquiry.status||"").toLowerCase());
    }).map(inquiry=>normalizeInquiryId(inquiry.id)));
  },[inquiries,caseCardWorkflow,offerOverview]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return inquiries.filter((inquiry) => {
      if (waitingOfferIds.has(normalizeInquiryId(inquiry.id))) return false;
      if (!q) return true;

      return [
        `#${inquiry.id}`,
        customerName(inquiry),
        fullAddress(inquiry),
        serviceLabel(inquiry.recommended_service),
        stageLabel(inquiry.stage),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [inquiries, searchQuery, waitingOfferIds]);

  const fieldInquiries = useMemo(
    () =>
      filteredInquiries.filter((inquiry) => {
        const status = (inquiry.status || "").toLowerCase();
        const stage = inquiry.stage || "";

        if (status === "avsluttet" || heldCoreInquiryIds.has(normalizeInquiryId(inquiry.id))) {
          return false;
        }

        return (
          FIELD_STAGES.has(stage) ||
          stage === "digital_befaring" ||
          status === "tildelt_prosjektansvarlig" ||
          [
            "kundeopplysninger_mottatt",
            "digital_befaring_tid_forslag",
            "digital_befaring_bekreftet",
            "pagaende",
            "planlagt",
            "venter_pa_tilbud",
            "tilbud_sendt",
            "tilbud_akseptert",
          ].includes(status)
        );
      }),
    [filteredInquiries, heldCoreInquiryIds]
  );


  const scheduledInquiries = useMemo(
    () =>
      inquiries
        .filter(
          (inquiry) =>
            String(inquiry.status || "").toLowerCase() !== "avsluttet" && !heldCoreInquiryIds.has(normalizeInquiryId(inquiry.id)) && !waitingOfferIds.has(normalizeInquiryId(inquiry.id))
        )
        .map((inquiry) => ({
          inquiry,
          booking: parseInquiryBooking(inquiry),
        }))
        .filter(
          (item): item is { inquiry: Inquiry; booking: Date } =>
            item.booking !== null
        )
        .sort((a, b) => a.booking.getTime() - b.booking.getTime()),
    [inquiries, heldCoreInquiryIds, waitingOfferIds]
  );


  const formatFieldScheduleDateTime = (
    schedule?: FieldSchedule | null
  ): string => {
    if (!schedule?.schedule_date) return "Tidspunkt ikke satt";

    const date = new Date(`${schedule.schedule_date}T12:00:00`);
    const dateLabel = Number.isNaN(date.getTime())
      ? schedule.schedule_date
      : date.toLocaleDateString("nb-NO", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });

    const time = schedule.start_time
      ? String(schedule.start_time).substring(0, 5)
      : "";

    return time ? `${dateLabel} kl. ${time}` : dateLabel;
  };

  const followupProgress = (inquiry: Inquiry) => {
    const cancellationSchedule = fieldScheduleOverview[normalizeInquiryId(inquiry.id).toString()];
    if (cancellationSchedule?.status === "avlyst" && String(cancellationSchedule.confirmation_note || "").includes("[KUNDEAVBESTILLING TELEFON")) {
      return { key: "customer_cancelled", label: "Avbestilt av kunde", subtitle: "Avbestilling registrert per telefon", accent: "slate" };
    }
    const inquiryId = normalizeInquiryId(inquiry.id);
    const schedule =
      fieldScheduleOverview[inquiryId.toString()] || null;
    // PM_ACCEPTED_FOLLOWUP_PRIORITY: Eldre avlyst feltbooking er ikke et avvist tilbud.
    const latestOffer = offerOverview[inquiryId.toString()] || null;
    if (
      String(latestOffer?.status || "").toLowerCase() === "akseptert" &&
      String(latestOffer?.offer_context || "").toLowerCase() === "followup" &&
      (!schedule || ["avlyst", "avvist"].includes(String(schedule.status || "").toLowerCase()))
    ) {
      return { key: "planning", label: "Tilbud akseptert", subtitle: "Arbeidsavtale under planlegging", accent: "amber" };
    }


    if (!schedule) return null;

    const scheduleStatus = String(schedule.status || "").toLowerCase();
    const service =
      schedule.service === "takkontroll"
        ? "Vedlikehold"
        : serviceLabel(schedule.service);

    if (
      scheduleStatus === "foreslatt" ||
      scheduleStatus === "foreslatt_av_prosjektleder"
    ) {
      return {
        key: "followup_waiting",
        label: "Venter på kundesvar",
        subtitle: `${service} foreslått`,
        accent: "amber",
      };
    }

    if (scheduleStatus === "foreslatt_av_kunde") {
      return {
        key: "followup_customer",
        label: "Svar fra kunde",
        subtitle: "Nytt tidspunkt foreslått",
        accent: "purple",
      };
    }

    if (scheduleStatus === "bekreftet") {
      return {
        key: "followup_confirmed",
        label:
          schedule.service === "takkontroll"
            ? "Vedlikehold bekreftet"
            : "Tidspunkt bekreftet",
        subtitle: formatFieldScheduleDateTime(schedule),
        accent: "emerald",
      };
    }

    if (scheduleStatus === "avvist" || scheduleStatus === "avlyst") {
      return {
        key: "followup_declined",
        label: "Kunden har takket nei",
        subtitle: "Videre oppfølging må avklares",
        accent: "red",
      };
    }

    if (scheduleStatus === "utsatt") {
      return {
        key: "followup_waiting",
        label: "Avtales senere",
        subtitle: "Kunden ønsker oppfølging senere",
        accent: "amber",
      };
    }

    return null;
  };

  const effectiveWorkflowStatus = (inquiry: Inquiry): string => {
    const inquiryId = normalizeInquiryId(inquiry.id);
    const rawStatus = String(inquiry.status || "").toLowerCase();
    const latestOffer = offerOverview[inquiryId.toString()] || null;
    const offerStatus = String(latestOffer?.status || "").toLowerCase();

    // En avsluttet sak skal aldri åpnes igjen av en eldre tilbudsstatus.
    if (rawStatus === "avsluttet") return "avsluttet";

    // Tilbudsstatus er autoritativ når digital befaring er endret til
    // videre feltoppfølging. Dermed kan en gammel inquiry-status ikke
    // sende prosjektlederen tilbake til digital befaring.
    if (offerStatus === "akseptert") return "tilbud_akseptert";
    if (offerStatus === "publisert") return "tilbud_sendt";
    if (offerStatus === "avvist") return "tilbud_avvist";
    if (offerStatus === "utlopt" && !confirmedBooking(inquiry)) return "tilbud_utlopt";

    return rawStatus;
  };

  // Bruk faktisk registrert tidspunkt fra saken eller eksisterende feltavtale.
  // Et tidsforslag regnes ikke som bekreftet avtale.
  const confirmedBooking = (inquiry: Inquiry): Date | null => {
    const saved = parseInquiryBooking(inquiry);
    if (saved) return saved;
    const schedule = fieldScheduleOverview[normalizeInquiryId(inquiry.id).toString()];
    if (!schedule?.schedule_date || !schedule.start_time) return null;
    if (!["bekreftet", "planlagt", "låst", "locked", "akseptert"].includes(
      String(schedule.status || "").toLowerCase()
    )) return null;
    const date = new Date(`${schedule.schedule_date}T${String(schedule.start_time).slice(0, 5)}:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const isPureDigitalWorkflow = (inquiry: Inquiry): boolean =>
    String(inquiry.stage || "").toLowerCase() === "digital_befaring" &&
    !inquiry.recommended_service &&
    !["tilbud_sendt", "tilbud_akseptert", "tilbud_avvist"].includes(
      effectiveWorkflowStatus(inquiry)
    );

  const inquiryProgress = (inquiry: Inquiry) => {
    const inquiryId = normalizeInquiryId(inquiry.id);
    const customerCancelled = fieldScheduleOverview[inquiryId.toString()];
    if (customerCancelled?.status === "avlyst" && String(customerCancelled.confirmation_note || "").includes("[KUNDEAVBESTILLING TELEFON")) {
      return { key: "customer_cancelled", label: "Avbestilt av kunde", subtitle: "Avbestilling registrert per telefon", accent: "slate" };
    }
    const reportForInquiry = reportOverview[inquiryId.toString()] || null;
    const reportStatus = reportForInquiry?.status;
    if (report2ApprovalStates[String(inquiryId)] === "awaiting_pm") {
      return { key: "report_approval", label: "Krever godkjenning", subtitle: "Rapport 2 venter på faglig kontroll", accent: "amber" };
    }
    if (approvalStates[String(inquiryId)] === "awaiting_pm") {
      return { key: "report_approval", label: "Krever godkjenning", subtitle: "Rapport 1 venter på faglig kontroll", accent: "amber" };
    }
    const status = effectiveWorkflowStatus(inquiry);
    const booking = parseInquiryBooking(inquiry);
    const now = new Date();
    const activeFollowup = followupProgress(inquiry);

    // Etter publisert rapport er videre oppfølging den operative statusen.
    if (reportStatus === "publisert" && activeFollowup) {
      return activeFollowup;
    }

    // Fullført sjekkliste er dokumentert feltkontroll, men ikke i seg selv
    // dokumentasjon på at hele oppdraget er formelt avsluttet.
    const completedChecklist = checklistOverview[inquiryId.toString()] || [];
    const checklistRegistered = completedChecklist.length > 0 &&
      completedChecklist.every((item) => Boolean(String(item.status || "").trim()));
    if (!reportStatus && checklistRegistered) {
      return {
        key: "field_documented",
        label: "Kontroll registrert",
        subtitle: "Kontrollpunkter utfylt – rapportstatus ikke bekreftet",
        accent: "cyan",
      };
    }

    // Rapportprogresjon har prioritet over gammel oppdragsstatus.
    // Et oppdrag skal derfor ikke bli stående som "Planlagt" når rapportarbeidet har startet.
    if (reportStatus === "publisert") {
      return {
        key: "report_done",
        label: "Rapport ferdig",
        subtitle: "Publisert til kunde",
        accent: "emerald",
      };
    }

    if (reportStatus === "godkjent") {
      return {
        key: "report_done",
        label: "Rapport ferdig",
        subtitle: "Godkjent av admin",
        accent: "emerald",
      };
    }

    if (
      reportStatus === "sendt_til_admin" ||
      reportStatus === "under_gjennomgang"
    ) {
      return {
        key: "report_review",
        label: "Til gjennomgang",
        subtitle:
          reportStatus === "under_gjennomgang"
            ? "Admin gjennomgår rapport"
            : "Sendt til admin",
        accent: "blue",
      };
    }

    if (
      reportStatus === "utkast" ||
      reportStatus === "returnert_til_prosjektansvarlig" ||
      inquiry.stage === "rapport_funn"
    ) {
      return {
        key: "report_progress",
        label: "Rapport pågår",
        subtitle:
          reportStatus === "returnert_til_prosjektansvarlig"
            ? "Returnert for korrigering"
            : "Rapport og funn",
        accent: "cyan",
      };
    }

    if (["utfort", "avsluttet"].includes(status)) {
      return {
        key: "completed",
        label: "Fullført",
        subtitle: "Ferdig sak",
        accent: "emerald",
      };
    }

    if (status === "venter_pa_tilbud") {
      return {
        key: "waiting",
        label: "Avventer admin",
        subtitle: "Tilbud skal utarbeides og sendes",
        accent: "purple",
      };
    }

    if (status === "tilbud_sendt") {
      return {
        key: "waiting",
        label: "Venter på kunde",
        subtitle: "Tilbud sendt",
        accent: "purple",
      };
    }

    if (status === "tilbud_utlopt") {
      return { key: "expired", label: "Tilbud utløpt", subtitle: "Avventer ny forespørsel fra kunden", accent: "slate" };
    }

    if (status === "tilbud_akseptert" && confirmedBooking(inquiry)) {
      return {
        key: "planned",
        label: "Planlagt",
        subtitle: formatBooking(confirmedBooking(inquiry)),
        accent: "emerald",
      };
    }

    if (status === "tilbud_akseptert") {
      return {
        key: "planning",
        label: "Planlegges",
        subtitle: "Tilbud akseptert",
        accent: "amber",
      };
    }

    if (
      booking &&
      sameDay(booking, now) &&
      ["planlagt", "pagaende"].includes(status)
    ) {
      return {
        key: "today",
        label: "Utføres i dag",
        subtitle: "Aktivt oppdrag",
        accent: "blue",
      };
    }

    if (status === "planlagt" && booking && booking.getTime() < now.getTime()) {
      return {
        key: "field_unverified",
        label: "Utførelse ikke bekreftet",
        subtitle: "Avtalt tidspunkt er passert; ingen gjennomføring dokumentert i tilgjengelige data",
        accent: "amber",
      };
    }

    if (status === "planlagt") {
      return {
        key: "planned",
        label: "Planlagt",
        subtitle: "Kommende oppdrag",
        accent: "emerald",
      };
    }

    return {
      key: "other",
      label: "Aktivt oppdrag",
      subtitle: stageLabel(inquiry.stage),
      accent: "slate",
    };
  };

  const progressNextAction = (inquiry: Inquiry, booking: Date | null): string => {
    const inquiryId = normalizeInquiryId(inquiry.id);
    const reportForInquiry = reportOverview[inquiryId.toString()] || null;
    if (report2ApprovalStates[String(inquiryId)] === "awaiting_pm") return "Godkjenn eller returner Rapport 2";
    if (approvalStates[String(inquiryId)] === "awaiting_pm") {
      return "Godkjenn eller returner Rapport 1";
    }
    // PM_ACCEPTED_FOLLOWUP_ACTION: Vis neste handling for gjeldende tilbud.
    const latestOffer = offerOverview[inquiryId.toString()] || null;
    const oldSchedule = fieldScheduleOverview[inquiryId.toString()] || null;
    if (
      String(latestOffer?.status || "").toLowerCase() === "akseptert" &&
      String(latestOffer?.offer_context || "").toLowerCase() === "followup" &&
      (!oldSchedule || ["avlyst", "avvist"].includes(String(oldSchedule.status || "").toLowerCase()))
    ) {
      const dateTaskOpen = coreTasks.some(task =>
        Number(task.inquiry_id) === inquiryId &&
        task.status === "open" &&
        task.title === "Arbeidsavtale: fastsett oppstartsdato"
      );
      return dateTaskOpen ? "Fastsett oppstartsdato for arbeidsavtalen" : "Følg opp arbeidsavtalen";
    }

    const schedule =
      fieldScheduleOverview[inquiryId.toString()] || null;
    const scheduleStatus = String(schedule?.status || "").toLowerCase();
    const actualProgress = inquiryProgress(inquiry);
    if (actualProgress.key === "field_documented") {
      return "Kontrollpunkter er registrert – kontroller rapportstatus";
    }
    if (actualProgress.key === "field_unverified") {
      return "Avklar om lekkasjesøket ble gjennomført";
    }

    if (reportForInquiry?.status === "publisert" && schedule) {
      const when = formatFieldScheduleDateTime(schedule);

      if (
        scheduleStatus === "foreslatt" ||
        scheduleStatus === "foreslatt_av_prosjektleder"
      ) {
        return schedule.service === "takkontroll"
          ? `Vedlikehold foreslått · ${when}`
          : `${serviceLabel(schedule.service)} foreslått · ${when}`;
      }

      if (scheduleStatus === "foreslatt_av_kunde") {
        const proposedDate = schedule.customer_proposed_date
          ? new Date(`${schedule.customer_proposed_date}T12:00:00`)
          : null;
        const proposedDateLabel =
          proposedDate && !Number.isNaN(proposedDate.getTime())
            ? proposedDate.toLocaleDateString("nb-NO", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })
            : schedule.customer_proposed_date || "ny dato";
        const proposedTime = schedule.customer_proposed_time
          ? String(schedule.customer_proposed_time).substring(0, 5)
          : "";

        return `Kunden foreslår ${proposedDateLabel}${
          proposedTime ? ` kl. ${proposedTime}` : ""
        } – krever svar`;
      }

      if (scheduleStatus === "bekreftet") {
        return schedule.service === "takkontroll"
          ? `Vedlikehold bekreftet · ${when}`
          : `${serviceLabel(schedule.service)} bekreftet · ${when}`;
      }

      if (scheduleStatus === "avvist" || scheduleStatus === "avlyst") {
        return "Kunden har takket nei – avklar eventuell videre oppfølging";
      }

      if (scheduleStatus === "utsatt") {
        return "Oppfølging er utsatt – avtal nytt tidspunkt senere";
      }
    }

    if (confirmedBooking(inquiry) &&
        ["tilbud_akseptert", "planlagt", "pagaende"].includes(effectiveWorkflowStatus(inquiry))) {
      return `${serviceLabel(fieldServiceForInquiry(inquiry)).toLowerCase()} er planlagt · ${formatBooking(confirmedBooking(inquiry))}`;
    }

    if (effectiveWorkflowStatus(inquiry) === "tilbud_utlopt") {
      return "Avventer forespørsel om nytt tidspunkt";
    }

    switch (reportForInquiry?.status) {
      case "utkast":
        return "Ferdigstill rapportutkastet";
      case "returnert_til_prosjektansvarlig":
        return "Korriger rapporten og send tilbake til admin";
      case "sendt_til_admin":
        return "Rapport sendt – venter på admin";
      case "under_gjennomgang":
        return "Rapporten er under admin-gjennomgang";
      case "godkjent":
        return "Rapport godkjent – klargjør publisering";
      case "publisert":
        return "Rapport publisert til kunde";
      default:
        return projectNextAction(
          { ...inquiry, status: effectiveWorkflowStatus(inquiry) },
          booking
        );
    }
  };

  const overviewGroups = useMemo(() => {
    const source = fieldInquiries.filter((inquiry) => {
      if (!overviewStatusFilter) return true;
      return inquiryProgress(inquiry).key === overviewStatusFilter;
    });

    const sortByBooking = (items: Inquiry[]) => [...items].sort((a, b) => {
      const aBooking = parseInquiryBooking(a);
      const bBooking = parseInquiryBooking(b);
      if (aBooking && bBooking) return aBooking.getTime() - bBooking.getTime();
      if (aBooking) return -1;
      if (bBooking) return 1;
      return normalizeInquiryId(a.id) - normalizeInquiryId(b.id);
    });

    const byKey = (key: string) =>
      sortByBooking(source.filter((inquiry) => inquiryProgress(inquiry).key === key));

    return [
      { key: "followup_customer", title: "Svar fra kunde", subtitle: "krever prosjektleders handling", accent: "purple", items: byKey("followup_customer") },
      { key: "followup_waiting", title: "Venter på kundesvar", subtitle: "videre oppfølging foreslått", accent: "amber", items: byKey("followup_waiting") },
      { key: "followup_confirmed", title: "Oppfølging bekreftet", subtitle: "avtalt med kunde", accent: "emerald", items: byKey("followup_confirmed") },
      { key: "followup_declined", title: "Kunde takket nei", subtitle: "må eventuelt avklares", accent: "red", items: byKey("followup_declined") },
      { key: "report_approval", title: "Rapporter til godkjenning", subtitle: "krever faglig beslutning", accent: "amber", items: byKey("report_approval") },
      { key: "report_progress", title: "Rapport pågår", subtitle: "rapport og funn", accent: "cyan", items: byKey("report_progress") },
      { key: "report_review", title: "Til gjennomgang", subtitle: "rapport sendt til admin", accent: "blue", items: byKey("report_review") },
      { key: "report_done", title: "Rapport ferdig", subtitle: "godkjent eller publisert", accent: "emerald", items: byKey("report_done") },
      { key: "today", title: "Utføres i dag", subtitle: "aktive oppdrag", accent: "blue", items: byKey("today") },
      { key: "planned", title: "Planlagt", subtitle: "kommende oppdrag", accent: "emerald", items: byKey("planned") },
      { key: "planning", title: "Planlegg oppdrag", subtitle: "tilbud akseptert", accent: "amber", items: byKey("planning") },
      { key: "waiting", title: "Venter på kunde", subtitle: "tilbud sendt", accent: "purple", items: byKey("waiting") },
      { key: "completed", title: "Fullført", subtitle: "ferdige saker", accent: "emerald", items: byKey("completed") },
      { key: "other", title: "Andre aktive oppdrag", subtitle: "digital befaring og oppfølging", accent: "slate", items: byKey("other") },
    ].filter((group) => group.items.length > 0);
  }, [
    fieldInquiries,
    overviewStatusFilter,
    reportOverview,
    approvalStates,
    report2ApprovalStates,
    offerOverview,
    fieldScheduleOverview,
  ]);

  const monthDays = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const first = new Date(year, month, 1);
    const mondayIndex = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayIndex);

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      return day;
    });
  }, [calendarCursor]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(calendarCursor);
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }, [calendarCursor]);

  const calendarTitle = useMemo(() => {
    if (calendarView === "dag") {
      return new Intl.DateTimeFormat("nb-NO", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(calendarCursor);
    }

    if (calendarView === "uke") {
      const start = startOfWeek(calendarCursor);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      return `${new Intl.DateTimeFormat("nb-NO", {
        day: "2-digit",
        month: "short",
      }).format(start)} – ${new Intl.DateTimeFormat("nb-NO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(end)}`;
    }

    return new Intl.DateTimeFormat("nb-NO", {
      month: "long",
      year: "numeric",
    }).format(calendarCursor);
  }, [calendarCursor, calendarView]);

  const moveCalendar = (direction: number) => {
    const next = new Date(calendarCursor);

    if (calendarView === "maaned") {
      next.setMonth(next.getMonth() + direction);
    } else if (calendarView === "uke") {
      next.setDate(next.getDate() + 7 * direction);
    } else {
      next.setDate(next.getDate() + direction);
    }

    setCalendarCursor(next);
  };

  const fetchStaffEmployees = async () => {
    try {
      const res = await fetch(apiUrl("/employees.php"));
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setStaffEmployees(data);
      }
    } catch (err) {
      console.error("Kunne ikke hente ansatte til teamplanlegging:", err);
    }
  };

  const updateTeamScheduleDraft = (
    inquiryId: number,
    patch: Partial<{
      date: string;
      startTime: string;
      endTime: string;
      comment: string;
    }>
  ) => {
    const key = inquiryId.toString();

    setTeamScheduleDrafts((current) => ({
      ...current,
      [key]: {
        date:
          current[key]?.date ??
          fieldScheduleOverview[key]?.schedule_date ??
          "",
        startTime:
          current[key]?.startTime ??
          (fieldScheduleOverview[key]?.start_time
            ? String(fieldScheduleOverview[key]?.start_time).substring(0, 5)
            : "09:00"),
        endTime:
          current[key]?.endTime ??
          (fieldScheduleOverview[key]?.end_time
            ? String(fieldScheduleOverview[key]?.end_time).substring(0, 5)
            : ""),
        comment:
          current[key]?.comment ??
          fieldScheduleOverview[key]?.comment ??
          "",
        ...patch,
      },
    }));
  };

  const assignTechnicianToInquiry = async (
    inquiry: Inquiry,
    employeeId: number
  ) => {
    const inquiryId = normalizeInquiryId(inquiry.id);
    if (!inquiryId || !employeeId) return;

    setTeamSavingId(`technician-${inquiryId}`);
    setTeamMessage("");
    setTeamError("");

    try {
      const res = await fetch(apiUrl("/inquiry_team.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          employee_id: employeeId,
          role: "Tekniker",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke tildele tekniker.");
      }

      const refreshed = await fetchTeamOverview([inquiry]);
      setTeamOverview((current) => ({
        ...current,
        ...refreshed,
      }));

      setTeamTechnicianDrafts((current) => ({
        ...current,
        [inquiryId.toString()]: employeeId.toString(),
      }));

      const selected = staffEmployees.find(
        (employee) => Number(employee.id) === employeeId
      );

      setTeamMessage(
        `${selected?.name || "Teknikeren"} er tildelt oppdrag #${inquiryId}.`
      );
    } catch (err) {
      setTeamError(
        err instanceof Error ? err.message : "Kunne ikke tildele tekniker."
      );
    } finally {
      setTeamSavingId(null);
    }
  };

  const saveTeamSchedule = async (inquiry: Inquiry) => {
    const inquiryId = normalizeInquiryId(inquiry.id);
    if (!inquiryId) return;

    const key = inquiryId.toString();
    const existingSchedule = fieldScheduleOverview[key] || null;
    const reportForInquiry = reportOverview[key] || null;
    const isFollowupPlanning =
      String(reportForInquiry?.status || "").toLowerCase() === "publisert";

    const draft = {
      date:
        teamScheduleDrafts[key]?.date ??
        existingSchedule?.schedule_date ??
        "",
      startTime:
        teamScheduleDrafts[key]?.startTime ??
        (existingSchedule?.start_time
          ? String(existingSchedule.start_time).substring(0, 5)
          : "09:00"),
      endTime:
        teamScheduleDrafts[key]?.endTime ??
        (existingSchedule?.end_time
          ? String(existingSchedule.end_time).substring(0, 5)
          : ""),
      comment:
        teamScheduleDrafts[key]?.comment ??
        existingSchedule?.comment ??
        "",
    };

    if (!draft.date) {
      setTeamError("Velg dato før du sender tidsforslaget.");
      return;
    }

    setTeamSavingId(`schedule-${inquiryId}`);
    setTeamMessage("");
    setTeamError("");

    try {
      const payload = {
        inquiry_id: inquiryId,
        service:
          existingSchedule?.service ||
          inquiry.recommended_service ||
          "service",
        schedule_date: draft.date,
        start_time: draft.startTime || "09:00",
        end_time: draft.endTime || null,
        comment: draft.comment,
        proposed_by_employee_id: previewEmployee?.id || null,
        proposed_by_name:
          previewEmployee?.name ||
          inquiry.assigned_to ||
          null,
      };

      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: existingSchedule?.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          existingSchedule?.id
            ? {
                id: existingSchedule.id,
                ...payload,
                action: "project_manager_propose_time",
              }
            : {
                ...payload,
                mode: isFollowupPlanning
                  ? "followup_proposal"
                  : "initial_proposal",
              }
        ),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke sende tidsforslaget."
        );
      }

      const nextSchedule = data.schedule || {
        ...(existingSchedule || {}),
        ...payload,
        status: "foreslatt_av_prosjektleder",
      };

      setFieldScheduleOverview((current) => ({
        ...current,
        [key]: nextSchedule,
      }));

      setTeamScheduleDrafts((current) => ({
        ...current,
        [key]: {
          date: nextSchedule.schedule_date || draft.date,
          startTime: nextSchedule.start_time
            ? String(nextSchedule.start_time).substring(0, 5)
            : draft.startTime,
          endTime: nextSchedule.end_time
            ? String(nextSchedule.end_time).substring(0, 5)
            : draft.endTime,
          comment: nextSchedule.comment ?? draft.comment,
        },
      }));

      setTeamMessage(
        `Tidsforslaget for oppdrag #${inquiryId} er sendt til kunden.`
      );

      await fetchInquiries();
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende tidsforslaget."
      );
    } finally {
      setTeamSavingId(null);
    }
  };

  const fetchTeamOverview = async (
    items: Inquiry[]
  ): Promise<Record<string, InquiryTeam>> => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        try {
          const res = await fetch(
            apiUrl(`/inquiry_team.php?inquiry_id=${normalizeInquiryId(inquiry.id)}`)
          );
          const data = await res.json();

          if (res.ok && data.success) {
            return [
              inquiry.id.toString(),
              {
                project_manager: data.project_manager || null,
                technician: data.technician || null,
              },
            ] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av team for oppdrag #${inquiry.id}:`,
            err
          );
        }

        return [
          inquiry.id.toString(),
          {
            project_manager: null,
            technician: null,
          },
        ] as const;
      })
    );

    return Object.fromEntries(entries);
  };

  const fetchReportOverview = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        try {
          const res = await fetch(
            `${API_BASE}/reports.php?inquiry_id=${normalizeInquiryId(inquiry.id)}`
          );
          const data = await res.json();

          if (res.ok && data.success) {
            return [inquiry.id.toString(), data.report || null] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av rapportstatus for oppdrag #${inquiry.id}:`,
            err
          );
        }

        return [inquiry.id.toString(), null] as const;
      })
    );

    setReportOverview(Object.fromEntries(entries));
  };

  // Legger til PM-sesjon kun for tilbudsoppslag.
  // Admin-forhåndsvisning bruker eksisterende admin-cookie.
  function pmOfferReadUrl(inquiryId: number, all = false): string {
    const params = new URLSearchParams({
      inquiry_id: String(inquiryId),
    });

    if (all) params.set("all", "1");

    return apiUrl(`/offers.php?${params.toString()}`);
  }
  function pmOfferReadOptions(): RequestInit {
    const token = onBackToAdmin
      ? null
      : window.localStorage.getItem("taklekkasjevakten_project_manager_session");

    return {
      credentials: "include",
      cache: "no-store",
      headers: token ? { "X-TLV-PM-Session": token } : {},
    };
  }
  const fetchOfferOverview = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        const inquiryId = normalizeInquiryId(inquiry.id);

        try {
          const res = await fetch(
            pmOfferReadUrl(inquiryId), pmOfferReadOptions()
          );
          const data = await res.json();

          if (res.ok && data.success) {
            const rows: FollowUpOffer[] = Array.isArray(data.offers)
              ? data.offers
              : data.offer
              ? [data.offer]
              : [];

            const latest =
              [...rows].sort(
                (a, b) => Number(b.id || 0) - Number(a.id || 0)
              )[0] || null;

            return [inquiryId.toString(), latest] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av tilbudsstatus for oppdrag #${inquiry.id}:`,
            err
          );
        }

        return [inquiryId.toString(), null] as const;
      })
    );

    setOfferOverview(Object.fromEntries(entries));
  };

  const fetchFollowUpOffer = async (inquiryId: number) => {
    if (!inquiryId) {
      setFollowUpOffer(null);
      return;
    }

    setLoadingFollowUpOffer(true);

    try {
      const res = await fetch(pmOfferReadUrl(inquiryId), pmOfferReadOptions());
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente videre oppfølging.");
      }

      const rows: FollowUpOffer[] = Array.isArray(data.offers)
        ? data.offers
        : data.offer
        ? [data.offer]
        : [];

      const latestFollowUp =
        [...rows]
          .filter(
            (offer) =>
              String(offer.offer_context || "").toLowerCase() === "followup"
          )
          .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))[0] || null;

      setFollowUpOffer(latestFollowUp);
    } catch (err) {
      console.error("Kunne ikke hente oppfølgingstilbud:", err);
      setFollowUpOffer(null);
    } finally {
      setLoadingFollowUpOffer(false);
    }
  };

  const fetchCaseCardWorkflow = async (items: Inquiry[]) => {
    const sessionToken = onBackToAdmin
      ? null
      : window.localStorage.getItem("taklekkasjevakten_project_manager_session");
    const entries = await Promise.all(items.map(async (inquiry) => {
      const id = normalizeInquiryId(inquiry.id);
      if (!id) return [String(id), { offer: null, proposal: null, scheduleChecked: false }] as const;

      // Offers must be read with all=1: a single latest/initial offer can hide
      // the accepted follow-up or fixed-price service remediation stage.
      let current: FollowUpOffer | null = null;
      try {
        const response = await fetch(pmOfferReadUrl(id, true), pmOfferReadOptions());
        const data = await response.json();
        if (response.ok && data.success) {
          const offers: FollowUpOffer[] = Array.isArray(data.offers)
            ? data.offers : data.offer ? [data.offer] : [];
          const byLatest = [...offers].sort((a, b) => Number(b.id) - Number(a.id));
          const relevant = (offer: FollowUpOffer) =>
            ["akseptert", "publisert", "sendt", "sendt_til_kunde", "tilbud_sendt"].includes(
              String(offer.status || "").toLowerCase()
            );
          current = byLatest.find((offer) =>
            String(offer.offer_context || "").toLowerCase() === "followup" && relevant(offer)
          ) || byLatest.find((offer) =>
            String(offer.service || "").toLowerCase() === "service" &&
            String(offer.pricing_mode || "").toLowerCase() === "fixed" && relevant(offer)
          ) || null;
        }
      } catch {
        // Missing offers must not be misrepresented as an accepted agreement.
      }

      let proposal: CaseCardScheduleProposal | null = null;
      let scheduleChecked = false;
      if (current && String(current.status || "").toLowerCase() === "akseptert") {
        try {
          const isAdmin = Boolean(onBackToAdmin);
          const response = await fetch(apiUrl(isAdmin
            ? "/admin_agreement_schedule_read.php"
            : "/project_manager_agreement_schedule.php"), {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(isAdmin
              ? { inquiry_id: id }
              : { action: "list", inquiry_id: id, session_token: sessionToken }),
          });
          const data = await response.json();
          if (response.ok && data.success && Array.isArray(data.proposals)) {
            scheduleChecked = true;
            const rows = (data.proposals as CaseCardScheduleProposal[])
              .sort((a, b) => Number(b.id) - Number(a.id));
            const offerNumber = String(current.offer_number || "").trim();
            // Project-manager API includes Core offer_number. Admin endpoint
            // does not yet include it; only use an unambiguous single row.
            proposal = isAdmin
              ? rows.length === 1 ? rows[0] : null
              : offerNumber ? rows.find((row) => String(row.offer_number || "") === offerNumber) || null : null;
          }
        } catch {
          // Do not guess that customer approval is pending when data is missing.
        }
      }
      return [String(id), { offer: current, proposal, scheduleChecked }] as const;
    }));
    setCaseCardWorkflow(Object.fromEntries(entries));
  };

  const fetchFieldScheduleOverview = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        const inquiryId = normalizeInquiryId(inquiry.id);

        try {
          const res = await fetch(
            apiUrl(`/field_schedule.php?inquiry_id=${inquiryId}`)
          );
          const data = await res.json();

          if (res.ok && data.success) {
            return [
              inquiryId.toString(),
              data.schedule || null,
            ] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av videre oppfølging for oppdrag #${inquiry.id}:`,
            err
          );
        }

        return [inquiryId.toString(), null] as const;
      })
    );

    setFieldScheduleOverview(Object.fromEntries(entries));
  };

  const fetchChecklistOverview = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        const inquiryId = normalizeInquiryId(inquiry.id);

        if (
          inquiry.stage === "digital_befaring" ||
          inquiry.recommended_service === "service"
        ) {
          return [inquiryId.toString(), []] as const;
        }

        try {
          const res = await fetch(
            apiUrl(`/checklists.php?inquiry_id=${inquiryId}`)
          );
          const data = await res.json();

          if (res.ok && data.success) {
            return [
              inquiryId.toString(),
              Array.isArray(data.checklists) ? data.checklists : [],
            ] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av sjekkliste for oppdrag #${inquiryId}:`,
            err
          );
        }

        return [inquiryId.toString(), []] as const;
      })
    );

    setChecklistOverview(Object.fromEntries(entries));
  };

  const fetchDocumentOverview = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inquiry) => {
        const inquiryId = normalizeInquiryId(inquiry.id);

        try {
          const res = await fetch(
            apiUrl(`/photos.php?inquiry_id=${inquiryId}`)
          );
          const data = await res.json();

          if (res.ok && data.success) {
            const photos = Array.isArray(data.photos) ? data.photos : [];
            return [inquiryId.toString(), photos.length] as const;
          }
        } catch (err) {
          console.error(
            `Feil ved henting av dokumentasjon for oppdrag #${inquiryId}:`,
            err
          );
        }

        return [inquiryId.toString(), 0] as const;
      })
    );

    setDocumentOverview(Object.fromEntries(entries));
  };

  const fetchUnreadMessageCount = async (items: Inquiry[]) => {
    if (!Array.isArray(items) || items.length === 0) {
      setUnreadMessageCount(0);
      setUnansweredCustomerMessages([]);
      return;
    }

    try {
      const results = await Promise.all(
        items.map(async (inquiry) => {
          const inquiryId = normalizeInquiryId(inquiry.id);
          if (!inquiryId) return { unread: 0, unanswered: [] as Array<{ inquiryId: number; threadId: number; oldestAt: string; count: number }> };

          try {
            const res = await messagesRequest(
              apiUrl(`/messages.php?inquiry_id=${inquiryId}`)
            );
            const data = await res.json();

            if (!res.ok || !data.success || !Array.isArray(data.messages)) {
              return { unread: 0, unanswered: [] as Array<{ inquiryId: number; threadId: number; oldestAt: string; count: number }> };
            }

            // A reply closes only the same thread, not another conversation in the case.
            const visible = data.messages.filter(
              (message: any) => !Boolean(Number(message.is_internal))
            );
            const lastReplyByThread = new Map<number, number>();
            for (const message of visible) {
              const threadId = Number(message.thread_id) || 0;
              if (!threadId) continue;
              if ((message.sender_type === "project_manager" || message.sender_type === "admin") &&
                  message.recipient_type === "customer") {
                lastReplyByThread.set(threadId, Math.max(lastReplyByThread.get(threadId) || 0, Number(message.id) || 0));
              }
            }
            const pendingByThread = new Map<number, Array<any>>();
            for (const message of visible) {
              const threadId = Number(message.thread_id) || 0;
              if (threadId && message.sender_type === "customer" &&
                  message.recipient_type === "project_manager" &&
                  isActiveCustomerMessageNotification(message) &&
                  Number(message.id) > (lastReplyByThread.get(threadId) || 0)) {
                pendingByThread.set(threadId, [...(pendingByThread.get(threadId) || []), message]);
              }
            }
            const unread = visible.filter(
              (message: any) => message.sender_type === "customer" &&
                message.recipient_type === "project_manager" &&
                isActiveCustomerMessageNotification(message) && !message.read_at
            ).length;
            return {
              unread,
              unanswered: [...pendingByThread.entries()].map(([threadId, pending]) => ({
                inquiryId,
                threadId,
                count: pending.length,
                oldestAt: String(pending[0]?.created_at || ""),
              })),
            };
          } catch {
            return { unread: 0, unanswered: [] as Array<{ inquiryId: number; threadId: number; oldestAt: string; count: number }> };
          }
        })
      );

      setUnreadMessageCount(results.reduce((sum, item) => sum + item.unread, 0));
      setUnansweredCustomerMessages(
        results.flatMap((item) => item.unanswered)
      );
    } catch (err) {
      console.error("Kunne ikke hente uleste kundemeldinger:", err);
    }
  };

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    setInquiryError("");

    try {
      const res = await fetch(apiUrl("/inquiries.php"));
      const data = await res.json();

      if (!res.ok || !Array.isArray(data)) {
        throw new Error(data?.message || "Kunne ikke hente oppdrag.");
      }

      const allInquiries = data as Inquiry[];
      const teams = await fetchTeamOverview(allInquiries);
      setTeamOverview(teams);

      const employeeId = previewEmployee?.id
        ? Number(previewEmployee.id)
        : null;

      const candidateInquiries = employeeId
        ? allInquiries.filter((inquiry) => {
            const manager =
              teams[inquiry.id.toString()]?.project_manager;

            const teamManagerId = Number(manager?.employee_id || 0);
            const inquiryManagerId = Number(
              inquiry.assigned_project_manager_id || 0
            );

            const assignedName = String(
              inquiry.assigned_to || ""
            ).trim().toLowerCase();

            const previewName = String(
              previewEmployee?.name || ""
            ).trim().toLowerCase();

            return (
              teamManagerId === employeeId ||
              inquiryManagerId === employeeId ||
              Boolean(
                assignedName &&
                previewName &&
                assignedName === previewName
              )
            );
          })
        : allInquiries;

      // Core is authoritative for completed/closed/stopped cases.
      const ids = candidateInquiries.map(item => normalizeInquiryId(item.id)).filter(id => id > 0);
      const statusRows: Array<{ inquiry_id: number; status: string }> = [];
      if (ids.length) {
        const adminPreview = Boolean(onBackToAdmin);
        const token = adminPreview ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session");
        if (!adminPreview && !token) throw new Error("Prosjektlederinnlogging kreves for å hente saksstatus.");
        if (adminPreview) {
          const response = await fetch(apiUrl("/admin_core_case_status.php"), {credentials:"include",cache:"no-store"});
          const result = await response.json();
          if (!response.ok || result.success !== true || !Array.isArray(result.cases)) throw new Error("Kunne ikke bekrefte saksstatus fra Core.");
          statusRows.push(...result.cases);
        } else {
          for (let offset=0; offset<ids.length; offset+=100) {
            const response = await fetch(apiUrl("/project_manager_core_case_status.php"), {
              method:"POST", credentials:"include", cache:"no-store", headers:{"Content-Type":"application/json"},
              body:JSON.stringify({session_token:token,inquiry_ids:ids.slice(offset,offset+100)})
            });
            const result = await response.json();
            if (!response.ok || result.success !== true || !Array.isArray(result.cases)) throw new Error("Kunne ikke bekrefte saksstatus fra Core.");
            statusRows.push(...result.cases);
          }
        }
      }
      const statusById = new Map(statusRows.map(row=>[Number(row.inquiry_id),String(row.status)]));
      const closedIds = new Set<number>();
      const assignedInquiries = candidateInquiries.filter(item => {
        const id = normalizeInquiryId(item.id);
        const status = statusById.get(id);
        const closed = status ? ["completed","closed","stopped"].includes(status) : String(item.status || "").toLowerCase()==="avsluttet";
        if (closed) closedIds.add(id);
        return !closed;
      });
      setHeldCoreInquiryIds(new Set(assignedInquiries.filter(item=>statusById.get(normalizeInquiryId(item.id))==="on_hold").map(item=>normalizeInquiryId(item.id))));
      setClosedCoreInquiryIds(closedIds);
      setInquiries(assignedInquiries);
      await Promise.all([
        fetchReportOverview(assignedInquiries),
        fetchOfferOverview(assignedInquiries),
        fetchCaseCardWorkflow(assignedInquiries),
        fetchFieldScheduleOverview(assignedInquiries),
        fetchChecklistOverview(assignedInquiries),
        fetchDocumentOverview(assignedInquiries),
        fetchUnreadMessageCount(assignedInquiries),
      ]);

      if (assignedInquiries.length > 0) {
        const activeStillVisible = assignedInquiries.some(
          (item) =>
            normalizeInquiryId(item.id) === activeInquiryId
        );

        if (!activeStillVisible) {
          const firstField =
            assignedInquiries.find((item) =>
              FIELD_STAGES.has(item.stage || "")
            ) || assignedInquiries[0];

          setActiveInquiryId(
            normalizeInquiryId(firstField.id)
          );
        }
      } else {
        setActiveInquiryId(null);
      }
    } catch (err) {
      setInquiryError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente oppdrag."
      );
    } finally {
      setLoadingInquiries(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
    fetchStaffEmployees();
    const refreshOnFocus = () => { void fetchInquiries(); };
    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, [previewEmployee?.id]);

  const yesNoLabel = (value: unknown) => {
    if (value === 1 || value === true || value === "1" || value === "true") {
      return "Ja";
    }
    if (value === 0 || value === false || value === "0" || value === "false") {
      return "Nei";
    }
    return "Ikke oppgitt";
  };

  const formatSimpleDate = (value?: string | null) => {
    if (!value) return "Ikke oppgitt";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat("nb-NO", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(date);
  };

  const filesForPreinspectionCategory = (category: string) =>
    preinspectionFiles.filter((file) => file.category === category);

  const fetchDigitalInspectionSlots = async (inquiryId: number) => {
    setLoadingDigitalSlots(true);
    setDigitalSlotsError("");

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

      setDigitalInspectionSlots(slots);

      const proposed = slots.filter(
        (slot) => slot.status === "foreslatt"
      );

      if (proposed.length >= 3) {
        const nextDrafts = proposed.slice(0, 3).map((slot) => ({
          date: slot.slot_date || "",
          start_time: String(slot.start_time || "").substring(0, 5),
          end_time: slot.end_time
            ? String(slot.end_time).substring(0, 5)
            : "",
          note: slot.note || "",
        }));

        setDigitalSlotDrafts(nextDrafts);
        setSelectedDigitalSlotKeys(nextDrafts.map(digitalSlotKey));
      } else if (!slots.some((slot) => slot.status === "valgt")) {
        const nextDrafts = generateDigitalInspectionSlotDrafts(4);
        setDigitalSlotDrafts(nextDrafts);
        setSelectedDigitalSlotKeys(nextDrafts.map(digitalSlotKey));
      }
    } catch (err) {
      setDigitalSlotsError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente foreslåtte tidspunkt."
      );
    } finally {
      setLoadingDigitalSlots(false);
    }
  };

  const generateDigitalInspectionSlotDrafts = (
    count: number = 4
  ): DigitalSlotDraft[] => {
    const result: DigitalSlotDraft[] = [];
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);

    // Digital befaring: tirsdag og fredag kl. 09:00.
    // Vi starter fra neste kalenderdag slik at prosjektansvarlig alltid
    // foreslår fremtidige tidspunkt.
    cursor.setDate(cursor.getDate() + 1);

    while (result.length < count) {
      const day = cursor.getDay();

      if (day === 2 || day === 5) {
        const year = cursor.getFullYear();
        const month = String(cursor.getMonth() + 1).padStart(2, "0");
        const date = String(cursor.getDate()).padStart(2, "0");

        result.push({
          date: `${year}-${month}-${date}`,
          start_time: "09:00",
          end_time: "09:30",
          note: "",
        });
      }

      cursor.setDate(cursor.getDate() + 1);
    }

    return result;
  };

  const digitalSlotKey = (slot: DigitalSlotDraft) =>
    `${slot.date}|${slot.start_time}`;

  const resetDigitalSlotDrafts = () => {
    const next = generateDigitalInspectionSlotDrafts(4);
    setDigitalSlotDrafts(next);
    setSelectedDigitalSlotKeys(next.map(digitalSlotKey));
    setDigitalSlotsError("");
    setDigitalSlotsMessage("");
  };

  const toggleDigitalSlot = (slot: DigitalSlotDraft) => {
    const key = digitalSlotKey(slot);

    setSelectedDigitalSlotKeys((prev) => {
      if (prev.includes(key)) {
        if (prev.length <= 3) {
          setDigitalSlotsError("Minst 3 tidspunkt må være valgt.");
          return prev;
        }

        setDigitalSlotsError("");
        return prev.filter((item) => item !== key);
      }

      setDigitalSlotsError("");
      return [...prev, key];
    });
  };

  const saveDigitalInspectionSlots = async () => {
    if (!activeInquiryId) return;

    const completed = digitalSlotDrafts.filter(
      (slot) =>
        slot.date &&
        slot.start_time &&
        selectedDigitalSlotKeys.includes(digitalSlotKey(slot))
    );

    if (completed.length < 3 || completed.length > 4) {
      setDigitalSlotsError(
        "Legg inn 3 eller 4 komplette tidspunkt."
      );
      return;
    }

    setSavingDigitalSlots(true);
    setDigitalSlotsError("");
    setDigitalSlotsMessage("");

    try {
      const res = await fetch(
        apiUrl("/digital_inspection_slots.php"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiry_id: activeInquiryId,
            slots: completed.map((slot) => ({
              date: slot.date,
              start_time: slot.start_time,
              end_time: slot.end_time || null,
              note: slot.note,
            })),
            proposed_by_employee_id: previewEmployee?.id || null,
            proposed_by_name:
              previewEmployee?.name ||
              activeInquiry?.assigned_to ||
              null,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke sende tidspunkt til kunden."
        );
      }

      setDigitalInspectionSlots(
        Array.isArray(data.slots) ? data.slots : []
      );
      setDigitalSlotsMessage(
        "3–4 tidspunkt er sendt til kunden for valg."
      );

      await fetchInquiries();
    } catch (err) {
      setDigitalSlotsError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende tidspunkt til kunden."
      );
    } finally {
      setSavingDigitalSlots(false);
    }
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
          data.message || "Kunne ikke hente kundeopplysningene."
        );
      }

      setPreinspection(data.preinspection || null);
      setPreinspectionFiles(Array.isArray(data.files) ? data.files : []);
    } catch (err) {
      setPreinspection(null);
      setPreinspectionFiles([]);
      setPreinspectionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente kundeopplysningene."
      );
    } finally {
      setLoadingPreinspection(false);
    }
  };

  const formatBookingSlotDate = (value: string): string => {
    const date = new Date(`${value}T12:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("nb-NO", {
      weekday: "long",
      day: "numeric",
      month: "short",
    }).format(date);
  };

  const chooseSuggestedBookingSlot = (slot: BookingSlot) => {
    setScheduleDate(slot.slot_date || "");
    setScheduleStartTime(
      slot.start_time ? String(slot.start_time).substring(0, 5) : "09:00"
    );
    setScheduleEndTime(
      slot.end_time ? String(slot.end_time).substring(0, 5) : ""
    );
    setStandardOfferError("");
    setFieldScheduleError("");
  };

  const fetchSuggestedBookingSlots = async (
    inquiry: Inquiry | null = activeInquiry
  ) => {
    const service = fieldServiceForInquiry(inquiry);

    // booking_slots.php har per i dag fast automatisk regel for lekkasjesøk.
    // Takkontroll og service har ikke fast regel og beholder derfor manuell fallback.
    if (service !== "lekkasjesok" && service !== "service") {
      setSuggestedBookingSlots([]);
      setSuggestedBookingSlotsError("");
      return;
    }

    setLoadingSuggestedBookingSlots(true);
    setSuggestedBookingSlotsError("");

    try {
      const from = new Date();
      from.setHours(12, 0, 0, 0);
      from.setDate(from.getDate() + 1);
const earliestDate = new Date(2026, 9, 28);
if (from < earliestDate) {
  from.setTime(earliestDate.getTime());
}

      const to = new Date(from);
      to.setDate(to.getDate() + 45);

      const toIsoDate = (date: Date) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
          date.getDate()
        ).padStart(2, "0")}`;

      const res = await fetch(
        apiUrl(
          `/booking_slots.php?service=${encodeURIComponent(
            service
          )}&date_from=${toIsoDate(from)}&date_to=${toIsoDate(to)}`
        )
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke hente automatiske tidsforslag."
        );
      }

      const slots: BookingSlot[] = Array.isArray(data.slots)
        ? data.slots
            .filter(
              (slot: BookingSlot) =>
                slot?.slot_date &&
                slot?.start_time &&
                slot.available !== false
            )
            .slice(0, 3)
        : [];

      setSuggestedBookingSlots(slots);

      // Hvis saken ikke allerede har et tidsforslag, velg første ledige tid automatisk.
      if (
        slots.length > 0 &&
        !fieldSchedule?.id &&
        !inquiry?.booking_date
      ) {
        chooseSuggestedBookingSlot(slots[0]);
      }
    } catch (err) {
      setSuggestedBookingSlots([]);
      setSuggestedBookingSlotsError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente automatiske tidsforslag."
      );
    } finally {
      setLoadingSuggestedBookingSlots(false);
    }
  };

  const fetchFieldSchedule = async (inquiryId: number) => {
    setLoadingFieldSchedule(true);
    setFieldScheduleError("");

    try {
      const res = await fetch(
        apiUrl(`/field_schedule.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke hente planlagt lekkasjesøk."
        );
      }

      const schedule: FieldSchedule | null = data.schedule || null;
      setFieldSchedule(schedule);

      if (schedule) {
        setScheduleDate(schedule.schedule_date || "");
        setScheduleStartTime(
          String(schedule.start_time || "09:00").substring(0, 5)
        );
        setScheduleEndTime(
          schedule.end_time
            ? String(schedule.end_time).substring(0, 5)
            : ""
        );
        setScheduleComment(schedule.comment || "");
      } else if (activeInquiry) {
        setScheduleDate(activeInquiry.booking_date || "");
        setScheduleStartTime(
          activeInquiry.booking_time
            ? String(activeInquiry.booking_time).substring(0, 5)
            : "09:00"
        );
        setScheduleEndTime("");
        setScheduleComment("");
      }
    } catch (err) {
      setFieldSchedule(null);
      setFieldScheduleError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente planlagt feltarbeid."
      );
    } finally {
      setLoadingFieldSchedule(false);
    }
  };

  const saveFieldSchedule = async () => {
    if (!activeInquiryId || !activeInquiry) return;

    // Behold en lokal non-null referanse gjennom hele async-funksjonen.
    // TypeScript kan ellers ikke garantere at state-verdien fortsatt er satt
    // etter await-grenser.
    const inquiry = activeInquiry;

    if (!scheduleDate || !scheduleStartTime) {
      setFieldScheduleError("Velg dato og starttid.");
      return;
    }

    setSavingFieldSchedule(true);
    setFieldScheduleError("");
    setFieldScheduleMessage("");

    try {
      const isExisting = Boolean(fieldSchedule?.id);

      // Ved akseptert oppfølgingstilbud må tjenesten hentes fra selve tilbudet.
      // inquiry.recommended_service kan fortsatt peke på den opprinnelige saken.
      let followupOffer: any = null;

      if (
        String(inquiry.status || "").toLowerCase() === "tilbud_akseptert"
      ) {
        try {
          const offerRes = await fetch(
            pmOfferReadUrl(activeInquiryId), pmOfferReadOptions()
          );
          const offerData = await offerRes.json();

          const offerRows = Array.isArray(offerData?.offers)
            ? offerData.offers
            : offerData?.offer
            ? [offerData.offer]
            : [];

          followupOffer =
            [...offerRows]
              .sort((a: any, b: any) => Number(b?.id || 0) - Number(a?.id || 0))
              .find(
                (item: any) =>
                  item?.status === "akseptert" &&
                  item?.offer_context === "followup"
              ) || null;
        } catch {
          followupOffer = null;
        }
      }

      const isFollowupPlanning =
        Boolean(followupOffer) ||
        Boolean(
          fieldSchedule?.id &&
            ["foreslatt", "foreslatt_av_prosjektleder", "foreslatt_av_kunde"].includes(
              String(fieldSchedule.status || "")
            )
        );

      const selectedService =
        fieldSchedule?.service ||
        followupOffer?.service ||
        fieldServiceForInquiry(inquiry) ||
        "service";

      const commonPayload = {
        inquiry_id: activeInquiryId,
        service: selectedService,
        schedule_date: scheduleDate,
        start_time: scheduleStartTime,
        end_time: scheduleEndTime || null,
        comment: scheduleComment,
        proposed_by_employee_id: previewEmployee?.id || null,
        proposed_by_name:
          previewEmployee?.name ||
          inquiry.assigned_to ||
          null,
      };

      const request =
        isExisting
          ? {
              method: "PUT",
              body: {
                id: fieldSchedule?.id,
                ...commonPayload,
                action: "project_manager_propose_time",
              },
            }
          : {
              method: "POST",
              body: {
                ...commonPayload,
                mode: isFollowupPlanning
                  ? "followup_proposal"
                  : "initial_proposal",
              },
            };

      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: request.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request.body),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke planlegge feltoppdraget."
        );
      }

      if (data.schedule) {
        setFieldSchedule(data.schedule);
        setScheduleDate(data.schedule.schedule_date || scheduleDate);
        setScheduleStartTime(
          data.schedule.start_time
            ? String(data.schedule.start_time).substring(0, 5)
            : scheduleStartTime
        );
      }

      setFieldScheduleMessage(
        data.message || "Forslag til tidspunkt er sendt til kunden."
      );

      setEditingFieldSchedule(false);
      await fetchInquiries();
      await fetchFieldSchedule(activeInquiryId);
    } catch (err) {
      setFieldScheduleError(
        err instanceof Error
          ? err.message
          : "Kunne ikke planlegge feltoppdraget."
      );
    } finally {
      setSavingFieldSchedule(false);
    }
  };

  const sendStandardOfferAndTime = async () => {
    if (!activeInquiryId || !activeInquiry) return;

    const inquiry = activeInquiry;
    const service = fieldServiceForInquiry(inquiry);

    if (!service) {
      setStandardOfferError(
        "Denne tjenesten kan ikke sendes med standard pris- og tidsflyten ennå."
      );
      return;
    }

    const template = getStandardServiceOfferTemplate(service);

    if (!template) {
      setStandardOfferError("Fant ikke standardmalen for valgt tjeneste.");
      return;
    }

    if (!scheduleDate || !scheduleStartTime) {
      setStandardOfferError("Velg dato og starttid før du sender til kunden.");
      return;
    }

    setSendingStandardOffer(true);
    setStandardOfferError("");
    setStandardOfferMessage("");
    setFieldScheduleError("");
    setFieldScheduleMessage("");

    try {
      let publishedOffer: any = null;
      let publishedNow = false;

      const allOffersRes = await fetch(
        pmOfferReadUrl(activeInquiryId, true),
        pmOfferReadOptions()
      );
      const allOffersData = await allOffersRes.json();

      const offerRows: any[] =
        allOffersRes.ok && allOffersData?.success && Array.isArray(allOffersData.offers)
          ? allOffersData.offers
          : [];

      const existingInitialOffer =
        [...offerRows]
          .filter(
            (item) =>
              String(item?.offer_context || "initial").toLowerCase() !== "followup" &&
              String(item?.service || "").toLowerCase() === service
          )
          .sort((a, b) => Number(b?.id || 0) - Number(a?.id || 0))[0] || null;

      if (
        existingInitialOffer &&
        ["publisert", "akseptert"].includes(
          String(existingInitialOffer.status || "").toLowerCase()
        )
      ) {
        publishedOffer = existingInitialOffer;
      } else if (
        existingInitialOffer &&
        String(existingInitialOffer.status || "").toLowerCase() === "utkast"
      ) {
        const publishRes = await fetch(apiUrl("/offers.php"), {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: existingInitialOffer.id,
            ...buildStandardOfferPayload(
              activeInquiryId,
              service,
              previewEmployee?.name || inquiry.assigned_to || "Prosjektansvarlig",
              false
            ),
            publish: true,
            session_token: onBackToAdmin ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session"),
          }),
        });

        const publishData = await publishRes.json();

        if (!publishRes.ok || !publishData.success || !publishData.offer) {
          throw new Error(
            publishData.message || "Kunne ikke publisere standardtilbudet."
          );
        }

        publishedOffer = publishData.offer;
        publishedNow = true;
      } else {
        const createRes = await fetch(apiUrl("/offers.php"), {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...buildStandardOfferPayload(
              activeInquiryId,
              service,
              previewEmployee?.name || inquiry.assigned_to || "Prosjektansvarlig",
              true
            ),
            session_token: onBackToAdmin ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session"),
          }),
        });

        const createData = await createRes.json();

        if (!createRes.ok || !createData.success || !createData.offer) {
          throw new Error(
            createData.message || "Kunne ikke opprette standardtilbudet."
          );
        }

        publishedOffer = createData.offer;
        publishedNow = true;
      }

      const inquiryRes = await fetch(apiUrl("/inquiries.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeInquiryId,
          recommended_service: service,
          stage: "utfonring_felt",
          ...(String(inquiry.status || "").toLowerCase() !== "tilbud_akseptert"
            ? { status: "tilbud_sendt" }
            : {}),
        }),
      });

      const inquiryData = await inquiryRes.json();

      if (!inquiryRes.ok || !inquiryData.success) {
        throw new Error(
          inquiryData.message ||
            "Tilbudet ble opprettet, men saken kunne ikke oppdateres."
        );
      }

      const schedulePayload = {
        inquiry_id: activeInquiryId,
        service,
        schedule_date: scheduleDate,
        start_time: scheduleStartTime,
        end_time: scheduleEndTime || null,
        comment: scheduleComment,
        proposed_by_employee_id: previewEmployee?.id || null,
        proposed_by_name:
          previewEmployee?.name ||
          inquiry.assigned_to ||
          null,
      };

      const scheduleRes = await fetch(apiUrl("/field_schedule.php"), {
        method: fieldSchedule?.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          fieldSchedule?.id
            ? {
                id: fieldSchedule.id,
                ...schedulePayload,
                action: "project_manager_propose_time",
              }
            : {
                ...schedulePayload,
                mode: "initial_proposal",
              }
        ),
      });

      const scheduleData = await scheduleRes.json();

      if (!scheduleRes.ok || !scheduleData.success) {
        throw new Error(
          scheduleData.message ||
            "Standardtilbudet er sendt, men tidspunktet kunne ikke sendes."
        );
      }

      if (scheduleData.schedule) {
        setFieldSchedule(scheduleData.schedule);
        setScheduleDate(scheduleData.schedule.schedule_date || scheduleDate);
        setScheduleStartTime(
          scheduleData.schedule.start_time
            ? String(scheduleData.schedule.start_time).substring(0, 5)
            : scheduleStartTime
        );
      }

      let notificationWarning = "";

      if (publishedNow && publishedOffer?.id) {
        try {
          const notifyRes = await fetch(apiUrl("/send_offer_notifications.php"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              inquiry_id: activeInquiryId,
              offer_id: Number(publishedOffer.id),
            }),
          });

          const notifyData = await notifyRes.json();

          if (!notifyRes.ok || !notifyData.success) {
            notificationWarning =
              " Tilbud og tidspunkt ligger i kundeportalen, men én eller flere tilbudsvarslinger feilet.";
          }
        } catch {
          notificationWarning =
            " Tilbud og tidspunkt ligger i kundeportalen, men tilbudsvarslingen kunne ikke bekreftes.";
        }
      }

      setStandardOfferMessage(
        `Standardpris og foreslått tidspunkt er sendt til kunden.${notificationWarning}`
      );

      setOfferOverview((current) => ({
        ...current,
        [activeInquiryId.toString()]: publishedOffer,
      }));

      await fetchInquiries();
      await fetchFieldSchedule(activeInquiryId);
    } catch (err) {
      setStandardOfferError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende standardpris og tidspunkt."
      );
    } finally {
      setSendingStandardOffer(false);
    }
  };


  const respondToFieldSchedule = async (
    action: "project_manager_accept_customer_time"
  ) => {
    if (!fieldSchedule?.id || !activeInquiryId) return;

    setSavingFieldSchedule(true);
    setFieldScheduleError("");
    setFieldScheduleMessage("");

    try {
      const payload: Record<string, unknown> = {
        id: fieldSchedule.id,
        inquiry_id: activeInquiryId,
        action,
        confirmed_by_employee_id: previewEmployee?.id || null,
        confirmed_by_name:
          previewEmployee?.name ||
          activeInquiry?.assigned_to ||
          null,
      };

      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke oppdatere planleggingen."
        );
      }

      if (data.schedule) {
        setFieldSchedule(data.schedule);
        setScheduleDate(data.schedule.schedule_date || "");
        setScheduleStartTime(
          data.schedule.start_time
            ? String(data.schedule.start_time).substring(0, 5)
            : "09:00"
        );
      }

      setFieldScheduleMessage(data.message || "Planleggingen er oppdatert.");
      setEditingFieldSchedule(false);
      await fetchInquiries();
      await fetchFieldSchedule(activeInquiryId);
    } catch (err) {
      setFieldScheduleError(
        err instanceof Error
          ? err.message
          : "Kunne ikke oppdatere planleggingen."
      );
    } finally {
      setSavingFieldSchedule(false);
    }
  };


  const fetchChecklistSummary = async (inquiryId: number) => {
    setLoadingChecklistSummary(true);

    try {
      const res = await fetch(
        apiUrl(`/checklists.php?inquiry_id=${inquiryId}`)
      );
      const data = await res.json();

      if (res.ok && data.success) {
        setChecklistRows(
          Array.isArray(data.checklists) ? data.checklists : []
        );
      } else {
        setChecklistRows([]);
      }
    } catch {
      setChecklistRows([]);
    } finally {
      setLoadingChecklistSummary(false);
    }
  };

  const fetchReport = async (inquiryId: number) => {
    setLoadingReport(true);
    setReportError("");
    setReportMessage("");

    try {
      const res = await fetch(
        `${API_BASE}/reports.php?inquiry_id=${inquiryId}`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente rapport.");
      }

      const nextReport = data.report || null;
      setReport(nextReport);

      if (nextReport?.status === "returnert_til_prosjektansvarlig") {
        setReportDraft(
          nextReport.admin_final ||
            nextReport.ai_draft ||
            ""
        );
      } else {
        setReportDraft(nextReport?.ai_draft || "");
      }
    } catch (err) {
      setReport(null);
      setReportDraft("");
      setReportError(
        err instanceof Error ? err.message : "Kunne ikke hente rapport."
      );
    } finally {
      setLoadingReport(false);
    }
  };

  const fetchCompletionReportState = async (inquiryId: number) => {
    setLoadingCompletionReport(true);
    setCompletionReportError("");

    try {
      const [workRes, report2Res] = await Promise.all([
        fetch(apiUrl(`/work_completion.php?inquiry_id=${inquiryId}`)),
        fetch(apiUrl(`/completion_reports.php?inquiry_id=${inquiryId}`), { credentials: "include", headers: onBackToAdmin ? {} : { "X-TLV-PM-Session": window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "" } }),
      ]);

      const workData = await workRes.json();
      const report2Data = await report2Res.json();

      if (!workRes.ok || !workData.success) {
        throw new Error(
          workData.message || "Kunne ikke hente ferdigstillingen."
        );
      }

      if (!report2Res.ok || !report2Data.success) {
        throw new Error(
          report2Data.message || "Kunne ikke hente Rapport 2."
        );
      }

      const nextCompletion = workData.completion || null;
      const nextReport = report2Data.report || null;

      setWorkCompletionSnapshot(nextCompletion);
      setCompletionReport(nextReport);

      if (nextReport?.status === "returnert_til_prosjektansvarlig") {
        setCompletionReportDraft(
          nextReport.admin_final || nextReport.ai_draft || ""
        );
      } else {
        setCompletionReportDraft(nextReport?.ai_draft || "");
      }
    } catch (err) {
      setWorkCompletionSnapshot(null);
      setCompletionReport(null);
      setCompletionReportDraft("");
      setCompletionReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke hente status for Rapport 2."
      );
    } finally {
      setLoadingCompletionReport(false);
    }
  };

  const generateCompletionReport = async () => {
    if (!activeInquiryId) return;

    setGeneratingCompletionReport(true);
    setCompletionReportError("");
    setCompletionReportMessage("");

    try {
      const res = await fetch(
        apiUrl(`/generate_completion_report.php?inquiry_id=${activeInquiryId}`)
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke generere Rapport 2."
        );
      }

      const nextReport = data.report || null;
      setCompletionReport(nextReport);
      setCompletionReportDraft(nextReport?.ai_draft || "");
      setCompletionReportMessage(
        data.message || "AI-utkast til Rapport 2 er generert."
      );
    } catch (err) {
      setCompletionReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke generere Rapport 2."
      );
    } finally {
      setGeneratingCompletionReport(false);
    }
  };

  const generateCompletionReportPdf = async () => {
    if (!activeInquiryId || !completionReport) return;

    setGeneratingCompletionPdf(true);
    setCompletionReportError("");
    setCompletionReportMessage("");

    try {
      if (
        (completionReport.status === "utkast" ||
          completionReport.status === "returnert_til_prosjektansvarlig") &&
        completionReportDraft.trim()
      ) {
        const saveRes = await fetch(apiUrl("/completion_reports.php"), {
          credentials: "include",
          headers: { "Content-Type": "application/json", ...(onBackToAdmin ? {} : { "X-TLV-PM-Session": window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "" }) },
          method: "PUT",
          body: JSON.stringify({
            inquiry_id: activeInquiryId,
            ai_draft: completionReportDraft,
            status: completionReport.status,
          }),
        });

        const saveData = await saveRes.json();
        if (!saveRes.ok || !saveData.success) {
          throw new Error(saveData.message || "Kunne ikke lagre Rapport 2 før PDF-generering.");
        }
        setCompletionReport(saveData.report || completionReport);
      }

      const res = await fetch(apiUrl("/generate_completion_report_pdf.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiry_id: activeInquiryId }),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.pdf_url) {
        throw new Error(data.message || "Kunne ikke generere PDF-forhåndsvisning for Rapport 2.");
      }

      setCompletionReport(data.report || { ...completionReport, pdf_url: data.pdf_url });
      setCompletionReportMessage("PDF-forhåndsvisningen for Rapport 2 er klar.");
      window.open(apiAssetUrl(data.pdf_url), "_blank", "noopener,noreferrer");
    } catch (err) {
      setCompletionReportError(
        err instanceof Error ? err.message : "Kunne ikke generere PDF-forhåndsvisning for Rapport 2."
      );
    } finally {
      setGeneratingCompletionPdf(false);
    }
  };

  const saveCompletionReportDraft = async () => {
    if (!activeInquiryId || !completionReport) return;

    setSavingCompletionReport(true);
    setCompletionReportError("");
    setCompletionReportMessage("");

    try {
      const res = await fetch(apiUrl("/completion_reports.php"), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(onBackToAdmin ? {} : { "X-TLV-PM-Session": window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "" }) },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          ai_draft: completionReportDraft,
          status: "utkast",
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke lagre Rapport 2."
        );
      }

      setCompletionReport(data.report || completionReport);
      setCompletionReportMessage("Rapport 2-utkastet er lagret.");
    } catch (err) {
      setCompletionReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke lagre Rapport 2."
      );
    } finally {
      setSavingCompletionReport(false);
    }
  };

  const sendCompletionReportToAdmin = async () => {
    if (!activeInquiryId || !completionReport || !completionReportDraft.trim()) {
      return;
    }

    const confirmed = window.confirm(
      "Sende Rapport 2 til admin for kvalitetssikring?"
    );
    if (!confirmed) return;

    setSendingCompletionReport(true);
    setCompletionReportError("");
    setCompletionReportMessage("");

    try {
      const res = await fetch(apiUrl("/completion_reports.php"), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(onBackToAdmin ? {} : { "X-TLV-PM-Session": window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "" }) },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          ai_draft: completionReportDraft,
          status: "sendt_til_admin",
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke sende Rapport 2 til admin."
        );
      }

      setCompletionReport(data.report || completionReport);
      setCompletionReportMessage(
        "Rapport 2 er sendt til admin for kvalitetssikring."
      );
    } catch (err) {
      setCompletionReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende Rapport 2 til admin."
      );
    } finally {
      setSendingCompletionReport(false);
    }
  };

  useEffect(() => {
    if (!activeInquiryId || view !== "felt") return;

    fetchFieldSchedule(activeInquiryId);
    fetchFollowUpOffer(activeInquiryId);

    if (
      activeInquiry &&
      !isPureDigitalWorkflow(activeInquiry) &&
      fieldServiceForInquiry(activeInquiry)
    ) {
      fetchSuggestedBookingSlots(activeInquiry);
    } else {
      setSuggestedBookingSlots([]);
      setSuggestedBookingSlotsError("");
    }

    if (activeInquiry?.stage === "digital_befaring") {
      setChecklistRows([]);
      setReport(null);
      setReportDraft("");
      fetchPreinspection(activeInquiryId);
      fetchDigitalInspectionSlots(activeInquiryId);
      return;
    }

    setPreinspection(null);
    setPreinspectionFiles([]);

    if (activeInquiry?.recommended_service === "service") {
      setChecklistRows([]);
    } else {
      fetchChecklistSummary(activeInquiryId);
    }

    fetchReport(activeInquiryId);
    fetchCompletionReportState(activeInquiryId);
  }, [
    activeInquiryId,
    view,
    activeInquiry?.stage,
    activeInquiry?.recommended_service,
    activeInquiry?.inquiry_type,
  ]);

  useEffect(() => {
    if (!activeInquiry || activeInquiry.stage !== "digital_befaring") {
      setDigitalInspectionComment("");
      return;
    }

    const notes = activeInquiry.notes || "";
    const match = notes.match(/\[Digital befaring vurdering:\s*([\s\S]*?)\](?:\n|$)/u);

    setDigitalInspectionComment(match?.[1]?.trim() || "");
    setDigitalInspectionMessage("");
    setDigitalInspectionError("");
  }, [activeInquiryId, activeInquiry?.stage]);

  const openInquiry = (inquiry: Inquiry) => {
    const id = normalizeInquiryId(inquiry.id);
    if (!id) return;

    // PM_OPEN_INQUIRY_OVERVIEW_V1
    setFocusedChecklistInquiryId(null);
    setActiveInquiryId(id);
    setFieldWorkspaceTab("oversikt");
    setView("felt");
  };

  const saveDigitalInspectionComment = async () => {
    if (!activeInquiryId) return;

    setSavingDigitalInspection(true);
    setDigitalInspectionError("");
    setDigitalInspectionMessage("");

    try {
      const res = await fetch(apiUrl("/inquiries.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeInquiryId,
          digital_inspection_comment: digitalInspectionComment,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke lagre vurderingen etter digital befaring."
        );
      }

      setDigitalInspectionMessage("Vurderingen er lagret.");
      await fetchInquiries();
    } catch (err) {
      setDigitalInspectionError(
        err instanceof Error
          ? err.message
          : "Kunne ikke lagre vurderingen."
      );
    } finally {
      setSavingDigitalInspection(false);
    }
  };

  const moveDigitalInspectionTo = async (
    nextService: "lekkasjesok" | "takkontroll" | "service" | "avsluttet"
  ) => {
    if (!activeInquiryId) return;

    setSavingDigitalInspection(true);
    setDigitalInspectionError("");
    setDigitalInspectionMessage("");

    try {
      if (nextService !== "avsluttet") {
        const res = await fetch(apiUrl("/inquiries.php"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeInquiryId,
            status: "tildelt_prosjektansvarlig",
            stage: "utfonring_felt",
            recommended_service: nextService,
            digital_inspection_comment: digitalInspectionComment,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Kunne ikke klargjøre standardtilbudet."
          );
        }

        setDigitalInspectionMessage(
          `${serviceLabel(nextService)} er valgt som videre tjeneste. Standard pris og tidspunkt kan nå sendes til kunden.`
        );

        await fetchInquiries();
        setFieldWorkspaceTab("oversikt");
        return;
      }

      const confirmed = window.confirm(
        "Avslutte saken etter digital befaring?"
      );

      if (!confirmed) return;

      const res = await fetch(apiUrl("/inquiries.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeInquiryId,
          status: "avsluttet",
          stage: "digital_befaring",
          digital_inspection_comment: digitalInspectionComment,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke avslutte saken.");
      }

      setDigitalInspectionMessage("Saken er avsluttet.");
      await fetchInquiries();
      setView("oversikt");
    } catch (err) {
      setDigitalInspectionError(
        err instanceof Error ? err.message : "Kunne ikke oppdatere saken."
      );
    } finally {
      setSavingDigitalInspection(false);
    }
  };

  const generateAiReport = async () => {
    if (!activeInquiryId) return;

    setGeneratingReport(true);
    setReportError("");
    setReportMessage("");

    try {
      const res = await fetch(
        `${API_BASE}/generate_report.php?inquiry_id=${activeInquiryId}`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke generere rapportutkast."
        );
      }

      setReportDraft(data.report || "");
      setReportMessage("AI-rapportutkastet ble generert og lagret.");
      await fetchReport(activeInquiryId);
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke generere rapportutkast."
      );
    } finally {
      setGeneratingReport(false);
    }
  };

  const openPdfPreview = async () => {
    if (!activeInquiryId) return;

    setFieldWorkspaceTab("rapport");

    // Publiserte/godkjente rapporter skal kunne leses, men aldri regenereres
    // eller overskrives av prosjektansvarlig.
    if (reportLocked) {
      if (report?.pdf_url || reportReadable) {
        setPdfPreviewOpen(true);
        return;
      }

      setReportError("Rapporten er låst, men ingen forhåndsvisning er tilgjengelig.");
      return;
    }
    setGeneratingPdf(true);
    setReportError("");
    setReportMessage("");

    try {
      let draft = reportDraft.trim();
      let currentReport = report;

      // Hvis rapportutkast ikke finnes ennå, opprettes det automatisk fra feltgrunnlaget.
      if (!draft) {
        const draftRes = await fetch(
          `${API_BASE}/generate_report.php?inquiry_id=${activeInquiryId}`
        );
        const draftData = await draftRes.json();

        if (!draftRes.ok || !draftData.success) {
          throw new Error(
            draftData.message || "Kunne ikke generere rapportutkast."
          );
        }

        draft = String(draftData.report || "").trim();
        setReportDraft(draft);

        const reportRes = await fetch(
          `${API_BASE}/reports.php?inquiry_id=${activeInquiryId}`
        );
        const reportData = await reportRes.json();

        if (!reportRes.ok || !reportData.success) {
          throw new Error(
            reportData.message || "Kunne ikke hente rapportutkastet."
          );
        }

        currentReport = reportData.report || null;
        setReport(currentReport);
      }

      // Sørg for at eventuelle manuelle endringer er lagret før PDF-en genereres.
      if (
        draft &&
        !reportLocked &&
        (!currentReport || String(currentReport.ai_draft || "") !== draft)
      ) {
        const saveRes = await fetch(`${API_BASE}/reports.php`, {
          method: currentReport ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiry_id: activeInquiryId,
          session_token: window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "",
            ai_draft: draft,
            status: "utkast",
          }),
        });
        const saveData = await saveRes.json();

        if (!saveRes.ok || !saveData.success) {
          throw new Error(
            saveData.message || "Kunne ikke lagre rapportutkastet før PDF."
          );
        }

        currentReport = saveData.report || currentReport;
        if (saveData.report) setReport(saveData.report);
      }

      const pdfRes = await fetch(`${API_BASE}/generate_report_pdf.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inquiry_id: activeInquiryId, session_token: localStorage.getItem("taklekkasjevakten_project_manager_session") }),
      });
      const pdfData = await pdfRes.json();

      if (!pdfRes.ok || !pdfData.success) {
        throw new Error(
          pdfData.message || "Kunne ikke generere PDF-forhåndsvisning."
        );
      }

      await fetchReport(activeInquiryId);
      setReportMessage("PDF-forhåndsvisningen er klar.");
      setPdfPreviewOpen(true);
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke åpne PDF-forhåndsvisningen."
      );
    } finally {
      setGeneratingPdf(false);
    }
  };

  const downloadPdf = async () => {
    if (!report?.pdf_url) return;

    const pdfUrl = apiAssetUrl(report.pdf_url);
    const fallbackName = `rapport-oppdrag-${activeInquiryId || "rapport"}.pdf`;
    const fileName =
      report.pdf_url.split("/").pop()?.split("?")[0] || fallbackName;

    setReportError("");
    setReportMessage("");

    try {
      const response = await fetch(pdfUrl);

      if (!response.ok) {
        throw new Error("Kunne ikke hente PDF-filen.");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setReportMessage("PDF-en er lastet ned.");
    } catch (err) {
      // Dersom serveren blokkerer cross-origin blob-henting,
      // åpnes PDF-en direkte slik at brukeren fortsatt kan lagre den.
      window.open(pdfUrl, "_blank", "noopener,noreferrer");
      setReportMessage(
        "PDF-en ble åpnet i en ny fane. Bruk nettleserens nedlastingsknapp dersom automatisk nedlasting ble blokkert."
      );
    }
  };

  const saveDraft = async () => {
    if (!activeInquiryId || !reportDraft.trim()) return;

    setSavingReport(true);
    setReportError("");
    setReportMessage("");

    try {
      const method = report ? "PUT" : "POST";

      const res = await fetch(`${API_BASE}/reports.php`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          session_token: window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "",
          ai_draft: reportDraft,
          status: "utkast",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke lagre rapportutkast.");
      }

      setReport(data.report);
      setReportOverview((prev) => ({
        ...prev,
        [activeInquiryId.toString()]: data.report || null,
      }));
      setReportDraft(data.report?.ai_draft || reportDraft);
      setReportMessage("Rapportutkastet er lagret.");
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "Kunne ikke lagre utkast."
      );
    } finally {
      setSavingReport(false);
    }
  };

  const sendToAdmin = async () => {
    if (!activeInquiryId || !report || !reportDraft.trim()) return;

    setReportError("");
    setPostReportError("");

    if (!postReportAction) {
      setPostReportError(
        "Velg videre anbefaling før rapporten sendes til admin."
      );
      setFieldWorkspaceTab("rapport");
      return;
    }

    const recommendationReason =
      followUpReason.trim() ||
      extractFollowUpReasonFromReport({
        ...report,
        ai_draft: reportDraft,
      });

    if (!recommendationReason.trim()) {
      setPostReportError(
        "Faglig begrunnelse for videre anbefaling mangler. Hent den fra rapporten eller skriv den inn."
      );
      return;
    }

    if (
      (postReportAction === "service" ||
        postReportAction === "varig_utbedring") &&
      !followUpOfferPrepared
    ) {
      setPostReportError(
        postReportAction === "service"
          ? "Lagre servicegrunnlaget på timesats før rapporten sendes inn."
          : "Opprett og lagre tilbudsutkastet for varig utbedring før rapporten sendes inn."
      );
      return;
    }

    const reportWithRecommendation = upsertReportRecommendation(
      reportDraft,
      postReportAction,
      maintenanceInterval,
      recommendationReason,
      checklistDeviations
    );

    const confirmed = window.confirm(
      "Sende rapporten med videre anbefaling til admin? Rapporten låses inntil den eventuelt returneres for korrigering."
    );

    if (!confirmed) return;

    setSendingReport(true);
    setReportError("");
    setReportMessage("");

    try {
      // Lagre siste redigering samtidig som status endres.
      const res = await fetch(`${API_BASE}/reports.php`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          session_token: window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "",
          ai_draft: reportWithRecommendation,
          status: "sendt_til_admin",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke sende rapporten til admin.");
      }

      setReport(data.report);
      setReportOverview((prev) => ({
        ...prev,
        [activeInquiryId.toString()]: data.report || null,
      }));
      setReportDraft(data.report?.ai_draft || reportDraft);
      setReportMessage(
        report.status === "returnert_til_prosjektansvarlig"
          ? "Den korrigerte rapporten er sendt tilbake til admin."
          : "Rapportutkastet er sendt til admin for kvalitetssikring."
      );
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke sende rapporten til admin."
      );
    } finally {
      setSendingReport(false);
    }
  };

  const saveMaintenanceFollowUp = async () => {
    if (!activeInquiryId || postReportAction !== "vedlikeholdskontroll") return;

    const reason =
      followUpReason.trim() ||
      extractFollowUpReasonFromReport(report);

    if (!reason.trim()) {
      setPostReportError(
        "Faglig begrunnelse mangler. Hent den fra rapporten eller skriv den inn før du lagrer."
      );
      return;
    }

    // Foreslå konkret kontrolltid ut fra valgt intervall.
    // Vi bruker lokal dato for å unngå at UTC-konvertering flytter dagen.
    const target = new Date();
    const originalDay = target.getDate();
    target.setDate(1);
    target.setMonth(target.getMonth() + maintenanceInterval);
    const lastDayInTargetMonth = new Date(
      target.getFullYear(),
      target.getMonth() + 1,
      0
    ).getDate();
    target.setDate(Math.min(originalDay, lastDayInTargetMonth));

    const pad = (value: number) => String(value).padStart(2, "0");
    const scheduleDate = `${target.getFullYear()}-${pad(
      target.getMonth() + 1
    )}-${pad(target.getDate())}`;
    const startTime = "09:00";

    const confirmed = window.confirm(
      `Publisere forslag om vedlikeholdskontroll ${
        maintenanceInterval === 12
          ? "om 1 år"
          : `om ${maintenanceInterval} måneder`
      } – ${scheduleDate} kl. ${startTime}?`
    );

    if (!confirmed) return;

    setSavingMaintenanceFollowUp(true);
    setPostReportError("");
    setPostReportMessage("");

    try {
      const res = await fetch(apiUrl("/field_schedule.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          service: "takkontroll",
          mode: "followup_proposal",
          schedule_date: scheduleDate,
          start_time: startTime,
          proposed_by_employee_id: previewEmployee?.id
            ? Number(previewEmployee.id)
            : activeInquiry?.assigned_project_manager_id
            ? Number(activeInquiry.assigned_project_manager_id)
            : null,
          proposed_by_name:
            previewEmployee?.name ||
            (activeInquiryId
              ? teamOverview[activeInquiryId.toString()]?.project_manager?.name
              : null) ||
            activeInquiry?.assigned_to ||
            null,
          comment: reason,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Kunne ikke publisere vedlikeholdsforslaget."
        );
      }

      setFollowUpReason(reason);
      setPostReportMessage(
        `Vedlikeholdskontroll er foreslått ${scheduleDate} kl. ${startTime}. Kunden kan bekrefte, foreslå annet tidspunkt eller si nei.`
      );

      await fetchInquiries();
    } catch (err) {
      setPostReportError(
        err instanceof Error
          ? err.message
          : "Kunne ikke publisere vedlikeholdsforslaget."
      );
    } finally {
      setSavingMaintenanceFollowUp(false);
    }
  };

  const reportLocked =
    report?.status === "sendt_til_admin" ||
    report?.status === "under_gjennomgang" ||
    report?.status === "godkjent" ||
    report?.status === "publisert";

  const reportReadable = Boolean(
    reportDraft.trim() ||
      report?.ai_draft ||
      report?.admin_final ||
      report?.pdf_url
  );

  const reportPublished = report?.status === "publisert";

  // Den opprinnelige feltbookingen er ikke lenger neste handling når
  // lekkasjesøket er utført og rapportprosessen har begynt.
  // Ikke bruk passert dato alene: en avtale kan være utsatt eller ikke utført.
  const initialFieldworkFinished = Boolean(
    ["sendt_til_admin", "under_gjennomgang", "godkjent", "publisert"].includes(report?.status || "") ||
    String(report?.ai_draft || "").trim() ||
    String(report?.admin_final || "").trim() ||
    workCompletionSnapshot?.status === "arbeid_ferdig"
  );

  const followUpOfferStatus = String(followUpOffer?.status || "").toLowerCase();
  const followUpAccepted = followUpOfferStatus === "akseptert";
  const followUpWaitingForCustomer = [
    "publisert",
    "sendt",
    "sendt_til_kunde",
    "tilbud_sendt",
  ].includes(followUpOfferStatus);
  const followUpRejected = ["avvist", "tilbud_avvist"].includes(
    followUpOfferStatus
  );

  const scheduledFollowUpConfirmed = Boolean(
    reportPublished &&
      fieldSchedule?.id &&
      fieldSchedule?.schedule_date &&
      ["planlagt", "bekreftet", "låst", "locked", "akseptert"].includes(
        String(fieldSchedule.status || "").toLowerCase()
      )
  );

  // Arbeid etter Rapport 1 åpnes først når kunden har akseptert
  // oppfølgingstilbudet. En allerede bekreftet feltavtale er også et sterkt
  // signal om at akseptflyten er fullført.
  const requiresV2SignedAgreement =
    followUpAccepted &&
    followUpOffer?.offer_context === "followup" &&
    followUpOffer?.pricing_mode === "fixed";

  const v2AgreementSigned =
    v2WorkGate?.inquiryId === Number(activeInquiryId || 0) &&
    v2WorkGate?.offerId === Number(followUpOffer?.id || 0) &&
    v2WorkGate?.allowed === true;

  const followUpWorkAuthorized = requiresV2SignedAgreement
    ? v2AgreementSigned
    : (!reportPublished || followUpAccepted || scheduledFollowUpConfirmed);

  // Ikke tilby prosjektansvarlig å velge oppfølging på nytt når kunden
  // allerede har et aktivt eller akseptert oppfølgingstilbud.
  const canManagePostReportAction =
    (!reportLocked || reportPublished) &&
    (!reportPublished ||
      !followUpOffer ||
      followUpRejected ||
      followUpOfferStatus === "utkast");

  const parsedReportSections = useMemo(() => {
    const source = String(
      reportLocked
        ? report?.admin_final || report?.ai_draft || reportDraft
        : reportDraft
    )
      .replace(/\r\n/g, "\n")
      .trim();
    if (!source) return [] as Array<{ heading: string; body: string }>;

    const headingRegex = /^\s*\d+[\.)]\s+.+$/gm;
    const matches = Array.from(source.matchAll(headingRegex));

    if (matches.length === 0) {
      return [{ heading: "Rapportinnhold", body: source }];
    }

    return matches.map((match, index) => {
      const start = match.index || 0;
      const heading = match[0].trim();
      const bodyStart = start + match[0].length;
      const nextStart =
        index + 1 < matches.length
          ? matches[index + 1].index || source.length
          : source.length;

      return {
        heading,
        body: source.slice(bodyStart, nextStart).trim(),
      };
    });
  }, [reportDraft, reportLocked, report?.admin_final, report?.ai_draft]);

  const persistReportSection = async () => {
    if (!reportSectionEditor || !activeInquiryId || reportLocked) return;

    const nextSections = parsedReportSections.map((section, index) =>
      index === reportSectionEditor.index
        ? {
            heading: reportSectionEditor.heading,
            body: reportSectionEditor.body,
          }
        : section
    );

    const nextDraft = nextSections
      .map((section) =>
        [section.heading.trim(), section.body.trim()].filter(Boolean).join("\n")
      )
      .join("\n\n")
      .trim();

    setSavingReportSection(true);
    setReportError("");

    try {
      const method = report ? "PUT" : "POST";
      const res = await fetch(`${API_BASE}/reports.php`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: activeInquiryId,
          session_token: window.localStorage.getItem("taklekkasjevakten_project_manager_session") || "",
          ai_draft: nextDraft,
          status: "utkast",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke lagre rapportseksjonen.");
      }

      setReportDraft(data.report?.ai_draft || nextDraft);
      if (data.report) {
        setReport(data.report);
        setReportOverview((prev) => ({
          ...prev,
          [activeInquiryId.toString()]: data.report,
        }));
      }

      setReportSectionEditor(null);
      setReportMessage("Rapportseksjonen er lagret.");
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "Kunne ikke lagre rapportseksjonen."
      );
    } finally {
      setSavingReportSection(false);
    }
  };

  const checklistDone = checklistRows.filter(
    (item) => Boolean(item.status)
  ).length;

  const checklistDeviations = checklistRows.filter((item) =>
    ["tg1", "tg2", "tg3"].includes((item.status || "").toLowerCase())
  ).length;

  const checklistStatusCounts = {
    tg0: checklistRows.filter((item) => (item.status || "").toLowerCase() === "tg0").length,
    tg1: checklistRows.filter((item) => (item.status || "").toLowerCase() === "tg1").length,
    tg2: checklistRows.filter((item) => (item.status || "").toLowerCase() === "tg2").length,
    tg3: checklistRows.filter((item) => (item.status || "").toLowerCase() === "tg3").length,
    notApplicable: checklistRows.filter(
      (item) => (item.status || "").toLowerCase() === "ikke_aktuell"
    ).length,
  };

  const checklistTotal = checklistRows.length;
  const checklistRemaining = Math.max(checklistTotal - checklistDone, 0);
  const checklistComplete = checklistTotal > 0 && checklistRemaining === 0;

  useEffect(() => {
    if (
      checklistComplete &&
      checklistDeviations === 0 &&
      !reportLocked &&
      !postReportAction
    ) {
      setPostReportAction("vedlikeholdskontroll");
      setMaintenanceInterval(12);
    }
  }, [
    checklistComplete,
    checklistDeviations,
    reportLocked,
    postReportAction,
  ]);

  const isDigitalInspection = activeInquiry
    ? isPureDigitalWorkflow(activeInquiry)
    : false;
  const reportReturned =
    report?.status === "returnert_til_prosjektansvarlig";
  const overviewInquiry = activeInquiry;
  const [caseOralStatus, setCaseOralStatus] = useState<{ inquiryId: number; acceptance: { scope: string; accepted_on?: string | null } | null; work: { work_type: string; completed_on: string } | null } | null>(null);
  useEffect(() => {
    const id = Number(activeInquiryId || 0);
    setCaseOralStatus(null);
    if (!id) return;
    const controller = new AbortController();
    const preview = Boolean(onBackToAdmin);
    const token = preview ? null : window.localStorage.getItem("taklekkasjevakten_project_manager_session");
    if (!preview && !token) return () => controller.abort();
    void fetch(apiUrl(preview ? `/admin_work_override.php?inquiry_id=${id}` : "/project_manager_work_override.php"),
      preview ? { credentials: "include", cache: "no-store", signal: controller.signal } :
        { method: "POST", cache: "no-store", signal: controller.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inquiry_id: id, action: "status", session_token: token }) })
      .then(async response => {
        const data = await response.json();
        if (!controller.signal.aborted && response.ok && data.success) setCaseOralStatus({ inquiryId: id, acceptance: data.acceptance || null, work: data.work || null });
      }).catch(() => { /* Preserve existing status card when enrichment is unavailable. */ });
    return () => controller.abort();
  }, [activeInquiryId, onBackToAdmin]);
  const overviewInquiryStatus = overviewInquiry
    ? effectiveWorkflowStatus(overviewInquiry)
    : "";

  const overviewStandardService = standardServiceForInquiry(overviewInquiry);
  const overviewStandardTemplate = getStandardServiceOfferTemplate(
    overviewStandardService
  );

  if (standaloneApprovalInquiry) {
    const id = normalizeInquiryId(standaloneApprovalInquiry.id);
    return <main className="min-h-screen bg-[#211612] p-4 text-white sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <button type="button" onClick={()=>setStandaloneApprovalInquiry(null)} className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-bold">← Tilbake til oppdrag</button>
        <h1 className="text-xl font-black">Rapport 2 · Sak #{id}</h1>
        <p className="text-sm text-slate-300">{fullAddress(standaloneApprovalInquiry)}</p>
        <ProjectManagerReportApproval key={id} reportType="rapport2" inquiryId={id} previewMode={Boolean(onBackToAdmin)} onUpdated={()=>{setApprovalRefresh(v=>v+1);void fetchInquiries();}}/>
      </div>
    </main>;
  }

  if (standaloneWorkInquiry) {
    return <HistoricalReport2Checklist key={normalizeInquiryId(standaloneWorkInquiry.id)} inquiryId={normalizeInquiryId(standaloneWorkInquiry.id)} address={fullAddress(standaloneWorkInquiry)} adminPreview={Boolean(onBackToAdmin)} onBack={() => setStandaloneWorkInquiry(null)} onFinished={() => { setStandaloneWorkInquiry(null); }} />;
  }

  // Dedicated task screen: independent of the active case, workspace tabs and dashboard refresh.
  if (standaloneChecklistInquiry) {
    const id = normalizeInquiryId(standaloneChecklistInquiry.id);
    return (
      <main className="min-h-screen bg-[#211612] p-4 text-white sm:p-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setStandaloneChecklistInquiry(null)}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-bold">← Tilbake til oppdrag</button>
            <p className="text-sm font-bold">Sak #{id} · {fullAddress(standaloneChecklistInquiry)}</p>
          </div>
          <ChecklistManager key={id} inquiryId={id}
            initialRoofType={standaloneChecklistInquiry.roof_type || standaloneChecklistInquiry.roofType || "Flatt tak"}
            retrospective readOnly={Boolean(onBackToAdmin)}
            onComplete={onBackToAdmin ? undefined : () => {
              setStandaloneChecklistInquiry(null);
              setActiveInquiryId(id);
              setFieldWorkspaceTab("oppsummering");
              setView("felt");
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_75%_0%,#4a210f_0%,#24140f_43%,#170f0d_100%)] text-white font-sans">
      <aside
        className={`hidden lg:flex fixed inset-y-0 left-0 z-50 bg-[linear-gradient(180deg,#26150f_0%,#1a100e_100%)] border-r border-orange-900/40 flex-col transition-[width] duration-300 ${
          sidebarCollapsed ? "w-[76px]" : "w-[238px]"
        }`}
      >
        <div
          className={`h-[86px] flex items-center border-b border-slate-800/80 transition-all duration-300 ${
            sidebarCollapsed ? "px-3 justify-center" : "px-5 gap-3"
          }`}
        >
          <div
            className={`flex items-center justify-center overflow-hidden transition-all duration-300 ${
              sidebarCollapsed ? "w-12" : "w-[174px]"
            }`}
          >
            <img
              src="/logo.png"
              alt="Taklekkasjevakten – Perun AS"
              className={`w-full h-auto object-contain transition-all duration-300 ${
                sidebarCollapsed ? "max-h-11" : "max-h-[62px]"
              }`}
            />
          </div>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((current) => !current)}
            className={`absolute top-[29px] -right-3 w-7 h-7 rounded-full border border-slate-700 bg-[#291915] text-slate-300 hover:text-white hover:border-amber-500/50 hover:bg-slate-900 flex items-center justify-center shadow-lg transition-colors ${
              sidebarCollapsed ? "rotate-180" : ""
            }`}
            title={sidebarCollapsed ? "Åpne meny" : "Lukk meny"}
            aria-label={sidebarCollapsed ? "Åpne meny" : "Lukk meny"}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <nav className={`py-4 space-y-1.5 ${sidebarCollapsed ? "px-2" : "px-3"}`}>
          <button type="button" onClick={() => { setView("oversikt"); setOverviewDisplay("liste"); }} className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-extrabold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "oversikt" && overviewDisplay === "liste" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "text-slate-200 hover:text-white hover:bg-slate-900/70"}`}>
            <Briefcase className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Oppdrag</span>}
          </button>
          <button type="button" onClick={() => { setView("oversikt"); setOverviewDisplay("kalender"); }} className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "oversikt" && overviewDisplay === "kalender" ? "bg-orange-500/20 text-orange-300" : "text-slate-200 hover:text-white hover:bg-slate-900/70"}`}>
            <CalendarDays className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Kalender</span>}
          </button>
          <button
            type="button"
            onClick={() => setView("kunder")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${
              sidebarCollapsed ? "justify-center" : "gap-3"
            } ${
              view === "kunder"
                ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Kunder</span>}
          </button>
          <button
            type="button"
            onClick={() => setView("rapporter")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "rapporter" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"}`}
          >
            <FileText className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Rapporter</span>}
            {approvalQueue.length > 0 && (
              <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-black text-slate-950">
                {approvalQueue.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setView("sjekklister")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "sjekklister" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"}`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Sjekklister</span>}
          </button>
          <button
            type="button"
            onClick={() => setView("dokumenter")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "dokumenter" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"}`}
          >
            <Paperclip className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Dokumenter</span>}
          </button>
          <button
            type="button"
            onClick={() => setView("meldinger")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${
              sidebarCollapsed ? "justify-center" : "gap-3"
            } ${
              view === "meldinger"
                ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                : unreadMessageCount > 0
                ? "text-slate-200 bg-amber-500/[0.04] border border-amber-500/15 hover:bg-amber-500/[0.08]"
                : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"
            }`}
            title={
              unreadMessageCount > 0
                ? `${unreadMessageCount} uleste meldinger`
                : "Meldinger"
            }
          >
            <Mail
              className={`w-4 h-4 shrink-0 ${
                unreadMessageCount > 0 && view !== "meldinger"
                  ? "text-orange-300 animate-bounce drop-shadow-[0_0_6px_rgba(245,184,0,0.75)]"
                  : ""
              }`}
            />

            {!sidebarCollapsed && (
              <>
                <span>Meldinger</span>
                {unreadMessageCount > 0 && (
                  <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-[#ff951a] px-1.5 py-0.5 text-[11px] font-black leading-none text-slate-950">
                    {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
                  </span>
                )}
              </>
            )}

            {sidebarCollapsed && unreadMessageCount > 0 && (
              <span className="absolute translate-x-3 -translate-y-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff951a] px-1 text-[8px] font-black text-slate-950">
                {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setView("team")}
            className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"} ${view === "team" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "text-slate-300 hover:text-slate-300 hover:bg-slate-900/50"}`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Team</span>}
          </button>
          <button type="button" className={`w-full flex items-center px-3 py-3 rounded-xl text-sm font-bold ${sidebarCollapsed ? "justify-center" : "gap-3"} text-slate-300 hover:text-slate-300 hover:bg-slate-900/50`}><Wrench className="w-4 h-4 shrink-0" />{!sidebarCollapsed && <span>Innstillinger</span>}</button>
        </nav>

      </aside>

      <header
        className={`sticky top-0 z-40 bg-[#2b170f]/95 backdrop-blur border-b border-orange-800/35 px-4 sm:px-6 py-4 transition-[margin] duration-300 ${
          sidebarCollapsed ? "lg:ml-[76px]" : "lg:ml-[238px]"
        }`}
      >
        <div className="max-w-[1500px] mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-black">
              {view === "oversikt"
                ? overviewDisplay === "kalender"
                  ? "Kalender"
                  : "Oppdrag"
                : view === "meldinger"
                ? "Meldinger"
                : view === "kunder"
                ? "Kunder"
                : view === "rapporter"
                ? "Rapporter"
                : view === "sjekklister"
                ? "Sjekklister"
                : view === "dokumenter"
                ? "Dokumenter"
                : view === "team"
                ? "Team"
                : activeInquiry
                ? `${serviceLabel(standardServiceForInquiry(activeInquiry))} · #${activeInquiry.id}`
                : "Oppdrag"}
            </h1>
            <p className="text-[13px] text-slate-300 mt-0.5">
              {view === "oversikt"
                ? "Full oversikt og neste handling"
                : view === "meldinger"
                ? "Kommunikasjon med kunder på dine saker"
                : view === "kunder"
                ? "Kundeliste for dine tildelte saker"
                : view === "rapporter"
                ? "Rapportstatus for dine tildelte saker"
                : view === "sjekklister"
                ? "Teknisk kontroll og fremdrift for dine oppdrag"
                : view === "dokumenter"
                ? "Dokumentasjon knyttet til dine oppdrag"
                : view === "team"
                ? "Prosjektansvarlig og teknikere på dine oppdrag"
                : "Operativ arbeidsflate"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onBackToAdmin && <button type="button" onClick={onBackToAdmin} className="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700"><ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Tilbake til admin</span></button>}
            <div className="lg:hidden flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2"><UserCheck className="w-4 h-4 text-blue-400" /><span className="text-xs font-extrabold text-amber-400">Prosjektansvarlig</span></div>
          </div>
        </div>
      </header>

      <main
        className={`px-4 sm:px-6 py-6 transition-[margin] duration-300 ${
          sidebarCollapsed ? "lg:ml-[76px]" : "lg:ml-[238px]"
        }`}
      >
        {view === "oversikt" && (
          <div className="max-w-[1500px] mx-auto space-y-5">
{overviewDisplay === "liste" ? (
              <>
                

                {(() => {
                  const now = new Date();

                  const activeCoreTasks = coreTasks.filter(task => !closedCoreInquiryIds.has(Number(task.inquiry_id)) && !heldCoreInquiryIds.has(Number(task.inquiry_id)) && task.on_hold !== true);
                  const actionableTasks = activeCoreTasks
                    .map((task) => ({
                      task,
                      inquiry: inquiries.find(
                        (item) =>
                          normalizeInquiryId(item.id) === Number(task.inquiry_id)
                      ),
                    }))
                    .filter(
                      (entry): entry is {
                        task: (typeof coreTasks)[number];
                        inquiry: Inquiry;
                      } => Boolean(entry.inquiry)
                    );

                  // A Report 2 approval already represented by its active checklist task
                  // belongs to the same card. Keep separate approval cards for other cases.
                  const standaloneApprovals = approvalQueue.filter(inquiry => {
                    const id = String(normalizeInquiryId(inquiry.id));
                    const represented = actionableTasks.some(({task, inquiry: row}) =>
                      String(normalizeInquiryId(row.id)) === id &&
                      task.title === "Fullfør kontrolliste for Rapport 2" &&
                      task.on_hold !== true && report2ApprovalStates[id] === "awaiting_pm");
                    return !represented || approvalStates[id] === "awaiting_pm";
                  });
                  const activeCustomerMessages = unansweredCustomerMessages.filter(pending=>!heldCoreInquiryIds.has(Number(pending.inquiryId)));
                  const actionCount = actionableTasks.length + activeCustomerMessages.length + standaloneApprovals.length;

                  // PM_CORE_TASKS_V2
                  const unmatchedCoreTasks =
                    activeCoreTasks.length - actionableTasks.length;

                  const todayItems = scheduledInquiries.filter((item) =>
                    sameDay(item.booking, now)
                  );

                  const upcomingItems =
                    todayItems.length > 0
                      ? todayItems.slice(0, 3)
                      : scheduledInquiries
                          .filter(
                            (item) => item.booking.getTime() >= now.getTime()
                          )
                          .slice(0, 3);

                  const visibleActive = overviewGroups.flatMap((group) =>
                    group.items.map((inquiry) => ({ inquiry, group }))
                  );

                  const actionLabel = (inquiry: Inquiry) => {
                    const status = effectiveWorkflowStatus(inquiry);
                    const progress = inquiryProgress(inquiry);
                    if (progress.key === "report_approval") return onBackToAdmin ? "Venter på faglig godkjenning" : "Åpne rapport til godkjenning";
                    if (confirmedBooking(inquiry) &&
                        ["tilbud_akseptert", "planlagt", "pagaende"].includes(status)) {
                      return "Åpne planlagt oppdrag";
                    }

                    if (status === "venter_pa_kundeopplysninger") {
                      return "Kunde mangler opplysninger";
                    }

                    if (
                      status === "tildelt_prosjektansvarlig" &&
                      isPureDigitalWorkflow(inquiry)
                    ) {
                      return "Foreslå tidspunkt for digital befaring";
                    }

                    if (
                      status === "tildelt_prosjektansvarlig" &&
                      String(inquiry.stage || "").toLowerCase() ===
                        "utfonring_felt"
                    ) {
                      return "Send pris og tidspunkt";
                    }

                    if (
                      status === "tilbud_sendt" &&
                      !fieldScheduleOverview[
                        normalizeInquiryId(inquiry.id).toString()
                      ]
                    ) {
                      return `Foreslå tidspunkt for ${serviceLabel(
                        fieldServiceForInquiry(inquiry)
                      ).toLowerCase()}`;
                    }

                    if (progress.key === "followup_customer") {
                      return "Svar på kundens forslag";
                    }

                    if (status === "tilbud_akseptert") {
                      return `Foreslå tidspunkt for ${serviceLabel(
                        inquiry.recommended_service
                      ).toLowerCase()}`;
                    }

                    if (progress.key === "planning") {
                      return "Planlegg oppdraget";
                    }

                    if (progress.key === "report_approval") {
                      return "Åpne rapport til godkjenning";
                    }
                    if (progress.key === "report_progress") {
                      return "Ferdigstill rapport";
                    }

                    return progressNextAction(
                      inquiry,
                      parseInquiryBooking(inquiry)
                    );
                  };

                  const actionTone = (inquiry: Inquiry) => {
                    const status = effectiveWorkflowStatus(inquiry);
                    const progress = inquiryProgress(inquiry);

                    if (status === "venter_pa_kundeopplysninger") {
                      return {
                        icon: AlertTriangle,
                        iconClass:
                          "border-red-500/25 bg-red-500/10 text-red-400",
                        badge: "Haster",
                        badgeClass:
                          "border-red-500/25 bg-red-500/10 text-red-300",
                      };
                    }

                    if (progress.key === "followup_customer") {
                      return {
                        icon: Mail,
                        iconClass:
                          "border-amber-500/25 bg-amber-500/10 text-amber-300",
                        badge: "Svar",
                        badgeClass:
                          "border-amber-500/25 bg-amber-500/10 text-amber-300",
                      };
                    }

                    if (progress.key === "report_approval") {
                      return {
                        icon: AlertTriangle,
                        iconClass: "border-amber-500/40 bg-amber-500/10 text-amber-300",
                        badge: "Godkjenn rapport",
                        badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-300",
                      };
                    }
                    if (progress.key === "report_progress") {
                      return {
                        icon: FileText,
                        iconClass:
                          "border-blue-500/25 bg-blue-500/10 text-blue-300",
                        badge: "Rapport",
                        badgeClass:
                          "border-blue-500/25 bg-blue-500/10 text-blue-300",
                      };
                    }

                    return {
                      icon: Clock3,
                      iconClass:
                        "border-amber-500/25 bg-amber-500/10 text-amber-300",
                      badge: "Følg opp",
                      badgeClass:
                        "border-amber-500/25 bg-amber-500/10 text-amber-300",
                    };
                  };

                  return (
                    <>
                      <section className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-amber-400">
                      Prosjektleder
                    </p>
                    <h2 className="mt-1 text-3xl font-black tracking-tight">Oppdrag</h2>
                    <p className="mt-1 text-sm text-slate-200">
                      Full oversikt og enkel håndtering
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex shrink-0 items-center gap-2" aria-label="Oppdragsstatus">
                      <button type="button" title="Krever handling" aria-label={`Krever handling: ${coreTasksLoading ? "laster" : coreTasksError ? "utilgjengelig" : actionCount}`}
                        onClick={() => { setOverviewStatusFilter(null); setOverviewTopTab("actions"); document.getElementById("pm-top-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                        className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-black transition ${actionCount > 0 ? "border-red-500/60 bg-red-500/15 text-red-200 hover:bg-red-500/25" : "border-slate-700 bg-[#291915] text-slate-300 hover:border-slate-500"}`}>
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" /><span>{coreTasksLoading ? "…" : coreTasksError ? "—" : actionCount}</span>
                      </button>
                      <button type="button" title="Planlagte oppdrag i dag" aria-label={`Planlagte oppdrag i dag: ${todayItems.length}`} onClick={() => setOverviewDisplay("kalender")} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700 bg-[#291915] px-3 text-xs font-black text-slate-200 transition hover:border-blue-400/50 hover:text-blue-200">
                        <CalendarDays className="h-4 w-4" aria-hidden="true" /><span>{todayItems.length}</span>
                      </button>
                      <button type="button" title="Uleste meldinger" aria-label={`Uleste meldinger: ${unreadMessageCount}`} onClick={() => setView("meldinger")} className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-black transition ${unreadMessageCount > 0 ? "border-amber-500/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20" : "border-slate-700 bg-[#291915] text-slate-300 hover:border-slate-500"}`}>
                        <Mail className="h-4 w-4" aria-hidden="true" /><span>{unreadMessageCount}</span>
                      </button>
                    </div>


                    <button
                      type="button"
                      onClick={() => setOverviewStatusFilter(null)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#291915] px-4 py-3 text-xs font-extrabold text-slate-300 transition hover:border-slate-700 hover:text-white"
                    >
                      <Funnel className="h-4 w-4" />
                      Filter
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewManualInquiryOpen(true)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-4 py-3 text-xs font-black text-slate-950 shadow-[0_8px_30px_rgba(245,184,0,0.12)] transition hover:bg-orange-400"
                      title="Opprett nytt oppdrag"
                    >
                      <Plus className="h-4 w-4" />
                      Nytt oppdrag
                    </button>
                  </div>
                </section>

                      {coreTasksError && (
  <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
    Kunne ikke hente prosjektoppgaver: {coreTasksError}
  </p>
)}
{unmatchedCoreTasks > 0 && !coreTasksLoading && !coreTasksError && (
  <p role="alert" className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
    {unmatchedCoreTasks} oppgave(r) mangler en tilgjengelig TLV-sak i oppdragslisten.
  </p>
)}
{coreTasksLoading && (
  <p role="status" className="text-xs text-slate-300">
    Henter oppgaver fra Perun Core...
  </p>
)}
{approvalLoadError && (
                        <p role="alert" className="text-xs text-amber-300">{approvalLoadError}</p>
                      )}

                      {inquiryError && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                          {inquiryError}
                        </div>
                      )}

                      {loadingInquiries ? (
                        <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-300">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Laster oppdrag...
                        </div>
                      ) : (
                        <>
                          <section id="pm-top-tabs" className="overflow-hidden rounded-2xl border border-[#754957] bg-gradient-to-br from-[#38212c] to-[#291721] shadow-[0_10px_30px_rgba(0,0,0,0.12)]">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
                              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Oppdrag og oppfølging">
                                <button type="button" role="tab" aria-selected={overviewTopTab === "upcoming"}
                                  onClick={() => setOverviewTopTab("upcoming")}
                                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${overviewTopTab === "upcoming" ? "border border-amber-500/40 bg-amber-500/10 text-orange-300" : "border border-transparent text-slate-200 hover:bg-slate-900 hover:text-white"}`}>
                                  <CalendarDays className="h-4 w-4" /> I dag / neste oppdrag
                                  <span className="rounded-full border border-slate-700 px-2 py-0.5 text-xs">{upcomingItems.length}</span>
                                </button>
                                <button type="button" role="tab" aria-selected={overviewTopTab === "actions"}
                                  onClick={() => setOverviewTopTab("actions")}
                                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${overviewTopTab === "actions" ? "border border-amber-500/40 bg-amber-500/10 text-orange-300" : "border border-transparent text-slate-200 hover:bg-slate-900 hover:text-white"}`}>
                                  <AlertTriangle className="h-4 w-4" /> Krever handling
                                  <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-xs text-red-300">{coreTasksLoading ? "…" : coreTasksError ? "—" : actionCount}</span>
                                </button>
                              </div>
                              {overviewTopTab === "upcoming" && (
                                <button type="button" onClick={() => setOverviewDisplay("kalender")}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300">
                                  <CalendarDays className="h-3.5 w-3.5" /> Se kalender
                                </button>
                              )}
                            </div>
                            <div role="tabpanel" hidden={overviewTopTab !== "upcoming"}>
                              <p className="px-5 pt-4 text-[13px] text-slate-300">Planlagte avtaler og kommende oppdrag.</p>
<div className="divide-y divide-slate-800/80">
                                {upcomingItems.map(({ inquiry, booking }) => {
                                  const initials = customerName(inquiry)
                                    .split(/\s+/)
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((part) => part.charAt(0).toUpperCase())
                                    .join("");

                                  return (
                                    <button
                                      key={inquiry.id}
                                      type="button"
                                      onClick={() => openInquiry(inquiry)}
                                      className="group flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-slate-900/30"
                                    >
                                      <p className="w-12 shrink-0 text-sm font-black text-white">
                                        {booking.toLocaleTimeString("nb-NO", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </p>

                                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-blue-500/20 bg-blue-500/10 text-xs font-black text-blue-300">
                                        {initials || "—"}
                                      </div>

                                      <div className="min-w-0 flex-1">
                                        <div className="flex min-w-0 items-center gap-2">
                                          <p className="truncate text-xs font-black text-white">
                                            {customerName(inquiry)}
                                          </p>
                                          <span className="hidden rounded-md border border-slate-700 bg-slate-950/60 px-2 py-0.5 text-[11px] font-bold text-slate-200 sm:inline-flex">
                                            {inquiry.stage === "digital_befaring"
                                              ? "Digital befaring"
                                              : serviceLabel(
                                                  inquiry.recommended_service
                                                )}
                                          </span>
                                        </div>
                                        <p className="mt-1 truncate text-xs text-slate-300">
                                          {fullAddress(inquiry) ||
                                            "Adresse ikke oppgitt"}
                                        </p>
                                      </div>

                                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-slate-200" />
                                    </button>
                                  );
                                })}

                                {upcomingItems.length === 0 && (
                                  <div className="px-5 py-10 text-center">
                                    <CalendarDays className="mx-auto h-7 w-7 text-slate-400" />
                                    <p className="mt-3 text-xs text-slate-300">
                                      Ingen kommende oppdrag.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div role="tabpanel" hidden={overviewTopTab !== "actions"}>
                              <p className="px-5 pt-4 text-[13px] text-slate-300">Alle oppgaver og rapporter som krever prosjektansvarliges handling, samlet på ett sted.</p>
<div className="grid grid-cols-1 items-stretch gap-4 p-4 sm:p-5 lg:grid-cols-2">
                                {standaloneApprovals.map(inquiry => {
                                  const id = String(normalizeInquiryId(inquiry.id));
                                  const label = [approvalStates[id] === "awaiting_pm" ? "Rapport 1" : "", report2ApprovalStates[id] === "awaiting_pm" ? "Rapport 2" : ""].filter(Boolean).join(" og ");
                                  return <article key={`approval-${id}`} className="relative isolate flex h-full min-w-0 flex-col rounded-xl border border-red-500/60 bg-red-950/40 p-4 sm:p-5">
                                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-xl border-2 border-red-400/80 motion-safe:animate-pulse" />
                                    <div className="flex flex-1 items-start gap-3">
                                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-red-500/40 bg-red-500/10 text-red-300"><FileText className="h-5 w-5" /></div>
                                      <div className="flex min-w-0 flex-1 flex-col self-stretch gap-3">
                                        <div className="min-h-[76px]"><p className="text-xs font-black uppercase tracking-wider text-slate-300">SAK #{inquiry.id} · RAPPORTGODKJENNING</p><h4 className="mt-1 text-sm font-black text-white">{customerName(inquiry)}</h4><p className="mt-1 text-xs text-slate-300">{fullAddress(inquiry) || "Adresse ikke oppgitt"}</p></div>
                                        <div className="min-h-[104px] rounded-xl border border-red-500/25 bg-slate-950/35 px-4 py-3"><p className="text-[11px] font-bold uppercase text-slate-400">Neste handling</p><p className="mt-1 text-xs font-black text-slate-200">Godkjenn eller returner {label}</p><p className="mt-1 text-xs text-slate-300">Rapporten venter på faglig kontroll.</p></div>
                                        <div className="mt-auto grid gap-2 pt-1"><button type="button" onClick={() => openApproval(inquiry)} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-3 py-2.5 text-center text-xs font-black text-white hover:bg-red-600">{onBackToAdmin ? "Se rapport (kun visning)" : "Åpne til godkjenning"} <ArrowUpRight className="ml-1 inline h-4 w-4" /></button><button type="button" onClick={() => openInquiry(inquiry)} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-xs font-black text-slate-300 hover:text-white">Åpne oppdrag →</button></div>
                                      </div>
                                    </div>
                                  </article>;
                                })}
                                {activeCustomerMessages.map((pending) => {
                                  const inquiry = inquiries.find(
                                    (item) => normalizeInquiryId(item.id) === pending.inquiryId
                                  );
                                  if (!inquiry) return null;
                                  return (
                                    <article key={`customer-reply-${pending.inquiryId}-${pending.threadId}`} className="relative isolate flex h-full min-w-0 flex-col rounded-xl border border-red-500/60 bg-red-950/40 p-4 sm:p-5">
                                      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-xl border-2 border-red-400/80 motion-safe:animate-pulse" />
                                      <p className="text-xs font-black uppercase tracking-wider text-red-300">
                                        Sak #{pending.inquiryId} · Samtale #{pending.threadId} krever svar
                                      </p>
                                      <p className="mt-1 text-sm font-black text-white">{customerName(inquiry)}</p>
                                      <p className="mt-1 text-xs text-slate-300">
                                        {pending.count} ubesvart{pending.count === 1 ? "" : "e"} melding{pending.count === 1 ? "" : "er"}
                                        {pending.oldestAt ? ` · Eldste melding: ${pending.oldestAt}` : ""}
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setView("meldinger");
                                        }}
                                        className="mt-auto inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-3 py-2.5 text-xs font-black text-white hover:bg-red-600"
                                      >
                                        Åpne kundemeldinger <ArrowUpRight className="h-3.5 w-3.5" />
                                      </button>
                                    </article>
                                  );
                                })}
                                {actionableTasks.map(({ task, inquiry }) => {
                                  const tone = actionTone(inquiry);
                                  const ActionIcon = tone.icon;
                                  const booking = parseInquiryBooking(inquiry);
                                  const report2AwaitingApproval = task.title === "Fullfør kontrolliste for Rapport 2" && report2ApprovalStates[String(normalizeInquiryId(inquiry.id))] === "awaiting_pm";
                                  const nextAction = report2AwaitingApproval ? "Godkjenn eller returner Rapport 2" : task.title || actionLabel(inquiry);

                                  return (
                                    <article
                                      key={task.id}
                                      className={`relative isolate flex h-full min-w-0 flex-col rounded-xl border p-4 sm:p-5 ${task.on_hold === true ? "border-amber-500/40 bg-amber-950/20" : "border-red-500/60 bg-red-950/40"}`}
                                    >
                                      {task.on_hold !== true && <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-xl border-2 border-red-400/80 motion-safe:animate-pulse" />}
                                      <div className="flex flex-1 items-start gap-3">
                                        <div
                                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border ${task.on_hold === true ? tone.iconClass : "border-red-500/40 bg-red-500/10 text-red-300"}`}
                                        >
                                          <ActionIcon className="h-5 w-5" />
                                        </div>

                                        <div className="flex min-w-0 flex-1 flex-col self-stretch gap-3">
                                          <div className="flex min-h-[76px] flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0">
                                              <p className="text-xs font-black uppercase tracking-wider text-slate-300">
                                                Sak #{inquiry.id} · {task.offer_number ? `Tilbud ${task.offer_number}` : `Oppgave #${task.id}`}
                                              </p>
                                              <h4 className="mt-1 break-words text-sm font-black text-white">
                                                {customerName(inquiry)}
                                              </h4>
                                              <p className="mt-1 break-words text-xs text-slate-300">
                                                {fullAddress(inquiry) || "Adresse ikke oppgitt"}
                                              </p>
                                            </div>

                                            <span
                                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-black ${task.on_hold === true ? tone.badgeClass : "border-red-500/40 bg-red-500/10 text-red-200"}`}
                                            >
                                              {tone.badge}
                                            </span>
                                          </div>

                                          {task.on_hold === true && (
  <div role="status" className="mt-4 rounded-xl border border-amber-400/50 bg-amber-400/10 px-4 py-3 text-xs font-bold text-amber-200">
    På vent – videre arbeid avventer administratorens gjenopptakelse.
  </div>
)}
<div className={`min-h-[104px] rounded-xl border bg-slate-950/35 px-4 py-3 ${task.on_hold === true ? "border-slate-800" : "border-red-500/25"}`}>
                                            <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                                              Neste handling
                                            </p>
                                            <p className="mt-1 text-xs font-black text-slate-200">
                                              {nextAction}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-300">
                                              {task.title === "Fullfør kontrolliste for Rapport 2" && task.actual_work?.completed_on ? (
                                                <span className="text-emerald-300">
                                                  {task.actual_work.work_type === "service" ? "Servicearbeid" : task.actual_work.work_type === "vedlikehold" ? "Vedlikehold" : task.actual_work.work_type === "varig_utbedring" ? "Utbedring" : "Arbeid"} utført {task.actual_work.completed_on.split("-").reverse().join(".")}
                                                </span>
                                              ) : task.title === "Arbeidsavtale: fastsett oppstartsdato" ? (
                                                "Utbedringsarbeid · Oppstartsdato ikke fastsatt"
                                              ) : (
                                                <>
                                                  {inquiry.stage === "digital_befaring"
                                                    ? "Digital befaring"
                                                    : serviceLabel(inquiry.recommended_service)}
                                                  {booking
                                                    ? ` · ${formatBooking(booking)}`
                                                    : " · Tidspunkt ikke satt"}
                                                </>
                                              )}
                                            </p>
                                          </div>

                                          <div className="mt-auto grid gap-2 pt-1">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                 if (task.on_hold === true) return;
                                                 if (report2AwaitingApproval) {
                                                    openApproval(inquiry);
                                                    return;
                                                  }
                                                  if (task.title === "Fullfør kontrolliste for Rapport 2") {
                                                   setStandaloneWorkInquiry(inquiry);
                                                   return;
                                                 }
                                                 if (isRetrospectiveTask(task)) {
                                                   const id = normalizeInquiryId(inquiry.id);
                                                   if (!id) return;
                                                   setStandaloneChecklistInquiry(inquiry);
                                                   return;
                                                 }
                                                 if (onBackToAdmin) {
                                                   setQuickAgreementTaskId((current) => current === task.id ? null : task.id);
                                                   return;
                                                 }
                                                 if (task.title.startsWith("Arbeidsavtale:") && /fastsett oppstartsdato/i.test(task.title)) {
                                                    setQuickAgreementTaskId((current) => current === task.id ? null : task.id);
                                                  } else if (
                                                    approvalStates[String(normalizeInquiryId(inquiry.id))] === "awaiting_pm"
                                                  ) {
                                                    openApproval(inquiry);
                                                  } else {
                                                    openInquiry(inquiry);
                                                  }
                                               }}
                                              disabled={task.on_hold === true} className={`inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-center text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${task.on_hold === true ? "bg-amber-500 text-slate-950" : "bg-red-700 text-white hover:bg-red-600"}`}
                                            >
                                              {task.on_hold === true ? "Oppdrag på vent" : nextAction}
                                              <ArrowUpRight className="h-3.5 w-3.5" />
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => openInquiry(inquiry)}
                                              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-xs font-black text-slate-300 transition hover:border-slate-600 hover:text-white"
                                            >
                                              Åpne oppdrag
                                              <ChevronRight className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                            {task.on_hold !== true && quickAgreementTaskId === task.id && /fastsett oppstartsdato/i.test(task.title) && (
                                              <QuickAgreementPlanning
                                                key={`${task.id}-${inquiry.id}`}
                                                inquiryId={normalizeInquiryId(inquiry.id)}
                                                offerId={task.offer_id} previewMode={Boolean(onBackToAdmin)}
                                                onSaved={async () => {
                                                  const token = window.localStorage.getItem("taklekkasjevakten_project_manager_session");
                                                  if (!token) return;
                                                  const response = await fetch(apiUrl("/project_manager_tasks.php"), {
                                                    method: "POST",
                                                    cache: "no-store",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ session_token: token }),
                                                  });
                                                  const data = await response.json();
                                                  if (response.ok && data.success === true && Array.isArray(data.tasks)) {
                                                    setCoreTasks(data.tasks);
                                                  }
                                                }}
                                              />
                                            )}
                                        </div>
                                      </div>
                                    </article>
                                  );
                                })}

                                {!coreTasksLoading && !coreTasksError && actionCount === 0 && (
                                  <div className="col-span-full px-5 py-10 text-center">
                                    <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500/70" />
                                    <p className="mt-3 text-xs font-bold text-slate-300">
                                      Ingen saker krever handling akkurat nå.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </section>

                          <section className="overflow-hidden rounded-2xl border border-[#754957] bg-[#2b1924] shadow-[0_12px_38px_rgba(0,0,0,0.10)]">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
                              <div className="flex gap-2" role="tablist" aria-label="Saksoversikt">
                                <button type="button" role="tab" aria-selected={overviewBottomTab === "active"}
                                  onClick={() => setOverviewBottomTab("active")}
                                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${overviewBottomTab === "active" ? "border border-amber-500/40 bg-amber-500/10 text-orange-300" : "border border-transparent text-slate-200 hover:bg-slate-900 hover:text-white"}`}>
                                  <Briefcase className="h-4 w-4" /> Aktive saker
                                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs text-slate-950">{visibleActive.length}</span>
                                </button>
                                <button type="button" role="tab" aria-selected={overviewBottomTab === "activity"}
                                  onClick={() => setOverviewBottomTab("activity")}
                                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${overviewBottomTab === "activity" ? "border border-amber-500/40 bg-amber-500/10 text-orange-300" : "border border-transparent text-slate-200 hover:bg-slate-900 hover:text-white"}`}>
                                  <Clock3 className="h-4 w-4" /> Siste aktivitet
                                </button>
                              </div>
                    <div className="relative min-w-[160px] flex-1 sm:max-w-[320px]">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
                      <input
                        aria-label="Søk i oppdrag"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Søk kunde, adresse eller ID..."
                        className="w-full rounded-xl border border-slate-800 bg-[#291915] py-3 pl-9 pr-3 text-xs outline-none transition focus:border-orange-400/70 "
                      />
                    </div>
                              <button type="button" onClick={() => setOverviewStatusFilter(null)}
                                className="shrink-0 text-[13px] font-bold text-[#e1a7b6] hover:text-white">Se alle saker →</button>
                            </div>
                            <div className="px-5 py-3 text-[13px] text-slate-300">
                              {overviewBottomTab === "active" ? "Åpne en sak for kontroll, rapport og oppfølging." : "Nyeste registrerte hendelser for planlagte oppdrag."}
                            </div>

                            {overviewBottomTab === "active" && (
                            <div>

                              {/* Responsive active-case cards, preserving current workflow calculations. */}
                              <div className="grid gap-4 px-4 pb-5 pt-2 lg:grid-cols-2 2xl:grid-cols-3 sm:px-5">
                                {visibleActive.map(({ inquiry }) => {
                                  const booking = parseInquiryBooking(inquiry);
                                  const progress = inquiryProgress(inquiry);
                                  const inquiryKey = normalizeInquiryId(inquiry.id).toString();
                                  const scheduleForInquiry = fieldScheduleOverview[inquiryKey] || null;

                                  // New remediation agreement supersedes the original inspection booking.
                                  const currentWorkflow = caseCardWorkflow[inquiryKey];
                                  const currentOffer = currentWorkflow?.offer || null;
                                  const agreementProposal = currentWorkflow?.proposal || null;
                                  const currentOfferStatus = String(currentOffer?.status || "").toLowerCase();
                                  const agreementStatus = String(agreementProposal?.status || "").toLowerCase();
                                  const hasCurrentRemediation = Boolean(currentOffer);
                                  const pendingOffer = hasCurrentRemediation &&
                                    ["publisert", "sendt", "sendt_til_kunde", "tilbud_sendt"].includes(currentOfferStatus);
                                  const acceptedOffer = hasCurrentRemediation && currentOfferStatus === "akseptert";
                                  const statusFromAgreement = agreementStatus === "pending_customer"
                                    ? "Venter på kundens svar på oppstartsdato"
                                    : agreementStatus === "approved" ? "Oppstartsdato godkjent"
                                    : agreementStatus === "change_requested" ? "Kunden ønsker ny dato"
                                    : "";
                                  const displayStatus = statusFromAgreement || (
                                    pendingOffer ? "Tilbud sendt · venter på kunde" :
                                    acceptedOffer ? "Utbedringstilbud akseptert" : progress.label
                                  );
                                  const displayNextAction = agreementStatus === "pending_customer"
                                    ? "Avventer at kunden godkjenner eller foreslår en annen oppstartsdato"
                                    : agreementStatus === "approved"
                                    ? "Arbeidsdato godkjent · følg opp arbeidsavtalen"
                                    : agreementStatus === "change_requested"
                                    ? "Behandle kundens ønske om ny oppstartsdato"
                                    : pendingOffer ? "Avventer kundens svar på utbedringstilbudet"
                                    : acceptedOffer && !currentWorkflow?.scheduleChecked
                                    ? "Arbeidsdatoens godkjenningsstatus kan ikke bekreftes"
                                    : acceptedOffer ? "Fastsett oppstartsdato og send til kunden for godkjenning"
                                    : progressNextAction(inquiry, booking);
                                  const progressClass = pendingOffer || agreementStatus === "pending_customer" ||
                                    acceptedOffer && agreementStatus !== "approved"
                                    ? "border-amber-400/40 bg-amber-500/20 text-amber-100"
                                    : agreementStatus === "approved" ||
                                    ["planned", "report_done", "completed", "followup_confirmed"].includes(progress.key)
                                    ? "border-emerald-400/35 bg-emerald-500/20 text-emerald-100"
                                    : ["today", "report_review"].includes(progress.key)
                                    ? "border-blue-400/35 bg-blue-500/20 text-blue-100"
                                    : ["planning", "followup_waiting", "waiting", "followup_customer"].includes(progress.key)
                                    ? "border-amber-400/35 bg-amber-500/20 text-amber-100"
                                    : progress.key === "followup_declined"
                                    ? "border-red-400/35 bg-red-500/20 text-red-100"
                                    : "border-white/20 bg-black/25 text-slate-100";
                                  const appointmentLabel = hasCurrentRemediation
                                    ? agreementProposal?.proposed_start_date
                                      ? new Date(`${agreementProposal.proposed_start_date}T12:00:00`).toLocaleDateString("nb-NO")
                                      : "Ikke fastsatt"
                                    : confirmedBooking(inquiry)
                                      ? formatBooking(confirmedBooking(inquiry))
                                      : booking ? formatBooking(booking) : "Ikke fastsatt";
                                  const workStageLabel = hasCurrentRemediation
                                    ? String(currentOffer?.offer_context || "").toLowerCase() === "followup"
                                      ? "Varig utbedring"
                                      : "Service / utbedring"
                                    : serviceLabel(scheduleForInquiry?.service || inquiry.recommended_service || inquiry.inquiry_type);
                                  const workStatusLabel = hasCurrentRemediation ? displayStatus : progress.subtitle || displayStatus;

                                  return (
                                    <button
                                      key={inquiry.id}
                                      type="button"
                                      onClick={() => openInquiry(inquiry)}
                                      aria-label={`Åpne oppdrag ${inquiry.id} for ${customerName(inquiry)}`}
                                      className="group relative flex min-h-[340px] w-full flex-col overflow-hidden rounded-[22px] border border-[#9c6270]/60 bg-[#462731] text-left text-white shadow-[0_14px_34px_rgba(0,0,0,0.18)] transition-all hover:-translate-y-0.5 hover:border-rose-300/60 hover:shadow-[0_18px_40px_rgba(0,0,0,0.26)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
                                    >
                                      <ProjectManagerCasePhoto inquiryId={normalizeInquiryId(inquiry.id)} />
                                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(29,11,20,.52)_0%,rgba(35,14,25,.70)_37%,rgba(48,24,36,.97)_72%,#35202b_100%)]" />
                                      <div className="relative z-10 flex h-full w-full flex-1 flex-col gap-3 p-4 sm:p-5">
                                        <div className="flex items-start justify-between gap-3">
                                          <span className="inline-flex items-center rounded-full border border-orange-300/40 bg-[#2a111c]/75 px-3 py-1 text-[11px] font-black text-white backdrop-blur">Sak #{inquiry.id}</span>
                                          <ArrowUpRight className="h-5 w-5 shrink-0 text-rose-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </div>
                                        <div className="min-w-0">
                                          <h4 className="break-words text-base font-black leading-6 tracking-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,.5)]">
                                            {customerName(inquiry)}
                                          </h4>
                                          <p className="mt-1 text-xs leading-5 text-rose-50/95 drop-shadow-[0_1px_2px_rgba(0,0,0,.65)]">
                                            {fullAddress(inquiry) || "Adresse ikke registrert"}
                                          </p>
                                          <p className="mt-1 text-[11px] text-rose-100/80">
                                            {[inquiry.roof_type || inquiry.roofType, inquiry.building_type].filter(Boolean).join(" · ") || "Eiendomsinformasjon ikke registrert"}
                                          </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-orange-400/40 bg-orange-500/15 px-2.5 py-1 text-[11px] font-bold text-orange-100 backdrop-blur">
                                            <Wrench className="h-3.5 w-3.5 shrink-0" />
                                            {workStageLabel}
                                          </span>
                                          <span className={`inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur ${progressClass}`}>
                                            {displayStatus}
                                          </span>
                                        </div>
                                        <div className="mt-auto space-y-3 border-t border-rose-200/20 pt-3">
                                          <div className="grid grid-cols-2 gap-3 text-xs">
                                            <div className="min-w-0">
                                              <p className="text-[10px] font-semibold text-rose-100/75">Avtale / dato</p>
                                              <p className="mt-1 break-words font-bold text-white">{appointmentLabel}</p>
                                            </div>
                                            <div className="min-w-0">
                                              <p className="text-[10px] font-semibold text-rose-100/75">Arbeidsstatus</p>
                                              <p className="mt-1 break-words font-bold text-white">{workStatusLabel}</p>
                                            </div>
                                          </div>
                                          <div className="rounded-xl border border-white/15 bg-[#24121b]/65 px-3 py-2.5 backdrop-blur-sm">
                                            <p className="text-[10px] font-bold uppercase tracking-wide text-orange-200">Neste handling</p>
                                            <p className="mt-1 text-xs font-semibold leading-5 text-white">{displayNextAction}</p>
                                          </div>
                                          <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/40 bg-[#783b53]/80 px-4 py-2.5 text-xs font-black text-white transition-colors group-hover:bg-[#94506a]">
                                            Åpne oppdrag <ArrowUpRight className="h-4 w-4" />
                                          </span>
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}

                                {visibleActive.length === 0 && (
                                  <div className="px-5 py-12 text-center">
                                    <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
                                    <p className="mt-3 text-xs text-slate-300">
                                      Ingen aktive oppdrag i valgt filter.
                                    </p>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3 text-xs text-slate-300">
                                <span>
                                  Viser alle {visibleActive.length} aktive saker
                                </span>
                                <span className="font-bold text-blue-400">Alle viste</span>
                              </div>
                            </div>
                            )}

                            {overviewBottomTab === "activity" && (
                            <div>

                              <div className="divide-y divide-slate-800/80 px-3">
                                {scheduledInquiries
                                  .slice(-4)
                                  .reverse()
                                  .map(({ inquiry, booking }, index) => {
                                    const progress = inquiryProgress(inquiry);
                                    const Icon =
                                      progress.key === "report_done"
                                        ? CheckCircle2
                                        : progress.key === "planning"
                                          ? Clock3
                                          : FileText;

                                    return (
                                      <button
                                        key={`${inquiry.id}-${index}`}
                                        type="button"
                                        onClick={() => openInquiry(inquiry)}
                                        className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-slate-900/30"
                                      >
                                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-800 bg-slate-950/50 text-blue-400">
                                          <Icon className="h-4 w-4" />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-xs font-black text-slate-200">
                                            {progress.label}
                                          </p>
                                          <p className="mt-1 truncate text-[11px] text-slate-400">
                                            {customerName(inquiry)} · Sak #{inquiry.id}
                                          </p>
                                        </div>

                                        <div className="shrink-0 text-right">
                                          <p className="text-[11px] text-slate-200">
                                            {booking.toLocaleDateString("nb-NO")}
                                          </p>
                                          <p className="mt-1 text-[11px] text-slate-400">
                                            {booking.toLocaleTimeString("nb-NO", {
                                              hour: "2-digit",
                                              minute: "2-digit",
                                            })}
                                          </p>
                                        </div>
                                      </button>
                                    );
                                  })}

                                {scheduledInquiries.length === 0 && (
                                  <div className="px-5 py-10 text-center">
                                    <p className="text-xs text-slate-300">
                                      Ingen aktivitet å vise.
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                            )}
                          </section>
                        </>
                      )}
                    </>
                  );
                })()}
              </>
            ) : (
              <section className="bg-[#241610] border border-slate-800 rounded-2xl p-5 md:p-6 space-y-5">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/80 pb-4"><div><h2 className="text-xl font-black flex items-center gap-2"><CalendarDays className="w-5 h-5 text-orange-300" /> Kalender</h2><p className="text-[13px] text-slate-200 mt-1">Alle avtalte oppdrag med dato og klokkeslett.</p></div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => setOverviewDisplay("liste")} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white">Til liste</button><button type="button" onClick={() => setCalendarCursor(new Date())} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white">I dag</button><div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl overflow-hidden"><button type="button" onClick={() => moveCalendar(-1)} className="p-2.5 text-slate-200 hover:text-white hover:bg-slate-900"><ChevronLeft className="w-4 h-4" /></button><div className="min-w-[180px] px-3 text-center text-xs font-extrabold capitalize">{calendarTitle}</div><button type="button" onClick={() => moveCalendar(1)} className="p-2.5 text-slate-200 hover:text-white hover:bg-slate-900"><ChevronRight className="w-4 h-4" /></button></div><div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1">{([ ["maaned", "Måned"], ["uke", "Uke"], ["dag", "Dag"] ] as [CalendarView, string][]).map(([value, label]) => <button key={value} type="button" onClick={() => setCalendarView(value)} className={`px-3 py-1.5 rounded-lg text-[13px] font-extrabold transition-all ${calendarView === value ? "bg-[#ff951a] text-slate-950" : "text-slate-200 hover:text-white"}`}>{label}</button>)}</div></div></div>
                {scheduledInquiries.length === 0 ? <div className="py-10 text-center text-xs text-slate-300">Ingen avtalte oppdrag med dato og klokkeslett.</div> : calendarView === "maaned" ? <div><div className="grid grid-cols-7 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-300 font-extrabold">{["Man","Tir","Ons","Tor","Fre","Lør","Søn"].map((day) => <div key={day} className="px-2 py-2">{day}</div>)}</div><div className="grid grid-cols-7 border-l border-t border-slate-800">{monthDays.map((day) => { const events = scheduledInquiries.filter((item) => sameDay(item.booking, day)); const isCurrentMonth = day.getMonth() === calendarCursor.getMonth(); const isToday = sameDay(day, new Date()); return <div key={day.toISOString()} className={`min-h-[112px] border-r border-b border-slate-800 p-2 ${isCurrentMonth ? "bg-slate-950/30" : "bg-slate-950/10"}`}><div className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold ${isToday ? "bg-[#ff951a] text-slate-950" : isCurrentMonth ? "text-slate-300" : "text-slate-400"}`}>{day.getDate()}</div><div className="space-y-1 mt-1">{events.slice(0,3).map(({inquiry,booking}) => <button key={inquiry.id} type="button" onClick={() => openInquiry(inquiry)} className="w-full text-left rounded-lg bg-amber-500/10 border border-amber-500/20 px-2 py-1.5 hover:bg-amber-500/20"><div className="text-xs font-black text-amber-400">{booking.toLocaleTimeString("nb-NO", {hour:"2-digit",minute:"2-digit"})} · #{inquiry.id}</div><div className="text-xs text-slate-200 truncate mt-0.5">{customerName(inquiry)}</div></button>)}</div></div>; })}</div></div> : calendarView === "uke" ? <div className="grid grid-cols-1 md:grid-cols-7 gap-2">{weekDays.map((day) => { const events = scheduledInquiries.filter((item) => sameDay(item.booking, day)); const isToday = sameDay(day, new Date()); return <div key={day.toISOString()} className={`rounded-2xl border p-3 min-h-[180px] ${isToday ? "border-amber-500/40 bg-amber-500/5" : "border-slate-800 bg-slate-950/40"}`}><div className="border-b border-slate-800 pb-2 mb-2"><div className="text-xs uppercase font-extrabold text-slate-300">{new Intl.DateTimeFormat("nb-NO", {weekday:"short"}).format(day)}</div><div className="text-lg font-black">{day.getDate()}</div></div><div className="space-y-2">{events.length === 0 ? <p className="text-xs text-slate-400">Ingen avtaler</p> : events.map(({inquiry,booking}) => <button key={inquiry.id} type="button" onClick={() => openInquiry(inquiry)} className="w-full text-left rounded-xl bg-slate-900 border border-slate-800 p-2 hover:border-amber-500/40"><div className="text-xs font-black text-amber-400">{booking.toLocaleTimeString("nb-NO", {hour:"2-digit",minute:"2-digit"})}</div><div className="text-xs font-bold text-white truncate mt-1">{customerName(inquiry)}</div></button>)}</div></div>; })}</div> : <div className="space-y-2">{scheduledInquiries.filter((item) => sameDay(item.booking, calendarCursor)).map(({inquiry,booking}) => <button key={inquiry.id} type="button" onClick={() => openInquiry(inquiry)} className="w-full bg-slate-950 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 text-left"><div className="w-20 shrink-0"><div className="text-xl font-black text-amber-400">{booking.toLocaleTimeString("nb-NO", {hour:"2-digit",minute:"2-digit"})}</div></div><div className="flex-1 min-w-0"><div className="font-extrabold text-sm text-white">{customerName(inquiry)} · Oppdrag #{inquiry.id}</div><div className="text-[13px] text-slate-200 mt-1">{fullAddress(inquiry)}</div></div><ArrowUpRight className="w-4 h-4 text-slate-300" /></button>)}</div>}
              </section>
            )}

            {detailInquiry && (
              <div
                className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
                onMouseDown={(e) => {
                  if (e.currentTarget === e.target) setDetailInquiry(null);
                }}
              >
                <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#211612] border border-slate-700 rounded-3xl shadow-2xl">
                  <div className="sticky top-0 bg-[#211612] border-b border-slate-800 px-6 py-5 flex items-start justify-between gap-4 z-10">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-amber-400 font-extrabold">Oppdrag #{detailInquiry.id}</p>
                      <h3 className="text-xl font-extrabold text-white mt-1">{customerName(detailInquiry)}</h3>
                      <p className="text-xs text-slate-200 mt-1">{serviceLabel(fieldServiceForInquiry(detailInquiry))}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailInquiry(null)}
                      className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 hover:text-white hover:border-slate-600 text-xl leading-none"
                      aria-label="Lukk detaljer"
                    >
                      ×
                    </button>
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Dato og tid</span>
                        <p className="text-sm text-amber-400 font-extrabold mt-1">{formatBooking(parseInquiryBooking(detailInquiry))}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Fase / status</span>
                        <p className="text-sm text-white font-bold mt-1">{stageLabel(detailInquiry.stage)} · {detailInquiry.status || "planlagt"}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:col-span-2">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Adresse</span>
                        <p className="text-sm text-slate-200 font-bold mt-1">
                          {streetAddress(detailInquiry) || "Ikke oppgitt"}
                        </p>
                        {postalPlace(detailInquiry) && (
                          <p className="text-sm text-slate-200 font-bold mt-0.5">
                            {postalPlace(detailInquiry)}
                          </p>
                        )}
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Telefon</span>
                        <p className="text-sm text-slate-200 font-bold mt-1">{detailInquiry.phone || "Ikke oppgitt"}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">E-post</span>
                        <p className="text-sm text-slate-200 font-bold mt-1 break-all">{detailInquiry.email || "Ikke oppgitt"}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Taktype</span>
                        <p className="text-sm text-slate-200 font-bold mt-1">{detailInquiry.roof_type || detailInquiry.roofType || "Ikke oppgitt"}</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Bygningstype</span>
                        <p className="text-sm text-slate-200 font-bold mt-1">{detailInquiry.building_type || "Ikke oppgitt"}</p>
                      </div>
                    </div>

                    {detailInquiry.notes && (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
                        <span className="text-[11px] uppercase tracking-wider text-slate-300 font-extrabold">Oppdragsnotater</span>
                        <p className="text-xs text-slate-300 whitespace-pre-wrap leading-5 mt-2">{detailInquiry.notes}</p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDetailInquiry(null)}
                        className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs font-extrabold hover:border-slate-600"
                      >
                        Lukk
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const inquiry = detailInquiry;
                          const id = normalizeInquiryId(inquiry.id);
                          if (!id) return;
                          setActiveInquiryId(id);
                          setDetailInquiry(null);
                          setView("eiendom");
                        }}
                        className="px-4 py-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-cyan-500/10"
                      >
                        <Building2 className="w-4 h-4" />
                        Eiendom & byggesak
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const inquiry = detailInquiry;
                          setDetailInquiry(null);
                          openInquiry(inquiry);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#ff951a] hover:bg-orange-400 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-2"
                      >
                        Åpne oppdrag
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === "felt" && overviewInquiry &&
          focusedChecklistInquiryId === normalizeInquiryId(overviewInquiry.id) ? (
          <section className="space-y-4" aria-label="Fullfør manglende sjekkliste">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-[#231912] p-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                  Sak #{normalizeInquiryId(overviewInquiry.id)} · Etterregistrering
                </p>
                <h2 className="mt-1 text-lg font-black text-white">Fullfør manglende sjekkliste</h2>
                <p className="mt-1 text-xs text-slate-300">
                  {fullAddress(overviewInquiry)} · Den eksisterende sjekklisten, med lagrede punkter bevart.
                </p>
              </div>
              <button type="button" onClick={() => {
                setFocusedChecklistInquiryId(null);
                setFieldWorkspaceTab("oversikt");
              }} className="rounded-lg border border-slate-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">
                Åpne hele oppdraget
              </button>
            </div>
            {onBackToAdmin ? (
              <div className="space-y-3 rounded-xl border border-slate-700 p-4">
                <p className="text-xs text-slate-300">Skrivebeskyttet administratorvisning av eksisterende sjekkliste.</p>
                {loadingChecklistSummary ? (
                  <p className="text-sm text-slate-300">Henter sjekklisten …</p>
                ) : checklistRows.length === 0 ? (
                  <p className="text-sm text-slate-300">Ingen registrerte kontrollpunkter.</p>
                ) : checklistRows.map(item => (
                  <article key={item.id} className="rounded-xl border border-slate-700/60 bg-[#130f21] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-semibold text-white">{item.item_title}</p>
                      <span className="text-xs font-bold uppercase text-amber-200">{item.status || "Ikke vurdert"}</span>
                    </div>
                    {item.comment && <p className="mt-2 whitespace-pre-wrap text-xs text-slate-300">{item.comment}</p>}
                    <div className="mt-2 flex gap-3 text-xs">
                      {item.photo_url && <a href={apiAssetUrl(item.photo_url)} target="_blank" rel="noreferrer" className="text-rose-200 underline">Bilde</a>}
                      {item.audio_url && <a href={apiAssetUrl(item.audio_url)} target="_blank" rel="noreferrer" className="text-rose-200 underline">Lydnotat</a>}
                    </div>
                  </article>
                ))}
              </div>
            ) : <ChecklistManager
              retrospective
              inquiryId={normalizeInquiryId(overviewInquiry.id)}
              initialRoofType={overviewInquiry.roof_type || overviewInquiry.roofType || "Flatt tak"}
              onChange={() => fetchChecklistSummary(normalizeInquiryId(overviewInquiry.id))}
              onComplete={async () => {
                await fetchChecklistSummary(normalizeInquiryId(overviewInquiry.id));
                setFocusedChecklistInquiryId(null);
                setFieldWorkspaceTab("oppsummering");
              }}
            />}
          </section>
        ) : view === "felt" && overviewInquiry && (
          <div className="space-y-6">
            {fieldSchedule?.id && fieldSchedule.schedule_date &&
              ["bekreftet", "planlagt"].includes(String(fieldSchedule.status || "").toLowerCase()) &&
              !onBackToAdmin && (
                <CustomerCancellation
                  inquiryId={normalizeInquiryId(overviewInquiry.id)}
                  scheduleId={Number(fieldSchedule.id)}
                  scheduledDate={fieldSchedule.schedule_date}
                  onSaved={async () => {
                    await fetchInquiries();
                    await fetchFieldSchedule(normalizeInquiryId(overviewInquiry.id));
                  }}
                />
              )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setView("oversikt")}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Tilbake til oversikt
              </button>

              <button
                type="button"
                onClick={() => setView("eiendom")}
                className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/30 rounded-xl text-xs font-extrabold text-cyan-300 flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                Eiendom & byggesak
              </button>
            </div>

            {!isDigitalInspection && fieldWorkspaceTab !== "oversikt" && (
              <section
                aria-label="Arbeidsstatus og navigasjon"
                className="sticky top-[76px] z-30 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#1e1411]/95 p-3 shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur-xl"
              >
                <button
                  type="button"
                  onClick={() => setFieldWorkspaceTab("oversikt")}
                  aria-current={undefined}
                  title="Gå tilbake til oppdragsoversikten"
                  className="mr-2 rounded-lg px-1 py-2 text-xs font-black uppercase tracking-wide text-stone-200 transition-colors hover:text-orange-300"
                >
                  Arbeidsstatus
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500/10 px-3 py-2 text-xs font-semibold text-teal-200">
                  <ClipboardCheck className="h-3.5 w-3.5" />{checklistDone}/{checklistTotal} kontrollpunkter
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200">
                  <AlertTriangle className="h-3.5 w-3.5" />{checklistDeviations} avvik
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200">
                  <FileText className="h-3.5 w-3.5" />{documentOverview[String(normalizeInquiryId(overviewInquiry.id))] ?? 0} bilder
                </span>
                <div className="ml-auto flex flex-wrap gap-2">
                  {([
                    { key: "kontroll", title: overviewInquiry.recommended_service === "service" ? "Arbeid" : "Kontroll", icon: Wrench },
                    { key: "dokumentasjon", title: "Dokumentasjon", icon: Camera },
                    { key: "rapport", title: "Rapport", icon: FileText },
                  ] as const).map(({ key, title, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFieldWorkspaceTab(key)}
                      aria-current={fieldWorkspaceTab === key ? "page" : undefined}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${fieldWorkspaceTab === key ? "border-orange-400/55 bg-orange-500/15 text-orange-200" : "border-white/15 bg-black/10 text-white hover:border-orange-400/40 hover:bg-white/10"}`}
                    >
                      <Icon className="h-4 w-4" />{title}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {overviewInquiry &&
              (isDigitalInspection || fieldWorkspaceTab === "oversikt") && (
              <div className="space-y-5">
                <SharedProjectStatus key={String(overviewInquiry.id)+":"+Boolean(onBackToAdmin)} inquiryId={normalizeInquiryId(overviewInquiry.id)} admin={Boolean(onBackToAdmin)} />
                {/* PM_DASHBOARD_V3: purely visual arrangement around existing workflows */}
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
                  <div className="min-w-0 space-y-4">
                    <section className="overflow-hidden rounded-[24px] border border-cyan-500/20 bg-gradient-to-br from-[#12233a] via-[#17192b] to-[#160f1e] shadow-xl">
                      <div className="grid gap-5 p-4 md:p-5 xl:grid-cols-[minmax(220px,0.85fr)_minmax(0,1.15fr)]">
                        <div className="relative min-h-[230px] overflow-hidden rounded-2xl bg-slate-950 xl:min-h-[300px]">
                          {propertyImage?.image_url ? (
                            <img src={propertyImage.image_url} alt={`Eiendommen ${fullAddress(overviewInquiry)}`} className="absolute inset-0 h-full w-full object-cover" />
                          ) : <div className="grid h-full min-h-[230px] place-items-center text-cyan-300"><Home className="h-12 w-12" /></div>}
                          {propertyImage && <span className="absolute bottom-3 left-3 rounded-xl border border-white/20 bg-slate-950/80 px-3 py-1.5 text-[11px] text-white backdrop-blur">{propertyImage.source === "streetview" ? "Fasadebilde" : "Satellittbilde"}</span>}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2"><span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[10px] font-black text-cyan-300">SAK #{overviewInquiry.id}</span><span className="text-xs text-slate-400">{serviceLabel(fieldServiceForInquiry(overviewInquiry))}</span></div>
                            <span className="rounded-xl border border-slate-600/40 px-3 py-1 text-[10px] font-bold text-slate-300">{serviceLabel(fieldServiceForInquiry(overviewInquiry))}</span>
                          </div>
                          <h2 className="mt-5 break-words text-3xl font-black tracking-tight text-white">{streetAddress(overviewInquiry) || "Adresse ikke oppgitt"}</h2>
                          <p className="mt-1 text-lg text-slate-400">{postalPlace(overviewInquiry)}</p>
                          <p className="mt-3 text-sm font-bold text-slate-100">{customerName(overviewInquiry)}</p>
                          <div className="mt-5 grid gap-x-4 gap-y-3 border-t border-white/10 pt-4 sm:grid-cols-2">
                            <div className="min-w-0"><p className="text-[10px] uppercase text-slate-400">Telefon</p>{overviewInquiry.phone ? <a href={`tel:${overviewInquiry.phone}`} className="mt-1 block text-sm font-bold text-cyan-300 hover:underline">{overviewInquiry.phone}</a> : <p className="mt-1 text-xs text-slate-400">Ikke oppgitt</p>}</div>
                            <div className="min-w-0"><p className="text-[10px] uppercase text-slate-400">E-post</p>{overviewInquiry.email ? <a href={`mailto:${overviewInquiry.email}`} className="mt-1 block break-all text-sm font-bold text-cyan-300 hover:underline">{overviewInquiry.email}</a> : <p className="mt-1 text-xs text-slate-400">Ikke oppgitt</p>}</div>
                            <div><p className="text-[10px] uppercase text-slate-400">Taktype</p><p className="mt-1 text-xs font-semibold text-white">{overviewInquiry.roof_type || overviewInquiry.roofType || "Ikke registrert"}</p></div>
                            <div><p className="text-[10px] uppercase text-slate-400">Bygningstype</p><p className="mt-1 text-xs font-semibold text-white">{overviewInquiry.building_type || "Ikke registrert"}</p></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 border-t border-white/10 bg-[#0b1525]/50 p-4">
                        {overviewInquiry.phone && <a href={`tel:${overviewInquiry.phone}`} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-xs font-bold text-cyan-200"><Phone className="h-4 w-4"/> Ring kunde</a>}
                        {overviewInquiry.email && <a href={`mailto:${overviewInquiry.email}`} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-xs font-bold text-cyan-200"><Mail className="h-4 w-4"/> Send e-post</a>}
                        <button type="button" onClick={() => setView("eiendom")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-xs font-bold text-cyan-200"><Building2 className="h-4 w-4"/> Eiendom og byggesak</button>
                        <button type="button" onClick={() => setView("meldinger")} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/40 px-3 py-2.5 text-xs font-bold text-slate-200"><Mail className="h-4 w-4"/> Meldinger</button>
                      </div>
                    </section>
                <section className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#141526]">
                  <button type="button" aria-expanded={legacyInfoOpen}
                    onClick={() => setLegacyInfoOpen(value => !value)}
                    className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-800/40">
                    <span className="flex items-center gap-2 text-sm font-bold text-slate-100">
                      <ClipboardCheck className="h-4 w-4 text-cyan-300" /> Full saksflyt og detaljer
                    </span>
                    <ChevronRight className={`h-4 w-4 shrink-0 text-slate-300 transition-transform ${legacyInfoOpen ? "rotate-90" : ""}`} />
                  </button>
                  {legacyInfoOpen && <div className="border-t border-slate-700/50 p-3">
                <InquiryWorkflowOverview
                  hideWorkStatus
                  inquiry={overviewInquiry}
                  approvalState={approvalStates[String(normalizeInquiryId(overviewInquiry.id))]}
                  reportStatus={report?.status}
                  canReviewReport={!onBackToAdmin && Boolean(window.localStorage.getItem("taklekkasjevakten_project_manager_session"))}
                  checklistCompleted={checklistDone}
                  checklistTotal={checklistTotal}
                  deviations={checklistDeviations}
                  photosCount={documentOverview[String(normalizeInquiryId(overviewInquiry.id))] ?? 0}
                  bookingLabel={confirmedBooking(overviewInquiry) ? formatBooking(confirmedBooking(overviewInquiry)) : null}
                  onOpenApproval={() => openApproval(overviewInquiry)}
                  onOpenReport={() => setFieldWorkspaceTab("rapport")}
                  onOpenControl={() => setFieldWorkspaceTab("kontroll")}
                  onOpenDocumentation={() => setFieldWorkspaceTab("dokumentasjon")}
                  onOpenSchedule={() => setFieldWorkspaceTab("oversikt")}
                />
                  </div>}
                </section>
                    {!isDigitalInspection && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {([
                        { key: "kontroll" as const, label: "Kontrollpunkter", value: `${checklistDone} / ${checklistTotal}`, note: "Åpne kontroll", icon: ClipboardCheck, cls: "border-teal-500/30 bg-teal-500/[0.06] text-teal-300" },
                        { key: "kontroll" as const, label: "Avvik", value: String(checklistDeviations), note: "Se avvik", icon: AlertTriangle, cls: "border-red-500/30 bg-red-500/[0.06] text-red-300" },
                        { key: "dokumentasjon" as const, label: "Bilder", value: String(documentOverview[String(normalizeInquiryId(overviewInquiry.id))] ?? 0), note: "Feltbilder", icon: Camera, cls: "border-violet-500/30 bg-violet-500/[0.06] text-violet-300" },
                        { key: "rapport" as const, label: "Rapport", value: report ? "Rapport 1" : "—", note: reportStatusLabel(report?.status), icon: FileText, cls: "border-blue-500/30 bg-blue-500/[0.06] text-blue-300" },
                      ]).map((stat,index) => <button key={`${stat.label}-${index}`} type="button" onClick={() => setFieldWorkspaceTab(stat.key)} className={`rounded-2xl border p-4 text-left transition hover:brightness-125 ${stat.cls}`}>
                        <stat.icon className="h-5 w-5"/><p className="mt-3 text-xs text-slate-200">{stat.label}</p><p className="mt-1 text-2xl font-black text-white">{stat.value}</p><p className="mt-2 text-[11px]">{stat.note}</p>
                      </button>)}
                    </div>}
                    <section className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#111526]">
                      <div className="flex flex-wrap gap-1 border-b border-slate-700/50 p-2" role="tablist" aria-label="Informasjon for valgt oppdrag">
                        {([
                          { id: "oversikt", label: "Oversikt" },
                          ...(!isDigitalInspection ? [
                            { id: "sjekklister", label: "Sjekklister" },
                            { id: "bilder", label: "Bilder" },
                            { id: "rapporter", label: "Rapporter" },
                          ] : []),
                          { id: "dokumenter", label: "Dokumenter" },
                          { id: "meldinger", label: "Meldinger" },
                          { id: "team", label: "Team" },
                        ] as { id: CasePanelTab; label: string }[]).map(tab => (
                          <button key={tab.id} type="button" role="tab"
                            aria-selected={casePanelTab === tab.id}
                            onClick={() => setCasePanelTab(tab.id)}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${casePanelTab === tab.id
                              ? "border-b-2 border-rose-400 bg-rose-500/10 text-rose-100"
                              : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      {casePanelTab === "oversikt" && (
                      <div className="grid gap-3 p-3 xl:grid-cols-2">
                        <article className="min-w-0 rounded-xl border border-slate-700/50 bg-[#130f21] p-4">
                          <h3 className="flex items-center gap-2 text-sm font-bold"><FileText className="h-4 w-4 text-slate-300"/> Kundens henvendelse</h3>
                          <p className="mt-1 text-xs text-slate-400">{fullAddress(overviewInquiry)}</p>
                          <p className={`mt-4 whitespace-pre-wrap break-words text-xs leading-6 text-slate-200 ${fullCustomerRequestOpen ? "" : "line-clamp-5"}`}>{overviewInquiry.notes || "Ingen beskrivelse er registrert på saken."}</p>
                          {Boolean(overviewInquiry.notes) && <button type="button" onClick={() => setFullCustomerRequestOpen(value => !value)} className="mt-3 rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold text-cyan-300">{fullCustomerRequestOpen ? "Vis mindre" : "Vis hele henvendelsen"}</button>}
                        </article>
                        <article className="min-w-0 rounded-xl border border-slate-700/50 bg-[#130f21] p-4">
                          <div className="flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-bold"><Camera className="h-4 w-4 text-slate-300"/> Siste bilder fra oppdraget</h3><button type="button" onClick={() => setFieldWorkspaceTab("dokumentasjon")} className="text-xs font-semibold text-cyan-300">Vis alle →</button></div>
                          {dashboardPhotosLoading ? <p className="mt-5 text-xs text-slate-400">Henter bilder …</p> : dashboardPhotos.length === 0 ? <p className="mt-5 text-xs text-slate-400">Ingen bilder registrert.</p> : <div className="mt-4 grid grid-cols-3 gap-2">
                            {dashboardPhotos.slice(0, 6).map((photo) => <button key={photo.id} type="button" onClick={() => setFieldWorkspaceTab("dokumentasjon")} className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-900"><img src={apiAssetUrl(photo.photo_url)} alt={photo.caption_text || `Feltbilde ${photo.id}`} loading="lazy" className="h-full w-full object-cover" /></button>)}
                          </div>}
                        </article>
                      </div>
                      )}
                      {casePanelTab === "sjekklister" && (
                        <div className="space-y-3 p-4" role="tabpanel">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div><h3 className="text-sm font-bold text-white">Registrerte kontrollpunkter</h3>
                              <p className="mt-1 text-xs text-slate-400">Skrivebeskyttet oversikt over lagrede vurderinger. Ingen kontrollpunkt endres her.</p></div>
                            <button type="button" onClick={() => setFieldWorkspaceTab("kontroll")} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-200">Åpne arbeidskontroll</button>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs">
                            {(["tg0", "tg1", "tg2", "tg3"] as const).map(tg => <span key={tg} className="rounded-lg border border-slate-700 bg-[#1e1520] px-3 py-2 text-slate-200">{tg.toUpperCase()}: {checklistRows.filter(item => (item.status || "").toLowerCase() === tg).length}</span>)}
                            <span className="rounded-lg border border-slate-700 px-3 py-2 text-slate-200">{checklistRows.length} registrert</span>
                          </div>
                          {checklistRows.length === 0 ? <p className="rounded-xl border border-slate-700 p-4 text-xs text-slate-400">Ingen kontrollpunkter returnert for denne saken.</p> : (
                            <div className="space-y-2">{checklistRows.map(item => (
                              <article key={item.id} className="rounded-xl border border-slate-700/60 bg-[#130f21] p-3">
                                <div className="flex items-start justify-between gap-3"><p className="text-xs font-semibold text-white">{item.item_title}</p>
                                  <span className="shrink-0 rounded border border-slate-600 px-2 py-1 text-[10px] font-bold uppercase text-amber-200">{item.status || "Ikke vurdert"}</span></div>
                                {item.comment && <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-300">{item.comment}</p>}
                                <div className="mt-2 flex flex-wrap gap-3 text-xs">
                                  {item.photo_url && <a href={apiAssetUrl(item.photo_url)} target="_blank" rel="noreferrer" className="text-rose-200 underline">Bilde</a>}
                                  {item.audio_url && <a href={apiAssetUrl(item.audio_url)} target="_blank" rel="noreferrer" className="text-rose-200 underline">Lydnotat</a>}
                                </div>
                              </article>
                            ))}</div>
                          )}
                        </div>
                      )}
                      {casePanelTab === "bilder" && (
                        <div className="space-y-3 p-4" role="tabpanel">
                          <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-bold text-white">Bilder fra oppdraget ({dashboardPhotos.length})</h3>
                            <button type="button" onClick={() => setFieldWorkspaceTab("dokumentasjon")} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-200">Åpne bildedokumentasjon</button></div>
                          {dashboardPhotosLoading ? <p className="text-xs text-slate-400">Henter bilder …</p> : dashboardPhotos.length === 0 ? <p className="rounded-xl border border-slate-700 p-4 text-xs text-slate-400">Ingen bilder registrert på dette oppdraget.</p> : (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{dashboardPhotos.map(photo => (
                              <a key={photo.id} href={apiAssetUrl(photo.photo_url)} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-xl border border-slate-700/60 bg-[#130f21]">
                                <img loading="lazy" src={apiAssetUrl(photo.photo_url)} alt={photo.caption_text || `Feltbilde ${photo.id}`} className="aspect-[4/3] w-full object-cover" />
                                <p className="px-3 py-2 text-xs text-slate-300">{photo.caption_text || (photo.documentation_phase ? `Dokumentasjonsfase ${photo.documentation_phase}` : "Bilde fra oppdraget")}</p>
                              </a>
                            ))}</div>
                          )}
                        </div>
                      )}
                      {casePanelTab === "rapporter" && (
                        <div className="space-y-3 p-4" role="tabpanel">
                          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-white">Rapporter</h3><button type="button" onClick={() => setFieldWorkspaceTab("rapport")} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-200">Åpne rapportarbeid</button></div>
                          {([ { label: "Rapport 1 · Teknisk rapport", row: report }, { label: "Rapport 2 · Utførelsesrapport", row: completionReport } ]).map(({label,row}) => (
                            <article key={label} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/60 bg-[#130f21] p-4">
                              <div><p className="text-xs font-bold text-white">{label}</p><p className="mt-1 text-xs text-slate-400">{row ? reportStatusLabel(row.status as ReportStatus) : "Ingen rapport registrert"}</p></div>
                              {row?.pdf_url && <a href={apiAssetUrl(row.pdf_url)} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-200">Vis PDF</a>}
                            </article>
                          ))}
                          {(loadingReport || loadingCompletionReport) && <p className="text-xs text-slate-400">Oppdaterer rapportstatus …</p>}
                          {(reportError || completionReportError) && <p className="text-xs text-amber-200">{reportError || completionReportError}</p>}
                        </div>
                      )}
                      {casePanelTab === "dokumenter" && (
                        <div className="space-y-4 p-4" role="tabpanel">
                          <h3 className="text-sm font-bold text-white">Sakens dokumenter og vedlegg</h3>
                          <div className="space-y-2">
                            {report?.pdf_url && <a href={apiAssetUrl(report.pdf_url)} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-slate-700 bg-[#130f21] p-3 text-xs text-rose-200">Rapport 1 – PDF</a>}
                            {completionReport?.pdf_url && <a href={apiAssetUrl(completionReport.pdf_url)} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-slate-700 bg-[#130f21] p-3 text-xs text-rose-200">Rapport 2 – PDF</a>}
                            {offerOverview[String(normalizeInquiryId(overviewInquiry.id))]?.title && <div className="rounded-xl border border-slate-700 bg-[#130f21] p-3"><p className="text-xs font-semibold text-white">Nyeste tilbud: {offerOverview[String(normalizeInquiryId(overviewInquiry.id))]?.title}</p><p className="mt-1 text-xs text-slate-400">{offerOverview[String(normalizeInquiryId(overviewInquiry.id))]?.status || "Status ukjent"}</p></div>}
                          </div>
                          <h4 className="text-xs font-bold text-slate-200">Vedlegg fra kundens forhåndskartlegging</h4>
                          {casePanelFilesBusy ? <p className="text-xs text-slate-400">Henter vedlegg …</p> : casePanelFilesError ? <p className="text-xs text-amber-200">{casePanelFilesError}</p> : casePanelFiles.length === 0 ? <p className="text-xs text-slate-400">Ingen vedlegg returnert fra kundeskjemaet.</p> : (
                            <div className="grid gap-2 sm:grid-cols-2">{casePanelFiles.map(file => <a key={file.id} href={apiAssetUrl(file.file_url)} target="_blank" rel="noopener noreferrer" className="min-w-0 break-words rounded-lg border border-slate-700 bg-[#130f21] px-3 py-3 text-xs text-rose-200">{file.original_name || `Vedlegg #${file.id}`}</a>)}</div>
                          )}
                          <p className="text-[11px] text-slate-500">Bilder vises separat under Bilder. Tilbudsposter uten dokumentlenke er ikke PDF-er.</p>
                        </div>
                      )}
                      {casePanelTab === "meldinger" && (
                        <div className="min-w-0 p-3" role="tabpanel">
                          <ProjectManagerCommunication
                            inquiries={[overviewInquiry]}
                            projectManagerId={previewEmployee?.id ? Number(previewEmployee.id) : null}
                            projectManagerName={previewEmployee?.name || null}
                            onUnreadCountChange={() => { /* Sidebar count is managed by its own fetch. */ }}
                            onOpenInquiry={(id) => { if (id === normalizeInquiryId(overviewInquiry.id)) setCasePanelTab("oversikt"); }}
                          />
                        </div>
                      )}
                      {casePanelTab === "team" && (
                        <div className="space-y-3 p-4" role="tabpanel">
                          <h3 className="text-sm font-bold text-white">Team og planlegging</h3>
                          {(() => { const team = teamOverview[String(normalizeInquiryId(overviewInquiry.id))]; const schedule = fieldScheduleOverview[String(normalizeInquiryId(overviewInquiry.id))]; return (
                            <div className="grid gap-3 sm:grid-cols-2">
                              <article className="rounded-xl border border-slate-700 bg-[#130f21] p-4"><p className="text-xs text-slate-400">Prosjektansvarlig</p><p className="mt-2 text-sm font-semibold text-white">{team?.project_manager?.name || overviewInquiry.assigned_to || "Ikke tildelt"}</p></article>
                              <article className="rounded-xl border border-slate-700 bg-[#130f21] p-4"><p className="text-xs text-slate-400">Tekniker</p><p className="mt-2 text-sm font-semibold text-white">{team?.technician?.name || "Ikke tildelt"}</p></article>
                              <article className="rounded-xl border border-slate-700 bg-[#130f21] p-4 sm:col-span-2"><p className="text-xs text-slate-400">Registrert tidsforslag</p><p className="mt-2 text-sm font-semibold text-white">{schedule ? formatFieldScheduleDateTime(schedule) : "Ikke registrert"}</p><p className="mt-1 text-xs text-slate-400">{schedule?.status || "Ingen status"}</p></article>
                            </div>
                          ); })()}
                          <button type="button" onClick={() => setView("team")} className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-200">Åpne teamplanlegging for endringer</button>
                        </div>
                      )}
                    </section>
                  </div>
                  <aside className="min-w-0 space-y-4">
                    <section className="overflow-hidden rounded-2xl border border-amber-600/30 bg-[#161321]">
                      <button type="button" aria-expanded={heritagePanelOpen} onClick={() => setHeritagePanelOpen(value => !value)} className="flex w-full items-center justify-between p-4 text-left">
                        <span className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-5 w-5 text-amber-300"/> Vernestatus</span>
                        <ChevronRight className={`h-4 w-4 transition-transform ${heritagePanelOpen ? "rotate-90" : ""}`}/>
                      </button>
                      {heritagePanelOpen && <div className="border-t border-amber-500/20 p-3"><ProjectManagerHeritage key={normalizeInquiryId(overviewInquiry.id)} inquiryId={normalizeInquiryId(overviewInquiry.id)} address={overviewInquiry.address || ""} adminPreview={Boolean(onBackToAdmin)} /></div>}
                    </section>
                    <section className="rounded-2xl border border-cyan-500/25 bg-[#141526] p-4">
                      <h3 className="text-sm font-extrabold text-white">Tilbud og oppdragsstatus</h3>
                      {(() => {
                        const inquiryKey = String(normalizeInquiryId(overviewInquiry.id));
                        const workflow = caseCardWorkflow[inquiryKey];
                        const previous = offerOverview[inquiryKey];

                        const offer = workflow?.offer ??
                          (String(previous?.offer_context || "").toLowerCase() === "followup"
                            ? previous : null);

                        const status = String(offer?.status || "").toLowerCase();
                        const proposal = workflow?.proposal;
                        const dateStatus = String(proposal?.status || "").toLowerCase();
                        const oral = caseOralStatus?.inquiryId === normalizeInquiryId(overviewInquiry.id) ? caseOralStatus : null;
                        const scope = oral?.acceptance?.scope || "";
                        // Preserve actual digital offers; oral acceptance is shown only in their absence.
                        const oralFollowup = !offer && ["service", "vedlikehold", "varig_utbedring", "lekkasjesok_og_service"].includes(scope);
                        const oralWorkName = scope === "vedlikehold" ? "Vedlikehold" : scope === "varig_utbedring" ? "Utbedring" : "Servicearbeid";
                        const matchingWork = oralFollowup && oral?.work && oral.work.work_type === (scope === "lekkasjesok_og_service" ? "service" : scope) ? oral.work : null;
                        const report2Task = coreTasks.find(task => task.inquiry_id === normalizeInquiryId(overviewInquiry.id) && task.title === "Fullfør kontrolliste for Rapport 2" && task.status === "open");

                        return (
                          <div className="mt-3 space-y-3">
                            <div className="rounded-xl border border-slate-700/50 p-3">
                              <p className="text-[10px] font-bold uppercase text-cyan-300">
                                Opprinnelig lekkasjesøk
                              </p>
                              <p className="mt-1 text-xs text-white">
                                {report?.status === "publisert"
                                  ? "Rapport 1 publisert"
                                  : `Rapportstatus: ${report?.status || "Ukjent"}`}
                              </p>
                            </div>

                            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-3">
                              <p className="text-[10px] font-bold uppercase text-cyan-300">
                                {oralFollowup ? "Muntlig kundeaksept" : "Nytt utbedringstilbud"}
                              </p>
                              <p className="mt-1 text-sm font-bold text-white">
                                {oralFollowup ? oralWorkName : offer?.title || offer?.offer_number || "Oppfølgingstilbud ikke funnet"}
                              </p>
                              <p className="mt-1 text-xs text-slate-300">
                                {oralFollowup ? "Muntlig akseptert" + (oral?.acceptance?.accepted_on ? " · " + oral.acceptance.accepted_on.split("-").reverse().join(".") : "") : status === "akseptert" ? "Akseptert av kunden" :
                                 status === "publisert" ? "Publisert – avventer kundens aksept" :
                                 status === "avvist" ? "Avslått" :
                                 status ? `Status: ${status}` :
                                 "Tilbudsstatus ikke tilgjengelig"}
                              </p>
                              {matchingWork && <p className="mt-2 text-xs font-bold text-emerald-300">{oralWorkName} utført {matchingWork.completed_on.split("-").reverse().join(".")}</p>}
                            </div>

                            {status === "akseptert" && (
                              <div className="rounded-xl border border-amber-500/25 p-3">
                                <p className="text-[10px] font-bold uppercase text-amber-300">
                                  Oppstartsdato
                                </p>
                                {proposal?.proposed_start_date && (
                                  <p className="mt-1 text-sm font-bold text-white">
                                    {proposal.proposed_start_date}
                                    {proposal.estimated_duration
                                      ? ` · ${proposal.estimated_duration}`
                                      : ""}
                                  </p>
                                )}
                                <p className="mt-1 text-xs text-slate-300">
                                  {dateStatus === "approved" ? "Godkjent av kunden" :
                                   dateStatus === "pending_customer" ? "Avventer kundens bekreftelse" :
                                   dateStatus === "change_requested" ? "Kunden ønsker endring" :
                                   workflow?.scheduleChecked === false
                                     ? "Datostatus kan ikke bekreftes"
                                     : dateStatus ? `Status: ${dateStatus}` :
                                       "Ingen oppstartsdato registrert"}
                                </p>
                              </div>
                            )}

                            <div className="border-t border-slate-700/50 pt-3">
                              <p className="text-[10px] font-bold uppercase text-amber-300">
                                Neste handling
                              </p>
                              {/* TLV_PM_PHONE_PREVIEW_V1 */}
{onBackToAdmin &&
 status === "akseptert" &&
 dateStatus === "pending_customer" && (
  <div className="mt-3 space-y-2">
    <button
      type="button"
      disabled
      className="w-full cursor-not-allowed rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-200 opacity-70"
    >
      Bekreft oppstartsdato via telefon
    </button>
    <p className="text-[11px] text-slate-400">
      Administratorforhåndsvisning. Registrering utføres
      av innlogget prosjektansvarlig.
    </p>
  </div>
)}
{status === "akseptert" &&
                               offer?.offer_number && !onBackToAdmin ? (
                                <AgreementScheduleStatus
                                  inquiryId={normalizeInquiryId(overviewInquiry.id)}
                                  offerNumber={String(offer.offer_number)}
                                />
                              ) : (
                                <p className="mt-1 text-xs leading-5 text-white">
                                  {oralFollowup ? (report2Task ? report2Task.title : completionReport ? "Rapport 2 – " + reportStatusLabel(completionReport.status as ReportStatus) : matchingWork ? "Følg opp dokumentasjon av utført arbeid." : "Muntlig kundeaksept registrert.") : status === "publisert"
                                    ? "Avventer kundens aksept av utbedringstilbudet."
                                    : status === "akseptert" && dateStatus === "approved"
                                      ? "Følg opp arbeidsavtale og signering."
                                      : status === "akseptert" && dateStatus === "pending_customer"
                                        ? "Avventer kundens bekreftelse av oppstartsdatoen."
                                        : status === "akseptert" && dateStatus === "change_requested"
                                          ? "Behandle kundens ønske om endret oppstartsdato."
                                          : status === "akseptert"
                                            ? "Kontroller oppstartsdato i avtaleplanleggingen."
                                            : "Kontroller oppfølgingstilbudet."}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })()}
<div className="mt-4 border-t border-slate-700/50 pt-3 space-y-2 text-xs">
                        <p><span className="text-slate-400">Prosjektansvarlig:</span> <span className="font-bold text-white">{teamOverview[overviewInquiry.id.toString()]?.project_manager?.name || previewEmployee?.name || overviewInquiry.assigned_to || "Ikke tildelt"}</span></p>
                        {!isDigitalInspection && <p><span className="text-slate-400">Tekniker:</span> <span className="font-bold text-white">{teamOverview[overviewInquiry.id.toString()]?.technician?.name || "Ikke tildelt"}</span></p>}
                      </div>
                    </section>
                    <section className="rounded-2xl border border-slate-700/50 bg-[#141526] p-4">
                      <h3 className="text-sm font-extrabold">Oppdragsinformasjon</h3>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <div><p className="text-slate-400">Bestilt tjeneste</p><p className="mt-1 font-bold">{serviceLabel(overviewInquiry.inquiry_type || overviewInquiry.recommended_service)}</p></div>
                        <div><p className="text-slate-400">Registrert</p><p className="mt-1 font-bold">{overviewInquiry.created_at ? new Date(overviewInquiry.created_at).toLocaleDateString("nb-NO") : "Ikke oppgitt"}</p></div>
                      </div>
                    </section>
                  </aside>
                </div>

              </div>
            )}

                        {!isDigitalInspection &&
              fieldWorkspaceTab === "oversikt" &&
              fieldServiceForInquiry(overviewInquiry) === "lekkasjesok" &&
              (onBackToAdmin ? (
                <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.04] p-4">
                  <h3 className="text-sm font-black text-white">Lekkasjesøk utført – registrer utførelsesdato</h3>
                  <p className="mt-2 text-xs text-slate-300">
                    Datoen registreres av administrator fra sakens Sjekklister-fane.
                    Denne forhåndsvisningen er skrivebeskyttet.
                  </p>
                </section>
              ) : (
                <ProjectManagerLeakSearchCompletion
                  inquiryId={normalizeInquiryId(overviewInquiry.id)}
                  onStateChange={onLeakCompletionStateChange}
                />
              ))}

                        {!isDigitalInspection &&
              fieldWorkspaceTab === "oversikt" &&
              !initialFieldworkFinished &&
              !coreTasks.some(task =>
                Number(task.inquiry_id) === normalizeInquiryId(overviewInquiry.id) &&
                task.status === "open" && isRetrospectiveTask(task)) &&
              (fieldServiceForInquiry(overviewInquiry) !== "lekkasjesok" ||
                (!onBackToAdmin &&
                 leakCompletionByInquiry[normalizeInquiryId(overviewInquiry.id)] === "not_completed")) &&
              String(overviewInquiry.stage || "").toLowerCase() === "utfonring_felt" &&
              ["tildelt_prosjektansvarlig", "tilbud_sendt"].includes(
                overviewInquiryStatus
              ) &&
              fieldServiceForInquiry(overviewInquiry) &&
              overviewStandardTemplate &&
              (overviewInquiryStatus === "tildelt_prosjektansvarlig" ||
                !fieldSchedule) && (
                <section className="overflow-hidden rounded-[26px] border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.07] via-[#241711] to-[#211410]">
                  <div className="border-b border-slate-800/80 p-5 md:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-400">
                          Pris og tidspunkt til kunde
                        </p>
                        <h3 className="mt-1 text-lg font-black text-white">
                          {overviewStandardTemplate.shortLabel}
                        </h3>
                        <p className="mt-1 max-w-2xl text-[11px] leading-5 text-slate-400">
                          Standardmalen er ferdig. Systemet henter neste ledige
                          tidspunkt automatisk. Velg et forslag og send pris, vilkår og
                          tidsforslag til kundeportalen i én handling.
                        </p>
                      </div>

                      <span className="self-start rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-emerald-300">
                        Standardmal klar
                      </span>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {overviewStandardTemplate.pricing_mode === "fixed" ? (
                        <div className="rounded-xl border border-amber-500/20 bg-slate-950/45 p-4 sm:col-span-2">
                          <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                            Fastpris
                          </p>
                          <p className="mt-1 text-base font-black text-amber-300">
                            kr {formatKr(overviewStandardTemplate.fixed_price)},- eks. mva
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="rounded-xl border border-amber-500/20 bg-slate-950/45 p-4">
                            <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                              Team / time
                            </p>
                            <p className="mt-1 text-base font-black text-white">
                              kr {formatKr(overviewStandardTemplate.team_rate)},-
                            </p>
                            <p className="mt-0.5 text-[9px] text-slate-500">
                              eks. mva / time
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-slate-950/45 p-4">
                            <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                              Bil / drift
                            </p>
                            <p className="mt-1 text-base font-black text-white">
                              kr {formatKr(overviewStandardTemplate.vehicle_rate)},-
                            </p>
                            <p className="mt-0.5 text-[9px] text-slate-500">
                              eks. mva
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-800 bg-slate-950/45 p-4 sm:col-span-2">
                            <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                              Prisgrunnlag
                            </p>
                            <p className="mt-1 text-xs font-bold text-slate-300">
                              Arbeid faktureres etter faktisk medgått tid.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="p-5 md:p-6">
                    {standardOfferError && (
                      <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                        {standardOfferError}
                      </div>
                    )}

                    {standardOfferMessage && (
                      <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                        {standardOfferMessage}
                      </div>
                    )}

                    {["lekkasjesok", "service"].includes(fieldServiceForInquiry(overviewInquiry) || "") ? (
                      <div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                              Automatiske tidsforslag
                            </p>
                            <p className="mt-1 text-[10px] leading-4 text-slate-600">
                              Neste ledige lekkasjesøk hentes fra bookingkalenderen.
                              Første ledige tid er forhåndsvalgt.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => fetchSuggestedBookingSlots(overviewInquiry)}
                            disabled={loadingSuggestedBookingSlots}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-[10px] font-black text-slate-300 transition hover:border-amber-500/40 hover:text-white disabled:opacity-50"
                          >
                            {loadingSuggestedBookingSlots ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                            Hent nye forslag
                          </button>
                        </div>

                        {suggestedBookingSlotsError && (
                          <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                            {suggestedBookingSlotsError}
                          </div>
                        )}

                        {loadingSuggestedBookingSlots ? (
                          <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/40 py-8 text-xs text-slate-500">
                            <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                            Henter neste ledige tider...
                          </div>
                        ) : suggestedBookingSlots.length > 0 ? (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {suggestedBookingSlots.map((slot, index) => {
                              const startTime = String(slot.start_time || "").substring(0, 5);
                              const endTime = slot.end_time
                                ? String(slot.end_time).substring(0, 5)
                                : "";
                              const selected =
                                scheduleDate === slot.slot_date &&
                                scheduleStartTime === startTime;

                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  onClick={() => chooseSuggestedBookingSlot(slot)}
                                  className={`rounded-2xl border p-4 text-left transition ${
                                    selected
                                      ? "border-amber-400 bg-amber-500/10 ring-1 ring-amber-400/20"
                                      : "border-slate-800 bg-slate-950/45 hover:border-slate-700"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="text-[9px] font-black uppercase tracking-wider text-slate-600">
                                        {index === 0 ? "Neste ledige" : `Forslag ${index + 1}`}
                                      </p>
                                      <p className="mt-1 text-xs font-black capitalize text-white">
                                        {formatBookingSlotDate(slot.slot_date)}
                                      </p>
                                      <p className="mt-1 text-[11px] font-black text-amber-300">
                                        kl. {startTime}
                                        {endTime ? `–${endTime}` : ""}
                                      </p>
                                    </div>

                                    <span
                                      className={`rounded-lg border px-2 py-1 text-[9px] font-black ${
                                        selected
                                          ? "border-amber-300 bg-amber-400 text-slate-950"
                                          : "border-slate-700 bg-slate-900 text-slate-500"
                                      }`}
                                    >
                                      {selected ? "Valgt" : "Velg"}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-4 text-[10px] leading-5 text-amber-200">
                            Ingen ledige automatiske lekkasjesøk ble funnet de neste 45
                            dagene. Kontroller bookingkalenderen før du sender tilbudet.
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/35 px-4 py-3 text-[10px] leading-5 text-slate-500">
                          Denne tjenesten har foreløpig ingen fast automatisk
                          bookingregel. Velg tidspunkt manuelt.
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                              Dato
                            </label>
                            <input
                              type="date"
                              value={scheduleDate}
                              onChange={(e) => setScheduleDate(e.target.value)}
                              onClick={(e) => e.currentTarget.showPicker?.()}
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500 [color-scheme:dark]"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                              Starttid
                            </label>
                            <input
                              type="time"
                              value={scheduleStartTime}
                              onChange={(e) => setScheduleStartTime(e.target.value)}
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500 [color-scheme:dark]"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                              Sluttid{" "}
                              <span className="normal-case text-slate-700">
                                (valgfritt)
                              </span>
                            </label>
                            <input
                              type="time"
                              value={scheduleEndTime}
                              onChange={(e) => setScheduleEndTime(e.target.value)}
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-xs text-white outline-none focus:border-amber-500 [color-scheme:dark]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-3">
                      <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        Praktisk beskjed <span className="normal-case text-slate-700">(valgfritt)</span>
                      </label>
                      <textarea
                        value={scheduleComment}
                        onChange={(e) => setScheduleComment(e.target.value)}
                        placeholder="F.eks. tilgang via balkong, ring ved ankomst eller annen praktisk informasjon."
                        className="min-h-[76px] w-full resize-y rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-white outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-800/80 pt-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-start gap-2 text-[10px] leading-5 text-slate-500">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>
                          Kunden får standardvilkår i portalen. Tilbud og tidspunkt
                          er forslag frem til kunden har godkjent dem.
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={sendStandardOfferAndTime}
                        disabled={
                          sendingStandardOffer ||
                          !scheduleDate ||
                          !scheduleStartTime ||
                          (fieldServiceForInquiry(overviewInquiry) === "lekkasjesok" &&
                            !suggestedBookingSlots.some(
                              (slot) =>
                                slot.slot_date === scheduleDate &&
                                String(slot.start_time || "").substring(0, 5) ===
                                  scheduleStartTime
                            ))
                        }
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-5 py-3 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {sendingStandardOffer ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        {overviewInquiryStatus === "tilbud_sendt"
                          ? "Send tidspunkt til kunde"
                          : "Send pris og tidspunkt til kunde"}
                      </button>
                    </div>
                  </div>
                </section>
              )}


                        {legacyInfoOpen && overviewInquiry.recommended_service &&
              fieldWorkspaceTab === "oversikt" &&
              ["venter_pa_tilbud", "tilbud_sendt"].includes(
                overviewInquiryStatus
              ) && (
                <section className="rounded-2xl border border-purple-500/25 bg-purple-500/[0.07] p-5">
                  <div className="flex items-start gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-purple-300" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                        Tilbudsstatus
                      </p>
                      <h3 className="mt-1 text-sm font-black text-white">
                        {overviewInquiryStatus ===
                        "venter_pa_tilbud"
                          ? "Admin utarbeider tilbudet"
                          : fieldSchedule
                          ? "Pris og tidspunkt sendt – venter på kunden"
                          : "Tilbud sendt – tidspunkt mangler"}
                      </h3>
                      <p className="mt-1 text-[10px] leading-5 text-slate-500">
                        {overviewInquiryStatus ===
                        "venter_pa_tilbud"
                          ? "Du kan følge saken, men admin har neste handling. Planlegging starter først etter at tilbudet er akseptert."
                          : fieldSchedule
                          ? "Kunden må akseptere standardtilbudet og bekrefte tidspunktet i kundeportalen før oppdraget blir endelig."
                          : "Standardtilbudet er publisert, men tidspunkt er ikke sendt ennå. Åpne pris- og tidskortet over og send et forslag."}
                      </p>
                    </div>
                  </div>
                </section>
              )}

                        {overviewInquiry.recommended_service &&
              !initialFieldworkFinished &&
              (isDigitalInspection || fieldWorkspaceTab === "oversikt") &&
              ["tilbud_akseptert", "planlagt"].includes(
                overviewInquiryStatus
              ) && (
                <section className="relative overflow-hidden rounded-[26px] border border-slate-800 bg-[#261812] shadow-[0_18px_60px_rgba(0,0,0,0.18)]">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400/70" />
                  <div className="p-5 md:p-6 md:pl-7">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 shadow-inner">
                          <CalendarDays className="w-5 h-5 text-emerald-400" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[10px] uppercase tracking-wider font-black text-emerald-400">
                              {overviewInquiryStatus ===
                              "tilbud_akseptert" && !confirmedBooking(overviewInquiry)
                                ? "Neste handling"
                                : "Planlagt feltoppdrag"}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[9px] font-black ${statusClass(
                                overviewInquiry.status
                              )}`}
                            >
                              {overviewInquiry.status}
                            </span>
                          </div>

                          <h3 className="font-black text-base text-white mt-1">
                            {overviewInquiryStatus ===
                            "tilbud_akseptert" && !confirmedBooking(overviewInquiry)
                              ? `Foreslå tidspunkt for ${serviceLabel(
                                  overviewInquiry.recommended_service
                                ).toLowerCase()}`
                              : `${serviceLabel(
                                  fieldSchedule?.service ||
                                    overviewInquiry.recommended_service
                                )} er planlagt`}
                          </h3>

                          {confirmedBooking(overviewInquiry) ? (
                            <p className="text-sm font-extrabold text-slate-200 mt-1">
                              {confirmedBooking(overviewInquiry)
                                ? formatSimpleDate(String(confirmedBooking(overviewInquiry)!.getFullYear()) + "-" + String(confirmedBooking(overviewInquiry)!.getMonth() + 1).padStart(2, "0") + "-" + String(confirmedBooking(overviewInquiry)!.getDate()).padStart(2, "0"))
                                : overviewInquiry.booking_date
                                ? formatSimpleDate(overviewInquiry.booking_date)
                                : "Dato ikke satt"}{" "}
                              kl.{" "}
                              {confirmedBooking(overviewInquiry)?.toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }) ||
                                String(
                                  overviewInquiry.booking_time || ""
                                ).substring(0, 5) ||
                                "--:--"}
                              {scheduleEndTime
                                ? `–${scheduleEndTime}`
                                : ""}
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-400 mt-1">
                              Kunden har akseptert tilbudet. Velg dato og starttid,
                              så sendes tidspunktet til kunden for bekreftelse.
                            </p>
                          )}
                        </div>
                      </div>

                      {confirmedBooking(overviewInquiry) &&
                        !editingFieldSchedule && (
                          <div className="flex flex-wrap items-center gap-2">

                            <button
                              type="button"
                              onClick={() => setFieldWorkspaceTab("kontroll")}
                              className="shrink-0 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
                            >
                              <Wrench className="w-4 h-4" />
                              Fortsett til arbeid
                            </button>
                          </div>
                        )}
                    </div>

                    {fieldSchedule?.comment &&
                      overviewInquiryStatus ===
                        "planlagt" &&
                      !editingFieldSchedule && (
                        <div className="mt-4 pt-4 border-t border-slate-800">
                          <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-600">
                            Oppdragsnotat
                          </p>
                          <p className="text-xs text-slate-300 mt-1">
                            {fieldSchedule.comment}
                          </p>
                        </div>
                      )}
                  </div>

                  {!confirmedBooking(overviewInquiry) && fieldSchedule?.status === "foreslatt_av_kunde" && (
                    <div className="border-t border-slate-800 bg-violet-500/[0.035] p-5 md:p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider font-black text-violet-300">
                            Kunden foreslår annet tidspunkt
                          </p>
                          <h4 className="mt-1 text-base font-black text-white">
                            {fieldSchedule.customer_proposed_date
                              ? formatSimpleDate(
                                  fieldSchedule.customer_proposed_date
                                )
                              : "Dato ikke oppgitt"}{" "}
                            kl.{" "}
                            {fieldSchedule.customer_proposed_time
                              ? String(
                                  fieldSchedule.customer_proposed_time
                                ).substring(0, 5)
                              : "--:--"}
                          </h4>
                          <p className="mt-1 text-[11px] leading-5 text-slate-400">
                            Prosjektleder kan godta kundens forslag eller sette et
                            annet, endelig tidspunkt.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={savingFieldSchedule}
                            onClick={() =>
                              respondToFieldSchedule(
                                "project_manager_accept_customer_time"
                              )
                            }
                            className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4 inline mr-2" />
                            Godta kundens tidspunkt
                          </button>
                          <button
                            type="button"
                            disabled={savingFieldSchedule}
                            onClick={() => setEditingFieldSchedule(true)}
                            className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-xs font-extrabold text-violet-200 hover:bg-violet-500/15 disabled:opacity-50"
                          >
                            Velg annet tidspunkt
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {(overviewInquiryStatus ===
                    "tilbud_akseptert" ||
                    editingFieldSchedule) && (
                    <div className="border-t border-slate-800 bg-slate-950/35 p-5 md:p-6 space-y-4">
                      {fieldScheduleError && (
                        <div className="border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-3 text-xs text-red-300 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          {fieldScheduleError}
                        </div>
                      )}

                      {fieldScheduleMessage && (
                        <div className="border border-emerald-500/30 bg-emerald-500/10 rounded-xl px-4 py-3 text-xs text-emerald-300 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          {fieldScheduleMessage}
                        </div>
                      )}

                      {loadingFieldSchedule ? (
                        <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                          Henter planlegging...
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                                Dato
                              </label>
                              <input
                                type="date"
                                value={scheduleDate}
                                onChange={(e) => setScheduleDate(e.target.value)}
                                onClick={(e) => e.currentTarget.showPicker?.()}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white outline-none focus:border-emerald-500 [color-scheme:dark]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                                Starttid
                              </label>
                              <input
                                type="time"
                                value={scheduleStartTime}
                                onChange={(e) =>
                                  setScheduleStartTime(e.target.value)
                                }
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white outline-none focus:border-emerald-500 [color-scheme:dark]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                                Sluttid <span className="normal-case text-slate-700">(valgfritt)</span>
                              </label>
                              <input
                                type="time"
                                value={scheduleEndTime}
                                onChange={(e) =>
                                  setScheduleEndTime(e.target.value)
                                }
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-xs text-white outline-none focus:border-emerald-500 [color-scheme:dark]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-1.5">
                              Oppdragsnotat <span className="normal-case text-slate-700">(valgfritt)</span>
                            </label>
                            <textarea
                              value={scheduleComment}
                              onChange={(e) =>
                                setScheduleComment(e.target.value)
                              }
                              placeholder="Kun praktisk informasjon som utførende bør vite..."
                              className="w-full min-h-[80px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 resize-y"
                            />
                          </div>

                          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                            {editingFieldSchedule && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingFieldSchedule(false);
                                  if (fieldSchedule) {
                                    setScheduleDate(
                                      fieldSchedule.schedule_date || ""
                                    );
                                    setScheduleStartTime(
                                      String(
                                        fieldSchedule.start_time || "09:00"
                                      ).substring(0, 5)
                                    );
                                    setScheduleEndTime(
                                      fieldSchedule.end_time
                                        ? String(
                                            fieldSchedule.end_time
                                          ).substring(0, 5)
                                        : ""
                                    );
                                    setScheduleComment(
                                      fieldSchedule.comment || ""
                                    );
                                  }
                                }}
                                className="px-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-extrabold text-slate-300"
                              >
                                Avbryt
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={async () => {
                                await saveFieldSchedule();
                                setEditingFieldSchedule(false);
                              }}
                              disabled={
                                savingFieldSchedule ||
                                !scheduleDate ||
                                !scheduleStartTime
                              }
                              className="px-5 py-3 bg-[#ff951a] hover:bg-orange-400 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              {savingFieldSchedule ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CalendarDays className="w-4 h-4" />
                              )}
                              {fieldSchedule
                                ? "Send nytt tidsforslag"
                                : "Foreslå tidspunkt"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </section>
              )}

            {!isDigitalInspection ? (
              fieldWorkspaceTab === "kontroll" ? (
                overviewInquiry.recommended_service === "service" ? (
                  followUpWorkAuthorized ? (
                  <div className="space-y-4">
                    <ServiceCompletionWorkspace
                      inquiryId={normalizeInquiryId(overviewInquiry.id)}
                      reportText={report?.admin_final || report?.ai_draft || ""}
                      employeeId={previewEmployee?.id || null}
                      employeeName={
                        previewEmployee?.name ||
                        overviewInquiry.assigned_to ||
                        null
                      }
                      onFinished={async () => {
                        await fetchCompletionReportState(
                          normalizeInquiryId(overviewInquiry.id)
                        );
                        setFieldWorkspaceTab("rapport");
                      }}
                    />
                  </div>
                  ) : (
                    <section className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-5">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                        <div>
                          <h3 className="text-sm font-black text-white">
                            {requiresV2SignedAgreement ? "Arbeid venter på signert V2-avtale" : "Arbeid venter på kundens aksept"}
                          </h3>
                          <p className="mt-1 text-[11px] leading-5 text-slate-400">
                            {requiresV2SignedAgreement
                              ? "Tilbudet er akseptert. Arbeidsdokumentasjonen åpnes når V2-avtalen er signert av alle parter."
                              : "Rapport 1 er publisert, men arbeid skal ikke startes før videre oppfølging er akseptert av kunden."}
                          </p>
                          {followUpOffer && (
                            <p className="mt-2 text-[10px] font-bold text-amber-200">
                              {followUpOffer.title || "Oppfølgingstilbud"} · status:{" "}
                              {followUpOfferStatus || "ukjent"}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => setFieldWorkspaceTab("rapport")}
                            className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[10px] font-black text-amber-200 hover:bg-amber-500/15"
                          >
                            Se videre oppfølging
                          </button>
                        </div>
                      </div>
                    </section>
                  )
              ) : (
                <section>
                  {coreTasks.some(task => task.inquiry_id === normalizeInquiryId(overviewInquiry.id) &&
                    task.status === "open" && isRetrospectiveTask(task)) && (
                    <div role="status" className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100">
                      <p className="font-black">Etterregistrering av tidligere utført arbeid</p>
                      <p className="mt-1 text-xs">Ingen ny feltkontroll registreres. Oppgi faktisk dokumentasjonsgrunnlag,
                        og skill historisk arbeidsdato fra datoen for etterregistrering.</p>
                      <p className="mt-2 whitespace-pre-wrap text-xs">
                        {coreTasks.find(task => task.inquiry_id === normalizeInquiryId(overviewInquiry.id) &&
                          task.status === "open" && isRetrospectiveTask(task))?.description}
                      </p>
                    </div>
                  )}
                  {coreTasks.some(task => task.inquiry_id === normalizeInquiryId(overviewInquiry.id) &&
                      task.status === "open" && isRetrospectiveTask(task)) && !onBackToAdmin && (
                    <ProjectManagerRetrospectivePhotos inquiryId={normalizeInquiryId(overviewInquiry.id)} />
                  )}
                  <ChecklistManager
                    retrospective={coreTasks.some(task => task.inquiry_id === normalizeInquiryId(overviewInquiry.id) &&
                      task.status === "open" && isRetrospectiveTask(task))}
                    inquiryId={normalizeInquiryId(overviewInquiry.id)}
                    initialRoofType={
                      overviewInquiry.roof_type ||
                      overviewInquiry.roofType ||
                      "Flatt tak"
                    }
                    onChange={() =>
                      fetchChecklistSummary(
                        normalizeInquiryId(overviewInquiry.id)
                      )
                    }
                    onComplete={async () => {
                      await fetchChecklistSummary(
                        normalizeInquiryId(overviewInquiry.id)
                      );
                      setFieldWorkspaceTab("oppsummering");
                    }}
                  />
                </section>
              )
              ) : null
            ) : null}

            {!isDigitalInspection && fieldWorkspaceTab === "oppsummering" && (
              <section className="rounded-3xl border border-slate-200 bg-white p-5 md:p-6 text-slate-950 shadow-sm">
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-orange-300">
                      Kontrolloppsummering
                    </p>
                    <h3 className="mt-1 text-lg font-black">
                      {customerName(overviewInquiry)} · {serviceLabel(fieldServiceForInquiry(overviewInquiry))}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Kontroller registreringene før kontrollen avsluttes og sendes inn.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-black">
                    <span className="rounded-xl bg-slate-100 px-3 py-2">
                      {checklistDone} / {checklistTotal} kontrollert
                    </span>
                    <span className="rounded-xl bg-amber-50 px-3 py-2 text-amber-700">
                      {checklistDeviations} avvik
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {[
                    ["TG0", checklistStatusCounts.tg0, "bg-emerald-50 text-emerald-700 border-emerald-200"],
                    ["TG1", checklistStatusCounts.tg1, "bg-amber-50 text-amber-700 border-amber-200"],
                    ["TG2", checklistStatusCounts.tg2, "bg-orange-50 text-orange-700 border-orange-200"],
                    ["TG3", checklistStatusCounts.tg3, "bg-red-50 text-red-700 border-red-200"],
                    ["Ikke aktuell", checklistStatusCounts.notApplicable, "bg-slate-100 text-slate-600 border-slate-200"],
                  ].map(([label, value, tone]) => (
                    <div key={String(label)} className={`rounded-xl border p-3 ${tone}`}>
                      <p className="text-[9px] font-black uppercase tracking-wider">{label}</p>
                      <p className="mt-1 text-xl font-black">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-black">Registrerte avvik</h4>
                    <span className="text-[10px] font-bold text-slate-500">TG1–TG3</span>
                  </div>

                  <div className="space-y-2">
                    {checklistRows
                      .filter((item) =>
                        ["tg1", "tg2", "tg3"].includes((item.status || "").toLowerCase())
                      )
                      .map((item) => (
                        <div key={item.item_id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-xs font-black text-slate-950">{item.item_title}</p>
                              {item.comment && (
                                <p className="mt-1 whitespace-pre-wrap text-[11px] leading-5 text-slate-600">
                                  {item.comment}
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 rounded-lg bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase text-amber-800">
                              {item.status}
                            </span>
                          </div>
                        </div>
                      ))}

                    {checklistDeviations === 0 && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-700">
                        Ingen TG1–TG3-avvik er registrert.
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setFieldWorkspaceTab("kontroll")}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-50"
                  >
                    Tilbake til kontroll
                  </button>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setFieldWorkspaceTab("dokumentasjon")}
                      className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-black text-slate-700 hover:bg-slate-100"
                    >
                      Se dokumentasjon
                    </button>
                    <button
                      type="button"
                      disabled={!checklistComplete || generatingPdf}
                      onClick={openPdfPreview}
                      className="rounded-xl bg-[#ff951a] px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40 flex items-center justify-center gap-2"
                    >
                      {generatingPdf ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                      {generatingPdf
                        ? "Lager PDF-forhåndsvisning..."
                        : "Fortsett til PDF-forhåndsvisning"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {!isDigitalInspection ? null : (
              <div className="space-y-4">
                {!loadingDigitalSlots &&
                  !digitalInspectionSlots.some(
                    (slot) => slot.status === "valgt"
                  ) && (
                  <section className="bg-[#211612] border border-amber-500/30 rounded-3xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <CalendarDays className="w-5 h-5 text-amber-400" />
                          <div>
                            <p className="text-[10px] uppercase tracking-wider font-black text-amber-400">
                              Neste handling
                            </p>
                            <h3 className="font-extrabold text-base text-white mt-0.5">
                              Foreslå tidspunkt
                            </h3>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2">
                          Velg 3 eller 4 av de neste faste tidene. Kunden velger det tidspunktet som passer best.
                        </p>
                      </div>


                    </div>

                    {digitalSlotsError && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-xs text-red-300">
                        {digitalSlotsError}
                      </div>
                    )}

                    {digitalSlotsMessage && (
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-xs text-emerald-300">
                        {digitalSlotsMessage}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                      {digitalSlotDrafts.map((slot, index) => {
                        const date = new Date(`${slot.date}T12:00:00`);
                        const label = Number.isNaN(date.getTime())
                          ? slot.date
                          : new Intl.DateTimeFormat("nb-NO", {
                              weekday: "long",
                              day: "numeric",
                              month: "short",
                            }).format(date);

                        const selected = selectedDigitalSlotKeys.includes(
                          digitalSlotKey(slot)
                        );

                        return (
                          <button
                            key={`${slot.date}-${index}`}
                            type="button"
                            onClick={() => toggleDigitalSlot(slot)}
                            className={`text-left rounded-2xl border p-4 transition-all ${
                              selected
                                ? "bg-amber-500/10 border-amber-400 ring-1 ring-amber-400/20"
                                : "bg-slate-950 border-slate-800 opacity-60 hover:opacity-100"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-xs font-black text-white capitalize">
                                  {label}
                                </p>
                                <p className="text-[11px] font-extrabold text-amber-400 mt-1">
                                  kl. {slot.start_time}
                                </p>
                              </div>
                              <span
                                className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-extrabold ${
                                  selected
                                    ? "bg-amber-400 text-slate-950 border-amber-300"
                                    : "bg-slate-900 text-slate-400 border-slate-800"
                                }`}
                              >
                                {selected ? "Valgt" : "Velg"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
                      <p className="text-[11px] text-slate-400">
                        Faste tider: <span className="font-extrabold text-slate-200">tirsdag og fredag kl. 09:00</span>.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          onClick={resetDigitalSlotDrafts}
                          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-extrabold text-slate-300 hover:text-white"
                        >
                          <RefreshCw className="w-4 h-4 inline mr-2" />
                          Neste 4 tider
                        </button>
                        <button
                          type="button"
                          onClick={saveDigitalInspectionSlots}
                          disabled={
                            savingDigitalSlots ||
                            selectedDigitalSlotKeys.length < 3
                          }
                          className="px-5 py-2.5 rounded-xl bg-[#ff951a] hover:bg-orange-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {savingDigitalSlots ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          Send {selectedDigitalSlotKeys.length} tidspunkt
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                <section className="bg-[#211612] border border-emerald-500/20 rounded-3xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowDigitalAssessment((prev) => !prev)}
                    disabled={!digitalInspectionSlots.some((slot) => slot.status === "valgt")}
                    className="w-full p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left disabled:cursor-not-allowed"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <ClipboardCheck className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-black text-emerald-400">
                          Etter befaring
                        </p>
                        <h3 className="font-extrabold text-base text-white mt-0.5">
                          Vurder videre behandling
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {digitalInspectionSlots.some((slot) => slot.status === "valgt")
                            ? "Åpne når videosamtalen er gjennomført."
                            : "Tilgjengelig når kunden har valgt tidspunkt."}
                        </p>
                      </div>
                    </div>
                    <span className={`px-4 py-2.5 rounded-xl border text-xs font-extrabold ${
                      digitalInspectionSlots.some((slot) => slot.status === "valgt")
                        ? "bg-slate-950 border-slate-700 text-slate-200"
                        : "bg-slate-950/50 border-slate-800 text-slate-600"
                    }`}>
                      {showDigitalAssessment ? "Skjul vurdering" : "Åpne vurdering"}
                    </span>
                  </button>

                  {showDigitalAssessment &&
                    digitalInspectionSlots.some((slot) => slot.status === "valgt") && (
                    <div className="border-t border-slate-800 p-5 md:p-6 space-y-5">
                      {digitalInspectionError && (
                        <div className="border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-3 text-xs text-red-300 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          {digitalInspectionError}
                        </div>
                      )}

                      {digitalInspectionMessage && (
                        <div className="border border-emerald-500/30 bg-emerald-500/10 rounded-xl px-4 py-3 text-xs text-emerald-300 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          {digitalInspectionMessage}
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-2">
                          Kommentar / vurdering
                        </label>
                        <textarea
                          value={digitalInspectionComment}
                          onChange={(e) => setDigitalInspectionComment(e.target.value)}
                          placeholder="Skriv kort vurdering av befaringen og hva som anbefales videre..."
                          className="w-full min-h-[160px] bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 leading-6 outline-none focus:border-emerald-500 resize-y"
                        />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={saveDigitalInspectionComment}
                          disabled={savingDigitalInspection}
                          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-extrabold flex items-center gap-2 disabled:opacity-50"
                        >
                          {savingDigitalInspection ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ClipboardCheck className="w-4 h-4" />
                          )}
                          Lagre vurdering
                        </button>

                        <button
                          type="button"
                          onClick={() => moveDigitalInspectionTo("lekkasjesok")}
                          disabled={savingDigitalInspection}
                          className="px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-xl text-xs font-extrabold text-amber-300"
                        >
                          Anbefal lekkasjesøk
                        </button>

                        <button
                          type="button"
                          onClick={() => moveDigitalInspectionTo("takkontroll")}
                          disabled={savingDigitalInspection}
                          className="px-4 py-2.5 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 rounded-xl text-xs font-extrabold text-indigo-300"
                        >
                          Anbefal takkontroll
                        </button>

                        <button
                          type="button"
                          onClick={() => moveDigitalInspectionTo("service")}
                          disabled={savingDigitalInspection}
                          className="px-4 py-2.5 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 rounded-xl text-xs font-extrabold text-blue-300"
                        >
                          Anbefal service
                        </button>

                        <button
                          type="button"
                          onClick={() => moveDigitalInspectionTo("avsluttet")}
                          disabled={savingDigitalInspection}
                          className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-xs font-extrabold text-red-300"
                        >
                          Avslutt sak
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            )}

            {showCustomerInfo && isDigitalInspection && (
              <div
                className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
                onMouseDown={(e) => {
                  if (e.currentTarget === e.target) setShowCustomerInfo(false);
                }}
              >
                <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#211612] border border-cyan-500/30 rounded-3xl shadow-2xl">
                  <div className="sticky top-0 z-10 bg-[#211612]/95 backdrop-blur border-b border-slate-800 px-5 md:px-6 py-4 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-black text-cyan-400">
                        Oppdrag #{overviewInquiry.id}
                      </p>
                      <h3 className="text-lg font-black text-white mt-1">
                        Kundeopplysninger før digital befaring
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {customerName(overviewInquiry)} · {fullAddress(overviewInquiry)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCustomerInfo(false)}
                      className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-600 text-slate-300 text-xl leading-none"
                      aria-label="Lukk kundeopplysninger"
                    >
                      ×
                    </button>
                  </div>

                  <div className="p-5 md:p-6 space-y-5">
                    {preinspectionError && (
                      <div className="border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-3 text-xs text-red-300">
                        {preinspectionError}
                      </div>
                    )}

                    {loadingPreinspection ? (
                      <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
                        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                        Henter kundeopplysninger...
                      </div>
                    ) : !preinspection ? (
                      <div className="border border-dashed border-slate-800 rounded-2xl py-10 text-center text-xs text-slate-500">
                        Ingen forhåndskartlegging er registrert på saken.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
                          <div>
                            <p className="text-xs font-extrabold text-white">Opplysninger mottatt</p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Kontrollert av admin og overført til prosjektansvarlig.
                            </p>
                          </div>
                          {preinspection.submitted_at && (
                            <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase">
                              Innsendt
                            </span>
                          )}
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                          <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-extrabold mb-1.5">
                            Problem
                          </span>
                          <p className="text-xs text-slate-200 whitespace-pre-wrap leading-5">
                            {preinspection.problem_description || "Ikke oppgitt"}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <PreinspectionInfo
                            label="Problemet oppstod"
                            value={formatSimpleDate(preinspection.problem_started_date)}
                          />
                          <PreinspectionInfo
                            label="Problemet ble oppdaget"
                            value={formatSimpleDate(preinspection.problem_discovered_date)}
                          />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                          <PreinspectionBlock
                            title="Forsikring"
                            icon={<ShieldCheck className="w-4 h-4 text-amber-400" />}
                            status={yesNoLabel(preinspection.insurance_case)}
                            details={preinspection.insurance_details}
                            files={filesForPreinspectionCategory("insurance")}
                          />
                          <PreinspectionBlock
                            title="Andre selskaper"
                            icon={<Building2 className="w-4 h-4 text-blue-400" />}
                            status={yesNoLabel(preinspection.other_companies_involved)}
                            details={preinspection.other_companies_details}
                            files={filesForPreinspectionCategory("other_company")}
                          />
                          <PreinspectionBlock
                            title="Arbeid på eiendommen"
                            icon={<Hammer className="w-4 h-4 text-purple-400" />}
                            status={yesNoLabel(preinspection.work_since_takeover)}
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
                              ...filesForPreinspectionCategory("professional_work"),
                              ...filesForPreinspectionCategory("previous_work"),
                            ]}
                          />
                          <PreinspectionBlock
                            title="Byggesak"
                            icon={<FileText className="w-4 h-4 text-cyan-400" />}
                            status={yesNoLabel(preinspection.building_application)}
                            details={preinspection.building_application_details}
                            files={filesForPreinspectionCategory("building_case")}
                          />
                          <PreinspectionBlock
                            title="Vedlikehold / kontroll"
                            icon={<Wrench className="w-4 h-4 text-emerald-400" />}
                            details={[
                              `Sist utført: ${formatSimpleDate(
                                preinspection.last_maintenance_date
                              )}`,
                              preinspection.last_maintenance_details || "",
                            ]
                              .filter(Boolean)
                              .join("\n")}
                            files={filesForPreinspectionCategory("maintenance")}
                          />
                          <PreinspectionBlock
                            title="Bilder og øvrige opplysninger"
                            icon={<Camera className="w-4 h-4 text-slate-400" />}
                            details={
                              preinspection.additional_information ||
                              "Ingen ekstra opplysninger."
                            }
                            files={filesForPreinspectionCategory("photo")}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!isDigitalInspection &&
              fieldWorkspaceTab === "rapport" && (
              <>
              {activeInquiryId && report2ApprovalStates[String(activeInquiryId)] === "awaiting_pm" && (
                <ProjectManagerReportApproval key={`rapport2-review-${activeInquiryId}`} reportType="rapport2" inquiryId={activeInquiryId} previewMode={Boolean(onBackToAdmin)} onUpdated={() => { setApprovalRefresh(v => v + 1); void fetchInquiries(); }} />
              )}
              {/* Rapport 1-godkjenning er uavhengig av den gamle rapportutkast-visningen.
                  Core er autoritativ, og admin kan bare forhåndsvise. */}
              {activeInquiryId && (
                approvalStates[String(activeInquiryId)] === "awaiting_pm" ||
                (reportLocked && Boolean(report))
              ) && (
                <ProjectManagerReportApproval
                  key={`rapport1-review-${activeInquiryId}`}
                  inquiryId={activeInquiryId}
                  previewMode={Boolean(onBackToAdmin)}
                  onUpdated={() => {
                    setApprovalRefresh((value) => value + 1);
                    void fetchInquiries();
                    void fetchReport(activeInquiryId);
                  }}
                />
              )}
            {/* Når Rapport 1 ligger til faglig kontroll, er godkjenningspanelet
                den eneste primære rapportflaten. Det gamle utkastkortet
                skjules for å unngå dobbelt PDF, motstridende status og støy. */}
            {approvalStates[String(normalizeInquiryId(overviewInquiry.id))] === "awaiting_pm" ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-orange-900/35 bg-[#211611] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <div>
                    <p className="text-sm font-extrabold text-white">Rapporten er låst for faglig kontroll</p>
                    <p className="mt-1 text-xs leading-5 text-slate-300">PDF, gjennomgang, godkjenning og retur håndteres i panelet over. Kontrollgrunnlag og dokumentasjon finner du her.</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button type="button" onClick={() => setFieldWorkspaceTab("kontroll")} className="rounded-xl border border-slate-700 bg-[#30221b] px-4 py-2.5 text-xs font-bold text-white hover:border-amber-500/50">Se kontroll</button>
                  <button type="button" onClick={() => setFieldWorkspaceTab("dokumentasjon")} className="rounded-xl border border-slate-700 bg-[#30221b] px-4 py-2.5 text-xs font-bold text-white hover:border-amber-500/50">Se dokumentasjon</button>
                </div>
              </div>
            ) : (
              <>
            {overviewInquiry.recommended_service === "service" && (
              <section className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-[#211612] p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-500">
                        Rapport 1 · historikk
                      </p>
                      <h3 className="mt-1 text-sm font-black text-white">
                        Opprinnelig publisert tilstandsrapport
                      </h3>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Rapport 1 beholdes uendret som dokumentasjon på tilstanden før servicearbeidet.
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[9px] font-black uppercase text-emerald-300">
                      {report?.status === "publisert"
                        ? "Publisert"
                        : reportStatusLabel(report?.status)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-cyan-500/30 bg-[#211612] p-6">
                  <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-cyan-300">
                        Rapport 2 · etter utbedring
                      </p>
                      <h3 className="mt-1 flex items-center gap-2 text-base font-black text-white">
                        <Sparkles className="h-4 w-4 text-cyan-300" />
                        Oppdatert rapport etter service
                      </h3>
                      <p className="mt-1 max-w-3xl text-[11px] leading-5 text-slate-400">
                        Rapport 2 sammenligner Rapport 1 med registrert utført arbeid,
                        ny tilstandsgrad og dokumentasjon etter utbedring. Rapport 1 overskrives ikke.
                      </p>
                    </div>

                    <span className={`self-start rounded-full border px-3 py-1.5 text-[9px] font-black uppercase ${
                      completionReport?.status === "publisert"
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                        : completionReport?.status === "sendt_til_admin" ||
                          completionReport?.status === "under_gjennomgang" ||
                          completionReport?.status === "godkjent"
                        ? "border-blue-500/25 bg-blue-500/10 text-blue-300"
                        : "border-cyan-500/25 bg-cyan-500/10 text-cyan-300"
                    }`}>
                      {completionReport
                        ? reportStatusLabel(completionReport.status)
                        : workCompletionSnapshot?.status === "arbeid_ferdig"
                        ? "Klar for generering"
                        : "Venter på ferdig arbeid"}
                    </span>
                  </div>

                  {completionReportError && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      {completionReportError}
                    </div>
                  )}

                  {completionReportMessage && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      {completionReportMessage}
                    </div>
                  )}

                  {loadingCompletionReport ? (
                    <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-400">
                      <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
                      Henter Rapport 2-status...
                    </div>
                  ) : workCompletionSnapshot?.status !== "arbeid_ferdig" ? (
                    <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
                      <p className="text-xs font-black text-amber-200">
                        Arbeidet må markeres ferdig først
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-slate-500">
                        Når alle tiltak, resultat og ny TG er registrert og arbeidet er markert ferdig,
                        kan Rapport 2 genereres med AI.
                      </p>
                      <button
                        type="button"
                        onClick={() => setFieldWorkspaceTab("kontroll")}
                        className="mt-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-[10px] font-black text-white hover:bg-slate-800"
                      >
                        Tilbake til arbeid
                      </button>
                    </div>
                  ) : !completionReport ? (
                    <div className="mt-5 rounded-xl border border-dashed border-cyan-500/30 bg-cyan-500/[0.03] p-8 text-center">
                      <Sparkles className="mx-auto h-8 w-8 text-cyan-300" />
                      <h4 className="mt-3 text-sm font-black text-white">
                        Arbeidet er ferdig – Rapport 2 kan genereres
                      </h4>
                      <p className="mx-auto mt-1 max-w-2xl text-[10px] leading-5 text-slate-500">
                        AI bruker publisert Rapport 1, alle utbedringstiltak, ny registrert TG,
                        sluttkontroll, bilder og lyd som grunnlag.
                      </p>
                      <button
                        type="button"
                        onClick={generateCompletionReport}
                        disabled={generatingCompletionReport}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-xs font-black text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                      >
                        {generatingCompletionReport ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        {generatingCompletionReport
                          ? "Genererer Rapport 2..."
                          : "Generer Rapport 2 med AI"}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {completionReport.status === "returnert_til_prosjektansvarlig" &&
                        completionReport.admin_notes && (
                          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
                            <p className="text-[10px] font-black uppercase text-red-300">
                              Returnert fra admin
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-red-100">
                              {completionReport.admin_notes}
                            </p>
                          </div>
                        )}

                      <textarea
                        value={completionReportDraft}
                        onChange={(event) =>
                          setCompletionReportDraft(event.target.value)
                        }
                        readOnly={[
                          "sendt_til_admin",
                          "under_gjennomgang",
                          "godkjent",
                          "publisert",
                        ].includes(completionReport.status)}
                        rows={24}
                        className="w-full resize-y rounded-xl border border-slate-800 bg-[#211410] p-4 text-xs leading-6 text-slate-200 outline-none focus:border-cyan-500/50 read-only:cursor-default read-only:opacity-90"
                      />

                      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                          {completionReport.status === "utkast" ||
                          completionReport.status === "returnert_til_prosjektansvarlig" ? (
                            <>
                              <button
                                type="button"
                                onClick={generateCompletionReportPdf}
                                disabled={generatingCompletionPdf || !completionReportDraft.trim()}
                                className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-[10px] font-black text-blue-300 hover:bg-blue-500/15 disabled:opacity-50"
                              >
                                {generatingCompletionPdf ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                                {generatingCompletionPdf
                                  ? "Lager PDF..."
                                  : completionReport.pdf_url
                                  ? "Oppdater PDF-forhåndsvisning"
                                  : "Forhåndsvis PDF"}
                              </button>

                              {completionReport.pdf_url && (
                                <button
                                  type="button"
                                  onClick={() => window.open(apiAssetUrl(completionReport.pdf_url || ""), "_blank", "noopener,noreferrer")}
                                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-[10px] font-black text-emerald-300 hover:bg-emerald-500/15"
                                >
                                  <Eye className="h-4 w-4" />
                                  Åpne PDF
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={generateCompletionReport}
                                disabled={generatingCompletionReport}
                                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-[10px] font-black text-violet-300 hover:bg-violet-500/15 disabled:opacity-50"
                              >
                                {generatingCompletionReport ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Sparkles className="h-4 w-4" />
                                )}
                                Generer på nytt
                              </button>
                              <button
                                type="button"
                                onClick={saveCompletionReportDraft}
                                disabled={
                                  savingCompletionReport ||
                                  !completionReportDraft.trim()
                                }
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-[10px] font-black text-white hover:bg-slate-800 disabled:opacity-50"
                              >
                                {savingCompletionReport ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Save className="h-4 w-4" />
                                )}
                                Lagre Rapport 2
                              </button>
                            </>
                          ) : (
                            <span className="rounded-xl border border-blue-500/20 bg-blue-500/[0.05] px-4 py-2.5 text-[10px] font-bold text-blue-300">
                              Rapport 2 er låst i godkjenningsflyten.
                            </span>
                          )}
                        </div>

                        {(completionReport.status === "utkast" ||
                          completionReport.status === "returnert_til_prosjektansvarlig") && (
                          <button
                            type="button"
                            onClick={sendCompletionReportToAdmin}
                            disabled={
                              sendingCompletionReport ||
                              !completionReportDraft.trim()
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:opacity-50"
                          >
                            {sendingCompletionReport ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                            Send Rapport 2 til admin
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            <section className={`bg-[#211612] border border-amber-500/30 rounded-2xl p-6 space-y-5 ${
              overviewInquiry.recommended_service === "service" ? "hidden" : ""
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <FileText className="w-5 h-5 text-orange-300" />
                    Rapportutkast
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-2xl">
                    {overviewInquiry.recommended_service === "service"
                      ? "Når servicearbeidet er ferdig kan prosjektansvarlig generere et AI-utkast basert på service-notater, bilder og lyd. Utkastet kvalitetssikres her før det sendes til admin."
                      : "Når feltkontrollen er ferdig kan prosjektansvarlig generere et AI-utkast basert på lagrede kontrollpunkter, notater og lyd. Utkastet kvalitetssikres her før det sendes til admin."}
                  </p>
                </div>

                <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
                  {reportStatusLabel(report?.status)}
                </span>
              </div>

              {reportError && (
                <div className="border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-3 text-xs text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  {reportError}
                </div>
              )}

              {reportMessage && (
                <div className="border border-emerald-500/30 bg-emerald-500/10 rounded-xl px-4 py-3 text-xs text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  {reportMessage}
                </div>
              )}

              {reportReturned && (
                <div className="border border-red-500/30 bg-red-500/10 rounded-xl px-4 py-4 text-xs text-red-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <div>
                      <p className="font-extrabold text-red-300">
                        Rapporten er returnert fra admin
                      </p>
                      <p className="text-red-200/80 mt-1">
                        Gjør nødvendige korrigeringer og send rapporten tilbake til admin når den er klar.
                      </p>
                      {report?.admin_notes && (
                        <div className="mt-3 bg-slate-950/70 border border-red-500/20 rounded-xl p-3">
                          <span className="block text-[10px] uppercase tracking-wider font-extrabold text-red-400 mb-1">
                            Kommentar fra admin
                          </span>
                          <p className="whitespace-pre-wrap leading-5 text-slate-200">
                            {report.admin_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {loadingReport ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  Henter rapportstatus...
                </div>
              ) : (
                <>
                  {!reportLocked && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={generateAiReport}
                        disabled={generatingReport}
                        className="px-4 py-2.5 bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-extrabold flex items-center gap-2 disabled:opacity-50"
                      >
                        {generatingReport ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        {generatingReport
                          ? "Genererer rapport..."
                          : reportReturned
                          ? "Generer korrigert AI-utkast"
                          : report
                          ? "Generer utkast på nytt"
                          : "Generer AI-rapportutkast"}
                      </button>
                    </div>
                  )}

                  {reportDraft ? (
                    <div className="space-y-4">
                      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#291a15]">
                        <div className="flex flex-col gap-4 border-b border-slate-800 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${
                                reportPublished
                                  ? "border-emerald-500/25 bg-emerald-500/10"
                                  : reportLocked
                                  ? "border-blue-500/25 bg-blue-500/10"
                                  : "border-amber-500/25 bg-amber-500/10"
                              }`}
                            >
                              {reportPublished ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                              ) : (
                                <FileText
                                  className={`h-5 w-5 ${
                                    reportLocked ? "text-blue-400" : "text-amber-400"
                                  }`}
                                />
                              )}
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-base font-black text-white">
                                  {reportPublished
                                    ? "Rapport publisert"
                                    : reportLocked
                                    ? "Rapport sendt videre"
                                    : "Rapport klar"}
                                </h4>
                                <span
                                  className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${
                                    reportPublished
                                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                      : reportLocked
                                      ? "border-blue-500/25 bg-blue-500/10 text-blue-300"
                                      : "border-amber-500/25 bg-amber-500/10 text-amber-300"
                                  }`}
                                >
                                  {reportStatusLabel(report?.status)}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-500">
                                {reportPublished
                                  ? "Rapporten er låst. Neste oppgave er å velge hva som skal skje videre."
                                  : reportLocked
                                  ? "Rapporten kan leses, men ikke endres mens den er i godkjenningsflyten."
                                  : "Kontroller rapporten og velg videre anbefaling før innsending."}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/[0.05] px-2.5 py-1.5 text-[10px] font-bold text-amber-300">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {checklistDeviations} avvik
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/[0.05] px-2.5 py-1.5 text-[10px] font-bold text-blue-300">
                              <Camera className="h-3.5 w-3.5" />
                              {checklistRows.filter((item) => Boolean(item.photo_url)).length} bilder
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/20 bg-purple-500/[0.05] px-2.5 py-1.5 text-[10px] font-bold text-purple-300">
                              <FileText className="h-3.5 w-3.5" />
                              {checklistRows.filter((item) => Boolean(item.audio_url)).length} lyd
                            </span>
                          </div>
                        </div>

                        <div className="grid gap-0 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
                          <div className="border-b border-slate-800 p-5 xl:border-b-0 xl:border-r">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-500">
                                  Rapport
                                </p>
                                <h5 className="mt-1 text-sm font-black text-white">
                                  Les, kontroller og forhåndsvis
                                </h5>
                              </div>
                              <span className="rounded-lg bg-slate-950 px-2.5 py-1.5 text-[9px] font-bold text-slate-500">
                                {parsedReportSections.length} deler
                              </span>
                            </div>

                            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                              <button
                                type="button"
                                onClick={openPdfPreview}
                                disabled={generatingPdf || !reportReadable}
                                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-black text-white transition hover:bg-blue-500 disabled:opacity-50"
                              >
                                {generatingPdf ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                                {generatingPdf ? "Lager PDF..." : "Forhåndsvis PDF"}
                              </button>

                              <button
                                type="button"
                                onClick={() => setReportDetailsOpen((open) => !open)}
                                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-slate-600"
                              >
                                <ClipboardCheck className="h-4 w-4" />
                                {reportDetailsOpen ? "Skjul innhold" : "Se rapportinnhold"}
                              </button>

                              <button
                                type="button"
                                onClick={downloadPdf}
                                disabled={!report?.pdf_url}
                                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-slate-600 disabled:opacity-40"
                              >
                                <Download className="h-4 w-4" />
                                Last ned
                              </button>

                              <button
                                type="button"
                                onClick={() => setFieldWorkspaceTab("dokumentasjon")}
                                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-slate-600"
                              >
                                <Camera className="h-4 w-4" />
                                Dokumentasjon
                              </button>
                            </div>

                            {!reportLocked && (
                              <button
                                type="button"
                                onClick={saveDraft}
                                disabled={savingReport || !reportDraft.trim()}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-slate-600 disabled:opacity-40"
                              >
                                {savingReport ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <ClipboardCheck className="h-4 w-4" />
                                )}
                                Lagre rapport
                              </button>
                            )}
                          </div>

                          <div className="p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-cyan-300">
                                  Neste steg
                                </p>
                                <h5 className="mt-1 text-sm font-black text-white">
                                  {reportPublished
                                    ? followUpWorkAuthorized
                                      ? "Videre oppfølging er akseptert"
                                      : followUpWaitingForCustomer
                                      ? "Venter på kundens svar"
                                      : "Hva skal kunden tilbys videre?"
                                    : reportLocked
                                    ? "Rapporten behandles"
                                    : "Velg anbefalt oppfølging"}
                                </h5>
                                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                                  {reportPublished
                                    ? followUpWorkAuthorized
                                      ? "Kunden har akseptert videre oppfølging. Arbeidsflaten kan nå brukes."
                                      : followUpWaitingForCustomer
                                      ? "Oppfølgingstilbudet er sendt. Arbeid åpnes først når kunden har akseptert."
                                      : "Velg én handling. Bare det valgte løpet åpnes, slik at du slipper unødvendige felter."
                                    : reportLocked
                                    ? approvalStates[String(normalizeInquiryId(overviewInquiry.id))] === "awaiting_pm"
                                     ? onBackToAdmin ? "Rapport 1 venter på prosjektansvarlig. Se godkjenningspanelet øverst." : "Rapport 1 venter på din faglige gjennomgang. Se panelet øverst."
                                     : "Rapporten er under behandling. Se status i godkjenningspanelet øverst."
                                    : "Velg anbefalingen som skal følge rapporten videre."}
                                </p>
                              </div>

                              {checklistDeviations > 0 && (
                                <span className="self-start rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[9px] font-black text-amber-300">
                                  {checklistDeviations} tekniske mangler
                                </span>
                              )}
                            </div>

                            {reportPublished &&
                              followUpOffer &&
                              (followUpAccepted || followUpWaitingForCustomer) && (
                                <div
                                  className={`mt-4 rounded-xl border p-4 ${
                                    followUpAccepted
                                      ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                                      : "border-amber-500/25 bg-amber-500/[0.05]"
                                  }`}
                                >
                                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span
                                          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase ${
                                            followUpAccepted
                                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                          }`}
                                        >
                                          {followUpAccepted ? "Akseptert" : "Venter på kunde"}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-500">
                                          Oppfølging #{followUpOffer.id}
                                        </span>
                                      </div>
                                      <h6 className="mt-2 text-sm font-black text-white">
                                        {followUpOffer.title || "Videre oppfølging"}
                                      </h6>
                                      <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                        {followUpAccepted
                                          ? "Dette valget er allerede akseptert av kunden og skal ikke velges på nytt."
                                          : "Tilbudet er publisert til kunden. Arbeid er låst til kunden har svart."}
                                      </p>
                                      {fieldSchedule?.schedule_date && (
                                        <p className="mt-2 text-[10px] font-bold text-cyan-300">
                                          Avtalt tidspunkt: {formatFieldScheduleDateTime(fieldSchedule)}
                                        </p>
                                      )}
                                    </div>

                                    {followUpAccepted &&
                                      followUpOffer?.offer_context === "followup" &&
                                      followUpOffer?.pricing_mode === "fixed" && (
                                        <div id={`pm-agreement-planning-${Number(followUpOffer.inquiry_id || activeInquiryId)}`} className="mt-4 w-full">
                                          <AgreementPlanning
                                            inquiryId={Number(followUpOffer.inquiry_id || activeInquiryId)}
                                            offerNumber={String(followUpOffer.offer_number || "")}
                                            onSubmit={async ({ start_date, estimated_duration }) => {
                                              const inquiryId = Number(
                                                followUpOffer.inquiry_id || activeInquiryId
                                              );
                                              if (!inquiryId) return;

                                              try {
                                                const endpoint = apiUrl(
                                                  "/project_manager_agreement_schedule.php"
                                                );

                                                const response = await fetch(endpoint, {
                                                  method: "POST",
                                                  credentials: "include",
                                                  headers: {
                                                    "Content-Type": "application/json",
                                                  },
                                                  body: JSON.stringify({
                                                    action: "propose",
                                                    inquiry_id: inquiryId,
                                                    tlv_offer_id: followUpOffer.id,
                                                    start_date,
                                                    duration: estimated_duration,
                                                    session_token:
                                                      window.localStorage.getItem(
                                                        "taklekkasjevakten_project_manager_session"
                                                      ),
                                                  }),
                                                });

                                                const data = await response.json();

                                                if (!response.ok || !data.success) {
                                                  throw new Error(
                                                    data.message || "Avtalekontrollen feilet."
                                                  );
                                                }

                                                setPostReportMessage(
                                                  "Arbeidsdato er foreslått og lagret. " +
                                                  "Avventer styreleders godkjenning før arbeidsavtalen opprettes."
                                                );
                                              } catch (error) {
                                                const message = error instanceof Error
                                                  ? error.message
                                                  : "Kunne ikke sende datoforslaget.";
                                                setPostReportError(message);
                                                throw new Error(message);
                                              }
                                            }}
                                          />
                                        </div>
                                      )}

                                    {followUpWorkAuthorized && (
                                      <button
                                        type="button"
                                        onClick={() => setFieldWorkspaceTab("kontroll")}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-500"
                                      >
                                        <Wrench className="h-4 w-4" />
                                        Fortsett til arbeid
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}

                            {canManagePostReportAction ? (
                              <>
                                <div className="mt-4 grid gap-2 md:grid-cols-3">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPostReportAction("service");
                                      setFollowUpOfferPrepared(false);
                                      setFollowUpOfferDraftId(null);
                                      setPostReportError("");
                                    }}
                                    className={`rounded-xl border p-3.5 text-left transition ${
                                      postReportAction === "service"
                                        ? "border-blue-400/50 bg-blue-500/[0.09]"
                                        : "border-slate-800 bg-slate-950/35 hover:border-slate-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <Wrench className="h-4 w-4 text-blue-300" />
                                      <span className="text-xs font-black text-white">
                                        Service
                                      </span>
                                    </div>
                                    <p className="mt-1.5 text-[9px] leading-4 text-slate-500">
                                      Timesats / mindre tiltak
                                    </p>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPostReportAction("varig_utbedring");
                                      setFollowUpOfferPrepared(false);
                                      setFollowUpOfferDraftId(null);
                                      setPostReportError("");
                                    }}
                                    className={`rounded-xl border p-3.5 text-left transition ${
                                      postReportAction === "varig_utbedring"
                                        ? "border-amber-400/50 bg-amber-500/[0.09]"
                                        : "border-slate-800 bg-slate-950/35 hover:border-slate-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <Hammer className="h-4 w-4 text-amber-300" />
                                      <span className="text-xs font-black text-white">
                                        Varig utbedring
                                      </span>
                                    </div>
                                    <p className="mt-1.5 text-[9px] leading-4 text-slate-500">
                                      Nytt pristilbud
                                    </p>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPostReportAction("vedlikeholdskontroll");
                                      setFollowUpOfferPrepared(false);
                                      setFollowUpOfferDraftId(null);
                                      setPostReportError("");
                                    }}
                                    className={`rounded-xl border p-3.5 text-left transition ${
                                      postReportAction === "vedlikeholdskontroll"
                                        ? "border-violet-400/50 bg-violet-500/[0.09]"
                                        : "border-slate-800 bg-slate-950/35 hover:border-slate-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <CalendarDays className="h-4 w-4 text-violet-300" />
                                      <span className="text-xs font-black text-white">
                                        Vedlikehold
                                      </span>
                                    </div>
                                    <p className="mt-1.5 text-[9px] leading-4 text-slate-500">
                                      Planlagt kontroll
                                    </p>
                                  </button>
                                </div>

                                {postReportAction && (
                                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/35 p-4">
                                    {postReportAction === "vedlikeholdskontroll" && (
                                      <div className="mb-3">
                                        <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                                          Kontrollintervall
                                        </label>
                                        <select
                                          value={maintenanceInterval}
                                          onChange={(event) =>
                                            setMaintenanceInterval(
                                              Number(event.target.value) as MaintenanceInterval
                                            )
                                          }
                                          className="w-full rounded-xl border border-violet-500/20 bg-[#211410] px-3 py-2.5 text-xs font-bold text-violet-200 outline-none focus:border-violet-400"
                                        >
                                          <option value={3}>Om 3 måneder</option>
                                          <option value={6}>Om 6 måneder</option>
                                          <option value={9}>Om 9 måneder</option>
                                          <option value={12}>Om 1 år</option>
                                        </select>
                                      </div>
                                    )}

                                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                                        Faglig begrunnelse
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const fromReport =
                                            extractFollowUpReasonFromReport({
                                              ...(report || {
                                                id: 0,
                                                inquiry_id: normalizeInquiryId(overviewInquiry.id),
                                                ai_draft: reportDraft,
                                                admin_final: null,
                                                status: "utkast",
                                              }),
                                              ai_draft: reportDraft,
                                            });
                                          if (fromReport) setFollowUpReason(fromReport);
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/25 bg-violet-500/[0.07] px-2.5 py-1.5 text-[9px] font-extrabold text-violet-300 hover:bg-violet-500/10"
                                      >
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Hent fra rapport
                                      </button>
                                    </div>

                                    <textarea
                                      value={followUpReason}
                                      onChange={(event) => setFollowUpReason(event.target.value)}
                                      rows={3}
                                      placeholder="Kort faglig begrunnelse for valgt oppfølging..."
                                      className="w-full resize-y rounded-xl border border-slate-800 bg-[#211410] px-3 py-3 text-xs leading-5 text-slate-200 outline-none focus:border-cyan-500/50"
                                    />

                                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
                                      {postReportAction === "service" && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOfferGeneratorService("service");
                                            setOfferGeneratorMode("followup");
                                            setOfferGeneratorFollowUpType("service");
                                            setOfferGeneratorOpen(true);
                                          }}
                                          disabled={!followUpReason.trim()}
                                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-400 disabled:opacity-40"
                                        >
                                          <Wrench className="h-4 w-4" />
                                          {followUpOfferPrepared
                                            ? "Rediger servicegrunnlag"
                                            : reportPublished
                                            ? "Opprett service"
                                            : "Forbered service"}
                                        </button>
                                      )}

                                      {postReportAction === "varig_utbedring" && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setOfferGeneratorService("service");
                                            setOfferGeneratorMode("followup");
                                            setOfferGeneratorFollowUpType("varig_utbedring");
                                            setOfferGeneratorOpen(true);
                                          }}
                                          disabled={!followUpReason.trim()}
                                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:opacity-40"
                                        >
                                          <Plus className="h-4 w-4" />
                                          {followUpOfferPrepared
                                            ? "Rediger tilbud"
                                            : "Opprett tilbud"}
                                        </button>
                                      )}

                                      {postReportAction === "vedlikeholdskontroll" &&
                                        reportPublished && (
                                          <button
                                            type="button"
                                            onClick={saveMaintenanceFollowUp}
                                            disabled={
                                              savingMaintenanceFollowUp ||
                                              !followUpReason.trim()
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-black text-white hover:bg-violet-400 disabled:opacity-40"
                                          >
                                            {savingMaintenanceFollowUp ? (
                                              <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                              <CheckCircle2 className="h-4 w-4" />
                                            )}
                                            {savingMaintenanceFollowUp
                                              ? "Lagrer..."
                                              : "Lagre vedlikehold"}
                                          </button>
                                        )}
                                    </div>

                                    {followUpOfferPrepared &&
                                      (postReportAction === "service" ||
                                        postReportAction === "varig_utbedring") && (
                                        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] px-3 py-2 text-[10px] font-bold text-emerald-300">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          {postReportAction === "service"
                                            ? "Servicegrunnlaget er lagret."
                                            : "Tilbudsutkastet er lagret."}
                                          {followUpOfferDraftId
                                            ? ` #${followUpOfferDraftId}`
                                            : ""}
                                        </div>
                                      )}
                                  </div>
                                )}

                                {!postReportAction && checklistDeviations === 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPostReportAction("vedlikeholdskontroll");
                                      setMaintenanceInterval(12);
                                    }}
                                    className="mt-3 flex w-full items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] px-3 py-2.5 text-left text-[10px] text-emerald-200"
                                  >
                                    <span>
                                      Ingen tekniske mangler – anbefalt: vedlikehold om 1 år
                                    </span>
                                    <ChevronRight className="h-4 w-4" />
                                  </button>
                                )}
                              </>
                            ) : (
                              <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/[0.05] px-4 py-4 text-[11px] leading-5 text-blue-200">
                                {approvalStates[String(normalizeInquiryId(overviewInquiry.id))] === "awaiting_pm"
                                  ? onBackToAdmin
                                    ? "Rapport 1 venter på prosjektansvarliges faglige gjennomgang. Se godkjenningspanelet øverst."
                                    : "Rapport 1 venter på din faglige gjennomgang. Åpne PDF-en og godkjenn eller returner rapporten i panelet øverst."
                                  : "Rapporten er låst mens den behandles. Følg godkjenningsstatusen øverst."}
                              </div>
                            )}

                            {postReportError && (
                              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                                {postReportError}
                              </div>
                            )}

                            {postReportMessage && (
                              <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                                {postReportMessage}
                              </div>
                            )}

                            {!reportLocked && (
                              <div className="mt-4 border-t border-slate-800 pt-4">
                                <button
                                  type="button"
                                  onClick={sendToAdmin}
                                  disabled={
                                    sendingReport ||
                                    !report ||
                                    !reportDraft.trim()
                                  }
                                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-5 py-3 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:opacity-50"
                                >
                                  {sendingReport ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Send className="h-4 w-4" />
                                  )}
                                  {reportReturned
                                    ? "Send korrigert rapport til admin"
                                    : "Send rapport til admin"}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>


                        {reportDetailsOpen && (
                          <div className="border-t border-slate-800 bg-slate-950/20 p-5">
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <div>
                                <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                                  Rapportinnhold
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Åpne bare seksjonen du vil lese eller redigere.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setReportDetailsOpen(false)}
                                className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-[9px] font-bold text-slate-400"
                              >
                                Skjul
                              </button>
                            </div>

                            <div className="grid gap-2 md:grid-cols-2">
                              {parsedReportSections.map((section, index) => {
                                const hasDeviation =
                                  /registrerte forhold|faglig vurdering|avvik/i.test(
                                    section.heading
                                  );

                                return (
                                  <button
                                    key={`${section.heading}-${index}`}
                                    type="button"
                                    onClick={() =>
                                      setReportSectionEditor({
                                        index,
                                        heading: section.heading,
                                        body: section.body,
                                      })
                                    }
                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#211410] px-4 py-3 text-left transition hover:border-slate-700"
                                  >
                                    <div className="flex min-w-0 items-center gap-3">
                                      <div
                                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                                          hasDeviation
                                            ? "bg-amber-500/10 text-amber-300"
                                            : "bg-emerald-500/10 text-emerald-300"
                                        }`}
                                      >
                                        {hasDeviation ? (
                                          <AlertTriangle className="h-3.5 w-3.5" />
                                        ) : (
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="truncate text-[11px] font-black text-slate-200">
                                          {section.heading.replace(/^\d+[\.)]\s*/, "")}
                                        </p>
                                        <p className="mt-0.5 truncate text-[9px] text-slate-600">
                                          {section.body
                                            .split("\n")
                                            .find((line) => line.trim()) || "Ingen tekst"}
                                        </p>
                                      </div>
                                    </div>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </section>

                      {reportLocked && (
                        <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.05] px-4 py-3 text-[10px] text-blue-300">
                          {reportPublished
                            ? "Rapporten er publisert og låst for redigering. Videre oppfølging håndteres separat her uten å endre rapporten."
                            : "Rapporten er sendt videre og er låst for redigering inntil admin eventuelt returnerer den."}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="border border-dashed border-slate-800 rounded-2xl py-10 px-5 text-center">
                      <FileText className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                      <p className="text-sm font-bold text-slate-300">
                        Rapportutkast er ikke generert ennå
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Fullfør og lagre feltkontrollen før AI-utkastet genereres.
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>

              </>
              )}
              </>
            )}


          </div>
        )}

        {view === "rapporter" && (
          <div className="space-y-4">
            {activeInquiryId && <ProjectManagerReportApproval inquiryId={activeInquiryId} previewMode={Boolean(onBackToAdmin)} onUpdated={() => { setApprovalRefresh((v) => v + 1); void fetchInquiries(); }} />}
             {activeInquiryId && report2ApprovalStates[String(activeInquiryId)] === "awaiting_pm" && <ProjectManagerReportApproval reportType="rapport2" inquiryId={activeInquiryId} previewMode={Boolean(onBackToAdmin)} onUpdated={() => { setApprovalRefresh(v => v + 1); void fetchInquiries(); }} />}

            <section className="rounded-2xl border border-slate-800 bg-[#211612] p-5">
              <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-black text-white">Rapporter</h2>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Rapportstatus for alle saker som er tildelt deg.
                  </p>
                </div>
                <span className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-[11px] font-black text-slate-300">
                  {inquiries.length} saker
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {inquiries.map((inquiry) => {
                  const inquiryId = normalizeInquiryId(inquiry.id);
                  const currentReport = reportOverview[inquiryId.toString()] || null;

                  return (
                    <button
                      key={inquiry.id}
                      type="button"
                      onClick={() => {
                        setActiveInquiryId(inquiryId);
                        setFieldWorkspaceTab("rapport");
                        setView("felt");
                      }}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-left transition hover:border-amber-500/35 hover:bg-slate-950"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white">
                            {customerName(inquiry)} · #{inquiry.id}
                          </p>
                          <p className="mt-1 truncate text-[10px] text-slate-500">
                            {fullAddress(inquiry) || "Adresse ikke oppgitt"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[10px] font-black text-slate-300">
                            {reportStatusLabel(currentReport?.status)}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-slate-500" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {view === "sjekklister" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-slate-800 bg-[#211612] p-5">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-base font-black text-white">Sjekklister</h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Åpne teknisk kontroll direkte fra riktig oppdrag.
                </p>
              </div>

              <div className="mt-4 space-y-2">
                {inquiries
                  .filter(
                    (inquiry) =>
                      inquiry.stage !== "digital_befaring" &&
                      inquiry.recommended_service !== "service"
                  )
                  .map((inquiry) => {
                    const inquiryId = normalizeInquiryId(inquiry.id);
                    const rows = checklistOverview[inquiryId.toString()] || [];
                    const done = rows.filter((item) => Boolean(item.status)).length;
                    const total = rows.length;
                    const deviations = rows.filter((item) =>
                      ["tg1", "tg2", "tg3"].includes(
                        String(item.status || "").toLowerCase()
                      )
                    ).length;

                    return (
                      <button
                        key={inquiry.id}
                        type="button"
                        onClick={() => {
                          setActiveInquiryId(inquiryId);
                          setFieldWorkspaceTab("kontroll");
                          setView("felt");
                        }}
                        className="w-full rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-left transition hover:border-blue-500/35 hover:bg-slate-950"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white">
                              {customerName(inquiry)} · #{inquiry.id}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">
                              {total > 0
                                ? `${done} av ${total} kontrollpunkter registrert`
                                : "Sjekkliste ikke startet"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {deviations > 0 && (
                              <span className="rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 py-1.5 text-[10px] font-black text-red-300">
                                {deviations} avvik
                              </span>
                            )}
                            <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[10px] font-black text-slate-300">
                              {total > 0 && done === total ? "Ferdig" : "Åpne"}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-slate-500" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {view === "dokumenter" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-slate-800 bg-[#211612] p-5">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-base font-black text-white">Dokumenter</h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Bilder, lyd og dokumentasjon følger den enkelte saken.
                </p>
              </div>

              <div className="mt-4 space-y-2">
                {inquiries.map((inquiry) => {
                  const inquiryId = normalizeInquiryId(inquiry.id);
                  const documentCount =
                    documentOverview[inquiryId.toString()] || 0;

                  return (
                    <button
                      key={inquiry.id}
                      type="button"
                      onClick={() => {
                        setActiveInquiryId(inquiryId);
                        setFieldWorkspaceTab("dokumentasjon");
                        setView("felt");
                      }}
                      className="w-full rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-left transition hover:border-violet-500/35 hover:bg-slate-950"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white">
                            {customerName(inquiry)} · #{inquiry.id}
                          </p>
                          <p className="mt-1 truncate text-[10px] text-slate-500">
                            {fullAddress(inquiry) || "Adresse ikke oppgitt"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1.5 text-[10px] font-black text-violet-300">
                            {documentCount} dokumentasjon
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-slate-500" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {view === "team" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-slate-800 bg-[#211612] p-5">
              <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-black text-white">
                    Planlegging & tildeling
                  </h2>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Tildel tekniker og foreslå tidspunkt på dine egne oppdrag. Kunden bekrefter tidspunktet i kundeportalen.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-[10px] font-black text-slate-300">
                  {inquiries.length} oppdrag
                </div>
              </div>

              {teamError && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {teamError}
                </div>
              )}

              {teamMessage && (
                <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                  {teamMessage}
                </div>
              )}

              <div className="mt-4 space-y-4">
                {inquiries.map((inquiry) => {
                  const inquiryId = normalizeInquiryId(inquiry.id);
                  const key = inquiryId.toString();
                  const team = teamOverview[key];
                  const schedule = fieldScheduleOverview[key] || null;

                  const eligibleTechnicians = staffEmployees.filter((employee) => {
                    const role = String(employee.role || "").toLowerCase();
                    const status = String(employee.status || "").toLowerCase();

                    return (
                      status === "aktiv" &&
                      ["tekniker", "blikkenslager", "lærling"].includes(role)
                    );
                  });

                  const selectedTechnicianId =
                    teamTechnicianDrafts[key] ??
                    (team?.technician?.employee_id
                      ? String(team.technician.employee_id)
                      : "");

                  const draft = {
                    date:
                      teamScheduleDrafts[key]?.date ??
                      schedule?.schedule_date ??
                      "",
                    startTime:
                      teamScheduleDrafts[key]?.startTime ??
                      (schedule?.start_time
                        ? String(schedule.start_time).substring(0, 5)
                        : "09:00"),
                    endTime:
                      teamScheduleDrafts[key]?.endTime ??
                      (schedule?.end_time
                        ? String(schedule.end_time).substring(0, 5)
                        : ""),
                    comment:
                      teamScheduleDrafts[key]?.comment ??
                      schedule?.comment ??
                      "",
                  };

                  const technicianBusy =
                    teamSavingId === `technician-${inquiryId}`;
                  const scheduleBusy =
                    teamSavingId === `schedule-${inquiryId}`;

                  return (
                    <article
                      key={inquiry.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4"
                    >
                      <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-black text-white">
                              {customerName(inquiry)} · #{inquiry.id}
                            </p>
                            <span className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[9px] font-black text-slate-300">
                              {serviceLabel(inquiry.recommended_service)}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[10px] text-slate-500">
                            {fullAddress(inquiry) || "Adresse ikke oppgitt"}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openInquiry(inquiry)}
                          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-[10px] font-black text-slate-300 transition hover:border-amber-500/30 hover:text-white"
                        >
                          Åpne oppdrag
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-4 grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
                        <section className="rounded-2xl border border-cyan-500/15 bg-[#211410] p-4">
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4 text-cyan-400" />
                            <div>
                              <p className="text-[9px] font-black uppercase tracking-wider text-cyan-400">
                                Bemanning
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Velg utførende tekniker.
                              </p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                              Prosjektansvarlig
                            </label>
                            <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs font-black text-white">
                              {team?.project_manager?.name ||
                                previewEmployee?.name ||
                                inquiry.assigned_to ||
                                "Ikke tildelt"}
                            </div>
                          </div>

                          <div className="mt-3">
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                              Tekniker
                            </label>
                            <select
                              value={selectedTechnicianId}
                              onChange={(event) =>
                                setTeamTechnicianDrafts((current) => ({
                                  ...current,
                                  [key]: event.target.value,
                                }))
                              }
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none focus:border-cyan-500/40"
                            >
                              <option value="">Velg tekniker</option>
                              {eligibleTechnicians.map((employee) => (
                                <option
                                  key={employee.id}
                                  value={employee.id}
                                >
                                  {employee.name} · {employee.role}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            disabled={!selectedTechnicianId || technicianBusy}
                            onClick={() =>
                              assignTechnicianToInquiry(
                                inquiry,
                                Number(selectedTechnicianId)
                              )
                            }
                            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500/10 px-4 py-2.5 text-[10px] font-black text-cyan-300 ring-1 ring-inset ring-cyan-500/25 transition hover:bg-cyan-500/15 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {technicianBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            {team?.technician
                              ? "Endre tekniker"
                              : "Tildel tekniker"}
                          </button>
                        </section>

                        <section className="rounded-2xl border border-amber-500/15 bg-[#211410] p-4">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 text-amber-400" />
                            <div>
                              <p className="text-[9px] font-black uppercase tracking-wider text-amber-400">
                                Arbeidsordre
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Sett tidspunkt og gi teknikeren nødvendig arbeidsbeskrivelse.
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                                Dato
                              </label>
                              <input
                                type="date"
                                value={draft.date}
                                onChange={(event) =>
                                  updateTeamScheduleDraft(inquiryId, {
                                    date: event.target.value,
                                  })
                                }
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500/40"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                                Fra
                              </label>
                              <input
                                type="time"
                                value={draft.startTime}
                                onChange={(event) =>
                                  updateTeamScheduleDraft(inquiryId, {
                                    startTime: event.target.value,
                                  })
                                }
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500/40"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                                Til
                              </label>
                              <input
                                type="time"
                                value={draft.endTime}
                                onChange={(event) =>
                                  updateTeamScheduleDraft(inquiryId, {
                                    endTime: event.target.value,
                                  })
                                }
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500/40"
                              />
                            </div>
                          </div>

                          <div className="mt-3">
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                              Arbeidsbeskrivelse / beskjed til tekniker
                            </label>
                            <textarea
                              rows={3}
                              value={draft.comment}
                              onChange={(event) =>
                                updateTeamScheduleDraft(inquiryId, {
                                  comment: event.target.value,
                                })
                              }
                              placeholder="Beskriv hva som skal utføres, hva som skal kontrolleres og eventuell dokumentasjon som kreves."
                              className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500/40"
                            />
                          </div>

                          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-[10px] text-slate-500">
                              {schedule
                                ? `Tidspunkt: ${formatFieldScheduleDateTime(schedule)}`
                                : "Ingen tidsforslag ennå"}
                            </p>

                            <button
                              type="button"
                              onClick={() => saveTeamSchedule(inquiry)}
                              disabled={scheduleBusy}
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-4 py-2.5 text-[10px] font-black text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {scheduleBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="h-3.5 w-3.5" />
                              )}
                              {schedule ? "Send nytt tidsforslag" : "Foreslå tidspunkt"}
                            </button>
                          </div>
                        </section>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {view === "kunder" && (
          <ProjectManagerCustomers
            inquiries={inquiries}
            onOpenInquiry={(inquiryId) => {
              setActiveInquiryId(inquiryId);
              setView("felt");
            }}
          />
        )}

        {view === "meldinger" && (
          <ProjectManagerCommunication
            inquiries={inquiries}
            projectManagerId={
              previewEmployee?.id ? Number(previewEmployee.id) : null
            }
            projectManagerName={previewEmployee?.name || null}
            onUnreadCountChange={setUnreadMessageCount}
            onOpenInquiry={(inquiryId) => {
              setActiveInquiryId(inquiryId);
              setView("felt");
            }}
          />
        )}

        {view === "eiendom" && overviewInquiry && (
          <PropertyAndBuildingCase
            inquiryId={normalizeInquiryId(overviewInquiry.id)}
            customerName={customerName(overviewInquiry)}
            onBack={() => setView("felt")}
          />
        )}

        {view === "eiendom" && !overviewInquiry && !loadingInquiries && (
          <div className="bg-[#211612] border border-slate-800 rounded-3xl p-12 text-center">
            <Building2 className="w-8 h-8 text-slate-700 mx-auto mb-3" />
            <p className="font-bold text-slate-300">
              Ingen aktivt oppdrag er valgt.
            </p>
            <button
              type="button"
              onClick={() => setView("oversikt")}
              className="mt-4 px-4 py-2 bg-[#ff951a] text-slate-950 rounded-xl text-xs font-extrabold"
            >
              Gå til oversikten
            </button>
          </div>
        )}

        {view === "felt" && !overviewInquiry && !loadingInquiries && (
          <div className="bg-[#211612] border border-slate-800 rounded-3xl p-12 text-center">
            <Wrench className="w-8 h-8 text-slate-700 mx-auto mb-3" />
            <p className="font-bold text-slate-300">
              Ingen aktivt oppdrag er valgt.
            </p>
            <button
              type="button"
              onClick={() => setView("oversikt")}
              className="mt-4 px-4 py-2 bg-[#ff951a] text-slate-950 rounded-xl text-xs font-extrabold"
            >
              Gå til oversikten
            </button>
          </div>
        )}
      </main>

      <NewManualInquiryModal
        open={newManualInquiryOpen}
        onClose={() => setNewManualInquiryOpen(false)}
        endpoint={apiUrl("/admin_manual_inquiry.php")}
        sessionToken={
          onBackToAdmin
            ? undefined
            : window.localStorage.getItem("taklekkasjevakten_project_manager_session") || undefined
        }
        onCreated={async () => {
          await fetchInquiries();
          setView("oversikt");
        }}
      />

      <OfferGenerator
        open={offerGeneratorOpen}
        projectManagerSessionToken={
          onBackToAdmin
            ? null
            : window.localStorage.getItem("taklekkasjevakten_project_manager_session")
        }
        inquiry={overviewInquiry}
        employee={
          previewEmployee
            ? {
                id: previewEmployee.id,
                name: previewEmployee.name,
              }
            : null
        }
        initialService={offerGeneratorService}
        digitalInspectionComment={digitalInspectionComment}
        mode={offerGeneratorMode}
        followUpType={
          offerGeneratorMode === "followup"
            ? offerGeneratorFollowUpType
            : null
        }
        followUpReason={followUpReason}
        sourceReportId={
          offerGeneratorMode === "followup" ? report?.id || null : null
        }
        allowPublish={
          offerGeneratorMode !== "followup" ||
          (report?.status === "publisert" &&
            offerGeneratorFollowUpType !== null)
        }
        onDraftSaved={(offerId) => {
          if (offerGeneratorMode === "followup") {
            setFollowUpOfferPrepared(true);
            setFollowUpOfferDraftId(offerId);
            setPostReportMessage(
              postReportAction === "service"
                ? "Servicegrunnlaget er lagret som internt utkast."
                : "Tilbudsutkastet er lagret og koblet til rapporten."
            );
          }
        }}
        onClose={() => {
          setOfferGeneratorOpen(false);
          if (offerGeneratorMode === "followup") {
            setOfferGeneratorFollowUpType(null);
          }
        }}
        onPublished={async () => {
          if (offerGeneratorMode === "followup") {
            setFollowUpReason("");
            setOfferGeneratorFollowUpType(null);
            if (activeInquiryId) {
              await fetchFollowUpOffer(activeInquiryId);
            }
          } else {
            setDigitalInspectionMessage(
              "Tilbudet er publisert til kunden."
            );
          }
          await fetchInquiries();
          setView("oversikt");
        }}
      />

      {reportSectionEditor && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.currentTarget === e.target) setReportSectionEditor(null);
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-[#211410] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4 md:px-6">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-400">
                  Rapportredigering
                </p>
                <h3 className="mt-1 text-lg font-black text-white">
                  {reportSectionEditor.heading.replace(/^\d+[\.)]\s*/, "")}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  {reportLocked
                    ? "Rapporten er låst for redigering. Du kan fortsatt lese hele seksjonen."
                    : "Rediger bare denne delen av rapporten."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportSectionEditor(null)}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-400 hover:text-white"
              >
                Lukk
              </button>
            </div>

            <div className="grid min-h-0 flex-1 md:grid-cols-2">
              <div className="min-h-0 border-b border-slate-800 p-5 md:border-b-0 md:border-r md:p-6">
                <p className="mb-2 text-[9px] font-black uppercase tracking-wider text-slate-600">
                  Rediger tekst
                </p>
                <textarea
                  value={reportSectionEditor.body}
                  onChange={(e) =>
                    setReportSectionEditor((current) =>
                      current ? { ...current, body: e.target.value } : current
                    )
                  }
                  readOnly={reportLocked}
                  className="h-[55vh] w-full resize-none rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-200 outline-none focus:border-amber-500"
                />
              </div>

              <div className="min-h-0 overflow-y-auto bg-slate-100 p-5 text-slate-950 md:p-6">
                <div className="mx-auto min-h-full max-w-[700px] bg-white p-7 shadow-xl">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-amber-600">
                    Forhåndsvisning
                  </p>
                  <h4 className="mt-3 text-xl font-black">
                    {reportSectionEditor.heading.replace(/^\d+[\.)]\s*/, "")}
                  </h4>
                  <div className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {reportSectionEditor.body || "Ingen tekst i denne seksjonen."}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:justify-end md:px-6">
              <button
                type="button"
                onClick={() => setReportSectionEditor(null)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-300"
              >
                Avbryt
              </button>
              {!reportLocked && (
                <button
                  type="button"
                  onClick={persistReportSection}
                  disabled={savingReportSection}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#ff951a] px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-orange-400 disabled:opacity-50"
                >
                  {savingReportSection ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Lagre endringer
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {pdfPreviewOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm md:p-6"
          onMouseDown={(e) => {
            if (e.currentTarget === e.target) setPdfPreviewOpen(false);
          }}
        >
          <div className="flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-[#211410] shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
              <div>
                <p className="text-sm font-black text-white">PDF-forhåndsvisning</p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Rapport for oppdrag #{activeInquiryId}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadPdf}
                  disabled={!report?.pdf_url}
                  className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 disabled:opacity-40"
                >
                  <Download className="h-4 w-4" />
                  Last ned
                </button>
                <button
                  type="button"
                  onClick={() => setPdfPreviewOpen(false)}
                  className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 hover:text-white"
                >
                  Lukk
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 bg-slate-200">
              {report?.pdf_url ? (
                <iframe
                  src={apiAssetUrl(report.pdf_url)}
                  title="PDF-forhåndsvisning"
                  className="h-full w-full bg-white"
                />
              ) : (
                <div className="h-full overflow-y-auto p-5 md:p-8">
                  <div className="mx-auto min-h-full max-w-[850px] bg-white p-8 text-slate-950 shadow-xl md:p-12">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600">
                      Perun AS
                    </p>
                    <h4 className="mt-2 text-2xl font-black">Teknisk kontrollrapport</h4>
                    <div className="mt-6 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {report?.admin_final || report?.ai_draft || reportDraft}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {liveInspectionOpen && activeInquiry && (
        <LiveInspectionRoom
          inquiryId={normalizeInquiryId(activeInquiry.id)}
          role="project_manager"
          employeeId={Number(
            previewEmployee?.id ||
              activeInquiry.assigned_project_manager_id ||
              0
          )}
          displayName={customerName(activeInquiry)}
          onClose={() => setLiveInspectionOpen(false)}
        />
      )}
      
    </div>
  );
}


export { InquiryPhotosManager };











