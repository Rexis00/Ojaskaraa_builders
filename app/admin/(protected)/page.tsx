import Link from "next/link";
import { AppPrompt, ADMIN_APP_TEXT, MAIN_APP_TEXT } from "@/components/simple/AppPrompt";
import { pushPublicKey } from "@/lib/push";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isMain } from "@/lib/auth";
import { AssistantBox } from "@/components/admin/assistant/AssistantBox";
import { RequestList } from "@/components/admin/assistant/RequestList";
import { NavIcon, type NavIconKey } from "@/components/admin/NavIcons";
import { Icon } from "@/components/simple/Icon";
import { Badge } from "@/components/simple/ui";

type Tile = { href: string; label: string; icon: NavIconKey; description: string };

const WEBSITE: Tile[] = [
  { href: "/admin/hero", label: "Introduction Video", icon: "video", description: "The video people see first on your homepage." },
  { href: "/admin/projects", label: "Our Projects", icon: "grid", description: "Buildings you have built, with photos." },
  { href: "/admin/design-portfolio", label: "Design Portfolio", icon: "image", description: "Inside and outside designs you want to show." },
  { href: "/admin/construction-projects", label: "Construction Projects", icon: "building", description: "Photos from sites you are building or have finished." },
  { href: "/admin/services", label: "Services", icon: "tools", description: "The work you offer, step by step." },
  { href: "/admin/team", label: "Team", icon: "people", description: "Chairman and Managing Director, with photo and message." },
  { href: "/admin/testimonials", label: "Reviews", icon: "star", description: "What happy clients say: words, videos and photos." },
  { href: "/admin/social", label: "Social", icon: "share", description: "Instagram, Facebook and TikTok posts on your site." },
  { href: "/admin/media-coverage", label: "Media Coverage", icon: "newspaper", description: "News, TV and podcast stories about you." },
];

const EVERY_DAY: Tile[] = [
  { href: "/admin/clients", label: "Client Homes", icon: "home", description: "Each client's home: progress, photos, payments and messages." },
  { href: "/admin/enquiries", label: "Enquiries", icon: "mail", description: "Messages from people who filled in the contact form." },
];

const SETTINGS: Tile[] = [
  { href: "/admin/cost-estimator", label: "Cost Estimator Rates", icon: "calculator", description: "Prices used by the cost calculator on your site." },
  { href: "/admin/settings", label: "Site Settings", icon: "settings", description: "Phone numbers, address, email and social links." },
];

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kathmandu" }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function today() {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kathmandu" }).format(new Date());
}

const focusRing = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500";

