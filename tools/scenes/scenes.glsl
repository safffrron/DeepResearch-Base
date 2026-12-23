#version 300 es
// Eight places, drawn by following a ray of light from the eye through every pixel.
//
//   land()     the shape of the ground in each place
//   things()   what stands on it: distances to buildings, trees, boats, people
//   light()    sun, shadow and sky on a surface, and lamps
//   kind()     what a point is made of, so that it can be printed in its own colors
//   render()   the camera of each place, still water, and haze
//
// Places: 1 base, 2 foundations, 3 learning, 4 modelling, 5 systems, 6 decisions, 7 uncertainty,
// 8 quant puzzles.
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform int uScene;
uniform int uAA;
uniform int uPass;     // 0 light, 1 kinds
out vec4 o;

// ------------------------------------------------------------------ noise
float hash(vec2 p) { uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673U, 3812015801U); uint n = (q.x ^ q.y) * 1597334673U; n ^= n >> 15; n *= 2246822519U; n ^= n >> 13; return float(n) / 4294967295.0; }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.0)); }
float hash3(vec3 p) { return hash(p.xy + p.z * vec2(37.0, 17.0)); }
vec3 noised(vec2 x) {
  vec2 i = floor(x), f = fract(x), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}
float noise(vec2 x) { return noised(x).x; }
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
const mat2 M = mat2(0.8, -0.6, 0.6, 0.8);
float fbm(vec2 p) { float a = 0.0, b = 0.5; for (int i = 0; i < 6; i++) { a += b * noise(p); b *= 0.5; p = M * p * 2.02; } return a; }
/** Eroded mountains: slopes that are already steep get less extra detail. */
float ridges(vec2 p, int oct) {
  float a = 0.0, b = 1.0; vec2 d = vec2(0);
  for (int i = 0; i < oct; i++) { vec3 n = noised(p); d += n.yz; a += b * n.x / (1.0 + dot(d, d)); b *= 0.5; p = M * p * 2.0; }
  return a;
}
float bump(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return exp(-0.5 * dot(q, q)); }

// ------------------------------------------------------------------ shapes
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float cyl(vec3 p, float r, float h) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
float taper(vec3 p, float r0, float r1, float h) { float r = mix(r0, r1, clamp(p.y / h, 0.0, 1.0)); return max((length(p.xz) - r) * 0.96, max(-p.y, p.y - h)); }
float roof(vec3 p, vec3 b) { p.z = abs(p.z); return max(max(dot(p.yz - vec2(b.y, 0), normalize(vec2(b.z, b.y))), -p.y), abs(p.x) - b.x); }
float seg(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, c = b - a; return length(q - c * clamp(dot(q, c) / dot(c, c), 0.0, 1.0)) - r; }
float cone(vec3 p, float r, float h) { vec2 q = vec2(length(p.xz), p.y); return max(dot(q - vec2(0, h), normalize(vec2(h, r))), -p.y); }

struct Hit { float d; float m; };   // distance, material
Hit near(Hit a, float d, float m) { if (d < a.d) { a.d = d; a.m = m; } return a; }

// materials: 0 terrain, 1 pine, 2 pale wall, 3 dark roof, 4 lit window, 5 stone, 6 leaves, 7 sailcloth, 8 lamp.
// A tenth on top is a coat of paint: 3.1 is as dark as a roof but printed in the scene's first extra color.

// ------------------------------------------------------------------ terrain
vec3 spot;       // where this scene's building stands

