// Grass drawn by the graphics card. Each blade is one instance with a few random
// numbers; the shader bends all of them at once, so a frame costs one draw call.
// Each blade has a lit half and a shaded half, and some stalks carry seed heads.

type Band = { root: string; tip: string; shade: number; tall: number; density: number; width: number };

const rand = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Keep in step with wind() in the shader: the plants sway by this one.
export const windAt = (x: number, t: number) =>
  Math.sin(t * 0.9 + x * 0.005) * 0.09 + Math.sin(t * 1.9 + x * 0.013) * 0.045;

export type Pointer = { x: number; y: number; on: boolean };

const BANDS: Record<"back" | "front", Band[]> = {
  // Far grass is paler and cooler, near grass darker and warmer.
  back: [
    { root: "#a9c8a2", tip: "#dbe8cd", shade: 0.08, tall: 1.06, density: 0.34, width: 2.6 },
    { root: "#7faa6d", tip: "#c3dba0", shade: 0.13, tall: 0.96, density: 0.3, width: 3 },
    { root: "#4d8449", tip: "#a8cb78", shade: 0.2, tall: 0.86, density: 0.34, width: 3.6 },
  ],
  front: [
    { root: "#2a5f34", tip: "#8fba58", shade: 0.26, tall: 1, density: 0.26, width: 4 },
    { root: "#1f4d2b", tip: "#6fa549", shade: 0.3, tall: 0.86, density: 0.28, width: 4.4 },
    { root: "#173d22", tip: "#a5c95e", shade: 0.3, tall: 0.68, density: 0.2, width: 4.2 },
    { root: "#0f2c18", tip: "#4b8440", shade: 0.34, tall: 0.5, density: 0.42, width: 4.8 },
  ],
};

const SEGMENTS = 7;
const FLOATS = 16;

