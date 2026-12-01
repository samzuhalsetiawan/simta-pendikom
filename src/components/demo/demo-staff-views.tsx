"use client";

/**
 * Demo Staff Views
 *
 * Client views untuk halaman persetujuan & penjadwalan staff tester
 * (admin_prodi, ketua_jurusan, koordinator_program_studi, admin).
 * Seluruh data berasal dari DemoStaffProvider (sessionStorage).
 */

import React from "react";
import Link from "next/link";
import { useDemoStaff } from "@/components/provider/demo-staff-provider";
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
import { Badge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import type { SeminarSignerData } from "@/lib/dal/seminar";
import type { PendingSeminarRequest } from "@/lib/dal/staff-seminar";

// ── Shared Helpers ───────────────────────────────────────────────────────────

function DemoStaffStudentInfoCard({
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

function DemoStaffNotFound({ title, description }: { title: string; description: string }) {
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

function DemoStaffStatusBanner({ status }: { status: "approved" | "rejected" }) {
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
                        ? "Permohonan telah disetujui / dijadwalkan (Simulasi Lokal)"
                        : "Permohonan telah ditolak (Simulasi Lokal)"}
                </span>
            </div>
            <Badge variant={isApproved ? "default" : "destructive"} className="shrink-0">
                {isApproved ? "Selesai" : "Ditolak"}
            </Badge>
        </div>
    );
}

// ── Persetujuan Proposal (Staff / Kajur / Kaprodi) ───────────────────────────

export function DemoStaffProposalApprovalView({ proposalId }: { proposalId: string }) {
    const demo = useDemoStaff();
    if (!demo?.isActive) return null;

    const { state, respondProposalApproval } = demo;
    const task = state.proposal_approvals.find((p) => p.proposal_id === proposalId);

    if (!task) {
        return (
            <DemoStaffNotFound
                title="Proposal Tidak Ditemukan"
                description="Data persetujuan proposal tidak ditemukan di antrean sesi ini."
            />
        );
    }

    const staffRoleLabel = state.staff_role || "ketua_jurusan";
    const signers: ApprovalSignerData[] = [
        {
            id: String(task.approval_id),
            lecturer_nip: state.staff_nip,
            lecturer_name: state.staff_name,
            role: staffRoleLabel,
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
                            pendingApprovals={[{ id: task.approval_id, role: staffRoleLabel }]}
                            hasSignature={false}
                            onApproveDemo={(_, ids) =>
                                respondProposalApproval(proposalId, ids[0] ?? task.approval_id, "approved")
                            }
                            onRejectDemo={(reason, ids) =>
                                respondProposalApproval(proposalId, ids[0] ?? task.approval_id, "rejected", reason)
                            }
                        />
                    ) : (
                        <DemoStaffStatusBanner status={task.approval_status} />
                    )}

                    <DemoStaffStudentInfoCard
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

// ── Penjadwalan & Verifikasi Seminar / Sidang (Admin Prodi) ──────────────────

const SEMINAR_META: Record<
    PendingSeminarRequest["type"],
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

export function DemoStaffSeminarRequestView({
    seminarId,
    type,
}: {
    seminarId: string;
    type: PendingSeminarRequest["type"];
}) {
    const demo = useDemoStaff();
    if (!demo?.isActive) return null;

    const { state, scheduleSeminarDemo, rejectSeminarDemo, approvePendadaranFinalDemo } = demo;
    const req = state.pending_seminar_requests.find(
        (r) => r.id === seminarId && r.type === type
    );

    if (!req) {
        return (
            <DemoStaffNotFound
                title="Permohonan Seminar Tidak Ditemukan"
                description="Data permohonan seminar/sidang tidak ditemukan di antrean sesi ini."
            />
        );
    }

    const meta = SEMINAR_META[type];
    const currentStatus = req.local_status ?? req.status;
    const isPending =
        currentStatus === "pending_schedule" || currentStatus === "pending_staff_approval";

    const signers: SeminarSignerData[] = [
        {
            id: req.id,
            lecturer_nip: state.staff_nip,
            lecturer_name: state.staff_name,
            role: state.staff_role || "admin_prodi",
            status: currentStatus === "approved" ? "approved" : currentStatus === "rejected" ? "rejected" : "pending",
        },
    ];

    return (
        <DocumentDetailLayout
            breadcrumbs={[
                { label: meta.backLabel, href: meta.backHref },
                { label: req.thesis_title || `Detail ${meta.jenisName}` },
            ]}
            title={req.thesis_title || meta.subtitle}
            subtitle={meta.subtitle}
            leftNode={
                <>
                    {isPending ? (
                        <SeminarActionController
                            id={req.id}
                            type={type}
                            jenisName={meta.jenisName}
                            status={currentStatus}
                            isStaff={true}
                            onScheduleDemo={(date, venue) =>
                                scheduleSeminarDemo(req.id, type, date, venue)
                            }
                            onRejectDemo={(reason) => rejectSeminarDemo(req.id, type, reason)}
                            onApproveFinalDemo={() => approvePendadaranFinalDemo(req.id)}
                        />
                    ) : (
                        <DemoStaffStatusBanner
                            status={currentStatus === "approved" ? "approved" : "rejected"}
                        />
                    )}

                    <DemoStaffStudentInfoCard
                        name={req.student_name}
                        nim={req.student_nim}
                        variant={meta.variant}
                    />

                    <ProposalOrThesisInfoCardClient
                        documentData={{
                            id: req.id,
                            nim: req.student_nim,
                            title: req.thesis_title,
                            research_type: "Kuantitatif",
                            research_method: "Pengembangan Sistem",
                            approval_status: currentStatus,
                            updated_at: req.created_at,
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
