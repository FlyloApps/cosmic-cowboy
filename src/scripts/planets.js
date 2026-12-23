// Draws space on one full-screen canvas: engraved planets, stars, star dust and shooting stars.
//
// Every planet is an empty .world element in the HTML. CSS decides where it sits and how big it
// is, and this file reads that box and draws a planet there. Shading is done the way an old print
// does it: thin lines that get thicker toward the light, never a smooth gradient.

const MAX_BODIES = 16
const MAX_CLEAR = 10
const KINDS = { gas: 0, ember: 1, record: 2, layers: 3, moon: 4, moons: 5 }

const VERTEX = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 R;          // canvas size
uniform float T, D, S;   // time, device pixels per CSS pixel, scroll position
uniform vec3 L;          // direction to the light
uniform vec4 B[${MAX_BODIES}];  // x, y, radius, kind
uniform vec4 C[${MAX_BODIES}];  // spin, tilt, seed, line spacing
uniform int N;
uniform vec4 K[${MAX_CLEAR}];   // boxes around text, kept calm so words stay easy to read
uniform vec4 M;          // shooting star: head, tail
uniform float MA;        // its brightness
out vec4 o;

const vec3 NIGHT = vec3(.067, .047, .055);
const vec3 BONE  = vec3(.97, .93, .89);
const vec3 SAND  = vec3(.70, .60, .51);
const vec3 EMBER = vec3(.80, .45, .29);
const vec3 LILAC = vec3(.55, .46, .66);
const vec3 SLATE = vec3(.45, .57, .64);
const vec3 ROSE  = vec3(.67, .39, .42);

float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h3(vec3 p) { p = fract(p * .3183099 + .1) * 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// One engraved line per whole number of f. w is how much of the gap the line fills, a is one pixel.
float ink(float f, float w, float a) {
  float d = abs(fract(f) - .5) * 2.;
  float c = smoothstep(1. - w - a, 1. - w + a, d);
  return mix(c, w, smoothstep(.45, 1.1, a)) * smoothstep(0., .07, w);
}

vec4 over(vec4 top, vec4 under) { return top + under * (1. - top.a); }

// Craters: nearest of a few random points in 3D cells. Returns a bump to push the light around.
vec2 craters(vec3 q, float scale) {
  vec3 i = floor(q * scale), f = fract(q * scale); float best = 9., size = .3;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(x, y, z), c = i + g;
    vec3 at = g + .2 + .6 * vec3(h3(c), h3(c + 5.3), h3(c + 9.1)) - f;
    float r = .16 + .3 * h3(c + 2.7), d = length(at) / r;
    if (d < best) { best = d; size = r; }
  }
  return vec2(best, size);
}

// The flat disc around a planet: a record for Musimo, orbit lines for Kungfu Kanban.
vec4 disc(vec2 p, float r, int kind, vec4 c, float front) {
  float inc = kind == 2 ? .42 : .36;
  vec2 e = vec2(p.x, p.y / sin(inc));
  float rho = length(e);
  if ((p.y < 0. ? 1. : 0.) != front) return vec4(0.);
  float steep = length(vec2(e.x, e.y / sin(inc))) / max(rho, .001);
  if (kind == 5) {
    float a = 0.;
    for (int i = 0; i < 3; i++) {
      float ro = 1.5 + float(i) * .42;
      a = max(a, 1. - smoothstep(.5, 1.6, abs(rho - ro) * r / steep / (.7 * D)));
    }
    return vec4(SAND, 1.) * a * .32;
  }
  if (rho < 1.32 || rho > 2.62) return vec4(0.);
  float edge = smoothstep(1.32, 1.34, rho) * smoothstep(2.62, 2.6, rho);
  float ang = atan(e.y, e.x);
  // Light catches a record in two opposite wedges. A faint streak turns with it, so you see it spin.
  float sheen = pow(abs(cos(ang - 2.45)), 14.) + .45 * pow(abs(cos(ang - .75)), 26.);
  float streak = n3(vec3(cos(ang + c.x) * 2.2, sin(ang + c.x) * 2.2, rho * 5.));
  float gap = smoothstep(.0, .012, abs(rho - 1.72)) * smoothstep(.0, .012, abs(rho - 2.04)) * smoothstep(.0, .012, abs(rho - 2.35));
  vec3 P = vec3(p, -p.y / tan(inc));
  vec3 l = vec3(rot(c.y) * L.xy, L.z);
  float along = dot(P, l);
  float shade = along < 0. ? smoothstep(.96, 1.06, length(P - l * along)) : 1.;
  float w = (.16 + .3 * streak * streak + .62 * sheen) * shade * gap;
  float a = steep / c.w;
  float cov = ink(rho * r / c.w, clamp(w, 0., .9), a);
  vec3 col = mix(NIGHT * 1.25, mix(LILAC, BONE, sheen * .55) * (.42 + .6 * sheen), cov);
  return vec4(col, 1.) * edge;
}

