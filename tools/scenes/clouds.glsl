#version 300 es
// Clouds: heaps of balls on a flat base, covered in smaller lumps, lit from the same side as
// the landscapes. The dots they are printed with are coarse, so the shapes are large and the
// shading is soft. Red is brightness, blue is how solid the cloud is.
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform int uScene;           // which arrangement of balls
uniform int uAA;
const int C = 5, BALLS = 13;
uniform vec4 uCloud[C];       // middle of the base x, y; half width; height
out vec4 o;

const vec3 SUN = vec3(-0.597, 0.696, -0.398);

vec3 hash(vec3 p) {
  uvec3 v = uvec3(ivec3(p) + 4096) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3(v) / 4294967295.0;
}
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

// Round lumps with creases between them: 1 in the middle of a lump, 0 far from any.
float lumps(vec3 p) {
  vec3 i = floor(p), f = p - i; float d = 1.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(x, y, z), r = g + hash(i + g) - f; d = min(d, dot(r, r));
  }
  return 1.0 - sqrt(d);
}

// Distance to one cloud.
float pile(int c, vec3 p) {
  vec4 k = uCloud[c]; if (k.z <= 0.0) return 1e5;
  vec3 q = p - vec3(k.xy, 0.0);
  float far = max(abs(q.x) - k.z * 1.25, max(q.y - k.w * 1.2, -q.y - k.w * 0.4));
  if (far > 0.10) return far;
  float peak = 0.8 * (hash(vec3(c, uScene, 1)).x - 0.5), d = 1e5;
  for (int i = 0; i < BALLS; i++) {
    vec3 h = hash(vec3(i, c, uScene + 7));
    float u = (float(i) + 0.5 + 0.7 * (h.x - 0.5)) / float(BALLS) * 2.0 - 1.0;
    float v = u < peak ? (u - peak) / (1.0 + peak) : (u - peak) / (1.0 - peak);        // the highest part is off centre
    float dome = pow(max(0.0, 1.0 - v * v), 0.8) * (0.74 + 0.28 * h.y), r = k.w * mix(0.16, 0.36, dome);
    vec3 m = q - vec3(u * k.z * 0.92, 0.0, (h.z - 0.5) * k.w * 0.7); m.y -= clamp(m.y, 0.0, max(k.w * dome - r, 0.0));      // a column with a round top
    d = join(d, length(m) - r, k.w * 0.14);
  }
  return -join(-d, q.y + 0.02, 0.05);                                                  // cut flat underneath
}
float heap(vec3 p) { float d = 1e5; for (int c = 0; c < C; c++) d = min(d, pile(c, p)); return d; }
float cloud(vec3 p) {
  float d = heap(p);
  if (d > 0.13) return d - 0.08;
  return (d - 0.075 * lumps(p * 5.2 + 3.0 * float(uScene)) - 0.028 * lumps(p * 12.0)) * 0.72 + 0.022;
}

// How solid the nearest cloud is at this height. The underside dissolves instead of ending in a line.
float body(vec3 p) {
  float best = 1e5, a = 1.0;
  for (int c = 0; c < C; c++) { float d = pile(c, p); if (d < best) { best = d; a = smoothstep(-0.02, uCloud[c].w * 0.46, p.y - uCloud[c].y); } }
  return a;
}

vec2 render(vec2 px) {
  vec3 p = vec3(px / uRes.y, -0.62), nearest = p; float near = 1.0; bool hit = false;
  for (int i = 0; i < 90 && p.z < 0.6; i++) {
    float d = cloud(p); if (d < near) { near = d; nearest = p; }
    if (d < 0.0012) { hit = true; break; }
    p.z += max(d, 0.0015);
  }
  if (!hit) return vec2(1.0, smoothstep(0.010, 0.0, near) * body(nearest));

  vec2 e = vec2(0.006, 0.0); float d = cloud(p);
  vec3 n = normalize(vec3(cloud(p + e.xyy), cloud(p + e.yxy), cloud(p + e.yyx)) - d);
  float open = 0.0, shade = 1.0;
  for (int i = 1; i <= 4; i++) { float h = 0.028 * float(i); open += clamp(cloud(p + n * h) / h, 0.0, 1.0) * 0.25; }
  for (int i = 1; i <= 9; i++) { float h = 0.012 + 0.034 * float(i); shade = min(shade, 0.5 + 9.0 * cloud(p + n * 0.01 + SUN * h) / h * 0.5); }
  float sun = clamp(dot(n, SUN) * 0.62 + 0.42, 0.0, 1.0), sky = 0.5 + 0.5 * n.y;
  return vec2(clamp(0.20 + 0.66 * sun * mix(0.45, 1.0, clamp(shade, 0.0, 1.0)) + 0.20 * sky + 0.16 * open, 0.0, 1.0), body(p));
}

void main() {
  vec2 c = vec2(0);
  for (int j = 0; j < uAA; j++) for (int i = 0; i < uAA; i++) { vec2 s = render(gl_FragCoord.xy + (vec2(i, j) + 0.5) / float(uAA) - 0.5); c += vec2(s.x * s.y, s.y); }
  float solid = c.y / float(uAA * uAA), bright = c.y > 0.0 ? c.x / c.y : 1.0;
  o = vec4(clamp(bright, 0.0, 1.0), 0.0, solid, 1.0);
}
