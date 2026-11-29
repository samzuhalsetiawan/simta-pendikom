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

    const [title, setTitle] = useState(thesis?.title || "");
    const [researchType, setResearchType] = useState(thesis?.research_type || "");
    const [researchMethod, setResearchMethod] = useState(thesis?.research_method || "");
    const [researchLocation, setResearchLocation] = useState(thesis?.research_location || "");
    const [fileName, setFileName] = useState<string | null>(null);

    if (!demo?.isActive || !thesis) return null;

    const isProposalEditable =
        thesis.proposal_approval_status === "unrequested" ||
        thesis.proposal_approval_status === "rejected";

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        demo.updateThesis({
            title: title.trim() || thesis.title,
            research_type: researchType.trim() || thesis.research_type,
            research_method: researchMethod.trim() || thesis.research_method,
            research_location: researchLocation.trim() || thesis.research_location,
        });
        toast.success("Data proposal/skripsi lokal berhasil diperbarui!");
    };

    const handleLocalPdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        setFileName(file.name);
        if (thesis.progress === "pengajuan_proposal" || thesis.progress === "seminar_proposal") {
            demo.updateThesis({ proposal_url: objectUrl });
        } else {
            demo.updateThesis({ thesis_url: objectUrl });
        }
        toast.success(`File "${file.name}" dimuat secara lokal (tanpa upload server).`);
    };

    return (
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
            <Button asChild variant="ghost" size="sm" className="gap-1.5">
                <Link href="/dashboard">
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Dashboard
                </Link>
            </Button>

            <GradientCard variant="pengajuan-proposal">
                <GradientCardHeader variant="pengajuan-proposal">
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <GradientCardTitle>Detail Proposal &amp; Skripsi (Mode Tester)</GradientCardTitle>
                            <GradientCardDescription>
                                Perubahan disimpan di sessionStorage browser dan otomatis hilang saat tab ditutup.
                            </GradientCardDescription>
                        </div>
                    </div>
                </GradientCardHeader>

                <form onSubmit={handleSave} className="p-6 space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="demo-title">Judul Proposal / Skripsi</Label>
                        <Input
                            id="demo-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            disabled={!isProposalEditable && thesis.progress === "pengajuan_proposal"}
                        />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="demo-type">Jenis Penelitian</Label>
                            <Input
                                id="demo-type"
                                value={researchType}
                                onChange={(e) => setResearchType(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="demo-method">Metode Penelitian</Label>
                            <Input
                                id="demo-method"
                                value={researchMethod}
                                onChange={(e) => setResearchMethod(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="demo-location">Lokasi Penelitian</Label>
                        <Input
                            id="demo-location"
                            value={researchLocation}
                            onChange={(e) => setResearchLocation(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label htmlFor="demo-pdf">Upload Draf PDF Lokal (Simulasi)</Label>
                        <div className="flex items-center gap-3 flex-wrap">
                            <label
                                htmlFor="demo-pdf"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border bg-card hover:bg-muted cursor-pointer text-xs font-semibold"
                            >
                                <Upload className="h-4 w-4 text-primary" />
                                Pilih File PDF Lokal
                            </label>
                            <input
                                id="demo-pdf"
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={handleLocalPdfChange}
                            />
                            <span className="text-xs text-muted-foreground">
                                {fileName || thesis.proposal_url || "Belum ada file"}
                            </span>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button type="submit" className="gap-2">
                            <Save className="h-4 w-4" />
                            Simpan Perubahan Lokal
                        </Button>
                    </div>
                </form>

                {/* Tombol unduh surat persetujuan proposal — muncul setelah disetujui */}
                {thesis.proposal_approval_status === "approved" && (
                    <div className="flex justify-end px-6 pb-6">
                        <DemoPdfDownloadButton type="proposal" />
                    </div>
                )}
            </GradientCard>
        </div>
    );
}
