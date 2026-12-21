import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/clients/portal/forms";
import { FramedPhoto } from "@/components/ui/Frame";
import { getClient } from "@/lib/clientAuth";
import { telHref } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Client login" };

export default async function ClientLoginPage() {
  if (await getClient()) redirect("/client");
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" }, select: { phone: true } });

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-16 px-5 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-block">
          <Image src="/logo-mark.png" alt="Ojaskaraa Builders" width={52} height={52} priority />
        </Link>
        <h1 className="mt-10 font-serif text-4xl leading-tight md:text-5xl">Watch your home take shape</h1>
        <p className="mb-10 mt-5 leading-relaxed text-bone/70">Sign in with the username and password we sent you.</p>
        <SignInForm />
        <p className="mt-10 text-sm leading-relaxed text-bone/65">
          Can’t sign in?{" "}
          {settings?.phone ? (
            <a href={telHref(settings.phone)} className="text-gold-200 underline decoration-gold-200/40 underline-offset-4">
              Call {settings.phone}
            </a>
          ) : (
            "Call us"
          )}{" "}
          and we will make you a new password.
        </p>
      </div>
      <div className="hidden lg:block">
        <FramedPhoto src="/uploads/real/render-3d.jpg" alt="" ratio={0.92} sizes="560px" priority />
      </div>
    </main>
  );
}
