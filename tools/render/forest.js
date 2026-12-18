import * as T from "three";

// Lying on the forest floor, looking up. Trunks lean in, leaves are lit from
// behind. Saved as one large still.
const LOOP = 8, FPS = 24;
const STILL = [2560, 1600];
let s = 11;
const r = (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
const V = (x, y, z) => new T.Vector3(x, y, z);

const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(62, 1.6, 0.1, 80);
const time = { value: 0 };

// Sky: white-hot where the sun is, soft blue away from it.
const SUN = V(3.2, 20, -2.6).normalize();
scene.add(new T.Mesh(new T.SphereGeometry(60, 48, 32), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, uniforms: { sun: { value: SUN } },
  vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: `varying vec3 d; uniform vec3 sun; void main(){ float k = max(0., dot(normalize(d), sun));
    vec3 c = mix(vec3(.6,.78,.82), vec3(.9,.96,.88), pow(k, 8.)); c = mix(c, vec3(1.,.99,.86), pow(k, 90.)); gl_FragColor = vec4(c, 1.); }`,
})));

const bark = (() => {
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 1024 });
  const g = c.getContext("2d");
  g.fillStyle = "#4a3b2a"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 2600; i++) {
    g.strokeStyle = ["#2a2016", "#37301f", "#66543a", "#55603a", "#1d1710"][Math.floor(r(5))] + "aa";
    g.lineWidth = r(1, 5);
    const x = r(256), y = r(1024), l = r(20, 90);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r(-6, 6), y + l / 3, x + r(-6, 6), y + l / 1.5, x + r(-5, 5), y + l); g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 5); t.anisotropy = 8;
  return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: 1 });
})();
scene.add(new T.HemisphereLight("#f4ffd8", "#5d7a3c", 1.5));
const sun = new T.DirectionalLight("#fff3c8", 3);
sun.position.copy(SUN);
scene.add(sun);

const tube = (pts, r0, r1, seg = 8) => {
  const curve = new T.CatmullRomCurve3(pts);
  const geo = new T.TubeGeometry(curve, 24, 1, seg);
  const p = geo.attributes.position, n = geo.attributes.normal, row = seg + 1;
  for (let i = 0; i < p.count; i++) {
    const k = Math.floor(i / row) / 24, c = curve.getPointAt(Math.min(1, k)), q = r0 + (r1 - r0) * k;
    p.setXYZ(i, c.x + n.getX(i) * q, c.y + n.getY(i) * q, c.z + n.getZ(i) * q);
  }
  scene.add(new T.Mesh(geo, bark));
  return curve;
};

const leaves = [];
const spray = (curve, from, n, spread, size, shade) => {
  for (let i = 0; i < n; i++) {
    const k = from + (1 - from) * r();
    const p = curve.getPointAt(k);
    const a = r(6.283), d = Math.sqrt(r()) * spread * (0.35 + k * 0.65);
    p.add(V(Math.cos(a) * d, r(-0.35, 0.35) * spread, Math.sin(a) * d));
    leaves.push({ p, size: size * r(0.6, 1.25), shade: shade + r(-0.16, 0.16), yaw: r(6.283), tilt: r(-0.75, 0.75), roll: r(-0.6, 0.6) });
  }
};
const N = 19;
for (let i = 0; i < N; i++) {
  const a = (i / N) * 6.283 + r(-0.16, 0.16), d = r(3.4, 11), h = r(20, 30), w = r(0.16, 0.42);
  const foot = V(Math.cos(a) * d, -1.5, Math.sin(a) * d);
  const lean = r(0.72, 1.02);
  const top = V(foot.x * lean + r(-1, 1), h, foot.z * lean + r(-1, 1));
  const trunk = tube([foot, foot.clone().lerp(top, 0.35).add(V(r(-0.4, 0.4), 0, r(-0.4, 0.4))), foot.clone().lerp(top, 0.7).add(V(r(-0.5, 0.5), 0, r(-0.5, 0.5))), top], w, 0.05, 14);
  const limbs = 11;
  for (let b = 0; b < limbs; b++) {
    const k = 0.3 + 0.68 * (b / limbs) + r(0.03), p = trunk.getPointAt(Math.min(0.99, k));
    const ba = r(6.283), l = r(2.2, 4.8) * (1.15 - k * 0.5);
    const end = p.clone().add(V(Math.cos(ba) * l, r(0.3, 1.8), Math.sin(ba) * l));
    const limb = tube([p, p.clone().lerp(end, 0.5).add(V(r(-0.3, 0.3), r(0.1, 0.5), r(-0.3, 0.3))), end], w * 0.3 * (1.2 - k), 0.012, 6);
    const tone = 0.22 + k * 0.5 + r(-0.12, 0.12);
    spray(limb, 0.2, 120, 0.85, 0.36, tone);
    for (let t = 0; t < 4; t++) {
      const q = limb.getPointAt(r(0.3, 0.95)), ta = ba + r(-1.2, 1.2), tl = r(0.8, 1.9);
      const twig = tube([q, q.clone().add(V(Math.cos(ta) * tl * 0.5, r(0.1, 0.3), Math.sin(ta) * tl * 0.5)), q.clone().add(V(Math.cos(ta) * tl, r(-0.1, 0.4), Math.sin(ta) * tl))], 0.02, 0.006, 5);
      spray(twig, 0.1, 70, 0.6, 0.32, tone + r(-0.1, 0.14));
    }
  }
}
// A few low branches reach into the corners and give the picture a front.
for (const [x, z, a] of [[-5.4, -2.6, 0.45], [5.6, 2.8, 3.5], [5, -3, 2.5], [-5.2, 3, -0.6]]) {
  const p = V(x, 5.2, z), end = p.clone().add(V(Math.cos(a) * 2, 0.5, Math.sin(a) * 1.4));
  spray(tube([p, p.clone().lerp(end, 0.5).add(V(0, 0.25, 0)), end], 0.05, 0.01, 6), 0, 120, 0.9, 0.34, 0.2);
}

