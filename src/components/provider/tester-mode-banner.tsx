"use client";

import { useDemo } from "@/components/provider/demo-provider";
import { useDemoLecturer } from "@/components/provider/demo-lecturer-provider";
import { useDemoStaff } from "@/components/provider/demo-staff-provider";
import { FlaskConical, RotateCcw } from "lucide-react";

/**
 * Banner ringkas yang muncul di paling atas (di atas Navbar) ketika user login
 * sebagai akun tester mahasiswa, dosen, ATAU staff.
 * Menampilkan label "Mode Tester" dan tombol Reset Simulasi.
 */
export function TesterModeBanner() {
    const demoStudent = useDemo();
    const demoLecturer = useDemoLecturer();
    const demoStaff = useDemoStaff();

    // Aktif jika salah satu context aktif
    const isActive = demoStudent?.isActive || demoLecturer?.isActive || demoStaff?.isActive;
    if (!isActive) return null;

    const handleReset = () => {
        if (demoStudent?.isActive) demoStudent.resetDemo();
        if (demoLecturer?.isActive) demoLecturer.resetDemo();
        if (demoStaff?.isActive) demoStaff.resetDemo();
    };

    return (
        <div className="bg-amber-50/95 dark:bg-amber-950/95 backdrop-blur-md border-b border-amber-500/30 px-4 py-2 flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium">
                <FlaskConical className="h-4 w-4 shrink-0" />
                <span>
                    Mode Tester. Mohon untuk mengisi kuisioner berikut:{" "}
                    <a
                        href="https://forms.gle/Nf2Nury27XNytAoAA"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-semibold hover:text-amber-900 dark:hover:text-amber-200 transition-colors"
                    >
                        https://forms.gle/Nf2Nury27XNytAoAA
                    </a>
                </span>
            </div>
            <button
                onClick={handleReset}
                className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 font-semibold transition-colors shrink-0"
            >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Simulasi
            </button>
        </div>
    );
}

