import React, { useEffect, useMemo, useRef } from 'react';
import { Check, Lock } from 'lucide-react';
import {
  CampaignMapNode,
  CampaignOperationDef,
  isCampaignNodeUnlocked,
  isSandboxUnlocked,
} from '../game/campaign';

interface ConvoyTheaterMapProps {
  op: CampaignOperationDef;
  selectedNode: CampaignMapNode;
  sandboxMode: boolean;
  isPaperMap: boolean;
  accountLevel: number;
  completedCampaignNodes: readonly string[];
  onSelectNode: (nodeKey: string) => void;
  interactive?: boolean;
  isNightmare?: boolean;
}

const NODE_LAYOUT: Record<CampaignMapNode['slot'], { x: number; y: number; short: string; coord: string }> = {
  map1: { x: 14, y: 58, short: 'M1', coord: '41.2°N 04.8°E' },
  map2: { x: 32, y: 42, short: 'M2', coord: '48.6°N 11.4°E' },
  map3: { x: 52, y: 54, short: 'M3', coord: '52.1°N 21.0°E' },
  front_a: { x: 76, y: 24, short: 'EUR', coord: '44.8°N 15.6°E' },
  front_b: { x: 85, y: 52, short: 'APAC', coord: '14.2°N 106.3°E' },
  front_c: { x: 74, y: 80, short: 'US', coord: '35.9°N 98.4°W' },
};

// Stylized original world landmass polygons (0..100 normalized X/Y) sampled into a luminous dot matrix
const DIGITAL_CONTINENT_POLYS: Array<Array<[number, number]>> = [
  // North America / Greenland flank
  [[0, 12], [10, 10], [19, 14], [22, 22], [18, 30], [15, 38], [13, 46], [9, 52], [4, 48], [0, 34]],
  [[16, 4], [24, 3], [27, 9], [22, 16], [17, 11]],
  // South America
  [[15, 56], [22, 58], [25, 68], [22, 82], [18, 92], [15, 86], [13, 72]],
  // Europe + Scandinavia (centerpiece matching crisp tactical sat-map feel)
  [[37, 26], [42, 19], [46, 13], [52, 10], [56, 15], [53, 24], [55, 29], [60, 27], [63, 35], [58, 44], [53, 47], [49, 43], [45, 45], [40, 42], [36, 36]],
  // UK/Ireland
  [[34, 24], [38, 22], [39, 29], [35, 31]],
  // North Africa
  [[34, 52], [46, 51], [56, 53], [61, 64], [57, 78], [48, 86], [42, 76], [38, 64]],
  // Eurasia / Middle East / Asia-Pacific
  [[58, 12], [75, 10], [92, 14], [99, 22], [96, 36], [89, 44], [85, 54], [79, 57], [73, 49], [67, 52], [62, 46], [59, 36], [62, 24]],
  // Japan / Maritime SE Asia
  [[91, 48], [96, 50], [94, 59], [89, 56]],
  // Australia
  [[82, 72], [93, 72], [95, 84], [88, 89], [80, 82]],
];

