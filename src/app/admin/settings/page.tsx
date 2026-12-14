import { getCompanySettings } from "@/lib/queries";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const settings = await getCompanySettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