const VERTEX = `
attribute vec2 corner;                    // along the blade 0..1, across -1..1
attribute vec4 place;                     // x, drop below the edge, height, width
attribute vec4 shape;                     // lean, droop, seed, grain (0 = blade, 1..9 = seed)
attribute vec4 root;                      // colour, shade
attribute vec4 tip;                       // colour, band height
uniform vec2 size;
uniform float time;
uniform vec3 pointer;                     // x, y, strength
uniform vec2 gust;                        // x, push
varying vec3 tone;
varying float across;
varying float dim;

float wind(float x) { return sin(time * 0.9 + x * 0.005) * 0.09 + sin(time * 1.9 + x * 0.013) * 0.045; }

void main() {
  float h = place.z;
  vec2 base = vec2(place.x, size.y + place.y);
  float d = place.x - pointer.x;
  float reach = exp(-d * d / 5200.0) * clamp((pointer.y - (base.y - h - 50.0)) / 60.0, 0.0, 1.0);
  float g = place.x - gust.x;
  float a = shape.x + wind(place.x + shape.z * 8.0)
    + d / sqrt(d * d + 500.0) * reach * pointer.z * 0.95
    + g / sqrt(g * g + 500.0) * exp(-g * g / 16000.0) * gust.y;

  // The stem rises along a, then the tip folds over by its droop.
  vec2 bend = base + vec2(sin(a * 0.45), -cos(a * 0.45)) * h * 0.62;
  float ta = a + sign(shape.x) * shape.y;
  vec2 end = bend + vec2(sin(ta), -cos(ta)) * h * 0.42;

  float t = corner.x;
  vec2 p;
  if (shape.w > 0.5) {
    float k = shape.w - 1.0;
    float s = mod(k, 2.0) < 0.5 ? -1.0 : 1.0;
    vec2 at = mix(end, bend, k / 16.0) + vec2(s * 1.6, 0.0);
    float r = ta + s * 0.5;
    vec2 along = vec2(sin(r), -cos(r));
    p = at + along * (t - 0.5) * 7.0 + vec2(-along.y, along.x) * corner.y * 1.6 * sin(t * 3.1416);
    tone = vec3(0.80, 0.72, 0.45);
    dim = 0.1;
  } else {
    vec2 q = mix(mix(base, bend, t), mix(bend, end, t), t);
    p = q + vec2(corner.y * place.w * 0.5 * (1.0 - t * t), 0.0);
    tone = mix(root.rgb, tip.rgb, clamp((size.y - p.y) / tip.a, 0.0, 1.0));
    dim = root.a;
  }
  across = corner.y;
  gl_Position = vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 tone;
varying float across;
varying float dim;
void main() {
  gl_FragColor = vec4(tone * (1.0 - dim * smoothstep(-0.15, 0.15, across)), 1.0);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function makeGrass(canvas: HTMLCanvasElement, depth: "back" | "front", tall: number, seed = 7) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!gl) {
    // Very old browsers get a plain strip of green.
    canvas.style.background = "linear-gradient(transparent 82%, #1f4d2b 82%)";
    return { resize() {}, draw() {}, gust() {} };
  }

  const program = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);

  const strip = new Float32Array((SEGMENTS + 1) * 4);
  for (let i = 0; i <= SEGMENTS; i++) strip.set([i / SEGMENTS, -1, i / SEGMENTS, 1], i * 4);
  const corner = gl.getAttribLocation(program, "corner");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const blades = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, blades);
  ["place", "shape", "root", "tip"].forEach((name, i) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, FLOATS * 4, i * 16);
    gl.vertexAttribDivisor(at, 1);
  });
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const U = { size: uniform("size"), time: uniform("time"), pointer: uniform("pointer"), gust: uniform("gust") };

  let count = 0;
  const near = { x: 0, y: 0, power: 0 };
  const puff = { x: 0, power: 0, age: 9 };

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(U.size, W, H);

    const r = rand(seed);
    const data: number[] = [];
    BANDS[depth].forEach((band, g) => {
      const root = [...rgb(band.root), band.shade];
      const tip = [...rgb(band.tip), tall * band.tall];
      const n = Math.round((W + 40) * band.density);
      for (let i = 0; i < n; i++) {
        const x = r() * (W + 40) - 20;
        // Slow waves make tufts and gaps, so the edge never reads as a hedge.
        const tuft = 0.62 + 0.24 * Math.sin(x * 0.019 + seed + g * 1.3) + 0.16 * Math.sin(x * 0.053 + seed * 2 + g);
        const ear = depth === "back" ? g === 2 && r() < 0.05 : g === 0 && r() < 0.035;
        const h = tall * band.tall * (ear ? 1.12 : Math.max(0.3, tuft) * (0.5 + r() * 0.62));
        const w = (ear ? 0.45 : 0.7 + r() * 0.6) * band.width;
        const place = [x, 2 + r() * 6, h, w];
        const shape = [(r() - 0.5) * (ear ? 0.35 : 0.7), ear ? 0.25 : r() * r() * 1.5, r() * 6];
        for (let k = 0; k <= (ear ? 9 : 0); k++) data.push(...place, ...shape, k, ...root, ...tip);
      }
    });
    count = data.length / FLOATS;
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW);
  }

  /** A puff of air from a landing or a jump. */
  function gust(x: number, power: number) {
    Object.assign(puff, { x, power, age: 0 });
  }

  function draw(t: number, dt: number, p: Pointer) {
    // The pointer is followed softly, so grass parts and closes without snapping.
    if (p.on && near.power < 0.02) near.x = p.x;
    const follow = 1 - Math.exp(-dt * 12);
    near.x += (p.x - near.x) * follow;
    near.y += (p.y - near.y) * follow;
    near.power += ((p.on ? 1 : 0) - near.power) * (1 - Math.exp(-dt * 6));
    puff.age += dt;
    gl!.uniform1f(U.time, t % 3600);
    gl!.uniform3f(U.pointer, near.x, near.y, near.power);
    gl!.uniform2f(U.gust, puff.x, (puff.power / 8.3) * Math.exp(-4.5 * puff.age) * Math.sin(8.3 * puff.age));
    gl!.drawArraysInstanced(gl!.TRIANGLE_STRIP, 0, strip.length / 2, count);
  }

  resize();
  return { resize, draw, gust };
}
