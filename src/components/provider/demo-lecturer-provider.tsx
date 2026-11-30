"use client";

/**
 * DemoLecturerProvider — Tester Mode State Engine untuk Dosen
 *
 * Menyimpan seluruh progres simulasi dosen di sessionStorage.
 * - Otomatis hilang saat tab ditutup.
 * - Data awal (seed) diambil dari DB via layout.tsx (read-only), lalu
 *   seluruh mutasi (approve/reject/jadwal/nilai) hanya disimpan lokal.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    DEMO_LEC_CONS_REQUESTED_ID,
    DEMO_LEC_CONS_SCHEDULED_ID,
    DEMO_LEC_PENDADARAN_ID,
    DEMO_LEC_PROPOSAL_APPROVAL_ID,
    DEMO_LEC_PROPOSAL_THESIS_ID,
    DEMO_LEC_SEMHAS_ID,
    DEMO_LEC_SEMPRO_ID,
    DEMO_LEC_STUDENT_A,
    DEMO_LEC_STUDENT_B,
} from "@/lib/constants/tester";
import type { StudentThesisData, PipelineStats, InactiveStudent, UpcomingAgendaGroup } from "@/lib/dal/lecturer";
import type { Consultation } from "@/lib/dal/consultation";

// ─── Types ───────────────────────────────────────────────────────────────────

export type LecturerProposalApprovalTask = {
    approval_id: number;
    proposal_id: string;      // thesis_id (UUID string)
    approval_status: "pending" | "approved" | "rejected";
    title: string | null;
    student_name: string;
    student_nim: string;
    student_image: string | null;
    created_at: string;
};

export type LecturerSeminarApprovalTask = {
    approval_id: number;
    seminar_id: string;
    type: "seminar_proposal" | "seminar_hasil" | "pendadaran";
    status: "pending" | "approved" | "rejected";
    student_name: string;
    student_nim: string;
    thesis_title: string | null;
    created_at: string;
};

/** Peta skor lokal per seminarId */
export type SeminarScoreMap = Record<string, number>;

export type DemoLecturerState = {
    lecturer_nip: string;
    lecturer_name: string;
    lecturer_image: string | null;
    supervised_students: StudentThesisData[];
    examined_students: StudentThesisData[];
    pipeline_stats: PipelineStats;
    examined_pipeline_stats: PipelineStats;
    inactive_students: InactiveStudent[];
    upcoming_agendas: UpcomingAgendaGroup[];
    proposal_approvals: LecturerProposalApprovalTask[];
    seminar_approvals: LecturerSeminarApprovalTask[];
    consultations: Consultation[];
    seminar_scores: SeminarScoreMap;
};