// The maze: a grid of blocks, one number a row from the front, each bit a hedge. The gate is in the
// front row, and every path connects to the room in the middle.
const uint MAZE[17] = uint[17](2096639u, 1052677u, 1562589u, 1118277u, 1441653u, 1310789u, 1572317u, 1114177u, 1925247u, 1376257u, 1433565u, 1327189u, 1531733u, 1131797u, 1406453u, 1311745u, 2097151u);
const vec2 CORNER = vec2(-3.4, 36.0); const float BLOCK = 1.36, GATE = -3.4 + 9.5 * 1.36;
/** How far inside the garden a point is, negative outside. */
float garden(vec2 p) { vec2 a = p - CORNER, b = CORNER + vec2(21.0, 17.0) * BLOCK - p; return min(min(a.x, a.y), min(b.x, b.y)); }
/** Distance to the nearest hedge, seen from above. */
float hedge(vec2 p) {
  vec2 q = (p - CORNER) / BLOCK, id = floor(q); float d = 1.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 c = ivec2(id) + ivec2(i, j);
    if (c.x < 0 || c.y < 0 || c.x > 20 || c.y > 16 || ((MAZE[c.y] >> uint(c.x)) & 1u) == 0u) continue;
    vec2 e = abs(q - vec2(c) - 0.5) - 0.5; d = min(d, length(max(e, 0.0)) + min(max(e.x, e.y), 0.0));
  }
  return d * BLOCK;
}
float land(vec2 p, int oct) {
  if (uScene == 1) { // the base: a lake below high mountains
    float far = smoothstep(40.0, 84.0, p.y);
    float h = far * (ridges(p * 0.034 + vec2(3.7, 1.2), oct) * 13.5 - 3.2);
    h += 14.5 * bump(p, vec2(27.0, 94.0), vec2(14.0, 16.0)) * (0.62 + 0.55 * ridges(p * 0.055 + 9.0, min(oct, 8)));
    h += 5.0 * bump(p, vec2(5.0, 104.0), vec2(13.0, 12.0)) * (0.6 + 0.6 * ridges(p * 0.06 + 5.0, min(oct, 8)));
    h += 3.0 * smoothstep(24.0, 50.0, p.y) * fbm(p * 0.085 + 4.0) + 1.5 * bump(p, vec2(-24.0, 44.0), vec2(16.0, 9.0));
    float shore = 2.0 * bump(p, vec2(9.4, 17.8), vec2(5.4, 3.2)) + 1.5 * bump(p, vec2(17.0, 14.0), vec2(5.5, 6.0)) + 1.15 * bump(p, vec2(-19.0, 27.0), vec2(9.0, 4.0));
    return h + shore + 0.42 * (fbm(p * 0.55) - 0.5) * smoothstep(0.0, 0.8, shore) - 0.55;
  }
  if (uScene == 2) { // foundations: a grassy hill, soft ranges behind
    float h = 3.1 * bump(p, vec2(4.4, 20.0), vec2(9.0, 7.0)) + 1.6 * bump(p, vec2(-13.0, 26.0), vec2(9.0, 7.0));
    h += 0.5 * (fbm(p * 0.22) - 0.4) + 0.12 * (fbm(p * 1.4) - 0.5);
    h = mix(h, spot.y, smoothstep(5.6, 3.6, length((p - spot.xz) * vec2(0.86, 1.25))));
    return h + smoothstep(46.0, 96.0, p.y) * (ridges(p * 0.024 + vec2(8.0, 3.0), oct) * 11.0 - 1.0) + 2.2 * smoothstep(30.0, 60.0, p.y) * fbm(p * 0.06 + 2.0) - 0.4;
  }
  if (uScene == 3) { // learning: one round hill with a path to the top
    float h = 4.3 * bump(p, vec2(4.6, 21.0), vec2(8.6, 7.4)) + 1.5 * bump(p, vec2(-12.0, 30.0), vec2(10.0, 8.0)) + 0.35 * (fbm(p * 0.2 + 3.0) - 0.4);
    return h + 3.4 * smoothstep(34.0, 78.0, p.y) * fbm(p * 0.045 + 6.0) + smoothstep(60.0, 110.0, p.y) * (ridges(p * 0.022 + 4.0, oct) * 9.0 - 1.5) - 0.3;
  }
  if (uScene == 4) { // modelling: a peak above perfectly still water
    float h = smoothstep(52.0, 92.0, p.y) * (ridges(p * 0.031 + vec2(12.3, 7.1), oct) * 9.5 - 3.0);
    h += 13.2 * bump(p, vec2(17.0, 100.0), vec2(15.0, 16.0)) * (0.58 + 0.6 * ridges(p * 0.05 + 21.0, min(oct, 8)));
    h += 3.6 * bump(p, vec2(-22.0, 100.0), vec2(15.0, 13.0)) * (0.6 + 0.6 * ridges(p * 0.055 + 12.0, min(oct, 8)));
    h += 2.6 * smoothstep(46.0, 64.0, p.y) * fbm(p * 0.09 + 1.0);
    return h - 1.1 + 1.4 * bump(p, vec2(26.0, 38.0), vec2(9.0, 6.0));
  }
  if (uScene == 5) { // systems: two valley sides, far apart
    float side = smoothstep(16.0, 46.0, abs(p.x - 4.0 - 0.10 * p.y)) * 9.5 + 1.0 * fbm(p * 0.12);
    return side * smoothstep(8.0, 30.0, p.y) - 7.0 + smoothstep(66.0, 112.0, p.y) * ((ridges(p * 0.027 + vec2(5.0, 14.0), oct) * 9.5 + 11.0 * bump(p, vec2(34.0, 104.0), vec2(17.0, 16.0)) * (0.6 + 0.6 * ridges(p * 0.055 + 3.0, min(oct, 8)))) - 0.5) + 0.5 * (fbm(p * 0.5) - 0.5);
  }
  if (uScene == 6) { // decisions: a headland above the sea
    float edge = p.x - 3.2 - 0.9 * (p.y - 19.0) * 0.12 + 2.2 * (fbm(p * 0.30 + 7.0) - 0.5) + 0.7 * (fbm(p * 1.3) - 0.5);
    float top = 3.0 + 0.10 * (p.x - 6.0) + 0.5 * (fbm(p * 0.25) - 0.5);
    float head = mix(-1.2, top, smoothstep(-0.15, 1.25, edge) * 0.62 + smoothstep(-1.8, 2.9, edge) * 0.38);
    head = mix(-1.2, head, smoothstep(33.0, 27.0, p.y + 1.4 * fbm(p * 0.4)));
    float rocks = 1.5 * bump(p, vec2(0.2, 17.0), vec2(1.3, 0.9)) + 1.25 * bump(p, vec2(-1.9, 19.6), vec2(0.8, 0.7)) + 1.35 * bump(p, vec2(2.0, 14.6), vec2(1.1, 0.7));
    float far = smoothstep(84.0, 100.0, p.y) * smoothstep(4.0, -26.0, p.x) * (ridges(p * 0.03 + 2.0, min(oct, 7)) * 8.0 + 0.6);
    return max(max(head, rocks * (0.75 + 0.6 * fbm(p * 1.8)) - 1.0), far - 1.2);
  }
  if (uScene == 7) { // uncertainty: low hills in the morning mist
    float h = 2.4 * fbm(p * 0.075 + 11.0) + 2.3 * bump(p, vec2(-13.0, 34.0), vec2(9.0, 6.0)) + 1.9 * bump(p, vec2(15.0, 40.0), vec2(11.0, 6.0));
    return h + 4.0 * smoothstep(42.0, 80.0, p.y) * fbm(p * 0.05 + 3.0) + smoothstep(66.0, 112.0, p.y) * (ridges(p * 0.025 + vec2(2.0, 9.0), oct) * 10.0 - 1.0) - 1.0;
  }
  if (uScene == 8) { // quant puzzles: a garden on a slope, mountains behind
    float h = 24.0 * smoothstep(8.0, 76.0, p.y) + 0.5 * (fbm(p * 0.16 + 5.0) - 0.5) * smoothstep(1.0, -3.0, garden(p));
    return h + smoothstep(88.0, 124.0, p.y) * (ridges(p * 0.024 + vec2(6.0, 3.0), min(oct, 9)) * 17.0 - 3.0);
  }
  return 0.0;
}
float landLow(vec2 p) { return land(p, 5); }