vec4 body(vec2 P, vec4 b, vec4 c) {
  vec2 p = (P - b.xy) / b.z;
  int kind = int(b.w + .5);
  float d = length(p), px = 1. / b.z;
  float reach = kind == 2 ? 2.7 : kind == 5 ? 2.5 : 1.02;
  if (d > reach) return vec4(0.);

  vec4 res = vec4(0.);
  vec2 pr = rot(c.y) * p;
  if (kind == 2 || kind == 5) res = disc(pr, b.z, kind, c, 0.);

  if (d < 1. + px) {
    float z = sqrt(max(0., 1. - d * d));
    vec3 n = vec3(p, z), q = vec3(pr, z);
    q.xz = rot(c.x) * q.xz;
    float a = 1. / (c.w * max(z, .07));       // how much one pixel covers, in line widths
    float K1 = b.z / c.w;                     // lines per radius
    float lat = asin(clamp(q.y, -1., 1.));
    float tone = .8, f = lat * K1, glow = 0.;
    vec3 tint = SAND, nn = n;

    if (kind == 0) {
      // Gas giant. The lines themselves bend around the weather.
      vec3 s = q * vec3(1.3, 3.6, 1.3) + c.z;
      float w1 = fbm(s), w2 = fbm(s * 2.1 + w1 * 2.);
      vec2 st = vec2(atan(q.x, q.z) * .55, lat + .34) - vec2(.1, 0.);
      float storm = exp(-dot(st * vec2(3.2, 7.), st * vec2(3.2, 7.)));
      float flow = lat + (w1 - .5) * .22 + (w2 - .5) * .09 + storm * .12 * sin(st.x * 9.);
      float band = n3(vec3(flow * 7.5, c.z, 1.));
      float fine = n3(vec3(flow * 24., c.z, 4.));
      tone = .3 + .75 * band + .25 * fine;
      tint = mix(EMBER, SAND, smoothstep(.35, .75, band));
      tint = mix(tint, LILAC, smoothstep(.62, .8, n3(vec3(flow * 4., 8., c.z))) * .8);
      tone += storm * .5; tint = mix(tint, BONE, storm * .35);
      f = flow * K1;
    } else if (kind == 1) {
      // Hot world for IOSpec: a cool crust with heat showing through the cracks.
      vec3 s = q * 2.1 + c.z;
      float w1 = fbm(s), crack = abs(fbm(s * 1.3 + w1 * 1.6) - .47);
      float heat = smoothstep(.052, .0, crack) + .35 * smoothstep(.13, .02, crack);
      tone = .35 + .8 * w1 - .3 * heat;
      tint = mix(SLATE, ROSE, smoothstep(.4, .62, w1));
      f = (lat + (w1 - .5) * .5) * K1;
      glow = heat * (.55 + .45 * n3(vec3(q * 3. + T * .12)));
    } else if (kind == 2) {
      float w1 = fbm(q * vec3(1.2, 3., 1.2) + c.z);
      tone = .45 + .6 * w1; tint = mix(ROSE, SAND, smoothstep(.4, .65, w1));
      f = (lat + (w1 - .5) * .16) * K1;
    } else if (kind == 3) {
      // Cutaway world for DeskNotes: five layers, one for each place a note can sit.
      vec3 dir = vec3(rot(c.y) * vec2(0.), -1.);
      vec3 g = vec3(pr, z);
      mat3 face = mat3(.7071, -.4082, .5774, 0., .8165, .5774, -.7071, -.4082, .5774);
      float sw = c.x;
      g.xz = rot(sw) * g.xz; dir.xz = rot(sw) * dir.xz;
      vec3 u = face * vec3(0.);
      vec3 ax = normalize(vec3(.7071, -.4082, .5774)), ay = normalize(vec3(0., .8165, .5774)), az = normalize(vec3(-.7071, -.4082, .5774));
      vec3 e = vec3(dot(g, ax), dot(g, ay), dot(g, az)) + u;
      vec3 v = vec3(dot(dir, ax), dot(dir, ay), dot(dir, az));
      if (e.x > 0. && e.y > 0. && e.z > 0.) {
        vec3 t = vec3(v.x < 0. ? -e.x / v.x : 9., v.y < 0. ? -e.y / v.y : 9., v.z < 0. ? -e.z / v.z : 9.);
        float m = min(t.x, min(t.y, t.z));
        float rho = length(e + v * m) , at = rho * 5., id = floor(at);
        tint = id < 1. ? BONE : id < 2. ? EMBER : id < 3. ? ROSE : id < 4. ? LILAC : SLATE;
        float wall = m == t.y ? .74 : m == t.x ? .34 : .54;
        float seam = smoothstep(0., .05, fract(at)) * smoothstep(1., .95, fract(at));
        float cov = ink(rho * K1, wall * seam, 1.5 / c.w);
        vec3 col = mix(NIGHT * 1.3, tint * (.45 + .5 * wall), cov);
        float ea = smoothstep(1. + px, 1. - px, d);
        return over(vec4(col, 1.) * ea, res);
      }
      float w1 = fbm(g * 2.4 + c.z);
      tone = .4 + .7 * w1; tint = mix(SLATE, SAND, smoothstep(.5, .7, w1));
      f = (asin(clamp(e.y, -1., 1.)) + (w1 - .5) * .22) * K1;
    } else {
      // Bare rock, for moons and the Kungfu Kanban planet.
      vec2 cr = craters(q + c.z, kind == 5 ? 2.6 : 1.9);
      float w1 = fbm(q * 3. + c.z);
      float rimc = smoothstep(.72, .98, cr.x) * smoothstep(1.3, 1., cr.x), bowl = smoothstep(1., .5, cr.x);
      tone = .5 + .45 * w1 + rimc * .6 - bowl * .34;
      tint = kind == 5 ? mix(SLATE, SAND, smoothstep(.45, .7, w1)) : mix(SAND, LILAC, smoothstep(.45, .7, w1) * .6);
      f = (lat + (w1 - .5) * .12 + bowl * .06) * K1;
    }

    float lit = smoothstep(-.1, .95, dot(nn, L));
    float w = clamp(lit * (.12 + .95 * tone), 0., .93);
    float cov = ink(f, w, a);
    // A second set of lines crosses the first where light fades, like a hand engraver would do.
    float cross = ink((q.x * .8 + q.y * .55) * K1 * .9, clamp((lit - .3) * tone * .55, 0., .4), a);
    cov = max(cov, cross * .6);
    vec3 col = mix(NIGHT + tint * .03, tint * (.32 + .5 * lit), cov);
    col += tint * pow(1. - z, 3.) * smoothstep(-.05, .6, dot(n, L)) * .3;
    col += vec3(.86, .40, .20) * glow * (.2 + .3 * z) * ink(f * 1., .62, a);
    float ea = smoothstep(1. + px, 1. - px, d);
    res = over(vec4(col, 1.) * ea, res);
  }
  if (kind == 2 || kind == 5) res = over(disc(pr, b.z, kind, c, 1.), res);
  return res;
}

