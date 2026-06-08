import React, { useRef, useEffect, useMemo } from 'react';

/**
 * Professional Psychrometric Chart (ASHRAE-style)
 *
 * X-axis: Dry-bulb Temperature [°C]
 * Y-axis: Humidity Ratio [g/kg dry air]
 * Curves: RH (10-100%), Enthalpy [kJ/kg], Wet-bulb T [°C]
 *
 * Standard psychrometric formulas at sea level (101.325 kPa):
 *   p_ws(T) = exp(C1/T + C2 + C3*T + C4*T² + C5*T³ + C6*ln(T))  [Pa]
 *   w = 0.621945 * p_w / (P - p_w)  [kg/kg]
 *   h = 1.006*T + w*(2501 + 1.86*T)  [kJ/kg]
 */

const P_ATM = 101325; // Pa
const T_MIN = 5;
const T_MAX = 40;
const W_MAX = 30; // g/kg
const W = 620;
const H = 400;
const PAD = { top: 30, right: 50, bottom: 45, left: 55 };

// ASHRAE saturation pressure (Pa) — valid -100 to 200°C
function pws(T) {
  const Tk = T + 273.15;
  if (T < -100 || T > 200) return 0;
  const c = [-5.8002206e3, 1.3914993, -4.8640239e-2, 4.1764768e-5, -1.4452093e-8, 6.5459673];
  return Math.exp(c[0] / Tk + c[1] + c[2] * Tk + c[3] * Tk * Tk + c[4] * Tk * Tk * Tk + c[5] * Math.log(Tk));
}

function wFromRH(T, RH) {
  const pw = (RH / 100) * pws(T);
  return (0.621945 * pw) / (P_ATM - pw) * 1000; // g/kg
}

function TFromWandH(w, h) {
  // Iteratively solve T from h = 1.006*T + w*(2501 + 1.86*T)/1000
  let T = 20;
  for (let i = 0; i < 10; i++) {
    const wh = w / 1000;
    const f = 1.006 * T + wh * (2501 + 1.86 * T) - h;
    const df = 1.006 + wh * 1.86;
    T -= f / df;
    if (Math.abs(f) < 0.001) break;
  }
  return T;
}

const PW = W - PAD.left - PAD.right;
const PH = H - PAD.top - PAD.bottom;
const tx = (T) => PAD.left + ((T - T_MIN) / (T_MAX - T_MIN)) * PW;
const ty = (w) => PAD.top + PH - (w / W_MAX) * PH;

