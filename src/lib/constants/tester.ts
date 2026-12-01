// === Tester Mode Configuration ===
// Semua konfigurasi untuk fitur "Tester Mode" yang berjalan di branch feat/tester-mode.
// Pada branch ini, seluruh akun yang login otomatis berada dalam Mode Tester
// (state tersimpan di sessionStorage browser dan otomatis hilang saat tab ditutup).

/** Returns true if the given user is in student tester mode. */
export function isTesterUser(username?: string | null, role?: string | null): boolean {
    if (!username) return false;
    if (role) return role.includes("student");
    return true;
}

/** Returns true if the given user is in lecturer tester mode. */
export function isTesterLecturer(username?: string | null, role?: string | null): boolean {
    if (!username) return false;
    if (role) return role.includes("lecturer");
    return true;
}

/** Returns true if the given user is in staff tester mode. */
export function isTesterStaff(
    username?: string | null,
    role?: string | null,
    activeRole?: string | null
): boolean {
    if (!username) return false;
    if (role) {
        if (!role.includes("staff")) return false;
        if (activeRole) return activeRole === "staff";
        return true;
    }
    return true;
}

/** Returns true if the given username is any kind of tester (mahasiswa, dosen, atau staff). */
export function isAnyTester(
    username?: string | null,
    role?: string | null,
    activeRole?: string | null
): boolean {
    return (
        isTesterUser(username, role) ||
        isTesterLecturer(username, role) ||
        isTesterStaff(username, role, activeRole)
    );
}

// === Seed Data Types ===

export type DemoLecturer = {
    nip: string;
    name: string;
    image: string | null;
    role: "supervisor" | "examiner";
    position: number;
};

export type DemoApproval = {
    lecturer_nip: string;
    lecturer_name: string;
    role: string;
    status: "pending" | "approved" | "rejected";
    rejection_reason: string | null;
};

// === Seed Data ===

export const DEMO_THESIS_ID = "demo-thesis-00000000-0000-0000-0000";
export const DEMO_SEMPRO_ID  = "demo-sempro-00000000-0000-0000-0000";
export const DEMO_SEMHAS_ID  = "demo-semhas-00000000-0000-0000-0000";
export const DEMO_SIDANG_ID  = "demo-sidang-00000000-0000-0000-0000";

/** Dosen pembimbing dan penguji yang akan berperan dalam simulasi. */
export const DEMO_LECTURERS: DemoLecturer[] = [
    {
        nip: "demo_dosen_1",
        name: "Dr. Andi Rahmat, M.Kom.",
        image: null,
        role: "supervisor",
        position: 1,
    },
    {
        nip: "demo_dosen_2",
        name: "Prof. Siti Nurhaliza, M.T.",
        image: null,
        role: "supervisor",
        position: 2,
    },
    {
        nip: "demo_dosen_3",
        name: "Dr. Budi Santoso, M.Pd.",
        image: null,
        role: "examiner",
        position: 1,
    },
];

/** Delay dalam milidetik per dosen untuk simulasi persetujuan bertahap. */
export const APPROVAL_DELAY_PER_LECTURER_MS = 1500;

/** Delay tambahan untuk Staff setelah semua dosen menyetujui. */
export const APPROVAL_DELAY_STAFF_MS = 2000;

/** Delay untuk penjadwalan seminar oleh Staff setelah permohonan diterima. */
export const SCHEDULE_DELAY_MS = 3000;

/** Delay antara seminar dijadwalkan → dimulai (QR aktif). */
export const SEMINAR_START_DELAY_MS = 4000;

/** Delay antara seminar dimulai → selesai (nilai keluar). */
export const SEMINAR_COMPLETE_DELAY_MS = 5000;

/** Delay untuk persetujuan konsultasi oleh dosen. */
export const CONSULTATION_APPROVE_DELAY_MS = 1500;

/** Delay antara konsultasi dijadwalkan → selesai (QR di-scan). */
export const CONSULTATION_COMPLETE_DELAY_MS = 3000;

/** Checklist kelulusan awal (semua belum dicentang). */
export const DEMO_GRADUATION_CHECKLIST_IDS = [
    "transkrip_nilai",
    "surat_persetujuan_ta",
    "slip_ukt",
    "ktm",
    "sumbangan_buku",
    "bebas_perpus",
    "krs",
    "skl",
    "toefl",
];

// === Lecturer Tester Mode Seed Data ===

/** ID simulasi task untuk dosen tester. */
export const DEMO_LEC_PROPOSAL_THESIS_ID = "demo-lec-proposal-thesis-00000001";
export const DEMO_LEC_PROPOSAL_APPROVAL_ID = 99001;

export const DEMO_LEC_SEMPRO_ID = "demo-lec-sempro-00000001";
export const DEMO_LEC_SEMHAS_ID = "demo-lec-semhas-00000001";
export const DEMO_LEC_PENDADARAN_ID = "demo-lec-pendadaran-00000001";

export const DEMO_LEC_CONS_REQUESTED_ID = "demo-lec-cons-requested-00000001";
export const DEMO_LEC_CONS_SCHEDULED_ID = "demo-lec-cons-scheduled-00000001";

/** Mahasiswa simulasi yang mengirimkan task ke dosen tester. */
export type DemoStudentTask = {
    nim: string;
    name: string;
    image: string | null;
    thesis_id: string;
    thesis_title: string;
};

export const DEMO_LEC_STUDENT_A: DemoStudentTask = {
    nim: "2305176001",
    name: "Ahmad Fauzi",
    image: null,
    thesis_id: "demo-lec-thesis-student-a",
    thesis_title: "Sistem Informasi Manajemen Perpustakaan Berbasis Web",
};

export const DEMO_LEC_STUDENT_B: DemoStudentTask = {
    nim: "2305176002",
    name: "Bagas Pratama",
    image: null,
    thesis_id: "demo-lec-thesis-student-b",
    thesis_title: "Pengembangan Aplikasi Monitoring Kehadiran Mahasiswa dengan QR Code",
};
