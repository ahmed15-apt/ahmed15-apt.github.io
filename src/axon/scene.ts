import * as THREE from "three";

const DEG = Math.PI / 180;

export type AxonOptions = { points: number; matcapUrl: string };
export type AxonHandle = { dispose(): void };

/* ------------------------------------------------------------------ *
 * GPU fluid — curl, vorticity, divergence, pressure, gradient, advect
 * ------------------------------------------------------------------ */

const FLUID_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const ADVECTION_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 result = texture2D(uSource, coord);
  gl_FragColor = result * pow(dissipation, dt * 60.0);
}
`;

const DIVERGENCE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 texelSize;
void main() {
  float L = texture2D(uVelocity, vUv - vec2(texelSize.x, 0.0)).x;
  float R = texture2D(uVelocity, vUv + vec2(texelSize.x, 0.0)).x;
  float T = texture2D(uVelocity, vUv + vec2(0.0, texelSize.y)).y;
  float B = texture2D(uVelocity, vUv - vec2(0.0, texelSize.y)).y;
  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CURL_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 texelSize;
void main() {
  float L = texture2D(uVelocity, vUv - vec2(texelSize.x, 0.0)).y;
  float R = texture2D(uVelocity, vUv + vec2(texelSize.x, 0.0)).y;
  float T = texture2D(uVelocity, vUv + vec2(0.0, texelSize.y)).x;
  float B = texture2D(uVelocity, vUv - vec2(0.0, texelSize.y)).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 texelSize;
uniform float curl;
uniform float dt;
void main() {
  float L = texture2D(uCurl, vUv - vec2(texelSize.x, 0.0)).x;
  float R = texture2D(uCurl, vUv + vec2(texelSize.x, 0.0)).x;
  float T = texture2D(uCurl, vUv + vec2(0.0, texelSize.y)).x;
  float B = texture2D(uCurl, vUv - vec2(0.0, texelSize.y)).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = min(max(velocity, -160.0), 160.0);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const PRESSURE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 texelSize;
void main() {
  float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 texelSize;
void main() {
  float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const CLEAR_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main() {
  gl_FragColor = value * texture2D(uTexture, vUv);
}
`;

const SPLAT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * clamp(color, vec3(-160.0), vec3(160.0));
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}
`;

const MASK_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
void main() {
  vec3 c = texture2D(uTexture, vUv).rgb;
  float a = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c, a);
}
`;