// One leaf: a pointed oval, folded a little along its midrib.
const leaf = (() => {
  const rows = 8, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, w = 0.3 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85);
    for (const x of [-1, 0, 1]) { pos.push(x * w, Math.abs(x) * w * 0.28 - t * t * 0.12, t - 0.1); uv.push(x, t); }
    if (i < rows) for (const c of [0, 1]) { const o = i * 3 + c; idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
})();
leaf.setAttribute("info", new T.InstancedBufferAttribute(new Float32Array(leaves.flatMap((l) => [l.shade, r(6.283), Math.floor(r(1, 4)), r()])), 4));
const mesh = new T.InstancedMesh(leaf, new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { time, sun: { value: SUN }, loop: { value: LOOP } },
  vertexShader: `attribute vec4 info; uniform float time, loop; varying vec2 u; varying vec4 f; varying vec3 n; varying float far; varying vec3 dir;
  void main(){ u = uv; f = info; float w = 6.28318 / loop; vec3 p = position;
    float flutter = sin(time * w * info.z * 2. + info.y) * .22 + sin(time * w * (info.z + 2.) + info.y * 2.) * .1;
    float c = cos(flutter), q = sin(flutter); p.xy = mat2(c, q, -q, c) * p.xy;
    vec4 at = instanceMatrix * vec4(p, 1.);
    float high = smoothstep(2., 20., at.y);
    at.x += (sin(time * w + at.y * .22 + at.z * .15) * .2 + sin(time * w * 2. + at.x * .5) * .05) * high;
    at.z += (cos(time * w + at.x * .2) * .16 + sin(time * w * 2. + at.z * .4) * .05) * high;
    n = normalize(mat3(instanceMatrix) * vec3(0., 1., 0.));
    dir = at.xyz - cameraPosition; vec4 m = modelViewMatrix * at; far = -m.z; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec2 u; varying vec4 f; varying vec3 n; varying float far; varying vec3 dir; uniform vec3 sun;
  void main(){ float k = clamp(f.x, 0., 1.);
    vec3 deep = vec3(.008,.04,.012), mid = vec3(.05,.17,.022), lit = vec3(.3,.52,.05);
    float glow = pow(max(0., dot(normalize(dir), sun)), 7.);
    vec3 c = k < .5 ? mix(deep, mid, k * 2.) : mix(mid, lit, k * 2. - 1.);
    c = mix(c, c * vec3(1.35, 1.05, .6), f.w * .5);
    c *= (.45 + .75 * abs(dot(n, sun))) * mix(.62, 2., glow);
    c += vec3(.22,.2,.01) * glow * glow * k;
    float rib = 1. - smoothstep(.0, .07, abs(u.x));
    float vein = 1. - smoothstep(.0, .14, abs(fract(u.y * 7. - abs(u.x) * 1.1) - .5) * 1.);
    c = mix(c, c * 1.5 + .02, rib * .55 + vein * .22);
    c *= u.x > 0. ? 1.08 : .93;
    c = mix(c, vec3(.42,.6,.26), smoothstep(16., 40., far) * .35 * (.3 + glow));
    gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), 1.); }`,
}), leaves.length);
const m = new T.Matrix4(), q = new T.Quaternion();
leaves.forEach((l, i) => mesh.setMatrixAt(i, m.compose(l.p, q.setFromEuler(new T.Euler(l.tilt, l.yaw, l.roll)), V(l.size, l.size, l.size))));
mesh.frustumCulled = false;
scene.add(mesh);

function draw(t, [w, h]) {
  R.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  time.value = t;
  const a = (t / LOOP) * 6.28318;
  cam.position.set(Math.sin(a) * 0.1, 0, Math.cos(a) * 0.07);
  cam.up.set(0, 0, -1);
  cam.lookAt(0.6, 12, -0.5);
  R.render(scene, cam);
}
const log = (t) => (document.querySelector("#log").textContent += " " + t);
const save = async (name, body) => log(`${name}: ${await (await fetch("/" + name, { method: "POST", body })).text()} ${body.size}`);

document.querySelector("#out").append(R.domElement);
// Drawn at twice the size and scaled down, so every leaf edge is smooth.
draw(0, [STILL[0] * 2, STILL[1] * 2]);
const out = Object.assign(document.createElement("canvas"), { width: STILL[0], height: STILL[1] });
const g2 = out.getContext("2d");
g2.imageSmoothingQuality = "high";
g2.drawImage(R.domElement, 0, 0, STILL[0], STILL[1]);
await save("canopy.webp", await new Promise((d) => out.toBlob(d, "image/webp", 0.9)));

