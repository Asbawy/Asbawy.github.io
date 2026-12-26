// A small path tracer for the museum scenes. Everything standing in the room is a distance
// field, the wall and the floor are plain planes. scenes.js puts the parts together.

struct Mat { vec3 col; float metal; float rough; float coat; vec3 emit; };

uint seed, index, dim;
// Steps of a rank-1 lattice (Cools, Kuo and Nuyens). It spreads the samples evenly over the
// lights and the mirror directions, which leaves far less grain than plain random numbers.
const uint Z[32] = uint[32](1u, 182667u, 469891u, 498753u, 110745u, 446247u, 250185u, 118627u, 245333u, 283199u, 408519u,
  391023u, 246327u, 126539u, 399185u, 461527u, 343021u, 69681u, 344695u, 436797u, 1u, 182667u, 469891u, 498753u,
  110745u, 446247u, 250185u, 118627u, 245333u, 283199u, 408519u, 391023u);
float rnd() {
  uint d = dim++;
  if (d < 20u) {
    uint v = d * 2654435761u ^ seed; v = v * 747796405u + 2891336453u;
    v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u; v = (v >> 22u) ^ v;
    return fract(float((index * Z[d]) & 4095u) / 4096.0 + float(v >> 8u) / 16777216.0);
  }
  uint s = seed + (index * 97u + d) * 747796405u;
  s = s * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return float(((w >> 22u) ^ w) >> 8u) / 16777216.0;
}
uint reversed12(uint v) {
  uint r = 0u;
  for (int i = 0; i < 12; i++) { r = (r << 1u) | (v & 1u); v >>= 1u; }
  return r;
}
uint mixed(uint v) {
  v = v * 747796405u + 2891336453u;
  v = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return (v >> 22u) ^ v;
}
vec2 rnd2() { float a = rnd(); return vec2(a, rnd()); }

