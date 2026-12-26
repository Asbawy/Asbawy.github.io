import { sculptures } from "./sculptures.js";

// Wall paints, from src/styles.css.
const PAINT = {
  red: "#8e2b29",
  green: "#1f5442",
  blue: "#2c4687",
  ochre: "#d69c35",
  pink: "#dda39c",
  teal: "#22706f",
};
const linear = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });

const EYE_D = 9.63; // from the eye to the front of a plinth
const EYE = 1.237; // height of the eye over the plinth

/** Thirteen posts and the section sculptures, each on the wall of its colour. A square picture is
    for the cards, a wide one for the top of a page, and a tall one for the same place on a phone. */
const CARDS = {
  coin: "green",
  waves: "red",
  ghost: "blue",
  php: "ochre",
  phone: "pink",
  router: "green",
  pawn: "red",
  shell: "teal",
  rift: "ochre",
  floppy: "pink",
  puzzle: "blue",
  tap: "red",
  dots: "teal",
  hacker: "red",
};
/** Writeups and cheatsheets. Their lists show no pictures, so there is no square one. */
const LABS = {
  toggle: "teal",
  lens: "blue",
  curve: "red",
  forest: "pink",
  chain: "teal",
  headless: "green",
  pot: "ochre",
  jail: "pink",
  bomb: "red",
  nexus: "green",
  bucket: "teal",
  pumpkin: "blue",
  rabbit: "red",
  clock: "ochre",
  gift: "pink",
  crate: "green",
  bandit: "ochre",
  magnet: "teal",
  hammer: "red",
  dolls: "blue",
  ledger: "pink",
  suitcase: "ochre",
  python: "green",
  temple: "blue",
  venom: "ochre",
  keyring: "green",
  plane: "blue",
  tree: "pink",
  prompt: "red",
  checklist: "teal",
  stairs: "ochre",
};
const WALLS = {
  bug: "ochre",
  flag: "teal",
  key: "pink",
  padlock: "blue",
  laptop: "green",
  hacker: "red",
  empty: "red",
};

export const scenes = {};
for (const [name, paint] of Object.entries({ ...CARDS, ...LABS })) {
  const stand = { what: name, x: 0, top: name === "waves" ? 0.3 : 0 };
  if (name in CARDS)
    scenes[name] = { size: [760, 940], centre: [380, 432], scale: 228, paint, stands: [stand] };
  if (name === "hacker") continue;
  scenes[`${name}wide`] = {
    size: [1800, 860],
    centre: [900, 454],
    scale: 200.7,
    paint,
    floor: -1.05,
    stands: [{ ...stand, x: 2.7, turn: 0.14 }],
  };
  scenes[`${name}tall`] = {
    size: [780, 1240],
    centre: [390, 777],
    scale: 226,
    paint,
    stands: [stand],
  };
}
for (const [name, paint] of Object.entries(WALLS)) {
  const stands = (x, turn) => [
    { what: name === "empty" ? null : name, x, turn, top: name === "empty" ? 0.75 : 0 },
  ];
  scenes[`${name}wide`] = {
    size: [1800, 660],
    centre: [900, 334],
    scale: 183.6,
    paint,
    stands: stands(3.12, 0.16),
  };
  scenes[`${name}tall`] = {
    size: [780, 1240],
    centre: [390, 777],
    scale: 226,
    paint,
    stands: stands(0, 0),
  };
}
scenes.herophone = {
  size: [780, 1700],
  centre: [390, 1183],
  scale: 240,
  paint: "red",
  stands: [{ what: "hacker", x: 0 }],
};
scenes.hero = {
  size: [1800, 1120],
  centre: [900, 720],
  scale: 140,
  paint: "red",
  eye: 0.57,
  floor: -2.21,
  wall: -2.9,
  wide: true,
  stands: [
    { what: "bug", x: -6.1, z: -0.9, top: -0.52, turn: 0.3 },
    { what: "padlock", x: -3.1, z: -0.16, top: -0.985, turn: 0.24 },
    { what: "hacker", x: 0, z: 0, top: 0, turn: 0 },
    { what: "laptop", x: 3.2, z: -0.16, top: -0.79, turn: -0.12 },
    { what: "flag", x: 6.13, z: -0.95, top: -0.58, turn: -0.28 },
  ],
};

const f = (n) => {
  const s = String(+n.toFixed(5));
  return /[.e]/.test(s) ? s : s + ".0";
};
const v3 = (a) => `vec3(${a.map(f).join(", ")})`;

