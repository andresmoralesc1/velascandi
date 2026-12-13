"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * WebGL2 Fragment Shader — Floating Artisan Candle Flames & Warm Embers
 * Inspired by the volumetric golden lanterns raymarcher, reimagined as living
 * dancing candle flames, molten honey light pools, and rising glowing embers
 * that gently sway in response to time and cursor movement.
 */
const CANDLE_FLAMES_SHADER_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;
in vec2 v_uv;

uniform vec3  iResolution;   // (width, height, dpr)
uniform float iTime;         // seconds
uniform int   iFrame;
uniform vec4  iMouse;        // (x, y, leftDown, rightDown)

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Smooth 2D value noise for organic flame flicker and wax-warmth drift
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Single volumetric candle flame shape with glowing wick core, amber tongue, and soft bokeh halo
vec3 candleFlame(vec2 uv, vec2 pos, float scale, float phase, float wind, float depthBlur) {
  vec2 q = (uv - pos) / scale;

  // Natural breathing flicker & gentle air draft sway toward the tip
  float t = iTime * (1.8 + 0.35 * sin(phase)) + phase * 6.2831;
  float flicker = 0.92 + 0.08 * sin(t * 3.1) + 0.05 * cos(t * 5.7);
  float sway = (sin(t * 1.45 + q.y * 2.2) * 0.065 + wind * 0.18) * smoothstep(-0.15, 0.9, q.y);
  q.x -= sway;

  // Stretch vertically into a delicate organic candle flame teardrop
  float taper = mix(1.0, 2.35, smoothstep(-0.25, 0.88, q.y));
  vec2 flameCoord = vec2(q.x * taper * 1.42, (q.y - 0.14) * 0.72);
  float dFlame = length(flameCoord) - (0.34 * flicker);

  // Subtle wax-heat ripple on flame perimeter
  float ripple = (noise(vec2(q.x * 4.0, q.y * 3.0 - iTime * 2.4 + phase)) - 0.5) * 0.045;
  dFlame += ripple;

  // Soft outer candlelight atmospheric bloom
  float distOrigin = length(q - vec2(0.0, 0.15));
  float outerHalo = exp(-distOrigin * (1.75 - depthBlur * 0.45)) * 0.38 * flicker;
  float midGlow   = exp(-max(dFlame, 0.0) * (5.2 - depthBlur * 2.0)) * 0.75;

  // Crisp luminous flame silhouette
  float edge = mix(0.055, 0.18, depthBlur);
  float body = smoothstep(edge, -edge * 0.5, dFlame);

  // Incandescent white-gold inner core near the wick base
  vec2 coreCoord = vec2(q.x * 2.2, (q.y + 0.04) * 1.15);
  float core = exp(-dot(coreCoord, coreCoord) * 14.0) * (1.0 - depthBlur * 0.4);

  // Faint cool-blue oxygen base right above the wick (only visible on foreground flames)
  vec2 wickCoord = vec2(q.x * 2.8, (q.y + 0.24) * 2.6);
  float blueBase = exp(-dot(wickCoord, wickCoord) * 18.0) * (1.0 - depthBlur) * 0.32;

  // Rich candlelight palette: molten amber, honey orange, champagne gold, warm ivory core
  vec3 colHalo = vec3(0.92, 0.36, 0.06) * outerHalo;
  vec3 colMid  = vec3(1.00, 0.56, 0.14) * midGlow;
  vec3 colBody = mix(vec3(1.00, 0.62, 0.16), vec3(1.00, 0.90, 0.62), smoothstep(-0.25, 0.35, q.y)) * body * 0.95;
  vec3 colCore = vec3(1.00, 0.97, 0.86) * core * 1.15;
  vec3 colBlue = vec3(0.35, 0.52, 0.95) * blueBase;

  return colHalo + colMid + colBody + colCore + colBlue;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 r = max(iResolution.xy, vec2(1.0));
  float t = iTime;

  // Aspect-corrected centered coordinates
  vec2 uv = (fragCoord - 0.5 * r) / min(r.x, r.y);
  vec2 uvScreen = fragCoord / r;

  // Mouse normalized for gentle parallax & air-draft interaction
  vec2 m = vec2(0.0);
  float hasMouse = step(1.0, iMouse.x + iMouse.y);
  if (hasMouse > 0.5) {
    m = (iMouse.xy / r - 0.5) * 2.0;
  }

  // 1) Volumetric golden atmospheric depth inspired by the lanterns raymarcher
  vec3 FC = vec3(fragCoord, t * 0.6);
  vec3 s = normalize(vec3((fragCoord * 2.0 - r) / r.y, 1.35));
  s.x += m.x * 0.04;
  s.y += m.y * 0.03;
  vec3 v = vec3(0.0, 1.0, 0.0);
  vec3 p = vec3(0.0);
  vec3 c = s / (abs(s.y) + 0.25);
  float z = 0.0;
  float d = 0.0;
  vec4 vol = vec4(0.0);

  for (float i = 0.0; i < 18.0; i += 1.0) {
    p = s * z + v;
    p.y -= t * 0.35; // gentle upward heat convection like candlelight
    p.z -= t * 0.42;
    d = min(p.y + p.y, 0.0);
    p.y -= d;
    p += 0.025 * sin(length(c - 1.8) * 6.0) * d;
    p += p * v - sin(p.zxy * 0.65 - t * 0.28);
    d = 0.035 + 0.58 * abs(length(sin(p) - v) - 0.14);
    z += d;
    vol += (6.5 - cos(p.y * 3.5) / (0.18 + d)) / (d * (z + 0.6));
  }

  vec3 bgVol = tanh(vec3(8.5, 3.1, 0.95) * vol.rgb / 7200.0);
  // Keep center subtly calmer so hero typography maintains museum-grade contrast
  float centerCalm = mix(0.42, 0.88, smoothstep(0.15, 0.85, length(uv * vec2(0.75, 1.0))));
  vec3 color = vec3(0.043, 0.031, 0.027) + bgVol * 0.55 * centerCalm;

  // 2) Floating layered candle flames framing the hero sanctuary
  // Adapt horizontal spread smoothly so portrait mobile viewports (360-430px)
  // keep the primary dancing candle flames gracefully inside the frame.
  float aspect = r.x / r.y;
  float xSpread = mix(0.42, 1.0, smoothstep(0.55, 1.25, aspect));
  float scaleBoost = mix(0.88, 1.0, smoothstep(0.55, 1.25, aspect));

  const int NUM_FLAMES = 11;
  vec4 flames[NUM_FLAMES] = vec4[NUM_FLAMES](
    // (x, y, scale, depthBlur)
    vec4(-0.76, -0.18, 0.20, 0.08),
    vec4( 0.78, -0.12, 0.22, 0.06),
    vec4(-0.56,  0.22, 0.12, 0.35),
    vec4( 0.60,  0.25, 0.13, 0.32),
    vec4(-0.36, -0.34, 0.15, 0.22),
    vec4( 0.38, -0.36, 0.16, 0.18),
    vec4( 0.02, -0.44, 0.14, 0.28),
    vec4(-0.92,  0.14, 0.14, 0.45),
    vec4( 0.94,  0.10, 0.15, 0.42),
    vec4(-0.22,  0.34, 0.09, 0.62),
    vec4( 0.26,  0.36, 0.09, 0.60)
  );

  for (int i = 0; i < NUM_FLAMES; i++) {
    vec4 f = flames[i];
    float fi = float(i);
    float depthFactor = 1.0 - f.w;
    // Gentle floating buoyancy + subtle mouse/touch parallax
    vec2 pos = vec2(f.x * xSpread, f.y);
    pos.y += sin(t * (0.45 + 0.07 * fi) + fi * 1.7) * 0.028;
    pos.x += cos(t * (0.32 + 0.05 * fi) + fi * 2.3) * 0.018;
    pos += m * (0.045 * depthFactor);

    // Subtle localized draft when cursor or touch passes near a flame
    float wind = m.x * 0.65 * exp(-length(uv - pos) * 1.4);

    color += candleFlame(uv, pos, f.z * scaleBoost, fi * 0.83, wind, f.w) * (0.72 + 0.28 * depthFactor);
  }

  // 3) Rising warm candle embers / golden wax-dust bokeh
  for (int j = 0; j < 18; j++) {
    float fj = float(j);
    float speed = 0.06 + hash11(fj * 11.3) * 0.09;
    float yPos = fract(hash11(fj * 5.7) + t * speed) * 1.5 - 0.75;
    float xBase = (hash11(fj * 17.1) - 0.5) * 2.2;
    float xPos = xBase + sin(t * 0.9 + fj * 3.1 + yPos * 3.5) * 0.06 + m.x * 0.03;
    vec2 sparkPos = vec2(xPos, yPos);
    float size = 0.004 + hash11(fj * 29.3) * 0.009;
    float dist = length(uv - sparkPos);
    float twinkle = 0.55 + 0.45 * sin(t * 3.5 + fj * 4.2);
    float fadeY = smoothstep(-0.75, -0.35, yPos) * smoothstep(0.75, 0.25, yPos);
    float ember = smoothstep(size * 3.2, 0.0, dist) * twinkle * fadeY;
    color += vec3(1.0, 0.72, 0.28) * ember * 0.55;
  }

  // Soft warm interactive cursor lantern glow
  if (hasMouse > 0.5) {
    vec2 mUv = (iMouse.xy - 0.5 * r) / min(r.x, r.y);
    float mGlow = exp(-length(uv - mUv) * 2.8) * 0.14;
    color += vec3(1.0, 0.66, 0.24) * mGlow;
  }

  // Filmic warm tone mapping & gentle vignette framing
  color = color / (1.0 + color * 0.42);
  float vignette = 1.0 - smoothstep(0.45, 1.35, length((uvScreen - 0.5) * vec2(1.15, 1.25)));
  color *= mix(0.55, 1.04, vignette);

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}

