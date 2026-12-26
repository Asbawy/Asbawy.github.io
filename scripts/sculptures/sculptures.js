// Every sculpture in the museum, as a distance field. One unit is half a plinth wide, and
// y = 0 is the top of the plinth. `at` and `size` are the middle and the half size of a box
// that holds the whole thing. `shape` returns vec2(distance, material).
import { labs } from "./labs.js";

const glsl = String.raw;

export const sculptures = {
  ...labs,
  coin: {
    at: [0, 1.08, 0],
    size: [1.08, 1.1, 0.55],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.07, 0), vec3(0.42, 0.075, 0.3), 0.015), BLACK);
      p.xz *= rot(-0.3); p.y -= 1.12;
      float r = length(p.xy), k = keyhole(p.xy - vec2(0, -0.02), 0.56);
      float c = ext(r - 0.97, p.z, 0.105, 0.03);
      c = min(c, ext(abs(r - 0.905) - 0.062, p.z, 0.15, 0.03));
      c = min(c, ext(abs(r - 0.79) - 0.014, p.z, 0.122, 0.012));
      c = min(c, ext(abs(k - 0.055) - 0.045, p.z, 0.14, 0.022));
      c = smax(c, -k + 0.012, 0.02);
      return U(d, vec2(c * 0.95, GILT));`,
  },
  waves: {
    at: [0.02, 0.6, 0.05],
    size: [1.2, 0.66, 0.6],
    shape: glsl`
      vec3 o = p; p.xz *= rot(-0.22);
      float r = length(p.xy), z = p.z, low = -p.y + 0.004, a = atan(p.y, p.x);
      float t = ext(smax(abs(r - 1.02) - 0.078, low, 0.02), z, 0.2, 0.022);
      t = min(t, ext(smax(abs(r - 0.54) - 0.07, low, 0.02), z, 0.2, 0.022));
      t = min(t, ext(smax(abs(r - 0.31) - 0.065, low, 0.02), z, 0.2, 0.022));
      float g = abs(r - 0.78) - 0.074;
      // The broken band: the long part, a loose piece that has slipped, and a chip on the plinth.
      float cut = dot(p.xy, vec2(sin(0.92), -cos(0.92))) - 0.02 * sin(p.y * 40.0 + 1.0);
      float o1 = ext(smax(smax(g, low, 0.02), cut, 0.015), z, 0.2, 0.022);
      vec3 q = p - vec3(0.075, -0.055, 0.03); q.xy *= rot(0.07);
      float rq = abs(length(q.xy) - 0.78) - 0.074;
      float o2 = ext(smax(smax(rq, -dot(q.xy, vec2(sin(0.70), -cos(0.70))), 0.015), dot(q.xy, vec2(sin(0.27), -cos(0.27))), 0.015), q.z, 0.19, 0.022);
      vec3 c = o - vec3(0.68, 0.078, 0.42); c.xz *= rot(0.5);
      float o3 = rbox(c, vec3(0.15, 0.077, 0.085), 0.02);
      vec2 d = U(vec2(t, TEAL), vec2(min(o1, min(o2, o3)), OCHRE));
      return U(d, vec2(length(p - vec3(0, 0.1, 0.05)) - 0.1, GILT));`,
  },
  ghost: {
    at: [0.02, 1.22, 0],
    size: [1.1, 1.26, 1.02],
    shape: glsl`
      p.xz *= rot(-0.12);
      float a = atan(p.z, p.x), y = clamp(p.y, 0.0, 1.9);
      float flare = pow(clamp(1.0 - y / 1.2, 0.0, 1.0), 1.5);
      float R = 0.635 + 0.27 * flare;
      R += flare * (0.050 * sin(a * 9.0 + 0.6) + 0.028 * sin(a * 5.0 + 2.0) + 0.012 * sin(a * 17.0));
      float r = length(vec2(p.x, p.z * 1.058));
      float body = p.y > 1.2 ? ell(p - vec3(0, 1.2, 0), vec3(0.635, 0.66, 0.6)) : (r - R) * 0.72;
      float hem = 0.055 + 0.04 * sin(a * 9.0 + 2.2) + 0.018 * sin(a * 5.0);
      body = smax(body, hem - p.y, 0.05);
      // Hollow under the hem, like cloth.
      body = smax(body, -max(r - R + 0.07, p.y - 0.35) * 0.7, 0.03);
      vec3 e = vec3(abs(p.x - 0.0) - 0.235, p.y - 1.36, p.z - 0.56);
      float eyes = ell(e, vec3(0.135, 0.205, 0.17)), mouth = ell(p - vec3(0, 1.03, 0.62), vec3(0.095, 0.105, 0.15));
      float holes = min(eyes, mouth);
      vec2 d = vec2(smax(body, -holes, 0.035), GHOST);
      if (d.x < 0.02 && holes < 0.012) d.y = 7.5;
      p -= vec3(0.02, 1.80, 0.0); p.xy *= rot(0.17); p.yz *= rot(-0.05);
      return U(d, vec2(crown(p, 0.375, 0.37), GILT));`,
    surface: glsl`if (id == 7.5) { m.col = vec3(0.012); m.coat = 1.0; m.rough = 0.25; }`,
  },
  php: {
    at: [-0.03, 1.08, 0],
    size: [1.35, 1.1, 0.35],
    shape: glsl`
      p.xz *= rot(-0.1);
      const float w = 0.13;
      float d = min(caps(p, vec3(-0.30, 1.98, 0), vec3(-1.13, 1.06, 0), w), caps(p, vec3(-1.13, 1.06, 0), vec3(-0.30, w, 0), w));
      vec2 q = p.xy - vec2(0.55, 1.56); const float R = 0.47;
      float a = atan(q.y, q.x);
      // The bow of the question mark runs from the left end, over the top, to the lower right.
      float bow = (a > -0.72) ? abs(length(q) - R) : min(length(q - R * vec2(cos(-0.72), sin(-0.72))), length(q - vec2(-R, 0.0)));
      float t = min(bow, min(seg2(q, R * vec2(cos(-0.72), sin(-0.72)), vec2(0.0, -0.68)), seg2(q, vec2(0.0, -0.68), vec2(0.0, -0.86))));
      d = min(d, length(vec2(t, p.z)) - w);
      return U(vec2(d, BLUE), vec2(length(p - vec3(0.55, 0.165, 0)) - 0.165, GILT));`,
  },
  phone: {
    at: [0.05, 1.12, -0.2],
    size: [1.2, 1.16, 1.0],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0.02, 0.05, -0.12), vec3(0.95, 0.052, 0.30), 0.015), BLACK);
      p.y -= 0.12;
      p.x += 0.42; p.z -= 0.32; p.xz *= rot(-0.62);
      vec3 q = p - vec3(0, 1.0, 0); vec2 B = vec2(0.50, 0.98);
      // Bezel, frame, board and back, pulled apart along one line.
      float o = rbox2(q.xy, B, 0.12), win = rbox2(q.xy - vec2(0, 0.06), vec2(0.40, 0.76), 0.03);
      d = U(d, vec2(ext(smax(o, -win, 0.012), q.z, 0.045, 0.02), BLACK));
      d = U(d, vec2(ext(length(q.xy - vec2(0, -0.84)) - 0.05, q.z - 0.045, 0.014, 0.008), GILT));
      q.z += 0.42;
      float cut = min(length(q.xy - vec2(0.2, 0.62)) - 0.115, rbox2(q.xy - vec2(-0.04, -0.16), vec2(0.27, 0.27), 0.03));
      d = U(d, vec2(ext(smax(o, -cut, 0.012), q.z, 0.045, 0.02), TEAL));
      q.z += 0.42;
      d = U(d, vec2(ext(o + 0.02, q.z, 0.02, 0.008), PCB));
      d = U(d, vec2(ext(abs(o + 0.02) - 0.018, q.z, 0.032, 0.01), GILT));
      float chips = min(rbox2(q.xy - vec2(-0.08, 0.50), vec2(0.17, 0.15), 0.01), rbox2(q.xy - vec2(0.12, -0.2), vec2(0.2, 0.16), 0.01));
      chips = min(chips, rbox2(q.xy - vec2(-0.27, 0.1), vec2(0.07, 0.12), 0.01));
      d = U(d, vec2(ext(chips, q.z - 0.045, 0.04, 0.01), BLACK));
      float pads = max(rbox2(q.xy - vec2(0.02, -0.62), vec2(0.34, 0.12), 0.01), length(mod(q.xy + 0.05, 0.1) - 0.05) - 0.03);
      d = U(d, vec2(ext(pads, q.z - 0.02, 0.012, 0.004) * 0.8, GILT));
      q.z += 0.42;
      d = U(d, vec2(ext(o, q.z, 0.05, 0.025), OCHRE));
      return d;`,
  },
  router: {
    at: [0, 1.0, 0.05],
    size: [1.1, 1.04, 0.75],
    shape: glsl`
      vec3 b = p; b.xz *= rot(-0.06);
      vec2 d = vec2(rbox(b - vec3(0, 0.2, -0.05), vec3(0.97, 0.155, 0.48), 0.05), BLACK);
      d = U(d, vec2(rbox(b - vec3(0, 0.03, -0.05), vec3(0.8, 0.03, 0.36), 0.01), BLACK));
      float vents = max(abs(b.y - 0.36), rbox2(b.xz - vec2(0, -0.05), vec2(0.6, 0.18), 0.01));
      vents = max(vents, abs(fract(b.x * 12.0) - 0.5) / 12.0 - 0.02);
      d.x = smax(d.x, -(vents - 0.014) * 0.8, 0.008);
      for (int i = 0; i < 3; i++) {
        float x = float(i - 1);
        vec3 q = b - vec3(x * 0.80, 0.34, -0.36); q.xy *= rot(x * (x < 0.0 ? 0.11 : 0.09)); 
        float s = caps(q, vec3(0, 0.0, 0), vec3(0, 1.55, 0), 0.068);
        d = U(d, vec2(max(s, q.y - 1.24), WHITE));
        d = U(d, vec2(max(s - 0.006, 1.245 - q.y), OCHRE));
        d = U(d, vec2(cyl(q, -0.08, 0.05, 0.1, 0.015), BLACK));
      }
      vec3 l = b - vec3(-0.46, 0.2, 0.432);
      l.x -= 0.175 * clamp(floor(l.x / 0.175 + 0.5), 0.0, 3.0);
      d = U(d, vec2(ext(length(l.xy) - 0.036, l.z, 0.012, 0.006), LED));
      vec3 c = p - vec3(0.38, 0.42, 0.60); c.yz *= rot(0.13); c.xy *= rot(0.13); 
      d = U(d, vec2(ext(rbox2(c.xy, vec2(0.55, 0.345), 0.06), c.z, 0.018, 0.008), TEAL));
      vec2 h = c.xy - vec2(-0.27, 0.06);
      float lines = min(abs(h.y) - 0.004, min(abs(abs(h.x) - 0.045) - 0.004, 1.0));
      d = U(d, vec2(max(ext(rbox2(h, vec2(0.095, 0.075), 0.015), c.z - 0.017, 0.009, 0.004), -max(lines, 0.022 - c.z)), GILT));
      return d;`,
  },
  pawn: {
    at: [0, 1.16, 0],
    size: [0.8, 1.2, 0.8],
    shape: glsl`
      float r = length(p.xz), y = p.y;
      float d = cyl(p, 0.0, 0.2, 0.73, 0.08);
      d = min(d, cyl(p, 0.185, 0.36, 0.58, 0.075));
      float t = clamp((y - 0.34) / 0.8, 0.0, 1.0);
      float R = mix(0.47, 0.215, 1.0 - pow(1.0 - t, 2.1));
      d = smin(d, smax((r - R) * 0.86, max(0.3 - y, y - 1.22), 0.03), 0.05);
      d = min(d, length(p - vec3(0, 1.55, 0)) - 0.375);
      vec2 g = vec2(length(vec2(max(r - 0.33, 0.0), y - 1.18)) - 0.048, GILT);
      vec2 o = U(vec2(d, BLACK), g);
      p.y -= 1.83; p.xy *= rot(0.07); p.yz *= rot(-0.06);
      return U(o, vec2(crown(p / 0.78, 0.36, 0.40) * 0.78, GILT));`,
  },
  shell: {
    at: [0.12, 0.84, 0],
    size: [1.15, 0.9, 0.8],
    shape: glsl`
      vec2 uv, d = vec2(rbox(p - vec3(0.02, 0.12, 0), vec3(0.37, 0.12, 0.28), 0.015), BLACK);
      return U(d, vec2(whorl(p, uv), SHELL));`,
    helpers: glsl`
      const float GROW = 0.175, FIRST = 0.60;
      float girth(float t) { return FIRST * exp(GROW * t) * 0.50 * (1.0 + 0.30 * smoothstep(-1.5, 0.0, t)); }
      float middle(float t) { return FIRST * exp(GROW * t) + 0.09 * smoothstep(-1.5, 0.0, t); }
      // A spiral tube that shrinks by the same share on every turn, open at its wide end.
      // uv.x is the angle along the tube, uv.y the angle around it.
      float whorl(vec3 p, out vec2 uv) {
        p -= vec3(-0.06, 0.90, 0); p.xz *= rot(-0.25); p.xy *= rot(-0.12);
        float r = length(p.xy) + 1e-5, a = atan(p.y, p.x), best = 1e3; uv = vec2(-0.3, 0);
        if (a > 0.0) {
          float l = length(vec2((p.x - middle(0.0)), p.z / 1.1));
          best = length(vec2(abs(l - girth(0.0) + 0.022), p.y)) - 0.022;
        }
        for (int k = 0; k < 7; k++) {
          float t = a - 2.0 * PI * float(k);
          if (t > 0.0) continue;
          vec2 q = vec2(r - middle(t), p.z / 1.1); float l = length(q), w = girth(t);
          float d = (l - w * (1.0 + 0.012 * cos(t * 30.0))) * 0.8;
          if (k == 0 && t > -2.0) {  // the living room of the shell
            float deep = mix(0.044, w, 1.0 - smoothstep(-1.7, -0.7, t));
            d = smax(d, -(l - w + deep) * 0.8, 0.02);
          }
          if (d < best) { best = d; uv = vec2(t, atan(q.y, q.x)); if (k == 0 && l < w - 0.03) uv.y = 9.0; }
        }
        return best;
      }`,
    surface: glsl`
      if (id == SHELL) {
        vec2 uv; whorl(p, uv);
        float s = sin(uv.x * 7.0 + 0.5 * cos(uv.y) + 1.2), pale = uv.y > 8.0 ? 1.0 : 0.0;
        m.col = mix(vec3(0.76, 0.38, 0.035), vec3(0.83, 0.81, 0.78), max(pale, 1.0 - smoothstep(-0.06, 0.06, s - 0.12)));
        m.coat = 1.0; m.rough = 0.16;
      }`,
  },
  rift: {
    at: [0, 1.12, 0],
    size: [1.25, 1.16, 0.6],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(0.58, 0.055, 0.36), 0.015), BLACK);
      p.y -= 1.13; p.xz *= rot(-0.32);
      // Zigzag through the middle. Each half is moved off to its side.
      float y = p.y, s = abs(fract(y / 0.62 + 0.18) - 0.5) * 2.0, zig = (s - 0.5) * 0.30 + y * 0.03;
      vec2 res = vec2(1e3, TEAL);
      for (int i = 0; i < 2; i++) {
        float side = i == 0 ? -1.0 : 1.0;
        vec3 q = p - vec3(side * 0.085, i == 0 ? -0.02 : 0.03, 0); q.xy *= rot(side * -0.05);
        vec2 h = abs(q.xy); float hex = max(h.x, h.x * 0.5 + h.y * 0.866) - 0.93; 
        float half_ = -side * (q.x - zig) * 0.70;
        float body = smax(ext(hex, q.z, 0.225, 0.03), half_, 0.012);
        float m = (half_ > hex - 0.004 && half_ > abs(q.z) - 0.225) ? OCHRE : TEAL;
        res = U(res, vec2(body, m));
      }
      return U(d, res);`,
  },
  floppy: {
    at: [0.05, 1.04, 0],
    size: [1.15, 1.1, 0.45],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0.06, 0.05, 0), vec3(0.62, 0.055, 0.24), 0.015), BLACK);
      p -= vec3(0.02, 1.06, 0.02); p.xz *= rot(-0.24); p.xy *= rot(0.10); 
      vec2 B = vec2(0.90, 0.93);
      float o = smax(rbox2(p.xy, B, 0.05), dot(p.xy - vec2(0.90, 0.78), vec2(0.7071)), 0.02);
      float body = ext(o, p.z, 0.075, 0.02);
      float slot = rbox2(p.xy - vec2(0.04, 0.62), vec2(0.50, 0.33), 0.02), lab = rbox2(p.xy - vec2(0, -0.40), vec2(0.70, 0.49), 0.035);
      body = smax(body, -max(slot, 0.058 - abs(p.z)), 0.008);
      body = smax(body, -max(lab, 0.066 - abs(p.z)), 0.008);
      body = smax(body, -max(rbox2(p.xy - vec2(-0.8, -0.82), vec2(0.045, 0.045), 0.008), -1.0), 0.008);
      d = U(d, vec2(body, BLUE));
      float sh = rbox2(p.xy - vec2(0.10, 0.63), vec2(0.40, 0.31), 0.02), win = rbox2(p.xy - vec2(0.28, 0.63), vec2(0.085, 0.20), 0.015);
      d = U(d, vec2(ext(smax(sh, -win, 0.008), p.z, 0.078, 0.008), ALU));
      d = U(d, vec2(ext(lab + 0.012, p.z, 0.0745, 0.004), LABEL));
      return d;`,
    surface: glsl`
      if (id == LABEL) {
        p -= vec3(0.02, 1.06, 0.02); p.xz *= rot(-0.24); p.xy *= rot(0.10);
        vec2 q = p.xy - vec2(0, -0.40);
        float l = min(rbox2(q - vec2(0.0, 0.17), vec2(0.48, 0.022), 0.02), min(rbox2(q - vec2(-0.06, 0.0), vec2(0.42, 0.022), 0.02), rbox2(q - vec2(-0.12, -0.17), vec2(0.36, 0.022), 0.02)));
        m.col = mix(vec3(0.70, 0.34, 0.03), vec3(0.80, 0.79, 0.76), smoothstep(-0.003, 0.003, l));
        m.rough = 0.5; m.coat = 0.5;
      }`,
  },
  puzzle: {
    at: [0.12, 1.12, 0],
    size: [1.35, 1.2, 0.55],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(0.72, 0.055, 0.3), 0.015), BLACK);
      vec3 o = p; p.xz *= rot(-0.2); p -= vec3(-0.02, 0.105, 0);
      const float S = 0.86, T = 0.17, N = 0.145;   // side of a piece, half thickness, knob
      vec2 q = p.xy; 
      float k1 = length(q - vec2(0.42, 1.03)) - N, k2 = length(q - vec2(0.42 - S * 0.0, 9.0)) - N;
      // Lower left, lower right with a knob on top, upper left with a socket at its right.
      float a = rbox2(q - vec2(-0.43, 0.43), vec2(0.43), 0.02), b = rbox2(q - vec2(0.43, 0.43), vec2(0.43), 0.02), c = rbox2(q - vec2(-0.43, 1.29), vec2(0.43), 0.02);
      float kb = min(length(q - vec2(0.43, 0.98)) - N, rbox2(q - vec2(0.43, 0.87), vec2(0.075, 0.08), 0.01));
      b = smin(b, kb, 0.03);
      float so = min(length(q - vec2(-0.12, 1.29)) - N - 0.01, rbox2(q - vec2(-0.02, 1.29), vec2(0.09, 0.085), 0.01));
      c = smax(c, -so, 0.03);
      float w = min(ext(a + 0.004, p.z, T, 0.018), min(ext(b + 0.004, p.z, T, 0.018), ext(c + 0.004, p.z, T, 0.018)));
      d = U(d, vec2(w, WHITE));
      vec3 f = o - vec3(0.80, 1.60, 0.22); f.xz *= rot(-0.30); f.xy *= rot(-0.20); 
      vec2 g = f.xy; float e = rbox2(g, vec2(0.43), 0.02);
      e = smin(e, min(length(g - vec2(-0.55, 0.0)) - N, rbox2(g - vec2(-0.45, 0), vec2(0.08, 0.075), 0.01)), 0.03);
      e = smax(e, -min(length(g - vec2(0.0, -0.32)) - N - 0.01, rbox2(g - vec2(0, -0.41), vec2(0.085, 0.09), 0.01)), 0.03);
      return U(d, vec2(ext(e, f.z, T, 0.018), OCHRE));`,
  },
  tap: {
    at: [0.03, 1.02, 0.05],
    size: [1.0, 1.06, 0.6],
    shape: glsl`
      const float R = 0.42, w = 0.105;
      vec3 q = p - vec3(-0.07, 1.52, 0); 
      float a = q.y > 0.0 ? abs(length(q.xy) - R) : min(abs(q.x + R) + 0.0 * q.y, length(q.xy - vec2(R, clamp(q.y, -0.20, 0.0))));
      float pipe = max(length(vec2(a, q.z)) - w, -p.y);
      float d = min(pipe, cyl(p - vec3(-0.49, 0, 0), 0.0, 0.10, 0.25, 0.03));
      d = min(d, cyl(p - vec3(-0.49, 0, 0), 0.09, 0.15, 0.16, 0.025));
      d = min(d, cyl(p - vec3(0.35, 0, 0), 1.20, 1.33, 0.135, 0.02));
      float bore = length(p.xz - vec2(0.35, 0)) - 0.085; d = smax(d, -max(bore, p.y - 1.28), 0.012);
      vec3 h = p - vec3(-0.49, 0.99, 0.15);
      d = min(d, caps(h, vec3(0, 0, -0.1), vec3(0, 0, 0.12), 0.062));
      h.z -= 0.13; h.xy *= rot(0.09);
      d = min(d, min(caps(h, vec3(-0.25, 0, 0), vec3(0.25, 0, 0), 0.055), caps(h, vec3(0, -0.25, 0), vec3(0, 0.25, 0), 0.055)));
      vec2 o = vec2(d, GILT);
      // The drops are a zero and a one.
      vec3 z = p - vec3(0.35, 0.94, 0); z.y -= clamp(z.y, -0.055, 0.055);
      vec2 e = vec2(length(z.xy) - 0.10, z.z);
      float n = length(e) - 0.042;
      vec3 i = p - vec3(0.36, 0.50, 0);
      n = min(n, min(caps(i, vec3(0, -0.15, 0), vec3(0, 0.15, 0), 0.045), caps(i, vec3(0, 0.15, 0), vec3(-0.085, 0.07, 0), 0.042)));
      vec3 u = p - vec3(0.33, 0.0, 0.05); float rr = length(u.xz * vec2(1.0, 1.35));
      float wave = 0.012 * cos(rr * 26.0) * (1.0 - smoothstep(0.1, 0.42, rr));
      n = min(n, smax(ell(u, vec3(0.50, 0.05, 0.38)), -1.0, 0.01) * 0.8 - wave * 0.5);
      return U(o, vec2(n, TEAL));`,
  },
  dots: {
    at: [-0.02, 1.06, 0],
    size: [1.2, 1.1, 0.4],
    shape: glsl`
      float s = caps(p, vec3(-0.12, 0.135, -0.02), vec3(0.42, 2.0, -0.02), 0.135);
      vec3 q = p; q.x -= -0.02; 
      float b = min(min(length(p - vec3(-0.90, 0.19, 0.06)), length(p - vec3(-0.465, 0.19, 0.06))), min(length(p - vec3(0.42, 0.19, 0.06)), length(p - vec3(0.855, 0.19, 0.06)))) - 0.19;
      return U(vec2(s, BLUE), vec2(b, GILT));`,
  },
  bug: {
    at: [0, 1.12, 0],
    size: [1.2, 1.18, 0.55],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(0, 0.05, 0), vec3(0.45, 0.055, 0.28), 0.015), BLACK);
      d = U(d, vec2(cyl(p, 0.1, 0.42, 0.036, 0.004), STEEL));
      float ax = abs(p.x); vec3 q = vec3(ax, p.y, p.z);
      // Wing cases: an egg with a seam and grooves pressed in.
      vec3 e = p - vec3(0, 0.98, 0);
      float w = ell(e, vec3(0.55, 0.74, 0.37));
      float t = clamp((e.y + 0.72) / 1.44, 0.0, 1.0), sp = sqrt(max(1.0 - e.y * e.y / 0.5184, 0.0)) * 0.58;
      float g = min(ax, abs(ax - 0.50 * sp - 0.01));
      w += 0.024 * exp(-g * g / 0.0011) * smoothstep(-0.05, 0.1, e.z);
      w = smax(w, p.y - 1.50, 0.05);
      d = U(d, vec2(w * 0.62, TEAL));
      vec3 b = p - vec3(0, 1.655, 0);
      d = U(d, vec2(smax(ell(b, vec3(0.475, 0.235, 0.33)), -b.y - 0.125, 0.05), BLUE));
      d = U(d, vec2(cyl(p, 1.49, 1.54, 0.30, 0.015), GILT));
      d = U(d, vec2(smax(ell(p - vec3(0, 1.88, 0.03), vec3(0.19, 0.155, 0.2)), -(p.y - 1.80), 0.03), GILT));
      d = U(d, vec2(length(q - vec3(0.195, 1.93, 0.08)) - 0.066, BLACK));
      float l = caps(q, vec3(0.38, 1.66, 0), vec3(0.76, 1.93, 0.04), 0.034);
      l = min(l, caps(q, vec3(0.76, 1.93, 0.04), vec3(0.70, 2.23, 0.08), 0.03));
      l = min(l, caps(q, vec3(0.48, 1.22, 0), vec3(0.94, 1.35, 0.05), 0.034));
      l = min(l, caps(q, vec3(0.94, 1.35, 0.05), vec3(1.10, 1.02, 0.1), 0.03));
      l = min(l, caps(q, vec3(0.47, 0.76, 0), vec3(0.86, 0.60, 0.05), 0.034));
      l = min(l, caps(q, vec3(0.86, 0.60, 0.05), vec3(0.90, 0.20, 0.12), 0.03));
      l = min(l, min(length(q - vec3(0.76, 1.93, 0.04)), min(length(q - vec3(0.94, 1.35, 0.05)), length(q - vec3(0.86, 0.60, 0.05)))) - 0.045);
      l = min(l, caps(q, vec3(0.085, 1.98, 0.05), vec3(0.30, 2.24, 0.12), 0.017));
      l = min(l, length(q - vec3(0.30, 2.24, 0.12)) - 0.03);
      return U(d, vec2(l, GILT));`,
  },
  flag: {
    at: [0.2, 1.26, 0],
    size: [1.2, 1.3, 0.42],
    shape: glsl`
      vec2 d = vec2(cyl(p - vec3(-0.68, 0, 0), 0.0, 0.1, 0.25, 0.02), BLACK);
      d = U(d, vec2(min(cyl(p - vec3(-0.68, 0, 0), 0.05, 2.36, 0.036, 0.004), length(p - vec3(-0.68, 2.42, 0)) - 0.085), GILT));
      d = U(d, vec2(cyl(p - vec3(-0.68, 0, 0), 2.32, 2.35, 0.06, 0.008), GILT));
      vec3 q = drape(p);
      return U(d, vec2(rbox(q, vec3(0.86, 0.56, 0.011), 0.008) * 0.72, CLOTH));`,
    helpers: glsl`
      vec3 drape(vec3 p) {
        vec3 q = p - vec3(0.215, 1.72, 0); float k = clamp((q.x + 0.86) / 1.72, 0.0, 1.0);
        q.z -= 0.085 * k * sin(q.x * 4.3 + q.y * 0.55 + 0.7) + 0.018 * k * sin(q.x * 9.0 - q.y * 2.0);
        q.y -= 0.03 * sin(q.x * 3.4 + 0.6) * k - 0.045 * k;
        return q;
      }`,
    surface: glsl`
      if (id == CLOTH) {
        vec3 q = drape(p); vec2 uv = vec2(q.x / 1.72 + 0.5, 0.5 - q.y / 1.12);
        float ink = texture(uFlag, uv).r;
        float hem = (1.0 - smoothstep(0.0, 0.004, abs(abs(q.y) - 0.525))) * 0.12;
        m.col = mix(vec3(0.82, 0.805, 0.775) * (1.0 - hem), vec3(0.016, 0.014, 0.016), ink); m.rough = 0.7; m.coat = 0.25;
      }`,
  },
  key: {
    at: [0.24, 1.1, 0],
    size: [0.85, 1.16, 0.4],
    shape: glsl`
      vec2 d = vec2(rbox(p - vec3(-0.02, 0.105, 0), vec3(0.37, 0.105, 0.24), 0.018), BLACK);
      p -= vec3(0.02, 0.12, 0); p.xy *= rot(0.30); p.xz *= rot(-0.15);
      float k = torus((p - vec3(0, 1.74, 0)) * vec3(1, 1, 1), 0.335, 0.075);
      k = min(k, cyl(p, 0.0, 1.42, 0.068, 0.01));
      k = min(k, cyl(p, 1.17, 1.24, 0.125, 0.03)); k = min(k, cyl(p, 1.27, 1.37, 0.145, 0.04)); k = min(k, cyl(p, 1.39, 1.44, 0.11, 0.02));
      vec2 q = p.xy - vec2(0.21, 0.33);
      float bit = rbox2(q, vec2(0.19, 0.25), 0.015);
      bit = max(bit, -rbox2(q - vec2(0.06, 0.03), vec2(0.075, 0.055), 0.01)); 
      bit = max(bit, -rbox2(q - vec2(0.2, -0.10), vec2(0.07, 0.04), 0.008));
      bit = max(bit, -rbox2(q - vec2(-0.0, 0.25), vec2(0.045, 0.05), 0.008)); bit = max(bit, -rbox2(q - vec2(0.02, -0.25), vec2(0.04, 0.06), 0.008));
      k = min(k, ext(bit, p.z, 0.045, 0.014));
      return U(d, vec2(k, GILT));`,
  },
  padlock: {
    at: [0.08, 1.1, 0.04],
    size: [1.1, 1.16, 0.55],
    shape: glsl`
      vec3 o = p; p.xz *= rot(-0.2); p.y -= 0.6;
      float b = rbox(p, vec3(0.70, 0.595, 0.30), 0.075);
      float face = rbox2(p.xy, vec2(0.60, 0.495), 0.06);
      b = max(b, -(length(vec2(face, abs(p.z) - 0.302)) - 0.013));
      float k = keyhole(p.xy - vec2(0, 0.02), 0.31);
      b = smax(b, -max(k, 0.12 - p.z), 0.014);
      vec2 d = vec2(b, GILT);
      d = U(d, vec2(ext(abs(k - 0.022) - 0.02, p.z - 0.30, 0.012, 0.008), GILT));
      d = U(d, vec2(max(k - 0.004, abs(p.z - 0.10) - 0.025), BLACK));
      // The ring, cut through twice: one clean gap where the piece on the plinth came from.
      const float R = 0.405, w = 0.105;
      vec3 q = p - vec3(0, 1.10, 0);
      float a = q.y > 0.0 ? abs(length(q.xy) - R) : abs(abs(q.x) - R);
      float s = max(length(vec2(a, q.z)) - w, -(p.y - 0.5));
      float g1 = dot(q.xy - R * vec2(cos(1.32), sin(1.32)), normalize(vec2(sin(1.32), -cos(1.32)) + vec2(0.18, 0.12)));
      float g2 = dot(q.xy - vec2(R, -0.06), normalize(vec2(-0.45, 1.0)));
      float gap = min(g1, g2); 
      gap = min(gap, q.x + 0.02);
      s = smax(s, gap, 0.018);
      d = U(d, vec2(s, STEEL));
      d = U(d, vec2(cyl(vec3(abs(p.x) - R, p.y, p.z), 0.58, 0.625, 0.145, 0.015), GILT));
      vec3 c = o - vec3(0.90, w, 0.36); c.xz *= rot(-0.55);
      float cc = ext(length(c.zy) - w, c.x + 0.25 * c.y * sign(c.x), 0.15, 0.016) * 0.9;
      return U(d, vec2(cc, STEEL));`,
  },
  laptop: {
    at: [0, 0.62, 0.05],
    size: [1.25, 0.7, 0.95],
    shape: glsl`
      p.xz *= rot(-0.16); 
      vec2 d = vec2(1e3, ALU);
      vec3 b = p - vec3(0, 0.055, 0.10);
      float base = ext(rbox2(b.xz, vec2(0.98, 0.64), 0.07), b.y, 0.036, 0.014);
      vec2 kz = b.xz - vec2(0, -0.17); float tray = rbox2(kz, vec2(0.86, 0.33), 0.03);
      base = smax(base, -max(tray, 0.022 - b.y), 0.006);
      float pad = rbox2(b.xz - vec2(0, 0.39), vec2(0.30, 0.17), 0.02);
      base = max(base, -(length(vec2(pad, b.y - 0.036)) - 0.0045));
      base = smax(base, -(length(vec3(max(abs(b.x) - 0.12, 0.0), b.y - 0.045, b.z - 0.64)) - 0.024), 0.004);
      d = U(d, vec2(base, ALU));
      // Keys: 14 by 5, with a long one in the last row.
      vec2 cell = vec2(1.70 / 14.0, 0.64 / 5.0), kk = kz + vec2(0.85, 0.32);
      vec2 n = clamp(floor(kk / cell), vec2(0), vec2(13, 4));
      vec2 c = kk - (n + 0.5) * cell, hs = cell * 0.5 - 0.009;
      if (n.y > 3.5 && n.x > 3.5 && n.x < 9.5) { c.x = kk.x - 7.0 * cell.x; hs.x = cell.x * 3.0 - 0.009; }
      d = U(d, vec2(ext(rbox2(c, hs, 0.012), b.y - 0.022, 0.014, 0.005), KEYS));
      d = U(d, vec2(max(tray + 0.002, abs(b.y - 0.012) - 0.011), BLACK));
      for (int i = 0; i < 2; i++) { vec3 f = b - vec3(i == 0 ? -0.8 : 0.8, -0.045, 0.45); d = U(d, vec2(cyl(vec3(f.x, f.y, f.z), -0.012, 0.012, 0.05, 0.004), BLACK)); }
      vec3 s = lid(p);
      d = U(d, vec2(ext(rbox2(s.xy, vec2(0.98, 0.60), 0.05), s.z, 0.024, 0.01), ALU));
      d = U(d, vec2(ext(rbox2(s.xy, vec2(0.962, 0.582), 0.04), s.z - 0.0225, 0.004, 0.0015), SCREEN));
      d = U(d, vec2(cyl(p.yxz - vec3(0.10, 0, -0.545), -0.72, 0.72, 0.026, 0.006), BLACK));
      return d;`,
    helpers: glsl`vec3 lid(vec3 p) { p -= vec3(0, 0.10, -0.545); p.yz *= rot(-0.22); p.y -= 0.605; return p; }`,
    surface: glsl`
      if (id == SCREEN) {
        vec3 l = p; l.xz *= rot(-0.16); l = lid(l);
        vec2 uv = vec2(l.x / 1.87 + 0.5, 0.5 - l.y / 1.12); bool on = all(greaterThan(uv, vec2(0))) && all(lessThan(uv, vec2(1)));
        m.col = vec3(0.012); m.coat = 0.3; m.rough = 0.1;
        if (on) { vec3 t = texture(uScreen, uv).rgb; m.emit = t * t * (uNight > 0.5 ? 1.0 : 1.05); }
      }`,
  },
  hacker: {
    at: [0, 1.2, 0],
    size: [1.2, 1.26, 0.85],
    shape: glsl`
      p.xz *= rot(-FACE);
      vec2 d = vec2(cyl(p, 0.0, 0.11, 0.34, 0.025), BLACK);
      float r = length(p.xz);
      d = U(d, vec2(max((r - 0.17 - 0.10 * pow(abs(p.y - 0.24) / 0.14, 2.0) * 0.6) * 0.8, max(-p.y + 0.09, p.y - 0.42)), BLACK));
      float face = ell(p - vec3(0, 1.60, 0.50), vec3(0.365, 0.505, 0.42));
      float c = cloak(p);
      vec2 cl = vec2(smax(c, -face, 0.05), MARBLE);
      d = U(d, cl);
      // The dark rim where the hood turns in, and the glass behind it.
      float rim = length(vec2(face, c + 0.028)) - 0.030;
      d = U(d, vec2(rim * 0.85, BLACK));
      d = U(d, vec2(ell(p - vec3(0, 1.60, 0.20), vec3(0.42, 0.56, 0.32)), VISOR));
      vec3 q = vec3(abs(p.x) - 0.185, p.y, p.z);
      vec3 k = q - vec3(0, 0, 0);
      float z0 = 0.52;
      float s = caps(q, vec3(-0.015, 1.09, 0.545), vec3(0.015, 0.70, 0.625), 0.026);
      s = min(s, caps(q, vec3(0.015, 0.71, 0.625), vec3(0.018, 0.61, 0.632), 0.044));
      s = min(s, length(q - vec3(-0.015, 1.10, 0.535)) - 0.045);
      return U(d, vec2(s, GILT));`,
    helpers: glsl`
      float cloak(vec3 p) {
        vec3 h = p - vec3(0, 1.62, 0.0);
        float hood = ell(h, vec3(0.545, 0.70, 0.56));
        hood = smin(hood, ell(p - vec3(0, 2.20, -0.10), vec3(0.17, 0.20, 0.25)), 0.26);
        float neck = ell(p - vec3(0, 1.02, -0.02), vec3(0.44, 0.42, 0.42));
        float ax = abs(p.x);
        float sh = ell(vec3(ax - 0.47, p.y - 0.66 + 0.10 * ax, p.z), vec3(0.54, 0.37, 0.44));
        float chest = ell(p - vec3(0, 0.68, 0.06), vec3(0.80, 0.40, 0.48));
        float d = smin(smin(hood, neck, 0.16), smin(sh, chest, 0.34), 0.30);
        // Folds: soft waves that hang from the hood over the shoulders.
        float low = 1.0 - smoothstep(0.85, 1.35, p.y), a = atan(p.x, p.z + 0.15);
        d += low * (0.020 * sin(a * 7.0 + p.y * 2.2) + 0.012 * sin(ax * 13.0 - p.y * 7.0));
        d += (1.0 - low) * 0.010 * sin(p.y * 13.0 + ax * 7.0 - p.z * 5.0) * (1.0 - smoothstep(-0.15, 0.35, p.z));
        d = smax(d, 0.30 + 0.05 * cos(p.x * 5.5) - p.y, 0.10);
        return d * 0.82;
      }`,
    surface: glsl`
      if (id == MARBLE) {
        vec3 w = p * 1.25 + 1.9 * vec3(fbm(p * 1.3 + 3.0), fbm(p * 1.3 + 11.0), fbm(p * 1.3 + 23.0));
        float v = 1.0 - abs(2.0 * noise(w * 1.35) - 1.0), v2 = 1.0 - abs(2.0 * noise(w * 2.9 + 5.0) - 1.0);
        float vein = smoothstep(0.86, 1.0, v) * 0.75 * smoothstep(0.30, 0.52, fbm(p * 1.7 + 40.0)) + smoothstep(0.92, 1.0, v2) * 0.28;
        float cloud = fbm(p * 2.2 + 60.0);
        m.col = mix(vec3(0.83, 0.82, 0.805) * (0.93 + 0.12 * cloud), vec3(0.24, 0.245, 0.27), clamp(vein, 0.0, 1.0));
        m.coat = 0.9; m.rough = 0.24;
      }
      if (id == VISOR) {
        p.xz *= rot(-FACE);
        m.col = vec3(0.003, 0.010, 0.009); m.coat = 0.45; m.rough = 0.08;
        vec2 e = vec2(abs(p.x) - 0.15, p.y - 1.625);
        float l = length(e / vec2(0.075, 0.030));
        float glow = exp(-1.4 * max(length(e / vec2(1.5, 1.0)) - 0.03, 0.0) / 0.075);
        if (p.z > 0.2) m.emit = mix(vec3(0.0, 0.09, 0.07) * glow + vec3(0.0, 0.006, 0.005), vec3(0.42, 1.0, 0.93) * 1.05, 1.0 - smoothstep(0.94, 1.08, l));
      }`,
  },
};
