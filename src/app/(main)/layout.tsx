import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { DemoProvider } from "@/components/provider/demo-provider";
import { TesterModeBanner } from "@/components/provider/tester-mode-banner";
import { isTesterUser } from "@/lib/constants/tester";
import type { DemoLecturer } from "@/lib/constants/tester";
import type { DemoThesis } from "@/components/provider/demo-provider";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  let pendingConsultationsCount = 0;
  if (session?.user && session.user.role?.includes('lecturer')) {
    const { getLecturerConsultations } = await import("@/lib/dal/consultation");
    const consultations = await getLecturerConsultations(session.user.username);
    pendingConsultationsCount = consultations.filter(c => c.status === 'requested' || c.status === 'reschedule_requested').length;
  }

  let activeRole: string | null = null;
  let staffTitle: string | null = null;

  if (session?.user) {
    const { getActiveRoleCookie } = await import("@/lib/actions/cookies");
    activeRole = await getActiveRoleCookie();
    if (session.user.role?.includes('staff')) {
      const { getStaffRole } = await import("@/lib/dal/staff");
      staffTitle = await getStaffRole(session.user.username);
    }
  }

  const isTester = isTesterUser(session?.user?.username);
  const demoUser = session?.user
    ? {
        username: session.user.username ?? "",
        name: session.user.name ?? "",
        image: session.user.image ?? null,
      }
    : { username: "", name: "", image: null };

  // ── Tester Mode: fetch real DB data as initial seed ────────────────────────
  let initialThesis: Partial<DemoThesis> | null = null;
  let initialLecturers: DemoLecturer[] | null = null;
  let generationYear: string | undefined = undefined;

  if (isTester && session?.user?.username) {
    try {
      const nim = session.user.username;
      const { getStudentProposal } = await import("@/lib/dal/proposal");
      const proposal = await getStudentProposal(nim);

      if (proposal) {
        initialThesis = {
          id: proposal.id,
          title: proposal.title ?? null,
          research_type: proposal.research_type ?? null,
          research_method: proposal.research_method ?? null,
          research_location: null,
          progress: (proposal.progress as DemoThesis["progress"]) ?? "pengajuan_proposal",
          proposal_url: proposal.proposal_url ?? "/demo/draf-proposal.pdf",
          proposal_approval_status:
            (proposal.approval_status as DemoThesis["proposal_approval_status"]) ?? "unrequested",
          thesis_url: null,
          proposal_approvals: [],
          proposal_requested_at: null,
          created_at: proposal.created_at ? new Date(proposal.created_at).toISOString() : new Date().toISOString(),
          updated_at: proposal.updated_at ? new Date(proposal.updated_at).toISOString() : new Date().toISOString(),
        };

        // Fetch lecturers using thesis id
        const { getLecturersInfoCardData } = await import("@/lib/dal/thesis");
        const lecturerRows = await getLecturersInfoCardData(proposal.id);
        initialLecturers = lecturerRows.map((l) => ({
          nip: l.nip,
          name: l.name,
          image: l.image ?? null,
          role: (l.originalData?.role as "supervisor" | "examiner") ?? "supervisor",
          position: (l.originalData?.position as number) ?? 1,
        }));
      }

      // Derive generation_year dari NIM (format: 2305176001 → 23 → 2023)
      generationYear = "20" + nim.slice(0, 2);
    } catch (err) {
      console.error("[layout] Failed to fetch tester initial data:", err);
    }
  }

  return (
    <DemoProvider
      isTester={isTester}
      user={demoUser}
      initialThesis={initialThesis}
      initialLecturers={initialLecturers}
      generationYear={generationYear}
    >
      <div className="flex min-h-screen flex-col">
        {isTester && <TesterModeBanner />}
        <Navbar 
            pendingConsultationsCount={pendingConsultationsCount}
            activeRole={activeRole}
            staffTitle={staffTitle}
            user={session?.user ? {
                name: session.user.name,
                email: session.user.email,
                image: session.user.image,
                username: session.user.username,
                role: session.user.role
            } : undefined} 
        />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
      </div>
    </DemoProvider>
  );
}
