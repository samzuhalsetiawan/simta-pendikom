"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/provider/demo-provider";
import { ConsultationDetailView } from "@/app/(main)/konsultasi/[id]/_components/consultation-detail-view";
import { ApprovalStatusList } from "@/app/(main)/dashboard/_components/shared/approval-status-list";
import { GradientCard, GradientCardHeader, GradientCardTitle, GradientCardDescription } from "@/components/shared/gradient-card";
import { Badge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Input } from "@/components/base/input";
import { Label } from "@/components/base/label";
import { getGradeFromScore } from "@/lib/utils/scoring";
import { toast } from "sonner";
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    MapPin,
    Save,
    Star,
    Upload,
    User,
    Users,
} from "lucide-react";
import { toConsultation } from "./demo-adapters";
import { DemoPdfDownloadButton } from "./demo-pdf-generator";
import { DocumentDetailLayout } from "@/components/layout/document-detail-layout";
import { ProposalOrThesisInfoCardClient } from "@/components/shared/proposal-or-thesis-info-card-client";
import { LecturersInfoCardList, type LecturerDisplayData } from "@/components/shared/lecturers-info-card-list";
import { SharedPdfPreview } from "@/components/shared/shared-pdf-preview";

// ── Consultation Detail ───────────────────────────────────────────────────────

export function DemoConsultationDetailView({ id }: { id: string }) {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const found = demo.state.consultations.find((c) => c.id === id);
    if (!found) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
                <h2 className="text-xl font-bold">Konsultasi Tidak Ditemukan</h2>
                <p className="text-sm text-muted-foreground">
                    Data konsultasi simulasi tidak ditemukan di sesi ini.
                </p>
                <Button asChild variant="outline">
                    <Link href="/dashboard">Kembali ke Dashboard</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <main className="flex-1 container mx-auto max-w-7xl px-4 sm:px-6 py-8">
                <ConsultationDetailView
                    consultation={toConsultation(found)}
                    currentUserRole="student"
                    isOwnerStudent={true}
                    isOwnerLecturer={false}
                    onSaveStudentNotes={(notes) => demo.updateConsultationNotes(found.id, notes)}
                    onGetQrToken={async () => `demo-qr-${found.id}`}
                />
            </main>
        </div>
    );
}

// ── Seminar / Sidang Detail ───────────────────────────────────────────────────

