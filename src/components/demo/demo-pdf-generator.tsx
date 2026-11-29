"use client";

/**
 * DemoPdfDownloadButton
 * ---------------------
 * Generates a PDF in the browser using @react-pdf/renderer and opens it in a
 * new tab. All data comes from DemoState (sessionStorage) — no server call.
 *
 * Uses dynamic import at call-time (not module-level) to avoid SSR issues with
 * @react-pdf/renderer's dependency on browser Canvas APIs.
 */

import React, { useState } from "react";
import { Button } from "@/components/base/button";
import { FileDown, Loader2 } from "lucide-react";
import { useDemo, type DemoSeminar } from "@/components/provider/demo-provider";
import { DEMO_LECTURERS } from "@/lib/constants/tester";
import { toast } from "sonner";

// ── Types ────────────────────────────────────────────────────────────────────

export type DemoPdfType = "proposal" | "sempro" | "semhas" | "pendadaran";

interface Props {
    type: DemoPdfType;
    label?: string;
    variant?: React.ComponentProps<typeof Button>["variant"];
    className?: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Build a LecturerSignatureData[] from DEMO_LECTURERS for a given role. */
function buildLecturerList(role: "supervisor" | "examiner") {
    return DEMO_LECTURERS.filter((l) => l.role === role).map((l) => ({
        name: l.name,
        nip: l.nip,
        role: l.role,
        position: l.position,
        approvalStatus: "approved" as const,
        signatureBuffer: null,
    }));
}

function getSeminarDate(seminar: DemoSeminar | null): string {
    if (!seminar?.scheduled_date) return new Date().toISOString();
    return seminar.scheduled_date;
}

function getSeminarVenue(seminar: DemoSeminar | null): string {
    return seminar?.venue ?? "Ruang Seminar FKIP Unmul";
}

// ── Component ────────────────────────────────────────────────────────────────

export function DemoPdfDownloadButton({ type, label, variant = "outline", className }: Props) {
    const demo = useDemo();
    const [loading, setLoading] = useState(false);

    if (!demo?.isActive) return null;

    const { state } = demo;

    const defaultLabels: Record<DemoPdfType, string> = {
        proposal: "Unduh Surat Persetujuan Proposal",
        sempro: "Unduh Surat Persetujuan Sempro",
        semhas: "Unduh Surat Persetujuan Semhas",
        pendadaran: "Unduh Surat Persetujuan Sidang",
    };

    const handleDownload = async () => {
        setLoading(true);
        try {
            // Dynamic import — avoids SSR crash from canvas/node-canvas deps
            const { pdf } = await import("@react-pdf/renderer");

            let pdfElement: React.ReactElement;

            const studentName = state.student_name || "Mahasiswa Tester";
            const studentNim = state.student_nim || "0000000000";
            const programStudi = "Pendidikan Ilmu Komputer";
            const thesisTitle = state.thesis.title || "Judul Skripsi (Simulasi)";

            if (type === "proposal") {
                const { default: SuratPersetujuanProposal } = await import(
                    "@/components/pdf/surat-persetujuan-proposal"
                );
                pdfElement = (
                    <SuratPersetujuanProposal
                        data={{
                            studentName,
                            studentNim,
                            programStudi,
                            thesisTitle,
                            supervisors: DEMO_LECTURERS.filter((l) => l.role === "supervisor").map((l) => ({
                                name: l.name,
                                nip: l.nip,
                                signatureBuffer: null,
                            })),
                            ketuaJurusan: {
                                name: "Dr. H. Mukhlis, M.Pd.",
                                nip: "196512051991031002",
                                signatureBuffer: null,
                            },
                            koordinatorProdi: {
                                name: "Heru Suhartanto, S.Kom., M.Cs.",
                                nip: "197506102005011002",
                                signatureBuffer: null,
                            },
                        }}
                    />
                );
            } else if (type === "sempro") {
                const { default: SuratPersetujuanSeminarProposal } = await import(
                    "@/components/pdf/surat-persetujuan-seminar-proposal"
                );
                pdfElement = (
                    <SuratPersetujuanSeminarProposal
                        data={{
                            studentName,
                            studentNim,
                            programStudi,
                            thesisTitle,
                            proposedDate: getSeminarDate(state.seminar_proposal),
                            venue: getSeminarVenue(state.seminar_proposal),
                            supervisors: buildLecturerList("supervisor"),
                            examiners: buildLecturerList("examiner"),
                        }}
                    />
                );
            } else if (type === "semhas") {
                const { default: SuratPersetujuanSeminarHasil } = await import(
                    "@/components/pdf/surat-persetujuan-seminar-hasil"
                );
                pdfElement = (
                    <SuratPersetujuanSeminarHasil
                        data={{
                            studentName,
                            studentNim,
                            programStudi,
                            thesisTitle,
                            proposedDate: getSeminarDate(state.seminar_hasil),
                            venue: getSeminarVenue(state.seminar_hasil),
                            supervisors: buildLecturerList("supervisor"),
                            examiners: buildLecturerList("examiner"),
                        }}
                    />
                );
            } else {
                // pendadaran
                const { SuratPersetujuanPendadaran } = await import(
                    "@/components/pdf/surat-persetujuan-sidang-skripsi"
                );
                pdfElement = (
                    <SuratPersetujuanPendadaran
                        data={{
                            studentName,
                            studentNim,
                            programStudi,
                            thesisTitle,
                            proposedDate: getSeminarDate(state.pendadaran),
                            venue: getSeminarVenue(state.pendadaran),
                            supervisors: buildLecturerList("supervisor"),
                            examiners: buildLecturerList("examiner"),
                        }}
                    />
                );
            }

            const blob = await pdf(pdfElement).toBlob();
            const url = URL.createObjectURL(blob);
            window.open(url, "_blank");
            // Revoke after a short delay so the new tab has time to load it
            setTimeout(() => URL.revokeObjectURL(url), 30_000);

            toast.success("PDF berhasil dibuat. Membuka di tab baru...");
        } catch (err) {
            console.error("[DemoPdfDownloadButton] error:", err);
            toast.error("Gagal membuat PDF. Lihat console untuk detail.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant={variant}
            className={className}
            onClick={handleDownload}
            disabled={loading}
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
                <FileDown className="h-4 w-4 mr-2" />
            )}
            {label ?? defaultLabels[type]}
        </Button>
    );
}
