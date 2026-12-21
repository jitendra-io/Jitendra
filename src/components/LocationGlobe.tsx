import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Globe2, MapPin } from 'lucide-react';
import { PROFILE, type ThemeMode } from '../data/portfolio';
import { type WaterGrading } from './GradientMoodBar';

interface LocationGlobeProps {
  theme: ThemeMode;
  grading: WaterGrading;
}

const BHUBANESWAR = { lat: 20.2961, lon: 85.8245 };

// Compact stylized land clusters [lat, lon] for a crisp cartographic dot-globe
const LAND_POINTS: Array<[number, number]> = [
  // India & South Asia
  [28, 77], [25, 75], [22, 73], [20, 75], [16, 76], [12, 77], [9, 77],
  [24, 82], [22, 85], [20.3, 85.8], [18, 83], [15, 80], [26, 88], [22, 88],
  [27, 92], [31, 76], [34, 75], [19, 73], [16, 74], [23, 70], [26, 71],
  // Middle East & Central Asia
  [25, 45], [28, 48], [32, 44], [35, 51], [39, 55], [42, 62], [41, 69],
  [35, 65], [31, 58], [24, 54], [20, 42], [15, 45], [38, 35], [40, 42],
  // East & Southeast Asia
  [35, 105], [31, 112], [39, 116], [31, 121], [23, 113], [22, 103],
  [16, 101], [13, 103], [14, 121], [7, 101], [3, 102], [-2, 106], [-6, 110],
  [37, 127], [36, 139], [42, 141], [46, 120], [50, 105], [56, 85], [60, 75],
  [62, 105], [60, 130], [54, 138], [46, 95], [40, 92], [30, 96],
  // Europe
  [41, -4], [46, 2], [48, 8], [52, 5], [52, 13], [48, 16], [42, 12],
  [54, -2], [58, -4], [60, 10], [63, 16], [64, 26], [56, 24], [52, 21],
  [50, 30], [55, 37], [60, 31], [45, 25], [39, 22], [65, 40], [58, 52],
  // Africa
  [33, -6], [31, 5], [31, 18], [28, 30], [21, 10], [19, 23], [18, 36],
  [12, -8], [10, 4], [8, 18], [7, 32], [5, 44], [0, 12], [-2, 26],
  [-4, 38], [-12, 18], [-14, 28], [-18, 36], [-22, 18], [-25, 28], [-32, 22],
  [-19, 47],
  // Australia
  [-16, 130], [-18, 142], [-24, 122], [-26, 134], [-26, 148], [-32, 118],
  [-33, 138], [-34, 150], [-37, 144],
  // North America
  [64, -148], [60, -135], [56, -118], [54, -100], [52, -78], [48, -122],
  [45, -106], [44, -88], [43, -72], [39, -118], [38, -98], [37, -80],
  [34, -110], [32, -92], [28, -82], [24, -102], [19, -98], [14, -88],
  // South America
  [7, -72], [4, -60], [-2, -76], [-4, -62], [-6, -46], [-12, -74],
  [-14, -56], [-16, -40], [-22, -62], [-24, -46], [-32, -64], [-36, -58],
  [-42, -68], [-50, -70],
];

const CITIES: Array<{ name: string; lat: number; lon: number; home?: boolean }> = [
  { name: 'Bhubaneswar', lat: BHUBANESWAR.lat, lon: BHUBANESWAR.lon, home: true },
  { name: 'Tokyo', lat: 35.68, lon: 139.65 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'New York', lat: 40.71, lon: -74.01 },
];

const DEG = Math.PI / 180;

function project(lat: number, lon: number, rotLon: number, rotLat: number, radius: number) {
  const phi = lat * DEG;
  const lambda = (lon - rotLon) * DEG;
  const phi0 = rotLat * DEG;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosLambda = Math.cos(lambda);
  const sinLambda = Math.sin(lambda);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);

  const x = cosPhi * sinLambda;
  const y = cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosLambda;
  const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosLambda;

  return { x: x * radius, y: -y * radius, z };
}

