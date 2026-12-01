// "Lake field": a full-screen fragment shader of slow noise currents that warms up around the pointer.
// Plain WebGL so it stays tiny. Pauses when off screen or when the tab is hidden.

const vert = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const frag = `
precision mediump float;
varying vec2 uv;
uniform vec2 res; uniform float time; uniform vec2 mouse; uniform float heat;
vec3 permute(vec3 x){ return mod(((x * 34.) + 1.) * x, 289.); }
float snoise(vec2 v){
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);
  vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.); m = m * m; m = m * m;
  vec3 x = 2. * fract(p * C.www) - 1.; vec3 h = abs(x) - .5; vec3 ox = floor(x + .5); vec3 a0 = x - ox;
  m *= 1.79284291400159 - .85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}
void main(){
  float r = res.x / res.y;
  vec2 q = uv - .5; q.x *= r;
  float t = time * .06;
  vec2 md = uv - mouse; md.x *= r;
  float warm = exp(-length(md) * 4.) * heat;
  float n1 = snoise(q * .9 + vec2(t, -t * .6));
  float n2 = snoise(q * 1.6 + vec2(-t * .7, t) + n1 * .35);
  float bands = sin((q.y + n2 * .18 + n1 * .1) * 18. + time * .25) * .5 + .5;
  vec3 lake = vec3(.071, .071, .075);
  vec3 deep = vec3(.30, .03, .05);
  vec3 sky = vec3(.886, .757, .494);
  vec3 canola = vec3(.784, .125, .165);
  vec3 col = mix(lake, deep, smoothstep(-.4, .6, n1));
  col += sky * smoothstep(.82, 1., bands) * .07 * (.6 + n2 * .4);
  col = mix(col, canola, warm * .35 * (.6 + .4 * bands));
  col *= 1. - smoothstep(.45, 1.1, length(q * vec2(.8, 1.)));
  gl_FragColor = vec4(col, 1.);
}`;

export function lakeField(canvas, { heat = 1, interactive = true } = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["res", "time", "mouse", "heat"].map((n) => [n, gl.getUniformLocation(prog, n)]));

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -2, y: -2, tx: -2, ty: -2 };
  let visible = false;
  let raf = 0;
  let start = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(performance.now());
  };
  const draw = (now) => {
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, reduce ? 4 : (now - start) / 1000);
    gl.uniform2f(u.mouse, mouse.x, mouse.y);
    gl.uniform1f(u.heat, heat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
  const update = () => {
    const run = visible && !document.hidden && !reduce;
    if (run && !raf) raf = requestAnimationFrame(loop);
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  if (interactive) {
    const target = canvas.parentElement;
    target.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      if (reduce) draw(0);
    });
    target.addEventListener("pointerleave", () => { mouse.tx = -2; mouse.ty = -2; });
  }
  resize();
  return { draw };
}
