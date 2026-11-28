"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** Bar progres scroll kaca di paling atas layar. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[90] h-1 origin-left bg-[linear-gradient(90deg,#4f46e5,#7c3aed,#14b8a6,#fb7185)]"
    />
  );
}
