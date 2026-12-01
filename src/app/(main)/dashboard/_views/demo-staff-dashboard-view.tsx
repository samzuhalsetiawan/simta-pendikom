/**
 * Demo Staff Dashboard View
 *
 * Server Component wrapper — mengambil MultiRoleSwitcher (RSC) dan melewatkannya
 * sebagai prop ke DemoStaffDashboardClient (Client Component).
 * Semua data dashboard berasal dari DemoStaffProvider (sessionStorage).
 */

import { MultiRoleSwitcher } from "../_components/shared/multi-role-switcher";
import DemoStaffDashboardClient from "./demo-staff-dashboard-client";

export default async function DemoStaffDashboardView() {
    const roleSwitcher = <MultiRoleSwitcher />;
    return <DemoStaffDashboardClient roleSwitcher={roleSwitcher} />;
}
