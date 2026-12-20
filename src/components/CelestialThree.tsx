import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';

interface CelestialThreeProps {
  mode: 'moon' | 'heart';
  size?: number;
  pulseKey?: number;
  interactive?: boolean;
  className?: string;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

function createMoonTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const c = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const b = bumpCanvas.getContext('2d')!;

  // Base luminous pearl-ivory & lavender lunar surface
  const baseGrad = c.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#FFF8F2');
  baseGrad.addColorStop(0.5, '#E9DFEC');
  baseGrad.addColorStop(1, '#CFC1D9');
  c.fillStyle = baseGrad;
  c.fillRect(0, 0, size, size);

  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Soft lunar maria (shadowed seas)
  for (let i = 0; i < 16; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 34 + Math.random() * 88;
    const grad = c.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(138, 120, 158, 0.34)');
    grad.addColorStop(1, 'rgba(138, 120, 158, 0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Sculpted craters
  for (let i = 0; i < 55; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 4 + Math.random() * 20;

    c.fillStyle = 'rgba(162, 145, 178, 0.24)';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = 'rgba(255, 250, 245, 0.32)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(x - r * 0.12, y - r * 0.12, r * 0.9, 0, Math.PI * 2);
    c.stroke();

    const bGrad = b.createRadialGradient(x, y, r * 0.15, x, y, r);
    bGrad.addColorStop(0, '#555555');
    bGrad.addColorStop(0.75, '#686868');
    bGrad.addColorStop(0.92, '#b0b0b0');
    bGrad.addColorStop(1, '#808080');
    b.fillStyle = bGrad;
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.95);
  shape.bezierCurveTo(-0.25, -0.68, -1.25, -0.1, -1.25, 0.62);
  shape.bezierCurveTo(-1.25, 1.18, -0.78, 1.48, -0.35, 1.42);
  shape.bezierCurveTo(-0.12, 1.38, -0.02, 1.18, 0, 1.05);
  shape.bezierCurveTo(0.02, 1.18, 0.12, 1.38, 0.35, 1.42);
  shape.bezierCurveTo(0.78, 1.48, 1.25, 1.18, 1.25, 0.62);
  shape.bezierCurveTo(1.25, -0.1, 0.25, -0.68, 0, -0.95);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.22,
    bevelSegments: 8,
    curveSegments: 28,
  });
  geo.center();
  return geo;
}

// Reusable scratch state outside loop (zero GC per frame)
const _tmpVec = new THREE.Vector3();

