import { prisma } from "@/lib/prisma";
import { updateSiteSettings } from "./actions";
import { SaveForm } from "@/components/admin/SaveForm";
import { SaveButton } from "@/components/admin/SaveButton";
import { PageHeader } from "@/components/admin/AdminUI";
import { Card, CardTitle, field, hint, label } from "@/components/simple/ui";

function Field({
  name,
  label: text,
  help,
  defaultValue,
  textarea,
  inputMode,
  placeholder,
}: {
  name: string;
  label: string;
  help?: string;
  defaultValue?: string | null;
  textarea?: boolean;
  inputMode?: "tel" | "email" | "url";
  placeholder?: string;
}) {
  return (
    <div>
      <label className={label} htmlFor={name}>
        {text}
      </label>
      {textarea ? (
        <textarea id={name} name={name} defaultValue={defaultValue ?? ""} rows={4} placeholder={placeholder} className={field} />
      ) : (
        <input id={name} name={name} inputMode={inputMode} defaultValue={defaultValue ?? ""} placeholder={placeholder} className={field} />
      )}
      {help && <p className={hint}>{help}</p>}
    </div>
  );
}

export default async function SiteSettingsAdminPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });

  return (
    <div className="max-w-3xl">
      <PageHeader
        icon="settings"
        title="Site Settings"
        intro="Your phone numbers, address, social links and a few lines of text used across the website. Change what you need, then press Save at the bottom."
      />

      <SaveForm action={updateSiteSettings} className="space-y-6">
        <Card>
          <CardTitle icon="phone" title="How people reach you" note="Shown on the Contact page and at the bottom of every page." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="phone" label="Main phone number" inputMode="tel" defaultValue={settings?.phone} placeholder="e.g. 98XXXXXXXX" />
            <Field name="phoneSecondary" label="Second phone number" inputMode="tel" help="Leave empty if you have only one." defaultValue={settings?.phoneSecondary} />
            <Field name="email" label="Email" inputMode="email" defaultValue={settings?.email} />
            <Field name="address" label="Address" defaultValue={settings?.address} />
          </div>
        </Card>

        <Card>
          <CardTitle icon="globe" title="Your offices" note="The two places shown on your website, like your main office and branch." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="locationPrimaryName" label="Main office: place name" help="For example: Bharatpur" defaultValue={settings?.locationPrimaryName} />
            <Field name="locationPrimaryLabel" label="Main office: short label" help="For example: Head Office" defaultValue={settings?.locationPrimaryLabel} />
            <Field name="locationSecondaryName" label="Second office: place name" defaultValue={settings?.locationSecondaryName} />
            <Field name="locationSecondaryLabel" label="Second office: short label" help="For example: Branch Office" defaultValue={settings?.locationSecondaryLabel} />
          </div>
        </Card>

        <Card>
          <CardTitle icon="send" title="Social media links" note="Copy the full link to your page from the app and paste it here." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="instagramUrl" label="Instagram link" inputMode="url" placeholder="https://instagram.com/…" defaultValue={settings?.instagramUrl} />
            <Field name="facebookUrl" label="Facebook link" inputMode="url" placeholder="https://facebook.com/…" defaultValue={settings?.facebookUrl} />
            <Field name="tiktokUrl" label="TikTok link" inputMode="url" placeholder="https://tiktok.com/@…" defaultValue={settings?.tiktokUrl} />
            <Field name="whatsappUrl" label="WhatsApp link" inputMode="url" placeholder="https://wa.me/977…" help="Starts with https://wa.me/ then your number with 977." defaultValue={settings?.whatsappUrl} />
          </div>
        </Card>

        <Card>
          <CardTitle icon="paper" title="Words on your homepage" note="Short lines of text visitors read on the homepage." />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field name="tagline" label="Tagline" help="One short line about your company." defaultValue={settings?.tagline} />
            </div>
            <div className="sm:col-span-2">
              <Field name="introTitle" label="Welcome heading" help="The big heading in the welcome part of the homepage." defaultValue={settings?.introTitle} />
            </div>
            <div className="sm:col-span-2">
              <Field name="introBody" label="Welcome text" help="A few sentences under the welcome heading." defaultValue={settings?.introBody} textarea />
            </div>
            <div className="sm:col-span-2">
              <Field name="finalCtaTitle" label="Last heading on the page" help="The heading near the bottom that invites people to contact you." defaultValue={settings?.finalCtaTitle} />
            </div>
            <div className="sm:col-span-2">
              <Field name="finalCtaBody" label="Last text on the page" help="A short line under that heading." defaultValue={settings?.finalCtaBody} textarea />
            </div>
          </div>
        </Card>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white/95 p-3 shadow-[0_10px_30px_-18px_rgba(43,29,63,0.45)] backdrop-blur">
          <SaveButton label="Save all changes" />
          <p className="text-base text-plum-500">Saves everything on this page.</p>
        </div>
      </SaveForm>
    </div>
  );
}
