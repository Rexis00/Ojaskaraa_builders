import { SplitText } from "@/components/motion/SplitText";
import { DrawLine } from "@/components/motion/DrawLine";

/** Inner-page headline: large serif that rises word by word, with a hairline drawn beneath. */
export function PageTitle({
  text,
  size = "lg",
  align = "left",
  className = "",
}: {
  text: string;
  size?: "md" | "lg";
  align?: "left" | "center";
  className?: string;
}) {
  const sizes =
    size === "lg"
      ? "text-[2.75rem] sm:text-6xl md:text-7xl lg:text-[5.5rem]"
      : "text-4xl sm:text-5xl md:text-6xl";
  return (
    <div className={`mt-6 ${align === "center" ? "text-center" : ""} ${className}`}>
      <SplitText
        as="h1"
        text={text}
        accent="none"
        className={`block font-serif font-normal leading-[1] tracking-[-0.02em] text-bone ${sizes}`}
      />
      <DrawLine className={`mt-10 max-w-[8rem] ${align === "center" ? "mx-auto" : ""}`} delay={0.4} origin={align === "center" ? "center" : "left"} />
    </div>
  );
}
