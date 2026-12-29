import React from "react";

interface SigmaSpireLogoProps {
  variant?: "full" | "icon" | "glyph";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  glow?: boolean;
}

export const SigmaSpireLogo: React.FC<SigmaSpireLogoProps> = ({
  variant = "full",
  size = "md",
  className = "",
  glow = true,
}) => {
  const sizeMap = {
    sm: { height: 32, iconSize: 32, textScale: "text-lg", subScale: "text-[8px]" },
    md: { height: 44, iconSize: 44, textScale: "text-2xl", subScale: "text-[9.5px]" },
    lg: { height: 58, iconSize: 58, textScale: "text-3xl", subScale: "text-[11px]" },
    xl: { height: 76, iconSize: 76, textScale: "text-4xl", subScale: "text-xs" },
  };

  const currentSize = sizeMap[size];

  // SVG Defs for gradients & filters
  const LogoDefs = () => (
    <defs>
      <linearGradient id="ssLiquidCopper" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#C85A32" />
        <stop offset="50%" stopColor="#E07A5F" />
        <stop offset="100%" stopColor="#F29E4C" />
      </linearGradient>
      <linearGradient id="ssArgonPlasma" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7C8FF8" />
        <stop offset="100%" stopColor="#5E72E4" />
      </linearGradient>
      <linearGradient id="ssChampagneMetal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#F4F1EA" />
        <stop offset="80%" stopColor="#C2BCB0" />
        <stop offset="100%" stopColor="#F4F1EA" />
      </linearGradient>
      <filter id="ssGlowFilter" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>
  );

  // Isometric Emblem Geometry (viewBox: 0 0 160 160)
  const EmblemSvg = ({ dimension }: { dimension: number }) => (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={glow ? "drop-shadow-[0_0_18px_rgba(224,122,95,0.35)]" : ""}
    >
      <LogoDefs />
      {/* Outer Hexagonal Argon Plasma Cage */}
      <polygon
        points="78,4 146,42 146,114 78,152 10,114 10,42"
        fill="#181614"
        fillOpacity="0.92"
        stroke="url(#ssArgonPlasma)"
        strokeWidth="2"
      />
      <polygon
        points="78,12 138,46 138,110 78,144 18,110 18,46"
        fill="none"
        stroke="#E07A5F"
        strokeOpacity="0.38"
        strokeDasharray="4 4"
      />

      {/* Ascending 3D Central Spire */}
      <polygon
        points="78,8 100,138 78,122"
        fill="url(#ssLiquidCopper)"
        filter={glow ? "url(#ssGlowFilter)" : undefined}
      />
      <polygon points="78,8 56,138 78,122" fill="url(#ssArgonPlasma)" opacity="0.92" />

      {/* Razor-Sharp Geometric Greek Sigma (Σ) */}
      <path
        d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z"
        fill="url(#ssChampagneMetal)"
        stroke="#FFFFFF"
        strokeWidth="0.8"
      />

      {/* Glowing Copper Apex Node */}
      <circle
        cx="78"
        cy="8"
        r="4.5"
        fill="#F29E4C"
        filter={glow ? "url(#ssGlowFilter)" : undefined}
      />
    </svg>
  );

  if (variant === "icon") {
    return (
      <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        <EmblemSvg dimension={currentSize.iconSize} />
      </div>
    );
  }

  if (variant === "glyph") {
    return (
      <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        <svg
          width={currentSize.iconSize}
          height={currentSize.iconSize}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={glow ? "drop-shadow-[0_0_20px_rgba(242,158,76,0.4)]" : ""}
        >
          <LogoDefs />
          <polygon points="60,8 78,108 60,96" fill="url(#ssLiquidCopper)" />
          <polygon points="60,8 42,108 60,96" fill="url(#ssArgonPlasma)" opacity="0.9" />
          <path
            d="M 28,26 L 94,26 L 88,38 L 48,38 L 72,60 L 48,82 L 92,82 L 96,94 L 28,94 L 28,84 L 56,60 L 28,36 Z"
            fill="url(#ssChampagneMetal)"
            stroke="#FFFFFF"
            strokeWidth="0.6"
          />
          <circle cx="60" cy="8" r="3.5" fill="#F29E4C" />
        </svg>
      </div>
    );
  }

  // variant === 'full'
  return (
    <div className={`inline-flex items-center gap-3.5 select-none ${className}`}>
      <div className="relative shrink-0">
        <EmblemSvg dimension={currentSize.height} />
      </div>
      <div className="flex flex-col text-left justify-center">
        <div className={`flex items-baseline font-black tracking-tight text-[#F4F1EA] font-sans ${currentSize.textScale} leading-none`}>
          <span>SIGMA</span>
          <span className="bg-gradient-to-tr from-[#C85A32] via-[#E07A5F] to-[#F29E4C] bg-clip-text text-transparent ml-0.5">
            SPIRE
          </span>
        </div>
      </div>
    </div>
  );
};

export default SigmaSpireLogo;