export default function PsychrometricChart({ ambient, airbags, plantZones = [] }) {
  const canvasRef = useRef(null);

  const dataPts = useMemo(() => {
    const pts = [];
    if (ambient) {
      const w = wFromRH(ambient.temperature, ambient.humidity || 60);
      pts.push({ label: 'Amb', T: ambient.temperature, w, color: '#FFFFFF', r: 5 });
    }
    if (airbags) {
      const colors = ['#4ADE80', '#EC4899', '#A78BFA'];
      airbags.forEach((bag, i) => {
        if (!bag || bag.internal_temp_c <= 0) return;
        const localRH = Math.max(25, Math.min(95,
          (ambient?.humidity || 60) - (bag.internal_temp_c - (ambient?.temperature || 20)) * 2.5
        ));
        pts.push({
          label: `B${i + 1}`,
          T: bag.internal_temp_c,
          w: wFromRH(bag.internal_temp_c, localRH),
          color: colors[i],
          r: 4,
        });
      });
    }
    return pts;
  }, [ambient, airbags]);

  // Compute overlap zone across all plant zones
  const overlapZone = useMemo(() => {
    if (plantZones.length < 2) return null;
    let tMin = -Infinity, tMax = Infinity, hMin = -Infinity, hMax = Infinity;
    plantZones.forEach((z) => {
      tMin = Math.max(tMin, z.tempMin);
      tMax = Math.min(tMax, z.tempMax);
      hMin = Math.max(hMin, z.humMin);
      hMax = Math.min(hMax, z.humMax);
    });
    if (tMin < tMax && hMin < hMax) {
      return { tempMin: tMin, tempMax: tMax, humMin: hMin, humMax: hMax };
    }
    return null;
  }, [plantZones]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#0D0D0D';
    ctx.fillRect(0, 0, W, H);

    // ── Grid ──
    ctx.strokeStyle = '#1A1A24';
    ctx.lineWidth = 0.5;
    for (let T = 10; T <= 35; T += 5) {
      ctx.beginPath();
      ctx.moveTo(tx(T), PAD.top);
      ctx.lineTo(tx(T), PAD.top + PH);
      ctx.stroke();
    }
    for (let w = 5; w <= 25; w += 5) {
      ctx.beginPath();
      ctx.moveTo(PAD.left, ty(w));
      ctx.lineTo(PAD.left + PW, ty(w));
      ctx.stroke();
    }

    // ── RH curves ──
    const rhLevels = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    rhLevels.forEach((rh) => {
      ctx.beginPath();
      ctx.strokeStyle = rh === 100 ? '#EF4444' : rh >= 60 ? '#64748B' : '#334155';
      ctx.lineWidth = rh === 100 ? 1.5 : rh % 20 === 0 ? 0.8 : 0.4;
      ctx.setLineDash(rh === 100 ? [] : rh % 20 === 0 ? [] : [3, 5]);
      let first = true;
      for (let T = T_MIN; T <= T_MAX; T += 0.2) {
        const w = wFromRH(T, rh);
        if (w < 0.1 || w > W_MAX) continue;
        const x = tx(T);
        const y = ty(w);
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // RH label at 75% of T range
      const lT = T_MIN + (T_MAX - T_MIN) * 0.78;
      const lw = wFromRH(lT, rh);
      if (lw > 0.5 && lw < W_MAX) {
        ctx.fillStyle = '#94A3B8';
        ctx.font = '9px Inter, sans-serif';
        ctx.fillText(`${rh}%`, tx(lT) + 3, ty(lw) + 3);
      }
    });

    // ── Enthalpy lines (diagonal, kJ/kg) ──
    const hLevels = [20, 30, 40, 50, 60, 70, 80, 90, 100];
    hLevels.forEach((h) => {
      ctx.beginPath();
      ctx.strokeStyle = '#1E3A5F';
      ctx.lineWidth = 0.4;
      ctx.setLineDash([8, 6]);
      let first = true;
      for (let w = 0; w <= W_MAX; w += 0.3) {
        const T = TFromWandH(w, h);
        if (T < T_MIN || T > T_MAX) continue;
        const x = tx(T);
        const y = ty(w);
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Label at bottom
      const lT2 = TFromWandH(0, h);
      if (lT2 > T_MIN && lT2 < T_MAX) {
        ctx.fillStyle = '#475569';
        ctx.font = '8px Inter, sans-serif';
        ctx.fillText(`${h}`, tx(lT2) + 2, PAD.top + PH - 2);
      }
    });

    // ── Wet-bulb lines (diagonal) ──
    const twbLevels = [5, 10, 15, 20, 25];
    twbLevels.forEach((twb) => {
      ctx.beginPath();
      ctx.strokeStyle = '#1E3A5F';
      ctx.lineWidth = 0.3;
      ctx.setLineDash([4, 8]);
      let first = true;
      const wSat = wFromRH(twb, 100);
      for (let w = wSat; w >= 0; w -= 0.3) {
        // Wet-bulb: h_wb = h_air at saturation
        const wh = w / 1000;
        const hSat = 1.006 * twb + (wSat / 1000) * (2501 + 1.86 * twb);
        const T = (hSat - wh * 2501) / (1.006 + wh * 1.86);
        if (T < T_MIN || T > T_MAX || T < twb - 15) continue;
        const x = tx(T);
        const y = ty(w);
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // ── Plant comfort zones ──
    const zoneColors = [
      'rgba(74,222,128,0.12)', 'rgba(236,72,153,0.12)', 'rgba(167,139,250,0.12)',
      'rgba(251,191,36,0.12)', 'rgba(96,165,250,0.12)', 'rgba(244,114,182,0.12)',
      'rgba(52,211,153,0.12)', 'rgba(252,165,165,0.12)',
    ];
    const zoneStrokes = [
      '#4ADE80', '#EC4899', '#A78BFA', '#FBBF24', '#60A5FA', '#F472B6', '#34D399', '#FCA5A5'
    ];

    plantZones.forEach((zone, zi) => {
      // Draw zone as polygon: follows the upper and lower RH curves between T bounds
      const fillColor = zoneColors[zi % zoneColors.length];
      const strokeColor = zoneStrokes[zi % zoneStrokes.length];

      ctx.beginPath();
      // Bottom edge: along low RH curve
      let first = true;
      for (let T = zone.tempMin; T <= zone.tempMax; T += 0.3) {
        const w = wFromRH(T, zone.humMin);
        if (w < 0.1 || w > W_MAX) continue;
        if (first) { ctx.moveTo(tx(T), ty(w)); first = false; }
        else ctx.lineTo(tx(T), ty(w));
      }
      // Top edge: along high RH curve (reverse)
      for (let T = zone.tempMax; T >= zone.tempMin; T -= 0.3) {
        const w = wFromRH(T, zone.humMax);
        if (w < 0.1 || w > W_MAX) continue;
        ctx.lineTo(tx(T), ty(w));
      }
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 2]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Zone label at center
      const cT = (zone.tempMin + zone.tempMax) / 2;
      const cw = wFromRH(cT, (zone.humMin + zone.humMax) / 2);
      ctx.fillStyle = strokeColor;
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(zone.name, tx(cT), ty(cw));
    });

    // ── Overlap zone (highlighted) ──
    if (overlapZone) {
      ctx.beginPath();
      let first = true;
      for (let T = overlapZone.tempMin; T <= overlapZone.tempMax; T += 0.3) {
        const w = wFromRH(T, overlapZone.humMin);
        if (w < 0.1 || w > W_MAX) continue;
        if (first) { ctx.moveTo(tx(T), ty(w)); first = false; }
        else ctx.lineTo(tx(T), ty(w));
      }
      for (let T = overlapZone.tempMax; T >= overlapZone.tempMin; T -= 0.3) {
        const w = wFromRH(T, overlapZone.humMax);
        if (w < 0.1 || w > W_MAX) continue;
        ctx.lineTo(tx(T), ty(w));
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.stroke();

      const ovT = (overlapZone.tempMin + overlapZone.tempMax) / 2;
      const ovW = wFromRH(ovT, (overlapZone.humMin + overlapZone.humMax) / 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OVERLAP', tx(ovT), ty(ovW));
    }

    // ── Saturation curve highlight ──
    ctx.beginPath();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    let satFirst = true;
    for (let T = T_MIN; T <= T_MAX; T += 0.1) {
      const w = wFromRH(T, 100);
      if (w > W_MAX) continue;
      const x = tx(T);
      const y = ty(w);
      if (satFirst) { ctx.moveTo(x, y); satFirst = false; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // ── Axes ──
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD.left, PAD.top);
    ctx.lineTo(PAD.left, PAD.top + PH);
    ctx.lineTo(PAD.left + PW, PAD.top + PH);
    ctx.stroke();

    // ── X-axis labels ──
    ctx.fillStyle = '#94A3B8';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    for (let T = 10; T <= 35; T += 5) {
      ctx.fillText(`${T}`, tx(T), PAD.top + PH + 15);
    }
    ctx.fillStyle = '#64748B';
    ctx.font = '9px Inter, sans-serif';
    ctx.fillText('Dry-bulb Temperature (°C)', PAD.left + PW / 2, H - 4);

    // ── Y-axis labels ──
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '10px Inter, sans-serif';
    for (let w = 5; w <= 25; w += 5) {
      ctx.fillText(`${w}`, PAD.left - 6, ty(w) + 4);
    }
    ctx.save();
    ctx.fillStyle = '#64748B';
    ctx.font = '9px Inter, sans-serif';
    ctx.translate(12, PAD.top + PH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Humidity Ratio (g/kg dry air)', 0, 0);
    ctx.restore();

    // ── Data points ──
    dataPts.forEach((pt) => {
      const x = tx(pt.T);
      const y = ty(pt.w);
      // Glow
      const g = ctx.createRadialGradient(x, y, 0, x, y, pt.r * 3);
      g.addColorStop(0, pt.color + '40');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, pt.r * 3, 0, Math.PI * 2);
      ctx.fill();
      // Point
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(x, y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0D0D0D';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Label
      ctx.fillStyle = pt.color;
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pt.label, x, y - pt.r - 6);
    });

    // ── Legend ──
    const lx = PAD.left + PW - 120;
    const ly = PAD.top + 8;
    ctx.fillStyle = '#0D0D0D88';
    ctx.fillRect(lx - 6, ly - 6, 126, 52);
    const legend = [
      { color: '#EF4444', text: '100% RH (sat)' },
      { color: '#64748B', text: 'RH curves' },
      { color: '#1E3A5F', text: 'Enthalpy kJ/kg' },
    ];
    legend.forEach((item, i) => {
      const yy = ly + i * 16;
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, yy);
      ctx.lineTo(lx + 16, yy);
      ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.font = '9px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.text, lx + 20, yy + 3);
    });
  }, [dataPts]);

  return (
    <canvas ref={canvasRef} className="w-full rounded-xl"
      style={{ maxWidth: W, height: 'auto', aspectRatio: `${W}/${H}` }} />
  );
}
