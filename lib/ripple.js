// Pond Ripple for the Encounters photograph (adapted from the skill's hero-water-ripple snippet).
// While the water is still the canvas is invisible and the photo shows through. A tap, or a brisk
// mouse movement over the water, drops a ripple: the canvas draws the same photo with the same cover
// crop and displaces it in soft rings, but only inside the photo's water area (a rectangle in image
// space with feathered edges). When the last ring settles the canvas hides and the loop stops.
// Not started under reduced motion or without WebGL; the plain photo is the fallback.

const MAX = 8;
const LIFE = 1.6; // seconds until a ring has settled

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uCover;
uniform float uAspect;
uniform vec4 uWater;
uniform vec4 uRip[${MAX}];
uniform int uCount;
float waterAt(vec2 p) {
  float f = 0.04;
  return smoothstep(uWater.x - f, uWater.x + f, p.x) * (1.0 - smoothstep(uWater.z - f, uWater.z + f, p.x))
       * smoothstep(uWater.y - f, uWater.y + f, p.y) * (1.0 - smoothstep(uWater.w - f, uWater.w + f, p.y));
}
void main() {
  vec2 img0 = (vec2(vUv.x, 1.0 - vUv.y) - 0.5) * uCover + 0.5;
  float wet = waterAt(img0);
  vec2 off = vec2(0.0);
  float light = 0.0;
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uCount) break;
    vec4 r = uRip[i];
    vec2 d = vUv - r.xy;
    d.x *= uAspect;
    float dist = length(d);
    float t = r.z;
    float k = dist - t * 0.3;
    float env = exp(-(k * k) / (0.002 + t * 0.006));
    float fade = r.w * exp(-t * 2.4) * smoothstep(0.0, 0.05, t);
    float w = sin(k * 80.0) * env * fade;
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
    dir.x /= uAspect;
    off += dir * w * 0.009;
    light += w;
  }
  off *= wet;
  vec2 uv = vUv + off;
  vec2 img = (vec2(uv.x, 1.0 - uv.y) - 0.5) * uCover + 0.5;
  vec3 c = texture2D(uTex, img).rgb;
  c += light * wet * 0.05;
  gl_FragColor = vec4(c, 1.0);
}`;

export function createRipple({ host, canvas, getSource }) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const uCover = gl.getUniformLocation(prog, 'uCover');
  const uAspect = gl.getUniformLocation(prog, 'uAspect');
  const uWater = gl.getUniformLocation(prog, 'uWater');
  const uRip = gl.getUniformLocation(prog, 'uRip');
  const uCount = gl.getUniformLocation(prog, 'uCount');
  const ripData = new Float32Array(MAX * 4);

  let ripples = [];
  let raf = 0;
  let shown = false;
  let texSrc = '';
  let loading = false;
  let imgW = 1;
  let imgH = 1;
  let W = 1;
  let H = 1;
  let visible = true;

  const size = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = r.width;
    H = r.height;
    const cw = Math.max(1, Math.round(W * dpr));
    const ch = Math.max(1, Math.round(H * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
    }
  };

  // Textures come from createImageBitmap (decoded off the main thread), not the <img> itself
  const upload = async (img) => {
    const src = img.currentSrc || img.src;
    if (src === texSrc) return true;
    if (loading || !img.complete || !img.naturalWidth) return false;
    loading = true;
    try {
      const bmp = await createImageBitmap(img);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp);
      imgW = bmp.width;
      imgH = bmp.height;
      bmp.close?.();
      texSrc = src;
    } catch { return false; } finally { loading = false; }
    return true;
  };

  const hideNow = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    ripples = [];
    shown = false;
    canvas.style.opacity = '0';
  };

  const frame = (now) => {
    raf = 0;
    const t = now / 1000;
    ripples = ripples.filter((r) => t - r.born < LIFE);
    const src = getSource();
    if (!ripples.length || !src || !src.water || !visible || (src.img.currentSrc || src.img.src) !== texSrc) { hideNow(); return; }
    const A = W / H;
    const a = imgW / imgH;
    gl.uniform2f(uCover, a > A ? A / a : 1, a > A ? 1 : a / A);
    gl.uniform1f(uAspect, A);
    const [x0, y0, x1, y1] = src.water;
    gl.uniform4f(uWater, x0, y0, x1, y1);
    ripData.fill(0);
    ripples.forEach((r, i) => ripData.set([r.x, r.y, t - r.born, r.s], i * 4));
    gl.uniform4fv(uRip, ripData);
    gl.uniform1i(uCount, ripples.length);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!shown) { shown = true; canvas.style.opacity = '1'; }
    raf = requestAnimationFrame(frame);
  };

  // is this point (0..1 of the frame, y down) over the water of the photo?
  const overWater = (fx, fy, src) => {
    const A = W / H;
    const a = imgW / imgH || A;
    const cx = a > A ? A / a : 1;
    const cy = a > A ? 1 : a / A;
    const ix = (fx - 0.5) * cx + 0.5;
    const iy = (fy - 0.5) * cy + 0.5;
    const [x0, y0, x1, y1] = src.water;
    return ix > x0 && ix < x1 && iy > y0 && iy < y1;
  };

  const drop = async (clientX, clientY, strength) => {
    const src = getSource();
    if (!src || !src.water) return;
    size();
    const r = canvas.getBoundingClientRect();
    const fx = (clientX - r.left) / r.width;
    const fy = (clientY - r.top) / r.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    if (!(await upload(src.img))) return;
    if (!overWater(fx, fy, src)) return;
    if (ripples.length >= MAX) ripples.shift();
    ripples.push({ x: fx, y: 1 - fy, born: performance.now() / 1000, s: strength });
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const onInteractive = (e) => e.target.closest && e.target.closest('a, button, input, select, textarea');
  const onDown = (e) => { if (!onInteractive(e)) drop(e.clientX, e.clientY, 1); };
  let last = null;
  const onMove = (e) => {
    if (e.pointerType === 'touch' || onInteractive(e)) return;
    const now = performance.now();
    if (!last) { last = { x: e.clientX, y: e.clientY, t: now }; return; }
    const dt = now - last.t;
    if (dt < 120) return;
    const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    const speed = dist / dt;
    last = { x: e.clientX, y: e.clientY, t: now };
    if (dist < H * 0.04 || speed < 0.25) return;
    drop(e.clientX, e.clientY, Math.min(0.5, 0.18 + speed * 0.12));
  };
  const onLeave = () => { last = null; };

  host.addEventListener('pointerdown', onDown, { passive: true });
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', onLeave, { passive: true });
  const ro = new ResizeObserver(() => { if (raf) size(); });
  ro.observe(canvas);
  // nothing runs while the section is off-screen
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) hideNow(); });
  io.observe(host);

  return {
    hide: hideNow,
    destroy() {
      hideNow();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
