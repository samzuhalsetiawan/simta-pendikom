"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/provider/demo-provider";
import { ConsultationDetailView } from "@/app/(main)/konsultasi/[id]/_components/consultation-detail-view";
import { ApprovalStatusList } from "@/app/(main)/dashboard/_components/shared/approval-status-list";
import { GradientCard, GradientCardHeader, GradientCardTitle, GradientCardDescription } from "@/components/shared/gradient-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/base/avatar";
import { Badge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Input } from "@/components/base/input";
import { Label } from "@/components/base/label";
import { getGradeFromScore } from "@/lib/utils/scoring";
import { toast } from "sonner";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText,
    Home,
    MapPin,
    Save,
    Search,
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

    const listHref =
        type === "proposal"
            ? "/seminar-proposal"
            : type === "hasil"
            ? "/seminar-hasil"
            : "/sidang-skripsi";

    const approvalHref =
        type === "proposal"
            ? `/persetujuan-seminar-proposal/${seminar?.id}`
            : type === "hasil"
            ? `/persetujuan-seminar-hasil/${seminar?.id}`
            : `/persetujuan-sidang-skripsi/${seminar?.id}`;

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

    const formatDateTime = (isoString: string | null) => {
        if (!isoString) return "Belum dijadwalkan";
        const d = new Date(isoString);
        return new Intl.DateTimeFormat("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZoneName: "short",
        }).format(d);
    };

    const grade = seminar.score !== null && seminar.score !== undefined ? getGradeFromScore(seminar.score) : null;

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-500">
            <main className="container mx-auto max-w-5xl px-4 py-6 sm:px-8 space-y-6">
                {/* Header & Breadcrumbs */}
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Link href="/" className="flex items-center gap-1 hover:text-foreground transition-colors">
                        <Home className="h-3.5 w-3.5" />
                        <span>Home</span>
                    </Link>
                    <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                    <Link href={listHref} className="hover:text-foreground transition-colors">
                        <span>{titleLabel}</span>
                    </Link>
                    <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                    <span className="text-foreground font-bold truncate max-w-[400px]">
                        {state.thesis.title || "Judul Belum Ditentukan"}
                    </span>
                </div>

                {/* Top Section: Proposal/Seminar Info & Skor Keseluruhan */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                    {/* Left Card (2 Spans): Info Mahasiswa & Judul */}
                    <GradientCard className="md:col-span-2 h-full">
                        <GradientCardHeader>
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                    <BookOpen className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <GradientCardTitle>
                                        Informasi {type === "proposal" ? "Proposal" : type === "hasil" ? "Skripsi" : "Skripsi"}
                                    </GradientCardTitle>
                                    <GradientCardDescription>
                                        Detail mahasiswa dan judul {type === "proposal" ? "proposal skripsi" : "skripsi"}.
                                    </GradientCardDescription>
                                </div>
                            </div>
                        </GradientCardHeader>
                        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6 flex-1">
                            <div className="flex flex-col sm:flex-row gap-6 items-start">
                                {/* Student Photo */}
                                <Avatar className="h-32 w-32 sm:h-36 sm:w-36 rounded-2xl shrink-0 border border-border/50 shadow-sm">
                                    <AvatarImage src={state.student_image || "/default_user_photo.png"} className="object-cover rounded-2xl" />
                                    <AvatarFallback className="bg-primary/10 text-4xl font-extrabold text-primary rounded-2xl">
                                        {state.student_name?.[0] || "?"}
                                    </AvatarFallback>
                                </Avatar>

                                {/* Details */}
                                <div className="space-y-2 min-w-0 flex-1">
                                    <h1 className="text-xl sm:text-2xl font-heading font-bold text-foreground leading-snug">
                                        {state.thesis.title || "Judul Belum Ditentukan"}
                                    </h1>

                                    <p className="text-sm font-medium text-muted-foreground pt-1">
                                        oleh <span className="font-bold text-foreground">{state.student_name}</span>
                                    </p>
                                    <p className="text-xs text-muted-foreground font-mono">
                                        NIM. {state.student_nim}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Angkatan {state.generation_year || "2023"}
                                    </p>
                                    <p className="text-xs text-muted-foreground pt-1">
                                        Pendidikan Komputer<br />
                                        Fakultas Keguruan dan Ilmu Pendidikan<br />
                                        Universitas Mulawarman
                                    </p>
                                </div>
                            </div>
                        </div>
                    </GradientCard>

                    {/* Right Card (1 Span): Skor Keseluruhan */}
                    <GradientCard className="md:col-span-1 h-full">
                        <GradientCardHeader>
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                    <Star className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <GradientCardTitle>Penilaian</GradientCardTitle>
                                    <GradientCardDescription>Skor keseluruhan seminar.</GradientCardDescription>
                                </div>
                            </div>
                        </GradientCardHeader>
                        <div className="p-6 sm:p-8 flex flex-col justify-center items-center text-center space-y-6 flex-1">
                            <div className="space-y-4 my-auto w-full">
                                <span className="text-sm font-bold text-muted-foreground tracking-wide">
                                    Skor Keseluruhan
                                </span>
                                <div className="text-6xl sm:text-7xl font-extrabold tracking-tight py-2 flex flex-col items-center justify-center gap-3">
                                    {grade ? (
                                        <span className="text-primary">{grade}</span>
                                    ) : (
                                        <span className="text-muted-foreground">-</span>
                                    )}

                                    <div className="flex flex-wrap justify-center items-center gap-2 mt-1">
                                        {seminar.score !== null && seminar.score !== undefined && (
                                            <div className="text-xs font-medium px-4 py-1.5 rounded-full border border-border/80 bg-background shadow-sm text-muted-foreground tracking-wide">
                                                Skor Nominal: {seminar.score}
                                            </div>
                                        )}
                                        {seminar.status === "pass" ? (
                                            <div className="text-xs font-medium px-4 py-1.5 rounded-full border border-emerald-500/40 bg-background shadow-sm text-emerald-600 dark:text-emerald-400 tracking-wide">
                                                Lulus
                                            </div>
                                        ) : seminar.status === "fail" ? (
                                            <div className="text-xs font-medium px-4 py-1.5 rounded-full border border-rose-500/40 bg-background shadow-sm text-rose-600 dark:text-rose-400 tracking-wide">
                                                Gagal
                                            </div>
                                        ) : (
                                            <div className="text-xs font-medium px-4 py-1.5 rounded-full border border-muted-foreground/30 bg-background shadow-sm text-muted-foreground tracking-wide">
                                                Belum Selesai
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </GradientCard>
                </div>

                {/* Middle Section: Lihat Detail, Tempat & Waktu, dan Penilaian Dosen */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Left Column */}
                    <div className="space-y-6">
                        {/* Aksi Cepat / Lihat Detail */}
                        <GradientCard>
                            <GradientCardHeader>
                                <div className="flex items-start gap-3">
                                    <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                        <Search className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <GradientCardTitle>Lihat Detail</GradientCardTitle>
                                        <GradientCardDescription>Tautan cepat informasi seminar.</GradientCardDescription>
                                    </div>
                                </div>
                            </GradientCardHeader>
                            <div className="p-5 grid gap-3">
                                {/* 1. Proposal / Skripsi */}
                                <Link href={`/skripsi/${state.thesis.id}`} className="block outline-none group">
                                    <div className="w-full h-12 flex items-center gap-3 px-3 bg-muted/30 hover:bg-muted text-foreground border border-border/50 shadow-sm rounded-xl transition-all cursor-pointer">
                                        <div className="p-1.5 rounded-lg group-hover:scale-110 transition-transform bg-primary/10 text-primary">
                                            <BookOpen className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <span className="text-xs font-bold block truncate">
                                                {type === "proposal" ? "Proposal" : "Skripsi"}
                                            </span>
                                        </div>
                                        <ArrowRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
                                    </div>
                                </Link>

                                {/* 2. Surat Persetujuan */}
                                {(seminar.status === "approved" || seminar.status === "pass" || seminar.status === "fail") && (
                                    <Link href={approvalHref} className="block outline-none group">
                                        <div className="w-full h-12 flex items-center gap-3 px-3 bg-muted/30 hover:bg-muted text-foreground border border-border/50 shadow-sm rounded-xl transition-all cursor-pointer">
                                            <div className="p-1.5 rounded-lg group-hover:scale-110 transition-transform bg-amber-500/10 text-amber-500">
                                                <FileText className="h-4 w-4" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-bold block truncate">
                                                    Surat Persetujuan {titleLabel}
                                                </span>
                                            </div>
                                            <ArrowRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-amber-500 group-hover:translate-x-1 transition-all shrink-0" />
                                        </div>
                                    </Link>
                                )}

                                {/* 3. Profile Mahasiswa */}
                                <Link href={`/mahasiswa/${state.student_nim}`} className="block outline-none group">
                                    <div className="w-full h-12 flex items-center gap-3 px-3 bg-muted/30 hover:bg-muted text-foreground border border-border/50 shadow-sm rounded-xl transition-all cursor-pointer">
                                        <div className="p-1.5 rounded-lg group-hover:scale-110 transition-transform bg-blue-500/10 text-blue-500">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <span className="text-xs font-bold block truncate">Profile Mahasiswa</span>
                                        </div>
                                        <ArrowRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 group-hover:text-blue-500 group-hover:translate-x-1 transition-all shrink-0" />
                                    </div>
                                </Link>
                            </div>
                        </GradientCard>

                        {/* Tempat dan Waktu Pelaksanaan */}
                        <GradientCard>
                            <GradientCardHeader>
                                <div className="flex items-start gap-3">
                                    <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                        <MapPin className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <GradientCardTitle>Tempat & Waktu</GradientCardTitle>
                                        <GradientCardDescription>Jadwal pelaksanaan {titleLabel.toLowerCase()}.</GradientCardDescription>
                                    </div>
                                </div>
                            </GradientCardHeader>
                            <div className="p-5 space-y-5">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3.5">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Clock className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground">Waktu Pelaksanaan</span>
                                            <p className="mt-0.5 text-sm font-bold text-foreground">
                                                {formatDateTime(seminar.scheduled_date)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3.5">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
                                            <MapPin className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <span className="text-xs font-medium text-muted-foreground">Ruangan / Tempat</span>
                                            <p className="mt-0.5 text-sm font-bold text-foreground">
                                                {seminar.venue || "Belum ditentukan / Daring"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {seminar.rejection_reason && (
                                    <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-600 dark:text-rose-400 mt-4">
                                        <strong className="font-bold">Catatan / Alasan Penolakan:</strong> {seminar.rejection_reason}
                                    </div>
                                )}
                            </div>
                        </GradientCard>
                    </div>

                    {/* Right Column: Penilaian Dosen */}
                    <GradientCard className="h-full">
                        <GradientCardHeader>
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                    <FileText className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <GradientCardTitle>Penilaian Dosen</GradientCardTitle>
                                    <GradientCardDescription>Rekapitulasi nilai dari dosen pembimbing dan penguji.</GradientCardDescription>
                                </div>
                            </div>
                        </GradientCardHeader>
                        <div className="p-5 space-y-4 divide-y divide-border/30">
                            {state.lecturers.map((lec) => {
                                const hasScore = (seminar.status === "pass" || seminar.status === "fail") && seminar.score !== null && seminar.score !== undefined;
                                return (
                                    <div key={lec.nip} className="pt-4 pb-1 first:pt-1 flex items-start justify-between gap-3">
                                        <div className="flex gap-3.5 min-w-0 items-center">
                                            <Avatar className="h-10 w-10 border border-border/60 shadow-sm shrink-0">
                                                <AvatarImage src={lec.image || ""} alt={lec.name} className="object-cover" />
                                                <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                                                    {lec.name.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="space-y-1 min-w-0">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    {lec.role === "supervisor" ? `Pembimbing ${lec.position}` : `Penguji ${lec.position}`}
                                                </span>
                                                <p className="text-xs font-bold text-foreground truncate">{lec.name}</p>
                                                <p className="text-[11px] font-mono text-muted-foreground">{lec.nip}</p>
                                            </div>
                                        </div>

                                        <div className="shrink-0 flex flex-col items-end justify-center h-10 gap-1">
                                            {hasScore && grade ? (
                                                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-1">
                                                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                                        Nilai: {seminar.score}
                                                    </span>
                                                    <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 border-l border-emerald-500/30 pl-2">
                                                        {grade}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 bg-muted/50 rounded-lg px-2.5 py-1">
                                                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-muted-foreground font-bold text-xs">Belum Menilai</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </GradientCard>
                </div>

                {/* Bottom Section: Penonton Seminar */}
                <GradientCard>
                    <GradientCardHeader>
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                                    <Users className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                    <GradientCardTitle>Penonton Seminar</GradientCardTitle>
                                    <GradientCardDescription>Daftar mahasiswa yang hadir.</GradientCardDescription>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap justify-end">
                                <Badge variant="outline" className="bg-primary/10 text-primary border-transparent font-bold">
                                    {seminar.spectators_count || 0} Hadir / Terdaftar
                                </Badge>
                            </div>
                        </div>
                    </GradientCardHeader>
                    <div className="p-5 space-y-5">
                        <p className="text-xs text-muted-foreground py-4 text-center bg-muted/20 rounded-xl border border-dashed border-border/50">
                            Belum ada penonton yang terdaftar untuk {titleLabel.toLowerCase()} ini.
                        </p>
                    </div>
                </GradientCard>
            </main>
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
