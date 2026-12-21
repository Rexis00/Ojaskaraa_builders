import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/client/actions";

export function PortalHeader({ name, preview }: { name: string; preview?: boolean }) {
  return (
    <header className="border-b border-bone/10">
      {preview && (
        <p className="bg-gold-200 px-5 py-2 text-center text-sm font-medium text-ink-950">
          Preview: this is what {name} sees. Only you can see this bar.
        </p>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/client" className="flex min-w-0 items-center gap-3">
          <Image src="/logo-mark.png" alt="Ojaskaraa Builders" width={40} height={40} priority />
          <span className="truncate text-sm text-bone/80">{name}</span>
        </Link>
        {!preview && (
          <form action={signOut}>
            <button className="min-h-11 whitespace-nowrap text-sm text-bone/70 transition-colors duration-500 hover:text-gold-200">Sign out</button>
          </form>
        )}
      </div>
    </header>
  );
}
