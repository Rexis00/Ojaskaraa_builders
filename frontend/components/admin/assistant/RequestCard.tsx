import { Icon, type IconName } from "@/components/simple/Icon";
import { Badge, type Tone } from "@/components/simple/ui";
import { RequestControls } from "./RequestControls";

export type RequestView = {
  id: string;
  fromName: string;
  body: string;
  status: string;
  reply: string | null;
  createdAt: Date;
  doneAt: Date | null;
  photos: { id: string }[];
};

/** How a request's status reads: to the owner who asked, and to the main account doing it. */
const LOOK: Record<string, { tone: Tone; icon: IconName; owner: string; main: string }> = {
  new: { tone: "red", icon: "alert", owner: "Sent", main: "New" },
  doing: { tone: "amber", icon: "clock", owner: "Working on it", main: "Working on it" },
  done: { tone: "green", icon: "check", owner: "Done", main: "Done" },
};

export const when = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(d);

export function RequestCard({ request, view }: { request: RequestView; view: "owner" | "main" }) {
  const look = LOOK[request.status] ?? LOOK.new;
  return (
    <li
      className={`min-w-0 rounded-2xl border-2 bg-white p-4 sm:p-5 ${
        view === "main" && request.status === "new" ? "border-red-200" : request.status === "done" ? "border-emerald-100" : "border-line"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base text-plum-500">
          {view === "main" && <strong className="font-semibold text-plum-900">{request.fromName} · </strong>}
          {when(request.createdAt)}
        </p>
        <Badge tone={look.tone} icon={look.icon}>
          {view === "owner" ? look.owner : look.main}
        </Badge>
      </div>
      <p className="mt-2 whitespace-pre-wrap break-words text-lg leading-relaxed text-plum-900">{request.body}</p>
      {request.photos.length > 0 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {request.photos.map((p, i) => (
            <a
              key={p.id}
              href={`/api/admin/assistant-file/photo/${p.id}`}
              target="_blank"
              rel="noopener"
              className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-gold-500"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/admin/assistant-file/thumb/${p.id}`}
                alt={`Photo ${i + 1} (opens full size)`}
                loading="lazy"
                className="h-20 w-24 rounded-lg object-cover ring-1 ring-line"
              />
            </a>
          ))}
        </div>
      )}
      {request.status === "done" && (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-emerald-50 px-4 py-3 text-base text-emerald-900">
          <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="min-w-0 break-words">
            {request.reply ? <span className="whitespace-pre-wrap">{request.reply}</span> : "Done."}
            {request.doneAt && <span className="block text-sm text-emerald-700">{when(request.doneAt)}</span>}
          </p>
        </div>
      )}
      {view === "main" && <RequestControls id={request.id} status={request.status} from={request.fromName} />}
    </li>
  );
}
