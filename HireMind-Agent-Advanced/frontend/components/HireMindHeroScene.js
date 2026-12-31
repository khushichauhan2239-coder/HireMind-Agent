import { useEffect, useRef } from "react";

const vertexSource = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_motion;

float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k1 > 0.0 ? k0 * (k0 - 1.0) / k1 : -min(r.x, min(r.y, r.z));
}
float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float torus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}
vec3 rotateY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
vec2 take(vec2 a, float d, float material) {
  return d < a.x ? vec2(d, material) : a;
}
vec2 scene(vec3 world) {
  float angle = u_pointer.x * 0.20 + sin(u_time * 0.23) * 0.13 * u_motion;
  vec3 p = rotateY(world, angle);
  vec2 hit = vec2(100.0, 0.0);

  float face = ellipsoid(p - vec3(0.0, 0.46, 0.0), vec3(0.49, 0.65, 0.43));
  hit = take(hit, face, 1.0);
  hit = take(hit, ellipsoid(p - vec3(0.0, 0.91, -0.015), vec3(0.52, 0.31, 0.46)), 2.0);
  hit = take(hit, ellipsoid(p - vec3(0.0, 0.15, 0.18), vec3(0.39, 0.28, 0.31)), 1.0);
  hit = take(hit, capsule(p, vec3(0.0,-0.13,0.02), vec3(0.0,-0.63,0.02), 0.22), 3.0);
  hit = take(hit, ellipsoid(p - vec3(0.0,-1.32,-0.01), vec3(0.84,0.86,0.42)), 4.0);
  hit = take(hit, ellipsoid(p - vec3(-0.60,-0.92,-0.01), vec3(0.40,0.43,0.40)), 4.0);
  hit = take(hit, ellipsoid(p - vec3(0.60,-0.92,-0.01), vec3(0.40,0.43,0.40)), 4.0);
  hit = take(hit, capsule(p, vec3(-0.79,-1.06,0.0), vec3(-1.16,-1.75,0.0), 0.22), 4.0);
  hit = take(hit, capsule(p, vec3(0.79,-1.06,0.0), vec3(1.16,-1.75,0.0), 0.22), 4.0);

  hit = take(hit, ellipsoid(p - vec3(-0.19,0.48,0.377), vec3(0.118,0.052,0.055)), 5.0);
  hit = take(hit, ellipsoid(p - vec3(0.19,0.48,0.377), vec3(0.118,0.052,0.055)), 5.0);
  hit = take(hit, capsule(p, vec3(-0.12,0.19,0.37), vec3(0.12,0.19,0.37), 0.018), 6.0);
  hit = take(hit, ellipsoid(p - vec3(0.0,0.32,0.405), vec3(0.045,0.10,0.045)), 1.0);

  float orbit = u_time * 0.30 * u_motion;
  vec3 ringA = rotateY(p - vec3(-1.08,0.02,0.0), orbit);
  hit = take(hit, torus(ringA, vec2(0.22,0.012)), 7.0);
  vec3 ringB = rotateY(p - vec3(1.08,-0.48,0.0), -orbit * 0.7);
  hit = take(hit, torus(ringB, vec2(0.15,0.010)), 8.0);
  hit = take(hit, ellipsoid(p - vec3(1.25,0.70 + sin(u_time*0.45)*0.08*u_motion,0.03), vec3(0.09)), 8.0);
  hit = take(hit, ellipsoid(p - vec3(-1.28,-0.65 + cos(u_time*0.38)*0.08*u_motion,0.02), vec3(0.075)), 7.0);
  return hit;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015,0.0);
  float d = scene(p).x;
  return normalize(vec3(scene(p+e.xyy).x-d, scene(p+e.yxy).x-d, scene(p+e.yyx).x-d));
}
void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
  uv.x += u_pointer.x * 0.025;
  uv.y -= u_pointer.y * 0.018;
  vec3 ro = vec3(0.0,0.0,5.2);
  vec3 rd = normalize(vec3(uv * 1.13, -1.75));
  float travel = 0.0;
  vec2 material = vec2(0.0);
  for (int i=0; i<88; i++) {
    vec3 point = ro + rd * travel;
    material = scene(point);
    if (material.x < 0.0018 || travel > 9.0) break;
    travel += material.x * 0.78;
  }
  vec2 screen = gl_FragCoord.xy / u_resolution;
  vec3 background = vec3(0.006,0.008,0.018);
  float halo = exp(-length((screen-vec2(0.55,0.53))*vec2(1.0,1.25))*4.2);
  background += halo * vec3(0.045,0.035,0.20);
  background += (1.0-smoothstep(0.1,0.8,screen.y))*0.035*vec3(0.02,0.15,0.35);
  vec3 color = background;
  if (material.x < 0.05 && travel < 9.0) {
    vec3 point = ro + rd * travel;
    vec3 n = normalAt(point);
    vec3 view = normalize(ro-point);
    vec3 blueLight = normalize(vec3(-0.8,0.9,1.3));
    vec3 violetLight = normalize(vec3(1.1,0.1,0.8));
    float diffuseA = max(dot(n,blueLight),0.0);
    float diffuseB = max(dot(n,violetLight),0.0);
    float fresnel = pow(1.0-max(dot(n,view),0.0),3.0);
    float spec = pow(max(dot(reflect(-blueLight,n),view),0.0),42.0);
    vec3 base = vec3(0.10,0.10,0.24);
    if (material.y < 1.5) base = vec3(0.19,0.20,0.39);
    if (material.y > 1.5 && material.y < 2.5) base = vec3(0.065,0.035,0.21);
    if (material.y > 2.5 && material.y < 4.5) base = vec3(0.055,0.08,0.25);
    if (material.y > 4.5 && material.y < 5.5) base = vec3(0.78,0.94,1.0);
    if (material.y > 5.5 && material.y < 6.5) base = vec3(0.025,0.11,0.28);
    if (material.y > 6.5) base = material.y < 7.5 ? vec3(0.14,0.85,1.0) : vec3(0.56,0.26,1.0);
    color = base * (0.23 + diffuseA*0.86 + diffuseB*0.23);
    color += vec3(0.08,0.34,1.0)*spec*1.4 + vec3(0.44,0.07,1.0)*fresnel*0.8;
    if (material.y > 4.5 && material.y < 5.5) color += vec3(0.25,0.70,1.0)*0.65;
    if (material.y > 6.5) color += base*0.55;
    float rim = pow(1.0-max(dot(n,view),0.0),5.0);
    color += vec3(0.04,0.30,1.0)*rim;
  }
  float vignette = 1.0 - smoothstep(0.15,0.95,length(uv*vec2(0.7,0.8)));
  color *= 0.55 + vignette*0.45;
  gl_FragColor = vec4(color,1.0);
}`;

function shader(gl, type, source) {
  const item = gl.createShader(type);
  gl.shaderSource(item, source);
  gl.compileShader(item);
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(item);
    gl.deleteShader(item);
    throw new Error(message || "WebGL shader compilation failed.");
  }
  return item;
}

export default function HireMindHeroScene() {
  const canvasRef = useRef(null);
  const errorRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) {
      canvas?.setAttribute("data-scene-unavailable", "true");
      return undefined;
    }

    let program;
    let frame = 0;
    let active = true;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    try {
      program = gl.createProgram();
      gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    } catch (error) {
      errorRef.current = true;
      canvas.setAttribute("data-scene-unavailable", "true");
      return undefined;
    }

    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      motion: gl.getUniformLocation(program, "u_motion"),
    };
    const start = performance.now();
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 0.85 : 1);
      const scale = Math.min(dpr, 760 / Math.max(rect.width, rect.height, 1));
      canvas.width = Math.max(1, Math.round(rect.width * scale));
      canvas.height = Math.max(1, Math.round(rect.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      draw(performance.now());
    }
    function draw(now) {
      if (!active) return;
      const moving = !reduced.matches;
      gl.uniform1f(uniforms.time, moving ? (now - start) * 0.001 : 0.0);
      gl.uniform2f(uniforms.pointer, pointerX, pointerY);
      gl.uniform1f(uniforms.motion, moving ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (visible && moving) frame = requestAnimationFrame(draw);
    }
    function onPointer(event) {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      if (visible && !reduced.matches && !frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible) draw(performance.now());
    }, { threshold: 0.01 });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    canvas.addEventListener("pointermove", onPointer, { passive: true });
    reduced.addEventListener?.("change", resize);
    resize();

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      reduced.removeEventListener?.("change", resize);
      if (program) gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className="hm-hero-canvas" role="img" aria-label="A glowing three-dimensional human form with floating light rings, representing people-first AI hiring." />;
}
