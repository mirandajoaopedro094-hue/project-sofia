/*
 * Ilustrações vetoriais desenhadas à mão, que ocupam o lugar das fotografias.
 * Para usar fotografia real, coloca os ficheiros em /public/imagens e substitui
 * estes componentes por <Image /> do next/image (ver README).
 */

const serifStyle = { fontFamily: "var(--font-serif)", fill: "var(--ink)" } as const;

export function PlacaVeterinaria({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label="Placa ilustrada: ramo botânico sobre diagrama anatómico">
      <g style={{ stroke: "var(--ink)", fill: "none", strokeWidth: 0.8, opacity: 0.4 }}>
        <rect x="20" y="20" width="360" height="440" />
        <circle cx="200" cy="220" r="150" strokeDasharray="2 6" />
        <circle cx="200" cy="220" r="104" />
        <line x1="200" y1="50" x2="200" y2="390" strokeDasharray="1 5" />
        <line x1="30" y1="220" x2="370" y2="220" strokeDasharray="1 5" />
      </g>
      <g style={{ stroke: "var(--accent)", fill: "none", strokeWidth: 1.2, strokeLinecap: "round" }}>
        <path d="M200 400 C 200 330, 196 250, 204 120" />
        <path d="M201 300 C 168 292, 146 262, 150 228 C 180 234, 198 262, 201 300 Z" />
        <path d="M203 236 C 234 226, 256 198, 254 164 C 224 170, 206 200, 203 236 Z" />
        <path d="M204 176 C 184 164, 174 142, 180 112 C 202 120, 210 146, 204 176 Z" />
        <path d="M202 340 C 224 334, 240 318, 246 296 C 224 298, 208 314, 202 340 Z" />
      </g>
      <g style={{ fill: "var(--accent)" }}>
        <circle cx="204" cy="120" r="3" />
        <circle cx="200" cy="400" r="2.5" />
      </g>
      <text x="40" y="436" style={{ ...serifStyle, fontSize: 15, fontStyle: "italic" }} opacity={0.75}>
        Fig. I — Anatomia comparada
      </text>
      <text x="360" y="54" textAnchor="end" style={{ ...serifStyle, fontSize: 11, letterSpacing: 3 }} opacity={0.5}>
        SOFIA
      </text>
    </svg>
  );
}

export function PlacaPraxe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label="Ilustração de capelo académico sobre fundo escuro">
      <g style={{ stroke: "var(--ink)", fill: "none", strokeWidth: 0.8, opacity: 0.35 }}>
        <rect x="20" y="20" width="360" height="440" />
        <rect x="32" y="32" width="336" height="416" strokeDasharray="1 4" />
      </g>
      <g style={{ stroke: "var(--accent)", fill: "none", strokeWidth: 1.4, strokeLinejoin: "round" }}>
        <polygon points="200,118 336,184 200,250 64,184" />
        <path d="M134 216 L134 280 C 134 306, 266 306, 266 280 L266 216" />
        <path d="M200 184 L304 196" />
        <path d="M304 196 L304 288" />
        <circle cx="304" cy="300" r="7" />
      </g>
      <g style={{ stroke: "var(--ink)", fill: "none", strokeWidth: 0.8, opacity: 0.5 }}>
        <path d="M80 350 L320 350" />
        <path d="M92 360 L308 360" strokeDasharray="1 4" />
      </g>
      <text x="200" y="402" textAnchor="middle" style={{ ...serifStyle, fontSize: 16, fontStyle: "italic" }} opacity={0.8}>
        Fig. II — Tradição
      </text>
    </svg>
  );
}
