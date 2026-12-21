import Image from "next/image";

/**
 * The house picture frame, lit from the top left like a real one: a gold
 * moulding with mitred corners, a dark plum mat, and a bevelled gold lip cut
 * around the photo. Put it inside a `group` element and light crosses the
 * glass on hover.
 */
export function Frame({
  children,
  ratio,
  mat = "md",
  className = "",
  openingClassName = "",
}: {
  children: React.ReactNode;
  /** Width / height of the opening. Leave out to size it with `openingClassName`. */
  ratio?: number;
  mat?: "sm" | "md";
  className?: string;
  openingClassName?: string;
}) {
  const small = mat === "sm";
  return (
    <div
      className={`border-solid [border-color:#e8d6a6_#8c7242_#6a5530_#c4a768] shadow-[0_2px_4px_rgba(0,0,0,0.5),0_40px_64px_-30px_rgba(0,0,0,0.95)] group-focus-visible:ring-2 group-focus-visible:ring-gold-200 group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-ink-950 ${
        small ? "border-2" : "border-[3px]"
      } ${className}`}
    >
      <div
        className={`bg-[linear-gradient(145deg,#33264a,#1d132d_55%,#291d3d)] shadow-[inset_0_0_0_1px_rgba(8,4,14,0.9),inset_3px_4px_10px_rgba(0,0,0,0.65)] ${
          small ? "p-1.5 md:p-[9px]" : "p-2 md:p-[14px]"
        }`}
      >
        <div className="border-2 border-solid transition-[border-color] duration-1000 ease-expo [border-color:#5d4a28_#a88b52_#cdb57c_#75603a] group-hover:[border-color:#8a7040_#cfb274_#ecdcae_#a08450]">
          <div
            className={`relative overflow-hidden bg-ink-950 ${openingClassName}`}
            style={ratio ? { aspectRatio: ratio.toFixed(4) } : undefined}
          >
            {children}
            <div className="pointer-events-none absolute inset-0 shadow-[inset_2px_3px_10px_rgba(8,4,14,0.6),inset_0_0_46px_rgba(18,11,29,0.32)]" />
            <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent transition-transform duration-[1.6s] ease-expo group-hover:translate-x-[340%] motion-reduce:hidden" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** One quiet grade for every photo, so pictures from many cameras read as one collection. */
export const PHOTO_GRADE =
  "object-cover brightness-[0.94] contrast-[1.04] saturate-[0.86] transition-[transform,filter] duration-[1.4s] ease-expo group-hover:scale-[1.035] group-hover:brightness-100 group-hover:saturate-100";

export function FramedPhoto({
  src,
  alt,
  ratio,
  position,
  sizes,
  priority,
  mat,
  className,
}: {
  src: string;
  alt: string;
  ratio: number;
  position?: string;
  sizes: string;
  priority?: boolean;
  mat?: "sm" | "md";
  className?: string;
}) {
  return (
    <Frame ratio={ratio} mat={mat} className={className}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} style={{ objectPosition: position }} className={PHOTO_GRADE} />
    </Frame>
  );
}