function pointInPoly(x: number, y: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const ROUTES: Array<[CampaignMapNode['slot'], CampaignMapNode['slot']]> = [
  ['map1', 'map2'],
  ['map2', 'map3'],
  ['map3', 'front_a'],
  ['map3', 'front_b'],
  ['map3', 'front_c'],
];

/**
 * Dual-aesthetic real tactical map rendered inside the Humvee passenger tablet:
 * - Easy / Intermediate / Sandbox: Digital dot-matrix satellite world map (GPS online)
 * - Elite / Expert: Physical folded-paper topographic field map (GPS denied / EW active)
 */
export const ConvoyTheaterMap: React.FC<ConvoyTheaterMapProps> = ({
  op,
  selectedNode,
  sandboxMode,
  isPaperMap,
  accountLevel,
  completedCampaignNodes,
  onSelectNode,
  interactive = true,
  isNightmare = false,
}) => {
  const dotCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const dotPoints = useMemo(() => {
    const pts: Array<{ x: number; y: number; edge: boolean }> = [];
    const stepX = 1.65;
    const stepY = 2.35;
    for (let y = 2; y < 98; y += stepY) {
      for (let x = 1; x < 99; x += stepX) {
        const hit = DIGITAL_CONTINENT_POLYS.some((poly) => pointInPoly(x, y, poly));
        if (!hit) continue;
        // Slightly brighter rim dots near coastlines
        const nHit =
          DIGITAL_CONTINENT_POLYS.some((poly) => pointInPoly(x + stepX, y, poly)) &&
          DIGITAL_CONTINENT_POLYS.some((poly) => pointInPoly(x - stepX, y, poly)) &&
          DIGITAL_CONTINENT_POLYS.some((poly) => pointInPoly(x, y + stepY, poly)) &&
          DIGITAL_CONTINENT_POLYS.some((poly) => pointInPoly(x, y - stepY, poly));
        pts.push({ x, y, edge: !nHit });
      }
    }
    return pts;
  }, []);

  // Draw crisp luminous dot-matrix world map onto canvas for Digital Sat-Map mode
  useEffect(() => {
    if (isPaperMap) return;
    const canvas = dotCanvasRef.current;
    if (!canvas) return;
    const w = 520;
    const h = 280;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);

    // Deep atmospheric horizon radial glow
    const bg = ctx.createRadialGradient(w * 0.48, h * 0.46, 12, w * 0.48, h * 0.46, w * 0.65);
    bg.addColorStop(0, '#103952');
    bg.addColorStop(0.55, '#081d2b');
    bg.addColorStop(1, '#040e16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle curved lat/lon graticule
    ctx.strokeStyle = 'rgba(130, 212, 245, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const y = (h / 6) * i;
      ctx.beginPath();
      ctx.moveTo(0, y + 6);
      ctx.quadraticCurveTo(w * 0.5, y - 10, w, y + 6);
      ctx.stroke();
    }
    for (let i = 1; i < 8; i++) {
      const x = (w / 8) * i;
      const curve = (i - 4) * 14;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + curve, h * 0.5, x - curve * 0.4, h);
      ctx.stroke();
    }

    // Vector coastline outlines
    ctx.strokeStyle = 'rgba(170, 232, 255, 0.34)';
    ctx.lineWidth = 1.1;
    for (const poly of DIGITAL_CONTINENT_POLYS) {
      ctx.beginPath();
      poly.forEach(([px, py], idx) => {
        const cx = (px / 100) * w;
        const cy = (py / 100) * h;
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(32, 118, 162, 0.14)';
      ctx.fill();
      ctx.stroke();
    }

    // Crisp dot-matrix landmass fill
    for (const p of dotPoints) {
      const cx = (p.x / 100) * w;
      const cy = (p.y / 100) * h;
      ctx.fillStyle = p.edge ? 'rgba(210, 245, 255, 0.88)' : 'rgba(115, 205, 248, 0.62)';
      ctx.fillRect(cx - 1.0, cy - 1.0, p.edge ? 2.2 : 1.7, p.edge ? 2.2 : 1.7);
    }

    // Subtle warm city/sector light speckles in Europe & APAC
    const hotspots: Array<[number, number]> = [
      [48, 34], [52, 29], [43, 39], [56, 38], [84, 48], [76, 44], [61, 44],
    ];
    for (const [hx, hy] of hotspots) {
      const g = ctx.createRadialGradient((hx / 100) * w, (hy / 100) * h, 0, (hx / 100) * w, (hy / 100) * h, 18);
      g.addColorStop(0, 'rgba(248, 211, 128, 0.42)');
      g.addColorStop(1, 'rgba(248, 211, 128, 0)');
      ctx.fillStyle = g;
      ctx.fillRect((hx / 100) * w - 18, (hy / 100) * h - 18, 36, 36);
    }
  }, [isPaperMap, dotPoints]);

  if (isPaperMap) {
    // Physical folded paper topographic field map (Elite / Expert — GPS DENIED)
    return (
      <div
        className="relative h-[220px] w-full shrink-0 overflow-hidden border-b-2 border-[#5b4d38] sm:h-[250px]"
        style={{
          background: isNightmare
            ? 'radial-gradient(circle at 38% 45%, #ceb894 0%, #b5976f 58%, #8f6f4c 100%)'
            : 'radial-gradient(circle at 38% 45%, #d9c9a3 0%, #c6b186 58%, #ab946c 100%)',
        }}
      >
        {/* Topographic paper map SVG artwork */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 60" preserveAspectRatio="none">
          {/* Muted coastal sea & river zones */}
          <path d="M56,0 L100,0 L100,60 L66,60 L68,46 L61,39 L65,28 L59,18 L63,8 Z" fill="#89a8ab" fillOpacity="0.58" />
          <path d="M0,40 Q18,34 32,42 T64,34" fill="none" stroke="#5a7f85" strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M22,0 Q26,18 19,32 T24,60" fill="none" stroke="#5a7f85" strokeWidth="0.7" strokeOpacity="0.55" />

          {/* Forest / ridge elevation tint patches */}
          <path d="M5,10 Q18,4 28,15 Q32,26 17,29 Q4,25 5,10 Z" fill="#9ea37a" fillOpacity="0.35" />
          <path d="M36,6 Q50,2 56,14 Q52,25 40,22 Q33,17 36,6 Z" fill="#949a73" fillOpacity="0.32" />
          <path d="M4,42 Q20,38 30,52 L8,58 Z" fill="#8e946d" fillOpacity="0.3" />

          {/* Fine contour lines */}
          <g fill="none" stroke="#6f5b3f" strokeOpacity="0.35" strokeWidth="0.24">
            <ellipse cx="18" cy="18" rx="9" ry="5" />
            <ellipse cx="18" cy="18" rx="14" ry="8" />
            <ellipse cx="45" cy="14" rx="8" ry="4" />
            <ellipse cx="45" cy="14" rx="12" ry="6.5" />
            <ellipse cx="38" cy="48" rx="10" ry="5" />
            <ellipse cx="78" cy="24" rx="7" ry="4" />
          </g>

          {/* Tactical grid squares */}
          <g stroke="#5b4933" strokeOpacity="0.2" strokeWidth="0.2">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => (
              <line key={`v${x}`} x1={x} y1={0} x2={x} y2={60} />
            ))}
            {[10, 20, 30, 40, 50].map((y) => (
              <line key={`h${y}`} x1={0} y1={y} x2={100} y2={y} />
            ))}
          </g>

          {/* Inked route arrows connecting campaign sectors */}
          {ROUTES.map(([a, b]) => {
            const pA = NODE_LAYOUT[a];
            const pB = NODE_LAYOUT[b];
            const nodeB = op.nodes.find((n) => n.slot === b)!;
            const unlocked = isCampaignNodeUnlocked(nodeB, completedCampaignNodes, accountLevel);
            const y1 = pA.y * 0.6;
            const y2 = pB.y * 0.6;
            const mx = (pA.x + pB.x) / 2;
            const my = (y1 + y2) / 2 - 2.2;
            return (
              <path
                key={`${a}-${b}`}
                d={`M ${pA.x} ${y1} Q ${mx} ${my} ${pB.x} ${y2}`}
                fill="none"
                stroke={unlocked ? '#8c1d18' : '#4a3d2b'}
                strokeOpacity={unlocked ? 0.85 : 0.45}
                strokeWidth={unlocked ? 0.75 : 0.45}
                strokeDasharray={unlocked ? '1.8 0.9' : '1 1.4'}
              />
            );
          })}
        </svg>

        {/* Authentic paper fold creases */}
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2"
          style={{
            background:
              'linear-gradient(to right, rgba(45,32,16,0.28), rgba(255,248,224,0.38) 45%, rgba(45,32,16,0.22))',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2"
          style={{
            background:
              'linear-gradient(to bottom, rgba(45,32,16,0.26), rgba(255,248,224,0.35) 50%, rgba(45,32,16,0.2))',
          }}
        />

        {/* Corner masking tape strips */}
        <div className="pointer-events-none absolute -left-3 top-2 h-4 w-12 -rotate-45 bg-[#dfd3b2]/80 shadow-sm" />
        <div className="pointer-events-none absolute -right-3 top-2 h-4 w-12 rotate-45 bg-[#dfd3b2]/80 shadow-sm" />

        {/* Small inked compass rose */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 flex flex-col items-center font-mono text-[8px] font-bold text-[#3f311f]/80">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3f311f]/60 bg-[#dfd0ad]/60">
            <span className="leading-none">N↑</span>
          </div>
          <span className="mt-0.5 text-[7px] tracking-widest">1:50K</span>
        </div>

        {/* Rubber Stamp: GPS DENIED */}
        <div
          className={`pointer-events-none absolute right-2.5 top-2 -rotate-3 border-2 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-[0.14em] ${
            isNightmare
              ? 'border-[#7f1d1d] bg-[#3b1514]/85 text-[#fca5a5]'
              : 'border-[#8c1d18]/85 bg-[#d9c7a0]/75 text-[#8c1d18]'
          }`}
        >
          {isNightmare ? 'GPS JAMMED · HOSTILE SWARM' : 'GPS DENIED · EW ACTIVE'}
        </div>

        {/* Interactive Pushpin Sector Markers */}
        {op.nodes.map((node) => {
          const pos = NODE_LAYOUT[node.slot];
          const completed = completedCampaignNodes.includes(node.key);
          const unlocked = isCampaignNodeUnlocked(node, completedCampaignNodes, accountLevel);
          const active = selectedNode.key === node.key;
          return (
            <button
              key={node.key}
              disabled={!interactive}
              onClick={() => interactive && onSelectNode(node.key)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2 py-1 text-left transition w-[84px] sm:w-[96px] shadow-[0_3px_6px_rgba(32,20,8,0.45)] ${
                !interactive ? 'opacity-65 cursor-wait' : 'cursor-pointer'
              } ${
                active
                  ? 'z-20 border-[#8c1d18] bg-[#f7edd2] text-[#2a1d0f] ring-2 ring-[#8c1d18]/50 scale-105'
                  : completed
                  ? 'z-10 border-[#3f5e2c] bg-[#e2e8cf]/95 text-[#213316]'
                  : unlocked
                  ? 'z-10 border-[#4d3d28] bg-[#ece0bf]/95 text-[#2b2013] hover:border-[#8c1d18]'
                  : 'z-10 border-[#73644c] bg-[#cbb996]/85 text-[#5e513f]'
              }`}
            >
              {/* Brass / Red Pushpin head */}
              <span
                className={`absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[#2a1d0f]/70 shadow-sm ${
                  active ? 'bg-[#b91c1c]' : completed ? 'bg-[#3f6212]' : unlocked ? 'bg-[#b45309]' : 'bg-[#6b5c46]'
                }`}
              />
              <div className="flex items-center justify-between gap-1 font-mono text-[8px] font-bold uppercase tracking-wider">
                <span className={active ? 'text-[#8c1d18]' : 'text-[#5b462d]'}>{pos.short}</span>
                {completed ? (
                  <Check className="h-2.5 w-2.5 text-[#3f6212]" />
                ) : !unlocked ? (
                  <Lock className="h-2.5 w-2.5 text-[#5e513f]" />
                ) : null}
              </div>
              <div className="mt-0.5 truncate text-[10px] font-extrabold leading-tight">
                {node.name}
              </div>
            </button>
          );
        })}

        {!interactive && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#1e160d]/55 backdrop-blur-[1px]">
            <div className="border-2 border-[#8c1d18] bg-[#2a2016]/95 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f5d590] shadow-lg animate-pulse">
              {isNightmare ? 'Unfolding Scorched Field Map...' : 'Unfolding Paper Map...'}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Digital dot-matrix satellite tactical map (Easy / Intermediate / Sandbox — GPS ONLINE)
  return (
    <div className="relative h-[220px] w-full shrink-0 overflow-hidden border-b border-[#1d5466] bg-[#04101a] sm:h-[250px]">
      <canvas ref={dotCanvasRef} className="absolute inset-0 h-full w-full object-cover" />

      {/* Subtle sweeping sonar/satellite scan line */}
      <div
        className="pointer-events-none absolute inset-x-0 h-[28px] opacity-30 animate-pulse"
        style={{
          top: '38%',
          background: 'linear-gradient(to bottom, transparent, rgba(72,209,232,0.55), transparent)',
        }}
      />

      {/* Glowing vector routes */}
      <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        {ROUTES.map(([a, b]) => {
          const pA = NODE_LAYOUT[a];
          const pB = NODE_LAYOUT[b];
          const nodeB = op.nodes.find((n) => n.slot === b)!;
          const unlocked = sandboxMode
            ? isSandboxUnlocked(accountLevel)
            : isCampaignNodeUnlocked(nodeB, completedCampaignNodes, accountLevel);
          const isToSelected = nodeB.key === selectedNode.key;
          return (
            <line
              key={`${a}-${b}`}
              x1={pA.x}
              y1={pA.y}
              x2={pB.x}
              y2={pB.y}
              stroke={isToSelected ? '#f0ad42' : unlocked ? '#56d8f5' : '#2a5666'}
              strokeOpacity={isToSelected ? 0.95 : unlocked ? 0.78 : 0.45}
              strokeWidth={isToSelected ? 0.9 : unlocked ? 0.55 : 0.35}
              strokeDasharray={unlocked ? '2.2 1.2' : '1.2 1.8'}
            />
          );
        })}
      </svg>

      {/* Top telemetry overlay */}
      <div className="pointer-events-none absolute left-2.5 top-2 flex items-center gap-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-[#7ee8fa]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#48d1e8] animate-ping" />
        <span>SAT-UPLINK LIVE · {NODE_LAYOUT[selectedNode.slot].coord}</span>
      </div>
      <div className="pointer-events-none absolute right-2.5 top-2 border border-[#2c7a91]/70 bg-[#06202e]/85 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#a5f3fc]">
        {sandboxMode ? 'WARGAME GRID' : 'GPS LOCKED'}
      </div>

      {/* Interactive Sector Markers with animated lock-on reticle */}
      {op.nodes.map((node) => {
        const pos = NODE_LAYOUT[node.slot];
        const completed = completedCampaignNodes.includes(node.key);
        const unlocked = sandboxMode
          ? isSandboxUnlocked(accountLevel)
          : isCampaignNodeUnlocked(node, completedCampaignNodes, accountLevel);
        const active = selectedNode.key === node.key;
        return (
          <button
            key={node.key}
            disabled={!interactive}
            onClick={() => interactive && onSelectNode(node.key)}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2 py-1 text-left transition w-[84px] sm:w-[96px] ${
              !interactive ? 'opacity-65 cursor-wait' : 'cursor-pointer'
            } ${
              active
                ? 'z-20 border-[#f0ad42] bg-[#162730]/92 text-white shadow-[0_0_16px_rgba(240,173,66,0.55)]'
                : completed
                ? 'z-10 border-[#7c9e59]/90 bg-[#0d2219]/88 text-[#dff5c8]'
                : unlocked
                ? 'z-10 border-[#48d1e8]/80 bg-[#08222e]/88 text-[#d6f5fb] hover:border-[#f0ad42]'
                : 'z-10 border-[#284a57] bg-[#06141c]/88 text-[#63848f]'
            }`}
          >
            {active && (
              <>
                <span className="pointer-events-none absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border-l-2 border-t-2 border-[#f0ad42]" />
                <span className="pointer-events-none absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border-r-2 border-t-2 border-[#f0ad42]" />
                <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border-b-2 border-l-2 border-[#f0ad42]" />
                <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border-b-2 border-r-2 border-[#f0ad42]" />
              </>
            )}
            <div className="flex items-center justify-between gap-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em]">
              <span className={active ? 'text-[#f0ad42]' : 'text-[#56d8f5]'}>{pos.short}</span>
              {completed ? (
                <Check className="h-2.5 w-2.5 text-[#9ec278]" />
              ) : !unlocked ? (
                <Lock className="h-2.5 w-2.5 text-[#6b8b96]" />
              ) : null}
            </div>
            <div className="mt-0.5 truncate text-[10px] font-bold leading-tight">
              {node.name}
            </div>
          </button>
        );
      })}

      {!interactive && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#041018]/65 backdrop-blur-[1px]">
          <div className="border border-[#48d1e8] bg-[#08202b]/95 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8be8fa] shadow-[0_0_20px_rgba(72,209,232,0.35)] animate-pulse">
            Booting iDroid Hologram...
          </div>
        </div>
      )}
    </div>
  );
};
