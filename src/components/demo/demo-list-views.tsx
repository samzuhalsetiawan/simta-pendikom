"use client";

import { useDemo } from "@/components/provider/demo-provider";
import KonsultasiListView from "@/app/(main)/konsultasi/konsultasi-list-view";
import SeminarProposalListView from "@/app/(main)/seminar-proposal/seminar-proposal-list-view";
import SeminarHasilListView from "@/app/(main)/seminar-hasil/seminar-hasil-list-view";
import SidangSkripsiListView from "@/app/(main)/sidang-skripsi/sidang-skripsi-list-view";
import KalenderClientView from "@/app/(main)/kalender/kalender-client-view";
import {
    toCalendarEvents,
    toConsultation,
    toSeminarWithDetails,
} from "./demo-adapters";

export function DemoKonsultasiListView() {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const consultations = demo.state.consultations.map(toConsultation);

    return (
        <KonsultasiListView
            consultations={consultations}
            paginationMeta={{
                totalCount: consultations.length,
                page: 1,
                limit: 12,
                totalPages: 1,
            }}
            currentUsername={demo.state.student_nim}
            currentUserRole='["student"]'
            initialFilters={{
                search: "",
                status: "semua",
                dateFilter: "semua",
                startDate: "",
                endDate: "",
                sortBy: "terbaru",
                studentNim: "",
                lecturerNip: "",
            }}
            initialSelectedStudent={null}
            initialSelectedLecturer={null}
        />
    );
}

export function DemoSeminarListView({
    type,
}: {
    type: "proposal" | "hasil" | "pendadaran";
}) {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const { state } = demo;
    if (type === "proposal") {
        return (
            <SeminarProposalListView
                proposals={toSeminarWithDetails(state.seminar_proposal, state, "proposal")}
                currentUsername={state.student_nim}
            />
        );
    }
    if (type === "hasil") {
        return (
            <SeminarHasilListView
                proposals={toSeminarWithDetails(state.seminar_hasil, state, "hasil")}
                currentUsername={state.student_nim}
            />
        );
    }
    return (
        <SidangSkripsiListView
            proposals={toSeminarWithDetails(state.pendadaran, state, "pendadaran")}
            currentUsername={state.student_nim}
        />
    );
}

export function DemoKalenderView() {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    const events = toCalendarEvents(demo.state);
    return (
        <KalenderClientView
            events={events}
            currentUser={{
                username: demo.state.student_nim,
                name: demo.state.student_name,
                role: '["student"]',
            }}
        />
    );
}
