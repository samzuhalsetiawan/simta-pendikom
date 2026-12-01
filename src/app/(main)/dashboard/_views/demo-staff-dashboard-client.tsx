"use client";

/**
 * Demo Staff Dashboard Client
 *
 * Client Component — membaca state dari DemoStaffProvider (sessionStorage)
 * dan me-render layout dashboard staff yang identik dengan StaffDashboard.
 * MultiRoleSwitcher (Server Component) diterima sebagai prop dari parent RSC.
 */

import type { ReactNode } from "react";
import { useDemoStaff } from "@/components/provider/demo-staff-provider";
import StaffSeminarRequestSection from "../_components/staff/seminar-request-section";
import ProposalApprovalManager from "../_components/shared/proposal-approval-manager";
import DashboardSidebar from "../_components/shared/dashboard-sidebar";
import GlobalProgressOverview from "../_components/staff/global-progress-overview";
import EarlyWarningWidget from "../_components/shared/early-warning-widget";
import LecturerWorkloadWidget from "../_components/staff/lecturer-workload-widget";
import { DashboardActionTrackerProvider } from "../_components/shared/dashboard-action-tracker";

interface Props {
    roleSwitcher: ReactNode;
}

export default function DemoStaffDashboardClient({ roleSwitcher }: Props) {
    const demoStaff = useDemoStaff();
    if (!demoStaff) return null;

    const { state } = demoStaff;
    const isAdminProdi = state.staff_role === "admin_prodi";

    const pendingProposals = state.proposal_approvals
        .filter((p) => p.approval_status === "pending")
        .map((p) => ({
            ...p,
            research_type: (p as any).research_type ?? "",
        }));

    const activePendingSeminars = state.pending_seminar_requests.filter(
        (r) =>
            r.local_status === "pending_schedule" ||
            r.local_status === "pending_staff_approval"
    );

    const pendingSempro = activePendingSeminars.filter((r) => r.type === "seminar_proposal");
    const pendingSemhas = activePendingSeminars.filter((r) => r.type === "seminar_hasil");
    const pendingSidang = activePendingSeminars.filter((r) => r.type === "pendadaran");

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <main className="flex-1 container py-6 px-4 sm:px-8 max-w-7xl mx-auto space-y-6">
                <DashboardActionTrackerProvider>
                    {/* 2-Column Layout */}
                    <div className="grid gap-6 lg:grid-cols-3 items-start">
                        <div className="lg:col-span-2 space-y-6 min-w-0">
                            {/* Global Progress Pipeline */}
                            <GlobalProgressOverview
                                activeStudents={state.active_students}
                                totalStudents={state.all_thesis_students.length}
                                graduatedCount={state.graduated_count}
                            />

                            <ProposalApprovalManager tasks={pendingProposals} />

                            {isAdminProdi && (
                                <>
                                    <StaffSeminarRequestSection
                                        title="Permohonan Seminar Proposal"
                                        description="Tinjau dan jadwalkan permohonan seminar proposal."
                                        type="seminar_proposal"
                                        variant="seminar-proposal"
                                        requests={pendingSempro}
                                    />
                                    <StaffSeminarRequestSection
                                        title="Permohonan Seminar Hasil"
                                        description="Tinjau dan jadwalkan permohonan seminar hasil."
                                        type="seminar_hasil"
                                        variant="seminar-hasil"
                                        requests={pendingSemhas}
                                    />
                                    <StaffSeminarRequestSection
                                        title="Permohonan Sidang Skripsi"
                                        description="Tinjau verifikasi berkas dan jadwalkan permohonan sidang skripsi."
                                        type="pendadaran"
                                        variant="sidang-skripsi"
                                        requests={pendingSidang}
                                    />
                                </>
                            )}

                            {/* Dosen dan Bimbingan Aktif */}
                            <LecturerWorkloadWidget workloads={state.lecturer_workloads} />
                        </div>
                        <div className="lg:col-span-1 min-w-0">
                            <DashboardSidebar>
                                {roleSwitcher}

                                <EarlyWarningWidget
                                    students={state.inactive_students}
                                    title="Keaktifan Mahasiswa Prodi"
                                    description="Pantau skor keaktifan seluruh mahasiswa"
                                    maxItems={6}
                                    viewAllHref="/mahasiswa"
                                />
                            </DashboardSidebar>
                        </div>
                    </div>
                </DashboardActionTrackerProvider>
            </main>
        </div>
    );
}
