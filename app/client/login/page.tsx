import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/clients/portal/forms";
import { getStrings } from "@/components/clients/portal/lang";
import { LangSwitch } from "@/components/clients/portal/LangSwitch";
import { Icon } from "@/components/simple/Icon";
import { Button } from "@/components/simple/ui";
import { FramedPhoto } from "@/components/ui/Frame";
import { getClient } from "@/lib/clientAuth";
import { telHref, whatsappHref } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Client login" };

export default async function ClientLoginPage() {
  if (await getClient()) redirect("/client");
  const [{ lang, t }, settings] = await Promise.all([
    getStrings(),
    prisma.siteSettings.findUnique({ where: { id: "singleton" }, select: { phone: true } }),
  ]);
  const phone = settings?.phone;

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-h-12 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500">
          <Image src="/logo-mark.png" alt="" width={44} height={44} priority />
          <span className="text-lg font-bold text-plum-900">{t.brand}</span>
        </Link>
        <LangSwitch lang={lang} />
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-2 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-8">
        <div className="mx-auto w-full max-w-md lg:mx-0">
          <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_10px_30px_-22px_rgba(43,29,63,0.35)] sm:p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-plum-100 text-plum-800">
              <Icon name="home" className="h-7 w-7" />
            </span>
            <h1 className="mt-4 text-[1.75rem] font-bold leading-tight text-plum-900 sm:text-3xl">{t.loginTitle}</h1>
            <p className="mb-7 mt-2 text-plum-500">{t.loginIntro}</p>
            <SignInForm lang={lang} />
          </section>

          <section className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-plum-900">
              <Icon name="key" className="h-5 w-5 text-plum-500" />
              {t.forgotTitle}
            </h2>
            <p className="mt-1 text-plum-500">{t.forgotHelp}</p>
            {phone ? (
              <div className="mt-4 grid gap-3">
                <Button href={telHref(phone)} kind="outline" icon="phone" className="tabular-nums">
                  {t.callNumber(phone)}
                </Button>
                <Button href={whatsappHref(phone, t.forgotTitle)} kind="whatsapp" icon="chat">
                  {t.whatsappUs}
                </Button>
              </div>
            ) : null}
          </section>
        </div>

        <div className="hidden lg:block">
          <FramedPhoto src="/uploads/real/render-3d.jpg" alt="" ratio={0.92} sizes="560px" priority />
        </div>
      </main>
    </div>
  );
}