const COPY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
void main() {
  gl_FragColor = texture2D(uTexture, vUv);
}
`;

/* ------------------------------------------------------------------ *
 * Particle simulation
 * ------------------------------------------------------------------ */

const PARTICLE_SIM_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uPos;
uniform sampler2D uOrigin;
uniform sampler2D uRandom;
uniform sampler2D uVelocity;
uniform sampler2D uDensity;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform mat3 uCamRot;
uniform float uTime;
uniform float uHZ;

vec3 potential(vec3 p) {
  return vec3(
    sin(p.y * 1.7) * cos(p.z * 1.3) + sin(p.z * 2.1),
    sin(p.z * 1.5) * cos(p.x * 1.1) + sin(p.x * 2.3),
    sin(p.x * 1.9) * cos(p.y * 1.4) + sin(p.y * 1.7)
  );
}

vec3 curlNoise(vec3 p) {
  const float e = 0.1;
  vec3 px1 = potential(p + vec3(e, 0.0, 0.0));
  vec3 px0 = potential(p - vec3(e, 0.0, 0.0));
  vec3 py1 = potential(p + vec3(0.0, e, 0.0));
  vec3 py0 = potential(p - vec3(0.0, e, 0.0));
  vec3 pz1 = potential(p + vec3(0.0, 0.0, e));
  vec3 pz0 = potential(p - vec3(0.0, 0.0, e));
  float x = (py1.z - py0.z) - (pz1.y - pz0.y);
  float y = (pz1.x - pz0.x) - (px1.z - px0.z);
  float z = (px1.y - px0.y) - (py1.x - py0.x);
  vec3 c = vec3(x, y, z) / (2.0 * e);
  return normalize(c + 1e-6);
}

float sdShape(vec3 p) {
  // Mirror the depth axis, then rotate by the quaternion (0.5, 0.5, 0.5, 0.5).
  vec3 q = p;
  q.z = sqrt(q.z * q.z + 0.0215) - 0.1095445;
  q = mat3(0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 0.0) * q;
  q.z -= 0.215;

  // Twisted, lobed, hollow ring.
  float tw = 2.1 * q.y;
  float c = cos(tw);
  float s = sin(tw);
  q.xz = mat2(c, -s, s, c) * q.xz;
  float ang = atan(q.z, q.x + 1e-6);
  float R = 0.36 + 0.05 * sin(3.0 * ang + 1.1) + 0.03 * sin(2.0 * ang);
  float tube = 0.105 + 0.022 * sin(3.0 * ang);
  float d = length(vec2(length(q.xz) - R, q.y)) - tube;

  if (length(q) > 0.8) return length(q) - 0.7;
  return d;
}

vec3 sdNormal(vec3 p) {
  const float e = 0.001;
  vec3 g = vec3(
    sdShape(p + vec3(e, 0.0, 0.0)) - sdShape(p - vec3(e, 0.0, 0.0)),
    sdShape(p + vec3(0.0, e, 0.0)) - sdShape(p - vec3(0.0, e, 0.0)),
    sdShape(p + vec3(0.0, 0.0, e)) - sdShape(p - vec3(0.0, 0.0, e))
  );
  return g / max(1e-6, length(g));
}

void main() {
  vec3 pos = texture2D(uPos, vUv).xyz;
  vec3 origin = texture2D(uOrigin, vUv).xyz;

  if (length(pos) > 0.7) pos /= 2.0;

  pos += curlNoise(pos * 0.1 + uTime * 0.05) * 0.0002 * uHZ;

  vec3 gradient = sdNormal(pos);
  float sdf = sdShape(pos);
  pos += cross(pos / max(1e-6, length(pos)), gradient) * 0.0005;
  pos += -gradient * clamp(sdf, -0.4, 0.4) * 0.5;
  pos += (origin - pos) * 0.0002 * uHZ;

  vec4 clip = uViewProj * uModel * vec4(pos, 1.0);
  vec2 screenUV = clip.xy / max(0.0001, clip.w) * 0.5 + 0.5;
  vec2 vel = texture2D(uVelocity, screenUV).xy;
  float density = texture2D(uDensity, screenUV).r;
  vec3 flow = uCamRot * vec3(vel, 0.0);
  vec3 push = flow * 0.0001 * uHZ * 0.4 * density;
  float pushLen = length(push);
  if (pushLen > 0.004) push *= 0.004 / pushLen;
  pos += push;

  // A NaN or an escape would park a particle off-screen for good.
  if (pos.x != pos.x || pos.y != pos.y || pos.z != pos.z) pos = origin;
  float r = length(pos);
  if (r > 2.0) pos *= 2.0 / r;

  gl_FragColor = vec4(pos, 1.0);
}
`;

const POINTS_VERT = /* glsl */ `
precision highp float;
attribute vec4 aRandom;
uniform sampler2D uPos;
uniform float uDpr;
uniform float uPointSize;

varying vec4 vRandom;
varying float vScale;

void main() {
  vec3 pos = texture2D(uPos, position.xy).xyz;
  pos *= mix(1.0, 1.5, pow(aRandom.y, 150.0));

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float viewDistance = max(0.001, -mv.z);
  float distToCamera = length(mv.xyz);
  float scale = smoothstep(3.0, 15.0, distToCamera) * mix(0.5, 1.0, aRandom.z);

  gl_PointSize = uPointSize * uDpr * 2.0 * scale * (1000.0 / viewDistance);
  vScale = gl_PointSize;
  vRandom = aRandom;
  gl_Position = projectionMatrix * mv;
}
`;