export const LocationGlobe: React.FC<LocationGlobeProps> = ({ theme, grading }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ lon: BHUBANESWAR.lon, lat: BHUBANESWAR.lat });
  const targetRef = useRef<{ lon: number; lat: number } | null>(null);
  const draggingRef = useRef<{ x: number; y: number; lon: number; lat: number } | null>(null);
  const [readout, setReadout] = useState({ lon: BHUBANESWAR.lon, lat: BHUBANESWAR.lat });
  const [istTime, setIstTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setIstTime(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date())
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(canvas);
    const accent1 = styles.getPropertyValue('--accent-1').trim() || '#c49a6c';
    const accent2 = styles.getPropertyValue('--accent-2').trim() || '#8aa896';
    const textMain = styles.getPropertyValue('--text-main').trim() || '#f3ede2';
    const paperRule = styles.getPropertyValue('--paper-rule-strong').trim() || 'rgba(243,237,226,0.24)';
    const paperStack = styles.getPropertyValue('--paper-stack').trim() || '#1a1714';

    const size = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 104;

    let rafId = 0;
    let lastFrame = 0;
    let lastUi = 0;
    let pulse = 0;

    const draw = (now = 0) => {
      rafId = requestAnimationFrame(draw);
      if (now - lastFrame < 33) return;
      lastFrame = now;
      pulse += 0.08;

      if (!draggingRef.current) {
        if (targetRef.current) {
          const t = targetRef.current;
          const dLon = t.lon - rotRef.current.lon;
          const dLat = t.lat - rotRef.current.lat;
          rotRef.current.lon += dLon * 0.14;
          rotRef.current.lat += dLat * 0.14;
          if (Math.abs(dLon) < 0.15 && Math.abs(dLat) < 0.15) {
            rotRef.current = { ...t };
            targetRef.current = null;
          }
        } else {
          rotRef.current.lon = (rotRef.current.lon + 0.22) % 360;
        }
      }

      if (now - lastUi > 180) {
        lastUi = now;
        const normLon = ((((rotRef.current.lon + 180) % 360) + 360) % 360) - 180;
        setReadout({ lon: normLon, lat: rotRef.current.lat });
      }

      const { lon: rLon, lat: rLat } = rotRef.current;
      ctx.clearRect(0, 0, size, size);

      // Base sphere disk
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = paperStack;
      ctx.fill();
      ctx.strokeStyle = paperRule;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Latitude parallels
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let drawing = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = project(lat, lon, rLon, rLat, radius);
          if (p.z >= 0) {
            if (!drawing) {
              ctx.moveTo(cx + p.x, cy + p.y);
              drawing = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = lat === 0 ? accent1 : paperRule;
        ctx.globalAlpha = lat === 0 ? 0.35 : 0.45;
        ctx.stroke();
      }

      // Longitude meridians
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let drawing = false;
        for (let lat = -90; lat <= 90; lat += 6) {
          const p = project(lat, lon, rLon, rLat, radius);
          if (p.z >= 0) {
            if (!drawing) {
              ctx.moveTo(cx + p.x, cy + p.y);
              drawing = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            drawing = false;
          }
        }
        ctx.strokeStyle = paperRule;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;

      // Stylized continent dots
      for (const [lat, lon] of LAND_POINTS) {
        const p = project(lat, lon, rLon, rLat, radius);
        if (p.z < 0) continue;
        const depth = 0.35 + p.z * 0.65;
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, 1.45 + p.z * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = accent2;
        ctx.globalAlpha = depth * 0.72;
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      // Subtle connecting arc from Bhubaneswar to reference cities
      const home = project(BHUBANESWAR.lat, BHUBANESWAR.lon, rLon, rLat, radius);
      for (const city of CITIES) {
        const p = project(city.lat, city.lon, rLon, rLat, radius);
        if (p.z < 0) continue;

        if (!city.home && home.z > 0) {
          ctx.beginPath();
          ctx.setLineDash([3, 3]);
          ctx.moveTo(cx + home.x, cy + home.y);
          ctx.quadraticCurveTo(
            cx + (home.x + p.x) * 0.42,
            cy + (home.y + p.y) * 0.42 - 18,
            cx + p.x,
            cy + p.y
          );
          ctx.strokeStyle = accent1;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }

        if (city.home) {
          const ringR = 6 + (Math.sin(pulse) * 0.5 + 0.5) * 8;
          ctx.beginPath();
          ctx.arc(cx + p.x, cy + p.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = accent1;
          ctx.globalAlpha = 0.65 - ((ringR - 6) / 8) * 0.45;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.globalAlpha = 1;

          ctx.beginPath();
          ctx.arc(cx + p.x, cy + p.y, 3.8, 0, Math.PI * 2);
          ctx.fillStyle = accent1;
          ctx.fill();
          ctx.strokeStyle = textMain;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(cx + p.x, cy + p.y, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = textMain;
          ctx.globalAlpha = 0.55;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [theme, grading]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    targetRef.current = null;
    draggingRef.current = {
      x: e.clientX,
      y: e.clientY,
      lon: rotRef.current.lon,
      lat: rotRef.current.lat,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = draggingRef.current;
    if (!drag) return;
    e.stopPropagation();
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    rotRef.current.lon = drag.lon - dx * 0.45;
    rotRef.current.lat = Math.max(-75, Math.min(75, drag.lat + dy * 0.35));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    draggingRef.current = null;
  };

  const focusHome = () => {
    targetRef.current = { lon: BHUBANESWAR.lon, lat: BHUBANESWAR.lat };
  };

  return (
    <section className="liquid-card globe-panel" aria-label="Interactive location globe">
      <div className="globe-info">
        <div className="gh-chart-eyebrow">
          <Globe2 size={13} /> Cartographic Coordinates
        </div>
        <h3>
          <MapPin size={16} className="globe-pin-icon" /> {PROFILE.location}
        </h3>
        <p className="card-desc">
          Drag the drafting globe to spin across meridians. Pinned to Odisha, India — live IST sync.
        </p>

        <div className="globe-stats">
          <div className="globe-stat">
            <span>Latitude</span>
            <strong>20.2961° N</strong>
          </div>
          <div className="globe-stat">
            <span>Longitude</span>
            <strong>85.8245° E</strong>
          </div>
          <div className="globe-stat">
            <span>Local Time (IST)</span>
            <strong>{istTime || '—'}</strong>
          </div>
          <div className="globe-stat">
            <span>Camera Aim</span>
            <strong>
              {readout.lat.toFixed(1)}°, {readout.lon.toFixed(1)}°
            </strong>
          </div>
        </div>

        <button type="button" className="glass-pill globe-focus-btn" onClick={focusHome}>
          <Crosshair size={14} /> Focus Bhubaneswar
        </button>
      </div>

      <div className="globe-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="globe-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Interactive spinning earth globe pinned at Bhubaneswar, India"
        />
        <span className="globe-hint">Drag to rotate • UTC+5:30</span>
      </div>
    </section>
  );
};
