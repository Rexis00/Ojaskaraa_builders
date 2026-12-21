import { GoldLabel } from "./GoldLabel";
import { SplitText } from "@/components/motion/SplitText";

export function SectionHeading({
  eyebrow,
  title,
  align = "left",
  className = "",
  index,
  accent = "none",
  size = "lg",
}: {
  eyebrow?: string;
  title: string;
  align?: "left" | "center";
  className?: string;
  index?: string;
  accent?: string[] | "last" | "none";
  size?: "md" | "lg";
}) {
  const sizes =
    size === "lg"
      ? "text-[2.5rem] sm:text-5xl md:text-6xl lg:text-[4.25rem]"
      : "text-4xl sm:text-5xl";
  return (
    <div className={`${align === "center" ? "text-center items-center" : "items-start"} flex flex-col gap-6 ${className}`}>
      {eyebrow && <GoldLabel index={index}>{eyebrow}</GoldLabel>}
      <SplitText
        as="h2"
        text={title}
        accent={accent}
        className={`font-serif font-normal leading-[1.02] tracking-[-0.015em] text-bone ${sizes}`}
      />
    </div>
  );
}
