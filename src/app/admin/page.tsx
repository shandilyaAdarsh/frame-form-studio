import type { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getBackendMode, getLocalAdminPassword } from "@/lib/supabase/config";
import {
  listEnquiries,
  listProjects,
  listServices,
  getSiteSettings,
} from "@/lib/data/repository";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  const mode = getBackendMode();
  const localPasswordConfigured = Boolean(getLocalAdminPassword());

  if (!admin) {
    return (
      <AdminConsole
        initialUser={null}
        backendMode={mode}
        localPasswordConfigured={localPasswordConfigured}
        initialProjects={[]}
        initialServices={[]}
        initialEnquiries={[]}
        initialSettings={null}
      />
    );
  }

  const [projects, services, enquiries, settings] = await Promise.all([
    listProjects({ includeUnpublished: true }),
    listServices({ includeUnpublished: true }),
    listEnquiries(),
    getSiteSettings(),
  ]);

  return (
    <AdminConsole
      initialUser={admin}
      backendMode={mode}
      localPasswordConfigured={localPasswordConfigured}
      initialProjects={projects}
      initialServices={services}
      initialEnquiries={enquiries}
      initialSettings={settings}
    />
  );
}