type DemoLecturerContextValue = {
    isActive: boolean;
    state: DemoLecturerState;
    respondProposalApproval: (
        proposalId: string,
        approvalId: number,
        status: "approved" | "rejected",
        reason?: string
    ) => void;
    respondSeminarApproval: (
        seminarId: string,
        type: LecturerSeminarApprovalTask["type"],
        status: "approved" | "rejected",
        reason?: string
    ) => void;
    scheduleConsultationDemo: (id: string, dateTime: string, venue: string) => void;
    rejectConsultationDemo: (id: string, reason: string) => void;
    completeConsultationDemo: (id: string, attended: boolean) => void;
    submitSeminarScoreDemo: (seminarId: string, score: number) => void;
    resetDemo: () => void;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "simta_tester_lecturer_state_v1";

const EMPTY_PIPELINE: PipelineStats = {
    pengajuan_proposal: 0,
    seminar_proposal: 0,
    penelitian: 0,
    seminar_hasil: 0,
    pendadaran: 0,
    lulus: 0,
};

/** Build simulasi task pending agar dosen tester selalu punya sesuatu untuk diuji. */
function buildSimulatedTasks(): {
    proposalTasks: LecturerProposalApprovalTask[];
    seminarTasks: LecturerSeminarApprovalTask[];
    consultationTasks: Consultation[];
} {
    const now = new Date().toISOString();
    const yesterday = new Date(Date.now() - 86400000).toISOString();

    const proposalTasks: LecturerProposalApprovalTask[] = [
        {
            approval_id: DEMO_LEC_PROPOSAL_APPROVAL_ID,
            proposal_id: DEMO_LEC_PROPOSAL_THESIS_ID,
            approval_status: "pending",
            title: DEMO_LEC_STUDENT_A.thesis_title,
            student_name: DEMO_LEC_STUDENT_A.name,
            student_nim: DEMO_LEC_STUDENT_A.nim,
            student_image: null,
            created_at: yesterday,
        },
    ];

    const seminarTasks: LecturerSeminarApprovalTask[] = [
        {
            approval_id: DEMO_LEC_PROPOSAL_APPROVAL_ID + 1,
            seminar_id: DEMO_LEC_SEMPRO_ID,
            type: "seminar_proposal",
            status: "pending",
            student_name: DEMO_LEC_STUDENT_B.name,
            student_nim: DEMO_LEC_STUDENT_B.nim,
            thesis_title: DEMO_LEC_STUDENT_B.thesis_title,
            created_at: now,
        },
    ];

    const consultationTasks: Consultation[] = [
        {
            id: DEMO_LEC_CONS_REQUESTED_ID,
            lecturer_nip: "",
            student_nim: DEMO_LEC_STUDENT_A.nim,
            consultation_date: null,
            status: "requested",
            venue: null,
            student_notes: "Mohon bimbingan untuk revisi BAB 2 dan kerangka metodologi.",
            reject_reason: null,
            student_name: DEMO_LEC_STUDENT_A.name,
            lecturer_name: "",
            student_image: null,
            lecturer_image: null,
            thesis_title: DEMO_LEC_STUDENT_A.thesis_title,
            is_thesis: true,
            lecturer_role: "supervisor",
            created_at: yesterday,
            updated_at: yesterday,
            current_qr_token: null,
        },
        {
            id: DEMO_LEC_CONS_SCHEDULED_ID,
            lecturer_nip: "",
            student_nim: DEMO_LEC_STUDENT_B.nim,
            consultation_date: new Date(Date.now() + 2 * 86400000),
            status: "approved",
            venue: "Ruang Dosen Lt. 2",
            student_notes: "Siap hadir sesuai jadwal yang telah ditentukan.",
            reject_reason: null,
            student_name: DEMO_LEC_STUDENT_B.name,
            lecturer_name: "",
            student_image: null,
            lecturer_image: null,
            thesis_title: DEMO_LEC_STUDENT_B.thesis_title,
            is_thesis: true,
            lecturer_role: "supervisor",
            created_at: now,
            updated_at: now,
            current_qr_token: "demo-qr-token-scheduled",
        },
    ];

    return { proposalTasks, seminarTasks, consultationTasks };
}

function buildInitialState(
    nip: string,
    name: string,
    image: string | null,
    initialData?: Partial<DemoLecturerState> | null
): DemoLecturerState {
    const { proposalTasks, seminarTasks, consultationTasks } = buildSimulatedTasks();

    // Merge simulasi tasks dengan data real (deduplicate berdasarkan id/approval_id)
    const realConsultations = (initialData?.consultations ?? []).filter(
        (c) => !consultationTasks.some((sim) => sim.id === c.id)
    );
    const realProposalApprovals = (initialData?.proposal_approvals ?? []).filter(
        (p) => !proposalTasks.some((sim) => sim.approval_id === p.approval_id)
    );
    const realSeminarApprovals = (initialData?.seminar_approvals ?? []).filter(
        (s) => !seminarTasks.some((sim) => sim.seminar_id === s.seminar_id)
    );

    // Inject lecturer_nip & lecturer_name ke simulasi consultations
    const enrichedSimConsultations = consultationTasks.map((c) => ({
        ...c,
        lecturer_nip: nip,
        lecturer_name: name,
        lecturer_image: image,
    }));

    return {
        lecturer_nip: nip,
        lecturer_name: name,
        lecturer_image: image,
        supervised_students: initialData?.supervised_students ?? [],
        examined_students: initialData?.examined_students ?? [],
        pipeline_stats: initialData?.pipeline_stats ?? { ...EMPTY_PIPELINE },
        examined_pipeline_stats: initialData?.examined_pipeline_stats ?? { ...EMPTY_PIPELINE },
        inactive_students: initialData?.inactive_students ?? [],
        upcoming_agendas: initialData?.upcoming_agendas ?? [],
        proposal_approvals: [...proposalTasks, ...realProposalApprovals],
        seminar_approvals: [...seminarTasks, ...realSeminarApprovals],
        consultations: [...enrichedSimConsultations, ...realConsultations],
        seminar_scores: initialData?.seminar_scores ?? {},
    };
}

function loadFromStorage(
    nip: string,
    name: string,
    image: string | null,
    initialData?: Partial<DemoLecturerState> | null
): DemoLecturerState {
    if (typeof window === "undefined")
        return buildInitialState(nip, name, image, initialData);
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return buildInitialState(nip, name, image, initialData);
        const parsed = JSON.parse(raw) as DemoLecturerState;
        if (parsed.lecturer_nip !== nip)
            return buildInitialState(nip, name, image, initialData);
        return parsed;
    } catch {
        return buildInitialState(nip, name, image, initialData);
    }
}

function saveToStorage(state: DemoLecturerState) {
    if (typeof window === "undefined") return;
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // sessionStorage not available
    }
}

function clearStorage() {
    if (typeof window === "undefined") return;
    sessionStorage.removeItem(STORAGE_KEY);
}

// ─── Context ─────────────────────────────────────────────────────────────────

const DemoLecturerContext = createContext<DemoLecturerContextValue | null>(null);

export function useDemoLecturer(): DemoLecturerContextValue | null {
    return useContext(DemoLecturerContext);
}

// ─── Provider ────────────────────────────────────────────────────────────────

export interface DemoLecturerProviderProps {
    children: React.ReactNode;
    isTesterLecturer: boolean;
    user: { username: string; name: string; image: string | null };
    /** Data real dari DB sebagai seed awal (read-only, diambil di layout.tsx) */
    initialData?: Partial<DemoLecturerState> | null;
}

