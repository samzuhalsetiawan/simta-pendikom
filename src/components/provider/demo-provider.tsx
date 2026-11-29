"use client";

/**
 * DemoProvider — Tester Mode State Engine
 *
 * Menyimpan seluruh progres simulasi mahasiswa di sessionStorage.
 * - Otomatis hilang saat tab ditutup.
 * - Timer berbasis timestamp: status berubah deterministik bahkan setelah
 *   user berpindah halaman, selama sessionStorage masih aktif.
 */

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { toast } from "sonner";
import {
    APPROVAL_DELAY_PER_LECTURER_MS,
    APPROVAL_DELAY_STAFF_MS,
    CONSULTATION_APPROVE_DELAY_MS,
    CONSULTATION_COMPLETE_DELAY_MS,
    DEMO_GRADUATION_CHECKLIST_IDS,
    DEMO_LECTURERS,
    DEMO_SEMHAS_ID,
    DEMO_SEMPRO_ID,
    DEMO_SIDANG_ID,
    DEMO_THESIS_ID,
    SCHEDULE_DELAY_MS,
    SEMINAR_COMPLETE_DELAY_MS,
    SEMINAR_START_DELAY_MS,
    type DemoApproval,
    type DemoLecturer,
} from "@/lib/constants/tester";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ThesisProgress =
    | "pengajuan_proposal"
    | "seminar_proposal"
    | "penelitian"
    | "seminar_hasil"
    | "pendadaran"
    | "lulus";

export type ProposalApprovalStatus =
    | "unrequested"
    | "pending"
    | "approved"
    | "rejected";

export type SeminarStatus =
    | "not_requested"
    | "pending_schedule"
    | "pending_approval"
    | "approved"
    | "pass"
    | "fail"
    | "rejected";

export type ConsultationStatus =
    | "requested"
    | "scheduled"
    | "approved"
    | "completed"
    | "rejected";

export type DemoConsultation = {
    id: string;
    lecturer_nip: string;
    lecturer_name: string;
    lecturer_image: string | null;
    lecturer_role: "supervisor" | "examiner";
    student_nim: string;
    student_name: string;
    student_notes: string | null;
    consultation_date: string | null;
    venue: string | null;
    status: ConsultationStatus;
    created_at: string;
    updated_at: string;
    thesis_title: string | null;
    is_thesis: boolean;
    /** Epoch ms saat konsultasi diajukan, untuk staging timer */
    requested_at: number | null;
};

export type DemoSeminar = {
    id: string;
    thesis_id: string;
    status: SeminarStatus;
    scheduled_date: string | null;
    venue: string | null;
    score: number | null;
    rejection_reason: string | null;
    approvals: DemoApproval[];
    document_url: string | null;
    /** Epoch ms saat permohonan dikirim */
    requested_at: number | null;
    spectators_count: number;
};

export type DemoThesis = {
    id: string;
    title: string | null;
    research_type: string | null;
    research_method: string | null;
    research_location: string | null;
    progress: ThesisProgress;
    proposal_url: string | null;
    proposal_approval_status: ProposalApprovalStatus;
    thesis_url: string | null;
    proposal_approvals: DemoApproval[];
    /** Epoch ms saat pengajuan persetujuan proposal dikirim */
    proposal_requested_at: number | null;
    created_at: string;
    updated_at: string;
};

export type DemoState = {
    student_nim: string;
    student_name: string;
    student_image: string | null;
    generation_year: string;
    thesis: DemoThesis;
    lecturers: DemoLecturer[];
    consultations: DemoConsultation[];
    seminar_proposal: DemoSeminar | null;
    seminar_hasil: DemoSeminar | null;
    pendadaran: DemoSeminar | null;
    graduation_checklists: { item_id: string; is_checked: boolean }[];
    seminar_attendances: { proposal: number; hasil: number; total: number };
};

