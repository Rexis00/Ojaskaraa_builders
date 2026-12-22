import Link from "next/link";
import { NewClientForm } from "@/components/clients/NewClientForm";
import { Icon } from "@/components/simple/Icon";

export default function NewClientPage() {
  return (
    <div className="mx-auto max-w-2xl text-plum-900">
      <Link
        href="/admin/clients"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-base font-semibold text-plum-700 hover:text-plum-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
      >
        <Icon name="back" className="h-5 w-5" />
        All client homes
      </Link>
      <h1 className="mt-2 font-display text-3xl text-plum-900 sm:text-4xl">Add a client</h1>
      <p className="mb-6 mt-2 text-lg text-plum-500">Three short steps. The client then gets their own page to follow their home.</p>
      <NewClientForm />
    </div>
  );
}
