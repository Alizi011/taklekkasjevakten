import AdminHistoricalCoreProjects, { type HistoricalProject } from "../components/AdminHistoricalCoreProjects";
import HistoricalCoreCaseDetail from "./HistoricalCoreCaseDetail";
import MarketingPhotoLibrary from "./MarketingPhotoLibrary";
import NewManualInquiryModal from '../components/NewManualInquiryModal';
import NewPriceOfferChooser, { type CoreOfferCustomer } from "../components/NewPriceOfferChooser";
import { useState, useEffect, useRef } from "react";
import {
  Inbox,
  AlertTriangle,
  Search,
  LogOut,
  MapPin,
  FileText,
  Calendar,
  CalendarCheck,
  Wrench,
  ShieldCheck,
  Video,
  Plus,
  ShieldAlert,
  ClipboardList,
  Image as ImageIcon,
  Loader2,
  Edit3,
  PlusCircle,
  X,
  Building,
  Users,
  UserCheck,
  CircleDollarSign,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Database,
  UserCircle,
  Code2,
  Settings,
  CarFront,
  Clock3,
  Mail,
  LayoutDashboard,
  RefreshCw,
  ArrowRight,
  ArrowUpDown,
  } from "lucide-react";
import InquiryDetail, { type Inquiry } from "./InquiryDetail";
import ChecklistManager from "../components/ChecklistManager";
import CustomerList, { type Customer } from "../components/CustomerList";
import EmployeeList, { type Employee } from "../components/EmployeeList";
import CustomerDashboard from "./CustomerDashboard";
import BusinessCustomerDashboard from "./BusinessCustomerDashboard";
import ProjectManagerDashboard from "./ProjectManagerDashboard";
import TechnicianDashboard from "./TechnicianDashboard";
import AdminReportReview from "../components/AdminReportReview";
import DataImportPage from "./DataImportPage";
import AdminProfilePage from "./AdminProfilePage";
import TechnicalDocumentation from "./TechnicalDocumentation";
import DrivingLogPage from "./DrivingLogPage";
import TimeOverviewPage from "./TimeOverviewPage";
import ProspectPage from "./ProspectPage";
import EmailCenterPage from "./EmailCenterPage";
import SettingsPage from "./SettingsPage";
import { API_BASE, apiUrl, apiAssetUrl } from "../lib/api";
import CoreCaseStatusBadge, { type CoreCaseStatusView } from "../components/CoreCaseStatusBadge";
import CoreCaseStatusFilter from "../components/CoreCaseStatusFilter";
import { countCoreStatusRows, filterCoreStatusRows, type CoreCaseStatusFilterValue } from "../lib/coreCaseStatusFilter";
import { coreCaseStatusForInquiry, createCoreCaseStatusLoader, type CoreCaseStatusesSnapshot } from "../lib/coreCaseStatuses";
interface ProjectData {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
  case_text?: string;
  image_url: string;
  images_json?: string;
  images?: any[];
}

interface ProjectImageInput {
  file: File | null;
  existingUrl?: string;
  caption: string;
  stage: "before" | "during" | "after";
  isCoverBefore?: boolean;
  isCoverAfter?: boolean;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

type ReportStatus =
  | "utkast"
  | "sendt_til_admin"
  | "under_gjennomgang"
  | "returnert_til_prosjektansvarlig"
  | "godkjent"
  | "publisert";

interface ReportSummary {
  status: ReportStatus;
  report_type?: "rapport1" | "rapport2";
  workflow_state?: string | null;
}

interface ReportArchiveItem {
  archive_key: string;
  report_id: number;
  report_type: "rapport1" | "rapport2";
  report_type_label: string;
  title?: string | null;
  inquiry_id: number;
  revision_no: number;
  status: ReportStatus;
  archive_category: "review" | "approved" | "sent" | "draft" | "returned";
  pdf_url?: string | null;
  has_pdf?: boolean;
  submitted_at?: string | null;
  returned_at?: string | null;
  approved_at?: string | null;
  published_at?: string | null;
  activity_at?: string | null;
  customer_id?: number | null;
  customer_name?: string | null;
  recipient_name?: string | null;
  recipient_email?: string | null;
  recipient_phone?: string | null;
  address?: string | null;
  postal_code?: string | null;
  city?: string | null;
  full_address?: string | null;
  inquiry_type?: string | null;
}

interface ReportArchiveCounts {
  all: number;
  review: number;
  approved: number;
  sent: number;
  draft: number;
  returned: number;
}

// API-konfigurasjonen hentes fra src/lib/api.ts.


// Årlig takkontroll: kun lesing. Perun Core er autoritativ datakilde.
type RoofPlan = {
  plan_id: number; property_id: number; source_inquiry_id: number | null;
  property_name: string | null; address: string; postal_code: string | null;
  city: string | null; closure_type: string; completed_date: string;
  next_due_date: string; plan_status: string; cycle_status: string | null;
  first_reminder_date: string | null; second_reminder_date: string | null;
  final_reminder_date: string | null; reminders_enabled: number | string;
};
type RoofRequest = {
  id: number; plan_id: number; source_inquiry_id: number | null;
  requested_date: string; preferred_date: string | null; status: string;
  address: string; city: string | null;
};
type RoofOverview = {
  success: boolean;
  stats: { active_plans: number | string; upcoming_reminders: number | string; new_requests: number | string; overdue_cycles: number | string };
  plans: RoofPlan[];
  requests: RoofRequest[];
  notifications_enabled: boolean;
  message?: string;
};

function RoofMaintenanceAdmin() {
  const [data, setData] = useState<RoofOverview | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("alle");
  const [query, setQuery] = useState("");

  const load = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(apiUrl("/roof_maintenance_admin.php"), {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(response.status === 401 || response.status === 403
          ? "Perun Core krever administratorinnlogging. Tilgang må kobles til den eksisterende Core-innloggingen."
          : result.message || "Kunne ikke hente vedlikeholdsoversikten.");
      }
      setData(result as RoofOverview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke hente data fra Perun Core.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void load(); }, []);
  const fmt = (value?: string | null) => {
    if (!value) return "—";
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
  };
  const statusLabel = (value: string | null) => ({
    active: "Aktiv", paused: "Pauset", declined: "Takket nei", closed: "Avsluttet",
    upcoming: "Kommende", reminder_due: "Påminnelse aktuell", contacted: "Kontaktet",
    requested: "Forespurt", booked: "Bestilt", completed: "Gjennomført",
    cancelled: "Kansellert", submitted: "Ny bestilling",
  } as Record<string, string>)[value || ""] || value || "—";
  const closureLabel = (value: string) => ({
    no_action: "Ingen tiltak", temporary_service: "Midlertidig service",
    permanent_repair: "Varig utbedring", annual_inspection: "Årlig takkontroll",
  } as Record<string, string>)[value] || value;
  const plans = (data?.plans || []).filter((item) => {
    const searchable = [item.address, item.city, item.property_name, item.property_id, item.source_inquiry_id].join(" ").toLowerCase();
    return (filter === "alle" || item.plan_status === filter || item.cycle_status === filter) &&
      searchable.includes(query.toLowerCase().trim());
  });

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#65313e] bg-[#2b111c] p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-white">Oppfølging av årlig takkontroll</h3>
            <p className="mt-1 text-xs text-[#d6b8c3]">Eiendommer overført fra avsluttede oppdrag, årlige kontrollsykluser og kundeforespørsler.</p>
          </div>
          <button type="button" onClick={() => void load()} disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl border border-[#794052] bg-[#431827] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#542439] disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Oppdater
          </button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Overført til oppfølging", "active_plans"],
            ["Første påminnelse neste 30 dager", "upcoming_reminders"],
            ["Nye bestillingsforespørsler", "new_requests"],
            ["Kontroller over anbefalt dato", "overdue_cycles"],
          ].map(([label, key]) => (
            <div key={key} className="rounded-xl border border-[#65313e] bg-[#361621] p-4">
              <div className="text-xs text-[#dfc0cb]">{label}</div>
              <div className="mt-3 text-3xl font-black text-white">{data ? Number(data.stats[key as keyof RoofOverview["stats"]] || 0) : "—"}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#d6b8c3]">Automatiske varsler er ikke aktivert. Påminnelser er planlagt 60, 30 og 0 dager før årsdatoen.</p>
      </section>

      {error && <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</div>}
      {busy && !data && <div className="flex items-center gap-2 text-sm text-[#e4c7d0]"><Loader2 className="h-4 w-4 animate-spin" /> Laster vedlikeholdsoversikt…</div>}

      <section className="overflow-hidden rounded-2xl border border-[#65313e] bg-[#2b111c]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#65313e] p-5">
          <div><h3 className="text-base font-black text-white">Eiendommer i årlig oppfølging</h3>
            <p className="mt-1 text-xs text-[#dfc0cb]">{plans.length} eiendommer vises</p></div>
          <div className="flex flex-wrap gap-2">
            <input aria-label="Søk i eiendommer" placeholder="Søk eiendom eller saksnummer" value={query} onChange={(event) => setQuery(event.target.value)}
              className="rounded-lg border border-[#714050] bg-[#210c15] px-3 py-2 text-xs text-white" />
            <select aria-label="Filtrer vedlikehold" value={filter} onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-[#714050] bg-[#210c15] px-3 py-2 text-xs text-white">
              <option value="alle">Alle statuser</option><option value="active">Aktive</option>
              <option value="upcoming">Kommende</option><option value="requested">Forespurt</option>
              <option value="booked">Bestilte</option><option value="paused">Pauset</option>
              <option value="declined">Takket nei</option>
            </select>
          </div>
        </div>
        {data && plans.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#dfc0cb]">Ingen eiendommer i dette utvalget.</p>
        ) : (
          <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-xs">
            <thead className="bg-[#210c15] text-[#dfc0cb]"><tr>
              { ["Eiendom", "Avsluttet", "Grunnlag", "Neste kontroll", "Første påminnelse", "Status", "Varsling"].map((label) =>
                <th key={label} className="px-4 py-3 font-bold">{label}</th>) }
            </tr></thead>
            <tbody className="divide-y divide-[#65313e]">
              {plans.map((plan) => <tr key={plan.plan_id} className="hover:bg-[#401b29]">
                <td className="px-4 py-3 font-bold text-white">{plan.property_name || plan.address}<div className="mt-1 font-normal text-[#dfc0cb]">{plan.address} · {plan.postal_code} {plan.city}{plan.source_inquiry_id ? ` · Sak #${plan.source_inquiry_id}` : ""}</div></td>
                <td className="px-4 py-3">{fmt(plan.completed_date)}</td>
                <td className="px-4 py-3">{closureLabel(plan.closure_type)}</td>
                <td className="px-4 py-3 font-bold">{fmt(plan.next_due_date)}</td>
                <td className="px-4 py-3">{fmt(plan.first_reminder_date)}</td>
                <td className="px-4 py-3">{statusLabel(plan.cycle_status || plan.plan_status)}</td>
                <td className="px-4 py-3 text-[#dfc0cb]">{Number(plan.reminders_enabled) === 1 ? "Tillatt i plan" : "Deaktivert"}</td>
              </tr>)}
            </tbody>
          </table></div>
        )}
      </section>
      <section className="overflow-hidden rounded-2xl border border-[#65313e] bg-[#2b111c]">
        <div className="border-b border-[#65313e] p-5"><h3 className="text-base font-black text-white">Bestillingsforespørsler</h3>
          <p className="mt-1 text-xs text-[#dfc0cb]">Kunden ber om takkontroll; tidspunkt avtales av administrasjonen.</p></div>
        {data && data.requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#dfc0cb]">Ingen bestillingsforespørsler registrert.</div>
        ) : <div className="divide-y divide-[#65313e]">{(data?.requests || []).map((request) => (
          <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs">
            <div><div className="font-bold text-white">{request.address}, {request.city || ""}</div>
              <div className="mt-1 text-[#dfc0cb]">Forespurt {fmt(request.requested_date)}{request.preferred_date ? ` · Ønsket dato ${fmt(request.preferred_date)}` : ""}</div></div>
            <span className="rounded-lg border border-[#774051] bg-[#401b29] px-3 py-2 font-bold">{statusLabel(request.status)}</span>
          </div>
        ))}</div>}
      </section>
    </div>
  );
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"oppdrag" | "kalender" | "sjekklister" | "prosjekter" | "kunder" | "markedsforing" | "bildebibliotek" | "epost" | "ansatte" | "timeliste" | "kjorebok" | "dataimport" | "rapporter" | "arlig_takkontroll" | "innstillinger">("oppdrag");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<
    "aktive" | "handling" | "avsluttede" | "rapporter"
  >("aktive");
  // Egen visningskategori; endrer aldri lagret oppdragsstatus.
  type WorkTab = "alle" | "kommende" | "utlopt_tilbud" | "kunde" | "rapport" | "utfort" | "avbestilt" | "pa_vent";
  const [workTab, setWorkTab] = useState<WorkTab>("alle");
  const [coreStatusFilter, setCoreStatusFilter] = useState<CoreCaseStatusFilterValue>("active");
  const [coreCaseStatuses, setCoreCaseStatuses] = useState<CoreCaseStatusesSnapshot>(
    () => ({ state: "loading", byInquiryId: new Map() }),
  );
  const coreCaseStatusLoader = useRef<ReturnType<typeof createCoreCaseStatusLoader> | null>(null);
  const [drivingLogTab, setDrivingLogTab] = useState<
    "oversikt" | "kjoringer" | "kjoretoy" | "kilometerstand"
  >("oversikt");
  const [timeOverviewTab, setTimeOverviewTab] = useState<
    "oversikt" | "timer" | "ansatte" | "godkjenning"
  >("oversikt");
  const [employeeView, setEmployeeView] = useState<
    "ansatte" | "roller" | "prosjektteam"
  >("ansatte");
  const [marketingSegment, setMarketingSegment] = useState<
    "private" | "business" | "housing"
  >("housing");
  const [customerView, setCustomerView] = useState<
    "all" | "private" | "business" | "housing" | "properties"
  >("all");
  const [dataImportView, setDataImportView] = useState<
    "new" | "history" | "issues"
  >("new");
  const [settingsView, setSettingsView] = useState<
    "company" | "users" | "notifications" | "technical"
  >("company");
  const [technicalView, setTechnicalView] = useState<
    "architecture" | "databases" | "apis" | "modules"
  >("architecture");
  const [reportView, setReportView] = useState<
    "review" | "approved" | "sent"
  >("review");
  const [reportTemplatePreview, setReportTemplatePreview] = useState<
    "lekkasjesok" | "takkontroll" | "completion" | null
  >(null);
  
  const [showNewManualInquiry, setShowNewManualInquiry] = useState(false);
  const [showNewPriceOffer, setShowNewPriceOffer] = useState(false);
  const [selectedOfferCoreCustomer, setSelectedOfferCoreCustomer] = useState<CoreOfferCustomer | null>(null);
  const [offerAfterNewInquiry, setOfferAfterNewInquiry] = useState(false);
  const [selectedInquiryOpensOffer, setSelectedInquiryOpensOffer] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [historicalCoreProjects, setHistoricalCoreProjects] = useState<HistoricalProject[]>([]);
  const [historicalLoading, setHistoricalLoading] = useState(true);
  const [historicalError, setHistoricalError] = useState("");
  const [pausedInquiryIds, setPausedInquiryIds] = useState<number[]>([]);
  const [pauseListError, setPauseListError] = useState("");
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>("alle");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [managerFilter, setManagerFilter] = useState<string>("alle");
  const [serviceFilter, setServiceFilter] = useState<string>("alle");
  const [sortNewest, setSortNewest] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [selectedHistoricalProject, setSelectedHistoricalProject] = useState<HistoricalProject | null>(null);
  const [previewCustomerInquiryId, setPreviewCustomerInquiryId] = useState<number | null>(null);
  const [previewBusinessCustomerId, setPreviewBusinessCustomerId] = useState<number | null>(null);
  const [previewEmployee, setPreviewEmployee] = useState<Employee | null>(null);
  const [previewEmployeeFromInquiry, setPreviewEmployeeFromInquiry] = useState(false);
  const [reportStatuses, setReportStatuses] = useState<Record<string, ReportSummary | null>>({});
  const [reportQueue, setReportQueue] = useState<Record<string, ReportSummary[]>>({});
  const [reportQueueOpen, setReportQueueOpen] = useState(false);
  // Tilbudsstatus er separat fra sakens og rapportens status.
  type OverviewOffer = { id: number; offer_number?: string | null; status: string; offer_context?: string | null; revision_parent_offer_id?: number | null };
  const [overviewOffers, setOverviewOffers] = useState<Record<string, OverviewOffer[]>>({});
  // Property photos are read-only and loaded from the same endpoint as InquiryDetail.
  const [propertyCardImages, setPropertyCardImages] = useState<Record<string, string>>({});

  // Les kun fakturering som faktisk er registrert for arbeidsetappen i Perun Core.
  // null betyr ukjent (innlogging, migrering eller kobling mangler) – aldri anta «Nei».
  type StageInvoiceSummary = { invoiced: boolean; documents: Array<{ document_id: number }> };
  const [invoiceByCase, setInvoiceByCase] = useState<Record<string, Record<string, StageInvoiceSummary> | null>>({});
  const fetchStageInvoices = async (items: Inquiry[]) => {
    const responses = await Promise.all(items.map(async (inq) => {
      try {
        const r = await fetch(`${apiUrl("/tlv_invoice_bridge.php")}?action=status&inquiry_id=${encodeURIComponent(String(inq.id))}`, { credentials: "include", cache: "no-store" });
        if (!r.ok) return [String(inq.id), null] as const;
        const payload = await r.json();
        return [String(inq.id), payload.success && payload.stages ? payload.stages as Record<string, StageInvoiceSummary> : null] as const;
      } catch { return [String(inq.id), null] as const; }
    }));
    setInvoiceByCase(Object.fromEntries(responses));
  };

  const fetchOverviewOffers = async (items: Inquiry[]) => {
    const results = await Promise.all(items.map(async (inq) => {
      try {
        const response = await fetch(apiUrl(`/offers.php?inquiry_id=${encodeURIComponent(String(inq.id))}&all=1`));
        if (!response.ok) return [String(inq.id), null] as const;
        const data = await response.json();
        return [String(inq.id), data.success && Array.isArray(data.offers) ? data.offers as OverviewOffer[] : null] as const;
      } catch { return [String(inq.id), null] as const; }
    }));
    setOverviewOffers((previous) => {
      const next = { ...previous };
      for (const [id, offers] of results) {
        if (offers !== null) next[id] = offers;
      }
      return next;
    });
  };

  const fetchPropertyCardImages = async (items: Inquiry[]) => {
    // A missing/failed property image never blocks the ordinary case overview.
    const found = await Promise.all(items.filter((item) => Number(item.id) !== 19).map(async (item) => {
      const id = String(item.id);
      try {
        const res = await fetch(apiUrl(`/property_image.php?inquiry_id=${encodeURIComponent(id)}`), {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return [id, ""] as const;
        const data = await res.json();
        if (!data?.success || typeof data.image_url !== "string") return [id, ""] as const;
        const raw = data.image_url.trim();
        if (!raw || /^(?:javascript|data|blob):/i.test(raw)) return [id, ""] as const;
        const url = apiAssetUrl(raw);
        if (!/^https?:\/\//i.test(url)) return [id, ""] as const;
        return [id, url] as const;
      } catch {
        return [id, ""] as const;
      }
    }));
    setPropertyCardImages(Object.fromEntries(found.filter(([, url]) => Boolean(url))));
  };

  const [reportArchive, setReportArchive] = useState<ReportArchiveItem[]>([]);
  const [reportArchiveCounts, setReportArchiveCounts] = useState<ReportArchiveCounts>({
    all: 0,
    review: 0,
    approved: 0,
    sent: 0,
    draft: 0,
    returned: 0,
  });
  const [reportArchiveLoading, setReportArchiveLoading] = useState(false);
  const [reportArchiveError, setReportArchiveError] = useState("");
  const [reviewInquiry, setReviewInquiry] = useState<Inquiry | null>(null);
  const [reviewReportType,setReviewReportType]=useState<"rapport1"|"rapport2"|undefined>();
  const [calendarCursor, setCalendarCursor] = useState(new Date());
  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">("month");
  const [checklistView, setChecklistView] = useState<"templates" | "completed">("templates");
  const [projectLibraryView, setProjectLibraryView] = useState<"published" | "new" | "archive">("published");
  const [, setNotificationBusy] = useState<string | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string>("");
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [adminEmployees, setAdminEmployees] = useState<Employee[]>([]);
  const [quickManagerSelections, setQuickManagerSelections] = useState<Record<string, string>>({});
  const [quickAssignBusyId, setQuickAssignBusyId] = useState<string | null>(null);
  const [quickAssignMessage, setQuickAssignMessage] = useState("");

  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [uploadingProject, setUploadingProject] = useState<boolean>(false);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectEditorOpen, setProjectEditorOpen] = useState<boolean>(false);

  const [newProject, setNewProject] = useState({
    title: "",
    category: "Blikkenslager",
    location: "",
    description: "",
    caseText: "",
  });

  const [projectImages, setProjectImages] = useState<ProjectImageInput[]>([
    { file: null, caption: "", stage: "after", isCoverBefore: true, isCoverAfter: false },
  ]);


  const resolveProjectImageUrl = (url?: string) => {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;

    // API_BASE kan være f.eks. https://api.taklekkasjevakten.no/api,
    // mens prosjektbildene ligger på domenets rot: /uploads/projects/...
    const apiOrigin = API_BASE.replace(/\/api\/?$/i, "").replace(/\/$/, "");
    const normalized = url.startsWith("/") ? url : `/${url}`;

    return `${apiOrigin}${normalized}`;
  };

  const getProjectImages = (project: ProjectData) => {
    try {
      const raw =
        Array.isArray(project.images)
          ? project.images
          : typeof project.images_json === "string"
            ? JSON.parse(project.images_json)
            : [];

      if (!Array.isArray(raw)) return [];

      return raw
        .map((img: any) => {
          if (typeof img === "string") {
            return {
              url: img,
              caption: project.title,
              stage: "after",
              is_before: false,
              isCoverBefore: false,
              isCoverAfter: false,
            };
          }

          return {
            ...img,
            url: img?.url || img?.src || "",
            caption: img?.caption || project.title,
            stage: img?.stage || (img?.is_before ? "before" : "after"),
            is_before: Boolean(img?.is_before),
            isCoverBefore: Boolean(img?.isCoverBefore),
            isCoverAfter: Boolean(img?.isCoverAfter),
          };
        })
        .filter((img: any) => Boolean(img.url));
    } catch (err) {
      console.error("Feil ved tolking av prosjektbilder:", err);
      return [];
    }
  };

  const getProjectCover = (project: ProjectData, type: "before" | "after") => {
    const images = getProjectImages(project);
    const exact =
      type === "before"
        ? images.find((img: any) => img.isCoverBefore)
        : images.find((img: any) => img.isCoverAfter);

    if (exact) return resolveProjectImageUrl(exact.url);

    const staged =
      type === "before"
        ? images.find((img: any) => img.stage === "before" || img.is_before)
        : images.find((img: any) => img.stage === "after" && !img.is_before);

    if (staged) return resolveProjectImageUrl(staged.url);

    return resolveProjectImageUrl(project.image_url);
  };

  const addProjectImageSlot = () => {
    setProjectImages((prev) => [
      ...prev,
      {
        file: null,
        caption: "",
        stage: "after",
        isCoverBefore: false,
        isCoverAfter: false,
      },
    ]);
  };

  const updateProjectImage = (
    index: number,
    patch: Partial<ProjectImageInput>
  ) => {
    setProjectImages((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const removeProjectImage = (index: number) => {
    setProjectImages((prev) =>
      prev.length <= 1
        ? [{ file: null, caption: "", stage: "after", isCoverBefore: true, isCoverAfter: false }]
        : prev.filter((_, i) => i !== index)
    );
  };

  const setProjectCoverImage = (
    index: number,
    type: "before" | "after"
  ) => {
    setProjectImages((prev) =>
      prev.map((item, i) => ({
        ...item,
        isCoverBefore:
          type === "before" ? i === index : Boolean(item.isCoverBefore),
        isCoverAfter:
          type === "after" ? i === index : Boolean(item.isCoverAfter),
      }))
    );
  };

  const fetchReportStatuses = async (items: Inquiry[]) => {
    const entries = await Promise.all(
      items.map(async (inq) => {
        try {
          const [reportRes, completionRes] = await Promise.all([
            fetch(`${API_BASE}/reports.php?inquiry_id=${inq.id}`, { credentials: "include" }),
            fetch(`${API_BASE}/completion_reports.php?inquiry_id=${inq.id}`, { credentials: "include" }),
          ]);

          const [reportData, completionData] = await Promise.all([
            reportRes.json(),
            completionRes.json(),
          ]);

          const report1 =
            reportRes.ok && reportData.success ? reportData.report || null : null;
          const report2 =
            completionRes.ok && completionData.success
              ? completionData.report || null
              : null;

          const summaries = await Promise.all(([["rapport1", report1], ["rapport2", report2]] as const).map(async ([type, report]): Promise<ReportSummary | null> => {
            if (!report) return null;
            let workflowState: string | null = null;
            if (["sendt_til_admin", "under_gjennomgang"].includes(String(report.status || ""))) {
              try {
                const flowRes = await fetch(apiUrl(type === "rapport2" ? "/tlv_report2_approval_workflow.php" : "/tlv_report_approval_workflow.php"), {
                  method: "POST", credentials: "include", cache: "no-store",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ inquiry_id: Number(inq.id), action: "status" }),
                });
                const flowData = await flowRes.json();
                if (flowRes.ok && flowData.success && typeof flowData.state === "string" && flowData.state) workflowState = flowData.state;
              } catch (flowError) {
                console.warn(`Kunne ikke hente godkjenningsstatus for sak #${inq.id}`, flowError);
              }
            }
            return { status: report.status as ReportStatus, report_type: type, workflow_state: workflowState };
          }));
          const [first, second] = summaries;
          const preferred = second && ["sendt_til_admin", "under_gjennomgang", "godkjent", "publisert"].includes(second.status) ? second : first;
          return [String(inq.id), preferred, summaries.filter((item): item is ReportSummary => item !== null)] as const;
        } catch (err) {
          console.error(
            `Feil ved henting av rapportstatus for #${inq.id}:`,
            err
          );
          return [inq.id.toString(), null, [] as ReportSummary[]] as const;
        }
      })
    );

    setReportStatuses(Object.fromEntries(entries.map(([id, summary]) => [id, summary])));
    setReportQueue(Object.fromEntries(entries.map(([id, , summaries]) => [id, summaries])));
  };


  const fetchInquiries = async () => {
    void coreCaseStatusLoader.current?.refresh();
    try {
      // Hent pausestatus før oppdragene vises.
      // Manglende tilgang må ikke føre til at pausede saker vises som aktive.
      const pauseRes = await fetch(apiUrl("/admin_inquiry_pause.php"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list" }),
      });
      const pauseData = await pauseRes.json();
      if (!pauseRes.ok || !pauseData.success || !Array.isArray(pauseData.paused_inquiry_ids)) {
        throw new Error(pauseData.message || "Kunne ikke hente pausestatus.");
      }

      const res = await fetch(apiUrl("/inquiries.php"));
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) {
        throw new Error("Kunne ikke hente oppdrag.");
      }

      setPausedInquiryIds(pauseData.paused_inquiry_ids.map(Number));
      setPauseListError("");
      if (Array.isArray(data)) {
        setInquiries(data);
        await fetchReportStatuses(data);
        await fetchOverviewOffers(data);
        void fetchPropertyCardImages(data);
        void fetchStageInvoices(data);
      }
    } catch (err) {
      console.error("Feil ved henting av henvendelser:", err);
      setPauseListError(err instanceof Error ? err.message : "Kunne ikke hente saksoversikten.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch(apiUrl("/projects.php"));
      const data = await res.json();
      if (data.success && Array.isArray(data.projects)) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Feil ved henting av prosjekter:", err);
    }
  };


  const fetchReportArchive = async () => {
    setReportArchiveLoading(true);
    setReportArchiveError("");

    try {
      const res = await fetch(apiUrl("/admin/report_archive.php"), {credentials:"include",cache:"no-store"});
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke hente rapportarkivet.");
      }

      setReportArchive(Array.isArray(data.reports) ? data.reports : []);
      setReportArchiveCounts({
        all: Number(data.counts?.all || 0),
        review: Number(data.counts?.review || 0),
        approved: Number(data.counts?.approved || 0),
        sent: Number(data.counts?.sent || 0),
        draft: Number(data.counts?.draft || 0),
        returned: Number(data.counts?.returned || 0),
      });
    } catch (err) {
      console.error("Feil ved henting av rapportarkiv:", err);
      setReportArchive([]);
      setReportArchiveError(
        err instanceof Error ? err.message : "Kunne ikke hente rapportarkivet."
      );
    } finally {
      setReportArchiveLoading(false);
    }
  };

  const resolveReportPdfUrl = (url?: unknown) => {
    if (url === null || url === undefined) return "";

    const rawUrl = String(url).trim();
    if (!rawUrl) return "";
    if (/^https?:\/\//i.test(rawUrl)) return rawUrl;

    const apiOrigin = API_BASE.replace(/\/api\/?$/i, "").replace(/\/$/, "");
    const normalized = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
    return `${apiOrigin}${normalized}`;
  };

  const formatReportDate = (value?: unknown) => {
    if (value === null || value === undefined) return "—";

    const rawValue = String(value).trim();
    if (!rawValue) return "—";

    const date = new Date(rawValue.replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return rawValue;

    return new Intl.DateTimeFormat("nb-NO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getReportTemplatePreviewUrl = (
    type: "lekkasjesok" | "takkontroll" | "completion"
  ) => {
    return apiUrl(
      `/admin/report_template_preview.php?type=${encodeURIComponent(type)}`
    );
  };

  const openReportArchiveItem = (report: ReportArchiveItem) => {
    const inquiry = inquiries.find(
      (item) => Number(item.id) === Number(report.inquiry_id)
    );

    if (inquiry) {
      setReviewReportType(report.report_type);
      setReviewInquiry(inquiry);
      return;
    }

    if (report.pdf_url) {
      window.open(resolveReportPdfUrl(report.pdf_url), "_blank", "noopener,noreferrer");
    }
  };

  const fetchAdminEmployees = async () => {
    try {
      const res = await fetch(apiUrl("/employees.php"));
      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setAdminEmployees(data);
      }
    } catch (err) {
      console.error("Feil ved henting av ansatte til hurtigtildeling:", err);
    }
  };

  const quickAssignProjectManager = async (inq: Inquiry) => {
    const inquiryId = Number(inq.id);
    const selectedId = Number(quickManagerSelections[inq.id.toString()]);

    if (!selectedId) {
      setQuickAssignMessage("Velg prosjektleder før du tildeler saken.");
      return;
    }

    const selectedManager = adminEmployees.find(
      (employee) =>
        Number(employee.id) === selectedId &&
        employee.status === "Aktiv" &&
        employee.role === "Prosjektleder"
    );

    if (!selectedManager) {
      setQuickAssignMessage("Valgt prosjektleder er ikke tilgjengelig.");
      return;
    }

    setQuickAssignBusyId(inq.id.toString());
    setQuickAssignMessage("");

    try {
      const teamRes = await fetch(apiUrl("/inquiry_team.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: inquiryId,
          employee_id: selectedId,
          role: "Prosjektleder",
        }),
      });

      const teamData = await teamRes.json();

      if (!teamRes.ok || !teamData.success) {
        throw new Error(
          teamData.message || "Kunne ikke lagre prosjektleder på oppdraget."
        );
      }

      const inquiryRes = await fetch(apiUrl("/inquiries.php"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: inquiryId,
          status: "tildelt_prosjektansvarlig",
        }),
      });

      const inquiryData = await inquiryRes.json();

      if (!inquiryRes.ok || !inquiryData.success) {
        throw new Error(
          inquiryData.message ||
            "Prosjektleder ble lagret, men saken kunne ikke overføres."
        );
      }

      setInquiries((prev) =>
        prev.map((item) =>
          item.id.toString() === inq.id.toString()
            ? {
                ...item,
                status: "tildelt_prosjektansvarlig",
                assigned_to: selectedManager.name,
                assigned_project_manager_id: selectedId,
              }
            : item
        )
      );

      setQuickManagerSelections((prev) => {
        const next = { ...prev };
        delete next[inq.id.toString()];
        return next;
      });

      setQuickAssignMessage(
        `Oppdrag #${inq.id} er tildelt ${selectedManager.name}.`
      );
    } catch (err) {
      setQuickAssignMessage(
        err instanceof Error
          ? err.message
          : "Kunne ikke tildele prosjektleder."
      );
    } finally {
      setQuickAssignBusyId(null);
    }
  };

  useEffect(() => {
    const loader = createCoreCaseStatusLoader(apiUrl("/admin_core_case_status.php"), (snapshot) => {
      setCoreCaseStatuses(snapshot);
    });
    coreCaseStatusLoader.current = loader;
    fetchInquiries();
    fetchAdminEmployees();
    return () => {
      loader.dispose();
      if (coreCaseStatusLoader.current === loader) coreCaseStatusLoader.current = null;
    };
  }, []);

  useEffect(() => {
    if (activeTab === "prosjekter") {
      fetchProjects();
    }

    if (activeTab === "rapporter") {
      fetchReportArchive();
    }
  }, [activeTab]);

  const getServiceBadge = (inq: Inquiry) => {
    const rawInquiryType = String(
      (inq as any).inquiry_type || (inq as any).type || ""
    )
      .trim()
      .toLowerCase();
    const rawRecommendedService = String(
      (inq as any).recommended_service || ""
    )
      .trim()
      .toLowerCase();
    const rawStage = String(inq.stage || "")
      .trim()
      .toLowerCase();

    const customerService = [rawInquiryType, rawRecommendedService].find(
      (value) =>
        [
          "lekkasjesok",
          "lekkasjesøk",
          "takkontroll",
          "service",
          "akutt",
          "digital",
          "digital_befaring",
        ].includes(value)
    );

    if (customerService === "lekkasjesok" || customerService === "lekkasjesøk") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <CalendarCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          Lekkasjesøk
        </span>
      );
    }