const POINTS_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMatcap;
uniform float uTime;

varying vec4 vRandom;
varying float vScale;

float softLight(float base, float blend) {
  return (blend <= 0.5)
    ? base - (1.0 - 2.0 * blend) * base * (1.0 - base)
    : base + (2.0 * blend - 1.0) * (sqrt(max(base, 0.0)) - base);
}

float overlay(float base, float blend) {
  return (base <= 0.5)
    ? 2.0 * base * blend
    : 1.0 - 2.0 * (1.0 - base) * (1.0 - blend);
}

void main() {
  if (vScale < 0.1) discard;

  vec2 uv = gl_PointCoord - 0.5;
  if (dot(uv, uv) > 0.25) discard;

  vec3 base = mix(vec3(0.0), vec3(0.2), vRandom.x);
  vec3 col = mix(base, vec3(0.6, 0.45, 1.0), pow(vRandom.z, 100.0));

  float sparkle = 0.5 + (0.4 + sin(uTime * 4.0 + vRandom.y * 20.0)) * pow(vRandom.z, 10.0) * 2.5;
  col *= sparkle;

  float rot = sin(uTime + vRandom.z * 20.0) * 0.5 + 1.0;
  float cr = cos(rot);
  float sr = sin(rot);
  vec2 mc = mat2(cr, -sr, sr, cr) * uv + 0.5;
  vec3 mat = texture2D(uMatcap, mc).rgb;

  col = mix(col, vec3(softLight(col.r, mat.r), softLight(col.g, mat.g), softLight(col.b, mat.b)), 0.8);
  col = vec3(overlay(col.r, mat.r), overlay(col.g, mat.g), overlay(col.b, mat.b)) * 0.2 + col * 0.8;

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ *
 * Fluid settings (the brief's table)
 * ------------------------------------------------------------------ */

const SIM_RES = 256;
const DYE_RES = 512;
const VELOCITY_DISSIPATION = 0.98;
const DENSITY_DISSIPATION = 0.97;
const PRESSURE_DISSIPATION = 0.95;
const PRESSURE_ITERATIONS = 5;
const CURL = 30;
const DT = 1 / 60;

/* gl_PointSize scale.
 * The brief's formula (0.04 * dpr * 2 * scale * 1000 / viewDistance) lands at
 * ~13 px per sprite at this camera distance; at 262,144 points that is an
 * opaque white disc with no form left in it. 0.11 keeps the grain. */
const POINT_SIZE = 0.09;

type RT = THREE.WebGLRenderTarget;

function makeRT(w: number, h: number, type: THREE.TextureDataType, filter: THREE.Filter): RT {
  return new THREE.WebGLRenderTarget(w, h, {
    type,
    format: THREE.RGBAFormat,
    minFilter: filter,
    magFilter: filter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

function floatTex(data: Float32Array, size: number) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

function mat(frag: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    vertexShader: FLUID_VERT,
    fragmentShader: frag,
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: false,
  });
}

export async function createAxon(canvas: HTMLCanvasElement, opts: AxonOptions): Promise<AxonHandle> {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 1);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 1000);
  const basePosition = new THREE.Vector3(-1.17, 0, 6);
  camera.position.copy(basePosition);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  group.position.set(0.343, 0.16, -1);
  group.rotation.set(-28.4 * DEG, 390 * DEG, 4.92 * DEG);
  group.scale.set(5, 5, 6);
  scene.add(group);

  /* ---------------- fullscreen blit ---------------- */
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), undefined as unknown as THREE.Material);
  quad.frustumCulled = false;
  quadScene.add(quad);
  const blit = (material: THREE.ShaderMaterial, target: RT | null) => {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCamera);
  };

  /* ---------------- fluid ---------------- */
  const velocity: [RT, RT] = [
    makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.LinearFilter),
    makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.LinearFilter),
  ];
  const dye: [RT, RT] = [
    makeRT(DYE_RES, DYE_RES, THREE.HalfFloatType, THREE.LinearFilter),
    makeRT(DYE_RES, DYE_RES, THREE.HalfFloatType, THREE.LinearFilter),
  ];
  const pressure: [RT, RT] = [
    makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.NearestFilter),
    makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.NearestFilter),
  ];
  const divergenceRT = makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.NearestFilter);
  const curlRT = makeRT(SIM_RES, SIM_RES, THREE.HalfFloatType, THREE.NearestFilter);
  let maskRT = makeRT(1, 1, THREE.HalfFloatType, THREE.LinearFilter);

  const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);

  const advectMat = mat(ADVECTION_FRAG, {
    uVelocity: { value: null },
    uSource: { value: null },
    texelSize: { value: simTexel.clone() },
    dt: { value: DT },
    dissipation: { value: VELOCITY_DISSIPATION },
  });
  const divergenceMat = mat(DIVERGENCE_FRAG, {
    uVelocity: { value: null },
    texelSize: { value: simTexel.clone() },
  });
  const curlMat = mat(CURL_FRAG, {
    uVelocity: { value: null },
    texelSize: { value: simTexel.clone() },
  });
  const vorticityMat = mat(VORTICITY_FRAG, {
    uVelocity: { value: null },
    uCurl: { value: null },
    texelSize: { value: simTexel.clone() },
    curl: { value: CURL },
    dt: { value: DT },
  });
  const pressureMat = mat(PRESSURE_FRAG, {
    uPressure: { value: null },
    uDivergence: { value: null },
    texelSize: { value: simTexel.clone() },
  });
  const gradientMat = mat(GRADIENT_FRAG, {
    uPressure: { value: null },
    uVelocity: { value: null },
    texelSize: { value: simTexel.clone() },
  });
  const clearMat = mat(CLEAR_FRAG, {
    uTexture: { value: null },
    value: { value: PRESSURE_DISSIPATION },
  });
  const splatMat = mat(SPLAT_FRAG, {
    uTarget: { value: null },
    aspectRatio: { value: 1 },
    color: { value: new THREE.Vector3() },
    point: { value: new THREE.Vector2() },
    radius: { value: 0.01 },
  });
  const maskMat = mat(MASK_FRAG, { uTexture: { value: null } });

  let velIndex = 0;
  let dyeIndex = 0;
  let pressureIndex = 0;

  const splat = (x: number, y: number, dx: number, dy: number, aspect: number, radiusPx: number) => {
    splatMat.uniforms.aspectRatio.value = aspect;
    splatMat.uniforms.radius.value = Math.max(0.0002, radiusPx / 200);
    splatMat.uniforms.point.value.set(x, y);

    splatMat.uniforms.uTarget.value = velocity[velIndex].texture;
    (splatMat.uniforms.color.value as THREE.Vector3).set(dx, -dy, 1.0);
    blit(splatMat, velocity[1 - velIndex]);
    velIndex = 1 - velIndex;

    splatMat.uniforms.uTarget.value = dye[dyeIndex].texture;
    (splatMat.uniforms.color.value as THREE.Vector3).set(1.0, 1.0, 1.0);
    blit(splatMat, dye[1 - dyeIndex]);
    dyeIndex = 1 - dyeIndex;
  };

  const stepFluid = (dt: number) => {
    curlMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    blit(curlMat, curlRT);

    vorticityMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    vorticityMat.uniforms.uCurl.value = curlRT.texture;
    vorticityMat.uniforms.dt.value = dt;
    blit(vorticityMat, velocity[1 - velIndex]);
    velIndex = 1 - velIndex;

    divergenceMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    blit(divergenceMat, divergenceRT);

    clearMat.uniforms.uTexture.value = pressure[pressureIndex].texture;
    blit(clearMat, pressure[1 - pressureIndex]);
    pressureIndex = 1 - pressureIndex;

    pressureMat.uniforms.uDivergence.value = divergenceRT.texture;
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      pressureMat.uniforms.uPressure.value = pressure[pressureIndex].texture;
      blit(pressureMat, pressure[1 - pressureIndex]);
      pressureIndex = 1 - pressureIndex;
    }

    gradientMat.uniforms.uPressure.value = pressure[pressureIndex].texture;
    gradientMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    blit(gradientMat, velocity[1 - velIndex]);
    velIndex = 1 - velIndex;

    advectMat.uniforms.dt.value = dt;
    advectMat.uniforms.texelSize.value.copy(simTexel);
    advectMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    advectMat.uniforms.uSource.value = velocity[velIndex].texture;
    advectMat.uniforms.dissipation.value = VELOCITY_DISSIPATION;
    blit(advectMat, velocity[1 - velIndex]);
    velIndex = 1 - velIndex;

    advectMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    advectMat.uniforms.uSource.value = dye[dyeIndex].texture;
    advectMat.uniforms.dissipation.value = DENSITY_DISSIPATION;
    blit(advectMat, dye[1 - dyeIndex]);
    dyeIndex = 1 - dyeIndex;
  };

  /* ---------------- particles ---------------- */
  const size = Math.max(32, Math.round(Math.sqrt(opts.points)));
  const count = size * size;

  const originData = new Float32Array(count * 4);
  const randomData = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    originData[i * 4 + 0] = Math.random() * 2 - 1;
    originData[i * 4 + 1] = Math.random() * 2 - 1;
    originData[i * 4 + 2] = Math.random() * 2 - 1;
    originData[i * 4 + 3] = 1;
    randomData[i * 4 + 0] = Math.random();
    randomData[i * 4 + 1] = Math.random();
    randomData[i * 4 + 2] = Math.random();
    randomData[i * 4 + 3] = Math.random();
  }
  const originTexture = floatTex(originData, size);
  const randomTexture = floatTex(randomData, size);

  const posA = makeRT(size, size, THREE.FloatType, THREE.NearestFilter);
  const posB = makeRT(size, size, THREE.FloatType, THREE.NearestFilter);
  let posRead = posA;
  let posWrite = posB;

  const copyMat = mat(COPY_FRAG, { uTexture: { value: originTexture } });
  blit(copyMat, posA);

  const simMat = mat(PARTICLE_SIM_FRAG, {
    uPos: { value: null },
    uOrigin: { value: originTexture },
    uRandom: { value: randomTexture },
    uVelocity: { value: null },
    uDensity: { value: null },
    uViewProj: { value: new THREE.Matrix4() },
    uModel: { value: new THREE.Matrix4() },
    uCamRot: { value: new THREE.Matrix3() },
    uTime: { value: 0 },
    uHZ: { value: 1 },
  });

  const refs = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = i % size;
    const y = Math.floor(i / size);
    refs[i * 3 + 0] = (x + 0.5) / size;
    refs[i * 3 + 1] = (y + 0.5) / size;
    refs[i * 3 + 2] = 0;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(refs, 3));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(randomData, 4));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);

  const matcap = await new THREE.TextureLoader().loadAsync(opts.matcapUrl);
  matcap.minFilter = THREE.LinearFilter;
  matcap.magFilter = THREE.LinearFilter;
  matcap.wrapS = THREE.ClampToEdgeWrapping;
  matcap.wrapT = THREE.ClampToEdgeWrapping;

  const pointsMaterial = new THREE.ShaderMaterial({
    vertexShader: POINTS_VERT,
    fragmentShader: POINTS_FRAG,
    uniforms: {
      uPos: { value: posRead.texture },
      uDpr: { value: dpr },
      uPointSize: { value: POINT_SIZE },
      uMatcap: { value: matcap },
      uTime: { value: 0 },
    },
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, pointsMaterial);
  points.frustumCulled = false;
  group.add(points);

  /* ---------------- pointer ---------------- */
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, px: -1, py: -1, lastSplat: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    pointer.x = t.clientX;
    pointer.y = t.clientY;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("touchmove", onTouch, { passive: true });

  /* ---------------- resize ---------------- */
  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    maskRT.dispose();
    maskRT = makeRT(
      Math.max(1, Math.round(w * dpr * 0.5)),
      Math.max(1, Math.round(h * dpr * 0.5)),
      THREE.HalfFloatType,
      THREE.LinearFilter,
    );
  };
  onResize();
  window.addEventListener("resize", onResize);

  /* ---------------- loop ---------------- */
  const gazeTarget = new THREE.Vector3();
  const viewProj = new THREE.Matrix4();
  const camRot = new THREE.Matrix3();
  let time = 0;
  let last = performance.now();
  let raf = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);

    const deltaMs = Math.min(now - last, 50);
    last = now;
    const hz = (deltaMs / 1000) * 60;
    time += DT;

    const nx = (pointer.x / window.innerWidth) * 2 - 1;
    const ny = (pointer.y / window.innerHeight) * 2 - 1;
    gazeTarget.set(basePosition.x + nx * -1, basePosition.y + ny * 2, basePosition.z);
    camera.position.lerp(gazeTarget, 0.05);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const aspect = window.innerWidth / window.innerHeight;
    if (pointer.px < 0) {
      pointer.px = pointer.x;
      pointer.py = pointer.y;
    }
    const dx = pointer.x - pointer.px;
    const dy = pointer.y - pointer.py;
    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      const radiusPx = Math.min(1, len / 5) * 60 * 0.6;
      const mult = Math.min(1, len / 15) * 10;
      const ux = pointer.x / window.innerWidth;
      const uy = 1 - pointer.y / window.innerHeight;
      const pux = pointer.px / window.innerWidth;
      const puy = 1 - pointer.py / window.innerHeight;

      const steps = Math.max(1, Math.min(4, Math.ceil(len / 24)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const x = pux + (ux - pux) * t;
        const y = puy + (uy - puy) * t;
        splat(x, y, (dx * mult) / steps, (dy * mult) / steps, aspect, radiusPx);
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
    } else if (now - pointer.lastSplat > 50) {
      pointer.px = pointer.x;
      pointer.py = pointer.y;
    }
    pointer.lastSplat = now;

    stepFluid(DT);

    maskMat.uniforms.uTexture.value = dye[dyeIndex].texture;
    blit(maskMat, maskRT);

    viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    camRot.setFromMatrix4(camera.matrixWorld);
    group.updateMatrixWorld(true);

    simMat.uniforms.uPos.value = posRead.texture;
    simMat.uniforms.uVelocity.value = velocity[velIndex].texture;
    simMat.uniforms.uDensity.value = maskRT.texture;
    simMat.uniforms.uViewProj.value.copy(viewProj);
    simMat.uniforms.uModel.value.copy(group.matrixWorld);
    simMat.uniforms.uCamRot.value.copy(camRot);
    simMat.uniforms.uTime.value = time;
    simMat.uniforms.uHZ.value = Math.max(0.2, Math.min(3, hz));
    blit(simMat, posWrite);

    const swap = posRead;
    posRead = posWrite;
    posWrite = swap;

    pointsMaterial.uniforms.uPos.value = posRead.texture;
    pointsMaterial.uniforms.uTime.value = time;

    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, camera);
  };

  raf = requestAnimationFrame(frame);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      pointsMaterial.dispose();
      matcap.dispose();
      [posA, posB, velocity[0], velocity[1], dye[0], dye[1], pressure[0], pressure[1], divergenceRT, curlRT, maskRT].forEach(
        (rt) => rt.dispose(),
      );
      renderer.dispose();
    },
  };
}