void main() {
  mainImage(fragColor, gl_FragCoord.xy);
}
`;

const VERT_SRC = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_pos;
out vec2 v_uv;
void main(){
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

function safeCompile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return { shader: null, log: "Failed to create shader" };
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  const ok = gl.getShaderParameter(sh, gl.COMPILE_STATUS);
  const log = gl.getShaderInfoLog(sh) || "";
  return { shader: ok ? sh : null, log };
}

function safeLink(gl: WebGL2RenderingContext, vs: WebGLShader, fs: WebGLShader) {
  const prog = gl.createProgram();
  if (!prog) return { program: null, log: "Failed to create program" };
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  const ok = gl.getProgramParameter(prog, gl.LINK_STATUS);
  const log = gl.getProgramInfoLog(prog) || "";
  return { program: ok ? prog : null, log };
}

export interface ShaderCanvasProps {
  fragSource?: string;
  pixelRatio?: number;
  className?: string;
}

export function ShaderCanvas({
  fragSource = CANDLE_FLAMES_SHADER_SRC,
  pixelRatio,
  className,
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0, l: 0, r: 0 });
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl2", {
      premultipliedAlpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setFallbackActive(true);
      return;
    }

    let disposed = false;

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) {
      setFallbackActive(true);
      return;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const { shader: vs, log: vsLog } = safeCompile(gl, gl.VERTEX_SHADER, VERT_SRC);
    if (!vs) {
      console.error("Vertex compile error:", vsLog);
      setFallbackActive(true);
      return cleanup;
    }

    const { shader: fs, log: fsLog } = safeCompile(gl, gl.FRAGMENT_SHADER, fragSource);
    if (!fs) {
      console.error("Fragment compile error:", fsLog);
      gl.deleteShader(vs);
      setFallbackActive(true);
      return cleanup;
    }

    const { program, log: linkLog } = safeLink(gl, vs, fs);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!program) {
      console.error("Program link error:", linkLog);
      setFallbackActive(true);
      return cleanup;
    }

    const uResolution = gl.getUniformLocation(program, "iResolution");
    const uTime = gl.getUniformLocation(program, "iTime");
    const uFrame = gl.getUniformLocation(program, "iFrame");
    const uMouse = gl.getUniformLocation(program, "iMouse");

    const getDpr = () => {
      const sys = window.devicePixelRatio || 1;
      const maxCap = window.innerWidth < 768 ? 1.25 : 1.75;
      return Math.max(1, Math.min(maxCap, pixelRatio ?? sys));
    };

    let resizeScheduled = false;
    function applySize() {
      resizeScheduled = false;
      if (disposed || !canvas || !gl) return;
      const dpr = getDpr();
      const cssW = Math.max(1, canvas.clientWidth | 0);
      const cssH = Math.max(1, canvas.clientHeight | 0);
      const w = Math.max(1, Math.floor(cssW * dpr));
      const h = Math.max(1, Math.floor(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    function scheduleSize() {
      if (resizeScheduled) return;
      resizeScheduled = true;
      requestAnimationFrame(applySize);
    }

    const ro = new ResizeObserver(scheduleSize);
    ro.observe(canvas);
    applySize();

    function onMove(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        mouseRef.current.x = x;
        mouseRef.current.y = Math.max(0, rect.height - y);
      }
    }

    function onDown(e: MouseEvent) {
      if (e.button === 0) mouseRef.current.l = 1;
      if (e.button === 2) mouseRef.current.r = 1;
    }

    function onUp(e: MouseEvent) {
      if (e.button === 0) mouseRef.current.l = 0;
      if (e.button === 2) mouseRef.current.r = 0;
    }

    function onTouchMove(e: TouchEvent) {
      if (!canvas || e.touches.length === 0) return;
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        mouseRef.current.x = x;
        mouseRef.current.y = Math.max(0, rect.height - y);
      }
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    function onContextLost(ev: Event) {
      ev.preventDefault();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    function onContextRestored() {
      scheduleSize();
      startRef.current = performance.now();
      frameRef.current = 0;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    }

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    startRef.current = performance.now();
    frameRef.current = 0;

    function tick(now: number) {
      if (disposed || !canvas || !gl) return;
      if (gl.isContextLost()) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const t = prefersReducedMotion ? 2.4 : (now - startRef.current) / 1000;
      frameRef.current += 1;

      try {
        gl.useProgram(program);
        if (resizeScheduled) applySize();
        const dpr = getDpr();
        const w = canvas.width;
        const h = canvas.height;

        if (uResolution) gl.uniform3f(uResolution, w, h, dpr);
        if (uTime) gl.uniform1f(uTime, t);
        if (uFrame) gl.uniform1i(uFrame, frameRef.current);
        if (uMouse) {
          const m = mouseRef.current;
          gl.uniform4f(uMouse, m.x * dpr, m.y * dpr, m.l, m.r);
        }

        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } catch {
        setFallbackActive(true);
        return;
      }

      if (!prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);

    function cleanup() {
      disposed = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouchMove);
      canvas?.removeEventListener("webglcontextlost", onContextLost);
      canvas?.removeEventListener("webglcontextrestored", onContextRestored);
      ro.disconnect();
      try {
        if (gl) {
          gl.deleteBuffer(vbo);
          gl.deleteVertexArray(vao);
        }
      } catch {
        // Ignore cleanup errors when context is already lost
      }
    }

    return cleanup;
  }, [fragSource, pixelRatio]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-[#0B0807]",
        className
      )}
    >
      {/* Ambient candlelit CSS fallback gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_20%_65%,rgba(245,158,11,0.22),transparent_70%),radial-gradient(ellipse_55%_45%_at_80%_60%,rgba(234,88,12,0.20),transparent_70%),radial-gradient(ellipse_60%_50%_at_50%_20%,rgba(217,119,6,0.14),transparent_75%)]" />
      {!fallbackActive && (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
        />
      )}
    </div>
  );
}

export interface CandleLanternsProps {
  className?: string;
  pixelRatio?: number;
}

export default function CandleLanterns({
  className,
  pixelRatio,
}: CandleLanternsProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full overflow-hidden bg-[#0B0807]",
        className
      )}
    >
      <ShaderCanvas fragSource={CANDLE_FLAMES_SHADER_SRC} pixelRatio={pixelRatio} />
    </div>
  );
}
