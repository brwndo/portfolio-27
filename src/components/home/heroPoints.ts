import {
  BufferAttribute,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Point on the scan the camera orbits: between the neon sign and the figure. */
const TARGET = new Vector3(0.6, 1.4, -0.9);
/** Meters of the scan that must fit inside the frame element, whatever its shape. */
const FRAME = {width: 2.3, height: 3.1};
/** Resting angle, off to the left so the figure stands beside the neon face, not over it. */
const YAW = -0.55;
const FOV = 35;
const INTRO_SECONDS = 2.2;

const vertexShader = /* glsl */ `
  attribute vec4 color;
  attribute float seed;
  uniform float uTime, uIntro, uScale, uSize;
  varying vec3 vColor;

  void main() {
    // Points settle into place from a loose cloud, each on its own delay.
    float t = clamp(uIntro * 1.6 - seed * 0.6, 0.0, 1.0);
    float away = pow(1.0 - t, 3.0);
    vec3 dir = vec3(sin(seed * 91.7), cos(seed * 47.3), sin(seed * 173.1));
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.xyz += dir * (away * 0.9 + 0.003 * sin(uTime * 1.3 + seed * 40.0));
    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(uSize * uScale / -view.z, 1.0, 14.0) * t;
    // The scan's colors are already sRGB, so they go to the screen unchanged.
    vColor = color.rgb;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    if (dot(p, p) > 0.25) discard;
    gl_FragColor = vec4(vColor, 1.0);
  }
`;

type Options = {
  /** The scan is composed to fit this element and carries on past its edges. */
  frame: HTMLElement;
  /** The scan's GLB file. */
  data: Promise<ArrayBuffer>;
  reducedMotion: boolean;
  signal: AbortSignal;
  onReady: () => void;
};

/** Mounts the point-cloud scene in `host` and returns a function that removes it. */
export async function mountHeroPoints(host: HTMLElement, {frame, data, reducedMotion, signal, onReady}: Options): Promise<() => void> {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await data, '');
  if (signal.aborted) return () => {};

  let geometry: BufferGeometry | undefined;
  gltf.scene.updateMatrixWorld(true);
  const scene = new Scene();
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {uTime: {value: 0}, uIntro: {value: reducedMotion ? 1 : 0}, uScale: {value: 1}, uSize: {value: 0.0125}},
  });
  gltf.scene.traverse((o) => {
    if (!(o instanceof Points || o instanceof Mesh) || geometry) return;
    geometry = o.geometry as BufferGeometry;
    const seed = new Float32Array(geometry.attributes.position.count).map(() => Math.random());
    geometry.setAttribute('seed', new BufferAttribute(seed, 1));
    const points = new Points(geometry, material);
    points.matrixAutoUpdate = false;
    points.matrix.copy(o.matrixWorld);
    points.frustumCulled = false;
    scene.add(points);
  });

  const renderer = new WebGLRenderer({alpha: true, powerPreference: 'low-power'});
  const canvas = renderer.domElement;
  host.append(canvas);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  let distance = 6;
  const pointer = {x: 0, y: 0};
  const eased = {x: 0, y: 0};
  let elapsed = 0;

  const draw = () => {
    const sway = reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.08;
    const yaw = YAW + sway + eased.x * 0.12;
    const pitch = 0.04 + eased.y * 0.06;
    camera.position.set(
      TARGET.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      TARGET.y + Math.sin(pitch) * distance,
      TARGET.z + Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(TARGET);
    material.uniforms.uTime.value = elapsed;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const {clientWidth: w, clientHeight: h} = host;
    const area = host.getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    if (!w || !h || !box.width || !box.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = box.width / box.height;
    camera.setViewOffset(box.width, box.height, area.left - box.left, area.top - box.top, w, h);
    const tan = Math.tan((FOV * Math.PI) / 360);
    distance = Math.max(FRAME.height, FRAME.width / camera.aspect) / 2 / tan;
    material.uniforms.uScale.value = (box.height * renderer.getPixelRatio()) / (2 * tan);
    draw();
  };

  // Draw only while the tile is on screen in a visible tab.
  let raf = 0;
  let last = 0;
  let onScreen = false;
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    elapsed += dt;
    material.uniforms.uIntro.value = Math.min(1, elapsed / INTRO_SECONDS);
    const ease = 1 - Math.exp(-dt * 4);
    eased.x += (pointer.x - eased.x) * ease;
    eased.y += (pointer.y - eased.y) * ease;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (reducedMotion || !onScreen || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  const sizes = new ResizeObserver(resize);
  const visible = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  resize();
  sizes.observe(host);
  sizes.observe(frame);
  visible.observe(host);
  document.addEventListener('visibilitychange', sync);
  if (!reducedMotion) window.addEventListener('pointermove', onPointer, {passive: true});
  onReady();

  return () => {
    cancelAnimationFrame(raf);
    sizes.disconnect();
    visible.disconnect();
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pointermove', onPointer);
    geometry?.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
