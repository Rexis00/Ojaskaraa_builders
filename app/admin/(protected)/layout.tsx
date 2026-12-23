import { redirect } from "next/navigation";
import { getSessionUser, isMain } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  const main = isMain(user);
  const [newEnquiryCount, newMessageCount, requestCount] = await Promise.all([
    prisma.enquiry.count({ where: { status: "new" } }),
    prisma.homeMessage.count({ where: { from: "client", readAt: null } }),
    main ? prisma.assistantRequest.count({ where: { status: { not: "done" } } }) : 0,
  ]);

  return (
    <div className="flex min-h-screen bg-paper text-plum-900">
      <AdminSidebar email={user.email} main={main} newEnquiryCount={newEnquiryCount} newMessageCount={newMessageCount} requestCount={requestCount} />
      <main className="min-w-0 flex-1 overflow-x-hidden px-4 pb-16 pt-24 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