export default async function AdminHomePage() {
  const user = await getSessionUser();
  const main = isMain(user);
  const [newEnquiries, unreadMessages, homesInProgress, waitingRequests, myRequests] = await Promise.all([
    prisma.enquiry.count({ where: { status: "new" } }),
    prisma.homeMessage.count({ where: { from: "client", readAt: null } }),
    prisma.home.count({ where: { finished: false } }),
    main ? prisma.assistantRequest.count({ where: { status: { not: "done" } } }) : 0,
    !main && user
      ? prisma.assistantRequest.findMany({
          where: { fromId: user.id },
          orderBy: { createdAt: "desc" },
          take: 4,
          include: { photos: { select: { id: true }, orderBy: { order: "asc" } } },
        })
      : [],
  ]);
  const allClear = newEnquiries === 0 && unreadMessages === 0 && waitingRequests === 0;

  // The main account: just its two jobs. The rest of the admin is one tap away, for doing requests.
  if (main) {
    const ownerLogins = await prisma.adminUser.count({ where: { role: "admin" } });
    return (
      <div>
        <header className="mb-10">
          <p className="text-base font-semibold text-plum-500">{today()}</p>
          <h1 className="mt-1 font-serif text-4xl font-semibold leading-tight text-plum-900 sm:text-5xl">{greeting()}</h1>
          <p className="mt-3 max-w-2xl text-lg text-plum-500">
            {waitingRequests ? "The business owner has asked for something." : "No requests are waiting for you."}
          </p>
        </header>

        <div className="-mt-4 mb-10">
          <AppPrompt audience="admin" publicKey={pushPublicKey()} text={MAIN_APP_TEXT} />
        </div>

        <div className="mb-12 grid gap-5 md:grid-cols-2">
          <BigTile
            href="/admin/assistant"
            icon="list"
            label="Requests"
            description="What the business owner asked for in the Ojaskaraa Assistant."
            count={waitingRequests}
            countLabel={waitingRequests === 1 ? "request waiting" : "requests waiting"}
            calmLabel="No requests waiting"
          />
          <BigTile
            href="/admin/logins"
            icon="key"
            label="Logins"
            description="Make a login for the business owner, or give them a new password."
            count={0}
            countLabel=""
            calmLabel={ownerLogins ? `${ownerLogins} owner ${ownerLogins === 1 ? "login" : "logins"}` : "No owner login yet"}
          />
        </div>

        <details className="group rounded-2xl border-2 border-line bg-white">
          <summary className={`flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl px-5 text-lg font-bold text-plum-800 [&::-webkit-details-marker]:hidden ${focusRing}`}>
            <span className="flex-1">
              Everything else in the admin
              <span className="block text-base font-normal text-plum-500">Client homes, website pages and settings, for when you do a request.</span>
            </span>
            <Icon name="arrow" className="h-5 w-5 shrink-0 transition-transform group-open:rotate-90" />
          </summary>
          <div className="grid gap-4 px-5 pb-6 pt-2">
            <TileGrid tiles={[...EVERY_DAY, ...WEBSITE, ...SETTINGS]} />
          </div>
        </details>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-10">
        <p className="text-base font-semibold text-plum-500">{today()}</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold leading-tight text-plum-900 sm:text-5xl">{greeting()}</h1>
        <p className="mt-3 max-w-2xl text-lg text-plum-500">
          {allClear
            ? "Everything is up to date. Nothing new is waiting for you."
            : "Some things are waiting for you. They are shown with a red number."}
        </p>
        {user?.email && <p className="sr-only">Signed in as {user.email}</p>}
      </header>

      {!main && (
        <div className="-mt-4 mb-12">
          <AssistantBox />
          <RequestList requests={myRequests} limit={3} />
        </div>
      )}

      <div className="-mt-4 mb-10">
        <AppPrompt audience="admin" publicKey={pushPublicKey()} text={ADMIN_APP_TEXT} />
      </div>

      <section aria-labelledby="every-day" className="mb-12">
        <GroupHeading id="every-day" title="Every day" note="Check these first." />
        <div className="grid gap-5 md:grid-cols-2">
          <BigTile
            href="/admin/clients"
            icon="home"
            label="Client Homes"
            description="Each client's home: progress, photos, payments and messages."
            count={unreadMessages}
            countLabel={unreadMessages === 1 ? "new message" : "new messages"}
            calmLabel="No new messages"
            extra={`${homesInProgress} ${homesInProgress === 1 ? "home" : "homes"} being built`}
          />
          <BigTile
            href="/admin/enquiries"
            icon="mail"
            label="Enquiries"
            description="Messages from people who filled in the contact form."
            count={newEnquiries}
            countLabel={newEnquiries === 1 ? "new enquiry" : "new enquiries"}
            calmLabel="No new enquiries"
          />
        </div>
      </section>

      <section aria-labelledby="your-website" className="mb-12">
        <GroupHeading id="your-website" title="Your website" note="Change what visitors see. Tap a box to open it." />
        <TileGrid tiles={WEBSITE} />
      </section>

      <section aria-labelledby="settings">
        <GroupHeading id="settings" title="Settings" note="You rarely need to change these." />
        <TileGrid tiles={SETTINGS} />
      </section>
    </div>
  );
}

function GroupHeading({ id, title, note }: { id: string; title: string; note: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 id={id} className="text-2xl font-bold text-plum-900">
        {title}
      </h2>
      <p className="text-base text-plum-500">{note}</p>
    </div>
  );
}

function BigTile({
  href,
  icon,
  label,
  description,
  count,
  countLabel,
  calmLabel,
  extra,
}: {
  href: string;
  icon: NavIconKey;
  label: string;
  description: string;
  count: number;
  countLabel: string;
  calmLabel: string;
  extra?: string;
}) {
  const waiting = count > 0;
  return (
    <Link
      href={href}
      className={`group relative flex flex-col gap-5 overflow-hidden rounded-3xl border-2 bg-white p-6 shadow-[0_14px_40px_-28px_rgba(43,29,63,0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-26px_rgba(43,29,63,0.5)] sm:p-7 ${
        waiting ? "border-red-200 hover:border-red-400" : "border-line hover:border-plum-700"
      } ${focusRing}`}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-plum-800 text-white">
          <NavIcon icon={icon} className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-bold text-plum-900">{label}</p>
          <p className="mt-1 text-base text-plum-500">{description}</p>
        </div>
        {waiting && (
          <span className="flex h-11 min-w-11 items-center justify-center rounded-full bg-red-600 px-3 text-xl font-bold text-white">{count}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {waiting ? (
          <Badge tone="red" icon="alert">
            {count} {countLabel}
          </Badge>
        ) : (
          <Badge tone="green" icon="check">
            {calmLabel}
          </Badge>
        )}
        {extra && <Badge tone="blue" icon="home">{extra}</Badge>}
      </div>
      <span className="inline-flex items-center gap-2 text-lg font-bold text-plum-800">
        Open {label}
        <Icon name="arrow" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function TileGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tiles.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`group flex min-h-24 items-center gap-4 rounded-2xl border-2 border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-plum-700 hover:shadow-[0_14px_30px_-22px_rgba(43,29,63,0.45)] ${focusRing}`}
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-plum-100 text-plum-800 transition-colors group-hover:bg-plum-800 group-hover:text-white">
            <NavIcon icon={t.icon} className="h-7 w-7" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold text-plum-900">{t.label}</span>
            <span className="mt-0.5 block text-base leading-snug text-plum-500">{t.description}</span>
          </span>
          <Icon name="arrow" className="h-5 w-5 shrink-0 text-plum-500 transition-transform group-hover:translate-x-1 group-hover:text-plum-800" />
        </Link>
      ))}
    </div>
  );
}
