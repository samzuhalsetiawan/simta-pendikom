"use client";

/**
 * Demo Student Dashboard View
 *
 * Client Component yang me-render layout dashboard mahasiswa yang identik
 * dengan StudentDashboard (Server Component), namun seluruh data berasal
 * dari DemoProvider (sessionStorage) dan semua aksi mutasi state lokal.
 */

import { useDemo } from "@/components/provider/demo-provider";
import {
    Calendar,
    AlertCircle,
    Presentation,
    Search,
    GraduationCap,
    FileText,
    Clock,
    MapPin,
    CheckCircle2,
    XCircle,
    BookOpen,
    ChevronRight,
    Lock,
    MessageSquare,
    ArrowRight,
    User,
} from "lucide-react";
import { Badge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import Link from "next/link";
import { GradientCard, GradientCardHeader, GradientCardTitle, GradientCardDescription } from "@/components/shared/gradient-card";
import StudentProgressPipeline from "@/components/shared/student-progress-pipeline";
import { ApprovalStatusList } from "../_components/shared/approval-status-list";
import ResearchSummaryWidget from "@/components/shared/research-summary-widget";
import { LecturersInfoCardList } from "@/components/shared/lecturers-info-card-list";
import { ConsultationModal } from "@/components/Modal/consultation-modal";
import { DashboardActionTrackerProvider } from "../_components/shared/dashboard-action-tracker";
import { GraduationChecklist } from "@/components/graduation-checklist";
import ConsultationHistoryWidget from "../_components/student/consultation-history-widget";
import UpcomingAgendaWidget from "../_components/student/upcoming-agenda-widget";
import DashboardSidebar from "../_components/shared/dashboard-sidebar";
import { SidangSkripsiMiniStepper } from "../_components/student/sidang-skripsi-mini-stepper";
import { MIN_SEMINAR_ATTENDANCE } from "@/lib/constants/thesis";
import { type DemoSeminar, type DemoConsultation } from "@/components/provider/demo-provider";
import { DemoPdfDownloadButton } from "@/components/demo/demo-pdf-generator";

// ── Demo-aware action components ─────────────────────────────────────────────

function DemoRequestProposalApprovalButton({
    hasRequiredFields,
}: {
    hasRequiredFields: boolean;
}) {
    const demo = useDemo()!;
    return (
        <div>
            <Button
                className="w-full h-12 rounded-xl font-bold justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                disabled={!hasRequiredFields}
                onClick={demo.requestProposalApproval}
            >
                Minta Persetujuan Proposal
            </Button>
            {!hasRequiredFields && (
                <p className="text-xs text-center text-amber-600 dark:text-amber-400 mt-2 font-medium">
                    Kamu belum mengisi detail informasi dan mengupload file proposal
                </p>
            )}
        </div>
    );
}

function DemoCancelProposalApprovalButton() {
    const demo = useDemo()!;
    return (
        <Button
            variant="outline"
            className="w-full h-12 rounded-xl font-bold justify-center gap-2 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all hover:-translate-y-0.5"
            onClick={demo.cancelProposalApproval}
        >
            <XCircle className="h-4 w-4" />
            Batalkan Permintaan Persetujuan Proposal
        </Button>
    );
}

function DemoRequestSeminarButton({
    type,
    disabled,
    label,
}: {
    type: "sempro" | "semhas" | "pendadaran";
    disabled: boolean;
    label: string;
}) {
    const demo = useDemo()!;
    return (
        <Button
            disabled={disabled}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-12 rounded-xl shadow-lg shadow-primary/20 gap-2"
            onClick={() => !disabled && demo.requestSeminar(type)}
        >
            <GraduationCap className="h-4 w-4" />
            {label}
        </Button>
    );
}

function DemoConsultationModal({
    lecturerNip,
    lecturerName,
    lecturerImage,
    lecturerRole,
}: {
    lecturerNip: string;
    lecturerName: string;
    lecturerImage: string | null;
    lecturerRole: "supervisor" | "examiner";
}) {
    const demo = useDemo()!;
    return (
        <ConsultationModal
            studentNim={demo.state.student_nim}
            lecturerNip={lecturerNip}
            lecturerName={lecturerName}
            onSubmitSuccess={() =>
                demo.addConsultation({
                    lecturer_nip: lecturerNip,
                    lecturer_name: lecturerName,
                    lecturer_image: lecturerImage,
                    lecturer_role: lecturerRole,
                    student_notes: null,
                })
            }
        />
    );
}

function DemoGraduationChecklist({ checklists }: { checklists: { item_id: string; is_checked: boolean }[] }) {
    const demo = useDemo()!;
    return (
        <GraduationChecklist
            checklists={checklists}
            onToggle={(item_id, is_checked) => demo.toggleChecklist(item_id, is_checked)}
        />
    );
}

// ── Helper renderers (identical to server version) ────────────────────────────

function renderApprovalBadge(status: string) {
    if (status === "pending_schedule")
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Menunggu Jadwal dari Staff</Badge>;
    if (status === "pending_approval")
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Menunggu Persetujuan Dosen</Badge>;
    if (status === "pending_document")
        return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">Menunggu Upload Surat</Badge>;
    if (status === "pending_staff_approval")
        return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100">Verifikasi Surat oleh Staff</Badge>;
    if (["approved", "pass", "fail"].includes(status))
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Disetujui</Badge>;
    if (status === "rejected")
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100">Ditolak</Badge>;
    return null;
}

function renderGraduationBadge(status: string) {
    if (status === "pass")
        return <Badge className="bg-primary text-primary-foreground hover:bg-primary/90">Lulus</Badge>;
    if (status === "fail")
        return <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Gagal</Badge>;
    return <Badge className="bg-muted text-muted-foreground hover:bg-muted">Belum Selesai</Badge>;
}

function formatDateOnly(isoString: string | null) {
    if (!isoString) return "Belum dijadwalkan";
    return new Date(isoString).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatTimeOnly(isoString: string | null) {
    if (!isoString) return "";
    return new Date(isoString).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function SeminarStatusDetail({
    status,
    colorAccent,
    type,
    studentName,
    studentUsername,
    thesisTitle,
}: {
    status: DemoSeminar;
    colorAccent: "primary" | "emerald";
    type: "proposal" | "hasil" | "pendadaran";
    studentName: string;
    studentUsername: string;
    thesisTitle: string | null;
}) {
    const detailUrl =
        type === "proposal"
            ? `/seminar-proposal/${status.id}`
            : type === "hasil"
            ? `/seminar-hasil/${status.id}`
            : `/sidang-skripsi/${status.id}`;

    const approvals = status.approvals.map((a) => ({
        lecturer_name: a.lecturer_name,
        role: a.role,
        status: a.status,
        rejection_reason: a.rejection_reason,
    }));

    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 pt-2 relative group/item">
                <Link href={detailUrl} className="absolute inset-0 z-0" aria-label={`Lihat Detail`} />
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div
                        className={`p-2 rounded-xl shrink-0 ${
                            colorAccent === "primary"
                                ? "bg-primary/10 text-primary"
                                : "bg-emerald-500/10 text-emerald-600"
                        }`}
                    >
                        <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                                {renderApprovalBadge(status.status)}
                                {renderGraduationBadge(status.status)}
                            </div>
                            <div className="space-y-1">
                                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground group-hover/item:text-primary transition-colors">
                                    <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                    <span>{studentName}</span>
                                    <span className="text-muted-foreground font-normal text-xs">({studentUsername})</span>
                                </div>
                                <div className="flex items-start gap-1.5">
                                    <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                                        {thesisTitle}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-2 border-t border-border/40">
                            {["pending_schedule", "pending_approval"].includes(status.status) && (
                                <div className="bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20 overflow-hidden pointer-events-none">
                                    <div className="flex items-start gap-3 px-4 py-3 border-b border-primary/10">
                                        <Clock className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                                        <span className="text-xs font-semibold text-primary leading-relaxed">
                                            {status.status === "pending_schedule"
                                                ? "Menunggu penjadwalan oleh Staff Prodi"
                                                : "Menunggu persetujuan dosen"}
                                        </span>
                                    </div>
                                    <div className="px-4 py-3">
                                        <ApprovalStatusList
                                            approvals={approvals}
                                            includeStaffNode={true}
                                            staffStatus={
                                                status.status === "pending_schedule"
                                                    ? "pending"
                                                    : ["approved", "pass", "fail"].includes(status.status)
                                                    ? "approved"
                                                    : "scheduled"
                                            }
                                        />
                                    </div>
                                </div>
                            )}

                            {["pending_approval", "approved", "pass", "fail"].includes(status.status) &&
                                status.scheduled_date && (
                                    <div className="p-3 bg-primary/5 dark:bg-primary/10 rounded-xl space-y-1.5 border border-primary/10 w-full pointer-events-none">
                                        <div className="flex items-center gap-2 text-xs">
                                            <Calendar className="h-3.5 w-3.5 text-primary" />
                                            <span className="font-bold text-foreground">
                                                {formatDateOnly(status.scheduled_date)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Clock className="h-3.5 w-3.5 text-amber-500" />
                                            {formatTimeOnly(status.scheduled_date)} WITA
                                        </div>
                                        {status.venue && (
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <MapPin className="h-3.5 w-3.5 text-rose-500" />
                                                {status.venue}
                                            </div>
                                        )}
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
                <div className="shrink-0 pt-1 pointer-events-none">
                    <ChevronRight className="h-5 w-5 text-muted-foreground/30 group-hover/item:text-primary transition-all group-hover/item:translate-x-1" />
                </div>
            </div>
        </div>
    );
}

// ── Consultation adapter ───────────────────────────────────────────────────────

function demoConsultationToConsultation(c: DemoConsultation) {
    return {
        id: c.id,
        lecturer_nip: c.lecturer_nip,
        student_nim: c.student_nim,
        consultation_date: c.consultation_date ? new Date(c.consultation_date) : null,
        status: c.status as any,
        venue: c.venue,
        student_notes: c.student_notes,
        reject_reason: null,
        student_name: c.student_name,
        lecturer_name: c.lecturer_name,
        student_image: undefined,
        lecturer_image: c.lecturer_image ?? undefined,
        thesis_title: c.thesis_title ?? undefined,
        is_thesis: c.is_thesis,
        lecturer_role: c.lecturer_role,
        created_at: c.created_at,
        updated_at: c.updated_at,
        current_qr_token: null,
    };
}

// ── Main View ─────────────────────────────────────────────────────────────────

export default function DemoStudentDashboardView() {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const { state } = demo;
    const { thesis, lecturers, consultations, seminar_proposal, seminar_hasil, pendadaran, graduation_checklists, seminar_attendances } = state;

    const supervisors = lecturers.filter((l) => l.role === "supervisor");
    const displayLecturers = lecturers.map((l) => ({
        nip: l.nip,
        name: l.name,
        image: l.image,
        roleLabel:
            l.role === "supervisor"
                ? `Dosen Pembimbing ${l.position}`
                : `Dosen Penguji ${l.position}`,
        originalData: l,
    }));

    // Reconstruct proposalData shape expected by ResearchSummaryWidget
    const proposalData = {
        id: thesis.id,
        title: thesis.title,
        nim: state.student_nim,
        research_type: thesis.research_type,
        research_method: thesis.research_method,
        proposal_url: thesis.proposal_url,
        approval_status: thesis.proposal_approval_status,
        created_at: thesis.created_at,
        updated_at: thesis.updated_at,
        approvals: thesis.proposal_approvals.map((a) => ({
            lecturer_name: a.lecturer_name,
            role: a.role,
            status: a.status,
            rejection_reason: a.rejection_reason,
        })),
    };

    const thesisData = {
        id: thesis.id,
        title: thesis.title,
        research_type: thesis.research_type,
        research_method: thesis.research_method,
        research_location: thesis.research_location,
        progress: thesis.progress,
        thesis_url: thesis.thesis_url,
        surat_permohonan_pendadaran_url: pendadaran?.document_url ?? null,
        updated_at: thesis.updated_at,
        created_at: thesis.created_at,
    };

    const consultationsRaw = consultations.map(demoConsultationToConsultation);

    const isSeminarProposalUnlocked =
        thesis.proposal_approval_status === "approved" && seminar_attendances.total >= MIN_SEMINAR_ATTENDANCE;
    const isSkripsiUnlocked =
        ["penelitian", "seminar_hasil", "pendadaran", "lulus"].includes(thesis.progress);
    const isPendadaranUnlocked =
        ["pendadaran", "lulus"].includes(thesis.progress);

    // Seminar status shape expected by UpcomingAgendaWidget
    const seminarProposalForWidget = seminar_proposal
        ? {
            id: seminar_proposal.id,
            scheduled_date: seminar_proposal.scheduled_date,
            status: seminar_proposal.status as any,
            venue: seminar_proposal.venue,
            rejection_reason: seminar_proposal.rejection_reason,
        }
        : null;
    const seminarHasilForWidget = seminar_hasil
        ? {
            id: seminar_hasil.id,
            scheduled_date: seminar_hasil.scheduled_date,
            status: seminar_hasil.status as any,
            venue: seminar_hasil.venue,
            rejection_reason: seminar_hasil.rejection_reason,
        }
        : null;
    const pendadaranForWidget = pendadaran
        ? {
            id: pendadaran.id,
            scheduled_date: pendadaran.scheduled_date,
            status: pendadaran.status as any,
            venue: pendadaran.venue,
            rejection_reason: pendadaran.rejection_reason,
            surat_permohonan_pendadaran_url: pendadaran.document_url,
        }
        : null;

    const sidebarContent = (
        <>
            <UpcomingAgendaWidget
                consultations={consultationsRaw}
                seminarProposal={seminarProposalForWidget}
                seminarHasil={seminarHasilForWidget}
                pendadaran={pendadaranForWidget}
                spectatingSeminars={[]}
            />
            {displayLecturers.length > 0 && (
                <LecturersInfoCardList
                    lecturers={displayLecturers}
                    renderAction={(lecturer) => (
                        <DemoConsultationModal
                            lecturerNip={lecturer.nip}
                            lecturerName={lecturer.name}
                            lecturerImage={lecturer.image ?? null}
                            lecturerRole={(lecturer.originalData?.role as "supervisor" | "examiner") ?? "supervisor"}
                        />
                    )}
                />
            )}
            <ConsultationHistoryWidget consultations={consultationsRaw} />
        </>
    );

    if (supervisors.length === 0) {
        return (
            <div className="flex flex-col min-h-screen bg-background text-foreground">
                <main className="flex-1 container py-6 px-4 sm:px-8 max-w-7xl mx-auto flex items-center justify-center min-h-[calc(100vh-80px)]">
                    <div className="max-w-md text-center">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <GraduationCap className="h-10 w-10 text-primary" />
                        </div>
                        <h2 className="text-2xl font-heading font-extrabold mb-3 text-foreground/90">Belum Ditugaskan</h2>
                        <p className="text-base text-muted-foreground leading-relaxed">
                            Saat ini kamu belum ditugaskan untuk mengerjakan skripsi, silahkan hubungi staff program studi.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <main className="flex-1 container py-6 px-4 sm:px-8 max-w-7xl mx-auto space-y-6">
                <DashboardActionTrackerProvider>
                {/* Consultation Alert */}
                {consultations
                    .filter((c) => c.status === "scheduled" && c.consultation_date)
                    .map((c) => (
                        <GradientCard
                            key={c.id}
                            className="border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20"
                        >
                            <div className="p-4 flex items-center justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-xl shrink-0">
                                        <MessageSquare className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-foreground">Jadwal Bimbingan Baru</h3>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Dosen pembimbing telah menentukan jadwal untuk bimbingan Anda. Silakan konfirmasi.
                                        </p>
                                    </div>
                                </div>
                                <Button size="sm" asChild className="shrink-0">
                                    <Link href={`/konsultasi/${c.id}`}>
                                        Tinjau <ArrowRight className="h-3 w-3 ml-1" />
                                    </Link>
                                </Button>
                            </div>
                        </GradientCard>
                    ))}

                <div className="grid gap-6 lg:grid-cols-3 items-start">
                    {/* Main Column */}
                    <div className="lg:col-span-2 space-y-6 min-w-0">
                        {/* Progress Pipeline */}
                        <StudentProgressPipeline currentProgress={thesis.progress} />

                        {/* Proposal Summary */}
                        <ResearchSummaryWidget
                            title="Proposal"
                            description="Informasi pengajuan proposal kamu."
                            data={proposalData}
                            actionLink={`/skripsi/${thesis.id}`}
                            actionDisabled={
                                thesis.proposal_approval_status === "pending" ||
                                thesis.proposal_approval_status === "approved"
                            }
                            actionDisabledMessage={
                                thesis.proposal_approval_status === "approved"
                                    ? ""
                                    : "Tidak dapat mengubah proposal selama masa permintaan persetujuan"
                            }
                            icon={<FileText className="h-4 w-4 text-primary" />}
                        >
                            <div className="space-y-4">
                                {thesis.proposal_approval_status === "pending" &&
                                    thesis.proposal_approvals.length > 0 && (
                                        <div className="bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20 overflow-hidden">
                                            <div className="flex items-center gap-2 px-4 py-3 border-b border-primary/10">
                                                <Clock className="h-4 w-4 text-primary shrink-0" />
                                                <span className="text-xs font-semibold text-primary">
                                                    Status Persetujuan Proposal
                                                </span>
                                            </div>
                                            <div className="px-4 py-3">
                                                <ApprovalStatusList
                                                    approvals={thesis.proposal_approvals}
                                                    includeStaffNode={false}
                                                />
                                            </div>
                                        </div>
                                    )}

                                {thesis.proposal_approval_status === "pending" ? (
                                    <div className="flex flex-col gap-2">
                                        <DemoCancelProposalApprovalButton />
                                    </div>
                                ) : thesis.proposal_approval_status === "approved" ? (
                                    <div className="flex flex-col gap-2">
                                        <Button
                                            className="w-full h-12 rounded-xl font-bold justify-center gap-2 bg-primary text-primary-foreground opacity-50"
                                            disabled
                                        >
                                            <CheckCircle2 className="h-4 w-4" />
                                            Proposal Telah Disetujui
                                        </Button>
                                        <DemoPdfDownloadButton
                                            type="proposal"
                                            label="Unduh Surat Persetujuan Proposal"
                                            variant="outline"
                                            className="w-full"
                                        />
                                    </div>
                                ) : (
                                    <DemoRequestProposalApprovalButton
                                        hasRequiredFields={!!(
                                            thesis.title &&
                                            thesis.research_type &&
                                            thesis.research_method &&
                                            thesis.proposal_url
                                        )}
                                    />
                                )}

                                {thesis.proposal_approval_status === "rejected" && (
                                    <div className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 mt-2">
                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                        <span>Proposal ditolak. Silahkan ubah dan ajukan kembali.</span>
                                    </div>
                                )}
                            </div>
                        </ResearchSummaryWidget>

                        {/* Seminar Proposal */}
                        <div className={`relative ${!isSeminarProposalUnlocked ? "opacity-50 pointer-events-none" : ""}`}>
                            {!isSeminarProposalUnlocked && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl gap-3 text-center px-4">
                                    <div className="bg-background p-3 rounded-full shadow-sm border">
                                        <Lock className="w-6 h-6 text-muted-foreground dark:text-white" />
                                    </div>
                                    <p className="text-xs text-muted-foreground dark:text-white max-w-[250px]">
                                        Dapatkan persetujuan proposal & Kehadiran Seminar ({MIN_SEMINAR_ATTENDANCE}x) untuk membuka. ({seminar_attendances.total}/{MIN_SEMINAR_ATTENDANCE})
                                    </p>
                                </div>
                            )}
                            <GradientCard className="flex flex-col" variant="seminar-proposal">
                                <GradientCardHeader variant="seminar-proposal">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                            <Presentation className="h-4 w-4 text-primary" />
                                        </div>
                                        <div>
                                            <GradientCardTitle>Seminar Proposal</GradientCardTitle>
                                            <GradientCardDescription>Permohonan dan status seminar proposal.</GradientCardDescription>
                                        </div>
                                    </div>
                                </GradientCardHeader>
                                <div className="p-5 space-y-5">
                                    <div className="space-y-2">
                                        <div
                                            className={`flex items-center gap-2 text-xs font-medium ${
                                                seminar_attendances.total < MIN_SEMINAR_ATTENDANCE
                                                    ? "text-amber-600 dark:text-amber-400"
                                                    : "text-emerald-600 dark:text-emerald-400"
                                            }`}
                                        >
                                            {seminar_attendances.total < MIN_SEMINAR_ATTENDANCE ? (
                                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                            ) : (
                                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                            )}
                                            <span>
                                                Syarat kehadiran seminar mahasiswa lain ({seminar_attendances.total}/{MIN_SEMINAR_ATTENDANCE})
                                                {seminar_attendances.total >= MIN_SEMINAR_ATTENDANCE && " — Terpenuhi"}
                                            </span>
                                        </div>
                                        <div
                                            className={`flex items-center gap-2 text-xs font-medium ${
                                                thesis.proposal_approval_status !== "approved"
                                                    ? "text-amber-600 dark:text-amber-400"
                                                    : "text-emerald-600 dark:text-emerald-400"
                                            }`}
                                        >
                                            {thesis.proposal_approval_status !== "approved" ? (
                                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                            ) : (
                                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                            )}
                                            <span>
                                                Mendapat Persetujuan Proposal
                                                {thesis.proposal_approval_status === "approved" && " — Terpenuhi"}
                                            </span>
                                        </div>
                                    </div>

                                    {seminar_proposal && (
                                        <SeminarStatusDetail
                                            status={seminar_proposal}
                                            colorAccent="primary"
                                            type="proposal"
                                            studentName={state.student_name}
                                            studentUsername={state.student_nim}
                                            thesisTitle={thesis.title}
                                        />
                                    )}

                                    <div className="flex flex-col gap-2 pt-1">
                                        <DemoRequestSeminarButton
                                            type="sempro"
                                            disabled={
                                                !isSeminarProposalUnlocked ||
                                                (!!seminar_proposal &&
                                                    seminar_proposal.status !== "rejected" &&
                                                    seminar_proposal.status !== "fail")
                                            }
                                            label="Ajukan Permohonan Seminar Proposal"
                                        />
                                    </div>
                                </div>
                            </GradientCard>
                        </div>

                        {/* Skripsi Summary */}
                        <div className={`relative ${!isSkripsiUnlocked ? "opacity-50 pointer-events-none" : ""}`}>
                            {!isSkripsiUnlocked && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl gap-3 text-center px-4">
                                    <div className="bg-background p-3 rounded-full shadow-sm border">
                                        <Lock className="w-6 h-6 text-muted-foreground dark:text-white" />
                                    </div>
                                    <p className="text-xs text-muted-foreground dark:text-white max-w-[250px]">
                                        Lulus Seminar Proposal untuk membuka tahap ini.
                                    </p>
                                </div>
                            )}
                            <ResearchSummaryWidget
                                title="Skripsi"
                                description="Detail informasi tugas akhir kamu."
                                data={thesisData}
                                actionLink={`/skripsi/${thesis.id}`}
                            />
                        </div>

                        {/* Penelitian */}
                        <div className={`relative ${!isSkripsiUnlocked ? "opacity-50 pointer-events-none" : ""}`}>
                            {!isSkripsiUnlocked && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl gap-3 text-center px-4">
                                    <div className="bg-background p-3 rounded-full shadow-sm border">
                                        <Lock className="w-6 h-6 text-muted-foreground dark:text-white" />
                                    </div>
                                    <p className="text-xs text-muted-foreground dark:text-white max-w-[250px]">
                                        Lulus Seminar Proposal untuk membuka tahap ini.
                                    </p>
                                </div>
                            )}
                            <GradientCard className="flex flex-col" variant="penelitian">
                                <GradientCardHeader variant="penelitian">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                            <Search className="h-4 w-4 text-primary" />
                                        </div>
                                        <div>
                                            <GradientCardTitle>Penelitian</GradientCardTitle>
                                            <GradientCardDescription>Tahap pelaksanaan dan administrasi penelitian skripsi.</GradientCardDescription>
                                        </div>
                                    </div>
                                </GradientCardHeader>
                                <div className="p-5">
                                    <p className="text-sm text-muted-foreground">
                                        Laksanakan penelitian sesuai dengan proposal yang telah disetujui dan catat perkembangan di sini.
                                    </p>
                                </div>
                            </GradientCard>
                        </div>

                        {/* Seminar Hasil */}
                        <div className={`relative ${!isSkripsiUnlocked ? "opacity-50 pointer-events-none" : ""}`}>
                            {!isSkripsiUnlocked && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl gap-3 text-center px-4">
                                    <div className="bg-background p-3 rounded-full shadow-sm border">
                                        <Lock className="w-6 h-6 text-muted-foreground dark:text-white" />
                                    </div>
                                    <p className="text-xs text-muted-foreground dark:text-white max-w-[250px]">
                                        Lulus Seminar Proposal untuk membuka tahap ini.
                                    </p>
                                </div>
                            )}
                            <GradientCard className="flex flex-col" variant="seminar-hasil">
                                <GradientCardHeader variant="seminar-hasil">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                            <Presentation className="h-4 w-4 text-primary" />
                                        </div>
                                        <div>
                                            <GradientCardTitle>Seminar Hasil</GradientCardTitle>
                                            <GradientCardDescription>Permohonan dan status seminar hasil.</GradientCardDescription>
                                        </div>
                                    </div>
                                </GradientCardHeader>
                                <div className="p-5 space-y-5">
                                    {thesis.progress === "penelitian" && (
                                        <div className="space-y-2">
                                            <div
                                                className={`flex items-center gap-2 text-xs font-medium ${
                                                    !thesis.title ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
                                                }`}
                                            >
                                                {!thesis.title ? (
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                ) : (
                                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                                )}
                                                <span>
                                                    Harus melengkapi data skripsi{!!thesis.title && " — Terpenuhi"}
                                                </span>
                                            </div>
                                            <div
                                                className={`flex items-center gap-2 text-xs font-medium ${
                                                    seminar_attendances.total < MIN_SEMINAR_ATTENDANCE
                                                        ? "text-amber-600 dark:text-amber-400"
                                                        : "text-emerald-600 dark:text-emerald-400"
                                                }`}
                                            >
                                                {seminar_attendances.total < MIN_SEMINAR_ATTENDANCE ? (
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                ) : (
                                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                                )}
                                                <span>
                                                    Syarat kehadiran seminar mahasiswa lain ({seminar_attendances.total}/{MIN_SEMINAR_ATTENDANCE})
                                                    {seminar_attendances.total >= MIN_SEMINAR_ATTENDANCE && " — Terpenuhi"}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {seminar_hasil && (
                                        <SeminarStatusDetail
                                            status={seminar_hasil}
                                            colorAccent="emerald"
                                            type="hasil"
                                            studentName={state.student_name}
                                            studentUsername={state.student_nim}
                                            thesisTitle={thesis.title}
                                        />
                                    )}

                                    <DemoRequestSeminarButton
                                        type="semhas"
                                        disabled={
                                            thesis.progress !== "penelitian" ||
                                            (!!seminar_hasil &&
                                                seminar_hasil.status !== "rejected" &&
                                                seminar_hasil.status !== "fail")
                                        }
                                        label="Ajukan Permohonan Seminar Hasil"
                                    />
                                </div>
                            </GradientCard>
                        </div>

                        {/* Graduation Checklist */}
                        <DemoGraduationChecklist checklists={graduation_checklists} />

                        {/* Sidang Skripsi */}
                        <div className={`relative ${!isPendadaranUnlocked ? "opacity-50 pointer-events-none" : ""}`}>
                            {!isPendadaranUnlocked && (
                                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl gap-3 text-center px-4">
                                    <div className="bg-background p-3 rounded-full shadow-sm border">
                                        <Lock className="w-6 h-6 text-muted-foreground dark:text-white" />
                                    </div>
                                    <p className="text-xs text-muted-foreground dark:text-white max-w-[250px]">
                                        Lulus Seminar Hasil untuk membuka tahap ini.
                                    </p>
                                </div>
                            )}
                            <GradientCard className="flex flex-col" variant="sidang-skripsi">
                                <GradientCardHeader variant="sidang-skripsi">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                            <GraduationCap className="h-4 w-4 text-primary" />
                                        </div>
                                        <div>
                                            <GradientCardTitle>Sidang Skripsi</GradientCardTitle>
                                            <GradientCardDescription>Permohonan dan status ujian sidang skripsi.</GradientCardDescription>
                                        </div>
                                    </div>
                                </GradientCardHeader>
                                <div className="p-5 space-y-5">
                                    {pendadaran && (
                                        <SidangSkripsiMiniStepper
                                            status={pendadaran.status as any}
                                            hasDocument={!!pendadaran.document_url}
                                        />
                                    )}

                                    {pendadaran && (
                                        <SeminarStatusDetail
                                            status={pendadaran}
                                            colorAccent="primary"
                                            type="pendadaran"
                                            studentName={state.student_name}
                                            studentUsername={state.student_nim}
                                            thesisTitle={thesis.title}
                                        />
                                    )}

                                    {(!pendadaran ||
                                        ["rejected", "fail"].includes(pendadaran.status)) && (
                                        <DemoRequestSeminarButton
                                            type="pendadaran"
                                            disabled={thesis.progress !== "pendadaran"}
                                            label="Ajukan Permohonan Sidang Skripsi"
                                        />
                                    )}
                                </div>
                            </GradientCard>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 min-w-0">
                        <DashboardSidebar>
                            {sidebarContent}
                        </DashboardSidebar>
                    </div>
                </div>
                </DashboardActionTrackerProvider>
            </main>
        </div>
    );
}
