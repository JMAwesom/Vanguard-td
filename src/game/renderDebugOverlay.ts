import * as THREE from 'three';

/**
 * Checkpoint 1 render debug overlay bound to [F3].
 * Displays `renderer.info.render.calls` (draw calls) and `triangles`
 * to verify the <150 draw calls / <300k triangles performance budget.
 *
 * Zero external asset dependencies — pure CSS/HTML overlay on top of the canvas.
 */

interface DebugStats {
  calls: number;
  triangles: number;
  lines: number;
  points: number;
}

export class RenderDebugOverlay {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private panel: HTMLElement;
  private enabled = false;
  private rafId: number | null = null;

  constructor(renderer: THREE.WebGLRenderer, container?: HTMLElement) {
    this.renderer = renderer;
    this.container = container ?? document.body;
    this.panel = this.createPanel();
    this.container.appendChild(this.panel);
    this.panel.style.display = 'none';
    this.bindHotkey();
  }

  private createPanel(): HTMLElement {
    const panel = document.createElement('div');
    panel.style.position = 'absolute';
    panel.style.top = '56px';
    panel.style.left = '12px';
    panel.style.zIndex = '10000';
    panel.style.background = 'rgba(15, 20, 25, 0.85)';
    panel.style.color = '#e5e7eb';
    panel.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
    panel.style.fontSize = '12px';
    panel.style.lineHeight = '1.4';
    panel.style.padding = '10px 12px';
    panel.style.borderRadius = '6px';
    panel.style.border = '1px solid rgba(124, 135, 144, 0.45)';
    panel.style.pointerEvents = 'none';
    panel.style.minWidth = '220px';
    panel.innerHTML = `
      <div style="color:#94a3b8; font-size:10px; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:6px;">vanguard td · render debug (F3)</div>
      <div style="display:flex; justify-content:space-between;"><span>Draw Calls</span><span id="vg-calls" style="color:#fbbf24">—</span></div>
      <div style="display:flex; justify-content:space-between;"><span>Triangles</span><span id="vg-tris" style="color:#38bdf8">—</span></div>
      <div style="display:flex; justify-content:space-between;"><span>Lines</span><span id="vg-lines" style="color:#a78bfa">—</span></div>
      <div style="display:flex; justify-content:space-between;"><span>Points</span><span id="vg-points" style="color:#f472b6">—</span></div>
      <div style="margin-top:8px; font-size:10px; color:#64748b;">Budget: calls &lt;150 · tris &lt;300k</div>
    `;
    return panel;
  }

  private bindHotkey(): void {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyF3' || e.key === 'F3') {
        e.preventDefault();
        this.toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    // Cleanup listener reference so it can be removed if needed
    (this as any)._onKey = onKey;
  }

  private toggle(): void {
    this.enabled = !this.enabled;
    this.panel.style.display = this.enabled ? 'block' : 'none';
    if (this.enabled) {
      this.update();
    } else {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  private update(): void {
    if (!this.enabled) return;
    const info = this.renderer.info.render;
    const el = (id: string) => document.getElementById(id);
    el('vg-calls')!.textContent = info.calls.toString();
    el('vg-tris')!.textContent = info.triangles.toString();
    el('vg-lines')!.textContent = info.lines.toString();
    el('vg-points')!.textContent = info.points.toString();
    // Highlight budget violations
    const callsEl = el('vg-calls')!;
    const trisEl = el('vg-tris')!;
    callsEl.style.color = info.calls >= 150 ? '#f472b6' : '#fbbf24';
    trisEl.style.color = info.triangles >= 300000 ? '#f472b6' : '#38bdf8';
    this.rafId = requestAnimationFrame(() => this.update());
  }

  /** Call once per frame from the main render loop (after renderer.render). */
  public tick(): void {
    if (this.enabled) {
      this.update();
    }
  }

  /** Dispose of the overlay and remove event listeners. */
  public dispose(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    const onKey = (this as any)._onKey as ((e: KeyboardEvent) => void) | undefined;
    if (onKey) window.removeEventListener('keydown', onKey);
    this.panel.remove();
  }
}
