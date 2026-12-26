// One sculpture for every writeup and cheatsheet, written like the ones in sculptures.js.
// Materials from 30 up are only used here and get their colour in `surface`.
const glsl = String.raw;

const base = (x, z = 0.3) =>
  `vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(${x.toFixed(3)}, 0.055, ${z.toFixed(3)}), 0.015), BLACK);`;

const marble = glsl`
  if (id == MARBLE) {
    vec3 w = p * 1.25 + 1.9 * vec3(fbm(p * 1.3 + 3.0), fbm(p * 1.3 + 11.0), fbm(p * 1.3 + 23.0));
    float v = 1.0 - abs(2.0 * noise(w * 1.35) - 1.0), v2 = 1.0 - abs(2.0 * noise(w * 2.9 + 5.0) - 1.0);
    float vein = smoothstep(0.86, 1.0, v) * 0.75 * smoothstep(0.30, 0.52, fbm(p * 1.7 + 40.0)) + smoothstep(0.92, 1.0, v2) * 0.28;
    m.col = mix(vec3(0.83, 0.82, 0.805) * (0.93 + 0.12 * fbm(p * 2.2 + 60.0)), vec3(0.24, 0.245, 0.27), clamp(vein, 0.0, 1.0));
    m.coat = 0.9; m.rough = 0.24;
  }`;

const RED = glsl`m.col = vec3(0.52, 0.035, 0.03); m.coat = 1.0; m.rough = 0.15;`;
/** Painted wood with a soft grain along one axis. */
const wood = (along) => glsl`
  vec3 g = p * vec3(${along === "x" ? "0.6, 11.0, 11.0" : "11.0, 0.6, 11.0"});
  float ring = 0.5 + 0.5 * sin(18.0 * noise(g * 0.55 + 4.0) + 5.0 * noise(g * 1.7));
  m.col = mix(vec3(0.50, 0.245, 0.085), vec3(0.66, 0.37, 0.15), ring); m.coat = 0.7; m.rough = 0.3;`;