/** The GLSL for one scene, plus the numbers the tracer needs. */
export function build(name) {
  const s = scenes[name],
    floor = s.floor ?? -1.25,
    wall = s.wall ?? -1.63;
  const used = [...new Set(s.stands.map((t) => t.what).filter(Boolean))];
  let code = `const float WALL_Z = ${f(wall)}, FLOOR_Y = ${f(floor)}, EYE_D = ${f(EYE_D)};\nconst vec3 PAINT = ${v3(linear(PAINT[s.paint]).map((c) => c * 1.12 + 0.012))};\n`;
  code += `const float FACE = ${f(name === "hero" || name === "herophone" ? 0 : -0.14)};\n`;
  code += `const float SPOT_IN = ${f(Math.cos(s.wide ? 0.115 : 0.145))}, SPOT_OUT = ${f(Math.cos(s.wide ? 0.19 : 0.235))};\n`;
  for (const what of used) {
    const o = sculptures[what];
    code += `${o.helpers ?? ""}\nvec2 shape_${what}(vec3 p) {${o.shape}\n}\nvoid surface_${what}(float id, vec3 p, inout Mat m) {${o.surface ?? ""}\n}\n`;
  }
  const lo = [1e3, floor, 1e3],
    hi = [-1e3, -1e3, -1e3];
  let map = "vec2 map(vec3 p) {\n  vec2 d = vec2(1e3, PLASTER); vec3 q; float b;\n";
  let surf = "void surface(float id, vec3 p, inout Mat m) {\n  vec3 q;\n";
  for (const t of s.stands) {
    const z = t.z ?? 0,
      top = t.top ?? 0,
      h = (top - floor) / 2;
    map += `  d = U(d, vec2(rbox(p - ${v3([t.x, top - h, z])}, ${v3([1, h, 0.85])}, 0.012), PLASTER));\n`;
    const grow = (x, y, zz, r) => {
      lo[0] = Math.min(lo[0], t.x - x);
      hi[0] = Math.max(hi[0], t.x + x);
      lo[2] = Math.min(lo[2], z - zz);
      hi[2] = Math.max(hi[2], z + zz);
      hi[1] = Math.max(hi[1], y);
    };
    grow(1, top, 0.85);
    if (!t.what) continue;
    const o = sculptures[t.what],
      move = `q = p - ${v3([t.x, top, z])}; q.xz *= rot(${f(t.turn ?? 0)});`;
    const reach = Math.hypot(Math.abs(o.at[0]) + o.size[0], Math.abs(o.at[2]) + o.size[2]);
    grow(reach, top + o.at[1] + o.size[1] + 0.02, Math.min(reach, 1.45));
    map += `  ${move} b = box3(q - ${v3(o.at)}, ${v3(o.size)});\n  if (b < 0.1) d = U(d, shape_${t.what}(q)); else d.x = min(d.x, b);\n`;
    surf += `  ${move} if (box3(q - ${v3(o.at)}, ${v3(o.size)}) < 0.05) surface_${t.what}(id, q, m);\n`;
  }
  lo[2] = Math.max(lo[2], wall);
  code += `const vec3 BMIN = ${v3(lo)}, BMAX = ${v3(hi)};\n${map}  return d;\n}\n${surf}}\n`;

  // By day one big soft light hangs up on the left. At night every sculpture has its own spot.
  const lamps = s.stands.map((t) => ({
    at: [t.x + (s.wide ? 0.3 : 0.9), (t.top ?? 0) + 8.4, (t.z ?? 0) + 7.2],
    aim: [t.x, (t.top ?? 0) + (t.what ? 0.62 : -0.2), t.z ?? 0],
  }));
  const list = (key) => `vec3[SPOTS](${lamps.map((l) => v3(l[key])).join(", ")})`;
  code = `const int SPOTS = ${lamps.length};\nconst vec3 LAMP[SPOTS] = ${list("at")}, AIM[SPOTS] = ${list("aim")};\n${code}`;
  return {
    ...s,
    code,
    eye: s.eye ?? EYE,
    day: {
      key: [3.75, 3.62, 3.42].map((c) => c * (s.wide ? 3.3 : 1.4)),
      at: s.wide ? [-9, 6.5, 8.5] : s.size[0] > 1000 ? [-6.2, 5.4, 6.8] : [-5.2, 5.2, 6.8],
    },
    night: { key: [330, 276, 212] },
  };
}