type DemoContextValue = {
    isActive: boolean;
    state: DemoState;
    // Thesis
    updateThesis: (patch: Partial<DemoThesis>) => void;
    requestProposalApproval: () => void;
    cancelProposalApproval: () => void;
    // Consultation
    addConsultation: (data: {
        lecturer_nip: string;
        lecturer_name: string;
        lecturer_image: string | null;
        lecturer_role: "supervisor" | "examiner";
        student_notes: string | null;
    }) => void;
    updateConsultationNotes: (id: string, student_notes: string) => void;
    // Seminar
    requestSeminar: (type: "sempro" | "semhas" | "pendadaran", documentUrl?: string) => void;
    // Graduation checklist
    toggleChecklist: (item_id: string, is_checked: boolean) => void;
    // Reset
    resetDemo: () => void;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "simta_tester_state_v1";

function buildInitialState(
    nim: string,
    name: string,
    image: string | null,
    initialThesis?: Partial<DemoThesis> | null,
    initialLecturers?: DemoLecturer[] | null,
    generationYear?: string,
): DemoState {
    const now = new Date().toISOString();
    return {
        student_nim: nim,
        student_name: name,
        student_image: image,
        generation_year: generationYear ?? "2023",
        thesis: {
            id: initialThesis?.id ?? DEMO_THESIS_ID,
            title: initialThesis?.title ?? null,
            research_type: initialThesis?.research_type ?? null,
            research_method: initialThesis?.research_method ?? null,
            research_location: initialThesis?.research_location ?? null,
            progress: initialThesis?.progress ?? "pengajuan_proposal",
            proposal_url: initialThesis?.proposal_url ?? "/demo/draf-proposal.pdf",
            proposal_approval_status: initialThesis?.proposal_approval_status ?? "unrequested",
            thesis_url: initialThesis?.thesis_url ?? "/demo/draf-skripsi.pdf",
            proposal_approvals: initialThesis?.proposal_approvals ?? [],
            proposal_requested_at: initialThesis?.proposal_requested_at ?? null,
            created_at: initialThesis?.created_at ?? now,
            updated_at: initialThesis?.updated_at ?? now,
        },
        lecturers: initialLecturers ?? DEMO_LECTURERS,
        consultations: [],
        seminar_proposal: null,
        seminar_hasil: null,
        pendadaran: null,
        graduation_checklists: DEMO_GRADUATION_CHECKLIST_IDS.map((id) => ({
            item_id: id,
            is_checked: false,
        })),
        seminar_attendances: { proposal: 10, hasil: 5, total: 15 },
    };
}

function buildInitialApprovals(lecturers: DemoLecturer[]): DemoApproval[] {
    return lecturers.map((l) => ({
        lecturer_nip: l.nip,
        lecturer_name: l.name,
        role: l.role,
        status: "pending" as const,
        rejection_reason: null,
    }));
}

function buildInitialSeminarApprovals(lecturers: DemoLecturer[]): DemoApproval[] {
    return lecturers.map((l) => ({
        lecturer_nip: l.nip,
        lecturer_name: l.name,
        role: l.role,
        status: "pending" as const,
        rejection_reason: null,
    }));
}

function loadFromStorage(
    nim: string,
    name: string,
    image: string | null,
    initialThesis?: Partial<DemoThesis> | null,
    initialLecturers?: DemoLecturer[] | null,
    generationYear?: string,
): DemoState {
    if (typeof window === "undefined")
        return buildInitialState(nim, name, image, initialThesis, initialLecturers, generationYear);
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw)
            return buildInitialState(nim, name, image, initialThesis, initialLecturers, generationYear);
        const parsed = JSON.parse(raw) as DemoState;
        // Validate it's the same user
        if (parsed.student_nim !== nim)
            return buildInitialState(nim, name, image, initialThesis, initialLecturers, generationYear);
        return parsed;
    } catch {
        return buildInitialState(nim, name, image, initialThesis, initialLecturers, generationYear);
    }
}

function saveToStorage(state: DemoState) {
    if (typeof window === "undefined") return;
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // sessionStorage not available (e.g. private mode quota exceeded)
    }
}

function clearStorage() {
    if (typeof window === "undefined") return;
    sessionStorage.removeItem(STORAGE_KEY);
}