export const labs = {
  // Active: the switch is on.
  toggle: {
    at: [0, 1.0, 0.1],
    size: [0.8, 1.05, 0.72],
    shape: glsl`
      ${base(0.62)}
      p.xz *= rot(-0.28); p.y -= 1.0;
      float b = rbox(p, vec3(0.60, 0.90, 0.15), 0.07);
      float slot = rbox2(p.xy, vec2(0.17, 0.44), 0.165);
      b = smax(b, -max(slot, 0.02 - p.z), 0.02);
      d = U(d, vec2(b, WHITE));
      d = U(d, vec2(ext(abs(slot - 0.035) - 0.03, p.z - 0.15, 0.022, 0.012), GILT));
      d = U(d, vec2(max(slot - 0.004, abs(p.z - 0.01) - 0.012), BLACK));
      d = U(d, vec2(caps(p, vec3(0, -0.02, 0.05), vec3(0, 0.33, 0.44), 0.085), STEEL));
      d = U(d, vec2(length(p - vec3(0, 0.37, 0.485)) - 0.155, 30.0));
      vec3 s = vec3(p.x, abs(p.y) - 0.70, p.z - 0.15);
      float screw = ext(length(s.xy) - 0.065, s.z, 0.02, 0.01);
      screw = smax(screw, -max(abs(s.x * 0.8 + s.y * 0.6) - 0.012, 0.004 - s.z), 0.004);
      return U(d, vec2(screw, STEEL));`,
    surface: glsl`if (id == 30.0) { ${RED} }`,
  },
  // Busqueda is Spanish for search.
  lens: {
    at: [0.05, 1.13, 0],
    size: [1.0, 1.18, 0.4],
    shape: glsl`
      ${base(0.46)}
      p -= vec3(0.30, 0.07, 0); p.xz *= rot(-0.12); p.xy *= rot(-0.27);
      vec3 c = p - vec3(0, 1.48, 0);
      d = U(d, vec2(torus(c, 0.60, 0.082), GILT));
      d = U(d, vec2(ext(length(c.xy) - 0.59, c.z, 0.018 + 0.05 * max(0.0, 1.0 - dot(c.xy, c.xy) / 0.35), 0.01) * 0.85, 30.0));
      float k = cyl(p, 0.72, 0.86, 0.075, 0.015);
      k = min(k, cyl(p, 0.68, 0.74, 0.125, 0.02)); k = min(k, cyl(p, 0.02, 0.09, 0.125, 0.025));
      d = U(d, vec2(k, GILT));
      float r = 0.105 + 0.012 * sin((p.y - 0.1) * 5.0);
      return U(d, vec2(max(length(p.xz) - r, max(0.08 - p.y, p.y - 0.69)) * 0.95, 31.0));`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.34, 0.60, 0.60); m.coat = 1.0; m.rough = 0.04; }
      if (id == 31.0) { ${RED} }`,
  },
  // Curveware: an elliptic curve, with a line through three of its points.
  curve: {
    at: [0.0, 1.12, 0],
    size: [1.15, 1.16, 0.4],
    shape: glsl`
      ${base(0.5)}
      d = U(d, vec2(cyl(p - vec3(-0.34, 0, 0.04), 0.08, 0.50, 0.036, 0.004), STEEL));
      vec3 q = curveAt(p);
      // The lower half mirrors the upper one, so one half is enough.
      float t = 1e3; vec2 h = vec2(q.x, abs(q.y)), a = curvePoint(0.0);
      for (int i = 1; i <= 32; i++) { vec2 b = curvePoint(float(i) / 32.0); t = min(t, seg2(h, a, b)); a = b; }
      d = U(d, vec2((length(vec2(t, q.z)) - 0.14) * 0.56, TEAL));
      // Three points on one line.
      d = U(d, vec2((length(vec2(seg2(q.xy, vec2(-1.75, 0.576), vec2(1.72, 1.275)), q.z)) - 0.036) * 0.56, STEEL));
      float n = min(length(q - vec3(-1.2, 0.687, 0)), min(length(q - vec3(0.1, 0.949, 0)), length(q - vec3(1.1406, 1.159, 0))));
      return U(d, vec2((n - 0.25) * 0.56, GILT));`,
    helpers: glsl`
      vec2 curvePoint(float s) { float x = -1.3247 + 2.85 * pow(s, 1.6); return vec2(x, sqrt(max(x * x * x - x + 1.0, 0.0))); }
      vec3 curveAt(vec3 p) { p.xz *= rot(-0.14); p -= vec3(-0.02, 1.17, 0); return p / 0.56; }`,
  },
  // Forest.
  forest: {
    at: [0, 1.12, 0],
    size: [1.2, 1.16, 0.85],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(0.93, 0.055, 0.5), 0.015), BLACK);
      d = tree(d, p - vec3(0.02, 0.1, -0.16), 2.05, 0.56, TEAL);
      d = tree(d, p - vec3(-0.62, 0.1, 0.10), 1.45, 0.42, 30.0);
      return tree(d, p - vec3(0.62, 0.1, 0.16), 1.12, 0.36, OCHRE);`,
    helpers: glsl`
      float layer(vec3 p, float y0, float y1, float r) {
        vec2 n = normalize(vec2(y1 - y0, r)); float l = length(p.xz);
        return smax(dot(vec2(l, p.y - y1), n), y0 - p.y, 0.05);
      }
      vec2 tree(vec2 d, vec3 p, float h, float r, float id) {
        d = U(d, vec2(cyl(p, 0.0, h * 0.3, 0.065, 0.008), GILT));
        float t = layer(p, h * 0.17, h * 0.62, r);
        t = min(t, layer(p, h * 0.42, h * 0.82, r * 0.80)); t = min(t, layer(p, h * 0.65, h, r * 0.58));
        return U(d, vec2(t, id));
      }`,
    surface: glsl`if (id == 30.0) { m.col = vec3(0.80, 0.79, 0.77); m.coat = 1.0; m.rough = 0.22; }`,
  },
  // Ghostlink: two links, and one of them is a ghost.
  chain: {
    at: [0, 1.1, 0],
    size: [0.95, 1.14, 0.8],
    shape: glsl`
      ${base(0.44)}
      p.xz *= rot(-0.36);
      vec3 a = p - vec3(0, 0.665, 0); a.zy *= rot(0.0);
      d = U(d, vec2(link(a.zyx), GILT));
      vec3 b = p - vec3(0, 1.485, 0); b.xy *= rot(0.10);
      float g = link(b);
      d = U(d, vec2(g, GHOST));
      vec3 e = vec3(abs(b.x) - 0.105, b.y - 0.575, b.z - 0.145);
      return U(d, vec2(ell(e, vec3(0.042, 0.062, 0.035)), BLACK));`,
    helpers: glsl`float link(vec3 p) { p.y -= clamp(p.y, -0.19, 0.19); return torus(p, 0.345, 0.15); }`,
  },
  // Headless.
  headless: {
    at: [0, 1.12, 0],
    size: [1.2, 1.18, 0.8],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.11, 0.36, 0.025), BLACK);
      d = U(d, vec2(max((length(p.xz) - 0.16 - 0.7 * pow(abs(p.y - 0.27), 2.0)) * 0.8, max(0.09 - p.y, p.y - 0.50)), BLACK));
      p.xz *= rot(-0.16);
      float ax = abs(p.x);
      vec3 q = vec3(ax, p.yz);
      float b = ell(p - vec3(0, 0.90, 0), vec3(0.56, 0.66, 0.32));
      b = smin(b, ell(q - vec3(0.60, 1.13, -0.02), vec3(0.24, 0.225, 0.235)), 0.20);
      b = smin(b, caps(q, vec3(0.68, 1.08, -0.02), vec3(0.75, 0.70, 0.0), 0.165), 0.12);
      b = smin(b, ell(q - vec3(0.25, 0.98, 0.20), vec3(0.29, 0.21, 0.17)), 0.08);
      b = smin(b, caps(q, vec3(0.06, 1.42, -0.06), vec3(0.50, 1.24, -0.05), 0.10), 0.16);
      b = smin(b, caps(p, vec3(0, 1.2, -0.03), vec3(0, 1.75, 0.04), 0.185), 0.14);
      b = smin(b, caps(q, vec3(0.07, 1.285, 0.225), vec3(0.56, 1.33, 0.08), 0.020), 0.08);
      // Cut through the arms and under the chest in one curve, and through the neck.
      b = smax(b, 0.46 + 0.52 * p.x * p.x - p.y, 0.03);
      float neck = dot(p - vec3(0, 1.68, 0.03), normalize(vec3(0.16, 1.0, 0.10)));
      d = U(d, vec2(smax(b, neck, 0.012) * 0.85, MARBLE));
      d = U(d, vec2(max(b - 0.012, abs(neck - 0.005) - 0.022) * 0.85, GILT));
      vec3 h = p - vec3(0, 2.12, 0.02); h.xy *= rot(0.12);
      d = U(d, vec2(torus(h.xzy, 0.36, 0.035), GILT));
      return U(d, vec2(caps(p, vec3(0, 1.7, -0.1), vec3(0, 2.11, -0.33), 0.016), GILT));`,
    surface: marble,
  },
  // Hexecution: a virtual machine that thinks it is a cook.
  pot: {
    at: [0, 0.98, 0],
    size: [1.25, 1.02, 0.95],
    shape: glsl`
      p.xz *= rot(-0.22);
      vec2 d = vec2(1e3, BLACK);
      for (int i = 0; i < 6; i++) {
        float a = (float(i) + 0.5) * PI / 3.0;
        d = U(d, vec2(cyl(p - vec3(cos(a) * 0.56, 0, sin(a) * 0.56), 0.0, 0.16, 0.055, 0.02), GILT));
      }
      d = U(d, vec2(max(hexa(p.xz, 0.74 + 0.02 * p.y), abs(p.y - 0.62) - 0.50) - 0.04, 30.0));
      d = U(d, vec2(max(abs(hexa(p.xz, 0.765)) - 0.02, abs(p.y - 1.13) - 0.03) - 0.018, GILT));
      float lid = max(max(hexa(p.xz, 0.745), 1.15 - p.y), (p.y - 1.17) * 0.91 + hexa(p.xz, 0.745) * 0.41) - 0.03;
      d = U(d, vec2(lid * 0.95, 30.0));
      d = U(d, vec2(cyl(p, 1.40, 1.62, 0.065, 0.01), GILT));
      vec3 k = p - vec3(0, 1.70, 0);
      d = U(d, vec2((max(hexa(k.xz, 0.12), abs(k.y) - 0.055) - 0.04), GILT));
      vec3 h = vec3(abs(p.x) - 0.86, p.y - 0.86, p.z);
      return U(d, vec2(max(torus(h.xzy, 0.20, 0.052), -h.x - 0.05), GILT));`,
    helpers: glsl`float hexa(vec2 p, float r) { p = abs(p); return max(p.y, p.y * 0.5 + p.x * 0.866025) - r; }`,
    surface: glsl`if (id == 30.0) { m.col = vec3(0.04, 0.105, 0.62); m.coat = 1.0; m.rough = 0.12; }`,
  },
  // Jail: two bars are already out of the way.
  jail: {
    at: [0, 1.1, 0],
    size: [1.12, 1.14, 0.56],
    shape: glsl`
      p.xz *= rot(-0.22);
      vec2 d = vec2(rbox(p - vec3(0, 0.06, 0), vec3(0.98, 0.06, 0.30), 0.015), BLACK);
      p.y -= 1.13;
      float o = rbox2(p.xy, vec2(0.86, 1.02), 0.05), i = rbox2(p.xy, vec2(0.70, 0.86), 0.02);
      d = U(d, vec2(ext(max(o, -i), p.z, 0.11, 0.02), 30.0));
      float bars = 1e3, bow = 0.17 * exp(-p.y * p.y * 7.0);
      for (int k = 0; k < 5; k++) {
        float n = float(k) - 2.0, x = n * 0.27;
        x += n == 0.0 ? 0.0 : sign(n) * bow * (abs(n) < 1.5 ? 0.42 : 0.10);
        if (n == 0.0) x -= 0.0;
        float b = max(length(vec2(p.x - x, p.z)) - 0.05, abs(p.y) - 0.90);
        if (n == 0.0) b = max(b, 0.40 + 0.03 * sin(p.x * 60.0) - abs(p.y + 0.02));
        bars = min(bars, b);
      }
      d = U(d, vec2(bars * 0.85, STEEL));
      float cross_ = ext(abs(abs(p.y) - 0.62) - 0.045, p.z, 0.035, 0.01);
      d = U(d, vec2(max(cross_, abs(p.x) - 0.74), 30.0));
      vec3 l = p - vec3(0.60, -0.04, 0.10);
      float k = keyhole(l.xy, 0.17);
      float lock_ = smax(rbox(l, vec3(0.21, 0.25, 0.08), 0.03), -max(k, 0.03 - l.z), 0.01);
      d = U(d, vec2(lock_, GILT));
      d = U(d, vec2(max(k - 0.003, abs(l.z - 0.02) - 0.02), BLACK));
      vec3 r = vec3(abs(p.x) - 0.78, abs(p.y) - 0.94, p.z - 0.11);
      return U(d, vec2(ell(r, vec3(0.045, 0.045, 0.028)), GILT));`,
    surface: glsl`if (id == 30.0) { m.col = vec3(0.022, 0.021, 0.024); m.coat = 0.7; m.rough = 0.24; }`,
  },
  // Neural Detonator: a bomb that carries a small network.
  bomb: {
    at: [0.03, 1.14, 0],
    size: [1.1, 1.18, 1.0],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.13, 0.46, 0.03), GILT);
      p.xz *= rot(-0.16);
      vec3 q = p - vec3(0, 0.90, 0); float l = length(q);
      d = U(d, vec2(l - 0.80, BLACK));
      // Three, four and two points, every one joined to the next column.
      float line = 1e3, node = 1e3;
      if (l > 0.90) d = U(d, vec2(l - 0.845, GILT));
      else if (q.z > 0.0) {
        for (int i = 0; i < 3; i++) for (int j = 0; j < 4; j++) line = min(line, seg2(q.xy, vec2(-0.42, float(i - 1) * 0.30), vec2(-0.02, (float(j) - 1.5) * 0.28)));
        for (int j = 0; j < 4; j++) for (int k = 0; k < 2; k++) line = min(line, seg2(q.xy, vec2(-0.02, (float(j) - 1.5) * 0.28), vec2(0.39, (float(k) - 0.5) * 0.36)));
        for (int i = 0; i < 3; i++) node = min(node, length(q.xy - vec2(-0.42, float(i - 1) * 0.30)));
        for (int j = 0; j < 4; j++) node = min(node, length(q.xy - vec2(-0.02, (float(j) - 1.5) * 0.28)));
        for (int k = 0; k < 2; k++) node = min(node, length(q.xy - vec2(0.39, (float(k) - 0.5) * 0.36)));
        d = U(d, vec2(length(max(vec2(line - 0.004, abs(l - 0.80) - 0.004), 0.0)) * 0.7 - 0.005, GILT));
        d = U(d, vec2(length(max(vec2(node - 0.045, abs(l - 0.80) - 0.03), 0.0)) * 0.7 - 0.014, GILT));
      }
      vec3 n = q; n.xy *= rot(0.42);
      d = U(d, vec2(cyl(n, 0.72, 0.93, 0.21, 0.025), GILT));
      n.y -= 0.92;
      vec2 u = n.xy - vec2(-0.17, 0.16);
      float bend = u.x > 0.0 && u.y > 0.0 ? abs(length(u) - 0.17) : min(length(u - vec2(0.17, 0)), length(u - vec2(0, 0.17)));
      d = U(d, vec2(min(caps(n, vec3(0), vec3(0, 0.16, 0), 0.036), length(vec2(bend, n.z)) - 0.036), WHITE));
      vec3 s = n - vec3(-0.25, 0.325, 0.0);
      float star = 1e3;
      for (int i = 0; i < 4; i++) { float a = float(i) * PI / 4.0; vec2 v = vec2(cos(a), sin(a)); float e = i % 2 == 0 ? 0.155 : 0.10; star = min(star, caps(s, vec3(v * e, 0), vec3(-v * e, 0), 0.010)); }
      star = smin(star, length(s) - 0.055, 0.04);
      return U(d, vec2(star * 0.9, 30.0));`,
    surface: glsl`if (id == 30.0) { m.col = vec3(0.4, 0.2, 0.05); m.emit = vec3(1.0, 0.50, 0.12) * 1.9; }`,
  },
  // Nexus: everything hangs on one point.
  nexus: {
    at: [0, 1.16, 0],
    size: [1.15, 1.2, 0.95],
    shape: glsl`
      ${base(0.42)}
      d = U(d, vec2(cyl(p, 0.08, 0.95, 0.036, 0.004), STEEL));
      p -= vec3(0, 1.20, 0);
      d = U(d, vec2(length(p) - 0.33, GILT));
      d = arm(d, p, vec3(-0.74, 0.46, 0.18), 0.20, BLUE);
      d = arm(d, p, vec3(0.10, 0.88, -0.05), 0.17, WHITE);
      d = arm(d, p, vec3(0.78, 0.36, 0.05), 0.22, TEAL);
      d = arm(d, p, vec3(0.64, -0.52, 0.25), 0.16, WHITE);
      d = arm(d, p, vec3(-0.62, -0.42, 0.30), 0.18, OCHRE);
      d = arm(d, p, vec3(0.16, 0.05, 0.74), 0.13, 30.0);
      return arm(d, p, vec3(-0.30, 0.42, -0.66), 0.16, BLACK);`,
    helpers: glsl`
      vec2 arm(vec2 d, vec3 p, vec3 to, float r, float id) {
        d = U(d, vec2(caps(p, vec3(0), to, 0.033), STEEL));
        return U(d, vec2(length(p - to) - r, id));
      }`,
    surface: glsl`if (id == 30.0) { ${RED} }`,
  },
  // Sauna: a bucket and a ladle.
  bucket: {
    at: [0.05, 1.08, 0],
    size: [1.15, 1.12, 0.85],
    shape: glsl`
      p.xz *= rot(-0.2);
      float r = length(p.xz), a = atan(p.z, p.x), R = 0.56 + 0.13 * p.y;
      float stave = abs(fract(a / (2.0 * PI) * 16.0) - 0.5) * 2.0;
      float o = (r - R + 0.016 * smoothstep(0.86, 1.0, stave)) * 0.94;
      float b = smax(max(o, -(r - R + 0.07)), abs(p.y - 0.53) - 0.53, 0.02);
      // Two staves on the sides stand higher and hold the handle.
      float ear = max(max(abs(r - R + 0.035) - 0.035, abs(p.z) - 0.125), abs(p.y - 0.85) - 0.44);
      vec2 d = vec2(min(b, ear * 0.9 - 0.004), 30.0);
      d = U(d, vec2(max(max(o - 0.022, -(o + 0.01)), min(abs(p.y - 0.24), abs(p.y - 0.80)) - 0.05) - 0.006, GILT));
      d = U(d, vec2(max(r - R + 0.05, abs(p.y - 0.86) - 0.02), 31.0));
      vec3 h = p - vec3(0, 1.17, 0); 
      float grip = h.y > 0.0 ? length(vec2(length(vec2(h.x, h.y * 1.12)) - 0.70, h.z)) : length(vec3(abs(h.x) - 0.70, h.y, h.z));
      d = U(d, vec2((grip - 0.032) * 0.88, STEEL));
      d = U(d, vec2(length(vec3(abs(h.x) - 0.715, h.y, h.z)) - 0.062, GILT));
      // The ladle leans out of the water.
      float l = caps(p, vec3(-0.05, 0.75, 0.10), vec3(0.42, 1.90, 0.36), 0.04);
      l = min(l, length(p - vec3(0.42, 1.90, 0.36)) - 0.062);
      return U(d, vec2(l, GILT));`,
    surface: glsl`
      if (id == 30.0) { ${wood("y")} }
      if (id == 31.0) { m.col = vec3(0.03, 0.36, 0.38); m.coat = 1.0; m.rough = 0.05; }`,
  },
  // SpookyPass: the mouth is a keyhole.
  pumpkin: {
    at: [0, 0.98, 0],
    size: [1.1, 1.02, 1.0],
    shape: glsl`
      p.xz *= rot(-0.14);
      vec2 d = vec2(cyl(p, 0.0, 0.09, 0.42, 0.02), BLACK);
      float s = squash(p);
      float f = face(p.xy);
      float cut = max(f, 0.30 - p.z);
      d = U(d, vec2(smax(max(s, -(s + 0.13)), -cut, 0.02) * 0.72, 30.0));
      d = U(d, vec2((s + 0.17) * 0.72, 31.0));
      vec3 t = p - vec3(0, 1.42, 0); t.x += 0.35 * t.y * t.y;
      float st = length(t.xz) - 0.105 + 0.05 * t.y + 0.012 * cos(atan(t.z, t.x) * 6.0) - 0.09 * exp(-max(t.y, 0.0) * 9.0);
      return U(d, vec2(smax(st, abs(t.y - 0.18) - 0.26, 0.03) * 0.75, 32.0));`,
    helpers: glsl`
      float squash(vec3 p) {
        p.y -= 0.81; float a = atan(p.z, p.x), r = length(p.xz);
        float rib = 0.075 * (1.0 - pow(abs(sin(a * 5.0)), 0.55)) * smoothstep(0.0, 0.35, r);
        float d = ell(p, vec3(0.94, 0.76, 0.90)) + rib;
        return d + 0.20 * exp(-r * r * 9.0) * smoothstep(0.2, 0.6, abs(p.y));
      }
      float tri(vec2 p, vec2 b) { p.x = abs(p.x); return max(dot(p - vec2(b.x, -b.y), normalize(vec2(2.0 * b.y, b.x))), -b.y - p.y); }
      float face(vec2 p) {
        vec2 e = vec2(abs(p.x) - 0.33, p.y - 1.02); e *= rot(p.x > 0.0 ? -0.12 : -0.12);
        return min(tri(e, vec2(0.17, 0.13)), keyhole(p - vec2(0, 0.66), 0.30)) - 0.012;
      }`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.84, 0.25, 0.022); m.coat = 1.0; m.rough = 0.2; }
      if (id == 31.0) { m.col = vec3(0.5, 0.2, 0.02); m.emit = vec3(1.0, 0.55, 0.10) * (uNight > 0.5 ? 1.0 : 0.75); }
      if (id == 32.0) { m.col = vec3(0.05, 0.16, 0.055); m.coat = 0.6; m.rough = 0.35; }`,
  },
  // WhiteRabbit, late as always.
  rabbit: {
    at: [0, 1.17, 0.08],
    size: [0.95, 1.22, 0.9],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.09, 0.62, 0.02), BLACK);
      p.y -= 0.07; p.xz *= rot(-0.18);
      vec3 q = vec3(abs(p.x), p.y, p.z);
      float b = ell(p - vec3(0, 0.48, -0.04), vec3(0.50, 0.52, 0.43));
      b = smin(b, ell(p - vec3(0, 1.13, 0.05), vec3(0.385, 0.345, 0.38)), 0.12);
      b = smin(b, ell(q - vec3(0.10, 1.02, 0.35), vec3(0.135, 0.11, 0.11)), 0.06);
      b = smin(b, ell(q - vec3(0.25, 0.09, 0.34), vec3(0.16, 0.10, 0.25)), 0.05);
      b = smin(b, ell(q - vec3(0.31, 0.62, 0.32), vec3(0.11, 0.21, 0.13)), 0.08);
      float in_ = 1e3;
      for (int i = 0; i < 2; i++) {
        float s = i == 0 ? -1.0 : 1.0;
        vec3 e = p - vec3(s * 0.15, 1.38, -0.02); e.xy *= rot(s * (i == 0 ? 0.10 : 0.26)); e.y -= 0.42;
        float ear = ell(e, vec3(0.125, 0.50, 0.075));
        b = smin(b, smax(ear, -ell(e - vec3(0, 0.02, 0.085), vec3(0.075, 0.38, 0.06)), 0.03), 0.05);
        in_ = min(in_, ell(e - vec3(0, 0.02, 0.012), vec3(0.082, 0.39, 0.036)));
      }
      d = U(d, vec2(b * 0.9, WHITE));
      d = U(d, vec2(in_ * 0.9, 30.0));
      d = U(d, vec2(ell(p - vec3(0, 1.10, 0.455), vec3(0.052, 0.038, 0.035)), 30.0));
      d = U(d, vec2(ell(q - vec3(0.215, 1.22, 0.335), vec3(0.05, 0.068, 0.045)), BLACK));
      // The watch it holds.
      vec3 w = p - vec3(0, 0.56, 0.53); w.yz *= rot(0.14);
      float r = length(w.xy);
      d = U(d, vec2(ext(r - 0.255, w.z, 0.05, 0.03), GILT));
      d = U(d, vec2(ext(r - 0.205, w.z - 0.045, 0.012, 0.004), 31.0));
      d = U(d, vec2(cyl(w, 0.25, 0.32, 0.038, 0.01), GILT));
      return U(d, vec2(torus(w - vec3(0, 0.365, 0), 0.055, 0.016), GILT));`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.72, 0.30, 0.27); m.coat = 0.7; m.rough = 0.3; }
      if (id == 31.0) {
        p.y -= 0.07; p.xz *= rot(-0.18); vec3 w = p - vec3(0, 0.56, 0.53); w.yz *= rot(0.14);
        float a = atan(w.x, w.y), r = length(w.xy), t = abs(fract(a / (2.0 * PI) * 12.0 + 0.5) - 0.5) / 12.0 * 2.0 * PI * r;
        float ink = max(t - 0.007, abs(r - 0.172) - 0.018);
        ink = min(ink, seg2(w.xy, vec2(0), vec2(0.0, 0.135)) - 0.009); ink = min(ink, seg2(w.xy, vec2(0), vec2(-0.075, 0.055)) - 0.012);
        m.col = mix(vec3(0.02), vec3(0.82, 0.81, 0.78), smoothstep(-0.002, 0.002, ink)); m.coat = 1.0; m.rough = 0.1;
      }`,
  },
  // Clocky.
  clock: {
    at: [0, 1.13, 0],
    size: [1.1, 1.17, 0.55],
    shape: glsl`
      p.xz *= rot(-0.2);
      vec3 c = p - vec3(0, 0.98, 0); float r = length(c.xy);
      vec2 d = vec2(ext(r - 0.80, c.z, 0.25, 0.07), TEAL);
      d.x = smax(d.x, -max(r - 0.68, 0.17 - c.z), 0.015);
      d = U(d, vec2(ext(abs(r - 0.71) - 0.045, c.z - 0.25, 0.03, 0.02), GILT));
      d = U(d, vec2(max(r - 0.69, abs(c.z - 0.165) - 0.012), 30.0));
      vec2 h1 = c.xy * rot(0.62), h2 = c.xy * rot(-0.98);
      float hand = ext(rbox2(h1 - vec2(0, 0.17), vec2(0.030, 0.25), 0.01), c.z - 0.21, 0.014, 0.005);
      hand = min(hand, ext(rbox2(h2 - vec2(0, 0.23), vec2(0.022, 0.34), 0.01), c.z - 0.235, 0.012, 0.005));
      d = U(d, vec2(hand, BLACK));
      d = U(d, vec2(ext(length(c.xy) - 0.055, c.z - 0.23, 0.035, 0.01), GILT));
      vec3 q = vec3(abs(c.x), c.y, c.z);
      d = U(d, vec2(caps(q, vec3(0.42, -0.60, 0), vec3(0.62, -0.92, 0), 0.055), STEEL));
      vec3 b = q; b.xy *= rot(0.62); b.y -= 0.92;
      d = U(d, vec2(cyl(b, -0.16, 0.02, 0.045, 0.01), STEEL));
      float bell = max(ell(b, vec3(0.31, 0.27, 0.31)), -b.y - 0.0);
      d = U(d, vec2(smax(bell, -ell(b, vec3(0.28, 0.235, 0.28)), 0.01), STEEL));
      d = U(d, vec2(length(b - vec3(0, 0.285, 0)) - 0.042, STEEL));
      d = U(d, vec2(min(cyl(c, 0.76, 1.0, 0.026, 0.004), rbox(c - vec3(0, 1.02, 0), vec3(0.075, 0.045, 0.045), 0.02)), STEEL));
      return d;`,
    surface: glsl`
      if (id == 30.0) {
        p.xz *= rot(-0.2); vec2 c = p.xy - vec2(0, 0.98); float a = atan(c.x, c.y) / (2.0 * PI), r = length(c);
        float t = abs(fract(a * 12.0 + 0.5) - 0.5) / 12.0 * 2.0 * PI * r, s = abs(fract(a * 60.0 + 0.5) - 0.5) / 60.0 * 2.0 * PI * r;
        float ink = min(max(t - 0.020, abs(r - 0.55) - 0.065), max(s - 0.006, abs(r - 0.60) - 0.018));
        m.col = mix(vec3(0.02), vec3(0.82, 0.81, 0.78), smoothstep(-0.002, 0.002, ink)); m.coat = 1.0; m.rough = 0.12;
      }`,
  },
  // Complimentary: free, and far too generous.
  gift: {
    at: [0, 0.98, 0],
    size: [1.12, 1.02, 0.95],
    shape: glsl`
      p.xz *= rot(-0.38);
      vec3 b = p - vec3(0, 0.50, 0);
      vec2 d = vec2(rbox(b, vec3(0.68, 0.50, 0.60), 0.025), 30.0);
      float band = min(abs(b.x), abs(b.z)) - 0.115;
      d = U(d, vec2(max(rbox(b, vec3(0.692, 0.505, 0.612), 0.03), band) , GILT));
      vec3 l = p - vec3(0, 1.10, 0);
      d = U(d, vec2(rbox(l, vec3(0.75, 0.135, 0.67), 0.03), 30.0));
      d = U(d, vec2(max(rbox(l, vec3(0.762, 0.147, 0.682), 0.035), min(abs(l.x), abs(l.z)) - 0.115), GILT));
      // The bow: two loops, two tails and a knot.
      vec3 k = p - vec3(0, 1.30, 0); k.xz *= rot(0.38);
      vec3 q = vec3(abs(k.x), k.y, k.z); q -= vec3(0.36, 0.22, 0); q.xy *= rot(-0.50); q.yz *= rot(-0.55);
      float loop_ = length(vec2(q.x / 1.0, q.y * 1.75)) - 0.33;
      float ring = max(abs(loop_) * 0.6 - 0.017, abs(q.z) - 0.145 + 0.075 * smoothstep(0.05, -0.36, q.x));
      d = U(d, vec2(ring * 0.85 - 0.004, GILT));
      d = U(d, vec2(rbox(k - vec3(0, 0.09, 0), vec3(0.105, 0.095, 0.125), 0.05), GILT));
      vec3 t = vec3(abs(k.x), k.y, k.z) - vec3(0.25, -0.035 - 0.0 * k.x, 0.20); t.xz *= rot(0.65);
      d = U(d, vec2(max(rbox(t - vec3(0, 0.022 * sin(t.x * 9.0), 0), vec3(0.27, 0.012, 0.085), 0.008), 0.07 - abs(t.z) * 0.8 - (0.27 - t.x)) * 0.85, GILT));
      return d;`,
    surface: glsl`if (id == 30.0) { m.col = vec3(0.04, 0.105, 0.62); m.coat = 1.0; m.rough = 0.12; }`,
  },
  // Contrabando: a crate with a drawer that is not on the papers.
  crate: {
    at: [0, 0.8, 0.08],
    size: [1.2, 0.84, 1.05],
    shape: glsl`
      p.xz *= rot(-0.36);
      vec3 b = p - vec3(0, 0.80, -0.08), h = vec3(0.78, 0.74, 0.56);
      float body = rbox(b, h - 0.065, 0.01);
      // Boards with a dark line between them.
      float gap = abs(fract((b.y + 0.02) / 0.245) - 0.5) * 0.245;
      body = smax(body, -max(gap - 0.007, -(body + 0.022)), 0.004);
      vec3 a = abs(b); float w = 0.075;
      float edge = max(rbox(b, h, 0.012), -min(min(max(a.x - h.x + 2.0 * w, a.y - h.y + 2.0 * w), max(a.x - h.x + 2.0 * w, a.z - h.z + 2.0 * w)), max(a.y - h.y + 2.0 * w, a.z - h.z + 2.0 * w)));
      vec2 u = b.xy; float brace = abs(dot(u, normalize(vec2(h.y, h.x)))) - w;
      brace = max(max(brace, max(a.x - h.x + w, a.y - h.y + w)), abs(b.z) - h.z + 0.006);
      vec2 d = vec2(min(min(body, edge), brace), 30.0);
      // The hidden drawer at the bottom.
      vec3 s = b - vec3(0, -0.52, 0.42);
      float hole = rbox(s - vec3(0, 0, -0.1), vec3(0.54, 0.125, 0.5), 0.01);
      d.x = max(d.x, -hole);
      float dr = max(rbox(s, vec3(0.52, 0.108, 0.40), 0.01), -rbox(s - vec3(0, 0.05, -0.02), vec3(0.47, 0.11, 0.345), 0.01));
      d = U(d, vec2(dr, 31.0));
      vec3 g = s - vec3(0, 0.03, 0.16); float x = clamp(floor(g.x / 0.31 + 0.5), -1.0, 1.0); g.x -= x * 0.31;
      d = U(d, vec2(rbox(g, vec3(0.125, 0.085 - 0.0 * g.y, 0.17), 0.03), GILT));
      d = U(d, vec2(ell(s - vec3(0, 0.0, 0.42), vec3(0.05, 0.05, 0.04)), GILT));
      vec3 n = vec3(a.x - h.x + w, a.y - h.y + w, b.z - h.z);
      return U(d, vec2(ell(n, vec3(0.028, 0.028, 0.016)), STEEL));`,
    surface: glsl`
      if (id == 30.0) { ${wood("x")} }
      if (id == 31.0) { m.col = vec3(0.022, 0.021, 0.024); m.coat = 0.7; m.rough = 0.24; }`,
  },
  // El Bandito.
  bandit: {
    at: [0, 1.12, 0.03],
    size: [1.2, 1.18, 1.0],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.11, 0.38, 0.025), BLACK);
      p.xz *= rot(-0.2);
      float neck = smin(cyl(p, 0.05, 0.75, 0.24, 0.05), ell(p - vec3(0, 0.22, 0), vec3(0.42, 0.17, 0.34)), 0.2);
      neck = smax(neck, 0.10 - p.y, 0.02);
      vec3 h = p - vec3(0, 1.12, 0);
      float head = smin(ell(h, vec3(0.47, 0.60, 0.50)), ell(h - vec3(0, -0.34, 0.10), vec3(0.32, 0.30, 0.36)), 0.15);
      float nose = ell(h - vec3(0, -0.03, 0.51), vec3(0.075, 0.15, 0.09));
      d = U(d, vec2(smin(smin(head, nose, 0.06), neck, 0.1), GHOST));
      // The scarf: tight over the nose, loose and folded at the bottom.
      float low = clamp((1.10 - p.y) / 0.62, 0.0, 1.0), a = atan(p.x, p.z);
      float scarf = smin(head, nose, 0.10) - 0.03 - 0.085 * low * (0.6 + 0.4 * cos(a * 1.0)) - 0.014 * low * sin(a * 11.0 + p.y * 5.0);
      float tip = p.y - (0.50 + 0.50 * abs(a) / PI * 1.5);
      scarf = smax(scarf, max(p.y - 1.10 - 0.03 * cos(a), -tip * 0.6), 0.02);
      d = U(d, vec2(scarf * 0.72, 30.0));
      vec3 k = h - vec3(0, -0.13, -0.60); k.x = abs(k.x) - 0.10;
      d = U(d, vec2(ell(k, vec3(0.16, 0.085, 0.07)), 30.0));
      vec3 e = vec3(abs(h.x) - 0.185, h.y - 0.105, h.z - 0.43);
      d = U(d, vec2(ell(e, vec3(0.085, 0.038, 0.05)), BLACK));
      // The hat: a brim that curls up at the sides and a crown with a dent.
      vec3 q = p - vec3(0, 1.42, -0.02); q.yz *= rot(-0.10);
      float r = length(q.xz * vec2(1.0, 1.18)), lift = 0.34 * pow(abs(q.x) / 1.0, 2.2);
      float brim = max(abs(q.y - lift) * 0.80 - 0.018, r - 1.02) - 0.014;
      float cr = ell(q - vec3(0, 0.16, 0), vec3(0.50, 0.58, 0.46));
      cr = smax(cr, -q.y, 0.02);
      cr = smax(cr, -ell(q - vec3(0, 0.86, 0.04), vec3(0.15, 0.28, 0.52)), 0.10);
      d = U(d, vec2(smin(brim * 0.85, cr, 0.05), BLACK));
      return U(d, vec2(max(cr - 0.014, abs(q.y - 0.11) - 0.045) - 0.006, GILT));`,
    surface: glsl`
      if (id == 30.0) {
        ${RED}
        p.xz *= rot(-0.2); vec2 c = vec2(atan(p.x, p.z) * 0.56, p.y) * 7.0; c.x += 0.5 * mod(floor(c.y), 2.0);
        m.col = mix(vec3(0.82, 0.80, 0.77), m.col, smoothstep(0.125, 0.15, length(fract(c) - 0.5))); m.coat = 0.35; m.rough = 0.45;
      }`,
  },
  // Extract: a magnet that pulls the bits out.
  magnet: {
    at: [0, 1.12, 0],
    size: [1.0, 1.16, 0.4],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.11, 0.38, 0.025), BLACK);
      p.xz *= rot(-0.24);
      d = U(d, vec2(cyl(p, 0.1, 0.36, 0.036, 0.004), STEEL));
      p.y -= 0.96;
      float a = p.y > 0.0 ? abs(abs(p.x) - 0.52) : abs(length(p.xy) - 0.52);
      float u = ext(max(a - 0.185, p.y - 0.62), p.z, 0.19, 0.035);
      d = U(d, vec2(max(u, p.y - 0.30), 30.0));
      d = U(d, vec2(max(u, 0.305 - p.y), STEEL));
      // Ones and zeros on their way up.
      float n = zero(p - vec3(-0.55, 0.80, 0.02), 0.16);
      n = min(n, one(p - vec3(0.50, 0.81, 0.0), -0.16));
      n = min(n, one(p - vec3(-0.18, 0.90, 0.04), 0.34));
      n = min(n, zero(p - vec3(0.17, 0.52, 0.0), -0.30));
      return U(d, vec2(n, GILT));`,
    helpers: glsl`
      float zero(vec3 p, float a) { p.xy *= rot(a); p.y -= clamp(p.y, -0.055, 0.055); return length(vec2(length(p.xy) - 0.088, p.z)) - 0.04; }
      float one(vec3 p, float a) { p.xy *= rot(a); return min(caps(p, vec3(0, -0.13, 0), vec3(0, 0.13, 0), 0.042), caps(p, vec3(0, 0.13, 0), vec3(-0.08, 0.06, 0), 0.040)); }`,
    surface: glsl`if (id == 30.0) { ${RED} }`,
  },
  // Hammer.
  hammer: {
    at: [0.02, 1.02, 0],
    size: [1.25, 1.06, 0.75],
    shape: glsl`
      vec2 d = vec2(cyl(p - vec3(-0.40, 0, 0), 0.0, 0.17, 0.46, 0.03), BLACK);
      d = U(d, vec2(cyl(p - vec3(-0.40, 0, 0), 0.15, 0.21, 0.40, 0.02), GILT));
      p -= vec3(-0.40, 0.21, 0); p.xz *= rot(-0.32); p.xy *= rot(0.0);
      // The head stands on its face, the handle leans away to the upper right.
      float r = length(p.xz);
      float oct = max(max(abs(p.x), abs(p.z)), (abs(p.x) + abs(p.z)) * 0.7071);
      float head = max(oct - 0.27, abs(p.y - 0.62) - 0.40) - 0.03;
      head = smin(head, cyl(p, 0.0, 0.26, 0.355, 0.045), 0.04);
      head = smin(head, cyl(p, 0.98, 1.24, 0.355, 0.045), 0.04);
      d = U(d, vec2(head, STEEL));
      d = U(d, vec2(max(oct - 0.312, min(abs(p.y - 0.36), abs(p.y - 0.88)) - 0.028) - 0.006, GILT));
      vec3 h = p - vec3(0, 0.62, 0); h.xy *= rot(1.08);
      float w = 0.088 + 0.028 * smoothstep(0.5, 1.55, h.y) - 0.012 * smoothstep(0.2, 0.7, h.y);
      d = U(d, vec2(max((length(vec2(h.x, h.z * 0.85)) - w) * 0.9, max(-h.y - 0.0, h.y - 1.52)) - 0.012, 30.0));
      d = U(d, vec2(cyl(h, 0.20, 0.40, 0.142, 0.025), GILT));
      return U(d, vec2(cyl(h, 1.47, 1.56, 0.145, 0.03), GILT));`,
    surface: glsl`
      if (id == 30.0) { p -= vec3(-0.40, 0.83, 0); p.xz *= rot(-0.32); p.xy *= rot(1.08); ${wood("y")} }`,
  },
  // Include: a file inside a file inside a file.
  dolls: {
    at: [0.02, 1.02, 0.05],
    size: [1.2, 1.06, 0.75],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(0.96, 0.055, 0.55), 0.015), BLACK);
      d = doll(d, p - vec3(-0.44, 0.105, -0.06), 1.0, 30.0);
      d = doll(d, p - vec3(0.34, 0.105, 0.12), 0.68, 31.0);
      return doll(d, p - vec3(0.80, 0.105, 0.26), 0.42, 32.0);`,
    helpers: glsl`
      float egg(vec3 p) {
        float b = smin(ell(p - vec3(0, 0.62, 0), vec3(0.50, 0.66, 0.50)), ell(p - vec3(0, 1.42, 0), vec3(0.355, 0.375, 0.355)), 0.24);
        return smax(b, -p.y, 0.05);
      }
      vec2 doll(vec2 d, vec3 p, float s, float id) {
        p /= s; float e = egg(p);
        d = U(d, vec2(e * s * 0.9, id));
        return U(d, vec2((length(max(vec2(abs(p.y - 0.74) - 0.022, abs(e) - 0.006), 0.0)) - 0.010) * s * 0.8, GILT));
      }
      // The painting on the front: a round face, a keyhole on the belly.
      void paint(vec3 p, float s, vec3 col, inout Mat m) {
        p /= s; m.col = col; m.coat = 1.0; m.rough = 0.12;
        if (p.z < 0.0) return;
        vec2 f = p.xy - vec2(0, 1.43); float px = 0.004 / s;
        float face = length(f * vec2(1.0, 0.95)) - 0.225;
        if (face < 0.030) m.col = vec3(0.95, 0.62, 0.17);
        if (face < 0.0) {
          m.col = vec3(0.84, 0.80, 0.74);
          vec2 e = vec2(abs(f.x) - 0.083, f.y - 0.012);
          float hair = length(vec2(abs(f.x) - 0.115, f.y - 0.17)) - 0.115;
          if (hair < 0.0 || length(e * vec2(1.0, 0.72)) < 0.024 || abs(length(e - vec2(0, 0.030)) - 0.052) < 0.007 && e.y > 0.055) m.col = vec3(0.02);
          if (length(vec2(abs(f.x) - 0.125, f.y + 0.065)) < 0.034) m.col = vec3(0.80, 0.34, 0.28);
          if (length((f - vec2(0, -0.105)) * vec2(0.62, 1.0)) < 0.022) m.col = vec3(0.52, 0.03, 0.03);
        }
        float k = keyhole(p.xy - vec2(0, 0.34), 0.24);
        float oval = length((p.xy - vec2(0, 0.355)) * vec2(1.0, 0.85)) - 0.225;
        if (oval < 0.0) m.col = vec3(0.84, 0.80, 0.74);
        if (abs(oval) < 0.014) m.col = vec3(0.95, 0.62, 0.17);
        if (k < 0.0) m.col = vec3(0.02);
      }`,
    surface: glsl`
      if (id == 30.0) paint(p - vec3(-0.44, 0.105, -0.06), 1.0, vec3(0.52, 0.035, 0.03), m);
      if (id == 31.0) paint(p - vec3(0.34, 0.105, 0.12), 0.68, vec3(0.03, 0.53, 0.47), m);
      if (id == 32.0) paint(p - vec3(0.80, 0.105, 0.26), 0.42, vec3(0.80, 0.42, 0.045), m);`,
  },
  // Ledger.
  ledger: {
    at: [0, 1.04, 0],
    size: [1.0, 1.08, 0.7],
    shape: glsl`
      ${base(0.86, 0.46)}
      p.xz *= rot(-0.48); p -= vec3(0.02, 1.02, 0);
      vec3 B = vec3(0.68, 0.90, 0.235);
      float cover = max(rbox(p, B, 0.035), -rbox(p - vec3(0.12, 0, 0), vec3(0.74, 1.2, B.z - 0.05), 0.02));
      float spine = max(length(vec2((p.x + 0.50) * 1.0, p.z * 0.92)) - 0.262, abs(p.y) - 0.89) - 0.01;
      cover = min(cover, max(spine, p.x + 0.50));
      vec3 y = p; y.y -= clamp(floor(p.y / 0.36 + 0.5), -2.0, 2.0) * 0.36;
      cover = smin(cover, max(max(length(vec2((y.x + 0.50), y.z * 0.92)) - 0.29, abs(y.y) - 0.022) - 0.01, p.x + 0.50), 0.02);
      vec2 o = vec2(cover, 30.0);
      o = U(o, vec2(rbox(p - vec3(0.03, 0, 0), vec3(0.615, 0.835, B.z - 0.045), 0.01), 31.0));
      vec3 q = vec3(p.x, abs(p.y), abs(p.z) - B.z);
      vec2 c = vec2(B.x - q.x, B.y - q.y);
      o = U(o, vec2(max(max(rbox(vec3(p.x - 0.0, p.y, p.z), B + 0.012, 0.03), c.x + c.y - 0.30), 0.12 - q.x), GILT));
      // A strap with a lock holds it shut.
      o = U(o, vec2(max(rbox(p, B + vec3(0.018, 0, 0.018), 0.045), max(abs(p.y) - 0.10, -0.12 - p.x)), BLACK));
      vec3 l = p - vec3(0.32, 0, B.z + 0.03); float k = keyhole(l.xy, 0.12);
      o = U(o, vec2(smax(ext(rbox2(l.xy, vec2(0.16, 0.19), 0.04), l.z, 0.045, 0.015), -max(k, -l.z), 0.006), GILT));
      o = U(o, vec2(max(k - 0.002, abs(l.z) - 0.006), BLACK));
      o = U(o, vec2(max(abs(rbox2(p.xy - vec2(0.02, 0.0), vec2(0.44, 0.70), 0.03)) - 0.007, abs(p.z - B.z) - 0.004), GILT));
      return U(d, o);`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.028, 0.15, 0.085); m.coat = 0.7; m.rough = 0.3; }
      if (id == 31.0) { p.xz *= rot(-0.48); float s = 0.5 + 0.5 * sin(p.z * 260.0); m.col = mix(vec3(0.62, 0.55, 0.42), vec3(0.80, 0.75, 0.64), s); m.rough = 0.7; }`,
  },
  // Packed Light.
  suitcase: {
    at: [0, 0.88, 0],
    size: [1.2, 0.92, 0.7],
    shape: glsl`
      p.xz *= rot(-0.34);
      vec3 b = p - vec3(0, 0.72, 0), h = vec3(0.92, 0.64, 0.30);
      vec2 d = vec2(rbox(b, h, 0.10), 30.0);
      d.x = smax(d.x, -(abs(b.z) - 0.007), 0.006);
      d = U(d, vec2(rbox(b, h - 0.012, 0.09), BLACK));
      d = U(d, vec2(max(rbox(b, h + 0.014, 0.11), abs(abs(b.x) - 0.52) - 0.065), 31.0));
      vec3 a = abs(b);
      float corner = max(rbox(b, h + 0.017, 0.115), 0.0 - (a.x + a.y - 1.29) * 0.7071);
      d = U(d, vec2(corner, 31.0));
      vec3 q = p - vec3(0, 1.36, 0);
      float bar = rbox2(vec2(q.x, q.y - 0.02), vec2(0.25, 0.15), 0.10);
      d = U(d, vec2(max(length(vec2(bar, q.z)) - 0.042, -q.y - 0.02), BLACK));
      d = U(d, vec2(rbox(vec3(abs(q.x) - 0.25, q.y - 0.01, q.z), vec3(0.055, 0.035, 0.065), 0.015), GILT));
      vec3 c = vec3(abs(b.x) - 0.52, b.y - 0.28, b.z - 0.325);
      d = U(d, vec2(max(rbox(c, vec3(0.10, 0.065, 0.02), 0.012), -rbox(c, vec3(0.045, 0.03, 0.2), 0.006)), GILT));
      vec3 l = b - vec3(0, 0.44, 0.31); float k = keyhole(l.xy, 0.075);
      d = U(d, vec2(max(ext(rbox2(l.xy, vec2(0.11, 0.10), 0.03), l.z, 0.03, 0.01), -k), GILT));
      // Luggage tag on a string.
      vec3 t = p - vec3(0.36, 1.18, 0.37); 
      d = U(d, vec2(caps(p, vec3(0.23, 1.36, 0.04), vec3(0.31, 1.20, 0.35), 0.010), BLACK));
      t.xy *= rot(-0.32); t.y += 0.17;
      float tag = max(rbox2(t.xy, vec2(0.105, 0.20), 0.02), dot(vec2(abs(t.x), t.y), normalize(vec2(1.0, 1.0))) - 0.185);
      return U(d, vec2(ext(max(tag, 0.022 - length(t.xy - vec2(0, 0.145))), t.z, 0.010, 0.004), WHITE));`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.03, 0.53, 0.47); m.coat = 0.9; m.rough = 0.2; }
      if (id == 31.0) { m.col = vec3(0.30, 0.115, 0.035); m.coat = 0.7; m.rough = 0.3; }`,
  },
  // Python Playground.
  python: {
    at: [0.02, 1.08, 0.08],
    size: [1.1, 1.12, 1.0],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.09, 0.80, 0.02), BLACK);
      p.y -= 0.09; vec2 uv; float s = snake(p, uv);
      d = U(d, vec2(s, 30.0));
      vec3 h = headAt(p);
      vec3 e = vec3(abs(h.x) - 0.150, h.y - 0.085, h.z - 0.10);
      d = U(d, vec2(length(e) - 0.050, GILT));
      d = U(d, vec2(ell(e - vec3(0.022, 0.006, 0.030), vec3(0.030, 0.040, 0.026)), BLACK));
      float t = caps(h, vec3(0, -0.055, 0.30), vec3(0, -0.075, 0.47), 0.013);
      t = min(t, caps(vec3(abs(h.x), h.yz), vec3(0, -0.075, 0.47), vec3(0.055, -0.065, 0.57), 0.011));
      return U(d, vec2(t, 31.0));`,
    helpers: glsl`
      vec3 headAt(vec3 p) { p -= vec3(0.02, 1.80, 0.36); p.xz *= rot(-0.38); p.yz *= rot(-0.12); return p; }
      // Three turns that get tighter as they climb, then the neck rises from the middle.
      float snake(vec3 p, out vec2 uv) {
        float a = atan(p.z, p.x) / (2.0 * PI) + 0.5, r = length(p.xz), best = 1e3; uv = vec2(0);
        for (int i = 0; i < 4; i++) {
          float t = float(i) + a; if (t > 3.45) t = 3.45;
          float R = 0.64 - 0.115 * t, w = 0.185 * smoothstep(-0.25, 0.9, t) + 0.018;
          vec3 c = vec3(cos((t - 0.5) * 2.0 * PI) * R, 0.0, sin((t - 0.5) * 2.0 * PI) * R);
          c.y = 0.185 + 0.275 * max(t - 0.55, 0.0) - 0.0 * t;
          vec3 q = p - c; vec2 v = i < 3 || a < 0.45 ? vec2(r - R, q.y) : vec2(length(q), 0.0);
          float d = length(v) - w;
          if (d < best) { best = d; uv = vec2(t * 2.143, atan(v.y, v.x)); }
        }
        vec3 A = vec3(cos(2.95 * 2.0 * PI) * 0.243, 0.98, sin(2.95 * 2.0 * PI) * 0.243);
        vec3 pts[5] = vec3[5](A, vec3(0.20, 1.16, 0.06), vec3(0.02, 1.36, 0.02), vec3(-0.06, 1.60, 0.12), vec3(0.01, 1.78, 0.30));
        float neck = 1e3;
        for (int i = 0; i < 4; i++) neck = smin(neck, caps(p, pts[i], pts[i + 1], 0.170 - 0.012 * float(i)), 0.09);
        float joined = smin(best, neck, 0.07);
        if (neck < best) uv = vec2(p.y * 1.3 + 40.0, atan(p.y - 1.4, p.x));
        vec3 h = headAt(p);
        float head = smin(ell(h, vec3(0.225, 0.150, 0.27)), ell(h - vec3(0, -0.03, 0.16), vec3(0.155, 0.095, 0.20)), 0.10);
        head = smax(head, -(length(vec2(h.y + 0.055 - 0.02 * abs(h.x), max(-h.z, 0.0))) - 0.007), 0.008);
        return smin(joined, head, 0.08) * 0.75;
      }`,
    surface: glsl`
      if (id == 30.0) {
        vec2 uv; snake(p - vec3(0, 0.09, 0), uv);
        float f = abs(fract(uv.x * 2.1) - 0.5) * 2.0, up = cos(uv.y - PI * 0.5);
        vec3 a = vec3(0.04, 0.105, 0.62), b = vec3(0.86, 0.56, 0.05);
        m.col = mix(a, b, smoothstep(-0.03, 0.03, f - 0.52)); m.coat = 1.0; m.rough = 0.15;
        if (length(headAt(p - vec3(0, 0.09, 0)) - vec3(0, 0, 0.05)) < 0.42) m.col = a;
      }
      if (id == 31.0) { ${RED} }`,
  },
  // Temple.
  temple: {
    at: [0, 1.02, 0],
    size: [1.25, 1.06, 1.02],
    shape: glsl`
      p.xz *= rot(-0.36); p /= 0.92;
      float s = rbox(p - vec3(0, 0.05, 0), vec3(1.00, 0.05, 0.66), 0.012);
      s = min(s, rbox(p - vec3(0, 0.15, 0), vec3(0.94, 0.05, 0.60), 0.012));
      s = min(s, rbox(p - vec3(0, 0.25, 0), vec3(0.88, 0.05, 0.54), 0.012));
      // Columns on all four sides, a room behind them.
      vec3 c = p; float n = clamp(floor(c.x / 0.31 + 0.5), -2.5, 2.5);
      n = clamp(floor(c.x / 0.31) + 0.5, -2.5, 2.5); c.x -= n * 0.31; c.z = abs(c.z) - 0.42;
      vec3 k = p; float mz = clamp(floor(k.z / 0.28 + 0.5), -1.0, 1.0); k.z -= mz * 0.28; k.x = abs(k.x) - 0.775;
      s = min(s, min(column(c), column(k)));
      s = min(s, rbox(p - vec3(0, 0.78, 0), vec3(0.52, 0.48, 0.22), 0.01));
      s = min(s, rbox(p - vec3(0, 1.31, 0), vec3(0.88, 0.055, 0.53), 0.008));
      s = min(s, rbox(p - vec3(0, 1.46, 0), vec3(0.92, 0.035, 0.57), 0.008));
      vec2 q = vec2(abs(p.x), p.y - 1.49), nn = normalize(vec2(0.44, 0.98));
      float roof = max(dot(q - vec2(0.98, 0.0), nn), -q.y);
      float gable = ext(roof, p.z, 0.57, 0.01);
      gable = smax(gable, -max(roof + 0.055, 0.525 - abs(p.z)), 0.006);
      vec2 d = vec2(min(s, gable), MARBLE);
      d = U(d, vec2(rbox(p - vec3(0, 1.395, 0), vec3(0.875, 0.032, 0.525), 0.004), GILT));
      vec3 e = p - vec3(0, 1.63, 0.53);
      float eye = max(length(vec2(abs(e.x), abs(e.y) + 0.13)) - 0.20, abs(e.z) - 0.02);
      d = U(d, vec2(max(eye, 0.055 - length(e.xy)) - 0.004, GILT));
      d = U(d, vec2(length(e) - 0.045, BLACK));
      vec3 t = vec3(p.x, p.y - 1.97, abs(p.z) - 0.52);
      d = U(d, vec2(min(length(t) - 0.05, length(vec3(abs(p.x) - 0.95, p.y - 1.56, abs(p.z) - 0.52)) - 0.045), GILT));
      return vec2(d.x * 0.92, d.y);`,
    helpers: glsl`
      float column(vec3 p) {
        float r = length(p.xz), a = atan(p.z, p.x), y = (p.y - 0.3) / 0.95;
        float s = r - 0.083 + 0.014 * y + 0.006 * abs(cos(a * 6.0));
        s = max(s * 0.9, max(0.3 - p.y, p.y - 1.22));
        s = min(s, cyl(p, 0.295, 0.345, 0.105, 0.015)); s = min(s, cyl(p, 1.17, 1.215, 0.105, 0.015));
        return min(s, rbox(p - vec3(0, 1.24, 0), vec3(0.115, 0.025, 0.115), 0.006));
      }`,
    surface: marble,
  },

  // The cheatsheets.
  venom: {
    at: [0, 1.1, 0],
    size: [0.95, 1.14, 0.8],
    shape: glsl`
      vec2 d = vec2(cyl(p, 0.0, 0.10, 0.55, 0.02), BLACK);
      p.xz *= rot(-0.12); p.y -= 0.10;
      float r = length(p.xz), y = p.y;
      float body = ell(p - vec3(0, 0.66, 0), vec3(0.70, 0.66, 0.66));
      body = smax(body, 0.02 - y, 0.06);
      body = smin(body, cyl(p, 1.1, 1.56, 0.215, 0.02), 0.20);
      d = U(d, vec2(body * 0.9, 30.0));
      d = U(d, vec2(min(length(vec2(r - 0.225, y - 1.54)) - 0.048, length(vec2(r - 0.235, y - 1.26)) - 0.026), GILT));
      d = U(d, vec2(max(r - 0.165 - 0.06 * (y - 1.5), abs(y - 1.68) - 0.13) - 0.012, 31.0));
      // A skull pressed out of the front.
      vec3 s = p - vec3(0, 0.70, 0.66);
      float sk = smin(ell(s - vec3(0, 0.07, 0), vec3(0.255, 0.225, 0.105)), rbox(s - vec3(0, -0.15, 0), vec3(0.125, 0.10, 0.075), 0.04), 0.07);
      vec3 e = vec3(abs(s.x) - 0.098, s.y - 0.035, s.z - 0.10);
      sk = smax(sk, -ell(e, vec3(0.064, 0.070, 0.10)), 0.012);
      sk = smax(sk, -max(max(abs(s.x) - 0.030 - 0.35 * (-0.045 - s.y), abs(s.y + 0.075) - 0.032), 0.03 - s.z), 0.01);
      float teeth = max(abs(abs(abs(s.x) - 0.042) - 0.021) - 0.0045 + 0.0, max(s.y + 0.165, 0.03 - s.z));
      teeth = max(min(abs(s.x), abs(abs(s.x) - 0.058)) - 0.006, max(s.y + 0.155, 0.03 - s.z));
      sk = smax(sk, -teeth, 0.006);
      d = U(d, vec2(sk * 0.9, GILT));
      return U(d, vec2(max(body - 0.022, min(length(e.xy) - 0.075, max(abs(s.x) - 0.045, abs(s.y + 0.075) - 0.04))) * 0.9, BLACK));`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.045, 0.30, 0.10); m.coat = 1.0; m.rough = 0.06; }
      if (id == 31.0) { m.col = mix(vec3(0.42, 0.25, 0.11), vec3(0.62, 0.41, 0.21), fbm(p * 22.0)); m.rough = 0.7; }`,
  },
  // NetExec: one tool, a whole network of doors.
  keyring: {
    at: [0, 1.12, 0.05],
    size: [1.1, 1.16, 0.6],
    shape: glsl`
      ${base(0.6)}
      d = U(d, vec2(cyl(p - vec3(0, 0, -0.16), 0.08, 1.98, 0.036, 0.004), STEEL));
      d = U(d, vec2(caps(p, vec3(0, 1.98, -0.16), vec3(0, 1.98, 0.10), 0.036), STEEL));
      vec3 r = p - vec3(0, 1.60, 0.03);
      d = U(d, vec2(torus(r, 0.42, 0.042), GILT));
      d = oneKey(d, r, 0.98, 0.10, 0.86, STEEL);
      d = oneKey(d, r, 0.50, -0.06, 1.0, 30.0);
      d = oneKey(d, r, 0.0, 0.09, 1.1, GILT);
      d = oneKey(d, r, -0.50, -0.06, 1.0, TEAL);
      return oneKey(d, r, -0.98, 0.10, 0.86, BLACK);`,
    helpers: glsl`
      vec2 oneKey(vec2 d, vec3 p, float a, float z, float s, float id) {
        // Hangs from the ring at angle a from straight down, spread like a hand of cards.
        p.xy *= rot(a); p.y += 0.42; p.z -= z; p.xy *= rot(-a * 0.28); p /= s;
        vec3 b = p - vec3(0, -0.12, 0);
        float k = max(length(vec2(rbox2(b.xy, vec2(0.17, 0.15), 0.12), b.z)) - 0.048, -1.0);
        k = min(k, max(length(p.xz) - 0.048, abs(p.y + 0.63) - 0.38));
        k = min(k, cyl(p, -0.36, -0.30, 0.082, 0.02));
        vec2 q = p.xy - vec2(0.115, -0.86);
        float bit = max(rbox2(q, vec2(0.115, 0.125), 0.01), -rbox2(q - vec2(0.10, 0.01 + 0.05 * sin(a * 7.0)), vec2(0.055, 0.026), 0.005));
        k = min(k, ext(bit, p.z, 0.030, 0.008));
        return U(d, vec2(k * s, id));
      }`,
    surface: glsl`if (id == 30.0) { ${RED} }`,
  },
  // File transfer.
  plane: {
    at: [0.05, 1.12, 0],
    size: [1.25, 1.16, 1.02],
    shape: glsl`
      ${base(0.5)}
      d = U(d, vec2(caps(p, vec3(-0.06, 0.08, 0), vec3(-0.06, 1.12, 0), 0.034), STEEL));
      vec3 q = p - vec3(0.0, 1.38, 0); q.xz *= rot(-0.55); q.xy *= rot(-0.42); q.yz *= rot(0.62);
      float az = abs(q.z);
      // The nose is at +x. The wings rise a little from the fold, the keel hangs below it.
      vec2 n = normalize(vec2(0.80, 2.0));
      float wing = max(abs(q.y - 0.13 * az) * 0.98 - 0.011, max(dot(vec2(q.x - 1.02, az - 0.02), n), -q.x - 0.98 + 0.30 * az));
      float fold = 0.13 * clamp((1.0 - q.x) * 0.5, 0.0, 1.0);
      float keel = max(abs(az - fold * clamp(1.0 + q.y / 0.44, 0.0, 1.0)) * 0.95 - 0.011, max(max(dot(vec2(q.x - 1.02, -q.y), normalize(vec2(0.44, 2.0))), q.y - 0.02), -q.x - 0.98 - 0.35 * q.y));
      // Open along the fold, like the real thing.
      wing = max(wing, fold - 0.012 - az);
      return U(d, vec2(min(wing, keel) * 0.85 - 0.003, WHITE));`,
  },
  // Active Directory: a tree of objects, and one of them holds the crown.
  tree: {
    at: [0, 1.14, 0],
    size: [1.2, 1.18, 0.6],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(1.0, 0.055, 0.30), 0.015), BLACK);
      p.xz *= rot(-0.10);
      float w = 1e3; vec3 q = vec3(abs(p.x), p.yz);
      w = min(w, caps(p, vec3(0, 1.62, 0), vec3(0, 1.28, 0), 0.034));
      w = min(w, caps(q, vec3(0, 1.28, 0), vec3(0.56, 1.28, 0), 0.034)); w = min(w, caps(q, vec3(0.56, 1.28, 0), vec3(0.56, 0.98, 0), 0.034));
      w = min(w, caps(q, vec3(0.56, 0.98, 0), vec3(0.56, 0.62, 0), 0.034));
      w = min(w, caps(q, vec3(0.29, 0.62, 0), vec3(0.83, 0.62, 0), 0.034));
      w = min(w, caps(vec3(abs(q.x - 0.56), q.yz), vec3(0.27, 0.62, 0), vec3(0.27, 0.25, 0), 0.034));
      d = U(d, vec2(w, GILT));
      d = U(d, vec2(rbox(p - vec3(0, 1.60, 0), vec3(0.25, 0.22, 0.20), 0.045), 30.0));
      d = U(d, vec2(rbox(q - vec3(0.56, 0.96, 0), vec3(0.215, 0.18, 0.18), 0.04), p.x < 0.0 ? WHITE : TEAL));
      vec3 b = vec3(abs(q.x - 0.56) - 0.27, q.y - 0.29, q.z);
      float id = p.x < -0.56 ? BLACK : p.x < 0.0 ? OCHRE : p.x < 0.56 ? WHITE : BLUE;
      d = U(d, vec2(rbox(b, vec3(0.18, 0.18, 0.17), 0.035), id));
      vec3 k = p - vec3(0, 1.83, 0); k.xy *= rot(0.10);
      return U(d, vec2(crown(k / 0.62, 0.36, 0.40) * 0.62, GILT));`,
    surface: glsl`if (id == 30.0) { ${RED} }`,
  },
  // Shell upgrades: the prompt.
  prompt: {
    at: [0, 1.02, 0],
    size: [1.2, 1.06, 0.6],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.06, 0), vec3(1.0, 0.06, 0.36), 0.015), BLACK);
      p.xz *= rot(-0.24); p.y -= 0.12;
      float c = min(seg2(p.xy, vec2(-0.78, 1.56), vec2(-0.02, 0.90)), seg2(p.xy, vec2(-0.02, 0.90), vec2(-0.78, 0.24)));
      vec2 t = vec2(0.5, 0.5);
      float a = ext(c - 0.165, p.z, 0.21, 0.045);
      d = U(d, vec2(a, TEAL));
      d = U(d, vec2(ext(c - 0.105, p.z - 0.205, 0.022, 0.012), GILT));
      return U(d, vec2(rbox(p - vec3(0.52, 0.135, 0.0), vec3(0.42, 0.135, 0.21), 0.045), GILT));`,
  },
  // Privesc, what to check.
  checklist: {
    at: [0.02, 1.1, 0],
    size: [1.0, 1.14, 0.55],
    shape: glsl`
      ${base(0.66)}
      vec3 q = board(p);
      d = U(d, vec2(rbox(q, vec3(0.70, 0.94, 0.045), 0.04), 30.0));
      d = U(d, vec2(rbox(q - vec3(0, -0.05, 0.055), vec3(0.61, 0.82, 0.012), 0.008), WHITE));
      float cl = rbox(q - vec3(0, 0.87, 0.075), vec3(0.27, 0.075, 0.055), 0.03);
      cl = min(cl, max(length(q - vec3(0, 0.97, 0.05)) - 0.11, abs(q.z - 0.06) - 0.035));
      cl = max(cl, 0.045 - length(q.xy - vec2(0, 0.99)));
      d = U(d, vec2(cl, GILT));
      for (int i = 0; i < 4; i++) {
        vec3 r = q - vec3(0, 0.50 - 0.34 * float(i), 0.068);
        float box = abs(rbox2(r.xy - vec2(-0.40, 0), vec2(0.105, 0.105), 0.02)) - 0.013;
        d = U(d, vec2(ext(box, r.z, 0.020, 0.008), BLACK));
        d = U(d, vec2(ext(rbox2(r.xy - vec2(0.13 - 0.03 * float(i % 2), 0), vec2(0.32 - 0.05 * float(i % 3), 0.026), 0.02), r.z, 0.014, 0.006), BLACK));
        if (i < 3) d = U(d, vec2(min(caps(r, vec3(-0.47, 0.01, 0.035), vec3(-0.41, -0.06, 0.035), 0.027), caps(r, vec3(-0.41, -0.06, 0.035), vec3(-0.27, 0.13, 0.035), 0.027)), 31.0));
      }
      return d;`,
    helpers: glsl`vec3 board(vec3 p) { p -= vec3(0.02, 1.06, 0); p.xz *= rot(-0.30); p.yz *= rot(0.0); p.xy *= rot(-0.05); return p; }`,
    surface: glsl`
      if (id == 30.0) { m.col = vec3(0.04, 0.105, 0.62); m.coat = 1.0; m.rough = 0.14; }
      if (id == 31.0) { ${RED} }`,
  },
  // Privesc, how to use it: every step is one closer to the crown.
  stairs: {
    at: [0, 1.12, 0],
    size: [1.25, 1.16, 1.0],
    shape: glsl`
      p.xz *= rot(0.52);
      float s = 1e3;
      for (int i = 0; i < 5; i++) {
        float x0 = -0.92 + 0.32 * float(i), top = 0.26 * float(i + 1);
        float x1 = 0.90;
        s = min(s, rbox(p - vec3((x0 + x1) * 0.5, top * 0.5, 0), vec3((x1 - x0) * 0.5, top * 0.5, 0.42), 0.012));
      }
      vec2 d = vec2(s, MARBLE);
      float run = 1e3;
      for (int i = 0; i < 5; i++) {
        float x0 = -0.92 + 0.32 * float(i), top = 0.26 * float(i + 1), len = i == 4 ? 0.54 : 0.32;
        run = min(run, rbox(p - vec3(x0 + len * 0.5, top + 0.006, 0), vec3(len * 0.5 + 0.012, 0.014, 0.23), 0.008));
        run = min(run, rbox(p - vec3(x0 - 0.004, top - 0.125, 0), vec3(0.012, 0.135, 0.23), 0.008));
      }
      d = U(d, vec2(run, 30.0));
      vec3 k = p - vec3(0.62, 1.325, 0); 
      d = U(d, vec2(rbox(k - vec3(0, 0.06, 0), vec3(0.235, 0.065, 0.23), 0.055), 31.0));
      k.y -= 0.125; k.xy *= rot(0.05);
      return U(d, vec2(crown(k / 0.62, 0.36, 0.44) * 0.62, GILT));`,
    surface: glsl`
      ${marble}
      if (id == 30.0) { ${RED} m.coat = 0.15; m.rough = 0.6; }
      if (id == 31.0) { m.col = vec3(0.04, 0.105, 0.62); m.coat = 0.3; m.rough = 0.45; }`,
  },
};
