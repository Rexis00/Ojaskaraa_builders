import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/client/actions";
import { Icon } from "@/components/simple/Icon";
import { buttonClass } from "@/components/simple/ui";
import { LangSwitch } from "./LangSwitch";
import { STRINGS, type Lang } from "./strings";

export function PortalHeader({ name, preview, lang }: { name: string; preview?: boolean; lang: Lang }) {
  const t = STRINGS[lang];
  return (
    <header className="border-b border-line bg-white">
      {preview && (
        <p className="flex items-center justify-center gap-2 bg-gold-200 px-5 py-2.5 text-center text-base font-semibold text-plum-900">
          <Icon name="eye" className="h-5 w-5 shrink-0" />
          {t.previewBar(name)}
        </p>
      )}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <Link
          href="/client"
          className="flex min-h-12 w-full min-w-0 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500 sm:w-auto sm:flex-1"
        >
          <Image src="/logo-mark.png" alt={t.brand} width={44} height={44} priority className="shrink-0" />
          <span className="min-w-0">
            <span className="block truncate text-lg font-bold leading-tight text-plum-900">{name}</span>
            <span className="block truncate text-sm text-plum-500">{t.brand}</span>
          </span>
        </Link>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
          <LangSwitch lang={lang} />
          {!preview && (
            <form action={signOut}>
              <button className={`${buttonClass("outline", true)} min-h-12 whitespace-nowrap px-3.5`}>
                <Icon name="logout" className="h-5 w-5" />
                <span>{t.signOut}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