// ------------------------------------------------------------------ things standing on it
float pine(vec3 p, float s) {
  p /= s;
  float y = p.y / 1.25, r = length(p.xz);
  if (r > 0.9 || y > 1.5) return max(r - 0.35, p.y - 1.3) * s;
  float a = atan(p.z, p.x), tier = fract(y * 7.5 + 0.12 * sin(a * 3.0));
  float w = 0.32 * pow(max(0.0, 1.0 - y), 0.85) * (0.52 + 0.48 * (1.0 - tier)) * (0.88 + 0.12 * sin(a * 7.0 + floor(y * 7.5) * 2.4));
  float d = max(max(r - w, 0.13 - p.y), p.y - 1.25) * 0.5;
  return min(d, cyl(p - vec3(0, 0.1, 0), 0.03, 0.14)) * s;
}
float forest(vec3 p, float cell, float size, float seed) {
  vec2 id = floor(p.xz / cell); float d = 1e5;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j), r = hash2(c + seed);
    vec2 q = (c + 0.5 + (r - 0.5) * 0.75) * cell;
    float dens = smoothstep(0.42, 0.62, fbm(q * 0.16 + seed));
    if (r.x * 0.9 > dens) continue;
    float h = landLow(q);
    if (uScene == 8) { if (garden(q) > -2.2 || (abs(q.x - GATE) < 7.5 && q.y < CORNER.y)) continue; }
    else if (h < 0.12 || h > 7.0 || length(q - spot.xz) < 2.6) continue;
    else if (q.y < spot.z + 1.0 && abs(q.x - spot.x * q.y / spot.z) < 3.0) continue;   // keep the view of the station open
    float s = size * (0.65 + 0.75 * r.y);
    d = min(d, pine(p - vec3(q.x, h - 0.05, q.y), s));
  }
  return d;
}

