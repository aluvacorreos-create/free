import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Genera SVG de abertura realista según tipo y configuración.
 * Devuelve un <svg> que escala al contenedor.
 */
export default function AberturaSVG({
  type = "ventana-corrediza",
  frameColor = "#6b3f1d",
  glassTint = "#c4dceb",
  glassReflect = 0.55,
  width = 600,
  height = 400,
}) {
  const id = useMemo(() => `ab-${Math.random().toString(36).slice(2, 9)}`, []);

  // Derivados: borde interior más oscuro, sombra del marco
  const darker = shade(frameColor, -22);
  const lighter = shade(frameColor, 18);

  const Reflect = ({ x, y, w, h, key }) => (
    <g key={key} clipPath={`url(#clip-${id}-${x}-${y})`}>
      <defs>
        <clipPath id={`clip-${id}-${x}-${y}`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      {/* tinte vidrio */}
      <rect x={x} y={y} width={w} height={h} fill={glassTint} opacity="0.78" />
      {/* reflejos lineales */}
      <polygon
        points={`${x},${y + h * 0.15} ${x + w * 0.55},${y} ${x + w * 0.7},${y} ${x},${y + h * 0.55}`}
        fill="white"
        opacity={glassReflect}
      />
      <polygon
        points={`${x + w * 0.65},${y + h} ${x + w},${y + h * 0.45} ${x + w},${y + h * 0.65} ${x + w * 0.85},${y + h}`}
        fill="white"
        opacity={glassReflect * 0.6}
      />
      {/* tinte sutil gradiente */}
      <rect x={x} y={y} width={w} height={h} fill={`url(#grad-${id})`} opacity="0.5" />
    </g>
  );

  // Layout por tipo
  let panels = [];
  const marco = 18;
  const W = width;
  const H = height;

  if (type === "ventana-corrediza") {
    const innerX = marco, innerY = marco;
    const innerW = W - marco * 2;
    const innerH = H - marco * 2;
    const half = innerW / 2;
    panels = [
      { x: innerX, y: innerY, w: half, h: innerH, label: "F" },
      { x: innerX + half, y: innerY, w: half, h: innerH, label: "F" },
    ];
  } else if (type === "ventana-oscilo") {
    const innerX = marco, innerY = marco;
    const innerW = W - marco * 2;
    const innerH = H - marco * 2;
    panels = [{ x: innerX, y: innerY, w: innerW, h: innerH, label: "OB" }];
  } else if (type === "ventana-banderola") {
    const innerX = marco, innerY = marco;
    const innerW = W - marco * 2;
    const innerH = H - marco * 2;
    const topH = innerH * 0.35;
    panels = [
      { x: innerX, y: innerY, w: innerW, h: topH, label: "B" },
      { x: innerX, y: innerY + topH, w: innerW / 2, h: innerH - topH, label: "F" },
      { x: innerX + innerW / 2, y: innerY + topH, w: innerW / 2, h: innerH - topH, label: "F" },
    ];
  } else if (type === "puerta") {
    const innerX = marco, innerY = marco;
    const innerW = W - marco * 2;
    const innerH = H - marco * 2;
    panels = [{ x: innerX, y: innerY, w: innerW, h: innerH * 0.25, label: "B" }];
    // Cuerpo de puerta (sólido madera)
    const bodyY = innerY + innerH * 0.25;
    panels.push({ x: innerX, y: bodyY, w: innerW, h: innerH * 0.75, solid: true });
  } else if (type === "puerta-balcon") {
    const innerX = marco, innerY = marco;
    const innerW = W - marco * 2;
    const innerH = H - marco * 2;
    panels = [
      { x: innerX, y: innerY, w: innerW / 2, h: innerH, label: "F" },
      { x: innerX + innerW / 2, y: innerY, w: innerW / 2, h: innerH, label: "F" },
    ];
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.4" />
          <stop offset="1" stopColor="black" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`frame-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighter} />
          <stop offset="0.5" stopColor={frameColor} />
          <stop offset="1" stopColor={darker} />
        </linearGradient>
        {/* textura veta de madera si frameColor tiene tonos cálidos */}
        <pattern id={`wood-${id}`} patternUnits="userSpaceOnUse" width="40" height="200">
          <rect width="40" height="200" fill={frameColor} />
          <path d="M0 20 Q 20 30 40 20" stroke={darker} strokeWidth="0.6" fill="none" opacity="0.4" />
          <path d="M0 60 Q 20 50 40 60" stroke={darker} strokeWidth="0.4" fill="none" opacity="0.35" />
          <path d="M0 110 Q 20 120 40 110" stroke={lighter} strokeWidth="0.5" fill="none" opacity="0.35" />
          <path d="M0 160 Q 20 150 40 160" stroke={darker} strokeWidth="0.4" fill="none" opacity="0.3" />
        </pattern>
      </defs>

      {/* Marco exterior */}
      <rect x="0" y="0" width={W} height={H} fill={isWood(frameColor) ? `url(#wood-${id})` : `url(#frame-${id})`} />
      <rect x="0" y="0" width={W} height={H} fill="none" stroke={darker} strokeWidth="1.5" />

      {/* Hueco interior */}
      <rect x={marco - 2} y={marco - 2} width={W - (marco - 2) * 2} height={H - (marco - 2) * 2} fill={darker} />

      {/* Paneles */}
      {panels.map((p, i) => {
        if (p.solid) {
          // Cuerpo de puerta
          return (
            <g key={`solid-${i}`}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={isWood(frameColor) ? `url(#wood-${id})` : `url(#frame-${id})`} />
              {/* listones horizontales */}
              {Array.from({ length: 6 }).map((_, k) => (
                <line key={k} x1={p.x + 4} y1={p.y + (p.h / 6) * (k + 1)} x2={p.x + p.w - 4} y2={p.y + (p.h / 6) * (k + 1)} stroke={darker} strokeWidth="0.8" opacity="0.5" />
              ))}
              {/* manija */}
              <rect x={p.x + p.w - 22} y={p.y + p.h * 0.35} width="6" height={p.h * 0.3} rx="3" fill="#cfd3d8" />
            </g>
          );
        }
        return (
          <g key={i}>
            <Reflect x={p.x} y={p.y} w={p.w} h={p.h} />
            {/* perfil del panel */}
            <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke={frameColor} strokeWidth="6" />
            <rect x={p.x + 3} y={p.y + 3} width={p.w - 6} height={p.h - 6} fill="none" stroke={darker} strokeWidth="0.8" opacity="0.6" />
            {/* manija ventana */}
            {p.label === "F" && (
              <rect x={p.x + p.w - 14} y={p.y + p.h / 2 - 12} width="4" height="24" rx="2" fill={darker} />
            )}
          </g>
        );
      })}

      {/* Sombra interior del marco */}
      <rect x="2" y="2" width={W - 4} height={H - 4} fill="none" stroke="black" strokeWidth="1" opacity="0.15" />
    </svg>
  );
}

function isWood(hex) {
  // Detectar si es un tono "madera" (rojo>azul, no gris extremo)
  const { r, g, b } = hexToRgb(hex);
  return r > b + 10 && r > 60 && r < 220;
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
  return `#${[nr, ng, nb].map(x => x.toString(16).padStart(2, "0")).join("")}`;
}