/** Compute staged approval status given a requestedAt timestamp and index */
function getStagedApprovalStatus(
    requestedAt: number | null,
    index: number,
    delayMs: number
): "pending" | "approved" {
    if (requestedAt === null) return "pending";
    const elapsed = Date.now() - requestedAt;
    return elapsed >= (index + 1) * delayMs ? "approved" : "pending";
}

// ─── Context ─────────────────────────────────────────────────────────────────

const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo(): DemoContextValue | null {
    return useContext(DemoContext);
}

// ─── Provider ────────────────────────────────────────────────────────────────

interface DemoProviderProps {
    children: React.ReactNode;
    /** true when logged-in user is the designated tester account */
    isTester: boolean;
    user: {
        username: string;
        name: string;
        image: string | null;
    };
    /** Data thesis awal dari DB (seed satu kali, selanjutnya sessionStorage yang menang) */
    initialThesis?: Partial<DemoThesis> | null;
    /** Data dosen dari DB untuk thesis yang bersangkutan */
    initialLecturers?: DemoLecturer[] | null;
    /** Angkatan mahasiswa, default "2023" */
    generationYear?: string;
}

export function DemoProvider({ children, isTester, user, initialThesis, initialLecturers, generationYear }: DemoProviderProps) {
    const [state, setState] = useState<DemoState>(() => {
        if (!isTester || typeof window === "undefined") {
            return buildInitialState(user.username, user.name, user.image, initialThesis, initialLecturers, generationYear);
        }
        return loadFromStorage(user.username, user.name, user.image, initialThesis, initialLecturers, generationYear);
    });

    // Persist state to sessionStorage on every change
    useEffect(() => {
        if (!isTester) return;
        saveToStorage(state);
    }, [isTester, state]);

    // ── Staged Delay Ticker ────────────────────────────────────────────────
    // Runs every 500ms and advances statuses based on elapsed time.
    const prevStageRef = useRef<string>("");

    useEffect(() => {
        if (!isTester) return;

        const tick = () => {
            setState((prev) => {
                let changed = false;
                const next: DemoState = { ...prev };

                // ── Proposal Approval ──────────────────────────────────────
                const proposalStatus: ProposalApprovalStatus = prev.thesis.proposal_approval_status;
                if (
                    proposalStatus === "pending" &&
                    prev.thesis.proposal_requested_at !== null
                ) {
                    const requestedAt = prev.thesis.proposal_requested_at;
                    const updatedApprovals = prev.thesis.proposal_approvals.map((a, i) => {
                        const newStatus = getStagedApprovalStatus(
                            requestedAt,
                            i,
                            APPROVAL_DELAY_PER_LECTURER_MS
                        );
                        if (newStatus !== a.status) {
                            changed = true;
                            if (newStatus === "approved") {
                                setTimeout(() => {
                                    toast.success(`${a.lecturer_name} telah menyetujui draf proposal.`);
                                }, 0);
                            }
                        }
                        return { ...a, status: newStatus };
                    });

                    const allApproved = updatedApprovals.every((a) => a.status === "approved");
                    const totalLecturers = updatedApprovals.length;

                    if (allApproved) {
                        const staffDelay =
                            (totalLecturers * APPROVAL_DELAY_PER_LECTURER_MS) + APPROVAL_DELAY_STAFF_MS;
                        const elapsed = Date.now() - requestedAt;
                        if (elapsed >= staffDelay) {
                            changed = true;
                            const newStatus: ProposalApprovalStatus = "approved";
                            next.thesis = {
                                ...prev.thesis,
                                proposal_approvals: updatedApprovals,
                                proposal_approval_status: newStatus,
                                updated_at: new Date().toISOString(),
                            };
                            setTimeout(() => {
                                toast.success("Draf proposal kamu telah disetujui oleh semua pihak! 🎉");
                            }, 0);
                        } else if (changed) {
                            next.thesis = {
                                ...prev.thesis,
                                proposal_approvals: updatedApprovals,
                            };
                        }
                    } else if (changed) {
                        next.thesis = {
                            ...prev.thesis,
                            proposal_approvals: updatedApprovals,
                        };
                    }
                }

                // ── Consultation Staging ───────────────────────────────────
                const updatedConsultations = prev.consultations.map((c) => {
                    if (c.status === "requested" && c.requested_at !== null) {
                        const elapsed = Date.now() - c.requested_at;
                        if (elapsed >= CONSULTATION_APPROVE_DELAY_MS) {
                            changed = true;
                            const consultDate = new Date(
                                c.requested_at + CONSULTATION_APPROVE_DELAY_MS + 86400000
                            ).toISOString();
                            return {
                                ...c,
                                status: "scheduled" as ConsultationStatus,
                                consultation_date: consultDate,
                                venue: "Ruang Dosen Lt. 2",
                                updated_at: new Date().toISOString(),
                            };
                        }
                    }
                    if (c.status === "scheduled" && c.requested_at !== null) {
                        const elapsed = Date.now() - c.requested_at;
                        if (elapsed >= CONSULTATION_APPROVE_DELAY_MS + CONSULTATION_COMPLETE_DELAY_MS) {
                            changed = true;
                            setTimeout(() => {
                                toast.success(`Bimbingan dengan ${c.lecturer_name} telah selesai!`);
                            }, 0);
                            return {
                                ...c,
                                status: "completed" as ConsultationStatus,
                                updated_at: new Date().toISOString(),
                            };
                        }
                    }
                    return c;
                });
                if (changed) next.consultations = updatedConsultations;

                // ── Helper: Seminar staging ────────────────────────────────
                const advanceSeminar = (
                    seminar: DemoSeminar | null,
                    label: string
                ): DemoSeminar | null => {
                    if (!seminar || seminar.requested_at === null) return seminar;
                    const elapsed = Date.now() - seminar.requested_at;

                    // Stage 1: pending_schedule → staff schedules (approved status + date)
                    if (seminar.status === "pending_schedule") {
                        if (elapsed >= SCHEDULE_DELAY_MS) {
                            changed = true;
                            const semDate = new Date(
                                seminar.requested_at + SCHEDULE_DELAY_MS + 86400000 * 3
                            ).toISOString();
                            setTimeout(() => {
                                toast.success(`${label} kamu telah dijadwalkan oleh Staff Prodi!`);
                            }, 0);
                            return {
                                ...seminar,
                                status: "pending_approval",
                                scheduled_date: semDate,
                                venue: "Ruang Seminar Lantai 3",
                                approvals: buildInitialSeminarApprovals(prev.lecturers),
                            };
                        }
                        return seminar;
                    }

                    // Stage 2: pending_approval → lecturers approve one by one
                    if (seminar.status === "pending_approval") {
                        const updatedApprovals = seminar.approvals.map((a, i) => {
                            const approveAt =
                                SCHEDULE_DELAY_MS + (i + 1) * APPROVAL_DELAY_PER_LECTURER_MS;
                            const newStatus: "pending" | "approved" =
                                elapsed >= approveAt ? "approved" : "pending";
                            if (newStatus !== a.status) {
                                changed = true;
                                if (newStatus === "approved") {
                                    setTimeout(() => {
                                        toast.success(`${a.lecturer_name} menyetujui permohonan ${label}.`);
                                    }, 0);
                                }
                            }
                            return { ...a, status: newStatus };
                        });

                        const allApproved = updatedApprovals.every((a) => a.status === "approved");
                        const finalApproveAt =
                            SCHEDULE_DELAY_MS +
                            seminar.approvals.length * APPROVAL_DELAY_PER_LECTURER_MS +
                            APPROVAL_DELAY_STAFF_MS;

                        if (allApproved && elapsed >= finalApproveAt) {
                            changed = true;
                            setTimeout(() => {
                                toast.success(`${label} kamu telah disetujui semua pihak! 🎉`);
                            }, 0);
                            return {
                                ...seminar,
                                status: "approved",
                                approvals: updatedApprovals,
                            };
                        }

                        if (changed) return { ...seminar, approvals: updatedApprovals };
                        return seminar;
                    }

                    // Stage 3: approved → pass (seminar selesai, nilai keluar)
                    if (seminar.status === "approved") {
                        const finalAt =
                            SCHEDULE_DELAY_MS +
                            seminar.approvals.length * APPROVAL_DELAY_PER_LECTURER_MS +
                            APPROVAL_DELAY_STAFF_MS +
                            SEMINAR_START_DELAY_MS +
                            SEMINAR_COMPLETE_DELAY_MS;
                        if (elapsed >= finalAt) {
                            changed = true;
                            const score = Math.floor(Math.random() * 15) + 80; // 80–94
                            setTimeout(() => {
                                toast.success(`${label} selesai! Nilai kamu: ${score}. Selamat! 🎓`);
                            }, 0);
                            return { ...seminar, status: "pass", score };
                        }
                        return seminar;
                    }

                    return seminar;
                };

                const nextSempro = advanceSeminar(prev.seminar_proposal, "Seminar Proposal");
                if (nextSempro !== prev.seminar_proposal) {
                    next.seminar_proposal = nextSempro;
                    // Advance thesis progress when sempro passes
                    if (
                        nextSempro?.status === "pass" &&
                        prev.thesis.progress === "seminar_proposal"
                    ) {
                        next.thesis = { ...next.thesis, progress: "penelitian", updated_at: new Date().toISOString() };
                    }
                }

                const nextSemhas = advanceSeminar(prev.seminar_hasil, "Seminar Hasil");
                if (nextSemhas !== prev.seminar_hasil) {
                    next.seminar_hasil = nextSemhas;
                    if (
                        nextSemhas?.status === "pass" &&
                        prev.thesis.progress === "seminar_hasil"
                    ) {
                        next.thesis = { ...next.thesis, progress: "pendadaran", updated_at: new Date().toISOString() };
                    }
                }

                const nextSidang = advanceSeminar(prev.pendadaran, "Sidang Skripsi");
                if (nextSidang !== prev.pendadaran) {
                    next.pendadaran = nextSidang;
                    if (
                        nextSidang?.status === "pass" &&
                        prev.thesis.progress === "pendadaran"
                    ) {
                        next.thesis = { ...next.thesis, progress: "lulus", updated_at: new Date().toISOString() };
                        setTimeout(() => {
                            toast.success("Selamat! Kamu telah LULUS! 🎓🎉");
                        }, 0);
                    }
                }

                if (!changed) return prev;
                return next;
            });
        };

        const interval = setInterval(tick, 500);
        return () => clearInterval(interval);
    }, [isTester]);

    // ── Actions ───────────────────────────────────────────────────────────────

    const updateThesis = useCallback((patch: Partial<DemoThesis>) => {
        setState((prev) => ({
            ...prev,
            thesis: { ...prev.thesis, ...patch, updated_at: new Date().toISOString() },
        }));
    }, []);

    const requestProposalApproval = useCallback(() => {
        const now = Date.now();
        setState((prev) => ({
            ...prev,
            thesis: {
                ...prev.thesis,
                proposal_approval_status: "pending",
                proposal_requested_at: now,
                proposal_approvals: buildInitialApprovals(prev.lecturers),
                updated_at: new Date().toISOString(),
            },
        }));
        toast.info("Permohonan persetujuan draf proposal telah dikirim.");
    }, []);

    const cancelProposalApproval = useCallback(() => {
        setState((prev) => ({
            ...prev,
            thesis: {
                ...prev.thesis,
                proposal_approval_status: "unrequested",
                proposal_requested_at: null,
                proposal_approvals: [],
                updated_at: new Date().toISOString(),
            },
        }));
        toast.info("Permohonan persetujuan draf proposal dibatalkan.");
    }, []);

    const addConsultation = useCallback(
        (data: {
            lecturer_nip: string;
            lecturer_name: string;
            lecturer_image: string | null;
            lecturer_role: "supervisor" | "examiner";
            student_notes: string | null;
        }) => {
            const now = new Date().toISOString();
            const newConsultation: DemoConsultation = {
                id: `demo-konsul-${Date.now()}`,
                lecturer_nip: data.lecturer_nip,
                lecturer_name: data.lecturer_name,
                lecturer_image: data.lecturer_image,
                lecturer_role: data.lecturer_role,
                student_nim: state.student_nim,
                student_name: state.student_name,
                student_notes: data.student_notes,
                consultation_date: null,
                venue: null,
                status: "requested",
                created_at: now,
                updated_at: now,
                thesis_title: state.thesis.title,
                is_thesis: true,
                requested_at: Date.now(),
            };
            setState((prev) => ({
                ...prev,
                consultations: [newConsultation, ...prev.consultations],
            }));
            toast.info("Permohonan bimbingan dikirim ke dosen.");
        },
        [state.student_nim, state.student_name, state.thesis.title]
    );

    const requestSeminar = useCallback(
        (type: "sempro" | "semhas" | "pendadaran", documentUrl?: string) => {
            const now = Date.now();
            const newSeminar: DemoSeminar = {
                id:
                    type === "sempro"
                        ? DEMO_SEMPRO_ID
                        : type === "semhas"
                        ? DEMO_SEMHAS_ID
                        : DEMO_SIDANG_ID,
                thesis_id: DEMO_THESIS_ID,
                status: "pending_schedule",
                scheduled_date: null,
                venue: null,
                score: null,
                rejection_reason: null,
                approvals: [],
                document_url: documentUrl ?? null,
                requested_at: now,
                spectators_count: 0,
            };

            setState((prev) => {
                const labels = {
                    sempro: "Seminar Proposal",
                    semhas: "Seminar Hasil",
                    pendadaran: "Sidang Skripsi",
                };
                const nextProgress: Record<string, ThesisProgress> = {
                    sempro: "seminar_proposal",
                    semhas: "seminar_hasil",
                    pendadaran: "pendadaran",
                };
                return {
                    ...prev,
                    thesis: {
                        ...prev.thesis,
                        progress: nextProgress[type],
                        updated_at: new Date().toISOString(),
                    },
                    seminar_proposal: type === "sempro" ? newSeminar : prev.seminar_proposal,
                    seminar_hasil: type === "semhas" ? newSeminar : prev.seminar_hasil,
                    pendadaran: type === "pendadaran" ? newSeminar : prev.pendadaran,
                };
            });

            const labels = { sempro: "Seminar Proposal", semhas: "Seminar Hasil", pendadaran: "Sidang Skripsi" };
            toast.info(`Permohonan ${labels[type]} berhasil diajukan. Menunggu penjadwalan Staff Prodi.`);
        },
        []
    );

    const toggleChecklist = useCallback((item_id: string, is_checked: boolean) => {
        setState((prev) => ({
            ...prev,
            graduation_checklists: prev.graduation_checklists.map((c) =>
                c.item_id === item_id ? { ...c, is_checked } : c
            ),
        }));
    }, []);

    const updateConsultationNotes = useCallback((id: string, student_notes: string) => {
        setState((prev) => ({
            ...prev,
            consultations: prev.consultations.map((c) =>
                c.id === id ? { ...c, student_notes } : c
            ),
        }));
    }, []);

    const resetDemo = useCallback(() => {
        clearStorage();
        const fresh = buildInitialState(user.username, user.name, user.image, initialThesis, initialLecturers, generationYear);
        setState(fresh);
        toast.success("Simulasi berhasil direset ke awal.");
    }, [user.username, user.name, user.image, initialThesis, initialLecturers, generationYear]);

    // ── Context Value ─────────────────────────────────────────────────────────

    const value: DemoContextValue = {
        isActive: isTester,
        state,
        updateThesis,
        requestProposalApproval,
        cancelProposalApproval,
        addConsultation,
        updateConsultationNotes,
        requestSeminar,
        toggleChecklist,
        resetDemo,
    };

    return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
