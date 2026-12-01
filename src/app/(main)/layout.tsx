import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { DemoProvider } from "@/components/provider/demo-provider";
import { DemoLecturerProvider } from "@/components/provider/demo-lecturer-provider";
import { DemoStaffProvider } from "@/components/provider/demo-staff-provider";
import { TesterModeBanner } from "@/components/provider/tester-mode-banner";
import { isTesterUser, isTesterLecturer, isTesterStaff } from "@/lib/constants/tester";
import type { DemoLecturer } from "@/lib/constants/tester";
import type { DemoThesis } from "@/components/provider/demo-provider";
import type { DemoLecturerState } from "@/components/provider/demo-lecturer-provider";
import type { DemoStaffState } from "@/components/provider/demo-staff-provider";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const username = session?.user?.username;
  const userRole = session?.user?.role;
  const isTester = isTesterUser(username, userRole);
  const isTesterLec = isTesterLecturer(username, userRole);

  let pendingConsultationsCount = 0;
  // Dosen non-tester: hitung konsultasi pending dari DB
  if (session?.user && session.user.role?.includes('lecturer') && !isTesterLec) {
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

  const demoUser = session?.user
    ? {
        username: session.user.username ?? "",
        name: session.user.name ?? "",
        image: session.user.image ?? null,
      }
    : { username: "", name: "", image: null };

  // ── Tester Mode Mahasiswa: fetch real DB data as initial seed ──────────────
  let initialThesis: Partial<DemoThesis> | null = null;
  let initialLecturers: DemoLecturer[] | null = null;
  let generationYear: string | undefined = undefined;

  if (isTester && username) {
    try {
      const { getStudentProposal } = await import("@/lib/dal/proposal");
      const proposal = await getStudentProposal(username);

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
      generationYear = "20" + username.slice(0, 2);
    } catch (err) {
      console.error("[layout] Failed to fetch student tester initial data:", err);
    }
  }

  // ── Tester Mode Dosen: fetch real DB data as initial seed ──────────────────
  let lecturerInitialData: Partial<DemoLecturerState> | null = null;

  if (isTesterLec && username) {
    try {
      const nip = username;
      const [
        dashboardData,
        consultations,
        seminarApprovals,
        pipelineSupervised,
        pipelineExamined,
        inactiveStudents,
        upcomingAgendas,
        proposalApprovals,
      ] = await Promise.all([
        import("@/lib/dal/lecturer").then(m => m.getLecturerDashboardData(nip)),
        import("@/lib/dal/consultation").then(m => m.getLecturerConsultations(nip)),
        import("@/lib/dal/approval").then(m => m.getLecturerSeminarApprovals(nip, "lecturer")),
        import("@/lib/dal/lecturer").then(m => m.getLecturerPipelineStats(nip, "supervisor")),
        import("@/lib/dal/lecturer").then(m => m.getLecturerPipelineStats(nip, "examiner")),
        import("@/lib/dal/lecturer").then(m => m.getLecturerInactiveStudents(nip)),
        import("@/lib/dal/lecturer").then(m => m.getUpcomingAgendas(nip)),
        import("@/lib/dal/proposal").then(m => m.getPendingProposalApprovals(nip, "lecturer")),
      ]);

      // Hitung konsultasi pending untuk Navbar badge
      pendingConsultationsCount = consultations.filter(
        c => c.status === "requested" || c.status === "reschedule_requested"
      ).length;

      lecturerInitialData = {
        supervised_students: dashboardData.activeSupervised,
        examined_students: dashboardData.activeExamined,
        pipeline_stats: pipelineSupervised,
        examined_pipeline_stats: pipelineExamined,
        inactive_students: inactiveStudents,
        upcoming_agendas: upcomingAgendas,
        proposal_approvals: (proposalApprovals as any[]).map(p => ({
          approval_id: p.approval_id,
          proposal_id: p.proposal_id,
          approval_status: (p.approval_status ?? "pending") as "pending" | "approved" | "rejected",
          title: p.title ?? null,
          student_name: p.student_name,
          student_nim: p.student_nim,
          student_image: p.student_image ?? null,
          created_at: p.created_at ? new Date(p.created_at).toISOString() : new Date().toISOString(),
        })),
        seminar_approvals: (seminarApprovals as any[]).map(s => ({
          approval_id: s.approval_id,
          seminar_id: s.seminar_id,
          type: s.type as "seminar_proposal" | "seminar_hasil" | "pendadaran",
          status: "pending" as const,
          student_name: s.student_name,
          student_nim: s.student_nim,
          thesis_title: s.thesis_title ?? null,
          created_at: s.created_at ? new Date(s.created_at).toISOString() : new Date().toISOString(),
        })),
        consultations: consultations.map(c => ({
          ...c,
          consultation_date: c.consultation_date ? new Date(c.consultation_date) : null,
          created_at: c.created_at ? new Date(c.created_at).toISOString() : new Date().toISOString(),
          updated_at: c.updated_at ? new Date(c.updated_at).toISOString() : new Date().toISOString(),
        })),
        seminar_scores: {},
      };
    } catch (err) {
      console.error("[layout] Failed to fetch lecturer tester initial data:", err);
    }
  }

  const isTesterStaffActive = isTesterStaff(username, userRole, activeRole);

  // ── Tester Mode Staff: fetch real DB data as initial seed ──────────────────
  let staffInitialData: Partial<DemoStaffState> | null = null;

  if (isTesterStaffActive && username) {
    try {
      const isAdminProdi = staffTitle === "admin_prodi";
      const [
        pendingSeminarRequests,
        staffDashboardData,
        graduationStats,
        staffInactiveStudents,
        lecturerWorkloads,
        staffProposalApprovals,
      ] = await Promise.all([
        isAdminProdi ? import("@/lib/dal/staff-seminar").then(m => m.getPendingSeminarRequests()) : Promise.resolve([]),
        import("@/lib/dal/staff").then(m => m.getStaffDashboardData()),
        import("@/lib/dal/staff").then(m => m.getStaffGraduationStats()),
        import("@/lib/dal/staff").then(m => m.getStaffInactiveStudents()),
        import("@/lib/dal/staff").then(m => m.getLecturerWorkloads()),
        import("@/lib/dal/proposal").then(m => m.getPendingProposalApprovals(username, "staff")),
      ]);

      staffInitialData = {
        staff_nip: username,
        staff_name: demoUser.name,
        staff_role: staffTitle,
        all_thesis_students: staffDashboardData.allThesisStudents,
        active_students: staffDashboardData.activeStudents,
        graduated_count: staffDashboardData.graduatedStudents.length,
        graduation_stats: graduationStats,
        inactive_students: staffInactiveStudents,
        lecturer_workloads: lecturerWorkloads,
        pending_seminar_requests: pendingSeminarRequests,
        proposal_approvals: (staffProposalApprovals as any[]).map(p => ({
          approval_id: p.approval_id,
          proposal_id: p.proposal_id,
          approval_status: (p.approval_status ?? "pending") as "pending" | "approved" | "rejected",
          title: p.title ?? null,
          student_name: p.student_name,
          student_nim: p.student_nim,
          student_image: p.student_image ?? null,
          created_at: p.created_at ? new Date(p.created_at).toISOString() : new Date().toISOString(),
        })),
      };
    } catch (err) {
      console.error("[layout] Failed to fetch staff tester initial data:", err);
    }
  }

  const isAnyTesterActive = isTester || isTesterLec || isTesterStaffActive;

  return (
    <DemoProvider
      isTester={isTester}
      user={demoUser}
      initialThesis={initialThesis}
      initialLecturers={initialLecturers}
      generationYear={generationYear}
    >
      <DemoLecturerProvider
        isTesterLecturer={isTesterLec}
        user={demoUser}
        initialData={lecturerInitialData}
      >
        <DemoStaffProvider
          isTesterStaff={isTesterStaffActive}
          user={{ username: demoUser.username, name: demoUser.name }}
          staffRole={staffTitle}
          initialData={staffInitialData}
        >
          <div className="flex min-h-screen flex-col">
            <div className="sticky top-0 z-50">
              {isAnyTesterActive && <TesterModeBanner />}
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
            </div>
            <main className="flex-1 flex flex-col">
              {children}
            </main>
            <Footer />
          </div>
        </DemoStaffProvider>
      </DemoLecturerProvider>
    </DemoProvider>
  );
}
