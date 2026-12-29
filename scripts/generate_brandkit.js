const fs = require('fs');
const path = require('path');
const sharp = require('../apps/web/node_modules/sharp');

const SVG_DIR = path.join(__dirname, '..', 'SigmaSpire_Brandkit', 'logos-svg');
const PNG_DIR = path.join(__dirname, '..', 'SigmaSpire_Brandkit', 'logos-png');
const TOKEN_DIR = path.join(__dirname, '..', 'SigmaSpire_Brandkit', 'tokens');
const PUBLIC_DIR = path.join(__dirname, '..', 'apps', 'web', 'public');

[SVG_DIR, PNG_DIR, TOKEN_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Common gradients & filter defs
const DEFS_DARK = `
  <defs>
    <radialGradient id="argonVoidGlow" cx="25%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#271f24" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="#181614" stop-opacity="1"/>
      <stop offset="100%" stop-color="#11100E" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="liquidCopperSpire" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C85A32"/>
      <stop offset="50%" stop-color="#E07A5F"/>
      <stop offset="100%" stop-color="#F29E4C"/>
    </linearGradient>
    <linearGradient id="argonPlasma" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7C8FF8"/>
      <stop offset="100%" stop-color="#5E72E4"/>
    </linearGradient>
    <linearGradient id="champagneMetal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="45%" stop-color="#F4F1EA"/>
      <stop offset="80%" stop-color="#C2BCB0"/>
      <stop offset="100%" stop-color="#F4F1EA"/>
    </linearGradient>
    <filter id="argonGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>
`;

const EMBLEM_DARK = `
  <g transform="translate(42, 22)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" fill-opacity="0.92" stroke="url(#argonPlasma)" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.35" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpire)" filter="url(#argonGlow)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasma)" opacity="0.92"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="url(#champagneMetal)" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#F29E4C" filter="url(#argonGlow)"/>
  </g>
`;

const WORDMARK_DARK = `
  <g transform="translate(216, 88)">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="45" font-weight="800" letter-spacing="-1.2" fill="#F4F1EA">
      SIGMA<tspan fill="url(#liquidCopperSpire)">SPIRE</tspan>
    </text>
    <line x1="2" y1="18" x2="380" y2="18" stroke="#F4F1EA" stroke-opacity="0.14" stroke-width="1.5"/>
    <circle cx="152" cy="18" r="3.5" fill="#5E72E4"/>
    <circle cx="232" cy="18" r="3.5" fill="#E07A5F"/>
    <text x="2" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" letter-spacing="2.6" fill="#A6A096">
      INSTITUTIONAL ALGORITHMIC EXECUTION • IN &amp; US
    </text>
  </g>
`;

// 1. Primary Dark BG
const svgPrimaryDarkBg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="100%" height="100%">
${DEFS_DARK}
  <rect width="640" height="200" rx="24" fill="url(#argonVoidGlow)"/>
  <rect x="2" y="2" width="636" height="196" rx="22" fill="none" stroke="#F4F1EA" stroke-opacity="0.1" stroke-width="1.5"/>
${EMBLEM_DARK}
${WORDMARK_DARK}
</svg>`;

// 2. Primary Dark Transparent
const svgPrimaryDarkTransparent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="100%" height="100%">
${DEFS_DARK}
${EMBLEM_DARK}
${WORDMARK_DARK}
</svg>`;

// 3. Primary Light Transparent
const svgPrimaryLightTransparent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="100%" height="100%">
  <defs>
    <linearGradient id="liquidCopperSpireL" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C85A32"/>
      <stop offset="50%" stop-color="#E07A5F"/>
      <stop offset="100%" stop-color="#F29E4C"/>
    </linearGradient>
    <linearGradient id="argonPlasmaL" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5E72E4"/>
      <stop offset="100%" stop-color="#4054B2"/>
    </linearGradient>
    <filter id="argonGlowL" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>
  <g transform="translate(42, 22)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#F8F6F0" stroke="url(#argonPlasmaL)" stroke-width="2"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.45" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpireL)" filter="url(#argonGlowL)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasmaL)" opacity="0.95"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="#181614" 
          stroke="#11100E" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#C85A32"/>
  </g>
  <g transform="translate(216, 88)">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="45" font-weight="800" letter-spacing="-1.2" fill="#181614">
      SIGMA<tspan fill="url(#liquidCopperSpireL)">SPIRE</tspan>
    </text>
    <line x1="2" y1="18" x2="380" y2="18" stroke="#181614" stroke-opacity="0.18" stroke-width="1.5"/>
    <circle cx="152" cy="18" r="3.5" fill="#5E72E4"/>
    <circle cx="232" cy="18" r="3.5" fill="#C85A32"/>
    <text x="2" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" letter-spacing="2.6" fill="#68635B">
      INSTITUTIONAL ALGORITHMIC EXECUTION • IN &amp; US
    </text>
  </g>
</svg>`;

// 4. Primary Mono White
const svgPrimaryMonoWhite = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="100%" height="100%">
  <g transform="translate(42, 22)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="none" stroke="#FFFFFF" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#FFFFFF" stroke-opacity="0.4" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="#FFFFFF" fill-opacity="0.8"/>
    <polygon points="78,8 56,138 78,122" fill="#FFFFFF" fill-opacity="0.5"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="#FFFFFF" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#FFFFFF"/>
  </g>
  <g transform="translate(216, 88)">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="45" font-weight="800" letter-spacing="-1.2" fill="#FFFFFF">
      SIGMA<tspan fill="#FFFFFF" fill-opacity="0.9">SPIRE</tspan>
    </text>
    <line x1="2" y1="18" x2="380" y2="18" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1.5"/>
    <circle cx="152" cy="18" r="3.5" fill="#FFFFFF"/>
    <circle cx="232" cy="18" r="3.5" fill="#FFFFFF"/>
    <text x="2" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" letter-spacing="2.6" fill="#FFFFFF" fill-opacity="0.8">
      INSTITUTIONAL ALGORITHMIC EXECUTION • IN &amp; US
    </text>
  </g>
</svg>`;

// 5. Primary Mono Black
const svgPrimaryMonoBlack = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="100%" height="100%">
  <g transform="translate(42, 22)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="none" stroke="#11100E" stroke-width="2"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#11100E" stroke-opacity="0.4" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="#11100E" fill-opacity="0.85"/>
    <polygon points="78,8 56,138 78,122" fill="#11100E" fill-opacity="0.55"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="#11100E" 
          stroke="#11100E" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#11100E"/>
  </g>
  <g transform="translate(216, 88)">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="45" font-weight="800" letter-spacing="-1.2" fill="#11100E">
      SIGMA<tspan fill="#11100E" fill-opacity="0.9">SPIRE</tspan>
    </text>
    <line x1="2" y1="18" x2="380" y2="18" stroke="#11100E" stroke-opacity="0.25" stroke-width="1.5"/>
    <circle cx="152" cy="18" r="3.5" fill="#11100E"/>
    <circle cx="232" cy="18" r="3.5" fill="#11100E"/>
    <text x="2" y="42" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" letter-spacing="2.6" fill="#11100E" fill-opacity="0.8">
      INSTITUTIONAL ALGORITHMIC EXECUTION • IN &amp; US
    </text>
  </g>
</svg>`;

// 6. Icon Dark BG (180x180)
const svgIconDarkBg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="100%" height="100%">
${DEFS_DARK}
  <rect width="180" height="180" rx="40" fill="url(#argonVoidGlow)"/>
  <rect x="2" y="2" width="176" height="176" rx="38" fill="none" stroke="#F4F1EA" stroke-opacity="0.12" stroke-width="1.5"/>
  <g transform="translate(12, 12)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" fill-opacity="0.92" stroke="url(#argonPlasma)" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.35" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpire)" filter="url(#argonGlow)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasma)" opacity="0.92"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="url(#champagneMetal)" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#F29E4C" filter="url(#argonGlow)"/>
  </g>
</svg>`;

// 7. Icon Color Transparent (160x160)
const svgIconColor = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%">
${DEFS_DARK}
  <g transform="translate(2, 2)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" fill-opacity="0.92" stroke="url(#argonPlasma)" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.35" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpire)" filter="url(#argonGlow)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasma)" opacity="0.92"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="url(#champagneMetal)" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#F29E4C" filter="url(#argonGlow)"/>
  </g>
</svg>`;

// 8. Icon Mono White
const svgIconMonoWhite = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%">
  <g transform="translate(2, 2)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="none" stroke="#FFFFFF" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#FFFFFF" stroke-opacity="0.4" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="#FFFFFF" fill-opacity="0.8"/>
    <polygon points="78,8 56,138 78,122" fill="#FFFFFF" fill-opacity="0.5"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="#FFFFFF" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#FFFFFF"/>
  </g>
</svg>`;

// 9. Icon Mono Black
const svgIconMonoBlack = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%">
  <g transform="translate(2, 2)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="none" stroke="#11100E" stroke-width="2"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#11100E" stroke-opacity="0.4" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="#11100E" fill-opacity="0.85"/>
    <polygon points="78,8 56,138 78,122" fill="#11100E" fill-opacity="0.55"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="#11100E" 
          stroke="#11100E" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#11100E"/>
  </g>
</svg>`;

// 10. Stacked Lockup Dark (400x380) for badges, profiles, avatars
const svgStackedDark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 380" width="100%" height="100%">
${DEFS_DARK}
  <rect width="400" height="380" rx="28" fill="url(#argonVoidGlow)"/>
  <rect x="2" y="2" width="396" height="376" rx="26" fill="none" stroke="#F4F1EA" stroke-opacity="0.1" stroke-width="1.5"/>
  <g transform="translate(122, 34)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" fill-opacity="0.92" stroke="url(#argonPlasma)" stroke-width="1.75"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.35" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpire)" filter="url(#argonGlow)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasma)" opacity="0.92"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="url(#champagneMetal)" 
          stroke="#FFFFFF" 
          stroke-width="0.75"/>
    <circle cx="78" cy="8" r="4.5" fill="#F29E4C" filter="url(#argonGlow)"/>
  </g>
  <g transform="translate(200, 240)" text-anchor="middle">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="44" font-weight="800" letter-spacing="-1.2" fill="#F4F1EA">
      SIGMA<tspan fill="url(#liquidCopperSpire)">SPIRE</tspan>
    </text>
    <line x1="-150" y1="20" x2="150" y2="20" stroke="#F4F1EA" stroke-opacity="0.15" stroke-width="1.5"/>
    <circle cx="-35" cy="20" r="3.5" fill="#5E72E4"/>
    <circle cx="35" cy="20" r="3.5" fill="#E07A5F"/>
    <text x="0" y="44" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="600" letter-spacing="2.2" fill="#A6A096">
      INSTITUTIONAL ALGORITHMIC EXECUTION
    </text>
    <text x="0" y="62" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" letter-spacing="3" fill="#E07A5F">
      IN &amp; US MARKETS
    </text>
  </g>
</svg>`;

// 11. Social Preview Card (OpenGraph 1200x630)
const svgSocialOg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
${DEFS_DARK}
  <rect width="1200" height="630" fill="#11100E"/>
  <rect width="1200" height="630" fill="url(#argonVoidGlow)"/>
  
  <!-- Subtle Grid Pattern -->
  <g stroke="#F4F1EA" stroke-opacity="0.04" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105"/>
    <line x1="0" y1="210" x2="1200" y2="210"/>
    <line x1="0" y1="315" x2="1200" y2="315"/>
    <line x1="0" y1="420" x2="1200" y2="420"/>
    <line x1="0" y1="525" x2="1200" y2="525"/>
    <line x1="200" y1="0" x2="200" y2="630"/>
    <line x1="400" y1="0" x2="400" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="800" y1="0" x2="800" y2="630"/>
    <line x1="1000" y1="0" x2="1000" y2="630"/>
  </g>
  <rect x="24" y="24" width="1152" height="582" rx="32" fill="none" stroke="#F4F1EA" stroke-opacity="0.12" stroke-width="2"/>

  <!-- Brand Emblem Hero -->
  <g transform="translate(100, 185) scale(1.6)">
    <polygon points="78,4 146,42 146,114 78,152 10,114 10,42" fill="#181614" fill-opacity="0.95" stroke="url(#argonPlasma)" stroke-width="1.8"/>
    <polygon points="78,12 138,46 138,110 78,144 18,110 18,46" fill="none" stroke="#E07A5F" stroke-opacity="0.4" stroke-dasharray="4 4"/>
    <polygon points="78,8 100,138 78,122" fill="url(#liquidCopperSpire)" filter="url(#argonGlow)"/>
    <polygon points="78,8 56,138 78,122" fill="url(#argonPlasma)" opacity="0.92"/>
    <path d="M 36,36 L 122,36 L 114,50 L 62,50 L 94,78 L 62,106 L 118,106 L 124,120 L 36,120 L 36,108 L 72,78 L 36,48 Z" 
          fill="url(#champagneMetal)" 
          stroke="#FFFFFF" 
          stroke-width="0.8"/>
    <circle cx="78" cy="8" r="4.5" fill="#F29E4C" filter="url(#argonGlow)"/>
  </g>

  <!-- Title & Copy -->
  <g transform="translate(420, 240)">
    <text x="0" y="0" font-family="'Plus Jakarta Sans', sans-serif" font-size="78" font-weight="900" letter-spacing="-2" fill="#F4F1EA">
      SIGMA<tspan fill="url(#liquidCopperSpire)">SPIRE</tspan>
    </text>
    <line x1="0" y1="28" x2="680" y2="28" stroke="#F4F1EA" stroke-opacity="0.18" stroke-width="2"/>
    <circle cx="180" cy="28" r="5" fill="#5E72E4"/>
    <circle cx="320" cy="28" r="5" fill="#E07A5F"/>
    
    <text x="0" y="76" font-family="'JetBrains Mono', monospace" font-size="18" font-weight="700" letter-spacing="4" fill="#A6A096">
      INSTITUTIONAL ALGORITHMIC EXECUTION
    </text>
    <text x="0" y="112" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="600" letter-spacing="2" fill="#E07A5F">
      CROSS-MARKET QUANT INFRASTRUCTURE • NSE / BSE &amp; NASDAQ / NYSE
    </text>
    <text x="0" y="156" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="500" fill="#F4F1EA" fill-opacity="0.7">
      Sub-millisecond smart routing, multi-broker risk circuits, and dual-jurisdiction compliance.
    </text>
  </g>

  <!-- Metric Badges Bottom -->
  <g transform="translate(100, 520)">
    <rect width="210" height="44" rx="10" fill="#181614" stroke="#F4F1EA" stroke-opacity="0.12"/>
    <text x="105" y="27" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#F4F1EA" text-anchor="middle">
      LATENCY: <tspan fill="#10B981">&lt;850μs</tspan>
    </text>

    <rect x="230" y="0" width="230" height="44" rx="10" fill="#181614" stroke="#F4F1EA" stroke-opacity="0.12"/>
    <text x="345" y="27" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#F4F1EA" text-anchor="middle">
      RISK: <tspan fill="#E07A5F">SEBI &amp; FINRA READY</tspan>
    </text>

    <rect x="480" y="0" width="220" height="44" rx="10" fill="#181614" stroke="#F4F1EA" stroke-opacity="0.12"/>
    <text x="590" y="27" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="600" fill="#F4F1EA" text-anchor="middle">
      CORE: <tspan fill="#7C8FF8">C++20 &amp; PYTHON 3.12</tspan>
    </text>
  </g>
</svg>`;

const filesToSave = [
  { name: 'sigmaspire-primary-dark-bg.svg', content: svgPrimaryDarkBg, pngWidth: 1280, pngHeight: 400 },
  { name: 'sigmaspire-primary-dark-transparent.svg', content: svgPrimaryDarkTransparent, pngWidth: 1280, pngHeight: 400 },
  { name: 'sigmaspire-primary-light-transparent.svg', content: svgPrimaryLightTransparent, pngWidth: 1280, pngHeight: 400 },
  { name: 'sigmaspire-primary-mono-white.svg', content: svgPrimaryMonoWhite, pngWidth: 1280, pngHeight: 400 },
  { name: 'sigmaspire-primary-mono-black.svg', content: svgPrimaryMonoBlack, pngWidth: 1280, pngHeight: 400 },
  { name: 'sigmaspire-icon-dark-bg.svg', content: svgIconDarkBg, pngWidth: 512, pngHeight: 512 },
  { name: 'sigmaspire-icon-color.svg', content: svgIconColor, pngWidth: 512, pngHeight: 512 },
  { name: 'sigmaspire-icon-mono-white.svg', content: svgIconMonoWhite, pngWidth: 512, pngHeight: 512 },
  { name: 'sigmaspire-icon-mono-black.svg', content: svgIconMonoBlack, pngWidth: 512, pngHeight: 512 },
  { name: 'sigmaspire-stacked-dark.svg', content: svgStackedDark, pngWidth: 800, pngHeight: 760 },
  { name: 'sigmaspire-social-og.svg', content: svgSocialOg, pngWidth: 1200, pngHeight: 630 },
];

async function run() {
  console.log('Generating Brand Kit Vectors and High-Res PNGs...');
  
  for (const item of filesToSave) {
    const svgPath = path.join(SVG_DIR, item.name);
    fs.writeFileSync(svgPath, item.content, 'utf8');
    console.log(`Saved SVG: ${item.name}`);

    // Render PNG
    const pngName = item.name.replace('.svg', '.png');
    const pngPath = path.join(PNG_DIR, pngName);
    
    await sharp(Buffer.from(item.content))
      .resize(item.pngWidth, item.pngHeight)
      .png({ quality: 100 })
      .toFile(pngPath);
    console.log(`Rendered PNG: ${pngName} (${item.pngWidth}x${item.pngHeight})`);
  }

  // Favicons & Touch Icons
  const iconSvg = Buffer.from(svgIconDarkBg);
  const faviconSizes = [
    { size: 16, name: 'favicon-16x16.png' },
    { size: 32, name: 'favicon-32x32.png' },
    { size: 48, name: 'favicon-48x48.png' },
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 192, name: 'android-chrome-192x192.png' },
    { size: 512, name: 'android-chrome-512x512.png' }
  ];

  for (const f of faviconSizes) {
    const p = path.join(PNG_DIR, f.name);
    await sharp(iconSvg).resize(f.size, f.size).png().toFile(p);
    
    // Also copy to public directory for the web app
    const pubPath = path.join(PUBLIC_DIR, f.name);
    fs.copyFileSync(p, pubPath);
    console.log(`Favicon generated: ${f.name}`);
  }

  // Also copy main SVGs to public web directory
  fs.copyFileSync(path.join(SVG_DIR, 'sigmaspire-primary-dark-bg.svg'), path.join(PUBLIC_DIR, 'sigmaspire-logo.svg'));
  fs.copyFileSync(path.join(SVG_DIR, 'sigmaspire-primary-dark-bg.svg'), path.join(PUBLIC_DIR, 'logo.svg'));
  fs.copyFileSync(path.join(SVG_DIR, 'sigmaspire-icon-dark-bg.svg'), path.join(PUBLIC_DIR, 'sigmaspire-icon.svg'));
  fs.copyFileSync(path.join(SVG_DIR, 'sigmaspire-social-og.svg'), path.join(PUBLIC_DIR, 'og-image.svg'));
  fs.copyFileSync(path.join(PNG_DIR, 'sigmaspire-social-og.png'), path.join(PUBLIC_DIR, 'og-image.png'));

  console.log('Brand Kit Assets generated successfully.');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
