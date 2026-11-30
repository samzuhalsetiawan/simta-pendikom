"use client";

/**
 * Demo Lecturer Dashboard Client
 *
 * Client Component — membaca state dari DemoLecturerProvider (sessionStorage)
 * dan me-render layout dashboard dosen yang identik dengan LecturerDashboard.
 * MultiRoleSwitcher (Server Component) diterima sebagai prop dari parent RSC.
 */

import type { ReactNode } from "react";
import { useDemoLecturer } from "@/components/provider/demo-lecturer-provider";
import SupervisedStudentProgress from "../_components/lecturer/supervised-student-progress";
import ExaminedStudentProgress from "../_components/lecturer/examined-student-progress";
import EarlyWarningWidget from "../_components/shared/early-warning-widget";
import UpcomingAgendaWidget from "../_components/lecturer/upcoming-agenda";
import {
    GradientCard,
    GradientCardHeader,
    GradientCardTitle,
    GradientCardDescription,
} from "@/components/shared/gradient-card";
import ImportantTasksWidget from "../_components/lecturer/important-tasks-widget";
import DashboardSidebar from "../_components/shared/dashboard-sidebar";
import { DashboardActionTrackerProvider } from "../_components/shared/dashboard-action-tracker";

interface Props {
    roleSwitcher: ReactNode;
}

export default function DemoLecturerDashboardClient({ roleSwitcher }: Props) {
    const demoLecturer = useDemoLecturer();
    if (!demoLecturer) return null;

    const { state } = demoLecturer;

    const sidebarContent = (
        <div className="space-y-6 flex flex-col h-full">
            <GradientCard className="flex flex-col">
                <GradientCardHeader>
                    <div className="flex items-start gap-3">
                        <div className="p-1.5 bg-primary/10 rounded-xl shrink-0 mt-0.5">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-primary"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 8v4" />
                                <path d="M12 16h.01" />
                            </svg>
                        </div>
                        <div>
                            <GradientCardTitle>Penting</GradientCardTitle>
                            <GradientCardDescription>
                                Informasi penting yang butuh perhatian anda
                            </GradientCardDescription>
                        </div>
                    </div>
                </GradientCardHeader>
                <div className="p-5 flex-1 flex flex-col">
                    <ImportantTasksWidget
                        proposalTasks={state.proposal_approvals.filter(
                            (p) => p.approval_status === "pending"
                        )}
                        seminarTasks={state.seminar_approvals.filter(
                            (s) => s.status === "pending"
                        )}
                        consultations={state.consultations}
                    />
                </div>
            </GradientCard>
            <EarlyWarningWidget students={state.inactive_students} />
        </div>
    );

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <DashboardActionTrackerProvider>
                <main className="flex-1 container py-6 px-4 sm:px-8 max-w-7xl mx-auto space-y-6">
                    {/* 2-Column Layout: Main (2fr) + Sidebar (1fr) */}
                    <div className="grid gap-6 lg:grid-cols-3 items-start">
                        {/* Main Column */}
                        <div className="lg:col-span-2 space-y-6 min-w-0">
                            {/* Today Agenda */}
                            <UpcomingAgendaWidget groups={state.upcoming_agendas} />

                            {/* Pipeline Bimbingan */}
                            <SupervisedStudentProgress
                                stats={state.pipeline_stats}
                                students={state.supervised_students}
                            />

                            {/* Pipeline Penguji */}
                            <ExaminedStudentProgress
                                stats={state.examined_pipeline_stats}
                                students={state.examined_students}
                            />
                        </div>

                        {/* Sidebar — desktop: column, mobile: FAB drawer */}
                        <div className="lg:col-span-1 min-w-0">
                            <DashboardSidebar>
                                {roleSwitcher}
                                {sidebarContent}
                            </DashboardSidebar>
                        </div>
                    </div>
                </main>
            </DashboardActionTrackerProvider>
        </div>
    );
}
