// "Ring of destinations": the visitor stands inside a ring of the five hero photos.
// One full-screen fragment shader casts a ray per pixel onto the inside of a cylinder;
// the camera turns (yaw), pulls back inside the ring (back) and widens its view (tx).
// It renders only when something changed.

const VS = `
attribute vec2 aP;
varying vec2 vP;
void main() { vP = aP; gl_Position = vec4(aP, 0.0, 1.0); }`;

const FS = `
precision highp float;
uniform vec2 uRes;
uniform float uYaw, uBack, uTx, uH;
uniform float uA0, uA1, uA2, uA3, uA4;
uniform sampler2D uT0, uT1, uT2, uT3, uT4;
varying vec2 vP;
const float PI = 3.14159265;
const float SEG = 2.0 * PI / 5.0;
const vec3 BG = vec3(0.11, 0.08, 0.05);

vec3 tex(float i, vec2 uv) {
  if (i < 0.5) return texture2D(uT0, uv).rgb;
  if (i < 1.5) return texture2D(uT1, uv).rgb;
  if (i < 2.5) return texture2D(uT2, uv).rgb;
  if (i < 3.5) return texture2D(uT3, uv).rgb;
  return texture2D(uT4, uv).rgb;
}
float aspect(float i) {
  if (i < 0.5) return uA0;
  if (i < 1.5) return uA1;
  if (i < 2.5) return uA2;
  if (i < 3.5) return uA3;
  return uA4;
}

void main() {
  float ty = uTx * uRes.y / uRes.x;
  vec3 d = vec3(vP.x * uTx, vP.y * ty, 1.0);
  float c = cos(uYaw), s = sin(uYaw);
  d = vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z);
  vec3 o = -vec3(s, 0.0, c) * uBack;

  // ray against the inside of a cylinder of radius 1
  float a = d.x * d.x + d.z * d.z;
  float b = 2.0 * (o.x * d.x + o.z * d.z);
  float k = o.x * o.x + o.z * o.z - 1.0;
  float t = (-b + sqrt(b * b - 4.0 * a * k)) / (2.0 * a);
  vec3 h = o + t * d;

  float phi = atan(h.x, h.z);
  float f = phi / SEG + 0.5;
  float i = mod(floor(f), 5.0);
  float u = fract(f);
  float v = 0.5 - h.y / (2.0 * uH);

  // the frames stand apart in the ring: a dark gap between photos, and above and below
  float gapA = min(u, 1.0 - u) * SEG;
  float edge = smoothstep(0.0, 0.006, gapA - 0.012) * smoothstep(0.0, 0.004, min(v, 1.0 - v));
  if (v < 0.0 || v > 1.0) edge = 0.0;

  float P = SEG / (2.0 * uH);
  float I = aspect(i);
  vec2 uv = vec2(u, clamp(v, 0.0, 1.0));
  if (P > I) uv.y = 0.5 + (uv.y - 0.5) * (I / P);
  else uv.x = 0.5 + (uv.x - 0.5) * (P / I);
  vec3 col = I > 0.0 ? tex(i, uv) : BG;

  // frames turned away from the view fall into shade
  float diff = abs(mod(phi - uYaw + PI, 2.0 * PI) - PI);
  col *= 1.0 - 0.55 * smoothstep(0.5, 1.7, diff);
  gl_FragColor = vec4(mix(BG, col, edge), 1.0);
}`;

export const SEG = (2 * Math.PI) / 5;

export function createRing(canvas, count = 5) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aP = gl.getAttribLocation(prog, 'aP');
  gl.enableVertexAttribArray(aP);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);

  const loc = (n) => gl.getUniformLocation(prog, n);
  const U = { res: loc('uRes'), yaw: loc('uYaw'), back: loc('uBack'), tx: loc('uTx'), h: loc('uH') };
  const aspects = new Array(count).fill(0);
  const texs = [];
  for (let i = 0; i < count; i += 1) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([28, 20, 12]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(loc(`uT${i}`), i);
    texs.push(t);
  }

  // the view the hero tweens; REST is a view that fills the screen with one photo
  const REST = { tx: Math.tan(SEG / 2) * 0.96, back: 0 };
  const st = { yaw: 0, back: REST.back, tx: REST.tx, look: 0, sway: 0 };
  let W = 1; let H = 1; let raf = 0; let dirty = true; let alive = true;

  const layout = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  };

  const draw = () => {
    if (!alive) return;
    raf = 0;
    if (!dirty) return;
    dirty = false;
    // the ring is tall enough that the resting view never shows its rim
    const hh = REST.tx * (H / W) * 1.04;
    gl.uniform2f(U.res, W, H);
    gl.uniform1f(U.yaw, st.yaw + st.look + st.sway);
    gl.uniform1f(U.back, st.back);
    gl.uniform1f(U.tx, st.tx);
    gl.uniform1f(U.h, hh);
    aspects.forEach((a, i) => gl.uniform1f(loc(`uA${i}`), a));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const ask = () => { dirty = true; if (!raf) raf = requestAnimationFrame(draw); };

  return {
    st,
    REST,
    layout,
    render: ask,
    async setPhoto(i, img) {
      const bmp = await createImageBitmap(img);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texs[i]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp);
      aspects[i] = bmp.width / bmp.height;
      bmp.close?.();
      ask();
    },
    ready: (i) => aspects[i] > 0,
    destroy() { alive = false; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
