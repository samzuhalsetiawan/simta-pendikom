"use client";

/**
 * DemoStaffProvider — Tester Mode State Engine untuk Staff
 *
 * Menyimpan seluruh progres simulasi staff (admin_prodi, ketua_jurusan,
 * koordinator_program_studi, admin) di sessionStorage.
 * - Otomatis hilang saat tab ditutup.
 * - Data awal (seed) diambil dari DB via layout.tsx (read-only), lalu
 *   seluruh mutasi (approve/reject/jadwal/verifikasi akhir) hanya disimpan lokal.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { LecturerWithStudents } from "@/lib/dal/staff";
import type { GraduationStat, InactiveStudent, StudentThesisData } from "@/lib/dal/lecturer";
import type { PendingSeminarRequest } from "@/lib/dal/staff-seminar";
import type { LecturerProposalApprovalTask } from "./demo-lecturer-provider";

// ─── Types ───────────────────────────────────────────────────────────────────

export type DemoStaffSeminarRequest = PendingSeminarRequest & {
    local_status?: "pending_schedule" | "pending_staff_approval" | "approved" | "rejected";
    scheduled_date?: string | null;
    venue?: string | null;
    rejection_reason?: string | null;
};

export type DemoStaffState = {
    staff_nip: string;
    staff_name: string;
    staff_role: string | null;
    all_thesis_students: StudentThesisData[];
    active_students: StudentThesisData[];
    graduated_count: number;
    graduation_stats: GraduationStat[];
    inactive_students: InactiveStudent[];
    lecturer_workloads: LecturerWithStudents[];
    pending_seminar_requests: DemoStaffSeminarRequest[];
    proposal_approvals: LecturerProposalApprovalTask[];
};

type DemoStaffContextValue = {
    isActive: boolean;
    state: DemoStaffState;
    respondProposalApproval: (
        proposalId: string,
        approvalId: number,
        status: "approved" | "rejected",
        reason?: string
    ) => void;
    scheduleSeminarDemo: (
        id: string,
        type: PendingSeminarRequest["type"],
        scheduledDate: string,
        venue: string
    ) => void;
    rejectSeminarDemo: (
        id: string,
        type: PendingSeminarRequest["type"],
        reason: string
    ) => void;
    approvePendadaranFinalDemo: (id: string) => void;
    resetDemo: () => void;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "simta_tester_staff_state_v1";

function buildInitialState(
    nip: string,
    name: string,
    staffRole: string | null,
    initialData?: Partial<DemoStaffState> | null
): DemoStaffState {
    return {
        staff_nip: nip,
        staff_name: name,
        staff_role: staffRole,
        all_thesis_students: initialData?.all_thesis_students ?? [],
        active_students: initialData?.active_students ?? [],
        graduated_count: initialData?.graduated_count ?? 0,
        graduation_stats: initialData?.graduation_stats ?? [],
        inactive_students: initialData?.inactive_students ?? [],
        lecturer_workloads: initialData?.lecturer_workloads ?? [],
        pending_seminar_requests: (initialData?.pending_seminar_requests ?? []).map((r) => ({
            ...r,
            local_status: r.local_status ?? (r.status as DemoStaffSeminarRequest["local_status"]),
        })),
        proposal_approvals: initialData?.proposal_approvals ?? [],
    };
}

function loadFromStorage(
    nip: string,
    name: string,
    staffRole: string | null,
    initialData?: Partial<DemoStaffState> | null
): DemoStaffState {
    if (typeof window === "undefined") {
        return buildInitialState(nip, name, staffRole, initialData);
    }
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return buildInitialState(nip, name, staffRole, initialData);
        const parsed = JSON.parse(raw) as DemoStaffState;
        if (parsed.staff_nip !== nip) {
            return buildInitialState(nip, name, staffRole, initialData);
        }
        return parsed;
    } catch {
        return buildInitialState(nip, name, staffRole, initialData);
    }
}

function saveToStorage(state: DemoStaffState) {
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

const DemoStaffContext = createContext<DemoStaffContextValue | null>(null);

export function useDemoStaff(): DemoStaffContextValue | null {
    return useContext(DemoStaffContext);
}

// ─── Provider ────────────────────────────────────────────────────────────────

export interface DemoStaffProviderProps {
    children: React.ReactNode;
    isTesterStaff: boolean;
    user: { username: string; name: string };
    staffRole: string | null;
    initialData?: Partial<DemoStaffState> | null;
}

export function DemoStaffProvider({
    children,
    isTesterStaff,
    user,
    staffRole,
    initialData,
}: DemoStaffProviderProps) {
    const [state, setState] = useState<DemoStaffState>(() =>
        buildInitialState(user.username, user.name, staffRole, initialData)
    );
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        if (isTesterStaff) {
            setState(loadFromStorage(user.username, user.name, staffRole, initialData));
        }
        setHydrated(true);
    }, [isTesterStaff, user.username, user.name, staffRole, initialData]);

    useEffect(() => {
        if (!isTesterStaff || !hydrated) return;
        saveToStorage(state);
    }, [isTesterStaff, hydrated, state]);

    // ── Actions ───────────────────────────────────────────────────────────────

    const respondProposalApproval = useCallback(
        (proposalId: string, approvalId: number, status: "approved" | "rejected", reason?: string) => {
            setState((prev) => ({
                ...prev,
                proposal_approvals: prev.proposal_approvals.map((p) =>
                    p.approval_id === approvalId || p.proposal_id === proposalId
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

    const scheduleSeminarDemo = useCallback(
        (id: string, type: PendingSeminarRequest["type"], scheduledDate: string, venue: string) => {
            setState((prev) => ({
                ...prev,
                pending_seminar_requests: prev.pending_seminar_requests.map((r) =>
                    r.id === id && r.type === type
                        ? {
                              ...r,
                              status: "approved",
                              local_status: "approved",
                              scheduled_date: scheduledDate,
                              venue,
                          }
                        : r
                ),
            }));
            toast.success("Seminar berhasil dijadwalkan (simulasi).");
        },
        []
    );

    const rejectSeminarDemo = useCallback(
        (id: string, type: PendingSeminarRequest["type"], reason: string) => {
            setState((prev) => ({
                ...prev,
                pending_seminar_requests: prev.pending_seminar_requests.map((r) =>
                    r.id === id && r.type === type
                        ? {
                              ...r,
                              status: "rejected",
                              local_status: "rejected",
                              rejection_reason: reason,
                          }
                        : r
                ),
            }));
            toast.success("Permohonan berhasil ditolak (simulasi).");
        },
        []
    );

    const approvePendadaranFinalDemo = useCallback((id: string) => {
        setState((prev) => ({
            ...prev,
            pending_seminar_requests: prev.pending_seminar_requests.map((r) =>
                r.id === id && r.type === "pendadaran"
                    ? {
                          ...r,
                          status: "approved",
                          local_status: "approved",
                      }
                    : r
            ),
        }));
        toast.success("Verifikasi akhir sidang skripsi berhasil disetujui (simulasi).");
    }, []);

    const resetDemo = useCallback(() => {
        clearStorage();
        const fresh = buildInitialState(user.username, user.name, staffRole, initialData);
        setState(fresh);
        toast.success("Simulasi staff berhasil direset ke awal.");
    }, [user.username, user.name, staffRole, initialData]);

    const value: DemoStaffContextValue = {
        isActive: isTesterStaff,
        state,
        respondProposalApproval,
        scheduleSeminarDemo,
        rejectSeminarDemo,
        approvePendadaranFinalDemo,
        resetDemo,
    };

    return (
        <DemoStaffContext.Provider value={value}>
            {children}
        </DemoStaffContext.Provider>
    );
}