export function CelestialThree({
  mode,
  size = 240,
  pulseKey = 0,
  interactive = true,
  className = '',
}: CelestialThreeProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const spinBoostRef = useRef(0);
  const scalePulseRef = useRef(0);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (pulseKey > 0) {
      spinBoostRef.current = 5.4;
      scalePulseRef.current = 0.22;
    }
  }, [pulseKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, mode === 'moon' ? 4.4 : 4.9);

    // Mandatory studio environment map for rich gold/crystal specular reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Warm/cool 3-point celestial lighting rig
    const hemi = new THREE.HemisphereLight(0xd9c8ff, 0x3a1c3f, 1.1);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(3.5, 3.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff8fb8, 1.8);
    rimLight.position.set(-3.2, -1.8, -2.5);
    scene.add(rimLight);

    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];

    let orbitGroup: THREE.Group | null = null;
    let ringMesh: THREE.Mesh | null = null;

    if (mode === 'moon') {
      const { map, bumpMap } = createMoonTextures();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      map.anisotropy = maxAniso;
      bumpMap.anisotropy = maxAniso;
      disposableTextures.push(map, bumpMap);

      // 1. Primary sculpted moon body
      const sphereGeo = new THREE.SphereGeometry(1.06, 48, 48);
      const sphereMat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 0.032,
        roughness: 0.86,
        metalness: 0.05,
        emissive: new THREE.Color(0xc8b5ff),
        emissiveIntensity: 0.14,
      });
      const moonMesh = new THREE.Mesh(sphereGeo, sphereMat);
      heroGroup.add(moonMesh);
      disposableGeos.push(sphereGeo);
      disposableMats.push(sphereMat);

      // 2. Secondary translucent atmospheric halo shell
      const haloGeo = new THREE.SphereGeometry(1.22, 32, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe6d5ff,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      heroGroup.add(haloMesh);
      disposableGeos.push(haloGeo);
      disposableMats.push(haloMat);

      // 3. Delicate brushed champagne orbital crescent ring
      const torusGeo = new THREE.TorusGeometry(1.48, 0.012, 12, 96);
      const torusMat = new THREE.MeshStandardMaterial({
        color: 0xe9c98d,
        metalness: 0.9,
        roughness: 0.22,
        transparent: true,
        opacity: 0.65,
      });
      ringMesh = new THREE.Mesh(torusGeo, torusMat);
      ringMesh.rotation.set(Math.PI * 0.44, Math.PI * 0.16, 0);
      heroGroup.add(ringMesh);
      disposableGeos.push(torusGeo);
      disposableMats.push(torusMat);

      // 4. Orbital stardust points
      orbitGroup = new THREE.Group();
      const dustGeo = new THREE.BufferGeometry();
      const dustCount = 36;
      const positions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        const a = (i / dustCount) * Math.PI * 2 + Math.random() * 0.2;
        const rad = 1.42 + (Math.random() - 0.5) * 0.32;
        positions[i * 3] = Math.cos(a) * rad;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
        positions[i * 3 + 2] = Math.sin(a) * rad;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xffe4b8,
        size: 0.055,
        transparent: true,
        opacity: 0.85,
      });
      orbitGroup.add(new THREE.Points(dustGeo, dustMat));
      orbitGroup.rotation.set(Math.PI * 0.42, Math.PI * 0.16, 0);
      heroGroup.add(orbitGroup);
      disposableGeos.push(dustGeo);
      disposableMats.push(dustMat);
    } else {
      // Composite multi-part 3D Crystal-Rose Heart
      const heartGeo = createHeartGeometry();
      const heartMat = new THREE.MeshPhysicalMaterial({
        color: 0xff7eaa,
        emissive: 0x8f2759,
        emissiveIntensity: 0.35,
        metalness: 0.18,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.9,
      });
      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.scale.set(0.84, 0.84, 0.84);
      heroGroup.add(heartMesh);
      disposableGeos.push(heartGeo);
      disposableMats.push(heartMat);

      // Brushed champagne-gold orbital ring
      const ringGeo = new THREE.TorusGeometry(1.48, 0.024, 16, 96);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xe9c98d,
        metalness: 0.92,
        roughness: 0.18,
      });
      ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(Math.PI * 0.38, Math.PI * 0.22, 0);
      heroGroup.add(ringMesh);
      disposableGeos.push(ringGeo);
      disposableMats.push(ringMat);

      // Orbiting champagne & blush pearls
      orbitGroup = new THREE.Group();
      const pearlGeo = new THREE.SphereGeometry(0.068, 16, 16);
      const pearlMat = new THREE.MeshStandardMaterial({
        color: 0xfff3e0,
        emissive: 0xe9c98d,
        emissiveIntensity: 0.45,
        metalness: 0.8,
        roughness: 0.2,
      });
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const pearl = new THREE.Mesh(pearlGeo, pearlMat);
        pearl.position.set(Math.cos(angle) * 1.48, 0, Math.sin(angle) * 1.48);
        orbitGroup.add(pearl);
      }
      orbitGroup.rotation.set(Math.PI * 0.38, Math.PI * 0.22, 0);
      heroGroup.add(orbitGroup);
      disposableGeos.push(pearlGeo);
      disposableMats.push(pearlMat);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const targetTilt = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive || reducedMotion) return;
      targetTilt.y = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 0.55;
      targetTilt.x = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let yaw = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;
        spinBoostRef.current = THREE.MathUtils.damp(spinBoostRef.current, 0, 2.8, dt);
        scalePulseRef.current = THREE.MathUtils.damp(scalePulseRef.current, 0, 4.2, dt);

        yaw += dt * (mode === 'moon' ? 0.16 : 0.42) + spinBoostRef.current * dt;
        heroGroup.rotation.y = yaw + targetTilt.y;
        heroGroup.rotation.x = THREE.MathUtils.damp(heroGroup.rotation.x, targetTilt.x, 4.5, dt);
        heroGroup.position.y = Math.sin(elapsed * 1.15) * 0.08;

        const baseScale = mode === 'heart' ? 1 + Math.sin(elapsed * 2.1) * 0.032 : 1;
        const s = baseScale + scalePulseRef.current;
        _tmpVec.set(s, s, s);
        heroGroup.scale.copy(_tmpVec);

        if (orbitGroup) {
          orbitGroup.rotation.z = elapsed * (mode === 'moon' ? 0.08 : 0.25);
        }
        if (ringMesh && mode === 'heart') {
          ringMesh.rotation.z = -elapsed * 0.18;
        }
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);

      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, [mode, size, interactive, reducedMotion]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}
