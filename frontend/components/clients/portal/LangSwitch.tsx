import { setLang } from "@/app/client/actions";
import { Icon } from "@/components/simple/Icon";
import { STRINGS, type Lang } from "./strings";

const CHOICES: { value: Lang; word: string }[] = [
  { value: "en", word: "English" },
  { value: "ne", word: "नेपाली" },
];

/** English / नेपाली, each in its own script so anyone can find theirs. Works without JavaScript too. */
export function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <div role="group" aria-label={STRINGS[lang].language} className="inline-flex items-center gap-1 rounded-xl border-2 border-line bg-white p-1">
      <Icon name="globe" className="mx-1.5 hidden h-5 w-5 shrink-0 text-plum-500 min-[400px]:block" />
      {CHOICES.map((c) => (
        <form key={c.value} action={setLang.bind(null, c.value)}>
          <button
            aria-pressed={lang === c.value}
            lang={c.value}
            className={`min-h-11 rounded-lg px-3.5 text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-1 focus-visible:outline-gold-500 ${
              lang === c.value ? "bg-plum-800 text-white" : "text-plum-800 hover:bg-plum-100"
            }`}
          >
            {c.word}
          </button>
        </form>
      ))}
    </div>
  );
}
