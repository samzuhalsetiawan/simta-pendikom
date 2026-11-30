/**
 * Demo Lecturer Dashboard View
 *
 * Server Component wrapper — mengambil MultiRoleSwitcher (RSC) dan melewatkannya
 * sebagai prop ke DemoLecturerDashboardClient (Client Component).
 * Semua data dashboard berasal dari DemoLecturerProvider (sessionStorage).
 */

import { MultiRoleSwitcher } from "../_components/shared/multi-role-switcher";
import DemoLecturerDashboardClient from "./demo-lecturer-dashboard-client";

export default async function DemoLecturerDashboardView() {
    const roleSwitcher = <MultiRoleSwitcher />;
    return <DemoLecturerDashboardClient roleSwitcher={roleSwitcher} />;
}