Hit things(vec3 p) {
  Hit h = Hit(1e5, 0.0);
  if (uScene == 1) {
    vec3 q = p - spot;
    if (length(q) < 5.0) {
      q.xz = mat2(0.94, 0.34, -0.34, 0.94) * q.xz;
      vec3 a = q - vec3(0.55, 0, 0);
      float dome = max(length(a - vec3(0, 0.78, 0)) - 0.80, -(a.y - 0.78));
      vec3 s = a - vec3(0, 0.78, 0); s.xz = mat2(0.80, 0.60, -0.60, 0.80) * s.xz;
      dome = max(dome, -box(s - vec3(-0.5, 0.42, 0), vec3(0.62, 0.52, 0.115)));
      h = near(h, cyl(a - vec3(0, 0.30, 0), 0.76, 0.50), 2.0);
      h = near(h, cyl(a - vec3(0, 0.80, 0), 0.84, 0.045), 3.0);
      h = near(h, dome, 2.0);
      h = near(h, max(length(a - vec3(0, 0.78, 0)) - 0.70, -(a.y - 0.78)), 3.0);
      vec3 b = q - vec3(-1.05, 0, 0.05);
      h = near(h, box(b - vec3(0, 0.12, 0), vec3(0.92, 0.42, 0.46)), 2.0);
      h = near(h, roof(b - vec3(0, 0.52, 0), vec3(1.02, 0.36, 0.60)), 3.0);
      h = near(h, box(b - vec3(-0.42, 0.24, -0.46), vec3(0.17, 0.13, 0.03)), 4.0);
      h = near(h, box(b - vec3(0.12, 0.24, -0.46), vec3(0.17, 0.13, 0.03)), 4.0);
      h = near(h, box(b - vec3(0.60, 0.10, -0.46), vec3(0.11, 0.26, 0.03)), 3.0);
      h = near(h, box(b - vec3(0.5, 0.85, 0.15), vec3(0.075, 0.24, 0.075)), 3.0);
      h = near(h, cyl(q - vec3(-2.35, 0.75, 0.3), 0.022, 1.0), 3.0);
      h = near(h, box(a - vec3(0.0, 0.18, -0.76), vec3(0.10, 0.16, 0.04)), 4.0);
    } else h.d = min(h.d, length(q) - 4.6);
    vec3 w = p - vec3(5.35, land(vec2(5.35, 14.7), 9), 14.7);
    if (length(w) < 1.5) {
      float d = seg(w, vec3(-0.045, 0.0, 0), vec3(-0.02, 0.22, 0), 0.026);
      d = min(d, seg(w, vec3(0.045, 0.0, 0.03), vec3(0.02, 0.22, 0), 0.026));
      d = min(d, max(taper(w - vec3(0, 0.19, 0), 0.085, 0.055, 0.22), -1.0));
      d = min(d, length(w - vec3(0, 0.47, 0)) - 0.045);
      h = near(h, d, 1.3);
    } else h.d = min(h.d, length(w) - 1.2);
    if (p.y < 9.0 && p.z < 62.0) h = near(h, forest(p, 0.95, 1.0, 3.0), 1.0);
    if (p.z < 14.0 && p.x > 3.0) {
      vec2 k[4] = vec2[4](vec2(5.75, 9.4), vec2(6.9, 11.0), vec2(6.55, 9.0), vec2(8.3, 12.4));
      float s[4] = float[4](2.7, 2.2, 3.4, 2.0);
      for (int i = 0; i < 4; i++) h = near(h, pine(p - vec3(k[i].x, landLow(k[i]) - 0.1, k[i].y), s[i]), 1.0);
    }
  }
  if (uScene == 2) {
    vec3 q = p - spot; q.xz = mat2(0.90, 0.44, -0.44, 0.90) * q.xz;
    if (length(q) < 9.0) {
      h = near(h, box(q - vec3(0, -0.42, 0), vec3(3.62, 0.46, 1.82)), 5.0); // its base, sunk into the hill
      for (int i = 0; i < 3; i++) { float k = float(i); h = near(h, box(q - vec3(0, 0.07 + 0.16 * k, 0), vec3(3.55 - 0.22 * k, 0.09, 1.75 - 0.22 * k)), 5.0); }
      float tall[6] = float[6](2.55, 2.55, 2.55, 2.55, 1.55, 0.85);
      for (int i = 0; i < 6; i++) {
        vec3 c = q - vec3(-2.6 + 1.04 * float(i), 0.48, -0.95);
        float a = atan(c.z, c.x), H = tall[i], cut = H < 2.0 ? H + 0.12 * sin(c.x * 11.0) + 0.10 * c.z * 5.0 : H;
        float d = max(taper(c, 0.235 + 0.010 * cos(a * 16.0), 0.185 + 0.008 * cos(a * 16.0), 2.55), c.y - cut);
        h = near(h, d, 2.0);
        h = near(h, cyl(c - vec3(0, 0.03, 0), 0.29, 0.05), 2.0);
        if (H > 2.0) { h = near(h, cyl(c - vec3(0, 2.52, 0), 0.25, 0.05), 2.0); h = near(h, box(c - vec3(0, 2.62, 0), vec3(0.29, 0.055, 0.29)), 2.0); }
      }
      for (int i = 0; i < 3; i++) { vec3 c = q - vec3(-2.6 + 1.04 * float(i), 0.48, 0.95); h = near(h, taper(c, 0.235, 0.185, 2.55), 2.0); h = near(h, box(c - vec3(0, 2.62, 0), vec3(0.29, 0.055, 0.29)), 2.0); }
      h = near(h, box(q - vec3(-1.04, 3.31, -0.95), vec3(1.92, 0.155, 0.27)), 2.0);
      h = near(h, box(q - vec3(-1.18, 3.54, -0.95), vec3(1.80, 0.075, 0.34)), 2.0);
      vec3 e = q - vec3(2.75, 0.74, 0.15); e.xy = mat2(0.35, 0.94, -0.94, 0.35) * e.xy; h = near(h, cyl(e, 0.23, 0.55), 2.0);
      vec3 g = q - vec3(3.9, landLow(vec2(7.45, 15.93)) - spot.y + 0.17, -1.5); g.xy = mat2(0.1, 0.995, -0.995, 0.1) * g.xy; h = near(h, cyl(g, 0.23, 0.42), 2.0);
    } else h.d = min(h.d, length(q) - 8.5);
    vec2 k[5] = vec2[5](vec2(9.3, 19.5), vec2(10.2, 21.0), vec2(11.4, 20.2), vec2(0.0, 24.5), vec2(-0.9, 25.6));
    float s[5] = float[5](3.1, 2.5, 3.5, 2.3, 2.8);
    for (int i = 0; i < 5; i++) { // cypresses
      vec3 c = p - vec3(k[i].x, landLow(k[i]), k[i].y); float y = clamp(c.y / s[i], 0.0, 1.0);
      float w = 0.33 * sin(3.1416 * pow(y, 0.62)) * (0.9 + 0.22 * noise3(c * 6.0)) + 0.02;
      h = near(h, max(length(c.xz) - w, c.y - s[i]) * 0.6, 1.0);
    }
    if (p.y < 6.0 && p.z > 28.0 && p.z < 70.0) h = near(h, forest(p, 1.5, 1.5, 8.0), 1.0);
  }
  if (uScene == 3) {
    vec3 q = p - spot;
    if (length(q - vec3(0, 2.2, 0)) < 4.4) {
      float d = seg(q, vec3(0, -0.2, 0), vec3(0.06, 1.05, 0), 0.17 - 0.05 * clamp(q.y, 0.0, 1.0));
      d = min(d, seg(q, vec3(0.05, 0.9, 0), vec3(-0.75, 1.95, 0.1), 0.075)); d = min(d, seg(q, vec3(0.05, 0.95, 0), vec3(0.85, 1.9, -0.1), 0.075));
      d = min(d, seg(q, vec3(0.05, 1.0, 0), vec3(0.05, 2.2, 0.2), 0.08));
      h = near(h, d, 3.0);
      vec4 b[8] = vec4[8](vec4(-1.15, 2.05, 0.1, 0.80), vec4(1.2, 2.05, 0, 0.84), vec4(0, 2.35, -0.35, 0.95), vec4(-0.62, 2.80, 0.1, 0.80), vec4(0.70, 2.82, 0.1, 0.82), vec4(0.05, 3.22, 0, 0.74), vec4(-1.75, 1.88, 0, 0.44), vec4(1.85, 1.86, 0.1, 0.46));
      float f = 1e5; for (int i = 0; i < 8; i++) { float e = length((q - b[i].xyz) * vec3(1, 1.18, 1)) - b[i].w; float k = clamp(0.5 + 0.5 * (f - e) / 0.16, 0.0, 1.0); f = mix(f, e, k) - 0.16 * k * (1.0 - k); }
      f += 0.30 * (noise3(q * 3.1) - 0.5) + 0.17 * (noise3(q * 7.3) - 0.5) + 0.09 * (noise3(q * 16.0) - 0.5);
      h = near(h, f * 0.6, 6.0);
    } else h.d = min(h.d, length(q - vec3(0, 2.2, 0)) - 4.0);
    vec2 w = vec2(2.35, 15.9); vec3 c = p - vec3(w.x, land(w, 8), w.y);
    if (length(c) < 1.2) {
      float d = seg(c, vec3(-0.05, 0, 0.03), vec3(0, 0.2, 0), 0.025); d = min(d, seg(c, vec3(0.06, 0.01, -0.03), vec3(0, 0.2, 0), 0.025));
      d = min(d, taper(c - vec3(0, 0.17, 0), 0.08, 0.055, 0.22)); d = min(d, length(c - vec3(0.01, 0.45, 0)) - 0.044); d = min(d, box(c - vec3(-0.075, 0.30, 0), vec3(0.03, 0.07, 0.05)));
      h = near(h, d, 1.3);
    } else h.d = min(h.d, length(c) - 0.9);
    if (p.y < 6.0 && p.z > 34.0 && p.z < 76.0) h = near(h, forest(p, 1.6, 1.6, 5.0), 1.0);
  }
  if (uScene == 4) {
    vec3 q = p - vec3(-4.1, 0.0, 19.0);
    if (length(q) < 5.0) { // a small sailing boat
      vec3 b = q; b.y -= 0.10 + 0.075 * b.x * b.x; float w = 0.30 * (1.0 - pow(abs(b.x) / 1.12, 2.2)) * (0.65 + b.y * 1.6);
      h = near(h, max(max(abs(b.z) - max(w, 0.0), abs(b.y) - 0.17), max(b.x - 1.06 - 1.1 * b.y, -b.x - 1.0 - 0.35 * b.y)) * 0.55, 3.0);
      h = near(h, seg(q, vec3(0.1, 0.2, 0), vec3(0.1, 2.75, 0), 0.022), 3.0);
      float s1 = max(max(max(q.x - 0.06, 0.42 - q.y), dot(vec2(-(q.x - 0.06), q.y - 2.65), normalize(vec2(2.2, 1.02)))), abs(q.z + 0.05 * q.x) - 0.012);
      float s2 = max(max(max(0.15 - q.x, 0.45 - q.y), dot(vec2(q.x - 0.15, q.y - 2.35), normalize(vec2(1.9, 0.86)))), abs(q.z) - 0.012);
      h = near(h, s1 * 0.8, 7.0); h = near(h, s2 * 0.8, 7.1);
    } else h.d = min(h.d, length(q) - 4.6);
    if (p.y < 5.0 && p.z > 30.0 && p.z < 72.0) h = near(h, forest(p, 1.25, 1.35, 6.0), 1.0);
  }
  if (uScene == 5) { // the viaduct runs away from us to the right, with a train on it
    vec3 q = p - vec3(3.0, 0.0, 30.0); q.xz = mat2(0.90, -0.44, 0.44, 0.90) * q.xz;
    if (abs(q.z) < 2.5 && abs(q.x) < 46.0) {
      float P = 4.2, x = mod(q.x, P) - 0.5 * P;
      float wall = max(abs(q.z) - 0.62, max(q.y - 2.35, -9.0 - q.y));
      float arch = 1e5; // the neighbours too, or shadows go wrong where one arch meets the next
      for (int i = -1; i <= 1; i++) { float a = x + float(i) * P; arch = min(arch, min(length(vec2(a, q.y - 0.35)) - 1.55, max(abs(a) - 1.55, q.y - 0.35))); }
      float d = max(wall, -arch);
      h = near(h, d, 2.0);
      h = near(h, box(vec3(x, q.y - 2.44, q.z), vec3(3.0, 0.09, 0.78)), 2.0);
      h = near(h, box(vec3(x, q.y - 2.66, abs(q.z) - 0.72), vec3(3.0, 0.15, 0.05)), 2.0);
      float tx = q.x + 3.0; // carriages
      if (tx > -9.6 && tx < 3.4) { float c = mod(tx + 9.6, 2.6) - 1.3; h = near(h, box(vec3(c, q.y - 3.05, q.z), vec3(1.2, 0.36, 0.36)) - 0.05, 3.1); h = near(h, box(vec3(mod(c + 1.2, 0.48) - 0.24, q.y - 3.12, q.z), vec3(0.13, 0.12, 0.43)), abs(c) < 1.1 ? 4.0 : 3.1); }
      vec3 e = q - vec3(1.6, 3.0, 0); vec3 f = e.yxz; h = near(h, cyl(f, 0.33, 1.0), 3.0); h = near(h, box(e - vec3(-0.75, 0.22, 0), vec3(0.42, 0.50, 0.40)), 3.0); h = near(h, cyl(e - vec3(0.68, 0.45, 0), 0.10, 0.24), 3.0);
    } else h.d = min(h.d, max(abs(q.z) - 2.2, abs(q.x) - 45.0));
    if (p.y < 5.0 && p.z > 16.0 && p.z < 70.0) h = near(h, forest(p, 1.3, 1.35, 11.0), 1.0);
  }
  if (uScene == 6) {
    vec3 q = p - spot;
    if (length(q - vec3(0, 2.0, 0)) < 6.0) {
      h = near(h, taper(q, 0.56, 0.35, 3.0), 2.0);
      h = near(h, max(taper(q, 0.585, 0.365, 3.0), abs(q.y - 1.55) - 0.30), 3.1);
      h = near(h, cyl(q - vec3(0, 3.05, 0), 0.52, 0.055), 3.0);
      float a = atan(q.z, q.x); vec3 g = q - vec3(0, 3.22, 0);
      h = near(h, max(abs(length(g.xz) - 0.49) - 0.012, abs(g.y - 0.12) - 0.012), 3.0);
      h = near(h, cyl(q - vec3(0, 3.38, 0), 0.21, 0.27), 8.0);
      h = near(h, max(abs(length(q.xz) - 0.27) - 0.02, max(abs(q.y - 3.38) - 0.28, 0.02 - abs(sin(a * 4.0)) * 0.0 - 1.0)) + step(0.12, abs(sin(a * 4.0))) * 0.06, 3.0);
      h = near(h, max(length(q - vec3(0, 3.62, 0)) - 0.35, 3.64 - q.y), 3.1); h = near(h, length(q - vec3(0, 4.03, 0)) - 0.055, 3.0);
      h = near(h, box(q - vec3(-0.05, 1.05, -0.5), vec3(0.07, 0.13, 0.12)), 3.0); h = near(h, box(q - vec3(0.02, 2.25, -0.42), vec3(0.06, 0.11, 0.10)), 3.0);
      vec3 b = q - vec3(1.75, 0.0, 0.15); b.xz = mat2(0.97, 0.24, -0.24, 0.97) * b.xz;
      h = near(h, box(b - vec3(0, 0.22, 0), vec3(0.98, 0.44, 0.52)), 2.0); h = near(h, roof(b - vec3(0, 0.64, 0), vec3(1.10, 0.50, 0.68)), 3.0); h = near(h, box(b - vec3(0.55, 1.10, 0.05), vec3(0.09, 0.22, 0.09)), 2.0);
      h = near(h, box(b - vec3(-0.45, 0.32, -0.52), vec3(0.15, 0.14, 0.03)), 4.0); h = near(h, box(b - vec3(0.45, 0.32, -0.52), vec3(0.15, 0.14, 0.03)), 4.0); h = near(h, box(b - vec3(0.0, 0.18, -0.52), vec3(0.11, 0.26, 0.03)), 3.0);
      float fx = mod(q.x + 0.2, 0.42) - 0.21; vec2 fp = vec2(q.x, -1.7); // a fence along the cliff
      if (q.x > -1.4 && q.x < 5.0) { float gy = land(p.xz, 7); h = near(h, box(vec3(fx, p.y - gy - 0.16, q.z + 1.55), vec3(0.018, 0.18, 0.018)), 3.0); h = near(h, max(abs(p.y - gy - 0.26) - 0.012, abs(q.z + 1.55) - 0.012), 3.0); }
    } else h.d = min(h.d, length(q - vec3(0, 2.0, 0)) - 5.5);
    vec3 b = p - vec3(-13.0, 0.0, 52.0); // a sail far out
    if (length(b) < 5.0) {
      h = near(h, max(max(abs(b.z) - 0.25, abs(b.y - 0.1) - 0.2), max(b.x - 1.05 - 0.9 * b.y, -b.x - 0.95 - 0.3 * b.y)) * 0.6, 3.0);
      float s1 = max(max(b.x - 0.05, 0.42 - b.y), dot(vec2(-(b.x - 0.05), b.y - 3.4), normalize(vec2(2.95, 1.1))));
      float s2 = max(max(0.16 - b.x, 0.46 - b.y), dot(vec2(b.x - 0.16, b.y - 3.0), normalize(vec2(2.5, 0.95))));
      h = near(h, max(min(s1, s2), abs(b.z) - 0.02) * 0.8, 7.0);
    } else h.d = min(h.d, length(b) - 4.6);
  }
  if (uScene == 7) { // balloons
    vec4 at[6] = vec4[6](vec4(5.9, 10.4, 24.0, 3.0), vec4(0.2, 16.4, 44.0, 3.2), vec4(22.4, 20.6, 52.0, 3.2), vec4(3.0, 11.6, 70.0, 3.2), vec4(-13.0, 14.6, 60.0, 3.1), vec4(38.0, 14.6, 90.0, 3.2));
    vec2 paint[6] = vec2[6](vec2(0.1, 0.0), vec2(0.2, 0.4), vec2(0.4, 0.0), vec2(0.1, 0.2), vec2(0.3, 0.0), vec2(0.2, 0.1));
    for (int i = 0; i < 6; i++) {
      vec3 q = p - at[i].xyz; float r = at[i].w;
      if (length(q + vec3(0, 0.5 * r, 0)) > 2.0 * r) { h.d = min(h.d, length(q + vec3(0, 0.5 * r, 0)) - 1.8 * r); continue; }
      float a = atan(q.z, q.x) / 6.28318 + 0.03 * float(i), gore = fract(a * 16.0), low = clamp((-q.y / r - 0.30) / 1.05, 0.0, 1.0);
      float wide = r * (1.0 + 0.016 * sin(3.14159 * gore)), d = length(q) - wide;
      d = min(d, max(length(q.xz) - wide * mix(0.955, 0.15, low * low * (2.2 - 1.2 * low)), max(q.y + 0.30 * r, -q.y - 1.35 * r)) * 0.72);
      bool band = abs(q.y / r - 0.02) < 0.13;
      h = near(h, d, 2.0 + (band ? paint[i].y == 0.0 ? 0.2 : 0.0 : mod(floor(a * 16.0), 2.0) < 0.5 ? paint[i].x : paint[i].y));
      vec3 b = q + vec3(0, 1.80 * r, 0);
      h = near(h, box(b, vec3(0.15, 0.13, 0.15) * r) - 0.01 * r, 3.0);
      b.xz = abs(b.xz); h = near(h, seg(b, vec3(0.13, 0.13, 0.13) * r, vec3(0.10, 0.46, 0.10) * r, 0.010 * r), 3.0);
    }
    if (p.y < 8.0 && p.z > 22.0 && p.z < 74.0) h = near(h, forest(p, 1.7, 1.5, 21.0), 1.0);
  }
  if (uScene == 8) {
    float g = p.y - land(p.xz, 6), in2 = garden(p.xz);
    if (in2 > -1.2 && g < 2.2) { float e = max(hedge(p.xz), g - 0.92) + 0.10 * (noise3(p * 4.0) - 0.5); h = near(h, e * 0.62, 6.0); }
    vec3 q = p - spot;
    if (length(q - vec3(0, 1.4, 0)) < 3.4) { // the little temple in the middle
      h = near(h, cyl(q - vec3(0, 0.12, 0), 1.45, 0.22), 2.0);
      float a = mod(atan(q.z, q.x) + 0.5236, 1.0472) - 0.5236; vec2 c = length(q.xz) * vec2(cos(a), sin(a));
      h = near(h, max(length(c - vec2(1.12, 0)) - 0.10, abs(q.y - 1.15) - 0.95), 2.0);
      h = near(h, cyl(q - vec3(0, 2.12, 0), 1.36, 0.09), 2.0);
      h = near(h, cone(q - vec3(0, 2.2, 0), 1.55, 1.15) * 0.9, 3.0); h = near(h, length(q - vec3(0, 3.42, 0)) - 0.13, 3.0);
      h = near(h, length(q - vec3(0, 1.0, 0)) - 0.42, 8.0);
    } else h.d = min(h.d, length(q - vec3(0, 1.4, 0)) - 3.0);
    vec2 f = spot.xz + vec2(-2.45, -0.9); vec3 w = p - vec3(f.x, land(f, 6), f.y);
    if (length(w) < 2.6) { // someone who has found the way
      w /= 2.3; float d = seg(w, vec3(-0.05, 0, 0.03), vec3(0, 0.2, 0), 0.03); d = min(d, seg(w, vec3(0.06, 0.01, -0.03), vec3(0, 0.2, 0), 0.03));
      d = min(d, taper(w - vec3(0, 0.17, 0), 0.09, 0.06, 0.24)); d = min(d, length(w - vec3(0.01, 0.47, 0)) - 0.05);
      h = near(h, d * 2.3, 1.3);
    } else h.d = min(h.d, length(w) - 2.0);
    for (int i = 0; i < 2; i++) { // clipped trees on either side of the gate
      vec2 k = vec2(GATE + (i == 0 ? -3.1 : 3.1), 34.4); vec3 c = p - vec3(k.x, land(k, 6), k.y);
      if (length(c.xz) < 2.4) { h = near(h, length(c - vec3(0, 1.75, 0)) - 0.78 + 0.08 * noise3(c * 6.0), 6.0); h = near(h, cyl(c - vec3(0, 0.5, 0), 0.10, 0.6), 3.0); } else h.d = min(h.d, length(c.xz) - 1.6);
    }
    if (p.z > 26.0 && p.z < 84.0) h = near(h, forest(p, 3.0, 2.9, 13.0), 1.0);
  }
  return h;
}

