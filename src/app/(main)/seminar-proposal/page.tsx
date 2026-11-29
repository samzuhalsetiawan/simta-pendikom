import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getSeminarProposalsWithDetails } from "@/lib/dal/seminar";
import SeminarProposalListView from "./seminar-proposal-list-view";
import { Metadata } from "next";
import { isTesterUser } from "@/lib/constants/tester";
import { DemoSeminarListView } from "@/components/demo/demo-list-views";

export const metadata: Metadata = {
    title: "Daftar Seminar Proposal | SIMTA Pendikom",
    description: "Jadwal dan status pelaksanaan seminar proposal mahasiswa Tugas Akhir Pendidikan Komputer."
};

export default async function SeminarProposalPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (isTesterUser(session?.user?.username)) {
        return <DemoSeminarListView type="proposal" />;
    }

    const proposals = await getSeminarProposalsWithDetails();

    return (
        <SeminarProposalListView 
            proposals={proposals} 
            currentUsername={session?.user?.username} 
        />
    );
}