export function DemoSeminarDetailView({
    type,
}: {
    type: "proposal" | "hasil" | "pendadaran";
}) {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const { state } = demo;
    const seminar =
        type === "proposal"
            ? state.seminar_proposal
            : type === "hasil"
            ? state.seminar_hasil
            : state.pendadaran;

    const titleLabel =
        type === "proposal"
            ? "Seminar Proposal"
            : type === "hasil"
            ? "Seminar Hasil"
            : "Sidang Skripsi";

    if (!seminar) {
        return (
            <div className="container mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
                <h2 className="text-xl font-bold">{titleLabel} Belum Diajukan</h2>
                <p className="text-sm text-muted-foreground">
                    Silakan ajukan permohonan {titleLabel} melalui Dashboard terlebih dahulu.
                </p>
                <Button asChild variant="outline">
                    <Link href="/dashboard">Kembali ke Dashboard</Link>
                </Button>
            </div>
        );
    }

    const grade = seminar.score !== null ? getGradeFromScore(seminar.score) : null;

    return (
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
                <Button asChild variant="ghost" size="sm" className="gap-1.5">
                    <Link href="/dashboard">
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Dashboard
                    </Link>
                </Button>
                <Badge variant="outline" className="uppercase tracking-wider text-xs font-bold">
                    {seminar.status.replace(/_/g, " ")}
                </Badge>
            </div>

            <GradientCard variant={type === "proposal" ? "seminar-proposal" : type === "hasil" ? "seminar-hasil" : "sidang-skripsi"}>
                <GradientCardHeader variant={type === "proposal" ? "seminar-proposal" : type === "hasil" ? "seminar-hasil" : "sidang-skripsi"}>
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <GradientCardTitle>Detail {titleLabel}</GradientCardTitle>
                            <GradientCardDescription>
                                Informasi pelaksanaan dan status persetujuan (Mode Tester)
                            </GradientCardDescription>
                        </div>
                    </div>
                </GradientCardHeader>

                <div className="p-6 space-y-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-bold">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{state.student_name}</span>
                            <span className="text-muted-foreground font-normal">({state.student_nim})</span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <BookOpen className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{state.thesis.title || "Judul belum ditentukan"}</span>
                        </div>
                    </div>

                    {seminar.scheduled_date && (
                        <div className="p-4 rounded-xl bg-primary/5 border border-primary/15 grid sm:grid-cols-3 gap-3 text-xs">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-primary shrink-0" />
                                <span className="font-semibold">
                                    {new Date(seminar.scheduled_date).toLocaleDateString("id-ID", {
                                        weekday: "long",
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                                <span>
                                    {new Date(seminar.scheduled_date).toLocaleTimeString("id-ID", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}{" "}
                                    WITA
                                </span>
                            </div>
                            {seminar.venue && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                                    <span>{seminar.venue}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {seminar.score !== null && (
                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                                <Star className="h-4 w-4" />
                                <span>Nilai Akhir {titleLabel}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                                    {seminar.score}
                                </span>
                                {grade && (
                                    <Badge className="bg-emerald-600 text-white">Grade {grade}</Badge>
                                )}
                            </div>
                        </div>
                    )}

                    {seminar.approvals.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="text-sm font-bold flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                Status Persetujuan
                            </h3>
                            <ApprovalStatusList
                                approvals={seminar.approvals}
                                includeStaffNode={true}
                                staffStatus={
                                    seminar.status === "pending_schedule"
                                        ? "pending"
                                        : ["approved", "pass", "fail"].includes(seminar.status)
                                        ? "approved"
                                        : "scheduled"
                                }
                            />
                        </div>
                    )}

                    {/* Tombol unduh surat persetujuan — muncul setelah semua dosen menyetujui */}
                    {(seminar.status === "approved" ||
                        seminar.status === "pass" ||
                        seminar.status === "fail") && (
                        <div className="flex justify-end">
                            <DemoPdfDownloadButton
                                type={
                                    type === "proposal"
                                        ? "sempro"
                                        : type === "hasil"
                                        ? "semhas"
                                        : "pendadaran"
                                }
                                variant="outline"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <Users className="h-4 w-4 text-primary" />
                            Dosen Pembimbing &amp; Penguji
                        </h3>
                        <div className="grid sm:grid-cols-3 gap-3">
                            {state.lecturers.map((l) => (
                                <div key={l.nip} className="p-3 rounded-xl border bg-card text-xs space-y-1">
                                    <p className="font-bold truncate">{l.name}</p>
                                    <p className="text-muted-foreground capitalize">
                                        {l.role === "supervisor" ? `Pembimbing ${l.position}` : `Penguji ${l.position}`}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </GradientCard>
        </div>
    );
}

// ── Skripsi / Proposal Detail ─────────────────────────────────────────────────

export function DemoSkripsiDetailView() {
    const demo = useDemo();
    const thesis = demo?.state.thesis;

    if (!demo?.isActive || !thesis) return null;

    const { state } = demo;
    const isProposalStage =
        thesis.progress === "pengajuan_proposal" || thesis.progress === "seminar_proposal";
    const isProposalEditable =
        thesis.proposal_approval_status === "unrequested" ||
        thesis.proposal_approval_status === "rejected";

    const getStageVariant = (progress: string) => {
        switch (progress) {
            case "lulus":
                return "lulus" as const;
            case "pendadaran":
                return "sidang-skripsi" as const;
            case "seminar_hasil":
            case "penelitian":
                return "seminar-hasil" as const;
            case "seminar_proposal":
                return "seminar-proposal" as const;
            case "pengajuan_proposal":
            default:
                return "pengajuan-proposal" as const;
        }
    };

    const variant = getStageVariant(thesis.progress);
    const documentType = isProposalStage ? "proposal" : "thesis";
    const documentUrl = isProposalStage ? thesis.proposal_url : thesis.thesis_url;
    const documentTitle = isProposalStage ? "Preview Dokumen Proposal" : "Preview Dokumen Skripsi";
    const emptyMsg = isProposalStage
        ? "Belum ada file proposal yang diupload"
        : "Belum ada file skripsi yang diupload";
    const isUploadAllowed = isProposalStage ? isProposalEditable : true;

    const handleLocalUpload = async (formData: FormData) => {
        const file = formData.get("file");
        if (!(file instanceof File)) {
            return { error: "File tidak ditemukan" };
        }
        const objectUrl = URL.createObjectURL(file);
        if (isProposalStage) {
            demo.updateThesis({ proposal_url: objectUrl });
        } else {
            demo.updateThesis({ thesis_url: objectUrl });
        }
        return { success: true };
    };

    const lecturers: LecturerDisplayData[] = state.lecturers.map((l) => ({
        nip: l.nip,
        name: l.name,
        image: l.image,
        roleLabel: l.role === "supervisor" ? `Pembimbing ${l.position}` : `Penguji ${l.position}`,
        originalData: l,
    }));

    return (
        <DocumentDetailLayout
            breadcrumbs={[
                { label: "Skripsi", href: "/skripsi" },
                { label: thesis.title || (isProposalStage ? "Detail Proposal" : "Detail Skripsi") },
            ]}
            title={thesis.title || (isProposalStage ? "Detail Proposal" : "Detail Skripsi")}
            subtitle={isProposalStage ? "Pengajuan Proposal" : "Skripsi"}
            leftNode={
                <>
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
                                    {state.student_image ? (
                                        <img
                                            src={state.student_image}
                                            alt={state.student_name || "Mahasiswa"}
                                            className="w-10 h-10 rounded-full object-cover shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shadow-sm">
                                            {state.student_name ? state.student_name.charAt(0) : "?"}
                                        </div>
                                    )}
                                    <p className="font-medium text-foreground">{state.student_name}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">NIM</p>
                                <p className="font-medium text-foreground">{state.student_nim}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Angkatan</p>
                                <p className="font-medium text-foreground">{state.generation_year || "-"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Progress Saat Ini</p>
                                <div className="mt-1">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary capitalize">
                                        {thesis.progress.replace(/_/g, " ")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </GradientCard>

                    <ProposalOrThesisInfoCardClient
                        documentData={{
                            id: thesis.id,
                            nim: state.student_nim,
                            title: thesis.title,
                            research_type: thesis.research_type,
                            research_method: thesis.research_method,
                            updated_at: thesis.updated_at,
                        }}
                        type={documentType}
                        isEditable={isProposalStage ? isProposalEditable : true}
                        variant={variant}
                        onSaveDemo={(patch) => demo.updateThesis(patch)}
                        footerNode={
                            isProposalStage && thesis.proposal_approval_status === "approved" ? (
                                <DemoPdfDownloadButton
                                    type="proposal"
                                    label="Lihat Surat Persetujuan Proposal"
                                    variant="outline"
                                    className="w-full h-10 rounded-xl font-bold text-xs gap-2 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary/90 cursor-pointer"
                                />
                            ) : undefined
                        }
                    />

                    <LecturersInfoCardList lecturers={lecturers} variant={variant} hideIcon={true} />
                </>
            }
            rightNode={
                <SharedPdfPreview
                    title={documentTitle}
                    url={documentUrl}
                    isUploadable={isUploadAllowed}
                    uploadAction={handleLocalUpload}
                    thesisId={thesis.id}
                    isOwner={true}
                    emptyMessage={emptyMsg}
                    variant={variant}
                    subtitle={documentUrl ? "Terakhir diupload" : undefined}
                />
            }
        />
    );
}