// ------------------------------------------------------------------ marching
bool water() { return uScene == 1 || uScene == 4 || uScene == 6; }

float march(vec3 ro, vec3 rd, float t, float far, out float m) {
  m = -1.0;
  for (int i = 0; i < 520; i++) {
    vec3 p = ro + rd * t;
    float g = p.y - land(p.xz, t < 30.0 ? 9 : 8);
    Hit h = things(p);
    float d = min(g * 0.42, h.d * 0.85);
    if (d < 0.00045 * t) { m = g * 0.42 < h.d * 0.85 ? 0.0 : h.m; return t; }
    t += d;
    if (t > far || p.y > 60.0) break;
  }
  return far;
}
float shade(vec3 ro, vec3 rd, float k) {
  float r = 1.0, t = 0.03;
  for (int i = 0; i < 160; i++) {
    vec3 p = ro + rd * t;
    float d = min(p.y - land(p.xz, 7), things(p).d);
    r = min(r, k * d / t);
    if (r < 0.002 || t > 70.0 || p.y > 45.0) break;
    t += clamp(d * 0.55, 0.02, 2.5);
  }
  return clamp(r, 0.0, 1.0);
}
vec3 normal(vec3 p, float t, float m) {
  float e = max(0.0012 * t, 0.0015);
  if (m < 0.5) { vec2 q = p.xz; return normalize(vec3(land(q - vec2(e, 0), 11) - land(q + vec2(e, 0), 11), 2.0 * e, land(q - vec2(0, e), 11) - land(q + vec2(0, e), 11))); }
  vec2 k = vec2(1, -1); e = 0.002;
  return normalize(k.xyy * things(p + k.xyy * e).d + k.yyx * things(p + k.yyx * e).d + k.yxy * things(p + k.yxy * e).d + k.xxx * things(p + k.xxx * e).d);
}
float occlusion(vec3 p, vec3 n) {
  float a = 0.0, w = 1.0;
  for (int i = 1; i <= 6; i++) { float r = 0.055 * float(i * i); vec3 q = p + n * r; a += w * max(0.0, r - min(q.y - land(q.xz, 7), things(q).d)) / r; w *= 0.72; }
  return clamp(1.0 - 0.42 * a, 0.0, 1.0);
}

