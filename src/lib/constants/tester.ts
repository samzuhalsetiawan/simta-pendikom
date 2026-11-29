// === Tester Mode Configuration ===
// Semua konfigurasi untuk fitur "Tester Mode" yang berjalan di branch feat/tester-mode.
// State tersimpan di sessionStorage browser dan otomatis hilang saat tab ditutup.

export const TESTER_USERNAME =
    process.env.NEXT_PUBLIC_TESTER_USERNAME || "tester_mahasiswa";

/** Returns true if the given username is the designated tester account. */
export function isTesterUser(username?: string | null): boolean {
    if (!username) return false;
    return username === TESTER_USERNAME;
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
