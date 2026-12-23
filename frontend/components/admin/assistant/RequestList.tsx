import Link from "next/link";
import { RequestCard, type RequestView } from "./RequestCard";

/** The owner's own requests, newest first. On the home page only the latest few, with a link to the rest. */
export function RequestList({ requests, limit }: { requests: RequestView[]; limit?: number }) {
  if (!requests.length) return null;
  const shown = limit ? requests.slice(0, limit) : requests;
  return (
    <section aria-labelledby="your-requests" className="mt-8">
      <h2 id="your-requests" className="mb-4 text-2xl font-bold text-plum-900">
        Your requests
      </h2>
      <ul className="grid gap-4">
        {shown.map((r) => (
          <RequestCard key={r.id} request={r} view="owner" />
        ))}
      </ul>
      {limit && requests.length > limit && (
        <Link href="/admin/assistant" className="mt-4 inline-flex min-h-12 items-center text-lg font-semibold text-plum-800 underline underline-offset-4">
          See all your requests
        </Link>
      )}
    </section>
  );
}