float stars(vec2 P, float cell, float seed) {
  vec2 g = floor(P / cell), f = fract(P / cell);
  float h = h1(g + seed);
  if (h > .42) return 0.;
  vec2 at = .15 + .7 * vec2(h1(g + seed + 3.1), h1(g + seed + 7.7));
  float r = mix(.45, 1.35, pow(h1(g + seed + 1.7), 7.)) * D;
  float l = (.3 + .7 * h1(g + seed + 9.)) * (.7 + .3 * sin(T * (.5 + 2. * h) + h * 60.));
  return l * smoothstep(r + .5 * D, r - .3 * D, length((f - at) * cell));
}

void main() {
  vec2 P = gl_FragCoord.xy, U = P / D;
  float calm = 1.;
  for (int i = 0; i < ${MAX_CLEAR}; i++) {
    vec4 k = K[i]; if (k.z <= 0.) continue;
    vec2 q = abs(U - k.xy) - k.zw;
    calm = min(calm, smoothstep(0., 46., length(max(q, 0.)) + min(max(q.x, q.y), 0.)));
  }
  vec3 col = NIGHT;

  // Star dust: tiny printed dots that crowd together along a loose band.
  vec2 W = U - vec2(0., S * .22);
  float cloud = fbm(vec3(W * vec2(.0016, .0021) + W.yx * vec2(.0007, -.0009), 3.));
  float dens = smoothstep(.47, .74, cloud);
  vec2 V = rot(.6) * W / 4.5, g = floor(V), fr = fract(V) - .5 - (vec2(h1(g), h1(g + 4.)) - .5) * .8;
  float dot1 = step(h1(g + 11.), dens * .62) * smoothstep(.27, .1, length(fr));
  col += mix(LILAC, SAND, smoothstep(.55, .75, cloud)) * dot1 * .3 * calm;

  col += BONE * (stars(P - vec2(0., S * .22 * D), 74. * D, 0.) + .8 * stars(P - vec2(0., S * .36 * D), 128. * D, 31.)) * calm;

  if (MA > 0.) {
    vec2 ab = M.zw - M.xy; float t = clamp(dot(U - M.xy, ab) / dot(ab, ab), 0., 1.);
    float dd = length(U - M.xy - ab * t), wide = mix(1.3, .15, t);
    col += mix(BONE, EMBER, t) * smoothstep(wide + .7, wide - .3, dd) * (1. - t) * MA;
  }

  for (int i = 0; i < ${MAX_BODIES}; i++) {
    if (i >= N) break;
    vec4 c = body(P, B[i], C[i]);
    c.rgb = mix(NIGHT * c.a, c.rgb, .3 + .7 * calm);
    col = c.rgb + col * (1. - c.a);
  }
  col += (h1(P + fract(T) * 91.) - .5) * .022;
  o = vec4(col, 1.);
}`

export function createSpace(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null

  const compile = (type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader))
    return shader
  }
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.bindAttribLocation(program, 0, 'a')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const at = Object.fromEntries(
    ['R', 'T', 'D', 'S', 'L', 'B', 'C', 'N', 'K', 'M', 'MA'].map((n) => [
      n,
      gl.getUniformLocation(program, n),
    ]),
  )
  const place = new Float32Array(MAX_BODIES * 4)
  const look = new Float32Array(MAX_BODIES * 4)
  const clear = new Float32Array(MAX_CLEAR * 4)
  let quality = Math.min(devicePixelRatio || 1, 1.75)
  let width = 0
  let height = 0

  function resize() {
    width = innerWidth
    height = innerHeight
    canvas.width = Math.round(width * quality)
    canvas.height = Math.round(height * quality)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  // Bodies are painted back to front, in the order they are given.
  function draw({ time, scroll, light, bodies, texts, meteor }) {
    const shown = bodies
      .filter((b) => b.y + b.r * 2.7 > 0 && b.y - b.r * 2.7 < height)
      .slice(0, MAX_BODIES)
    shown.forEach((b, i) => {
      place.set([b.x * quality, (height - b.y) * quality, b.r * quality, KINDS[b.kind]], i * 4)
      // Bigger planets get slightly wider line spacing, so small ones don't turn to mush.
      look.set([b.spin, b.tilt, b.seed, Math.min(5.4, Math.max(2.6, b.r / 46)) * quality], i * 4)
    })
    clear.fill(0)
    texts.slice(0, MAX_CLEAR).forEach((t, i) => clear.set([t.x, height - t.y, t.w, t.h], i * 4))
    gl.uniform2f(at.R, canvas.width, canvas.height)
    gl.uniform1f(at.T, time)
    gl.uniform1f(at.D, quality)
    gl.uniform1f(at.S, scroll)
    gl.uniform3fv(at.L, light)
    gl.uniform4fv(at.B, place)
    gl.uniform4fv(at.C, look)
    gl.uniform1i(at.N, shown.length)
    gl.uniform4fv(at.K, clear)
    gl.uniform4f(at.M, meteor.x, height - meteor.y, meteor.tx, height - meteor.ty)
    gl.uniform1f(at.MA, meteor.bright)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return {
    draw,
    resize,
    // Called when frames run slow. Draws fewer pixels until it is smooth.
    soften() {
      if (quality <= 0.7) return
      quality *= 0.82
      resize()
    },
  }
}
