import { useMemo } from "react";

/**
 * SVG fotorrealista de abertura.
 * material: "pvc" | "aluminio" — controla el ancho de perfil y el shading.
 * frameColor: hex base. Para roble dorado se renderiza textura de veta.
 */
export default function AberturaSVG({
  type = "ventana-corrediza",
  material = "pvc",
  frameColor = "#c8923f", // roble dorado
  glassTint = "#bcd4e3",
  glassReflect = 0.55,
  width = 600,
  height = 400,
  woodGrain = true,
}) {
  const id = useMemo(() => `ab-${Math.random().toString(36).slice(2, 9)}`, []);

  const darker = shade(frameColor, -28);
  const lighter = shade(frameColor, 24);
  const highlight = shade(frameColor, 42);

  // perfil más ancho en PVC, más fino en aluminio
  const marco = material === "aluminio" ? 10 : 18;
  const panelStroke = material === "aluminio" ? 3.5 : 6;

  const W = width;
  const H = height;
  const innerX = marco;
  const innerY = marco;
  const innerW = W - marco * 2;
  const innerH = H - marco * 2;

  const isWood = woodGrain && isWoody(frameColor);
  const frameFill = isWood ? `url(#wood-${id})` : `url(#metal-${id})`;

  // Build panels per type
  let panels = [];
  if (type === "ventana-corrediza") {
    const half = innerW / 2;
    panels = [
      { x: innerX, y: innerY, w: half, h: innerH, kind: "frame", handle: "right" },
      { x: innerX + half, y: innerY, w: half, h: innerH, kind: "frame", handle: "left" },
    ];
  } else if (type === "ventana-oscilo") {
    panels = [{ x: innerX, y: innerY, w: innerW, h: innerH, kind: "frame", handle: "right", showOscilo: true }];
  } else if (type === "ventana-banderola") {
    const topH = innerH * 0.32;
    panels = [
      { x: innerX, y: innerY, w: innerW, h: topH, kind: "frame", handle: "none", showBanderola: true },
      { x: innerX, y: innerY + topH, w: innerW / 2, h: innerH - topH, kind: "frame", handle: "right" },
      { x: innerX + innerW / 2, y: innerY + topH, w: innerW / 2, h: innerH - topH, kind: "frame", handle: "left" },
    ];
  } else if (type === "puerta") {
    const topH = innerH * 0.22;
    panels = [
      { x: innerX, y: innerY, w: innerW, h: topH, kind: "frame", handle: "none" },
      { x: innerX, y: innerY + topH, w: innerW, h: innerH - topH, kind: "solid-door" },
    ];
  } else if (type === "puerta-balcon") {
    panels = [
      { x: innerX, y: innerY, w: innerW / 2, h: innerH, kind: "frame", handle: "right" },
      { x: innerX + innerW / 2, y: innerY, w: innerW / 2, h: innerH, kind: "frame", handle: "left" },
    ];
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height: "100%", filter: "drop-shadow(0 18px 32px rgba(0,0,0,0.45))" }}
    >
      <defs>
        {/* Vidrio: sky gradient tintado */}
        <linearGradient id={`glass-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(glassTint, 25)} />
          <stop offset="55%" stopColor={glassTint} />
          <stop offset="100%" stopColor={shade(glassTint, -20)} />
        </linearGradient>

        {/* Reflejo diagonal */}
        <linearGradient id={`refl-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity={glassReflect} />
          <stop offset="40%" stopColor="white" stopOpacity={glassReflect * 0.2} />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>

        {/* PVC / Aluminio gradient — perfil con brillo central */}
        <linearGradient id={`metal-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lighter} />
          <stop offset="35%" stopColor={highlight} />
          <stop offset="50%" stopColor={frameColor} />
          <stop offset="100%" stopColor={darker} />
        </linearGradient>

        {/* Madera: veta detallada */}
        <pattern id={`wood-${id}`} patternUnits="userSpaceOnUse" width="80" height="320" patternTransform="rotate(0)">
          <rect width="80" height="320" fill={frameColor} />
          {/* gradiente vertical sutil */}
          <rect width="80" height="320" fill={`url(#wood-grad-${id})`} />
          {/* vetas */}
          <path d="M0 30 Q 40 28 80 32" stroke={darker} strokeWidth="1.2" fill="none" opacity="0.55" />
          <path d="M0 70 Q 40 76 80 68" stroke={darker} strokeWidth="0.7" fill="none" opacity="0.5" />
          <path d="M0 110 Q 40 100 80 112" stroke={lighter} strokeWidth="1" fill="none" opacity="0.55" />
          <path d="M0 150 Q 40 158 80 148" stroke={darker} strokeWidth="0.6" fill="none" opacity="0.4" />
          <path d="M0 190 Q 40 184 80 194" stroke={darker} strokeWidth="1.4" fill="none" opacity="0.6" />
          <path d="M0 230 Q 40 236 80 228" stroke={lighter} strokeWidth="0.8" fill="none" opacity="0.5" />
          <path d="M0 270 Q 40 264 80 274" stroke={darker} strokeWidth="0.6" fill="none" opacity="0.45" />
          <path d="M0 305 Q 40 312 80 302" stroke={darker} strokeWidth="1" fill="none" opacity="0.55" />
          {/* nudos */}
          <ellipse cx="22" cy="120" rx="6" ry="3" fill={darker} opacity="0.35" />
          <ellipse cx="58" cy="245" rx="4" ry="2" fill={darker} opacity="0.3" />
        </pattern>
        <linearGradient id={`wood-grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={highlight} stopOpacity="0.35" />
          <stop offset="1" stopColor={darker} stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* Sombra interior del vano */}
      <rect x="0" y="0" width={W} height={H} fill={darker} />

      {/* MARCO exterior con relieve */}
      <rect x="0" y="0" width={W} height={H} fill={frameFill} />
      {/* línea brillo superior */}
      <rect x="0" y="0" width={W} height={Math.max(2, marco * 0.18)} fill="white" opacity="0.18" />
      {/* línea sombra inferior */}
      <rect x="0" y={H - Math.max(2, marco * 0.18)} width={W} height={Math.max(2, marco * 0.18)} fill="black" opacity="0.28" />
      {/* bordes verticales sombreados */}
      <rect x="0" y="0" width={Math.max(2, marco * 0.18)} height={H} fill="white" opacity="0.08" />
      <rect x={W - Math.max(2, marco * 0.18)} y="0" width={Math.max(2, marco * 0.18)} height={H} fill="black" opacity="0.18" />

      {/* Hueco interior (panel area) */}
      <rect x={innerX} y={innerY} width={innerW} height={innerH} fill={`url(#glass-${id})`} />

      {/* PANELES */}
      {panels.map((p, i) => {
        if (p.kind === "solid-door") {
          // cuerpo de puerta con listones
          return (
            <g key={`door-${i}`}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={frameFill} />
              {/* brillo */}
              <rect x={p.x} y={p.y} width={p.w} height={Math.max(2, p.h * 0.02)} fill="white" opacity="0.2" />
              {/* listones */}
              {Array.from({ length: 8 }).map((_, k) => (
                <line
                  key={k}
                  x1={p.x + 6}
                  y1={p.y + (p.h / 8) * (k + 1)}
                  x2={p.x + p.w - 6}
                  y2={p.y + (p.h / 8) * (k + 1)}
                  stroke={darker}
                  strokeWidth="1.1"
                  opacity="0.55"
                />
              ))}
              {/* tirador metálico */}
              <rect
                x={p.x + p.w - 24}
                y={p.y + p.h * 0.32}
                width="6"
                height={p.h * 0.36}
                rx="3"
                fill="#dadde2"
                stroke="#8c8f95"
                strokeWidth="0.6"
              />
              <rect x={p.x + p.w - 25} y={p.y + p.h * 0.32} width="2" height={p.h * 0.36} rx="1" fill="white" opacity="0.55" />
            </g>
          );
        }

        // frame con vidrio
        return (
          <g key={`p-${i}`}>
            {/* fondo vidrio tintado */}
            <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={`url(#glass-${id})`} />
            {/* reflejo diagonal */}
            <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={`url(#refl-${id})`} />
            {/* reflejos lineales tipo "raya de luz" */}
            <polygon
              points={`${p.x + p.w * 0.62},${p.y} ${p.x + p.w * 0.78},${p.y} ${p.x + p.w * 0.25},${p.y + p.h} ${p.x + p.w * 0.09},${p.y + p.h}`}
              fill="white"
              opacity={glassReflect * 0.4}
            />
            {/* perfil interno alrededor del vidrio */}
            <rect
              x={p.x + panelStroke / 2}
              y={p.y + panelStroke / 2}
              width={p.w - panelStroke}
              height={p.h - panelStroke}
              fill="none"
              stroke={frameFill}
              strokeWidth={panelStroke}
            />
            {/* sutil sombra interior del vidrio */}
            <rect x={p.x + panelStroke} y={p.y + panelStroke} width={p.w - panelStroke * 2} height={p.h - panelStroke * 2} fill="none" stroke="black" strokeWidth="0.6" opacity="0.25" />

            {/* manija */}
            {p.handle === "right" && (
              <g>
                <rect x={p.x + p.w - 12} y={p.y + p.h / 2 - 14} width="3" height="28" rx="1.5" fill="#cfd3d8" />
                <rect x={p.x + p.w - 13} y={p.y + p.h / 2 - 14} width="1.2" height="28" fill="white" opacity="0.6" />
              </g>
            )}
            {p.handle === "left" && (
              <g>
                <rect x={p.x + 9} y={p.y + p.h / 2 - 14} width="3" height="28" rx="1.5" fill="#cfd3d8" />
                <rect x={p.x + 9} y={p.y + p.h / 2 - 14} width="1.2" height="28" fill="white" opacity="0.6" />
              </g>
            )}
            {/* indicador oscilobatiente */}
            {p.showOscilo && (
              <polyline
                points={`${p.x + p.w * 0.18},${p.y + p.h - 8} ${p.x + p.w / 2},${p.y + 8} ${p.x + p.w * 0.82},${p.y + p.h - 8}`}
                stroke={darker}
                strokeWidth="1"
                fill="none"
                opacity="0.45"
                strokeDasharray="3 3"
              />
            )}
            {p.showBanderola && (
              <polyline
                points={`${p.x + 8},${p.y + p.h - 6} ${p.x + p.w / 2},${p.y + 6} ${p.x + p.w - 8},${p.y + p.h - 6}`}
                stroke={darker}
                strokeWidth="1"
                fill="none"
                opacity="0.45"
                strokeDasharray="3 3"
              />
            )}
          </g>
        );
      })}

      {/* Sombra exterior del marco */}
      <rect x="0.5" y="0.5" width={W - 1} height={H - 1} fill="none" stroke="black" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

function isWoody(hex) {
  const { r, g, b } = hexToRgb(hex);
  // dorado/madera: rojo>azul, no demasiado oscuro ni gris
  return r > b + 15 && r > 80 && g > 40;
}

function hexToRgb(hex) {
  const v = hex.replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map(c => c + c).join("") : v, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shade(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const nr = Math.round((t - r) * p) + r;
  const ng = Math.round((t - g) * p) + g;
  const nb = Math.round((t - b) * p) + b;
  return `#${[nr, ng, nb].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("")}`;
}
