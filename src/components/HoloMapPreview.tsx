import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { MapDefinition } from '../game/types';
import { buildMapPreviewMiniature } from '../game/worldLandmarks';

interface HoloMapPreviewProps {
  mapDef: MapDefinition;
  className?: string;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '').toLowerCase();
    return renderer.includes('swiftshader') || renderer.includes('llvmpipe') || renderer.includes('software');
  } catch {
    return false;
  }
}

export const HoloMapPreview: React.FC<HoloMapPreviewProps> = ({ mapDef, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const baseBadgeRef = useRef<HTMLDivElement | null>(null);
  const spawnBadgeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const spawnCount = [
    mapDef.waypoints,
    mapDef.secondaryWaypoints,
    mapDef.tertiaryWaypoints,
    mapDef.quaternaryWaypoints,
  ].filter((pts) => pts && pts.length > 1).length;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(240, container.clientWidth);
    const height = Math.max(180, container.clientHeight);

    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const isSoftwareGl = detectSoftwareGl(gl);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const hemi = new THREE.HemisphereLight(0xbbeeff, 0x102833, 1.35);
    const dir = new THREE.DirectionalLight(0xeefaff, 1.5);
    dir.position.set(10, 18, 12);
    const rim = new THREE.DirectionalLight(0x38e4ff, 0.65);
    rim.position.set(-10, 8, -10);
    scene.add(hemi, dir, rim);

    // Holographic table plinth rings & tactical grid
    const holoGroup = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(6.1, 6.32, 48),
      new THREE.MeshBasicMaterial({ color: 0x38e4ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -0.35;
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(5.35, 5.45, 48),
      new THREE.MeshBasicMaterial({ color: 0x38e4ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -0.34;
    const grid = new THREE.GridHelper(13, 14, 0x38e4ff, 0x164e63);
    grid.position.y = -0.36;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    holoGroup.add(outerRing, innerRing, grid);

    // Miniature 3D diorama of the selected map
    const mini = buildMapPreviewMiniature(mapDef);
    holoGroup.add(mini.group);
    scene.add(holoGroup);

    // Orbit / zoom interaction state
    let yaw = 0.55;
    let pitch = 0.68;
    let dist = 14.5;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let idleTimer = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      idleTimer = 3.2;
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw -= dx * 0.009;
      pitch = Math.max(0.28, Math.min(1.22, pitch + dy * 0.007));
      idleTimer = 3.2;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      dist = Math.max(8.5, Math.min(22, dist + e.deltaY * 0.01));
      idleTimer = 2.5;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const resizeObs = new ResizeObserver(() => {
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(180, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObs.observe(container);

    const projVec = new THREE.Vector3();
    let rafId = 0;
    let prevTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (!dragging) {
        if (idleTimer > 0) idleTimer -= dt;
        else yaw += dt * 0.22;
      }

      const cosP = Math.cos(pitch);
      camera.position.set(Math.sin(yaw) * cosP * dist, Math.sin(pitch) * dist, Math.cos(yaw) * cosP * dist);
      camera.lookAt(0, 0.25, 0);

      renderer.render(scene, camera);

      const cw = container.clientWidth;
      const ch = container.clientHeight;

      const projectEl = (el: HTMLDivElement | null, worldPos: THREE.Vector3) => {
        if (!el) return;
        projVec.copy(worldPos).project(camera);
        if (projVec.z > 1) {
          el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * cw;
        const sy = (-projVec.y * 0.5 + 0.5) * ch;
        el.style.opacity = '1';
        el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`;
      };

      projectEl(baseBadgeRef.current, mini.baseAnchor);
      for (let i = 0; i < mini.spawnAnchors.length; i++) {
        projectEl(spawnBadgeRefs.current[i] ?? null, mini.spawnAnchors[i]);
      }
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, [mapDef]);

  return (
    <div
      className={`relative overflow-hidden border border-[#38e4ff]/70 bg-gradient-to-b from-[#071922] via-[#06131a] to-[#040c10] shadow-[0_0_24px_rgba(56,228,255,0.16)] ${className}`}
    >
      {/* Subtle holo scanline overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(56,228,255,0.22) 0px, rgba(56,228,255,0.22) 1px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Interactive WebGL canvas mount */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Projected 3D Labels */}
      <div
        ref={baseBadgeRef}
        className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap border border-[#38bdf8] bg-[#08263b]/90 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-[#7dd3fc] shadow-[0_0_10px_rgba(56,189,248,0.55)]"
      >
        YOUR BASE
      </div>

      {Array.from({ length: spawnCount }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            spawnBadgeRefs.current[idx] = el;
          }}
          className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap border border-[#ef4444] bg-[#360c0c]/90 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-[#fca5a5] shadow-[0_0_10px_rgba(239,68,68,0.55)]"
        >
          HOSTILES
        </div>
      ))}

      {/* Corner control hint */}
      <div className="pointer-events-none absolute bottom-2 left-2 z-20 border border-[#38e4ff]/40 bg-[#041016]/80 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#7dd3fc]">
        drag to rotate · scroll to zoom
      </div>
      <div className="pointer-events-none absolute right-2 top-2 z-20 border border-[#38e4ff]/40 bg-[#041016]/80 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#38e4ff]">
        HOLO TABLE
      </div>
    </div>
  );
};
