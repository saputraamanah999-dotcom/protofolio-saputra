"use client";

import { useEffect, useState } from "react";
import { supportsSvgFilterRef } from "@/lib/device";

/**
 * SVG refraction filter (feTurbulence + feDisplacementMap) for the "liquid"
 * edge-wobble on hero blobs / nav. Rendered once per page; elements opt in
 * via `.liquid-refract` only when the browser supports SVG filter refs.
 * Safari/Firefox fall back to plain glass automatically.
 */
export function LiquidFilterDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute" focusable="false">
      <defs>
        <filter id="liquid-glass-filter" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise">
            <animate
              attributeName="baseFrequency"
              values="0.012 0.018;0.016 0.012;0.012 0.018"
              dur="9s"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

export function useLiquidRefraction(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(supportsSvgFilterRef());
  }, []);
  return ok;
}
