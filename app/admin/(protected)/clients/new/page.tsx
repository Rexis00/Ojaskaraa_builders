import Link from "next/link";
import { NewClientForm } from "@/components/clients/NewClientForm";

export default function NewClientPage() {
  return (
    <div>
      <Link href="/admin/clients" className="text-sm text-bone/60 hover:text-gold-200">
        ← Client Homes
      </Link>
      <h1 className="mb-6 mt-3 font-display text-2xl text-gold-metal">Add a client</h1>
      <NewClientForm />
    </div>
  );
}