const float PI = 3.14159265;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 U(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
float rbox2(vec2 p, vec2 b, float r) { return box2(p, b - r) - r; }
float box3(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float rbox(vec3 p, vec3 b, float r) { return box3(p, b - r) - r; }
float caps(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float seg2(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
// Upright cylinder with rounded edges, standing from y0 to y1.
float cyl(vec3 p, float y0, float y1, float r, float e) {
  vec2 w = vec2(length(p.xz) - r + e, abs(p.y - (y0 + y1) * 0.5) - (y1 - y0) * 0.5 + e);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - e;
}
// Gives a flat outline a thickness of 2h with rounded edges.
float ext(float d, float z, float h, float e) { vec2 w = vec2(d + e, abs(z) - h + e); return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - e; }
float ell(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
float torus(vec3 p, float R, float r) { return length(vec2(length(p.xy) - R, p.z)) - r; }
float keyhole(vec2 p, float s) {
  p /= s;
  float c = length(p - vec2(0.0, 0.42)) - 0.42;
  float w = 0.17 + (0.2 - p.y) * 0.16;
  float t = max((abs(p.x) - w) * 0.985, max(p.y - 0.3, -p.y - 0.85));
  return min(c, t) * s;
}
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
// Hollow crown: a flared band with seven points, and a ball on every point.
float crown(vec3 p, float R, float h) {
  float r = length(p.xz), a = atan(p.z, p.x) / (2.0 * PI) * 7.0, f = abs(fract(a) - 0.5) * 2.0;
  float wall = abs(r - R * (1.0 + 0.22 * p.y / h)) - 0.018;
  float top = p.y - mix(h, h * 0.42, f);
  float d = smax(wall, smax(top * 0.62, -p.y, 0.012), 0.014);
  float band = length(vec2(r - R, p.y - 0.03)) - 0.03;
  float at = (floor(a) + 0.5) / 7.0 * 2.0 * PI, br = R * 1.22;
  float ball = length(p - vec3(cos(at) * br, h + 0.02, sin(at) * br)) - 0.042;
  return min(min(d * 0.85, band), ball);
}

const float GILT = 1.0, TEAL = 2.0, BLUE = 3.0, BLACK = 4.0, STEEL = 5.0, MARBLE = 6.0, GHOST = 7.0, OCHRE = 8.0,
  VISOR = 9.0, SCREEN = 11.0, CLOTH = 12.0, WHITE = 13.0, PCB = 14.0, LED = 15.0, SHELL = 16.0, LABEL = 17.0,
  WALL = 18.0, FLOOR = 19.0, ALU = 21.0, PLASTER = 22.0, KEYS = 23.0, GILTDEEP = 24.0;

uniform sampler2D uScreen, uFlag;
uniform float uNight;

//SCENE

vec3 normal(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0006;
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

// Returns distance, material, and what kind of surface: 0 nothing, 1 plane, 2 solid.
vec3 hit(vec3 ro, vec3 rd, float far) {
  vec3 h = vec3(far, 0.0, 0.0);
  float tw = (WALL_Z - ro.z) / rd.z, tf = (FLOOR_Y - ro.y) / rd.y;
  if (tw > 0.001 && tw < h.x) h = vec3(tw, WALL, 1.0);
  if (tf > 0.001 && tf < h.x) h = vec3(tf, FLOOR, 1.0);
  vec3 a = (BMIN - ro) / rd, b = (BMAX - ro) / rd, lo = min(a, b), hi = max(a, b);
  float t0 = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), h.x);
  if (t0 < t1) {
    float t = t0;
    for (int i = 0; i < 220; i++) {
      vec2 d = map(ro + rd * t);
      if (d.x < 0.00025) { h = vec3(t, d.y, 2.0); break; }
      t += d.x;
      if (t > t1) break;
    }
  }
  return h;
}
bool blocked(vec3 ro, vec3 rd, float far) {
  vec3 a = (BMIN - ro) / rd, b = (BMAX - ro) / rd, lo = min(a, b), hi = max(a, b);
  float t = max(max(lo.x, max(lo.y, lo.z)), 0.0), t1 = min(min(hi.x, min(hi.y, hi.z)), far);
  for (int i = 0; i < 140 && t < t1; i++) {
    float d = map(ro + rd * t).x;
    if (d < 0.0003) return true;
    t += d;
  }
  return false;
}

Mat material(float id, vec3 p) {
  Mat m = Mat(vec3(0.8), 0.0, 0.5, 0.0, vec3(0));
  if (id == WALL) { m.col = PAINT; m.rough = 0.6; }
  else if (id == FLOOR) { m.col = vec3(0.60, 0.585, 0.565); m.rough = 0.34; m.coat = 0.5; }
  else if (id == PLASTER) { m.col = vec3(0.80, 0.785, 0.755); }
  else if (id == GILT) { m.col = vec3(1.0, 0.73, 0.28); m.metal = 1.0; m.rough = 0.22; }
  else if (id == GILTDEEP) { m.col = vec3(0.95, 0.58, 0.16); m.metal = 1.0; m.rough = 0.3; }
  else if (id == TEAL) { m.col = vec3(0.03, 0.53, 0.47); m.coat = 1.0; m.rough = 0.12; }
  else if (id == BLUE) { m.col = vec3(0.04, 0.105, 0.62); m.coat = 1.0; m.rough = 0.12; }
  else if (id == OCHRE) { m.col = vec3(0.80, 0.42, 0.045); m.coat = 1.0; m.rough = 0.15; }
  else if (id == BLACK) { m.col = vec3(0.014, 0.013, 0.015); m.coat = 0.6; m.rough = 0.22; }
  else if (id == STEEL) { m.col = vec3(0.80, 0.81, 0.83); m.metal = 1.0; m.rough = 0.2; }
  else if (id == ALU) { m.col = vec3(0.70, 0.705, 0.72); m.metal = 1.0; m.rough = 0.36; }
  else if (id == GHOST) { m.col = vec3(0.83, 0.82, 0.80); m.coat = 0.8; m.rough = 0.35; }
  else if (id == WHITE) { m.col = vec3(0.80, 0.79, 0.77); m.coat = 1.0; m.rough = 0.22; }
  else if (id == PCB) { m.col = vec3(0.012, 0.13, 0.05); m.coat = 1.0; m.rough = 0.2; }
  else if (id == LED) { m.col = vec3(0.1); m.emit = vec3(0.25, 1.0, 0.86) * 1.6; }
  else if (id == KEYS) { m.col = vec3(0.022); m.coat = 0.6; m.rough = 0.4; }
  surface(id, p, m);
  return m;
}

void basis(vec3 n, out vec3 t, out vec3 b) {
  float s = n.z >= 0.0 ? 1.0 : -1.0, a = -1.0 / (s + n.z), c = n.x * n.y * a;
  t = vec3(1.0 + s * n.x * n.x * a, s * c, -s * n.x); b = vec3(c, s + n.y * n.y * a, -n.y);
}
vec3 cosine(vec3 n) {
  vec2 u = rnd2(); float r = sqrt(u.x), f = 2.0 * PI * u.y; vec3 t, b; basis(n, t, b);
  return normalize(t * r * cos(f) + b * r * sin(f) + n * sqrt(max(0.0, 1.0 - u.x)));
}
// One microfacet normal, picked from the ones the eye can see.
vec3 facet(vec3 v, vec3 n, float a) {
  vec3 t, b; basis(n, t, b);
  vec3 vl = vec3(dot(v, t), dot(v, b), dot(v, n)), vh = normalize(vec3(a * vl.x, a * vl.y, vl.z));
  float l = dot(vh.xy, vh.xy); vec3 T1 = l > 0.0 ? vec3(-vh.y, vh.x, 0.0) / sqrt(l) : vec3(1, 0, 0), T2 = cross(vh, T1);
  vec2 u = rnd2(); float r = sqrt(u.x), f = 2.0 * PI * u.y, t1 = r * cos(f), t2 = r * sin(f), s = 0.5 * (1.0 + vh.z);
  t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;
  vec3 h = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * vh;
  h = normalize(vec3(a * h.x, a * h.y, max(0.0, h.z)));
  return t * h.x + b * h.y + n * h.z;
}
float G1(float c, float a) { return 2.0 * c / (c + sqrt(a * a + (1.0 - a * a) * c * c)); }
float D(float c, float a) { float k = c * c * (a * a - 1.0) + 1.0; return a * a / (PI * k * k); }

uniform vec3 uKey, uKeyAt;
const float KEY_SIZE = 2.6;

float panel(vec3 d, vec3 c, vec2 s, float soft) {
  vec3 z = normalize(c), x = normalize(cross(vec3(0, 1, 0), z)), y = cross(z, x);
  float w = dot(d, z); if (w <= 0.0) return 0.0;
  vec2 q = abs(vec2(dot(d, x), dot(d, y)) / w) - s;
  return 1.0 - smoothstep(-soft, soft, max(q.x, q.y));
}
// The rest of the studio: a pale room by day, a few dim strips of light at night.
vec3 studio(vec3 d, bool mirror) {
  if (uNight > 0.5) {
    vec3 c = vec3(0.019, 0.018, 0.019);
    if (mirror) {
      c += vec3(1.0, 0.86, 0.68) * 1.5 * panel(d, vec3(-1.0, 0.55, 0.75), vec2(0.18, 0.75), 0.10);
      c += vec3(1.0, 0.80, 0.60) * 0.65 * panel(d, vec3(1.0, 0.35, 0.55), vec2(0.13, 0.7), 0.10);
      c += vec3(1.0, 0.86, 0.7) * 0.35 * panel(d, vec3(0.1, 1.0, 0.35), vec2(0.6, 0.18), 0.12);
      c += vec3(1.0, 0.84, 0.64) * 0.34 * panel(d, vec3(-0.15, 0.12, 1.0), vec2(0.6, 0.45), 0.5);
      c += vec3(0.05, 0.042, 0.036) * smoothstep(-0.4, 0.9, d.y);
    }
    return c;
  }
  float up = smoothstep(-0.35, 0.95, d.y);
  if (!mirror) return mix(vec3(0.25, 0.243, 0.243), vec3(0.60, 0.60, 0.62), up);
  vec3 c = mix(vec3(0.24, 0.23, 0.225), vec3(0.72, 0.72, 0.74), up);
  c += vec3(1.6) * panel(d, vec3(1.0, 0.45, 0.45), vec2(0.16, 0.8), 0.06);
  c += vec3(1.0) * panel(d, vec3(0.15, 1.0, 0.5), vec2(0.8, 0.22), 0.08);
  c += vec3(0.58) * panel(d, vec3(-0.25, 0.1, 1.0), vec2(0.65, 0.5), 0.45);
  return c;
}

// What the eye meets first. The noise filter uses it to tell edges from grain.
vec4 firstNormal; vec3 firstColor;

vec3 trace(vec3 ro, vec3 rd) {
  vec3 thr = vec3(1), L = vec3(0);
  bool mirror = true;
  vec3 kz = normalize(uKeyAt - vec3(0, 0.6, 0)), kx = normalize(cross(vec3(0, 1, 0), kz)), ky = cross(kz, kx);
  for (int b = 0; b < 6; b++) {
    dim = 2u + uint(b) * 5u;
    vec3 h = hit(ro, rd, 60.0);
    if (mirror && uNight < 0.5) {
      float dn = dot(rd, kz), t = dot(uKeyAt - ro, kz) / dn;
      if (dn > 0.0 && t > 0.0 && t < h.x) {
        vec3 q = ro + rd * t - uKeyAt; vec2 s = vec2(dot(q, kx), dot(q, ky)) / KEY_SIZE;
        float e = max(abs(s.x), abs(s.y));
        if (e < 1.0) { L += thr * min(uKey, vec3(b == 0 ? 1.0 : 5.0)) * (1.0 - smoothstep(0.86, 1.0, e)); break; }
      }
    }
    if (h.z == 0.0) { L += thr * studio(rd, mirror); break; }
    vec3 p = ro + rd * h.x, n = h.z == 2.0 ? normal(p) : h.y == WALL ? vec3(0, 0, 1) : vec3(0, 1, 0);
    vec3 v = -rd; if (dot(n, v) < 0.0) n = normalize(n - 1.02 * dot(n, v) * v);
    Mat m = material(h.y, p);
    if (b == 0) { firstNormal = vec4(n, h.x); firstColor = m.col + m.emit; }
    L += thr * (b == 0 ? m.emit : min(m.emit, vec3(1.0)));
    float nv = clamp(dot(n, v), 0.001, 1.0), a = max(m.rough * m.rough, 0.004), f5 = pow(1.0 - nv, 5.0);
    vec3 F = m.metal > 0.5 ? m.col + (1.0 - m.col) * f5 : vec3((0.045 + 0.955 * f5) * m.coat);
    ro = p + n * 0.0012;

    // The spotlight at night. It is small, so it is always aimed at and never found by chance.
    if (uNight > 0.5) {
      vec2 u = rnd2(); float r = 0.42 * sqrt(u.x), al = max(a, 0.03);
      for (int k = 0; k < SPOTS; k++) {
        vec3 ld = normalize(LAMP[k] - AIM[k]), lx, ly; basis(ld, lx, ly);
        vec3 q = LAMP[k] + (lx * cos(2.0 * PI * u.y) + ly * sin(2.0 * PI * u.y)) * r - ro;
        float d2 = dot(q, q), d = sqrt(d2); vec3 l = q / d; float nl = dot(n, l);
        float cone = smoothstep(SPOT_OUT, SPOT_IN, dot(l, ld));
        if (nl <= 0.0 || cone <= 0.0 || blocked(ro, l, d)) continue;
        vec3 hv = normalize(l + v); float nh = max(dot(n, hv), 0.0), fh = pow(1.0 - max(dot(v, hv), 0.0), 5.0);
        vec3 Fh = m.metal > 0.5 ? m.col + (1.0 - m.col) * fh : vec3((0.045 + 0.955 * fh) * m.coat);
        vec3 f = Fh * min(D(nh, al) * G1(nl, al) * G1(nv, al) / (4.0 * nv * nl), 30.0) + (m.metal > 0.5 ? vec3(0) : (1.0 - F) * m.col / PI);
        L += thr * min(f * nl * uKey * cone / d2, vec3(b == 0 ? 6.0 : 1.5));
      }
    }

    float ps = m.metal > 0.5 ? 1.0 : m.coat > 0.0 ? clamp(F.x, 0.12, 0.9) : 0.0;
    if (rnd() < ps) {
      vec3 hv = facet(v, n, a); rd = reflect(-v, hv);
      float nl = dot(n, rd); if (nl <= 0.0) break;
      vec3 Fh = m.metal > 0.5 ? m.col + (1.0 - m.col) * pow(1.0 - max(dot(v, hv), 0.0), 5.0) : F;
      thr *= Fh / ps * G1(nl, a); mirror = true;
    } else {
      thr *= m.col * (1.0 - F) / (1.0 - ps);
      if (uNight < 0.5) {
        vec2 u = rnd2() * 2.0 - 1.0;
        vec3 q = uKeyAt + (kx * u.x + ky * u.y) * KEY_SIZE - ro; float d2 = dot(q, q), d = sqrt(d2);
        vec3 l = q / d; float nl = dot(n, l), ll = dot(l, kz);
        if (nl > 0.0 && ll > 0.0 && !blocked(ro, l, d)) L += thr * uKey * nl * ll * KEY_SIZE * KEY_SIZE * 4.0 / (PI * d2);
      }
      rd = cosine(n); mirror = false;
    }
    if (b > 2) { float k = clamp(max(thr.r, max(thr.g, thr.b)), 0.1, 1.0); if (rnd() > k) break; thr /= k; }
  }
  return L;
}

uniform vec2 uSize, uCentre;  // picture size, and where the straight-ahead point is, in pixels
uniform float uScale, uEye;   // pixels per unit at the front of the plinth, height of the eye
uniform int uFrame, uSamples;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 guide;     // normal and distance
layout(location = 2) out vec4 surfaced;  // colour of the surface, and the square of the brightness
void main() {
  vec3 sum = vec3(0); guide = vec4(0); surfaced = vec4(0);
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  for (int i = 0; i < uSamples; i++) {
    seed = mixed(uint(gl_FragCoord.x) + mixed(uint(gl_FragCoord.y)));
    index = reversed12(uint(uFrame * uSamples + i)); dim = 0u;
    vec2 u = rnd2() * 2.0 - 1.0, j = sign(u) * (1.0 - sqrt(1.0 - abs(u)));  // a soft tent, wider than one pixel
    vec2 q = (px + j * 0.85 - uCentre) / uScale;
    vec3 ro = vec3(0, uEye, 0.85 + EYE_D), rd = normalize(vec3(q.x, -q.y, -EYE_D));
    firstNormal = vec4(0); firstColor = vec3(0);
    vec3 c = trace(ro, rd);
    c = any(isnan(c)) || any(isinf(c)) ? vec3(0) : min(c, vec3(8.0));
    float l = dot(c, vec3(0.3, 0.5, 0.2));
    sum += c; guide += firstNormal; surfaced += vec4(firstColor, l * l);
  }
  color = vec4(sum, float(uSamples));
}
