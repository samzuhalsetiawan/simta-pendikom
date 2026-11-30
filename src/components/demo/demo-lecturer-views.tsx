"use client";

/**
 * Demo Lecturer Views
 *
 * Client views untuk halaman detail dosen tester (persetujuan proposal,
 * persetujuan seminar/sidang, dan detail konsultasi).
 * Seluruh data berasal dari DemoLecturerProvider (sessionStorage).
 */

import React from "react";
import Link from "next/link";
import { useDemoLecturer, type LecturerSeminarApprovalTask } from "@/components/provider/demo-lecturer-provider";
import { DocumentDetailLayout } from "@/components/layout/document-detail-layout";
import {
    GradientCard,
    GradientCardHeader,
    GradientCardTitle,
    GradientCardDescription,
    type GradientCardVariant,
} from "@/components/shared/gradient-card";
import { ProposalOrThesisInfoCardClient } from "@/components/shared/proposal-or-thesis-info-card-client";
import { ApprovalSignersCardList, type ApprovalSignerData } from "@/components/shared/approval-signers-card-list";
import { SeminarProposalSignersCardList } from "@/components/shared/seminar-proposal-signers-card-list";
import { SeminarHasilSignersCardList } from "@/components/shared/seminar-hasil-signers-card-list";
import { SidangSkripsiSignersCardList } from "@/components/shared/sidang-skripsi-signers-card-list";
import { SharedPdfPreview } from "@/components/shared/shared-pdf-preview";
import { ProposalActionController } from "@/app/(main)/dashboard/_components/shared/proposal-action-controller";
import { SeminarActionController } from "@/app/(main)/dashboard/_components/staff/seminar-action-controller";
import { ConsultationDetailView } from "@/app/(main)/konsultasi/[id]/_components/consultation-detail-view";
import { ScoreAssessmentDialog } from "@/components/seminar/score-assessment-dialog";
import { Badge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import type { SeminarSignerData } from "@/lib/dal/seminar";
import type { Consultation } from "@/lib/dal/consultation";

// ── Shared Helper Components ─────────────────────────────────────────────────

function DemoStudentInfoCard({
    name,
    nim,
    image,
    variant = "lulus",
}: {
    name: string;
    nim: string;
    image?: string | null;
    variant?: GradientCardVariant;
}) {
    return (
        <GradientCard variant={variant}>
            <GradientCardHeader variant={variant}>
                <div>
                    <GradientCardTitle>Informasi Mahasiswa</GradientCardTitle>
                    <GradientCardDescription>Data mahasiswa pengusul</GradientCardDescription>
                </div>
            </GradientCardHeader>
            <div className="p-5 flex flex-col gap-4">
                <div>
                    <p className="text-sm text-muted-foreground mb-1">Nama</p>
                    <div className="flex items-center gap-3">
                        {image ? (
                            <img
                                src={image}
                                alt={name}
                                className="w-10 h-10 rounded-full object-cover shadow-sm"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shadow-sm">
                                {name ? name.charAt(0) : "?"}
                            </div>
                        )}
                        <p className="font-medium text-foreground">{name}</p>
                    </div>
                </div>
                <div>
                    <p className="text-sm text-muted-foreground">NIM</p>
                    <p className="font-medium text-foreground">{nim}</p>
                </div>
            </div>
        </GradientCard>
    );
}

function DemoNotFoundFallback({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="container mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
            <Button asChild variant="outline">
                <Link href="/dashboard">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali ke Dashboard
                </Link>
            </Button>
        </div>
    );
}

function DemoApprovalStatusBanner({ status }: { status: "approved" | "rejected" }) {
    const isApproved = status === "approved";
    return (
        <div
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                isApproved
                    ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                    : "bg-rose-50/80 dark:bg-rose-950/30 border-rose-500/30 text-rose-700 dark:text-rose-300"
            }`}
        >
            <div className="flex items-center gap-2.5 text-sm font-semibold">
                {isApproved ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                    <XCircle className="h-5 w-5 shrink-0" />
                )}
                <span>
                    {isApproved
                        ? "Permohonan telah disetujui (Simulasi Lokal)"
                        : "Permohonan telah ditolak (Simulasi Lokal)"}
                </span>
            </div>
            <Badge variant={isApproved ? "default" : "destructive"} className="shrink-0">
                {isApproved ? "Disetujui" : "Ditolak"}
            </Badge>
        </div>
    );
}

// ── Persetujuan Proposal View ────────────────────────────────────────────────

export function DemoLecturerProposalApprovalView({ proposalId }: { proposalId: string }) {
    const demo = useDemoLecturer();
    if (!demo?.isActive) return null;

    const { state, respondProposalApproval } = demo;
    const task = state.proposal_approvals.find((p) => p.proposal_id === proposalId);

    if (!task) {
        return (
            <DemoNotFoundFallback
                title="Proposal Tidak Ditemukan"
                description="Data persetujuan proposal simulasi tidak ditemukan di sesi ini."
            />
        );
    }

    const signers: ApprovalSignerData[] = [
        {
            id: String(task.approval_id),
            lecturer_nip: state.lecturer_nip,
            lecturer_name: state.lecturer_name,
            lecturer_image: state.lecturer_image,
            role: "supervisor",
            position: 1,
            status: task.approval_status,
        },
    ];

    return (
        <DocumentDetailLayout
            breadcrumbs={[
                { label: "Persetujuan Proposal", href: "/dashboard" },
                { label: task.title || "Detail Proposal" },
            ]}
            title={task.title || "Persetujuan Proposal"}
            subtitle="Persetujuan Proposal"
            leftNode={
                <>
                    {task.approval_status === "pending" ? (
                        <ProposalActionController
                            pendingApprovals={[{ id: task.approval_id, role: "supervisor" }]}
                            hasSignature={false}
                            onApproveDemo={(_, ids) =>
                                respondProposalApproval(proposalId, ids[0] ?? task.approval_id, "approved")
                            }
                            onRejectDemo={(reason, ids) =>
                                respondProposalApproval(proposalId, ids[0] ?? task.approval_id, "rejected", reason)
                            }
                        />
                    ) : (
                        <DemoApprovalStatusBanner status={task.approval_status} />
                    )}

                    <DemoStudentInfoCard
                        name={task.student_name}
                        nim={task.student_nim}
                        image={task.student_image}
                        variant="pengajuan-proposal"
                    />

                    <ProposalOrThesisInfoCardClient
                        documentData={{
                            id: task.proposal_id,
                            nim: task.student_nim,
                            title: task.title,
                            research_type: "Kuantitatif",
                            research_method: "Pengembangan Sistem",
                            approval_status: task.approval_status,
                            updated_at: task.created_at,
                        }}
                        type="proposal"
                        variant="pengajuan-proposal"
                        isEditable={false}
                    />

                    <ApprovalSignersCardList
                        approvals={signers}
                        variant="pengajuan-proposal"
                        hideIcon={true}
                    />
                </>
            }
            rightNode={
                <SharedPdfPreview
                    title="Preview Surat Persetujuan Proposal"
                    url="/demo/draf-proposal.pdf"
                    isUploadable={false}
                />
            }
        />
    );
}

// ── Persetujuan Seminar / Sidang View ────────────────────────────────────────

const SEMINAR_TYPE_META: Record<
    LecturerSeminarApprovalTask["type"],
    {
        jenisName: string;
        variant: "seminar-proposal" | "seminar-hasil" | "sidang-skripsi";
        subtitle: string;
        backHref: string;
        backLabel: string;
    }
> = {
    seminar_proposal: {
        jenisName: "Seminar Proposal",
        variant: "seminar-proposal",
        subtitle: "Persetujuan Seminar Proposal",
        backHref: "/dashboard",
        backLabel: "Persetujuan Seminar Proposal",
    },
    seminar_hasil: {
        jenisName: "Seminar Hasil",
        variant: "seminar-hasil",
        subtitle: "Persetujuan Seminar Hasil",
        backHref: "/dashboard",
        backLabel: "Persetujuan Seminar Hasil",
    },
    pendadaran: {
        jenisName: "Sidang Skripsi",
        variant: "sidang-skripsi",
        subtitle: "Persetujuan Sidang Skripsi",
        backHref: "/sidang-skripsi",
        backLabel: "Sidang Skripsi",
    },
};

export function DemoLecturerSeminarApprovalView({
    seminarId,
    type,
}: {
    seminarId: string;
    type: LecturerSeminarApprovalTask["type"];
}) {
    const demo = useDemoLecturer();
    if (!demo?.isActive) return null;

    const { state, respondSeminarApproval } = demo;
    const task = state.seminar_approvals.find((s) => s.seminar_id === seminarId);

    if (!task) {
        return (
            <DemoNotFoundFallback
                title="Permohonan Seminar Tidak Ditemukan"
                description="Data persetujuan seminar simulasi tidak ditemukan di sesi ini."
            />
        );
    }

    const meta = SEMINAR_TYPE_META[type];
    const signers: SeminarSignerData[] = [
        {
            id: task.approval_id,
            lecturer_nip: state.lecturer_nip,
            lecturer_name: state.lecturer_name,
            lecturer_image: state.lecturer_image,
            role: "supervisor",
            position: 1,
            status: task.status,
        },
    ];

    return (
        <DocumentDetailLayout
            breadcrumbs={[
                { label: meta.backLabel, href: meta.backHref },
                { label: task.thesis_title || `Detail ${meta.jenisName}` },
            ]}
            title={task.thesis_title || meta.subtitle}
            subtitle={meta.subtitle}
            leftNode={
                <>
                    {task.status === "pending" ? (
                        <SeminarActionController
                            id={task.seminar_id}
                            type={type}
                            jenisName={meta.jenisName}
                            status="pending_lecturer"
                            isStaff={false}
                            lecturerApprovalId={task.approval_id}
                            hasSignature={false}
                            onLecturerApproveDemo={() =>
                                respondSeminarApproval(seminarId, type, "approved")
                            }
                            onRejectDemo={(reason) =>
                                respondSeminarApproval(seminarId, type, "rejected", reason)
                            }
                        />
                    ) : (
                        <DemoApprovalStatusBanner status={task.status} />
                    )}

                    <DemoStudentInfoCard
                        name={task.student_name}
                        nim={task.student_nim}
                        variant={meta.variant}
                    />

                    <ProposalOrThesisInfoCardClient
                        documentData={{
                            id: task.seminar_id,
                            nim: task.student_nim,
                            title: task.thesis_title,
                            research_type: "Kuantitatif",
                            research_method: "Pengembangan Sistem",
                            approval_status: task.status,
                            updated_at: task.created_at,
                        }}
                        type={type === "seminar_proposal" ? "proposal" : "thesis"}
                        variant={meta.variant}
                        isEditable={false}
                    />

                    {type === "seminar_proposal" && (
                        <SeminarProposalSignersCardList signers={signers} variant={meta.variant} />
                    )}
                    {type === "seminar_hasil" && (
                        <SeminarHasilSignersCardList signers={signers} variant={meta.variant} />
                    )}
                    {type === "pendadaran" && (
                        <SidangSkripsiSignersCardList signers={signers} variant={meta.variant} />
                    )}
                </>
            }
            rightNode={
                <SharedPdfPreview
                    title={`Preview Surat Persetujuan ${meta.jenisName}`}
                    url="/demo/draf-proposal.pdf"
                    isUploadable={false}
                    variant={meta.variant}
                />
            }
        />
    );
}

// ── Konsultasi Detail View (Dosen) ───────────────────────────────────────────

export function DemoLecturerConsultationDetailView({ id }: { id: string }) {
    const demo = useDemoLecturer();
    if (!demo?.isActive) return null;

    const {
        state,
        scheduleConsultationDemo,
        rejectConsultationDemo,
        completeConsultationDemo,
    } = demo;

    const found = state.consultations.find((c) => c.id === id);
    if (!found) {
        return (
            <DemoNotFoundFallback
                title="Konsultasi Tidak Ditemukan"
                description="Data konsultasi simulasi tidak ditemukan di sesi ini."
            />
        );
    }

    const normalizedConsultation: Consultation = {
        ...found,
        consultation_date: found.consultation_date ? new Date(found.consultation_date) : null,
    };

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <main className="flex-1 container mx-auto max-w-7xl px-4 sm:px-6 py-8">
                <ConsultationDetailView
                    consultation={normalizedConsultation}
                    currentUserRole="lecturer"
                    isOwnerStudent={false}
                    isOwnerLecturer={true}
                    onScheduleDemo={(dateTime, venue) =>
                        scheduleConsultationDemo(id, dateTime, venue)
                    }
                    onRejectDemo={(reason) => rejectConsultationDemo(id, reason)}
                    onConfirmAttendanceDemo={(attended) =>
                        completeConsultationDemo(id, attended)
                    }
                />
            </main>
        </div>
    );
}

// ── Penilaian Seminar / Sidang Wrapper (Dosen) ───────────────────────────────

export function DemoLecturerScoreWrapper({
    seminarId,
    type,
    currentScore,
    studentName,
    thesisTitle,
}: {
    seminarId: string;
    type: "proposal" | "hasil" | "pendadaran";
    currentScore?: number | null;
    studentName?: string;
    thesisTitle?: string;
}) {
    const demo = useDemoLecturer();
    const localScore = demo?.isActive
        ? (demo.state.seminar_scores[seminarId] ?? currentScore ?? null)
        : (currentScore ?? null);

    return (
        <ScoreAssessmentDialog
            seminarId={seminarId}
            type={type}
            currentScore={localScore}
            studentName={studentName}
            thesisTitle={thesisTitle}
            onSaveSuccess={
                demo?.isActive
                    ? (score) => demo.submitSeminarScoreDemo(seminarId, score)
                    : undefined
            }
        />
    );
}

