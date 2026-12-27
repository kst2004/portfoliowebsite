'use client';

import { useEffect, useRef } from 'react';
import { onEnvChange, prefersReducedMotion, subscribeScroll, terrain } from '../motion';

/**
 * The site's ground: live topographic lines on plain Ink.
 *
 * One fixed canvas behind every page and behind the loader too: the logo plays
 * on this same terrain, so when it dissolves the ground is already there.
 * The land is a sum of slow sine waves evaluated per pixel on the GPU, so the
 * lines stay sharp at any size and the main thread only sends the time. Each
 * wave moves at its own pace, which is what makes the hills reshape rather
 * than slide.
 *
 * ── Cost ───────────────────────────────────────────────────────────────────
 * Drawn at 30 frames a second, which this pace never outruns; stopped while the
 * tab is hidden; a single still frame under Reduce Motion.
 * Without WebGL the page is simply black.
 */

const FRAME = 1000 / 30;
/** The page scrolls over the terrain; the terrain follows at this fraction. */
const SCROLL_FOLLOW = 0.12;

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

const FRAGMENT = `
precision highp float;
uniform vec2 size;    // CSS px
uniform float dpr;
uniform float time;   // seconds
uniform float scroll; // CSS px
uniform float zoom;
uniform float spread; // see motion/terrain.ts
uniform float clear;
uniform float clearSize;
uniform float gain;
uniform float red;     // 0-1: the thick lines turn red (404 page)

float h;
vec2 g;

// wavelength in px, direction in radians, height, speed in radians a second
void wave(vec2 p, float len, float dir, float amp, float speed, float shift) {
  vec2 k = 6.2831853 / len * vec2(cos(dir), sin(dir));
  float a = dot(k, p) + shift + time * speed;
  h += amp * sin(a);
  g += amp * k * cos(a);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 p = (px + vec2(0.0, scroll)) * zoom;
  h = 0.0;
  g = vec2(0.0);
  wave(p, 1180.0, 0.35, 0.50,  0.070, 0.4);
  wave(p,  960.0, 1.75, 0.46, -0.085, 2.1);
  wave(p,  840.0, 2.90, 0.40,  0.060, 4.0);
  wave(p,  720.0, 1.05, 0.34, -0.075, 5.3);
  wave(p,  560.0, 2.35, 0.22,  0.110, 1.2);
  wave(p,  490.0, 0.10, 0.20, -0.095, 3.6);
  wave(p,  430.0, 1.40, 0.16,  0.120, 0.9);
  wave(p,  310.0, 2.65, 0.07, -0.140, 2.7);
  wave(p,  270.0, 0.75, 0.05,  0.150, 5.9);

  float level = h / 0.22;
  float slope = length(g) * zoom / 0.22;                     // levels per px
  float away = abs(fract(level - 0.5) - 0.5) / max(slope, 1e-4); // px to the nearest line
  float strong = 1.0 - step(0.5, mod(floor(level + 0.5), 5.0));  // every fifth line
  float halfWidth = mix(0.55, 0.8, strong);
  float soft = 0.75 / dpr;
  float line = 1.0 - smoothstep(halfWidth - soft, halfWidth + soft, away);
  line *= smoothstep(0.001, 0.004, slope);                   // no blots on flat summits
  float hot = red * strong;
  float alpha = line * mix(0.14, mix(0.28, 0.62, red), strong) * gain;

  // Spreading out from the logo; the height in the sum makes the edge follow the land.
  vec2 mid = px - size * 0.5;
  float reach = length(mid / (size * 0.5)) + 0.14 * h;
  alpha *= 1.0 - smoothstep(spread * 2.4 - 0.5, spread * 2.4, reach);

  // The logo's clear space, in the loader artwork's units.
  float unit = max(size.x / 1920.0, size.y / 1080.0);
  alpha *= mix(1.0, smoothstep(0.5, 1.0, length(mid / (vec2(680.0, 540.0) * unit * clearSize))), clear);
  gl_FragColor = vec4(mix(vec3(0.392), vec3(0.93, 0.16, 0.18), hot) * alpha, alpha);           // Grey, #646464
}`;

function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { size: at('size'), dpr: at('dpr'), time: at('time'), scroll: at('scroll'), zoom: at('zoom'), spread: at('spread'), clear: at('clear'), clearSize: at('clearSize'), gain: at('gain'), red: at('red') };

  return {
    resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.size, canvas.width / dpr, canvas.height / dpr);
      gl.uniform1f(uniforms.dpr, dpr);
      // Smaller hills on a phone, so it still sees more than one.
      gl.uniform1f(uniforms.zoom, w < 640 ? 1.5 : 1);
    },
    draw(seconds: number, scroll: number) {
      gl.uniform1f(uniforms.time, seconds);
      gl.uniform1f(uniforms.scroll, scroll);
      gl.uniform1f(uniforms.spread, terrain.spread);
      gl.uniform1f(uniforms.clear, terrain.clear);
      gl.uniform1f(uniforms.clearSize, terrain.clearSize);
      gl.uniform1f(uniforms.gain, terrain.gain);
      gl.uniform1f(uniforms.red, terrain.red);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export default function ContourField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let field = createField(canvas);
    if (!field) return;

    let frame = 0;
    let last = 0;
    let seconds = 0;
    let scroll = 0;

    const draw = () => field?.draw(seconds, scroll);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = now - last;
      if (gap < FRAME - 2) return;
      last = now;
      // Capped, so returning to the tab resumes the land instead of jumping it.
      seconds += Math.min(gap, 100) / 1000;
      draw();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      canvas.style.opacity = '1';
      if (document.hidden) return;
      if (prefersReducedMotion()) draw();
      else frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      field?.resize();
      draw();
    };
    resize();

    const lost = (e: Event) => {
      e.preventDefault();
      field = null;
    };
    const restored = () => {
      field = createField(canvas);
      resize();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    document.addEventListener('visibilitychange', sync);
    const stopEnv = onEnvChange(sync);
    const stopScroll = subscribeScroll(({ y }) => {
      // Reduce Motion keeps the ground perfectly still, scroll included.
      if (!prefersReducedMotion()) scroll = y * SCROLL_FOLLOW;
    });
    sync();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      document.removeEventListener('visibilitychange', sync);
      stopEnv();
      stopScroll();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-1000"
    />
  );
}
