import { redirect } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminUI";
import { MyPasswordForm } from "@/components/admin/logins/MyPasswordForm";
import { Card, CardTitle } from "@/components/simple/ui";
import { getSessionUser, isMain } from "@/lib/auth";

export const metadata = { title: "My login" };

export default async function MyLoginPage() {
  const me = await getSessionUser();
  if (!me) redirect("/admin/login");
  return (
    <div className="max-w-2xl">
      <PageHeader icon="settings" title="My login" intro="Your email and your own password." />
      <Card className="mb-6">
        <dl className="grid gap-3 rounded-xl bg-paper px-4 py-4 text-base sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-sm text-plum-500">Email</dt>
            <dd className="break-all font-semibold text-plum-900">{me.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-plum-500">Type of login</dt>
            <dd className="font-semibold text-plum-900">{isMain(me) ? "Main account" : "Admin"}</dd>
          </div>
        </dl>
      </Card>
      <Card>
        <CardTitle icon="key" title="Change my password" />
        <MyPasswordForm />
      </Card>
    </div>
  );
}
