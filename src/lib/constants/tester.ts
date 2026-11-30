// === Tester Mode Configuration ===
// Semua konfigurasi untuk fitur "Tester Mode" yang berjalan di branch feat/tester-mode.
// State tersimpan di sessionStorage browser dan otomatis hilang saat tab ditutup.

export const TESTER_USERNAME =
    process.env.NEXT_PUBLIC_TESTER_USERNAME || "tester_mahasiswa";

/** Daftar NIP dosen yang diizinkan menggunakan Tester Mode Dosen. */
export const TESTER_NIPS = new Set<string>([
    "200680517601",
]);

/** Returns true if the given username is a designated tester lecturer account. */
export function isTesterLecturer(username?: string | null): boolean {
    if (!username) return false;
    return TESTER_NIPS.has(username);
}

/** Returns true if the given username is any kind of tester (mahasiswa atau dosen). */
export function isAnyTester(username?: string | null): boolean {
    return isTesterUser(username) || isTesterLecturer(username);
}

/** Daftar NIM mahasiswa angkatan 2023 yang diizinkan menggunakan Tester Mode. */
export const TESTER_NIMS = new Set<string>([
    "2305176001", "2305176002", "2305176003", "2305176004", "2305176005",
    "2305176006", "2305176007", "2305176008", "2305176009", "2305176010",
    "2305176011", "2305176012", "2305176013", "2305176014", "2305176015",
    "2305176016", "2305176018", "2305176019", "2305176020", "2305176021",
    "2305176022", "2305176023", "2305176024", "2305176025", "2305176027",
    "2305176029", "2305176030", "2305176032", "2305176033", "2305176034",
    "2305176035", "2305176037", "2305176038", "2305176039", "2305176040",
    "2305176041", "2305176042", "2305176043", "2305176044", "2305176045",
    "2305176046", "2305176047", "2305176048", "2305176049", "2305176050",
    "2305176051", "2305176052", "2305176053", "2305176054", "2305176055",
    "2305176056", "2305176057", "2305176058", "2305176059", "2305176060",
    "2305176061", "2305176062", "2305176063", "2305176064", "2305176065",
    "2305176066", "2305176067", "2305176068", "2305176069", "2305176070",
    "2305176071", "2305176073", "2305176074", "2305176076", "2305176077",
    "2305176078", "2305176079", "2305176080", "2305176081", "2305176082",
]);

/** Returns true if the given username is a designated tester account. */
export function isTesterUser(username?: string | null): boolean {
    if (!username) return false;
    return username === TESTER_USERNAME || TESTER_NIMS.has(username);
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