/** The path that winds up the hill, 0 to 1. */
float winding(vec2 p) {
  float c = 4.6 + 2.1 * sin((p.y - 21.0) * 0.62) * smoothstep(21.0, 17.0, p.y) - 0.42 * (21.0 - p.y) * 0.6, w = mix(0.11, 0.34, smoothstep(21.0, 11.0, p.y));
  return smoothstep(w, w * 0.6, abs(p.x - c)) * step(p.y, 20.8);
}
/** Gravel: between the hedges, and from the gate down the hill. */
bool wayside(vec2 p) { return garden(p) > 0.0 || (abs(p.x - GATE - 0.9 * sin((p.y - 36.0) * 0.25)) < 0.85 && p.y < 37.0); }

vec3 sun;
/** Light leaving a point: x = brightness, y = glow of its own. */
vec2 light(vec3 p, vec3 rd, float t, float m) {
  if ((m > 3.5 && m < 4.5) || m > 7.5) return vec2(0.92, 1.0);
  if (m > 6.5) return vec2(0.98, 0.0); // the sun shines through a sail
  vec3 n = normal(p, t, m);
  float dif = max(dot(n, sun), 0.0), sh = dif > 0.0 ? shade(p + n * 0.012 * max(1.0, t * 0.05), sun, 18.0) : 0.0;
  float sky = 0.5 + 0.5 * n.y, ao = occlusion(p, n), alb = 0.42;
  if (m < 0.5) {
    float rough = fbm(p.xz * 0.35), high = smoothstep(6.0, 11.5, p.y + 5.0 * (rough - 0.5));
    float snow = high * smoothstep(0.50, 0.74, n.y + 0.22 * (fbm(p.xz * 1.3) - 0.5));
    alb = mix(mix(0.36, 0.24, smoothstep(0.75, 0.55, n.y)), 1.0, snow);
    if (uScene == 8) alb = p.z > 86.0 ? alb : wayside(p.xz) ? 0.96 : 0.44 + 0.30 * (fbm(p.xz * 1.1) - 0.5) + 0.12 * (noise(p.xz * 5.0) - 0.5);
    else if (uScene == 2 || uScene == 3) {
      float g = 0.44 + 0.30 * (fbm(p.xz * 2.2) - 0.5) + 0.16 * (noise(vec2(p.x * 16.0, p.z * 5.0)) - 0.5);
      if (uScene == 3) g = mix(g, 0.98, winding(p.xz));
      alb = mix(g, alb, smoothstep(50.0, 78.0, p.z));
    }
    else if (uScene == 6) { float grass = smoothstep(0.70, 0.86, n.y); alb = mix(0.40 + 0.5 * (fbm(vec2(p.x * 1.2 + p.z, p.y * 5.0)) - 0.5), 0.46 + 0.26 * (fbm(p.xz * 2.6) - 0.5), grass); }
    else if (t < 45.0) alb = mix(alb, 0.40 + 0.35 * (fbm(p.xz * 3.0) - 0.5) + 0.2 * (noise(p.xz * 14.0) - 0.5), 0.85);
  } else if (m < 1.5) alb = 0.17 + 0.05 * noise(p.xz * 9.0);
  else if (m < 2.5) alb = 0.66;
  else if (m < 3.5) alb = 0.20;
  else if (m < 5.5) alb = 0.56;
  else if (m < 6.5) alb = 0.30 + 0.10 * noise3(p * 5.0);
  float bounce = 0.10 * max(0.0, -n.x * 0.5 + 0.5);
  return vec2(alb * (1.25 * dif * sh + 0.30 * sky * ao + bounce * ao), 0.0);
}

