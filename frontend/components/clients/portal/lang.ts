import { cookies } from "next/headers";
import { LANG_COOKIE, langOf, STRINGS, type Lang, type Strings } from "./strings";

/** The client's language, read on the server. Nepali unless they chose English. */
export async function getLang(): Promise<Lang> {
  return langOf((await cookies()).get(LANG_COOKIE)?.value);
}

/** The language and its words, for server components and server actions. */
export async function getStrings(): Promise<{ lang: Lang; t: Strings }> {
  const lang = await getLang();
  return { lang, t: STRINGS[lang] };
}
