// Edge-aware smoothing in a few passes, each with wider steps. Neighbours only count when they
// have the same direction, the same surface colour, and a brightness within the measured grain.
uniform sampler2D uColor, uGuide, uSurface;  // uColor: colour and variance of the brightness
uniform int uStep;
out vec4 color;
const float K[3] = float[3](0.375, 0.25, 0.0625);
float bright(vec3 c) { return dot(c, vec3(0.3, 0.5, 0.2)); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), size = textureSize(uColor, 0);
  vec4 c = texelFetch(uColor, p, 0), g = texelFetch(uGuide, p, 0); vec3 s = texelFetch(uSurface, p, 0).rgb;
  float v = 0.0, vw = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    float w = (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0);
    v += w * texelFetch(uColor, clamp(p + ivec2(x, y), ivec2(0), size - 1), 0).a; vw += w;
  }
  float grain = 1.0 / (2.6 * sqrt(max(v / vw, 0.0)) + 0.0006), l = bright(c.rgb);
  vec3 sum = c.rgb * K[0] * K[0]; float var = c.a * pow(K[0], 4.0), total = K[0] * K[0];
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    if (x == 0 && y == 0) continue;
    ivec2 q = p + ivec2(x, y) * uStep;
    if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, size))) continue;
    vec4 cq = texelFetch(uColor, q, 0), gq = texelFetch(uGuide, q, 0); vec3 sq = texelFetch(uSurface, q, 0).rgb;
    vec3 dn = g.xyz - gq.xyz, ds = s - sq;
    float e = dot(dn, dn) * 90.0 + dot(ds, ds) * 900.0 + abs(g.w - gq.w) * 1.5 + abs(l - bright(cq.rgb)) * grain;
    float w = K[abs(x)] * K[abs(y)] * exp(-e);
    sum += cq.rgb * w; var += cq.a * w * w; total += w;
  }
  color = vec4(sum / total, var / (total * total));
}