/** What a point is made of: 0 rock, 1 snow, 2 grass, 3 pine, 4 water, 5 wall, 6 roof, 7 to 10 the scene's own colors. */
float kind(vec3 p, float t, float m) {
  float paint = floor(fract(m + 0.001) * 10.0 + 0.5);
  if (paint > 0.5) return 6.0 + paint;
  if (m > 0.5) return m < 1.5 ? 3.0 : m < 2.5 ? 5.0 : m < 3.5 ? 6.0 : m < 5.5 ? 5.0 : m < 6.5 ? 7.0 : 5.0;
  vec3 n = normal(p, t, 0.0);
  float rough = fbm(p.xz * 0.35), snow = smoothstep(6.0, 11.5, p.y + 5.0 * (rough - 0.5)) * smoothstep(0.50, 0.74, n.y + 0.22 * (fbm(p.xz * 1.3) - 0.5));
  float bare = snow > 0.5 ? 1.0 : 0.0;
  if (uScene == 3 && winding(p.xz) > 0.5) return 8.0;
  if (uScene == 8) return p.z > 86.0 ? bare : wayside(p.xz) ? 8.0 : 2.0;
  if (uScene == 6) return p.z > 40.0 ? 0.0 : smoothstep(0.70, 0.86, n.y) > 0.5 ? 2.0 : 10.0;
  if (uScene == 1 || uScene == 4) return p.y + 2.4 * (rough - 0.5) < 3.1 ? 2.0 : bare;
  return p.z + 14.0 * (rough - 0.5) < 62.0 ? 2.0 : bare;
}