    if (customerService === "takkontroll") {
      return (
        <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          Takkontroll
        </span>
      );
    }

    if (customerService === "service") {
      return (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          Servicearbeid
        </span>
      );
    }

    if (customerService === "akutt") {
      return (
        <span className="px-3 py-1 bg-red-500/10 text-red-300 border border-red-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-red-300 shrink-0" />
          Akutt utbedring
        </span>
      );
    }

    if (customerService === "digital" || customerService === "digital_befaring") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Video className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          Digital konsultasjon
        </span>
      );
    }

    if (rawStage === "tilbud_varige_tiltak" || rawStage === "varige_tiltak") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Plus className="w-3.5 h-3.5 text-purple-400 shrink-0" />
          Varige tiltak
        </span>
      );
    }

    if (rawStage === "garanti_5ar") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          5 års garanti
        </span>
      );
    }

    return (
      <span className="px-3 py-1 bg-slate-500/10 text-[#ead4dc] border border-slate-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
        <ClipboardList className="w-3.5 h-3.5 shrink-0" />
        Ikke klassifisert
      </span>
    );
  };

  // En revisjon er samme arbeidsetappe. Vis kun den siste relevante arbeidsfasen.
  const latestFollowup = (inq: Inquiry): OverviewOffer | undefined => {
    const offers = overviewOffers[String(inq.id)] || [];
    return offers.filter(o => o.offer_context === "followup" && o.status !== "avvist")
      .sort((a, b) => b.id - a.id)[0];
  };
  const currentStageKey = (inq: Inquiry): string => {
    if (latestFollowup(inq)) return "varig_utbedring";
    const service = String(inq.inquiry_type || (inq as any).recommended_service || "").toLowerCase();
    if (service.includes("takkontroll")) return "takkontroll";
    if (service.includes("service") || service.includes("akutt")) return "service";
    return "lekkasjesok";
  };
  const getCurrentStageBadge = (inq: Inquiry) => {
    const followup = latestFollowup(inq);
    if (followup) return <span className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-200">Varig utbedring</span>;
    return getServiceBadge(inq);
  };
  const getStageInvoiceBadge = (inq: Inquiry) => {
    const stage = invoiceByCase[String(inq.id)]?.[currentStageKey(inq)];
    if (!stage) return <span className="text-xs text-[#d9b8c3]" title="Fakturastatus er ikke bekreftet i Perun Core">Ukjent</span>;
    return stage.invoiced
      ? <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-bold text-emerald-300">Ja</span>
      : <span className="rounded-lg border border-slate-500/30 bg-slate-500/10 px-2 py-1 font-bold text-slate-200">Nei</span>;
  };
  const getOfferStatusBadges = (inq: Inquiry) => {
    const followup = latestFollowup(inq);
    if (followup) {
      const label = ({ utkast: "Utkast", publisert: "Avventer kunde", akseptert: "Akseptert", avvist: "Avvist" } as Record<string, string>)[followup.status] || followup.status;
      return <div className="flex flex-col items-start gap-1">
        <span className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${followup.status === "akseptert" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-purple-500/30 bg-purple-500/10 text-purple-200"}`}>{label}</span>
        {followup.offer_number && <span className="text-[10px] text-[#d9b8c3]">{followup.offer_number}</span>}
      </div>;
    }
    const originals = overviewOffers[String(inq.id)] || [];
    const original = originals.filter(o => o.offer_context !== "followup").sort((a,b)=>b.id-a.id)[0];
    if (original && ["akseptert", "publisert", "utkast"].includes(original.status)) {
      const label = original.status === "akseptert" ? "Akseptert" : original.status === "publisert" ? "Tilbud sendt · avventer kunde" : "Tilbudsutkast";
      return <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[10px] font-bold text-amber-200">{label}</span>;
    }
    return getWorkflowBadge(inq);
  };

  const getWorkflowBadge = (inq: Inquiry) => {
    const stage = String(inq.stage || "")
      .trim()
      .toLowerCase();
    const status = String((inq as any).status || "")
      .trim()
      .toLowerCase();
    const reportSummary = reportStatuses[inq.id.toString()];
    const reportStatus = reportSummary?.status;
    const reportType = reportSummary?.report_type;
    const workflowState = reportSummary?.workflow_state;

    if (reportType === "rapport1" && workflowState === "awaiting_pm") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Users className="w-3.5 h-3.5 shrink-0" />
          Venter på prosjektansvarlig
        </span>
      );
    }

    if (status === "venter_pa_kundeopplysninger") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <UserCheck className="w-3.5 h-3.5 shrink-0" />
          Venter på kundeopplysninger
        </span>
      );
    }

    if (status === "kundeopplysninger_mottatt") {
      return (
        <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <UserCheck className="w-3.5 h-3.5 shrink-0" />
          Kundeopplysninger mottatt
        </span>
      );
    }

    if (status === "venter_pa_prosjektansvarlig") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Users className="w-3.5 h-3.5 shrink-0" />
          Venter på prosjektansvarlig
        </span>
      );
    }

    if (status === "tildelt_prosjektansvarlig") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Users className="w-3.5 h-3.5 shrink-0" />
          Tildelt prosjektansvarlig
        </span>
      );
    }

    if (status === "venter_pa_tilbud") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <CircleDollarSign className="w-3.5 h-3.5 shrink-0" />
          Venter på tilbud
        </span>
      );
    }

    if (status === "tilbud_sendt") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <CircleDollarSign className="w-3.5 h-3.5 shrink-0" />
          Tilbud sendt · venter på kunde
        </span>
      );
    }

    if (status === "tilbud_akseptert") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Tilbud akseptert
        </span>
      );
    }

    if (status === "foreslatt_av_prosjektleder") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          Tidspunkt foreslått
        </span>
      );
    }

    if (status === "digital_befaring_tid_forslag") {
      return (
        <span className="px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          Venter på kundens valg
        </span>
      );
    }

    if (status === "digital_befaring_bekreftet") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          Digital konsultasjon bekreftet
        </span>
      );
    }

    if (reportStatus === "publisert") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          {reportType === "rapport2" ? "Rapport 2 · sendt til kunde" : "Sendt til kunde"}
        </span>
      );
    }

    if (reportStatus === "godkjent") {
      return (
        <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          {reportType === "rapport2" ? "Rapport 2 · godkjent" : "Godkjent"}
        </span>
      );
    }

    if (reportStatus === "returnert_til_prosjektansvarlig") {
      return (
        <span className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 shrink-0" />
          Returnert til prosjektansvarlig
        </span>
      );
    }

    if (reportStatus === "under_gjennomgang") {
      return (
        <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Edit3 className="w-3.5 h-3.5 shrink-0" />
          {reportType === "rapport2" ? "Rapport 2 · under gjennomgang" : "Under gjennomgang"}
        </span>
      );
    }

    if (reportStatus === "sendt_til_admin") {
      return (
        <span className="px-3 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 shrink-0" />
          {reportType === "rapport2" ? "Rapport 2 · venter på admin" : "Venter på admin"}
        </span>
      );
    }

    if (reportStatus === "utkast") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 shrink-0" />
          Rapportutkast pågår
        </span>
      );
    }

    if (status === "planlagt") {
      return (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          Planlagt
        </span>
      );
    }

    if (status === "pagaende") {
      return (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          Arbeid pågår
        </span>
      );
    }

    if (status === "utfort") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Utført
        </span>
      );
    }

    if (status === "tilbud_avvist") {
      return (
        <span className="px-3 py-1 bg-red-500/10 text-red-300 border border-red-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          Tilbud avvist
        </span>
      );
    }

    if (status === "avsluttet") {
      return (
        <span className="px-3 py-1 bg-slate-500/10 text-slate-300 border border-slate-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Avsluttet
        </span>
      );
    }

    if (stage === "rapport_funn") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 shrink-0" />
          Rapportarbeid
        </span>
      );
    }

    if (stage === "utfonring_felt") {
      return (
        <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          Feltoppfølging
        </span>
      );
    }

    if (stage === "varige_tiltak" || stage === "tilbud_varige_tiltak") {
      return (
        <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          Varige tiltak
        </span>
      );
    }

    if (stage === "garanti_5ar") {
      return (
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Garanti aktiv
        </span>
      );
    }

    return (
      <span className="px-3 py-1 bg-slate-500/10 text-[#ead4dc] border border-slate-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
        <ClipboardList className="w-3.5 h-3.5 shrink-0" />
        Under behandling
      </span>
    );
  };

  const parseCompactBookingDetails = (
    notes?: string,
    createdAtRaw?: string,
    bookingDate?: string | null
  ) => {
    const formatShortDate = (value?: string | null) => {
      if (!value) return "";

      const isoDate = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoDate) {
        return `${isoDate[3]}.${isoDate[2]}.${isoDate[1].slice(-2)}`;
      }

      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) {
        return new Intl.DateTimeFormat("nb-NO", {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        }).format(parsed);
      }

      return "";
    };

    if (bookingDate) {
      return formatShortDate(bookingDate) || "Nylig";
    }

    const match = notes?.match(/Valgt dato\/tid:\s*(.+)/i);

    if (match) {
      const rawString = match[1]
        .trim()
        .replace(
          /^(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)\s*/i,
          ""
        )
        .replace(/\s*\([^)]*\)\s*$/, "");

      const dottedDate = rawString.match(/(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})/);
      if (dottedDate) {
        const year = dottedDate[3].length === 4
          ? dottedDate[3].slice(-2)
          : dottedDate[3];

        return `${dottedDate[1].padStart(2, "0")}.${dottedDate[2].padStart(2, "0")}.${year}`;
      }

      const shortFromNotes = formatShortDate(rawString);
      if (shortFromNotes) return shortFromNotes;
    }

    return formatShortDate(createdAtRaw) || "Nylig";
  };

  const getInquiryBookingDate = (inq: Inquiry): Date | null => {
    const bookingDate = String((inq as any).booking_date || "").trim();

    if (bookingDate) {
      const time = String((inq as any).booking_time || "09:00").substring(0, 5);
      const date = new Date(`${bookingDate}T${time}:00`);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const notes = String(inq.notes || "");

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

    return null;
  };

  const calendarMonthLabel = new Intl.DateTimeFormat("nb-NO", {
    month: "long",
    year: "numeric",
  }).format(calendarCursor);

  const calendarDays = (() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const first = new Date(year, month, 1);
    const mondayIndex = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - mondayIndex);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  })();

  const startOfCalendarWeek = (date: Date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    const day = (result.getDay() + 6) % 7;
    result.setDate(result.getDate() - day);
    return result;
  };

  const calendarWeekDays = (() => {
    const start = startOfCalendarWeek(calendarCursor);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  })();

  const calendarDayLabel = new Intl.DateTimeFormat("nb-NO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(calendarCursor);

  const calendarWeekLabel = (() => {
    const start = calendarWeekDays[0];
    const end = calendarWeekDays[6];
    const startLabel = new Intl.DateTimeFormat("nb-NO", {
      day: "numeric",
      month: "short",
    }).format(start);
    const endLabel = new Intl.DateTimeFormat("nb-NO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(end);

    return `${startLabel} – ${endLabel}`;
  })();

  const calendarInquiries = inquiries
    .map((inq) => ({ inq, date: getInquiryBookingDate(inq) }))
    .filter((item): item is { inq: Inquiry; date: Date } => item.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const sameCalendarDate = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const createAdminReminder = async (
    inq: Inquiry,
    recipientType: "customer" | "project_manager"
  ) => {
    const customerName =
      inq.customer_name || inq.customerName || `kunde på oppdrag #${inq.id}`;

    const projectManagerName =
      String((inq as any).assigned_to || "").trim() || "prosjektleder";

    const isCustomer = recipientType === "customer";

    const subject = isCustomer
      ? `Påminnelse – oppdrag #${inq.id}`
      : `Purring – oppdrag #${inq.id}`;

    const message = isCustomer
      ? `Hei ${customerName}. Dette er en påminnelse om oppdrag #${inq.id}. Vi venter på din tilbakemelding for å kunne gå videre i saken. Med vennlig hilsen Perun AS / Taklekkasjevakten.`
      : `Hei ${projectManagerName}. Admin ber om oppfølging av oppdrag #${inq.id} for ${customerName}. Vennligst kontroller saken og gjennomfør neste nødvendige handling.`;

    const confirmed = window.confirm(
      isCustomer
        ? `Registrere påminnelse til ${customerName}?`
        : `Purre ${projectManagerName} på oppdrag #${inq.id}?`
    );

    if (!confirmed) return;

    const busyKey = `${inq.id}-${recipientType}`;
    setNotificationBusy(busyKey);
    setNotificationMessage("");

    try {
      const res = await fetch(apiUrl("/notifications.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiry_id: Number(inq.id),
          recipient_type: recipientType,
          recipient_id:
            recipientType === "project_manager"
              ? (inq as any).assigned_project_manager_id || null
              : null,
          recipient_name:
            recipientType === "project_manager"
              ? (inq as any).assigned_to || null
              : null,
          channel: isCustomer ? "email" : "internal",
          subject,
          message,
          created_by_name: "Admin",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Kunne ikke registrere påminnelsen.");
      }

      setNotificationMessage(
        isCustomer
          ? "Kundepåminnelsen er registrert i utsendingskøen."
          : "Prosjektleder er purret internt."
      );
    } catch (err) {
      setNotificationMessage(
        err instanceof Error
          ? err.message
          : "Kunne ikke registrere påminnelsen."
      );
    } finally {
      setNotificationBusy(null);
    }
  };

  const handleStartEditProject = (p: ProjectData) => {
    setProjectEditorOpen(true);
    setEditingProjectId(p.id);
    setNewProject({
      title: p.title || "",
      category: p.category || "Blikkenslager",
      location: p.location || "",
      description: p.description || "",
      caseText: p.case_text || "",
    });

    let loadedImages: ProjectImageInput[] = [];
    if (p.images_json || p.images) {
      try {
        const raw = typeof p.images_json === "string" ? JSON.parse(p.images_json) : (p.images_json || p.images);
        if (Array.isArray(raw)) {
          loadedImages = raw.map((img: any) => ({
            file: null,
            existingUrl: typeof img === "string" ? img : img.url || img.src || "",
            caption: typeof img === "object" && img.caption ? img.caption : "",
            stage: typeof img === "object" && img.stage ? img.stage : "after",
            isCoverBefore: typeof img === "object" ? Boolean(img.isCoverBefore) : false,
            isCoverAfter: typeof img === "object" ? Boolean(img.isCoverAfter) : false,
          }));
        }
      } catch (err) {
        console.error("Feil ved innlasting av bilder:", err);
      }
    }
    setProjectImages(loadedImages.length > 0 ? loadedImages : [{ file: null, caption: "", stage: "after" }]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setProjectEditorOpen(false);
    setEditingProjectId(null);
    setNewProject({ title: "", category: "Blikkenslager", location: "", description: "", caseText: "" });
    setProjectImages([{ file: null, caption: "", stage: "after", isCoverBefore: true, isCoverAfter: false }]);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const validImages = projectImages.filter((p) => p.file !== null || p.existingUrl);
    if (validImages.length === 0 || !newProject.title) {
      alert("Vennligst fyll ut prosjekttittel og legge til minst ett bilde.");
      return;
    }

    setUploadingProject(true);
    const formData = new FormData();
    if (editingProjectId) formData.append("id", editingProjectId.toString());

    formData.append("title", newProject.title);
    formData.append("category", newProject.category);
    formData.append("location", newProject.location);
    formData.append("description", newProject.description);
    formData.append("case_text", newProject.caseText);

    const captionsArray: string[] = [];
    const isBeforeArray: boolean[] = [];
    const stagesArray: string[] = [];
    const existingImagesArray: string[] = [];
    const isCoverBeforeArray: boolean[] = [];
    const isCoverAfterArray: boolean[] = [];

    validImages.forEach((imgObj) => {
      if (imgObj.file) {
        formData.append("images[]", imgObj.file);
        existingImagesArray.push("");
      } else if (imgObj.existingUrl) {
        existingImagesArray.push(imgObj.existingUrl);
      }
      captionsArray.push(imgObj.caption || newProject.title);
      isBeforeArray.push(imgObj.stage === "before");
      stagesArray.push(imgObj.stage);
      isCoverBeforeArray.push(Boolean(imgObj.isCoverBefore));
      isCoverAfterArray.push(Boolean(imgObj.isCoverAfter));
    });

    formData.append("captions", JSON.stringify(captionsArray));
    formData.append("is_before", JSON.stringify(isBeforeArray));
    formData.append("stages", JSON.stringify(stagesArray));
    formData.append("existing_images", JSON.stringify(existingImagesArray));
    formData.append("is_cover_before", JSON.stringify(isCoverBeforeArray));
    formData.append("is_cover_after", JSON.stringify(isCoverAfterArray));

    try {
      const res = await fetch(apiUrl("/projects.php"), { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        alert(editingProjectId ? "Prosjektet ble oppdatert!" : "Prosjektet ble publisert!");
        handleCancelEdit();
        fetchProjects();
      }
    } catch (err) {
      console.error("Feil ved lagring av prosjekt:", err);
    } finally {
      setUploadingProject(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!confirm("Vil du slette dette prosjektet permanent?")) return;
    try {
      const res = await fetch(apiUrl("/projects.php"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        if (editingProjectId === id) handleCancelEdit();
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error("Feil ved sletting av prosjekt:", err);
    }
  };

  const handleViewAsCustomer = (customer: Customer) => {
    const customerId = customer.id != null ? Number(customer.id) : null;
    const customerType = String(customer.customer_type || "").trim().toLowerCase();

    const isBusinessCustomer =
      customerType === "b2b" ||
      customerType === "bedrift" ||
      customerType === "foretak" ||
      customerType === "borettslag/sameie" ||
      customerType.includes("borettslag") ||
      customerType.includes("sameie");

    // Foretak, borettslag og sameier skal forhåndsvises i den nye foretaksportalen.
    // Privatpersoner fortsetter å bruke eksisterende CustomerDashboard.
    if (isBusinessCustomer) {
      if (customerId === null || customerId <= 0) {
        alert("Denne virksomheten mangler gyldig customer_id.");
        return;
      }

      setPreviewCustomerInquiryId(null);
      setPreviewBusinessCustomerId(customerId);
      return;
    }

    const customerEmail = (customer.email || "").trim().toLowerCase();
    const customerPhone = (customer.phone || "").replace(/\s+/g, "");
    const customerName = (customer.name || "").trim().toLowerCase();

    setPreviewBusinessCustomerId(null);

    const matchingInquiries = inquiries
      .filter((inq) => {
        const inqCustomerId =
          (inq as any).customer_id != null
            ? Number((inq as any).customer_id)
            : null;

        if (
          customerId !== null &&
          inqCustomerId !== null &&
          inqCustomerId === customerId
        ) {
          return true;
        }

        const inqEmail = String((inq as any).email || "")
          .trim()
          .toLowerCase();
        const inqPhone = String((inq as any).phone || "").replace(/\s+/g, "");
        const inqName = String(
          (inq as any).customer_name ||
            (inq as any).customerName ||
            ""
        )
          .trim()
          .toLowerCase();

        if (customerEmail && inqEmail && customerEmail === inqEmail) {
          return true;
        }

        if (customerPhone && inqPhone && customerPhone === inqPhone) {
          return true;
        }

        return Boolean(
          customerName &&
            inqName &&
            customerName === inqName
        );
      })
      .sort((a, b) => Number(b.id) - Number(a.id));

    const latestInquiry = matchingInquiries[0];

    if (!latestInquiry) {
      alert(
        "Fant ingen oppdrag knyttet til denne kunden. Kundeportalen kan først forhåndsvises når kunden har et registrert oppdrag."
      );
      return;
    }

    setPreviewCustomerInquiryId(Number(latestInquiry.id));
  };

  // Historical TLV projects are read-only in Core and do not create inquiries.
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    fetch(apiUrl("/admin_historical_tlv_projects.php"), {
      credentials: "include", cache: "no-store", signal: controller.signal,
    }).then(async res => {
      const body = await res.json().catch(() => null);
      if (!res.ok || body?.success !== true || !Array.isArray(body.projects)) {
        throw new Error(body?.message || "Historiske Core-prosjekter kunne ikke hentes.");
      }
      if (!cancelled) setHistoricalCoreProjects(body.projects);
    }).catch(err => {
      if (!cancelled && !controller.signal.aborted) {
        setHistoricalError(err instanceof Error ? err.message : "Historikk er utilgjengelig.");
      }
    }).finally(() => { if (!cancelled) setHistoricalLoading(false); });
    return () => { cancelled = true; controller.abort(); };
  }, []);

  const isCompletedInquiry = (inq: Inquiry): boolean => {
    const core = coreCaseStatusForInquiry(coreCaseStatuses, inq.id);

    if (core.state === "available") {
      return ["completed", "closed", "stopped"].includes(core.status);
    }

    const status = String(inq.status || "").toLowerCase();
    const reportSummary = reportStatuses[inq.id.toString()];

    return (
      status === "avsluttet" ||
      (reportSummary?.report_type === "rapport2" &&
        reportSummary.status === "publisert")
    );
  };

  // Utløpte tilbud uten bekreftet avtale skal ikke vises som aktive.
  const hasExpiredLatestOffer = (inq: Inquiry): boolean => {
    const item = inq as Inquiry & {
      latest_offer_status?: string | null;
      latest_offer_expires_at?: string | null;
    };

    // Eksisterende bekreftede bookinger skal beholdes.
    if (item.booking_date && item.booking_time) return false;

    const status = String(item.latest_offer_status || "").toLowerCase();

    if (status === "utlopt") return true;
    if (status !== "publisert" || !item.latest_offer_expires_at) return false;

    const expiresAt = new Date(
      item.latest_offer_expires_at.replace(" ", "T")
    ).getTime();

    return Number.isFinite(expiresAt) && Date.now() >= expiresAt;
  };

  const isActiveInquiry = (inq: Inquiry): boolean =>
    !pausedInquiryIds.includes(Number(inq.id)) &&
    !isCompletedInquiry(inq) &&
    !hasExpiredLatestOffer(inq);





  const completedInquiries = inquiries.filter(isCompletedInquiry);


  const totalCount = inquiries.length;
  // "Ny sak" betyr en ny, aktiv henvendelse som ennå ikke er tatt videre.
  // is_new kan bli stående på eldre oppdrag og kan ikke brukes alene.
  const isNewInquiry = (inq: Inquiry): boolean => {
    if (!isActiveInquiry(inq) || !Boolean(inq.is_new)) return false;
    const status = String(inq.status || "").trim().toLowerCase();
    const assigned = Boolean(
      inq.assigned_project_manager_id || String(inq.assigned_to || "").trim()
    );
    const reportStatus = reportStatuses[inq.id.toString()]?.status;
    if (assigned || reportStatus) return false;
    return [
      "ny", "ny_henvendelse", "mottatt", "venter_pa_kundeopplysninger",
      "kundeopplysninger_mottatt", "venter_pa_prosjektansvarlig",
    ].includes(status);
  };

  const newInquiriesCount = inquiries.filter(isNewInquiry).length;



  // Skjul kun Rapport 1 som er bekreftet sendt til prosjektansvarlig.
  // Rapport 2 og øvrige statuser beholder den eksisterende kølogikken.
  const needsAdminReportAction = (report: ReportSummary | null | undefined): boolean =>
    Boolean(report &&
      ["sendt_til_admin", "under_gjennomgang"].includes(report.status) &&
      report.workflow_state !== "awaiting_pm");

  const pendingReportRows = inquiries.flatMap(inquiry => (reportQueue[String(inquiry.id)] || []).filter(report => ["sendt_til_admin", "under_gjennomgang"].includes(report.status)).map(report => ({ inquiry, report })));
  const reportsForReviewCount = pendingReportRows.filter(({report}) => needsAdminReportAction(report)).length;

  const awaitingCustomerCount = inquiries.filter((i) => {
    if (!isActiveInquiry(i)) return false;
    const status = String((i as any).status || "").toLowerCase();
    return [
      "tilbud_sendt",
      "digital_befaring_tid_forslag",
      "foreslatt_av_prosjektleder",
    ].includes(status);
  }).length;

  const unassignedInquiries = inquiries.filter((i) => {
    const assignedId = (i as any).assigned_project_manager_id;
    const assignedName = String((i as any).assigned_to || "").trim();
    return isActiveInquiry(i) && !assignedId && !assignedName;
  });
  const unassignedCount = unassignedInquiries.length;

  const actionRequiredCount = inquiries.filter((i) => {
    if (!isActiveInquiry(i)) return false;
    const status = String(i.status || "").toLowerCase();
    const urgent = String(i.inquiry_type || i.type || "").toLowerCase().includes("akutt");
    return needsAdminReportAction(reportStatuses[i.id.toString()]) ||
      ["kundeopplysninger_mottatt", "venter_pa_tilbud"].includes(status) ||
      urgent || unassignedInquiries.some((u) => u.id === i.id);
  }).length;

  const scheduledTodayCount = inquiries.filter((i) => {
    if (!isActiveInquiry(i)) return false;
    const bookingDate = String((i as any).booking_date || "");
    if (!bookingDate) return false;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return bookingDate === `${yyyy}-${mm}-${dd}`;
  }).length;





  // Én visningskategori per sak, kun når eksisterende data dokumenterer den.
  // Saker uten sikker klassifisering ligger alltid i «Alle oppdrag».
  const getWorkCategory = (inq: Inquiry): WorkTab | "uavklart" => {
    if (pausedInquiryIds.includes(Number(inq.id))) return "pa_vent";
    const status = String(inq.status || "").toLowerCase();
    const cancellationType = String(
      (inq as any).latest_field_schedule_cancellation_type || ""
    ).trim().toLowerCase();

    // En dokumentert kundeavbestilling per telefon gjelder oppdraget.
    // Administrativ annullering av en feilregistrert booking
    // er ikke i seg selv en avbestilling av oppdraget.
    if (cancellationType === "customer_phone") {
      return "avbestilt";
    }

    const stage = String(inq.stage || "").toLowerCase();
    const report = reportStatuses[String(inq.id)];
    const offers = overviewOffers[String(inq.id)] || [];
    const latest = [...offers].sort((a, b) => b.id - a.id)[0];
    const followup = latestFollowup(inq);
    const hasAcceptedFollowup = followup?.status === "akseptert";
    const reportPublished = report?.status === "publisert";
    const finishedReport = reportPublished && report?.report_type === "rapport2";

    const latestOfferAccepted = String(
      (inq as any).latest_offer_status || ""
    ).trim().toLowerCase() === "akseptert";

    if (
      ["avbestilt", "avlyst", "kansellert", "cancelled"].includes(status) ||
      (status === "tilbud_avvist" && !latestOfferAccepted) ||
      (status === "avsluttet" && !finishedReport && latest?.status === "avvist")
    ) return "avbestilt";
    // En avsluttet sak skal ikke klassifiseres som rapportarbeid
    // på grunn av en gammel rapportstatus.
    // Avviste/avbestilte saker håndteres i regelen over.
    if (status === "avsluttet") return "utfort";
    if (finishedReport) return "utfort";
    if (["utfort", "rapport_funn"].includes(status) || stage === "rapport_funn" ||
        (report && ["utkast", "sendt_til_admin", "under_gjennomgang", "godkjent", "returnert_til_prosjektansvarlig"].includes(report.status))) return "rapport";
    // Nyeste relevante tilbud avgjør om saken har et utløpt tilbud.
    // Et allerede akseptert tilbud skal ikke utløpe på nytt.
    const latestOfferStatus = String(
      latest?.status || (inq as any).latest_offer_status || ""
    ).trim().toLowerCase();

    if (
      ["utlopt", "utløpt", "expired"].includes(latestOfferStatus) &&
      !["akseptert", "accepted"].includes(latestOfferStatus)
    ) {
      return "utlopt_tilbud";
    }
    // Avventende tilbud/booking og kundens opplysninger er eksplisitte kundehendelser.
    if (["tilbud_sendt", "digital_befaring_tid_forslag", "foreslatt_av_prosjektleder", "venter_pa_kundeopplysninger"].includes(status) ||
        latest?.status === "publisert") return "kunde";
    if (["pagaende", "under_utforelse", "under_utforing"].includes(status)) return "uavklart";
    // Rapport 1 er ferdig, men akseptert oppfølgingsarbeid er ikke nødvendigvis ferdig.
    if (hasAcceptedFollowup && ["planlagt", "tilbud_akseptert", "tildelt_prosjektansvarlig"].includes(status)) return "kommende";
    if (reportPublished && !hasAcceptedFollowup && !followup) return "utfort";
    if (["planlagt", "tilbud_akseptert", "tildelt_prosjektansvarlig", "digital_befaring_bekreftet", "ny", "ny_henvendelse", "mottatt"].includes(status)) return "kommende";
    return "uavklart";
  };

  const workTabOptions: { id: WorkTab; label: string }[] = [
    { id: "kunde", label: "Venter på kunde" },
    { id: "rapport", label: "Venter på rapport" },
    { id: "kommende", label: "Kommende" },
    { id: "utfort", label: "Utført" },
    { id: "utlopt_tilbud", label: "Utløpte tilbud" },
    { id: "avbestilt", label: "Avbestilt" },
    { id: "pa_vent", label: "Administrativ pause" },
    { id: "alle", label: "Alle arbeidskategorier" }
  ];

  // Visningen bygger på de eksisterende oppdrags- og rapport-API-ene.
  // Filtrene er kun visuelle; ingen statuser endres uten en eksplisitt handling.
  const dashboardRows = (pauseListError ? [] : inquiries)
    .filter((i) =>
      Number(i.id) !== 19 &&
      (
        activeSubTab === "aktive" ||
        activeSubTab === "rapporter" ||
        isActiveInquiry(i) ||
        String(i.status || "").toLowerCase() === "tilbud_sendt"
      )
    )
    .filter((i) => {
      if (pausedInquiryIds.includes(Number(i.id)) && workTab !== "pa_vent" && workTab !== "alle") {
        return false;
      }
      // Avbestilte oppdrag skal ikke vises som aktive.
      // De beholdes i den egne kategorien «Avbestilt».
      // Ny aktiv feltavtale vil endre kategorien automatisk.
      if (
        activeSubTab === "aktive" &&
        workTab !== "avbestilt" && workTab !== "alle" &&
        getWorkCategory(i) === "avbestilt"
      ) {
        return false;
      }

      const status = String(i.status || "").toLowerCase();
      const reportNeedsAdmin = needsAdminReportAction(reportStatuses[i.id.toString()]);
      const responsible = String((i as any).assigned_to || "").trim();
      const managerId = String((i as any).assigned_project_manager_id || "");
      const unassigned = !responsible && !managerId;
      const service = String(i.inquiry_type || i.type || i.recommended_service || "").toLowerCase();
      const query = searchQuery.trim().toLocaleLowerCase("nb-NO");
      const haystack = [i.id, i.customer_name, i.customerName, i.address, i.city, i.postal_code, responsible]
        .map((v) => String(v || "")).join(" ").toLocaleLowerCase("nb-NO");
      if (workTab !== "alle" && getWorkCategory(i) !== workTab) return false;
      if (query && !haystack.includes(query)) return false;
      if (managerFilter !== "alle" && !(managerFilter === "uten" ? unassigned : managerId === managerFilter)) return false;
      if (serviceFilter !== "alle" && !service.includes(serviceFilter)) return false;
      if (activeSubTab === "handling") {
        return unassigned || reportNeedsAdmin ||
          ["kundeopplysninger_mottatt", "venter_pa_tilbud"].includes(status) || service.includes("akutt");
      }
      if (activeSubTab === "rapporter") return reportNeedsAdmin;
      if (filterType === "nye_saker") return isNewInquiry(i);
      if (filterType === "planlagt_i_dag") {
        const booking = String((i as any).booking_date || "").slice(0,10);
        const today = new Date();
        const local = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
        return booking === local;
      }
      if (filterType === "neste_7_dager") {
        const d = getInquiryBookingDate(i);
        if (!d) return false;
        const start = new Date(); start.setHours(0,0,0,0);
        const end = new Date(start); end.setDate(end.getDate() + 7);
        return d >= start && d <= end;
      }
      if (filterType === "avventer_kunde") return ["tilbud_sendt", "digital_befaring_tid_forslag", "foreslatt_av_prosjektleder"].includes(status);
      if (filterType === "venter_pa_tilbud") return status === "venter_pa_tilbud";
      if (filterType === "kundeopplysninger") return status === "kundeopplysninger_mottatt";
      return true;
    })
    .sort((a,b) => sortNewest ? Number(b.id) - Number(a.id) : Number(a.id) - Number(b.id));

  // One authenticated API snapshot supplies both the column and Core-only filters.
  const coreStatusSourceAvailable = coreCaseStatuses.state === "ready";
  const coreStatusForRow = (inquiry: Inquiry): CoreCaseStatusView =>
    coreCaseStatusForInquiry(coreCaseStatuses, inquiry.id);
  // Avoid counting completed Core projects already represented by a TLV inquiry.
  const knownInquiryIds = new Set(inquiries.map(i => Number(i.id)));
  const unlinkedHistorical = historicalCoreProjects.filter(project => {
    const match = /^inquiry:(\d+)$/.exec(project.source_reference || "");
    return !match || !knownInquiryIds.has(Number(match[1]));
  });
  // Commercial acceptance is separate from Core case lifecycle.
  // A pending initial offer is not an active execution project.
  const awaitsInitialOfferAcceptance = (inq: Inquiry): boolean => {
    const originals = (overviewOffers[String(inq.id)] || []).filter(o => o.offer_context !== "followup");
    if (originals.some(o => o.status === "akseptert")) return false;
    const summary = reportStatuses[String(inq.id)];
    if (summary?.status) return false;
    const latest = [...originals].sort((a,b)=>b.id-a.id)[0];
    const status = String(latest?.status || (inq as any).latest_offer_status || "").toLowerCase();
    return status === "publisert" || status === "utkast" ||
      (!status && ["tilbud_sendt","venter_pa_tilbud"].includes(String(inq.status||"").toLowerCase()));
  };
  const pendingOfferRows = dashboardRows.filter(row => {
    const core = coreStatusForRow(row);
    return core.state === "available" && core.status === "active" && awaitsInitialOfferAcceptance(row);
  });
  const activeExecutionRows = dashboardRows.filter(row => !pendingOfferRows.includes(row));
  const baseStatusCounts = countCoreStatusRows(activeExecutionRows, coreStatusForRow, coreStatusSourceAvailable);
  const coreStatusCounts = baseStatusCounts && !historicalLoading && !historicalError
    ? { ...baseStatusCounts, completed: baseStatusCounts.completed + unlinkedHistorical.length }
    : baseStatusCounts;
  const coreFilteredRows = coreStatusFilter === "pending_offer" ? pendingOfferRows : filterCoreStatusRows(coreStatusFilter === "active" && filterType !== "avventer_kunde" && filterType !== "venter_pa_tilbud" && workTab !== "kunde" ? activeExecutionRows : dashboardRows, coreStatusFilter, coreStatusForRow, coreStatusCounts !== null);
  const historicalCompletedVisible = activeSubTab === "aktive" &&
    coreStatusFilter === "completed" && !historicalLoading && !historicalError;
  const historicalSearch = searchQuery.trim().toLocaleLowerCase("nb-NO");
  const matchingHistorical = historicalCompletedVisible
    ? unlinkedHistorical.filter(project =>
        !historicalSearch || [project.project_number, project.title, project.customer_name,
          project.description, String(project.id)].some(v =>
          (v || "").toLocaleLowerCase("nb-NO").includes(historicalSearch)))
    : [];
  const completedGridCount = coreFilteredRows.length + matchingHistorical.length;

  const openDashboardView = (tab: "aktive" | "handling" | "rapporter" | "avsluttede", filter = "alle") => {
    setActiveSubTab(tab);
    setCoreStatusFilter(filter === "avventer_kunde" || filter === "venter_pa_tilbud" ? "all" : "active");
    setWorkTab("alle");
    setFilterType(filter);
    setSearchQuery("");
    setManagerFilter("alle");
    setServiceFilter("alle");
    // Vent til React har oppdatert resultatlisten før vi navigerer til den.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById("oppdrag-resultatliste")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  };

  if (showProfile) {
    return (
      <AdminProfilePage
        onBack={() => setShowProfile(false)}
      />
    );
  }

  if (previewEmployee) {
    if (
      previewEmployee.role === "Tekniker" ||
      previewEmployee.role === "Blikkenslager" ||
      previewEmployee.role === "Lærling"
    ) {
      const technicianPreviewEmployee = {
        ...previewEmployee,
        role: previewEmployee.role,
      } as {
        id?: number;
        name: string;
        role: "Tekniker" | "Blikkenslager" | "Lærling";
        email: string;
        phone: string;
        status: "Aktiv" | "Inaktiv";
      };

      return (
        <TechnicianDashboard
          previewEmployee={technicianPreviewEmployee}
          onBackToAdmin={() => {
            setPreviewEmployee(null);
            setActiveTab("ansatte");
          }}
        />
      );
    }

    return (
      <ProjectManagerDashboard
        previewEmployee={previewEmployee}
        onBackToAdmin={() => {
          setPreviewEmployee(null);

          if (previewEmployeeFromInquiry) {
            setPreviewEmployeeFromInquiry(false);
            setActiveTab("oppdrag");
          } else {
            setActiveTab("ansatte");
          }
        }}
      />
    );
  }

  if (previewBusinessCustomerId !== null) {
    return (
      <BusinessCustomerDashboard
        previewMode
        previewCustomerId={previewBusinessCustomerId}
        onOpenCasePreview={() => {
          const previousCase = inquiries.find(
            (item) =>
              Number(item.id) === previewCustomerInquiryId &&
              Number((item as any).customer_id) === previewBusinessCustomerId
          );
          const latestCase = inquiries
            .filter(
              (item) =>
                Number((item as any).customer_id) === previewBusinessCustomerId
            )
            .sort((a, b) => Number(b.id) - Number(a.id))[0];

          const targetCase = previousCase || latestCase;

          if (!targetCase) {
            alert("Fant ingen registrert sak for denne virksomheten.");
            return;
          }

          setPreviewCustomerInquiryId(Number(targetCase.id));
          setPreviewBusinessCustomerId(null);
        }}
        onBackToAdmin={() => {
          setPreviewBusinessCustomerId(null);
          setPreviewCustomerInquiryId(null);
          setActiveTab("kunder");
        }}
      />
    );
  }

  if (previewCustomerInquiryId !== null) {
    return (
      <CustomerDashboard
        previewMode
        key={previewCustomerInquiryId}
        previewInquiryId={previewCustomerInquiryId}
        onPreviewCase={(inquiryId) => {
          if (Number.isInteger(inquiryId) && inquiryId > 0) {
            setPreviewCustomerInquiryId(inquiryId);
          }
        }}
        onOpenBusinessPreview={(customerId) => {
          if (!Number.isInteger(customerId) || customerId <= 0) return;
          setPreviewBusinessCustomerId(customerId);
        }}
        onBackToMain={() => {
          setPreviewCustomerInquiryId(null);
          if (!selectedInquiry) {
            setActiveTab("kunder");
          }
        }}
      />
    );
  }

  if (reportQueueOpen && !reviewInquiry && !selectedInquiry) {
    return (
      <div className="min-h-screen bg-[#200d15] p-4 text-white sm:p-8">
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setReportQueueOpen(false)} className="rounded-xl border border-slate-600 px-4 py-2 text-xs font-bold">← Tilbake til oversikten</button>
            <button type="button" disabled={loading} onClick={() => void fetchInquiries()} className="rounded-xl border border-slate-600 px-4 py-2 text-xs font-bold">Oppdater status</button>
          </div>
          <h1 className="text-xl font-black">Rapporter til behandling ({reportsForReviewCount})</h1>
          <p className="text-sm text-slate-300">Rødt: administrativ behandling. Oransje: avventer prosjektansvarlig. Ubekreftet arbeidsflyt må kontrolleres i rapporten.</p>
          {loading && <p role="status" className="text-sm text-slate-300">Henter rapportstatus …</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingReportRows.map(({ inquiry, report }) => {
              const waiting = report.workflow_state === "awaiting_pm";
              const unknown = !report.workflow_state;
              return <article key={`${inquiry.id}:${report.report_type}`} className={`rounded-2xl border p-5 space-y-3 ${waiting || unknown ? "border-amber-500/50 bg-amber-950/30" : "border-red-500/60 bg-red-950/40"}`}>
                <p className="text-xs font-black text-slate-300">SAK #{inquiry.id} · {report.report_type === "rapport2" ? "Rapport 2" : "Rapport 1"}</p>
                <h2 className="text-base font-black">{inquiry.customer_name || inquiry.customerName || "Ukjent kunde"}</h2>
                <p className="text-xs text-slate-300">{[inquiry.address, inquiry.postal_code, inquiry.city].filter(Boolean).join(", ")}</p>
                <p className={waiting || unknown ? "text-sm text-amber-200" : "text-sm text-red-200"}>{waiting ? "Avventer prosjektansvarliges faglige kontroll" : unknown ? "Godkjenningsstatus ikke bekreftet – åpne rapporten" : "Til administrativ behandling"}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => {setReviewReportType(report.report_type);setReviewInquiry(inquiry);}} className={`rounded-xl px-4 py-3 text-xs font-black ${waiting || unknown ? "bg-amber-500 text-slate-950" : "bg-red-700 text-white"}`}>Åpne rapport →</button>
                  <button type="button" onClick={() => {setSelectedInquiryOpensOffer(false);setSelectedInquiry(inquiry);}} className="rounded-xl border border-slate-600 px-4 py-3 text-xs font-bold">Åpne oppdrag →</button>
                </div>
              </article>;
            })}
          </div>
          {!loading && pendingReportRows.length === 0 && <p className="text-sm text-slate-300">Ingen rapporter i behandlingskøen.</p>}
        </div>
      </div>
    );
  }

  if (reviewInquiry) {
    const reviewName =
      reviewInquiry.customer_name ||
      reviewInquiry.customerName ||
      "Ukjent kunde";

    const reviewAddress = [
      reviewInquiry.address,
      reviewInquiry.postal_code,
      reviewInquiry.city,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <AdminReportReview
        inquiryId={Number(reviewInquiry.id)}
        requestedReport={reviewReportType}
        customerName={reviewName}
        address={reviewAddress}
        onBack={() => {
          setReviewInquiry(null);
          setReviewReportType(undefined);
          fetchInquiries();
          if(activeTab==="rapporter") void fetchReportArchive();
        }}
        onChanged={() => { void fetchInquiries(); void fetchReportArchive(); }}
      />
    );
  }

  if (selectedHistoricalProject) {
    return <HistoricalCoreCaseDetail project={selectedHistoricalProject} onBack={() => setSelectedHistoricalProject(null)} />;
  }

  if (selectedInquiry) {
    return (
      <InquiryDetail
        key={Number(selectedInquiry.id)}
        initialTab={selectedInquiryOpensOffer ? "offer" : "overview"}
        inquiry={selectedInquiry}
        coreCaseStatus={coreStatusForRow(selectedInquiry)}
        onBack={() => {
          setSelectedInquiry(null);
          setSelectedInquiryOpensOffer(false);
          fetchInquiries();
        }}
        onUpdateInquiry={(updated) => {
          setSelectedInquiry(updated);
          setInquiries((prev) =>
            prev.map((item) => (item.id.toString() === updated.id.toString() ? updated : item))
          );
        }}
        onPreviewCustomer={(inquiryId) => {
          setPreviewCustomerInquiryId(inquiryId);
        }}
        onPreviewProjectManager={(employeeId) => {
          const projectManager = adminEmployees.find(
            (employee) =>
              Number(employee.id) === Number(employeeId) &&
              employee.status === "Aktiv" &&
              employee.role === "Prosjektleder"
          );

          if (!projectManager) {
            window.alert(
              "Fant ikke den tildelte prosjektansvarlige blant aktive ansatte."
            );
            return;
          }

          setPreviewEmployeeFromInquiry(true);
          setPreviewEmployee(projectManager);
        }}
      />
    );
  }

  return (
    <div className="tlv-admin-theme min-h-screen bg-[radial-gradient(ellipse_at_65%_0%,#41111d_0%,#270b13_45%,#18070d_100%)] text-white">
      <style>{`
/* Taklekkasjevakten admin – felles burgunderpalett.
   Gjelder KUN innholdet under .tlv-admin-theme.
   Ingen endringer i nettstedets offentlige sider, rapport-PDF eller prosjektportal.
*/
.tlv-admin-theme {
  --tlv-surface: #281019;
  --tlv-surface-raised: #351722;
  --tlv-field: #1b0b12;
  --tlv-stroke: #653444;
  --tlv-text: #f7e9ed;
  --tlv-muted: #ddc1ca;
  color: var(--tlv-text);
}

/* Standardpaneler fra eldre faner: kalender, kunder, rapporter, ansatte, osv. */
.tlv-admin-theme :is([class~="bg-slate-900"], [class~="bg-slate-950"], [class~="bg-slate-800"]) {
  background-color: var(--tlv-surface) !important;
}
.tlv-admin-theme :is([class*="bg-slate-900/"], [class*="bg-slate-950/"], [class*="bg-slate-800/"]) {
  background-color: rgba(39, 15, 25, 0.88) !important;
}
.tlv-admin-theme [class~="bg-[#0b0f17]"],
.tlv-admin-theme [class~="bg-[#0d1320]"],
.tlv-admin-theme [class~="bg-[#081321]"],
.tlv-admin-theme [class~="bg-[#0b1320]"],
.tlv-admin-theme [class~="bg-[#090d15]"] {
  background-color: var(--tlv-surface) !important;
}
.tlv-admin-theme :is([class~="border-slate-700"], [class~="border-slate-800"], [class*="border-slate-800/"]) {
  border-color: var(--tlv-stroke) !important;
}
.tlv-admin-theme :is([class~="text-slate-400"], [class~="text-slate-500"], [class~="text-slate-600"]) {
  color: var(--tlv-muted) !important;
}
.tlv-admin-theme :is(input, select, textarea) {
  color: var(--tlv-text);
  color-scheme: dark;
}
.tlv-admin-theme :is(input, textarea)::placeholder {
  color: #c3a4b0;
  opacity: 1;
}
.tlv-admin-theme :is(input, select, textarea):focus-visible {
  outline: 2px solid #c74d68;
  outline-offset: 2px;
}
/* Helt bevisst: statusfarger, grønne aktiveringsknapper, blå statusetiketter,
   røde varsler og gule handlingsknapper blir ikke overstyrt. */

      `}</style>
      {/* FAST ADMINMENY */}
      <aside
        className={`hidden lg:flex fixed inset-y-0 left-0 z-50 flex-col border-r border-[#532432] bg-[#1c0b12] transition-[width] duration-300 ${
          sidebarCollapsed ? "w-[76px]" : "w-[246px]"
        }`}
      >
        <div
          className={`relative h-[88px] border-b border-slate-800/80 flex items-center transition-all duration-300 ${
            sidebarCollapsed ? "px-2 justify-center" : "px-4"
          }`}
        >
          <img
            src="/logo.png"
            alt="Taklekkasjevakten"
            className={`w-auto object-contain transition-all duration-300 ${
              sidebarCollapsed ? "max-h-[44px] max-w-[50px]" : "max-h-[58px] max-w-[195px]"
            }`}
          />
          {!sidebarCollapsed && <div className="ml-2 min-w-0"><div className="truncate text-xs font-black text-white">Taklekkasjevakten</div><div className="mt-0.5 text-[10px] text-[#cbabb6]">En del av Perun AS</div></div>}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((current) => !current)}
            className="absolute top-[29px] -right-3 flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-[#0b1725] text-slate-300 shadow-lg transition-all hover:border-amber-500/50 hover:bg-slate-900 hover:text-white"
            title={sidebarCollapsed ? "Åpne meny" : "Lukk meny"}
            aria-label={sidebarCollapsed ? "Åpne meny" : "Lukk meny"}
          >
            <ChevronLeft
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                sidebarCollapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <nav className={`py-4 space-y-1.5 ${sidebarCollapsed ? "px-2" : "px-3"}`}>
          {[
            {
              id: "oppdrag",
              label: "Oppdrag",
              icon: LayoutDashboard,
              tab: "oppdrag",
            },
            {
              id: "kalender",
              label: "Kalender",
              icon: Calendar,
              tab: "kalender",
            },
            {
              id: "sjekklister",
              label: "Sjekklister",
              icon: ClipboardList,
              tab: "sjekklister",
            },
            {
              id: "prosjekter",
              label: "Prosjektbibliotek",
              icon: ImageIcon,
              tab: "prosjekter",
            },
            {
              id: "kunder",
              label: "Kunder",
              icon: Building,
              tab: "kunder",
            },
            {
              id: "markedsforing",
              label: "Markedsføring",
              icon: Search,
              tab: "markedsforing",
            },
            {
              id: "bildebibliotek",
              label: "Bildebibliotek",
              icon: ImageIcon,
              tab: "bildebibliotek",
            },
            {
              id: "epost",
              label: "E-post & kampanjer",
              icon: Mail,
              tab: "epost",
            },
            {
              id: "ansatte",
              label: "Ansatte / team",
              icon: Users,
              tab: "ansatte",
            },
            {
              id: "timeliste",
              label: "Timelisteoversikt",
              icon: Clock3,
              tab: "timeliste",
            },
            {
              id: "kjorebok",
              label: "Kjørebok",
              icon: CarFront,
              tab: "kjorebok",
            },
            {
              id: "dataimport",
              label: "Dataimport",
              icon: Database,
              tab: "dataimport",
            },
            {
              id: "rapporter",
              label: "Rapporter",
              icon: FileText,
              tab: "rapporter",
            },
            {
              id: "arlig_takkontroll",
              label: "Årlig takkontroll",
              icon: CalendarCheck,
              tab: "arlig_takkontroll",
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id as typeof activeTab);

                    if (item.id === "oppdrag") {
                      setActiveSubTab("aktive");
                      setFilterType("alle");
                    }

                    if (item.id === "kjorebok") {
                      setDrivingLogTab("oversikt");
                    }

                    if (item.id === "timeliste") {
                      setTimeOverviewTab("oversikt");
                    }

                  }}
                  className={`w-full flex items-center rounded-xl px-3 py-3 text-left text-sm font-bold transition-all ${
                    sidebarCollapsed ? "justify-center" : "gap-3"
                  } ${
                    active
                      ? "border border-rose-400/30 bg-[#60202e] text-white shadow-[inset_3px_0_0_#f64b66]"
                      : "border border-transparent text-[#e7cbd2] hover:bg-[#43202b] hover:text-white"
                  }`}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}

                  {!sidebarCollapsed && item.id === "oppdrag" && newInquiriesCount > 0 && (
                    <span
                      className="ml-auto rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-black text-amber-300"
                      title={`${newInquiriesCount} nye oppdrag`}
                    >
                      {newInquiriesCount}
                    </span>
                  )}

                  {!sidebarCollapsed && item.id === "rapporter" && reportsForReviewCount > 0 && (
                    <span className="ml-auto rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[9px] font-black text-blue-300">
                      {reportsForReviewCount}
                    </span>
                  )}

                </button>
              </div>
            );
          })}
        </nav>

        <div className={`mt-auto border-t border-slate-800/80 ${sidebarCollapsed ? "p-2" : "p-3"}`}>
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            className={`mb-1 w-full flex items-center rounded-xl px-3 py-3 text-sm font-bold text-[#ead4dc] transition-all hover:bg-slate-900 hover:text-white ${sidebarCollapsed ? "justify-center" : "gap-3"}`}
            title={sidebarCollapsed ? "Min profil" : undefined}
          >
            <UserCircle className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Min profil</span>}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className={`w-full flex items-center rounded-xl px-3 py-3 text-sm font-bold text-[#cbb2bd] transition-all hover:bg-red-500/10 hover:text-red-300 ${
              sidebarCollapsed ? "justify-center" : "gap-3"
            }`}
            title={sidebarCollapsed ? "Logg ut" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Logg ut</span>}
          </button>
        </div>
      </aside>

      {/* TOPPLINJE – samme globale navigasjon som opprinnelig app */}
      <header className={`sticky top-0 z-40 border-b border-[#572837] bg-[#1a0a11]/95 px-4 py-3 backdrop-blur-md transition-[margin] duration-300 ${sidebarCollapsed ? "lg:ml-[76px]" : "lg:ml-[246px]"}`}>
        <div className="mx-auto flex max-w-[1750px] items-center gap-3">
          <button type="button" onClick={onLogout} className="rounded-xl border border-[#673243] bg-[#2c1220] px-3 py-2 text-xs text-white lg:hidden"><LogOut className="mr-1 inline h-3.5 w-3.5" /> Logg ut</button>
          {activeTab === "oppdrag" ? (
            <label className="relative hidden w-full max-w-[570px] sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#dab8c2]" />
              <input type="search" value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} placeholder="Søk etter kunde, adresse eller oppdragsnummer…" className="w-full rounded-xl border border-[#63303e] bg-[#260d18] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-[#be9aa8] focus:border-rose-400 focus:outline-none" />
            </label>
          ) : <span className="text-sm font-extrabold text-[#f4dce3]">Administrasjon</span>}
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => {void fetchInquiries();}} title="Oppdater oppdragsdata" aria-label="Oppdater oppdragsdata" className="grid h-10 w-10 place-items-center rounded-xl border border-[#603042] bg-[#2a111e] text-[#ecd0d9] hover:bg-[#492033]"><RefreshCw className="h-4 w-4" /></button>
            <button type="button" onClick={() => setShowProfile(true)} className="flex items-center gap-2 rounded-xl border border-[#603042] bg-[#2a111e] px-3 py-2 text-left hover:bg-[#492033]"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#683247] text-[10px] font-black text-white">AD</span><span className="hidden text-xs font-bold text-white md:block">Admin</span></button>
            <button type="button" onClick={() => {setActiveTab("innstillinger");setSettingsView("company");}} title="Innstillinger" aria-label="Innstillinger" className="grid h-10 w-10 place-items-center rounded-xl border border-[#603042] bg-[#2a111e] text-[#ecd0d9] hover:bg-[#492033]"><Settings className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      <main
        className={`px-4 md:px-6 py-6 transition-[margin] duration-300 ${
          sidebarCollapsed ? "lg:ml-[76px]" : "lg:ml-[246px]"
        }`}
      >
        <div className="mx-auto max-w-[1750px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">
              {activeTab === "oppdrag"
                ? "Oppdrag"
                : activeTab === "kalender"
                  ? "Kalender"
                  : activeTab === "sjekklister"
                    ? "Sjekklister"
                    : activeTab === "prosjekter"
                      ? "Prosjektbibliotek"
                      : activeTab === "kunder"
                        ? "Kunder"
                        : activeTab === "markedsforing"
                          ? "Markedsføring"
                        : activeTab === "epost"
                          ? "E-post & kampanjer"
                        : activeTab === "ansatte"
                          ? "Ansatte / team"
                          : activeTab === "timeliste"
                            ? "Timelisteoversikt"
                          : activeTab === "kjorebok"
                            ? "Kjørebok"
                          : activeTab === "dataimport"
                            ? "Dataimport"
                          : activeTab === "arlig_takkontroll"
                            ? "Årlig takkontroll"
                            : "Innstillinger"}
            </h2>
            <p className="mt-1 text-sm text-[#cbb2bd]">
              {activeTab === "oppdrag"
                ? "Operativ oversikt over alle oppdrag, saker og rapporter."
                : activeTab === "kalender"
                    ? "Full månedsoversikt over planlagte oppdrag og møter."
                    : activeTab === "timeliste"
                      ? "Oversikt over arbeidstid, registrerte timer og godkjenning."
                    : activeTab === "kjorebok"
                      ? "Oversikt over kjøringer, kjøretøy og kontroll av kilometerstand."
                    : activeTab === "markedsforing"
                      ? "Målgrupper, prospekter og kontaktgrunnlag for markedsføring."
                    : activeTab === "epost"
                      ? "Kundedialog, kampanjer og utsendingskø fra den felles e-postmotoren."
                    : activeTab === "dataimport"
                      ? "Kontrollert import av historiske data til perun_core."
                    : activeTab === "arlig_takkontroll"
                      ? "Årlig vedlikeholdsoppfølging og bestillinger fra Perun Core."
                      : activeTab === "innstillinger"
                        ? "Konfigurasjon av firma, brukere, varsler, teknisk dokumentasjon, integrasjoner og system."
                        : "Administrasjon og operativ oversikt i Perun AS."}
            </p>
            </div>
            {activeTab === "oppdrag" && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => { setSelectedOfferCoreCustomer(null); setOfferAfterNewInquiry(false); setShowNewManualInquiry(true); }}
                  className="rounded-xl bg-rose-700 px-4 py-3 text-sm font-bold text-white hover:bg-rose-600"
                >
                  <Plus className="mr-1 inline h-4 w-4" />
                  Nytt oppdrag
                </button>
                <button type="button" onClick={() => setShowNewPriceOffer(true)}
                  className="inline-flex items-center rounded-xl border border-rose-400/50 bg-[#54263a] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#6c3049]">
                  <FileText className="mr-2 h-4 w-4" /> Nytt pristilbud
                </button>
                <div className="flex items-center gap-2 rounded-xl border border-[#673344] bg-[#290f19] px-4 py-3 text-xs font-semibold text-[#e9cbd3]">
                  <Calendar className="h-4 w-4 text-rose-300" />
                  {new Intl.DateTimeFormat("nb-NO",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date())}
                </div>
              </div>
            )}
            {activeTab === "oppdrag" && (
              <NewPriceOfferChooser open={showNewPriceOffer} inquiries={inquiries}
                onClose={() => setShowNewPriceOffer(false)}
                onChoose={(id) => {
                  const inquiry = inquiries.find(item => Number(item.id) === id);
                  if (!inquiry) { window.alert("Saken finnes ikke i den lastede oversikten. Oppdater siden."); return; }
                  setShowNewPriceOffer(false);
                  setSelectedInquiryOpensOffer(true);
                  setSelectedInquiry(inquiry);
                }}
                onCoreCustomer={(customer) => {
                  setSelectedOfferCoreCustomer(customer);
                  setShowNewPriceOffer(false);
                  setOfferAfterNewInquiry(true);
                  setShowNewManualInquiry(true);
                }}
                onNewCase={() => {
                  setSelectedOfferCoreCustomer(null);
                  setShowNewPriceOffer(false);
                  setOfferAfterNewInquiry(true);
                  setShowNewManualInquiry(true);
                }}
              />
            )}
            {activeTab === "oppdrag" && (
              <NewManualInquiryModal
                open={showNewManualInquiry}
                initialCoreCustomer={selectedOfferCoreCustomer}
                onClose={() => { setShowNewManualInquiry(false); setSelectedOfferCoreCustomer(null); setOfferAfterNewInquiry(false); }}
                endpoint={apiUrl("/admin_manual_inquiry.php")}
                onCreated={async (id) => {
                  const fromOffer = offerAfterNewInquiry;
                  setShowNewManualInquiry(false);
                  setSelectedOfferCoreCustomer(null);
                  setOfferAfterNewInquiry(false);
                  await fetchInquiries();
                  setActiveSubTab("aktive");
                  if (fromOffer) {
                    try {
                      const response = await fetch(apiUrl("/inquiries.php"), { cache: "no-store", credentials: "include" });
                      const rows = await response.json();
                      const created = Array.isArray(rows) ? rows.find((item: Inquiry) => Number(item.id) === Number(id)) : null;
                      if (!created) throw new Error("Oppdraget ble opprettet, men kunne ikke åpnes automatisk.");
                      setSelectedInquiryOpensOffer(true);
                      setSelectedInquiry(created);
                    } catch (error) {
                      window.alert(error instanceof Error ? error.message : "Kunne ikke åpne det nye oppdraget.");
                    }
                  }
                }}
              />
            )}
          </div>

        {/* NYTT OPERATIVT OPPDRAGSDASHBOARD – eksisterende funksjoner beholdes */}
        {activeTab === "oppdrag" && (
          <div className="space-y-6">
            {/* KREVER HANDLING NÅ */}
            <section className="rounded-2xl border border-rose-500/30 bg-[linear-gradient(120deg,#40101d_0%,#2b0e17_60%,#1b0910_100%)] p-5 shadow-[0_18px_50px_rgba(0,0,0,.18)] md:p-6">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-500/15 text-rose-300"><AlertTriangle className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-white">Krever handling nå</h3>
                    <p className="mt-1 text-xs text-[#e3bac6]">{actionRequiredCount === 0 ? "Ingen oppdrag krever umiddelbar oppfølging." : `${actionRequiredCount} oppdrag trenger oppfølging.`}</p>
                  </div>
                </div>
                <button type="button" onClick={() => openDashboardView("handling")} className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs font-bold text-rose-100 transition hover:bg-rose-400/20">Vis handlingslisten <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></button>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <button type="button" onClick={() => setReportQueueOpen(true)} className="flex items-center justify-between gap-3 rounded-xl border border-[#71303f] bg-[#250c16]/80 p-4 text-left transition hover:border-rose-400/60 hover:bg-[#37131f]">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-400/10 text-sky-300"><FileText className="h-5 w-5" /></div>
                    <div>
                      <div className="text-sm font-extrabold text-white">Rapporter til godkjenning</div>
                      <div className="mt-1 text-xs text-[#d6b8c3]">{reportsForReviewCount} rapport(er) til administrativ behandling</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-xs font-black text-rose-200">{reportsForReviewCount}</span>
                    <ArrowRight className="h-4 w-4 text-rose-200" />
                  </div>
                </button>

                <button type="button" onClick={() => {openDashboardView("aktive"); setManagerFilter("uten");}} className="flex items-center justify-between gap-3 rounded-xl border border-[#71303f] bg-[#250c16]/80 p-4 text-left transition hover:border-rose-400/60 hover:bg-[#37131f]">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-rose-400/10 text-rose-300"><Users className="h-5 w-5" /></div>
                    <div>
                      <div className="text-sm font-extrabold text-white">Mangler prosjektansvarlig</div>
                      <div className="mt-1 text-xs text-[#d6b8c3]">{unassignedCount} aktive oppdrag uten tildeling</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-xs font-black text-rose-200">{unassignedCount}</span>
                    <ArrowRight className="h-4 w-4 text-rose-200" />
                  </div>
                </button>
              </div>

              {unassignedInquiries.length > 0 && (
                <div className="mt-5 border-t border-[#71303f]/70 pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-black uppercase tracking-[0.12em] text-[#d6b8c3]">Tildel prosjektansvarlig direkte</div>
                    <span className="text-[10px] text-[#b995a2]">{unassignedCount} uten tildeling</span>
                  </div>
                  <div className="space-y-2">
                    {unassignedInquiries.slice(0, 3).map((inq) => {
                      const id = inq.id.toString();
                      return (
                        <div key={id} className="flex flex-col gap-3 rounded-xl border border-[#71303f] bg-[#200c14]/80 p-3.5 transition hover:border-rose-400/50 md:flex-row md:items-center">
                          <button type="button" onClick={() => setSelectedInquiry(inq)} className="min-w-0 flex-1 text-left">
                            <div className="truncate text-sm font-extrabold text-white">Oppdrag #{id} · {inq.customer_name || inq.customerName || "Ukjent kunde"}</div>
                            <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#d6b8c3]"><MapPin className="h-3 w-3 shrink-0 text-amber-300" />{[inq.address, inq.postal_code, inq.city].filter(Boolean).join(", ") || "Adresse ikke oppgitt"}</div>
                          </button>
                          <div className="flex shrink-0 gap-2">
                            <select aria-label={`Velg prosjektansvarlig for oppdrag ${id}`} value={quickManagerSelections[id] || ""} onChange={(e) => setQuickManagerSelections((prev) => ({ ...prev, [id]: e.target.value }))} className="min-w-[190px] rounded-lg border border-[#774051] bg-[#210c15] px-2 py-2.5 text-[11px] text-white focus:border-rose-400 focus:outline-none">
                              <option value="">Velg prosjektleder</option>
                              {adminEmployees.filter((emp) => emp.status === "Aktiv" && emp.role === "Prosjektleder").map((emp) => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                            </select>
                            <button type="button" disabled={!quickManagerSelections[id] || quickAssignBusyId === id} onClick={() => void quickAssignProjectManager(inq)} className="rounded-lg bg-rose-600 px-4 py-2.5 text-[11px] font-black text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40">{quickAssignBusyId === id ? "Tildeler…" : "Tildel"}</button>
                          </div>
                        </div>
                      );
                    })}
                    {unassignedInquiries.length > 3 && (
                      <button type="button" onClick={() => {openDashboardView("aktive"); setManagerFilter("uten");}} className="w-full rounded-xl border border-dashed border-[#774051] bg-transparent px-4 py-3 text-xs font-bold text-[#e3c6cd] transition hover:border-rose-400/60 hover:text-white">Vis alle {unassignedCount} saker uten tildeling <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* SAMLET OPPDRAGSOVERSIKT: nøkkeltall, søk og resultatliste */}
            <section className="overflow-hidden rounded-2xl border border-[#865064] bg-[#231019]">
              <div className="p-4 md:p-5">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-white">Saksgang – oversikt</h3>
                  <p className="mt-1 text-xs text-[#d6b8c3]">Fra nye henvendelser til oppfølging, rapporter og avslutning.</p>
                </div>
                <span className="rounded-lg border border-[#67303c] bg-[#270e17] px-3 py-1.5 text-xs text-[#e3c6cd]">{inquiries.filter(isActiveInquiry).length} under oppfølging av {totalCount} totalt</span>
              </div>
                <div className="grid gap-2 sm:grid-cols-3">
                {[
                  {title:"Nye saker", value:newInquiriesCount, icon:Inbox, accent:"text-emerald-300", view:"aktive" as const, filter:"nye_saker"},
                  {title:"Planlagt i dag", value:scheduledTodayCount, icon:CalendarCheck, accent:"text-indigo-300", view:"aktive" as const, filter:"planlagt_i_dag"},
                  {title:"Avventer kunde", value:awaitingCustomerCount, icon:Clock3, accent:"text-amber-300", view:"aktive" as const, filter:"avventer_kunde"},
                ].map((tile) => {
                  const TileIcon = tile.icon;
                  return (
                    <button key={tile.title} type="button" onClick={() => openDashboardView(tile.view, tile.filter)} className="group flex min-h-[94px] flex-col justify-between rounded-xl border border-[#65313e] bg-[#2b121c]/90 p-3 text-left transition hover:-translate-y-0.5 hover:border-rose-400/60 hover:bg-[#3a1724]">
                      <div className="flex items-center justify-between gap-2">
                        <TileIcon className={`h-5 w-5 ${tile.accent}`} />
                        <ChevronRight className="h-4 w-4 text-[#b995a2] transition group-hover:translate-x-0.5" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">{tile.value}</div>
                        <div className="mt-1 text-xs font-semibold text-[#e7cbd3]">{tile.title}</div>
                      </div>
                    </button>
                  );
                })}
                </div>
              </div>

            {quickAssignMessage && <div role="status" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-xs text-rose-100">{quickAssignMessage}</div>}
            {notificationMessage && <div role="status" className="rounded-xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-xs text-sky-100">{notificationMessage}</div>}

            {/* SØK – samme panel som oppdragslisten */}
            <div className="border-t border-[#5d2937] px-4 py-3 md:px-5">
              <div className="w-full">
                <label className="relative block w-full">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d0acb8]" />
                  <input aria-label="Søk i oppdrag" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Søk kunde, adresse eller oppdragsnummer…" className="w-full rounded-xl border border-[#60313d] bg-[#1b0b12] py-3 pl-10 pr-3 text-xs text-white outline-none placeholder:text-[#b995a2] focus:border-rose-400" />
                </label>
                
                
                

              </div>
            </div>

            {/* RESULTATLISTE */}
            {activeSubTab !== "avsluttede" && (
              <div id="oppdrag-resultatliste" className="scroll-mt-24 border-t border-[#572636]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#572636] px-5 py-4">
                  <div>
                    <CoreCaseStatusFilter
                      value={coreStatusFilter}
                      counts={coreStatusCounts}
                      pendingOfferCount={pendingOfferRows.length}
                      unavailableMessage={coreCaseStatuses.state === "loading" ? "Henter Core-status …" : coreStatusFilter === "all" ? "Core-status er utilgjengelig. Viser alle saker innenfor gjeldende filtre uten statusklassifisering." : "Core-status er utilgjengelig. Kan ikke bekrefte saker eller antall for valgt hovedstatus."}
                      onChange={(value) => {
                        // Statusvalg skal ikke kombineres med gamle hurtigfiltre.
                        setActiveSubTab("aktive");
                        setFilterType("alle");
                        setWorkTab("alle");
                        setManagerFilter("alle");
                        setServiceFilter("alle");
                        setSearchQuery("");
                        setCoreStatusFilter(value);
                      }}
                    />
                    {(workTab !== "alle" || activeSubTab === "handling" || activeSubTab === "rapporter") && (
                      <h3 className="mt-2 text-base font-black text-white">{workTab !== "alle" ? workTabOptions.find((tab) => tab.id === workTab)?.label : activeSubTab === "handling" ? "Oppdrag som krever handling" : "Rapporter til behandling"}</h3>
                    )}
                    <p className="mt-1 text-xs text-[#d9b8c3]">{!coreStatusSourceAvailable && coreStatusFilter !== "all" ? "Antall for valgt hovedstatus er ukjent." : `${completedGridCount} oppdrag vises · åpne et kort for full saksinformasjon`}</p>
                  </div>
                  <button type="button" onClick={() => setSortNewest((v) => !v)} className="inline-flex items-center gap-2 rounded-lg border border-[#693546] bg-[#391a27] px-3 py-2 text-xs font-semibold text-[#ecd0d8]"><ArrowUpDown className="h-3.5 w-3.5" /> Nummer {sortNewest ? "nyeste først" : "eldste først"}</button>
                </div>
                {pauseListError && (
                  <div role="alert" className="border-b border-rose-400/40 bg-rose-500/10 px-5 py-3 text-xs text-rose-200">
                    Kunne ikke kontrollere pausestatus: {pauseListError}. Oppdragslisten er midlertidig skjult for å unngå feilvisning.
                  </div>
                )}
                {loading || (coreCaseStatuses.state === "loading" && coreStatusFilter !== "all") ? (
                  <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#e2c3cd]"><Loader2 className="h-4 w-4 animate-spin" /> Henter oppdrag…</div>
                ) : !coreStatusSourceAvailable && coreStatusFilter !== "all" ? (
                  <div role="alert" className="p-8 text-sm text-amber-200">Core-status kunne ikke hentes. Kan ikke vise valgt hovedstatus. Oppdater data eller velg «Alle oppdrag» for å vise saker uten statusfiltrering.</div>
                ) : completedGridCount === 0 ? (
                  <div className="p-12 text-center text-sm text-[#d9b8c3]">Ingen oppdrag samsvarer med filtrene.</div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:grid-cols-2 2xl:grid-cols-3">
                    {historicalCompletedVisible && (
                      <AdminHistoricalCoreProjects
                        projects={matchingHistorical}
                        query=""
                        sortNewest={sortNewest}
                        onOpen={setSelectedHistoricalProject}
                      />
                    )}
                    {coreFilteredRows.map((inq) => {
                      const id = inq.id.toString();
                      const responsible = String((inq as any).assigned_to || "").trim();
                      const unassigned = !responsible && !(inq as any).assigned_project_manager_id;
                      const needsReport = needsAdminReportAction(reportStatuses[id]);
                      const propertyImage = propertyCardImages[id];
                      return (
                        <article key={id} className="relative isolate flex min-w-0 flex-col gap-3 overflow-visible rounded-2xl border border-[#955568] bg-[#472333] p-4 shadow-[0_8px_25px_rgba(0,0,0,0.16)] transition-all hover:border-rose-300/60 hover:shadow-[0_12px_32px_rgba(0,0,0,0.22)]">
                          {propertyImage && (
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-[54%] overflow-hidden rounded-t-2xl" aria-hidden="true">
                              <img
                                src={propertyImage}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover object-center opacity-75"
                                onError={() => setPropertyCardImages((previous) => {
                                  if (previous[id] !== propertyImage) return previous;
                                  const next = { ...previous };
                                  delete next[id];
                                  return next;
                                })}
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-[#331522]/95 via-[#381725]/75 to-[#381725]/35" />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#472333] via-[#472333]/35 to-transparent" />
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.035] to-transparent" aria-hidden="true" />
                          <div className="relative z-10 flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="rounded-lg border border-[#633347] bg-[#1b0a12] px-2 py-1 font-mono text-xs font-black text-[#f6e9ed]">#{id}</span>
                                {isNewInquiry(inq) && <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-[#221018]">NY</span>}
                              </div>
                              <h4 className="break-words text-sm font-extrabold text-white">{inq.customer_name || inq.customerName || "Ukjent kunde"}</h4>
                              <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-5 text-[#e8cbd4]">
                                <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                                <span>{[inq.address, inq.postal_code, inq.city].filter(Boolean).join(", ") || "Adresse ikke oppgitt"}</span>
                              </p>
                              <p className="mt-1 text-[10px] text-[#c5a5b2]">{inq.roof_type || inq.roofType || "Taktype ikke oppgitt"}{inq.building_type ? ` · ${inq.building_type}` : ""}</p>
                            </div>
                            <div className="relative z-10 shrink-0">
                              <button type="button" aria-label={`Flere handlinger for oppdrag ${id}`} aria-expanded={openActionMenuId === id} onClick={() => setOpenActionMenuId((current) => current === id ? null : id)} className="rounded-lg border border-[#714050] bg-[#1e0b13] p-2 text-[#f2dbe2] hover:bg-[#4b2331]"><MoreHorizontal className="h-4 w-4" /></button>
                              {openActionMenuId === id && (
                                <div className="absolute right-0 top-10 z-30 w-48 space-y-1 rounded-xl border border-[#794052] bg-[#210c15] p-1.5 text-left shadow-2xl">
                                  <button type="button" onClick={() => {setOpenActionMenuId(null); setSelectedInquiry(inq);}} className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-[#542439]">Åpne oppdrag</button>
                                  {needsReport && <button type="button" onClick={() => {setOpenActionMenuId(null); setReviewReportType(reportStatuses[String(inq.id)]?.report_type); setReviewInquiry(inq);}} className="w-full rounded-lg px-3 py-2 text-left text-xs text-sky-200 hover:bg-[#542439]">Behandle rapport</button>}
                                  <button type="button" onClick={() => {setOpenActionMenuId(null); void createAdminReminder(inq, "project_manager");}} className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-[#542439]">Purr prosjektansvarlig</button>
                                  <button type="button" onClick={() => {setOpenActionMenuId(null); void createAdminReminder(inq, "customer");}} className="w-full rounded-lg px-3 py-2 text-left text-xs text-white hover:bg-[#542439]">Påminn kunde</button>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="relative z-10 flex flex-wrap items-center gap-2">
                            {getCurrentStageBadge(inq)}
                            {getOfferStatusBadges(inq)}
                          </div>
                          <div className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#a16b7b]/60 pt-3 text-xs">
                            <div className="min-w-0"><div className="mb-1 text-[10px] text-[#c5a5b2]">Hovedstatus (Core)</div><CoreCaseStatusBadge {...coreStatusForRow(inq)} /></div>
                            <div className="min-w-0"><div className="mb-1 text-[10px] text-[#c5a5b2]">Fakturert</div>{getStageInvoiceBadge(inq)}</div>
                            <div className="col-span-2"><div className="mb-1 text-[10px] text-[#c5a5b2]">Dato</div><span className="text-[#ecd4dd]">{parseCompactBookingDetails(inq.notes, inq.created_at, (inq as any).booking_date)}</span></div>
                          </div>
                          {unassigned && !needsReport && (
                            <div className="relative z-10 space-y-2 border-t border-[#a16b7b]/60 pt-3">
                              <select aria-label={`Velg prosjektansvarlig for oppdrag ${id}`} value={quickManagerSelections[id] || ""} onChange={(e) => setQuickManagerSelections((prev) => ({ ...prev, [id]: e.target.value }))} className="w-full rounded-lg border border-[#774051] bg-[#210c15] px-2 py-2 text-xs text-white">
                                <option value="">Velg prosjektansvarlig</option>
                                {adminEmployees.filter((emp) => emp.status === "Aktiv" && emp.role === "Prosjektleder").map((emp) => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                              </select>
                              <button type="button" disabled={!quickManagerSelections[id] || quickAssignBusyId === id} onClick={() => void quickAssignProjectManager(inq)} className="w-full rounded-lg bg-rose-600 px-3 py-2 text-xs font-black text-white disabled:opacity-40">{quickAssignBusyId === id ? "Tildeler…" : "Tildel prosjektansvarlig"}</button>
                            </div>
                          )}
                          <button type="button" onClick={() => setSelectedInquiry(inq)} className="relative z-10 mt-auto flex w-full items-center justify-center gap-2 rounded-xl border border-[#c57490] bg-gradient-to-r from-[#79334e] to-[#61243e] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:border-rose-300 hover:from-[#92405e] hover:to-[#76314f]">
                            Åpne oppdrag <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </section>
          </div>
        )}

        {activeTab === "oppdrag" &&
          activeSubTab === "avsluttede" &&
          completedInquiries.length > 0 && (
          <section className="mt-5 overflow-hidden rounded-2xl border border-slate-800/75 bg-[#32121d]">
            <div className="flex items-center justify-between border-b border-slate-800/70 px-5 py-4">
              <div>
                <h3 className="text-sm font-black text-white">
                  Avsluttede saker
                </h3>
                <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                  Ferdigbehandlede saker og saker der kunden har takket nei.
                </p>
              </div>

              <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black text-emerald-300">
                {completedInquiries.length} avsluttet
              </span>
            </div>

            <div className="divide-y divide-slate-800/60">
              {completedInquiries.map((inq) => (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => setSelectedInquiry(inq)}
                  className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-black text-[#cbb2bd]">
                        #{inq.id}
                      </span>
                      <span className="truncate text-xs font-black text-white">
                        {inq.customer_name || inq.customerName || "Ukjent kunde"}
                      </span>
                    </div>

                    <div className="mt-1 truncate text-[10px] text-[#cbb2bd]">
                      {[inq.address, inq.postal_code, inq.city]
                        .filter(Boolean)
                        .join(", ") || "Adresse ikke oppgitt"}
                    </div>
                  </div>

                  {String((inq as any).status || "").toLowerCase() === "avsluttet" &&
                  !(
                    reportStatuses[inq.id.toString()]?.report_type === "rapport2" &&
                    reportStatuses[inq.id.toString()]?.status === "publisert"
                  ) ? (
                    <span className="shrink-0 rounded-full border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-[10px] font-black text-slate-300">
                      Tilbud avvist · saken avsluttet
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black text-emerald-300">
                      Rapport 2 · sendt til kunde
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === "oppdrag" &&
          activeSubTab === "avsluttede" &&
          completedInquiries.length === 0 && (
          <section className="mt-5 rounded-2xl border border-slate-800/75 bg-[#32121d] px-5 py-10 text-center">
            <ShieldCheck className="mx-auto h-7 w-7 text-[#bda2af]" />
            <h3 className="mt-3 text-sm font-black text-white">Ingen avsluttede saker ennå</h3>
            <p className="mt-1 text-xs text-[#cbb2bd]">
              Ferdigbehandlede saker og saker der kunden takker nei til tilbud flyttes hit automatisk.
            </p>
          </section>
        )}

        {/* FANE: ÅRLIG TAKKONTROLL – LESING FRA PERUN CORE */}
        {activeTab === "arlig_takkontroll" && <RoofMaintenanceAdmin />}

        {/* FANE: FULL KALENDER */}
        {activeTab === "kalender" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Calendar className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Kalender</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Planlagte feltoppdrag, service, takkontroll og digitale befaringer.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "day" as const, label: "Dagsoversikt" },
                  { id: "week" as const, label: "Ukeoversikt" },
                  { id: "month" as const, label: "Månedsoversikt" },
                ].map((tab) => {
                  const active = calendarView === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCalendarView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-black capitalize text-white">
                    {calendarView === "day"
                      ? calendarDayLabel
                      : calendarView === "week"
                        ? calendarWeekLabel
                        : calendarMonthLabel}
                  </h3>
                  <p className="mt-1 text-[10px] text-[#cbb2bd]">
                    {calendarView === "day"
                      ? "Alle planlagte oppdrag denne dagen."
                      : calendarView === "week"
                        ? "Planlagte oppdrag fra mandag til søndag."
                        : "Full månedsoversikt over planlagte oppdrag."}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarCursor((current) => {
                        const next = new Date(current);

                        if (calendarView === "day") {
                          next.setDate(next.getDate() - 1);
                        } else if (calendarView === "week") {
                          next.setDate(next.getDate() - 7);
                        } else {
                          next.setMonth(next.getMonth() - 1, 1);
                        }

                        return next;
                      })
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-[#ead4dc] hover:text-white"
                    aria-label="Forrige periode"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCalendarCursor(new Date())}
                    className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[11px] font-black text-amber-300 hover:bg-amber-500/15"
                  >
                    I dag
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCalendarCursor((current) => {
                        const next = new Date(current);

                        if (calendarView === "day") {
                          next.setDate(next.getDate() + 1);
                        } else if (calendarView === "week") {
                          next.setDate(next.getDate() + 7);
                        } else {
                          next.setMonth(next.getMonth() + 1, 1);
                        }

                        return next;
                      })
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-[#ead4dc] hover:text-white"
                    aria-label="Neste periode"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {calendarView === "month" && (
                <>
                  <div className="grid grid-cols-7 border-b border-slate-800/70 bg-slate-950/60">
                    {["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"].map((day) => (
                      <div
                        key={day}
                        className="px-2 py-3 text-center text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af]"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7">
                    {calendarDays.map((date) => {
                      const inCurrentMonth =
                        date.getMonth() === calendarCursor.getMonth();
                      const today = sameCalendarDate(date, new Date());
                      const dayItems = calendarInquiries.filter((item) =>
                        sameCalendarDate(item.date, date)
                      );

                      return (
                        <div
                          key={date.toISOString()}
                          className={`min-h-[125px] border-b border-r border-slate-800/60 p-2 transition-colors ${
                            inCurrentMonth ? "bg-[#32121d]" : "bg-slate-950/35"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-black ${
                                today
                                  ? "bg-[#F5B800] text-slate-950"
                                  : inCurrentMonth
                                    ? "text-slate-300"
                                    : "text-[#a88d9c]"
                              }`}
                            >
                              {date.getDate()}
                            </span>

                            {dayItems.length > 0 && (
                              <span className="text-[9px] font-black text-[#bda2af]">
                                {dayItems.length}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            {dayItems.slice(0, 3).map(({ inq, date: booking }) => (
                              <button
                                key={inq.id}
                                type="button"
                                onClick={() => setSelectedInquiry(inq)}
                                className="w-full rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-1.5 text-left transition-all hover:border-amber-500/30 hover:bg-slate-950"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-[10px] font-black text-white">
                                    {inq.customer_name || inq.customerName || `#${inq.id}`}
                                  </span>
                                  <span className="shrink-0 text-[9px] font-bold text-amber-300">
                                    {booking.toLocaleTimeString("nb-NO", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                                <div className="mt-0.5 truncate text-[9px] text-[#bda2af]">
                                  {inq.address || inq.city || "Adresse ikke registrert"}
                                </div>
                              </button>
                            ))}

                            {dayItems.length > 3 && (
                              <div className="px-1 text-[9px] font-bold text-[#cbb2bd]">
                                + {dayItems.length - 3} flere
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {calendarView === "week" && (
                <div className="grid grid-cols-1 divide-y divide-slate-800/60 lg:grid-cols-7 lg:divide-x lg:divide-y-0">
                  {calendarWeekDays.map((date) => {
                    const today = sameCalendarDate(date, new Date());
                    const dayItems = calendarInquiries.filter((item) =>
                      sameCalendarDate(item.date, date)
                    );

                    return (
                      <div key={date.toISOString()} className="min-h-[360px] p-3">
                        <div className="mb-3 border-b border-slate-800/70 pb-3">
                          <div className="text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af]">
                            {new Intl.DateTimeFormat("nb-NO", {
                              weekday: "short",
                            }).format(date)}
                          </div>
                          <div
                            className={`mt-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black ${
                              today
                                ? "bg-[#F5B800] text-slate-950"
                                : "text-slate-200"
                            }`}
                          >
                            {date.getDate()}
                          </div>
                        </div>

                        <div className="space-y-2">
                          {dayItems.map(({ inq, date: booking }) => (
                            <button
                              key={inq.id}
                              type="button"
                              onClick={() => setSelectedInquiry(inq)}
                              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left transition hover:border-amber-500/30"
                            >
                              <div className="text-[10px] font-black text-amber-300">
                                {booking.toLocaleTimeString("nb-NO", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="mt-1 truncate text-[10px] font-black text-white">
                                {inq.customer_name || inq.customerName || `Oppdrag #${inq.id}`}
                              </div>
                              <div className="mt-1 truncate text-[9px] text-[#bda2af]">
                                {inq.address || inq.city || "Adresse ikke registrert"}
                              </div>
                            </button>
                          ))}

                          {dayItems.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-800 px-3 py-6 text-center text-[9px] text-[#a88d9c]">
                              Ingen oppdrag
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {calendarView === "day" && (
                <div className="p-5">
                  {(() => {
                    const dayItems = calendarInquiries.filter((item) =>
                      sameCalendarDate(item.date, calendarCursor)
                    );

                    if (dayItems.length === 0) {
                      return (
                        <div className="rounded-2xl border border-dashed border-slate-800 px-5 py-12 text-center">
                          <Calendar className="mx-auto h-6 w-6 text-[#a88d9c]" />
                          <div className="mt-3 text-xs font-black text-[#ead4dc]">
                            Ingen planlagte oppdrag denne dagen
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-3">
                        {dayItems.map(({ inq, date }) => (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() => setSelectedInquiry(inq)}
                            className="flex w-full flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-4 text-left transition hover:border-amber-500/30 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-start gap-4">
                              <div className="flex h-12 min-w-[72px] items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-sm font-black text-amber-300">
                                {date.toLocaleTimeString("nb-NO", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>

                              <div className="min-w-0">
                                <div className="truncate text-sm font-black text-white">
                                  {inq.customer_name || inq.customerName || `Oppdrag #${inq.id}`}
                                </div>
                                <div className="mt-1 flex items-center gap-1.5 truncate text-[10px] text-[#cbb2bd]">
                                  <MapPin className="h-3 w-3 shrink-0 text-amber-500" />
                                  {inq.address || inq.city || "Adresse ikke registrert"}
                                </div>
                                <div className="mt-1 text-[10px] text-[#bda2af]">
                                  {(() => {
                                    const service = String(
                                      inq.recommended_service || ""
                                    ).toLowerCase();

                                    if (service === "lekkasjesok") return "Lekkasjesøk";
                                    if (service === "takkontroll") return "Takkontroll";
                                    if (service === "service") return "Service";
                                    if (service === "digital_befaring") return "Digital befaring";

                                    return service || "Oppdrag";
                                  })()}
                                </div>
                              </div>
                            </div>

                            <span className="shrink-0 text-[10px] font-black text-[#cbb2bd]">
                              Åpne oppdrag
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="border-b border-slate-800/70 px-5 py-4">
                <h3 className="text-sm font-black text-white">Kommende avtaler</h3>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Neste planlagte oppdrag fra i dag og fremover.
                </p>
              </div>

              <div className="divide-y divide-slate-800/60">
                {calendarInquiries
                  .filter(({ date }) => date >= new Date(new Date().setHours(0, 0, 0, 0)))
                  .slice(0, 8)
                  .map(({ inq, date }) => (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => setSelectedInquiry(inq)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-white/[0.025]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-black text-white">
                          {inq.customer_name || inq.customerName || `Oppdrag #${inq.id}`}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 truncate text-[10px] text-[#cbb2bd]">
                          <MapPin className="h-3 w-3 text-amber-500" />
                          {inq.address || inq.city || "Adresse ikke registrert"}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-[11px] font-black text-slate-300">
                          {date.toLocaleDateString("nb-NO", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-amber-300">
                          {date.toLocaleTimeString("nb-NO", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </button>
                  ))}

                {calendarInquiries.length === 0 && (
                  <div className="px-5 py-8 text-center text-xs text-[#cbb2bd]">
                    Ingen planlagte oppdrag er registrert.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* FANE: SJEKKLISTER */}
        {activeTab === "sjekklister" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <ClipboardList className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Sjekklister</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Maler og utfylte sjekklister for gjennomføring og dokumentasjon.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "templates" as const, label: "Sjekklister" },
                  { id: "completed" as const, label: "Utfylte sjekklister" },
                ].map((tab) => {
                  const active = checklistView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setChecklistView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className={checklistView === "templates" ? "block" : "hidden"}>
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-1">Sjekklistemaler for Feltarbeid</h3>
            </div>
            <ChecklistManager initialRoofType="Flatt tak (PVC / Papp)" />
          </div>
            </div>

            {checklistView === "completed" && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                <div className="text-sm font-black text-white">Utfylte sjekklister</div>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Denne fanen er klar for oversikten over ferdig utfylte sjekklister.
                </p>
              </section>
            )}
          </div>
        )}

        {/* FANE: PROSJEKTBIBLIOTEK */}
        {activeTab === "prosjekter" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <ImageIcon className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Prosjektbibliotek</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Publiserte prosjekter, nye prosjektopplastinger og arkiv.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "published" as const, label: "Publiserte prosjekter" },
                  { id: "new" as const, label: "Nytt prosjekt" },
                  { id: "archive" as const, label: "Arkiv" },
                ].map((tab) => {
                  const active = projectLibraryView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProjectLibraryView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className={projectLibraryView === "published" ? "block" : "hidden"}>
          <div className="space-y-8">
            <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-5 md:p-6">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-[0.16em] text-amber-400/80">
                    Prosjektbibliotek
                  </div>
                  <h3 className="mt-1 text-xl font-black text-white">
                    Referanseprosjekter
                  </h3>
                  <p className="mt-1 max-w-2xl text-xs leading-5 text-[#cbb2bd]">
                    Bygg prosjektbøker med før-, underveis- og etterbilder, bildetekster,
                    prosjektbeskrivelse og egne coverbilder.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs font-black text-amber-300">
                  {projects.length} publiserte prosjekter
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <button
                type="button"
                onClick={() => {
                  if (projectEditorOpen) {
                    handleCancelEdit();
                  } else {
                    setProjectEditorOpen(true);
                  }
                }}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:px-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                    {projectEditorOpen ? <X className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">
                      {editingProjectId ? `Rediger referanseprosjekt #${editingProjectId}` : "Publiser nytt referanseprosjekt"}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      {projectEditorOpen
                        ? "Klikk for å lukke prosjekteditoren."
                        : "Åpne kun når du skal legge til eller redigere et prosjekt."}
                    </p>
                  </div>
                </div>

                <span className={`text-amber-300 transition-transform ${projectEditorOpen ? "rotate-45" : ""}`}>
                  +
                </span>
              </button>
            </section>

            {projectEditorOpen && (
            <form
              onSubmit={handleCreateProject}
              className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]"
            >
              <div className="flex items-center justify-between border-b border-slate-800/70 px-5 py-4 md:px-6">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                    {editingProjectId ? (
                      <Edit3 className="h-4 w-4" />
                    ) : (
                      <PlusCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">
                      {editingProjectId
                        ? `Rediger referanseprosjekt #${editingProjectId}`
                        : "Publiser nytt referanseprosjekt"}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Prosjektdata, prosjektbok og komplett bildebibliotek.
                    </p>
                  </div>
                </div>

                {editingProjectId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-[11px] font-bold text-[#ead4dc] transition-colors hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    Avbryt
                  </button>
                )}
              </div>

              <div className="space-y-7 p-5 md:p-6">
                <section>
                  <div className="mb-3">
                    <h5 className="text-xs font-black uppercase tracking-[0.12em] text-slate-300">
                      1. Prosjektinformasjon
                    </h5>
                    <p className="mt-1 text-[11px] text-[#bda2af]">
                      Informasjonen som brukes i prosjektkortet og prosjektboken.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <label className="space-y-1.5 md:col-span-2">
                      <span className="text-[11px] font-bold text-[#ead4dc]">
                        Prosjekttittel *
                      </span>
                      <input
                        type="text"
                        placeholder="F.eks. Kritisk takrehabilitering i Oslo"
                        value={newProject.title}
                        onChange={(e) =>
                          setNewProject({ ...newProject, title: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/85 px-3.5 py-3 text-xs text-white outline-none transition-colors placeholder:text-[#a88d9c] focus:border-amber-500/60"
                        required
                      />
                    </label>

                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-[#ead4dc]">
                        Fagområde
                      </span>
                      <select
                        value={newProject.category}
                        onChange={(e) =>
                          setNewProject({
                            ...newProject,
                            category: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/85 px-3.5 py-3 text-xs text-white outline-none focus:border-amber-500/60"
                      >
                        <option value="Blikkenslager">Blikkenslager</option>
                        <option value="Restaurering">Restaurering</option>
                        <option value="Takreparasjon">Takreparasjon</option>
                        <option value="Flatt Tak / Papp">Flatt Tak / Papp</option>
                      </select>
                    </label>

                    <label className="space-y-1.5">
                      <span className="text-[11px] font-bold text-[#ead4dc]">
                        Sted / område
                      </span>
                      <input
                        type="text"
                        placeholder="Oslo"
                        value={newProject.location}
                        onChange={(e) =>
                          setNewProject({
                            ...newProject,
                            location: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/85 px-3.5 py-3 text-xs text-white outline-none transition-colors placeholder:text-[#a88d9c] focus:border-amber-500/60"
                      />
                    </label>

                    <label className="space-y-1.5 md:col-span-2">
                      <span className="text-[11px] font-bold text-[#ead4dc]">
                        Kort beskrivelse / ingress
                      </span>
                      <textarea
                        rows={3}
                        placeholder="Kort tekst som vises på prosjektkortet..."
                        value={newProject.description}
                        onChange={(e) =>
                          setNewProject({
                            ...newProject,
                            description: e.target.value,
                          })
                        }
                        className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950/85 px-3.5 py-3 text-xs leading-5 text-white outline-none transition-colors placeholder:text-[#a88d9c] focus:border-amber-500/60"
                      />
                    </label>
                  </div>
                </section>

                <section>
                  <div className="mb-3">
                    <h5 className="text-xs font-black uppercase tracking-[0.12em] text-slate-300">
                      2. Prosjektbok
                    </h5>
                    <p className="mt-1 text-[11px] text-[#bda2af]">
                      Full historie, funn, teknisk vurdering og løsning.
                    </p>
                  </div>

                  <textarea
                    rows={9}
                    placeholder="Skriv prosjektets historie, utfordring, funn, løsning og resultat..."
                    value={newProject.caseText}
                    onChange={(e) =>
                      setNewProject({ ...newProject, caseText: e.target.value })
                    }
                    className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950/85 px-4 py-3 text-xs leading-6 text-white outline-none transition-colors placeholder:text-[#a88d9c] focus:border-amber-500/60"
                  />
                </section>

                <section>
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h5 className="text-xs font-black uppercase tracking-[0.12em] text-slate-300">
                        3. Bildebibliotek
                      </h5>
                      <p className="mt-1 text-[11px] text-[#bda2af]">
                        Legg til så mange bilder du trenger. Velg fase og egne FØR/ETTER-covere.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addProjectImageSlot}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-[11px] font-black text-amber-300 transition-colors hover:bg-amber-400/15"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Legg til bilde
                    </button>
                  </div>

                  <div className="space-y-3">
                    {projectImages.map((img, index) => {
                      const previewUrl = img.file
                        ? URL.createObjectURL(img.file)
                        : resolveProjectImageUrl(img.existingUrl);

                      return (
                        <div
                          key={`${index}-${img.existingUrl || "new"}`}
                          className="grid gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4 lg:grid-cols-[210px_minmax(0,1fr)]"
                        >
                          <div className="space-y-2">
                            <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                              {previewUrl ? (
                                <img
                                  src={previewUrl}
                                  alt={img.caption || `Prosjektbilde ${index + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="px-4 text-center text-[11px] text-[#bda2af]">
                                  Ingen bildefil valgt
                                </div>
                              )}

                              <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                                {img.isCoverBefore && (
                                  <span className="rounded-md bg-amber-400 px-2 py-1 text-[9px] font-black text-slate-950">
                                    FØR-COVER
                                  </span>
                                )}
                                {img.isCoverAfter && (
                                  <span className="rounded-md bg-emerald-400 px-2 py-1 text-[9px] font-black text-slate-950">
                                    ETTER-COVER
                                  </span>
                                )}
                              </div>
                            </div>

                            <label className="block cursor-pointer rounded-xl border border-dashed border-slate-700 bg-slate-900/70 px-3 py-2.5 text-center text-[11px] font-bold text-[#ead4dc] transition-colors hover:border-amber-500/40 hover:text-amber-300">
                              {img.file ? img.file.name : img.existingUrl ? "Bytt bilde" : "Velg bilde"}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  updateProjectImage(index, {
                                    file: e.target.files?.[0] || null,
                                  })
                                }
                              />
                            </label>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs font-black text-white">
                                  Bilde {index + 1}
                                </div>
                                <div className="mt-0.5 text-[10px] text-[#bda2af]">
                                  Beskriv bildet og hvilken fase det tilhører.
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeProjectImage(index)}
                                className="rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-[10px] font-black text-red-300 transition-colors hover:bg-red-500/15"
                              >
                                Fjern
                              </button>
                            </div>

                            <label className="block space-y-1.5">
                              <span className="text-[11px] font-bold text-[#ead4dc]">
                                Bildetekst
                              </span>
                              <textarea
                                rows={2}
                                placeholder="Hva ser vi på bildet?"
                                value={img.caption}
                                onChange={(e) =>
                                  updateProjectImage(index, {
                                    caption: e.target.value,
                                  })
                                }
                                className="w-full resize-y rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-3 text-xs text-white outline-none placeholder:text-[#a88d9c] focus:border-amber-500/60"
                              />
                            </label>

                            <div>
                              <div className="mb-2 text-[11px] font-bold text-[#ead4dc]">
                                Fase
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {[
                                  { value: "before", label: "Før" },
                                  { value: "during", label: "Underveis" },
                                  { value: "after", label: "Etter" },
                                ].map((stage) => (
                                  <button
                                    key={stage.value}
                                    type="button"
                                    onClick={() =>
                                      updateProjectImage(index, {
                                        stage: stage.value as "before" | "during" | "after",
                                      })
                                    }
                                    className={`rounded-xl border px-3 py-2.5 text-[10px] font-black transition-all ${
                                      img.stage === stage.value
                                        ? stage.value === "before"
                                          ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                                          : stage.value === "after"
                                            ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                                            : "border-cyan-400/40 bg-cyan-400/15 text-cyan-300"
                                        : "border-slate-800 bg-slate-950 text-[#cbb2bd] hover:text-slate-300"
                                    }`}
                                  >
                                    {stage.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <div className="mb-2 text-[11px] font-bold text-[#ead4dc]">
                                Coverbilde
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                <button
                                  type="button"
                                  onClick={() => setProjectCoverImage(index, "before")}
                                  className={`rounded-xl border px-3 py-2.5 text-[10px] font-black transition-all ${
                                    img.isCoverBefore
                                      ? "border-amber-400/45 bg-amber-400/15 text-amber-300"
                                      : "border-slate-800 bg-slate-950 text-[#cbb2bd] hover:text-slate-300"
                                  }`}
                                >
                                  {img.isCoverBefore ? "✓ " : ""}Bruk som FØR-cover
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setProjectCoverImage(index, "after")}
                                  className={`rounded-xl border px-3 py-2.5 text-[10px] font-black transition-all ${
                                    img.isCoverAfter
                                      ? "border-emerald-400/45 bg-emerald-400/15 text-emerald-300"
                                      : "border-slate-800 bg-slate-950 text-[#cbb2bd] hover:text-slate-300"
                                  }`}
                                >
                                  {img.isCoverAfter ? "✓ " : ""}Bruk som ETTER-cover
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-800/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[10px] leading-4 text-[#bda2af]">
                    Minst ett bilde og prosjekttittel er påkrevd. Eksisterende bilder beholdes ved redigering.
                  </p>

                  <button
                    type="submit"
                    disabled={uploadingProject}
                    className="inline-flex min-w-[210px] items-center justify-center gap-2 rounded-xl bg-[#F5B800] px-6 py-3 text-xs font-black text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadingProject ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Lagrer...
                      </>
                    ) : editingProjectId ? (
                      "Lagre endringer"
                    ) : (
                      "Publiser prosjekt"
                    )}
                  </button>
                </div>
              </div>
            </form>


            )}

            <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-white">
                    Publiserte referanser ({projects.length})
                  </h4>
                  <p className="mt-1 text-[11px] text-[#bda2af]">
                    Samme før/etter-logikk som prosjektbiblioteket på nettsiden.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                {projects.map((p) => {
                  const images = getProjectImages(p);
                  const beforeCover = getProjectCover(p, "before");
                  const afterCover = getProjectCover(p, "after");

                  return (
                    <article
                      key={p.id}
                      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 transition-colors hover:border-amber-500/30"
                    >
                      <div className="grid h-48 grid-cols-2 overflow-hidden bg-slate-950">
                        <div className="relative border-r border-slate-800">
                          {beforeCover ? (
                            <img
                              src={beforeCover}
                              alt={`${p.title} før`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[11px] text-[#a88d9c]">
                              Mangler førbilde
                            </div>
                          )}
                          <span className="absolute left-2 top-2 rounded-md bg-amber-400 px-2 py-1 text-[9px] font-black text-slate-950">
                            FØR
                          </span>
                        </div>

                        <div className="relative">
                          {afterCover ? (
                            <img
                              src={afterCover}
                              alt={`${p.title} etter`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[11px] text-[#a88d9c]">
                              Mangler etterbilde
                            </div>
                          )}
                          <span className="absolute right-2 top-2 rounded-md bg-emerald-400 px-2 py-1 text-[9px] font-black text-slate-950">
                            ETTER
                          </span>
                        </div>

                        <span className="absolute mt-[158px] ml-3 rounded-md border border-slate-700 bg-slate-950/90 px-2 py-1 text-[9px] font-black text-amber-300">
                          {images.length} bilder
                        </span>
                      </div>

                      <div className="space-y-3 p-4">
                        <div className="flex items-center justify-between gap-3 text-[10px] font-black uppercase tracking-[0.11em]">
                          <span className="text-[#cbb2bd]">{p.category}</span>
                          {p.location && (
                            <span className="inline-flex items-center gap-1 normal-case tracking-normal text-amber-400">
                              <MapPin className="h-3 w-3" />
                              {p.location}
                            </span>
                          )}
                        </div>

                        <h5 className="line-clamp-3 text-sm font-black leading-5 text-white">
                          {p.title}
                        </h5>

                        {p.description && (
                          <p className="line-clamp-3 text-[11px] leading-5 text-[#cbb2bd]">
                            {p.description}
                          </p>
                        )}

                        <div className="flex gap-2 border-t border-slate-800/70 pt-3">
                          <button
                            type="button"
                            onClick={() => handleStartEditProject(p)}
                            className="flex-1 rounded-xl border border-amber-400/20 bg-amber-400/10 py-2.5 text-[11px] font-black text-amber-300 transition-colors hover:bg-amber-400/15"
                          >
                            Rediger prosjekt
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(p.id)}
                            className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-[11px] font-black text-red-300 transition-colors hover:bg-red-500/15"
                          >
                            Slett
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
            </div>

            {projectLibraryView === "new" && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                <div className="text-sm font-black text-white">Nytt prosjekt</div>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Prosjekteditoren kan flyttes hit i neste steg uten å endre eksisterende prosjektdata.
                </p>
              </section>
            )}

            {projectLibraryView === "archive" && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                <div className="text-sm font-black text-white">Arkiv</div>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Arkiverte prosjekter kan vises her når arkivfilteret kobles på.
                </p>
              </section>
            )}
          </div>
        )}

        {/* FANE: KUNDEREGISTER */}
        {activeTab === "kunder" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Building className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Kunder</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Kunderegister, virksomheter, borettslag og eiendommer i perun_core.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "all" as const, label: "Alle kunder" },
                  { id: "private" as const, label: "Privatkunder" },
                  { id: "business" as const, label: "Bedrifter" },
                  { id: "housing" as const, label: "Borettslag / sameier" },
                  { id: "properties" as const, label: "Eiendommer" },
                ].map((tab) => {
                  const active = customerView === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCustomerView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <CustomerList
              activeView={customerView}
              onViewAsCustomer={handleViewAsCustomer}
            />
          </div>
        )}

        {/* FANE: MARKEDSFØRING */}
        {activeTab === "markedsforing" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Search className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Markedsføring</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Prospekter, målgrupper og kontaktgrunnlag fra perun_core.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "private" as const, label: "Private kunder" },
                  { id: "business" as const, label: "Bedrifter" },
                  { id: "housing" as const, label: "Sameier / borettslag" },
                ].map((tab) => {
                  const active = marketingSegment === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMarketingSegment(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <ProspectPage segment={marketingSegment} />
          </div>
        )}

        {/* TLV_MARKETING_LIBRARY_PAGE_V1 */}
        {activeTab === "bildebibliotek" && (
          <MarketingPhotoLibrary />
        )}

        {/* FANE: E-POST & KAMPANJER */}
        {activeTab === "epost" && (
          <EmailCenterPage />
        )}

        {/* FANE: DATAIMPORT */}
        {activeTab === "dataimport" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Database className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Dataimport</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Importer, kontroller og følg historiske data inn i perun_core.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "new" as const, label: "Ny import" },
                  { id: "history" as const, label: "Importhistorikk" },
                  { id: "issues" as const, label: "Feil / avvik" },
                ].map((tab) => {
                  const active = dataImportView === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDataImportView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <DataImportPage activeView={dataImportView} />
          </div>
        )}

        {/* FANE: TIMELISTEOVERSIKT */}
        {activeTab === "timeliste" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Clock3 className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Timelisteoversikt</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Registrerte timer, oversikt per ansatt og godkjenning.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "oversikt" as const, label: "Oversikt" },
                  { id: "timer" as const, label: "Registrerte timer" },
                  { id: "ansatte" as const, label: "Per ansatt" },
                  { id: "godkjenning" as const, label: "Godkjenning" },
                ].map((tab) => {
                  const active = timeOverviewTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTimeOverviewTab(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>


          <TimeOverviewPage activeView={timeOverviewTab} />
          </div>
        )}

        {/* FANE: KJØREBOK */}
        {activeTab === "kjorebok" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <CarFront className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Kjørebok</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Kjøringer, kjøretøy og kilometerstand samlet på ett sted.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "oversikt" as const, label: "Oversikt" },
                  { id: "kjoringer" as const, label: "Kjøringer" },
                  { id: "kjoretoy" as const, label: "Kjøretøy" },
                  { id: "kilometerstand" as const, label: "Kilometerstand" },
                ].map((tab) => {
                  const active = drivingLogTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDrivingLogTab(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <DrivingLogPage activeView={drivingLogTab} />
          </div>
        )}

        {/* FANE: RAPPORTER */}
        {activeTab === "rapporter" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="border-b border-slate-800/80 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10">
                    <FileText className="h-4 w-4 text-cyan-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Rapportmaler</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Forhåndsvis gjeldende kundemal uten å åpne et konkret oppdrag.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setReportTemplatePreview("lekkasjesok")}
                  className="group rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-5 text-left transition hover:border-amber-500/40 hover:bg-amber-500/[0.07]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-amber-300">
                        Rapport 1
                      </span>
                      <h4 className="mt-4 text-base font-black text-white">Lekkasjesøk</h4>
                      <p className="mt-1 max-w-md text-[11px] leading-5 text-[#cbb2bd]">
                        Teknisk rapport for lokalisering av lekkasjeårsak, registrerte forhold, tilstandsgrader, tiltak og bildedokumentasjon.
                      </p>
                    </div>
                    <Search className="h-6 w-6 shrink-0 text-amber-400/80 transition group-hover:text-amber-300" />
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-[10px] font-black text-amber-300">
                    Forhåndsvis mal
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setReportTemplatePreview("takkontroll")}
                  className="group rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.04] p-5 text-left transition hover:border-indigo-500/40 hover:bg-indigo-500/[0.07]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-indigo-300">
                        Rapport 1
                      </span>
                      <h4 className="mt-4 text-base font-black text-white">Takkontroll</h4>
                      <p className="mt-1 max-w-md text-[11px] leading-5 text-[#cbb2bd]">
                        Systematisk teknisk kontroll av taktekking, beslag, gjennomføringer, renner, lufting og øvrige registrerte kontrollpunkter.
                      </p>
                    </div>
                    <ShieldAlert className="h-6 w-6 shrink-0 text-indigo-400/80 transition group-hover:text-indigo-300" />
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-[10px] font-black text-indigo-300">
                    Forhåndsvis mal
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setReportTemplatePreview("completion")}
                  className="group rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.04] p-5 text-left transition hover:border-cyan-500/40 hover:bg-cyan-500/[0.07]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-cyan-300">
                        Rapport 2
                      </span>
                      <h4 className="mt-4 text-base font-black text-white">Utførelsesrapport</h4>
                      <p className="mt-1 max-w-md text-[11px] leading-5 text-[#cbb2bd]">
                        Rapport etter utførte arbeider, bygget på Rapport 1 med dokumentasjon av tiltak, resultat, ny tilstandsgrad og bilder.
                      </p>
                    </div>
                    <ShieldCheck className="h-6 w-6 shrink-0 text-cyan-400/80 transition group-hover:text-cyan-300" />
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-[10px] font-black text-cyan-300">
                    Forhåndsvis mal
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <FileText className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Rapportarkiv</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Alle produserte tekniske rapporter og utførelsesrapporter, med mottaker, revisjon, dato og PDF.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchReportArchive}
                  disabled={reportArchiveLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-[11px] font-black text-slate-300 transition hover:border-amber-500/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {reportArchiveLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )}
                  Oppdater arkiv
                </button>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "review" as const, label: "Til behandling", count: reportArchiveCounts.review },
                  { id: "approved" as const, label: "Godkjente", count: reportArchiveCounts.approved },
                  { id: "sent" as const, label: "Sendt til kunde", count: reportArchiveCounts.sent },
                ].map((tab) => {
                  const active = reportView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setReportView(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] ${
                          active ? "bg-amber-500/15 text-amber-200" : "bg-slate-900 text-[#cbb2bd]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {reportArchiveError && (
              <section className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] px-5 py-4 text-xs text-red-300">
                {reportArchiveError}
              </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              {reportArchiveLoading && reportArchive.length === 0 ? (
                <div className="flex items-center justify-center gap-2 px-5 py-12 text-xs text-[#cbb2bd]">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  Henter rapportarkiv...
                </div>
              ) : (
                <>
                  <div className="hidden grid-cols-[minmax(230px,1.4fr)_100px_minmax(190px,1fr)_minmax(200px,1fr)_155px_120px] gap-4 border-b border-slate-800/80 bg-slate-950/30 px-5 py-3 text-[9px] font-black uppercase tracking-[0.13em] text-[#bda2af] xl:grid">
                    <div>Rapport</div>
                    <div>Oppdrag</div>
                    <div>Mottaker</div>
                    <div>Kontakt</div>
                    <div>Dato</div>
                    <div className="text-right">Handling</div>
                  </div>

                  <div className="divide-y divide-slate-800/60">
                    {reportArchive
                      .filter((report) => report.archive_category === reportView)
                      .map((report) => {
                        const reportDate =
                          reportView === "sent"
                            ? report.published_at
                            : reportView === "approved"
                              ? report.approved_at
                              : report.submitted_at || report.activity_at;

                        const pdfUrl = resolveReportPdfUrl(report.pdf_url);

                        return (
                          <div
                            key={report.archive_key}
                            className="grid gap-4 px-5 py-4 transition hover:bg-white/[0.02] xl:grid-cols-[minmax(230px,1.4fr)_100px_minmax(190px,1fr)_minmax(200px,1fr)_155px_120px] xl:items-center"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-lg border px-2 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${
                                    report.report_type === "rapport2"
                                      ? "border-cyan-500/20 bg-cyan-500/10 text-cyan-300"
                                      : "border-amber-500/20 bg-amber-500/10 text-amber-300"
                                  }`}
                                >
                                  {report.report_type === "rapport2"
                                    ? "Utførelsesrapport"
                                    : "Teknisk rapport"}
                                </span>

                                <span className="text-[9px] font-bold text-[#bda2af]">
                                  Rev. {report.revision_no}
                                </span>
                              </div>

                              <div className="mt-2 truncate text-xs font-black text-white">
                                {String(report.title || report.report_type_label || "Rapport")}
                              </div>

                              <div className="mt-1 truncate text-[10px] text-[#cbb2bd]">
                                {String(report.full_address || report.address || "Adresse ikke registrert")}
                              </div>
                            </div>

                            <div>
                              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af] xl:hidden">
                                Oppdrag
                              </p>
                              <p className="mt-1 text-xs font-black text-slate-200 xl:mt-0">
                                #{report.inquiry_id}
                              </p>
                            </div>

                            <div className="min-w-0">
                              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af] xl:hidden">
                                Mottaker
                              </p>
                              <p className="mt-1 truncate text-xs font-black text-white xl:mt-0">
                                {String(report.recipient_name || report.customer_name || "Ikke registrert")}
                              </p>
                              <p className="mt-1 text-[10px] text-[#cbb2bd]">
                                Kunde-ID {report.customer_id ?? "—"}
                              </p>
                            </div>

                            <div className="min-w-0 space-y-1">
                              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af] xl:hidden">
                                Kontakt
                              </p>
                              <div className="flex min-w-0 items-center gap-2 text-[10px] text-[#ead4dc]">
                                <Mail className="h-3.5 w-3.5 shrink-0 text-[#bda2af]" />
                                <span className="truncate">{String(report.recipient_email || "Ingen e-post")}</span>
                              </div>
                              <div className="flex min-w-0 items-center gap-2 text-[10px] text-[#ead4dc]">
                                <span className="shrink-0 text-[#bda2af]">Tlf.</span>
                                <span className="truncate">{String(report.recipient_phone || "Ingen telefon")}</span>
                              </div>
                            </div>

                            <div>
                              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#bda2af] xl:hidden">
                                Dato
                              </p>
                              <p className="mt-1 text-[10px] font-bold leading-5 text-slate-300 xl:mt-0">
                                {formatReportDate(reportDate)}
                              </p>
                              <p className="mt-1 text-[9px] text-[#bda2af]">
                                {reportView === "sent"
                                  ? "Publisert"
                                  : reportView === "approved"
                                    ? "Godkjent"
                                    : "Sendt til admin"}
                              </p>
                            </div>

                            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
                              {report.has_pdf && pdfUrl && (
                                <a
                                  href={pdfUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(event) => event.stopPropagation()}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2 text-[9px] font-black text-emerald-300 transition hover:bg-emerald-500/15"
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                  PDF
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => openReportArchiveItem(report)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-[9px] font-black text-slate-300 transition hover:border-amber-500/30 hover:text-white"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Åpne
                              </button>
                            </div>
                          </div>
                        );
                      })}

                    {reportArchive.filter((report) => report.archive_category === reportView).length === 0 && (
                      <div className="px-5 py-12 text-center">
                        <FileText className="mx-auto h-6 w-6 text-[#a88d9c]" />
                        <p className="mt-3 text-xs font-bold text-[#cbb2bd]">
                          Ingen rapporter i denne kategorien.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>

            {reportTemplatePreview && (
              <div
                className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm md:p-6"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) {
                    setReportTemplatePreview(null);
                  }
                }}
              >
                <div className="flex h-[94vh] w-full max-w-[1500px] flex-col overflow-hidden rounded-3xl border border-slate-700 bg-[#090d15] shadow-2xl">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
                    <div className="min-w-0">
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#cbb2bd]">
                        Forhåndsvisning av rapportmal
                      </p>
                      <h3 className="mt-1 truncate text-base font-black text-white">
                        {reportTemplatePreview === "lekkasjesok"
                          ? "Lekkasjesøk"
                          : reportTemplatePreview === "takkontroll"
                            ? "Takkontroll"
                            : "Utførelsesrapport"}
                      </h3>
                      <p className="mt-1 text-[10px] text-[#cbb2bd]">
                        Eksempeldata brukes kun for å vise malen. Ingenting lagres i databasen.
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={getReportTemplatePreviewUrl(reportTemplatePreview)}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-[10px] font-black text-slate-300 transition hover:border-cyan-500/30 hover:text-white sm:inline-flex"
                      >
                        Åpne i ny fane
                      </a>
                      <button
                        type="button"
                        onClick={() => setReportTemplatePreview(null)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-[#ead4dc] transition hover:text-white"
                        aria-label="Lukk forhåndsvisning"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="min-h-0 flex-1 bg-slate-950 p-2 md:p-4">
                    <iframe
                      key={reportTemplatePreview}
                      title={
                        reportTemplatePreview === "lekkasjesok"
                          ? "Forhåndsvisning lekkasjesøk"
                          : reportTemplatePreview === "takkontroll"
                            ? "Forhåndsvisning takkontroll"
                            : "Forhåndsvisning utførelsesrapport"
                      }
                      src={getReportTemplatePreviewUrl(reportTemplatePreview)}
                      className="h-full w-full rounded-2xl bg-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FANE: INNSTILLINGER */}
        {activeTab === "innstillinger" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Settings className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Innstillinger</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Firmaoppsett, brukertilgang, varsler og teknisk dokumentasjon.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "company" as const, label: "Firmainnstillinger" },
                  { id: "users" as const, label: "Brukere & roller" },
                  { id: "notifications" as const, label: "Varsler" },
                  { id: "technical" as const, label: "Teknisk" },
                ].map((tab) => {
                  const active = settingsView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSettingsView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {settingsView === "technical" ? (
              <div className="space-y-5">
                <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
                  <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                        <Code2 className="h-4 w-4 text-amber-300" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-white">Teknisk dokumentasjon</h3>
                        <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                          Arkitektur, databaser, API-er og modulstatus.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 overflow-x-auto p-2">
                    {[
                      { id: "architecture" as const, label: "Arkitektur" },
                      { id: "databases" as const, label: "Databaser" },
                      { id: "apis" as const, label: "API-er" },
                      { id: "modules" as const, label: "Modulstatus" },
                    ].map((tab) => {
                      const active = technicalView === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setTechnicalView(tab.id)}
                          className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                            active
                              ? "bg-amber-500/10 text-amber-300"
                              : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {technicalView === "architecture" ? (
                  <TechnicalDocumentation />
                ) : (
                  <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                    <div className="text-sm font-black text-white">
                      {technicalView === "databases"
                        ? "Databaser"
                        : technicalView === "apis"
                          ? "API-er"
                          : "Modulstatus"}
                    </div>
                    <p className="mt-1 text-[11px] text-[#cbb2bd]">
                      Fanen er klar for videre teknisk dokumentasjon.
                    </p>
                  </section>
                )}
              </div>
            ) : (
              <SettingsPage activeView={settingsView} />
            )}
          </div>
        )}

        {/* FANE: ANSATTE & TILGANG */}
        {activeTab === "ansatte" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#32121d]">
              <div className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10">
                    <Users className="h-4 w-4 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Ansatte / team</h3>
                    <p className="mt-0.5 text-[11px] text-[#cbb2bd]">
                      Ansatte, roller og prosjektteam samlet på ett sted.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto p-2">
                {[
                  { id: "ansatte" as const, label: "Ansatte" },
                  { id: "roller" as const, label: "Roller & tilgang" },
                  { id: "prosjektteam" as const, label: "Prosjektteam" },
                ].map((tab) => {
                  const active = employeeView === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEmployeeView(tab.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-[11px] font-black transition ${
                        active
                          ? "bg-amber-500/10 text-amber-300"
                          : "text-[#cbb2bd] hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {employeeView === "ansatte" && (
              <EmployeeList
                onViewAsEmployee={(employee) => {
                  setPreviewEmployeeFromInquiry(false);
                  setPreviewEmployee(employee);
                }}
              />
            )}

            {employeeView === "roller" && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                <div className="text-sm font-black text-white">Roller & tilgang</div>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Denne fanen er klar for rolle- og tilgangsstyringen.
                </p>
              </section>
            )}

            {employeeView === "prosjektteam" && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#32121d] p-6">
                <div className="text-sm font-black text-white">Prosjektteam</div>
                <p className="mt-1 text-[11px] text-[#cbb2bd]">
                  Denne fanen er klar for oversikt over prosjektteam og tildelinger.
                </p>
              </section>
            )}
          </div>
        )}
        </div>
      </main>
    </div>
  );
}


