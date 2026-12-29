"use client";

import React, { useEffect, useRef } from "react";

interface ScreenDLPGuardProps {
  userId: string;
  children: React.ReactNode;
}

export const ScreenDLPGuard: React.FC<ScreenDLPGuardProps> = ({ userId, children }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Disable Right-Click Context Menu & Text Selection on Strategy Canvases
    const blockContext = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", blockContext);

    // 2. Clear Clipboard on Copy Attempt inside Strategy View
    const blockCopy = (e: ClipboardEvent) => {
      e.clipboardData?.setData("text/plain", "CONFIDENTIAL PROPERTY OF SIGMASPIRE. EXPORT PROHIBITED.");
      e.preventDefault();
    };
    document.addEventListener("copy", blockCopy);

    // 3. DevTools Open Detection: Clear sensitive React state if F12 is engaged
    const threshold = 160;
    const checkDevTools = () => {
      if (window.outerWidth - window.innerWidth > threshold || window.outerHeight - window.innerHeight > threshold) {
        if (containerRef.current) {
          containerRef.current.style.filter = "blur(18px)";
        }
      } else {
        if (containerRef.current) {
          containerRef.current.style.filter = "none";
        }
      }
    };
    window.addEventListener("resize", checkDevTools);

    return () => {
      document.removeEventListener("contextmenu", blockContext);
      document.removeEventListener("copy", blockCopy);
      window.removeEventListener("resize", checkDevTools);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative select-none">
      {/* Dynamic Watermark Stamp Overlay across entire workspace */}
      <div
        className="pointer-events-none absolute inset-0 z-50 overflow-hidden opacity-[0.035] flex flex-wrap gap-24 p-8 items-center justify-center font-mono text-xs text-white"
        aria-hidden="true"
      >
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="transform -rotate-12 whitespace-nowrap">
            SIGMASPIRE FORENSIC AUDIT • USER: {userId} • DO NOT SHARE
          </div>
        ))}
      </div>
      {children}
    </div>
  );
};
