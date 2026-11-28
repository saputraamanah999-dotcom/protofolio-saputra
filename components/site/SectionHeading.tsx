"use client";

import { SplitWords, Reveal } from "@/components/motion/Reveal";

interface SectionHeadingProps {
  kicker: string;
  title: string;
  desc?: string;
  align?: "left" | "center";
}

/** Heading section editorial: kicker kecil + judul stagger + deskripsi. */
export function SectionHeading({ kicker, title, desc, align = "left" }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={centered ? "text-center" : ""}>
      <Reveal>
        <p className="type-subhead font-bold tracking-[0.2em] text-violet-600 uppercase dark:text-violet-300">
          {kicker}
        </p>
      </Reveal>
      <h2 className="mt-2 text-[clamp(30px,4.5vw,52px)] leading-[1.05] font-bold tracking-[-0.025em]">
        <SplitWords text={title} />
      </h2>
      {desc && (
        <Reveal index={1}>
          <p className={`type-body mt-3 text-[var(--ink-muted)] ${centered ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>
            {desc}
          </p>
        </Reveal>
      )}
    </div>
  );
}
