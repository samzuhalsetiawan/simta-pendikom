import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getPendadaransWithDetails } from "@/lib/dal/seminar";
import SidangSkripsiListView from "./sidang-skripsi-list-view";
import { Metadata } from "next";
import { isTesterUser } from "@/lib/constants/tester";
import { DemoSeminarListView } from "@/components/demo/demo-list-views";

export const metadata: Metadata = {
    title: "Daftar Sidang Skripsi | SIMTA Pendikom",
    description: "Jadwal dan status pelaksanaan sidang skripsi mahasiswa Tugas Akhir Pendidikan Komputer."
};

export default async function SidangSkripsiPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (isTesterUser(session?.user?.username)) {
        return <DemoSeminarListView type="pendadaran" />;
    }

    const proposals = await getPendadaransWithDetails();

    return (
        <SidangSkripsiListView 
            proposals={proposals} 
            currentUsername={session?.user?.username} 
        />
    );
}
