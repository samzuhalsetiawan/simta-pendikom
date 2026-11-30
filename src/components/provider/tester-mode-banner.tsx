"use client";

import { useDemo } from "@/components/provider/demo-provider";
import { FlaskConical, RotateCcw } from "lucide-react";

/**
 * Banner ringkas yang muncul di bawah Navbar ketika user login sebagai
 * akun tester. Menampilkan label "Mode Tester" dan tombol Reset Simulasi.
 */
export function TesterModeBanner() {
    const demo = useDemo();
    if (!demo?.isActive) return null;

    return (
        <div className="sticky top-0 z-50 bg-amber-50/95 dark:bg-amber-950/95 backdrop-blur-md border-b border-amber-500/30 px-4 py-2 flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-medium">
                <FlaskConical className="h-4 w-4 shrink-0" />
                <span>
                    Mode Tester — semua data bersifat lokal &amp; hilang saat tab ditutup.
                </span>
            </div>
            <button
                onClick={demo.resetDemo}
                className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 font-semibold transition-colors shrink-0"
            >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Simulasi
            </button>
        </div>
    );
}