vec4 render(vec2 px) {
  vec2 uv = (px - 0.5 * uRes) / uRes.y;
  vec3 ro, ta; float zoom;
  if (uScene == 1) { ro = vec3(0.0, 1.85, 0.0); ta = vec3(0.0, 6.05, 20.0); zoom = 1.42; sun = normalize(vec3(-0.78, 0.44, -0.30)); }
  else if (uScene == 2) { ro = vec3(0.0, 1.55, 0.0); ta = vec3(0.0, 4.75, 20.0); zoom = 1.72; sun = normalize(vec3(-0.70, 0.46, -0.52)); }
  else if (uScene == 3) { ro = vec3(0.0, 1.30, 0.0); ta = vec3(0.0, 5.60, 20.0); zoom = 1.62; sun = normalize(vec3(-0.72, 0.52, -0.40)); }
  else if (uScene == 4) { ro = vec3(0.0, 2.30, 0.0); ta = vec3(0.0, 4.15, 20.0); zoom = 1.50; sun = normalize(vec3(-0.80, 0.42, -0.28)); }
  else if (uScene == 5) { ro = vec3(0.0, 4.60, 0.0); ta = vec3(0.0, 7.10, 20.0); zoom = 1.58; sun = normalize(vec3(-0.62, 0.50, -0.58)); }
  else if (uScene == 6) { ro = vec3(0.0, 2.10, 0.0); ta = vec3(0.0, 5.20, 20.0); zoom = 1.62; sun = normalize(vec3(-0.74, 0.46, -0.42)); }
  else if (uScene == 7) { ro = vec3(0.0, 6.00, 0.0); ta = vec3(0.0, 9.20, 20.0); zoom = 1.50; sun = normalize(vec3(-0.70, 0.48, -0.52)); }
  else if (uScene == 8) { ro = vec3(0.0, 18.0, 0.0); ta = vec3(0.0, 19.4, 20.0); zoom = 1.05; sun = normalize(vec3(-0.72, 0.58, -0.38)); }
  vec3 f = normalize(ta - ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r), rd = normalize(uv.x * r + uv.y * u + zoom * f);
  float far = 170.0, m, t = march(ro, rd, 0.4, far, m);
  float tw = water() && rd.y < 0.0 ? ro.y / -rd.y : 1e5;
  float lum = 1.0, glow = 0.0, mask = 0.0, depth = 1.0;
  if (uPass == 1) return vec4(tw < t && tw < far ? 4.0 : t < far ? kind(ro + rd * t, t, m) : 15.0, 0, 0, 0) / 15.0;
  if (tw < t && tw < far) { // still water: a reflection, broken up by ripples
    vec3 p = ro + rd * tw;
    float rip = (fbm(vec2(p.x * 0.9, p.z * 4.2)) - 0.48) * 0.085 + (noise(vec2(p.x * 3.0, p.z * 16.0)) - 0.5) * 0.02;
    vec3 n = normalize(vec3(rip * 0.35, 1.0, rip)), rr = reflect(rd, n); rr.y = abs(rr.y) + 0.002; rr = normalize(rr);
    float m2, t2 = march(p + vec3(0, 0.02, 0), rr, 0.05, far, m2), fres = 0.35 + 0.6 * pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
    vec2 c = vec2(0.93, 0.0);
    if (t2 < far) { c = light(p + rr * t2, rr, tw + t2, m2); c.x = mix(sqrt(c.x), 0.94, 1.0 - exp(-t2 * 0.0085)); }
    lum = mix(uScene == 4 ? 0.70 : 0.30, c.x, fres) * (uScene == 4 ? 0.97 : 0.93); glow = c.y * 0.75; mask = 1.0; depth = tw / far;
    lum = mix(lum, 0.93, 1.0 - exp(-tw * 0.004));
  } else if (t < far) {
    vec3 p = ro + rd * t;
    vec2 c = light(p, rd, t, m);
    lum = mix(sqrt(c.x), 0.95, 1.0 - exp(-pow(t * (uScene == 4 ? 0.0080 : 0.0112), 1.7))); glow = c.y; mask = 1.0; depth = t / far;
    if (uScene == 7) lum = mix(lum, 1.0, smoothstep(2.6, -0.4, p.y + 1.8 * (fbm(p.xz * 0.10) - 0.5)) * 0.92);
    if (uScene == 5) lum = mix(lum, 1.0, smoothstep(1.2, -4.6, p.y + 1.6 * (fbm(p.xz * 0.11) - 0.5)) * 0.97);
  }
  return vec4(lum, glow, mask, depth);
}

void main() {
  vec4 c = vec4(0);
  if (uScene == 1) spot = vec3(7.9, 1.62, 17.4);
  if (uScene == 2) spot = vec3(4.6, 2.75, 19.0);
  if (uScene == 3) spot = vec3(4.6, 0.0, 20.8);
  if (uScene == 6) spot = vec3(6.1, 0.0, 19.6);
  if (uScene == 8) spot = vec3(CORNER.x + 10.5 * BLOCK, 0.0, CORNER.y + 8.5 * BLOCK);
  if (uScene != 2) spot.y = land(spot.xz, 9) + 0.02;
  for (int j = 0; j < uAA; j++) for (int i = 0; i < uAA; i++) c += render(gl_FragCoord.xy + (vec2(i, j) + 0.5) / float(uAA) - 0.5);
  c /= float(uAA * uAA);
  // r brightness, g glow, b coverage (land and water), a opaque
  o = vec4(clamp(c.x, 0.0, 1.0), c.y, c.z, 1.0);
}
