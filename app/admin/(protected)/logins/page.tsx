import { PageHeader } from "@/components/admin/AdminUI";
import { LoginsManager } from "@/components/admin/logins/LoginsManager";
import { requireMain } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Logins" };

export default async function LoginsPage() {
  const me = await requireMain();
  const logins = await prisma.adminUser.findMany({
    orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return (
    <div className="max-w-3xl">
      <PageHeader
        icon="people"
        title="Logins"
        intro="Only you can see this page. Make a login for the business owner here. They make the logins for their clients from Client Homes."
      />
      <LoginsManager myId={me.id} logins={logins.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() }))} />
    </div>
  );
}