export function DemoLecturerProvider({
    children,
    isTesterLecturer,
    user,
    initialData,
}: DemoLecturerProviderProps) {
    const [state, setState] = useState<DemoLecturerState>(() =>
        buildInitialState(user.username, user.name, user.image, initialData)
    );
    const [hydrated, setHydrated] = useState(false);

    // Load persisted state from sessionStorage after mount to avoid SSR hydration mismatch
    useEffect(() => {
        if (isTesterLecturer) {
            setState(loadFromStorage(user.username, user.name, user.image, initialData));
        }
        setHydrated(true);
    }, [isTesterLecturer, user.username, user.name, user.image, initialData]);

    // Persist on every change after initial hydration
    useEffect(() => {
        if (!isTesterLecturer || !hydrated) return;
        saveToStorage(state);
    }, [isTesterLecturer, hydrated, state]);

    // ── Actions ───────────────────────────────────────────────────────────────

    const respondProposalApproval = useCallback(
        (proposalId: string, approvalId: number, status: "approved" | "rejected", reason?: string) => {
            setState((prev) => ({
                ...prev,
                proposal_approvals: prev.proposal_approvals.map((p) =>
                    p.approval_id === approvalId
                        ? { ...p, approval_status: status }
                        : p
                ),
            }));
            toast.success(
                status === "approved"
                    ? "Proposal berhasil disetujui (simulasi)."
                    : `Proposal ditolak (simulasi).${reason ? " Alasan: " + reason : ""}`
            );
        },
        []
    );

    const respondSeminarApproval = useCallback(
        (
            seminarId: string,
            type: LecturerSeminarApprovalTask["type"],
            status: "approved" | "rejected",
            reason?: string
        ) => {
            setState((prev) => ({
                ...prev,
                seminar_approvals: prev.seminar_approvals.map((s) =>
                    s.seminar_id === seminarId
                        ? { ...s, status }
                        : s
                ),
            }));
            const labels: Record<LecturerSeminarApprovalTask["type"], string> = {
                seminar_proposal: "Seminar Proposal",
                seminar_hasil: "Seminar Hasil",
                pendadaran: "Sidang Skripsi",
            };
            toast.success(
                status === "approved"
                    ? `${labels[type]} berhasil disetujui (simulasi).`
                    : `${labels[type]} ditolak (simulasi).${reason ? " Alasan: " + reason : ""}`
            );
        },
        []
    );

    const scheduleConsultationDemo = useCallback((id: string, dateTime: string, venue: string) => {
        setState((prev) => ({
            ...prev,
            consultations: prev.consultations.map((c) =>
                c.id === id
                    ? {
                          ...c,
                          consultation_date: new Date(dateTime),
                          venue,
                          status: "approved" as const,
                          updated_at: new Date().toISOString(),
                      }
                    : c
            ),
        }));
        toast.success("Jadwal bimbingan berhasil ditentukan (simulasi).");
    }, []);

    const rejectConsultationDemo = useCallback((id: string, reason: string) => {
        setState((prev) => ({
            ...prev,
            consultations: prev.consultations.map((c) =>
                c.id === id
                    ? {
                          ...c,
                          status: "rejected" as const,
                          reject_reason: reason,
                          updated_at: new Date().toISOString(),
                      }
                    : c
            ),
        }));
        toast.success("Konsultasi ditolak (simulasi).");
    }, []);

    const completeConsultationDemo = useCallback((id: string, attended: boolean) => {
        setState((prev) => ({
            ...prev,
            consultations: prev.consultations.map((c) =>
                c.id === id
                    ? {
                          ...c,
                          status: attended ? ("completed" as const) : ("missed" as const),
                          updated_at: new Date().toISOString(),
                      }
                    : c
            ),
        }));
        toast.success(
            attended
                ? "Kehadiran bimbingan dikonfirmasi (simulasi)."
                : "Bimbingan ditandai tidak hadir (simulasi)."
        );
    }, []);

    const submitSeminarScoreDemo = useCallback((seminarId: string, score: number) => {
        setState((prev) => ({
            ...prev,
            seminar_scores: { ...prev.seminar_scores, [seminarId]: score },
        }));
        toast.success(`Penilaian berhasil disimpan: ${score} (simulasi).`);
    }, []);

    const resetDemo = useCallback(() => {
        clearStorage();
        const fresh = buildInitialState(user.username, user.name, user.image, initialData);
        setState(fresh);
        toast.success("Simulasi dosen berhasil direset ke awal.");
    }, [user.username, user.name, user.image, initialData]);

    // ── Context Value ─────────────────────────────────────────────────────────

    const value: DemoLecturerContextValue = {
        isActive: isTesterLecturer,
        state,
        respondProposalApproval,
        respondSeminarApproval,
        scheduleConsultationDemo,
        rejectConsultationDemo,
        completeConsultationDemo,
        submitSeminarScoreDemo,
        resetDemo,
    };

    return (
        <DemoLecturerContext.Provider value={value}>
            {children}
        </DemoLecturerContext.Provider>
    );
}
