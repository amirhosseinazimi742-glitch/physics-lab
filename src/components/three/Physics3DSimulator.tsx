import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Download, Pause, Play, RotateCcw } from 'lucide-react';
import { SimulationKind } from '../../types/physics';
import { useTheme } from '../../context/ThemeContext';
import {
  afterSoftwareDraw,
  createCalibratedRulerTexture,
  createLabFloorTexture,
  createLabRenderer,
  detectSoftwareGl,
  disposeObject3D,
  exportRendererPng,
  isWebGLAvailable,
  setupLabEnvironmentAndLights,
} from './threeUtils';

interface Physics3DSimulatorProps {
  kind: SimulationKind;
  title: string;
  guideNote: string;
}

const _vec3 = new THREE.Vector3();

export function Physics3DSimulator({ kind, title, guideNote }: Physics3DSimulatorProps) {
  const { theme } = useTheme();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglOk] = useState(() => isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  // Interactive parameters tailored per simulation kind
  const [paramA, setParamA] = useState<number>(() => {
    switch (kind) {
      case 'linear-motion':
        return 1.2; // acceleration (m/s^2)
      case 'circular-motion':
        return 2.6; // radius (m)
      case 'pendulum-spring':
        return 2.2; // length or k scale
      case 'wave-interference':
        return 2.4; // source separation d (m)
      case 'atomic-bohr':
        return 3; // target quantum level n (1..4)
      case 'nuclear-decay':
        return 4.0; // half-life T1/2 (s)
    }
  });

  const [paramB, setParamB] = useState<number>(() => {
    switch (kind) {
      case 'linear-motion':
        return 1.5; // initial velocity v0 (m/s)
      case 'circular-motion':
        return 3.2; // linear speed v (m/s)
      case 'pendulum-spring':
        return 1; // 1 = pendulum, 2 = spring
      case 'wave-interference':
        return 1.4; // wavelength lambda (m)
      case 'atomic-bohr':
        return 1.0; // speed multiplier
      case 'nuclear-decay':
        return 32; // initial nuclei N0
    }
  });

  const [readout, setReadout] = useState<{ label: string; value: string }[]>([]);

  const paramARef = useRef(paramA);
  paramARef.current = paramA;
  const paramBRef = useRef(paramB);
  paramBRef.current = paramB;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const handlesRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    requestRender: () => void;
    resumeLoop: () => void;
    resetSim: () => void;
    updateTheme: (dark: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const isSoftwareGl = detectSoftwareGl();
    const isDark = theme === 'dark';

    const scene = new THREE.Scene();
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 380;
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);

    if (kind === 'wave-interference') {
      camera.position.set(0, 6.2, 6.8);
    } else if (kind === 'circular-motion') {
      camera.position.set(0, 5.5, 7.2);
    } else if (kind === 'atomic-bohr') {
      camera.position.set(0, 4.4, 7.8);
    } else {
      camera.position.set(0, 2.8, 8.6);
    }

    const renderer = createLabRenderer(container, isSoftwareGl);
    const { pmremTexture, hemiLight, rimLight } = setupLabEnvironmentAndLights(
      scene,
      renderer,
      isDark,
      isSoftwareGl,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.5;
    controls.maxDistance = 18;
    controls.target.set(0, 0.3, 0);
    controls.update();

    const floorTex = createLabFloorTexture(renderer, isDark);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.88,
      metalness: 0.06,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.1;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const simGroup = new THREE.Group();
    scene.add(simGroup);

    // Build kind-specific 3-12 part composite procedural models
    let updateKindScene: (t: number, dt: number) => void = () => {};
    let resetKindState: () => void = () => {};

    const darkMetal = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0x334155,
      roughness: 0.4,
      metalness: 0.78,
    });
    const brushedSteel = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.9,
    });
    const cyanGlowMat = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.4,
      clearcoat: 0.85,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.4,
    });

    if (kind === 'linear-motion') {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 1.1), darkMetal);
      rail.position.set(0, -1.65, 0);
      const rulerTex = createCalibratedRulerTexture(renderer, isDark);
      const ruler = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 0.42),
        new THREE.MeshStandardMaterial({
          map: rulerTex,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );
      ruler.rotation.x = -Math.PI / 2;
      ruler.position.set(0, -1.535, 0.25);

      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.45, 20), brushedSteel);
      postL.position.set(-4.5, -1.88, 0);
      const postR = postL.clone();
      postR.position.set(4.5, -1.88, 0);

      // Composite glider cart (body + wheels + mast)
      const gliderGroup = new THREE.Group();
      const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.68), cyanGlowMat);
      const cartTop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.44), brushedSteel);
      cartTop.position.y = 0.24;
      const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.74, 18);
      wheelGeo.rotateX(Math.PI / 2);
      const w1 = new THREE.Mesh(wheelGeo, darkMetal);
      w1.position.set(-0.28, -0.18, 0);
      const w2 = new THREE.Mesh(wheelGeo, darkMetal);
      w2.position.set(0.28, -0.18, 0);
      gliderGroup.add(cartBody, cartTop, w1, w2);
      gliderGroup.position.set(-4.2, -1.25, 0);

      const velArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x38bdf8, 0.28, 0.16);
      const accArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0xf59e0b, 0.28, 0.16);
      simGroup.add(rail, ruler, postL, postR, gliderGroup, velArrow, accArrow);

      let localT = 0;
      resetKindState = () => {
        localT = 0;
      };
      updateKindScene = (_t, dt) => {
        const a = paramARef.current;
        const v0 = paramBRef.current;
        localT += dt;
        // Loop smoothly within 9m track
        let x = v0 * localT + 0.5 * a * localT * localT;
        if (x > 8.6 || x < -0.5) {
          localT = 0;
          x = 0;
        }
        const v = v0 + a * localT;
        gliderGroup.position.x = -4.3 + x;

        velArrow.position.set(gliderGroup.position.x, -0.65, 0);
        const vDir = v >= 0 ? 1 : -1;
        velArrow.setDirection(_vec3.set(vDir, 0, 0));
        velArrow.setLength(Math.max(0.25, Math.min(2.6, Math.abs(v) * 0.35)), 0.25, 0.14);

        accArrow.visible = Math.abs(a) > 0.05;
        accArrow.position.set(gliderGroup.position.x, -0.32, 0);
        accArrow.setDirection(_vec3.set(a >= 0 ? 1 : -1, 0, 0));
        accArrow.setLength(Math.max(0.25, Math.min(2.2, Math.abs(a) * 0.55)), 0.25, 0.14);

        setReadout([
          { label: 'زمان (t)', value: `${localT.toFixed(2)} s` },
          { label: 'جابه‌جایی (Δx)', value: `${x.toFixed(2)} m` },
          { label: 'سرعت لحظه‌ای (v)', value: `${v.toFixed(2)} m/s` },
        ]);
      };
    } else if (kind === 'circular-motion') {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 0.6, 28), darkMetal);
      pedestal.position.set(0, -1.8, 0);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.35, 24), brushedSteel);
      hub.position.set(0, 0, 0);

      const trackGeo = new THREE.TorusGeometry(2.6, 0.04, 14, 72);
      trackGeo.rotateX(Math.PI / 2);
      const trackRing = new THREE.Mesh(trackGeo, darkMetal);

      const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), brushedSteel);
      armMesh.rotation.z = Math.PI / 2;

      const orbiter = new THREE.Group();
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), brassMat);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 12, 24), cyanGlowMat);
      collar.rotation.x = Math.PI / 2;
      orbiter.add(sphere, collar);

      const velArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 1.4, 0x38bdf8, 0.3, 0.16);
      const accArrow = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.2, 0xf43f5e, 0.3, 0.16);

      simGroup.add(pedestal, hub, trackRing, armMesh, orbiter, velArrow, accArrow);

      let theta = 0;
      resetKindState = () => {
        theta = 0;
      };
      updateKindScene = (_t, dt) => {
        const r = paramARef.current;
        const v = paramBRef.current;
        const omega = v / r;
        theta += omega * dt;

        const scaleR = r / 2.6;
        trackRing.scale.set(scaleR, 1, scaleR);

        const px = r * Math.cos(theta);
        const pz = r * Math.sin(theta);
        orbiter.position.set(px, 0, pz);

        armMesh.scale.set(1, r, 1);
        armMesh.position.set(px * 0.5, 0, pz * 0.5);
        armMesh.rotation.set(0, -theta, Math.PI / 2);

        // Velocity tangent (-sin, 0, cos)
        velArrow.position.set(px, 0, pz);
        velArrow.setDirection(_vec3.set(-Math.sin(theta), 0, Math.cos(theta)).normalize());
        velArrow.setLength(Math.min(2.4, Math.max(0.6, v * 0.36)), 0.28, 0.15);

        // Centripetal acceleration inward (-cos, 0, -sin)
        const ac = (v * v) / r;
        accArrow.position.set(px, 0, pz);
        accArrow.setDirection(_vec3.set(-Math.cos(theta), 0, -Math.sin(theta)).normalize());
        accArrow.setLength(Math.min(r * 0.85, Math.max(0.5, ac * 0.2)), 0.28, 0.15);

        setReadout([
          { label: 'تندی زاویه‌ای (ω)', value: `${omega.toFixed(2)} rad/s` },
          { label: 'شتاب مرکزگرا (a_c)', value: `${ac.toFixed(2)} m/s²` },
          { label: 'دوره چرخش (T)', value: `${((2 * Math.PI) / omega).toFixed(2)} s` },
        ]);
      };
    } else if (kind === 'pendulum-spring') {
      // Top frame gantry
      const frameTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.4), darkMetal);
      frameTop.position.set(0, 2.25, 0);
      const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.35, 16), brushedSteel);
      pillarL.position.set(-2.0, 0.08, 0);
      const pillarR = pillarL.clone();
      pillarR.position.set(2.0, 0.08, 0);
      simGroup.add(frameTop, pillarL, pillarR);

      // Pendulum rig
      const pendulumPivot = new THREE.Group();
      pendulumPivot.position.set(0, 2.16, 0);
      const rodMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 12), brushedSteel);
      const bobGroup = new THREE.Group();
      const bobSphere = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 28), brassMat);
      const bobRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 12, 24), darkMetal);
      bobRing.rotation.x = Math.PI / 2;
      bobGroup.add(bobSphere, bobRing);
      pendulumPivot.add(rodMesh, bobGroup);
      simGroup.add(pendulumPivot);

      // Spring-mass rig (helical coil via dynamic TubeGeometry or segmented cylinder rings)
      const springGroup = new THREE.Group();
      springGroup.position.set(0, 2.16, 0);
      const coilCount = 14;
      const coilMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.85 });
      const coils: THREE.Mesh[] = [];
      for (let i = 0; i < coilCount; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 22), coilMat);
        ring.rotation.x = Math.PI / 2 - 0.18;
        springGroup.add(ring);
        coils.push(ring);
      }
      const massBlock = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), cyanGlowMat);
      springGroup.add(massBlock);
      simGroup.add(springGroup);

      let elapsed = 0;
      resetKindState = () => {
        elapsed = 0;
      };
      updateKindScene = (_t, dt) => {
        elapsed += dt;
        const mode = Math.round(paramBRef.current); // 1 = pendulum, 2 = spring
        const val = paramARef.current;

        if (mode === 1) {
          pendulumPivot.visible = true;
          springGroup.visible = false;
          const g = 9.8;
          const L = val; // 1.0 to 3.2 m
          const omega = Math.sqrt(g / L);
          const T = (2 * Math.PI) / omega;
          const maxAngle = 0.42; // ~24 deg (small-angle SHM)
          const theta = maxAngle * Math.cos(omega * elapsed);
          const visualL = 1.2 + L * 0.72;

          pendulumPivot.rotation.z = theta;
          rodMesh.scale.set(1, visualL, 1);
          rodMesh.position.y = -visualL * 0.5;
          bobGroup.position.y = -visualL;

          setReadout([
            { label: 'دوره آونگ (T)', value: `${T.toFixed(2)} s` },
            { label: 'بسامد زاویه‌ای (ω)', value: `${omega.toFixed(2)} rad/s` },
            { label: 'زاویه لحظه‌ای (θ)', value: `${THREE.MathUtils.radToDeg(theta).toFixed(1)}°` },
          ]);
        } else {
          pendulumPivot.visible = false;
          springGroup.visible = true;
          const k = 12 * val; // N/m
          const m = 1.0; // kg
          const omega = Math.sqrt(k / m);
          const T = (2 * Math.PI) / omega;
          const yDisp = 0.62 * Math.cos(omega * elapsed);
          const totalLen = 2.15 + yDisp;

          for (let i = 0; i < coilCount; i++) {
            const frac = (i + 0.5) / coilCount;
            coils[i].position.y = -frac * totalLen;
          }
          massBlock.position.y = -totalLen - 0.3;

          setReadout([
            { label: 'ثابت فنر (k)', value: `${k.toFixed(1)} N/m` },
            { label: 'دوره تناوب (T)', value: `${T.toFixed(2)} s` },
            { label: 'جابه‌جایی (y)', value: `${yDisp.toFixed(2)} m` },
          ]);
        }
      };
    } else if (kind === 'wave-interference') {
      // 3D two-source interference wave tank surface
      const segs = 64;
      const surfaceGeo = new THREE.PlaneGeometry(7.2, 7.2, segs, segs);
      surfaceGeo.rotateX(-Math.PI / 2);
      const surfaceMat = new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x0e7490,
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.2,
        wireframe: false,
        flatShading: false,
      });
      const waterMesh = new THREE.Mesh(surfaceGeo, surfaceMat);

      const tankRim = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.35, 7.5), darkMetal);
      tankRim.position.y = -0.35;

      const dipper1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 16), brassMat);
      const dipper2 = dipper1.clone();
      simGroup.add(tankRim, waterMesh, dipper1, dipper2);

      let elapsed = 0;
      resetKindState = () => {
        elapsed = 0;
      };
      updateKindScene = (_t, dt) => {
        elapsed += dt;
        const d = paramARef.current; // distance between sources
        const lambda = paramBRef.current; // wavelength
        const k = (2 * Math.PI) / lambda;
        const omega = 4.2;
        const s1x = -d * 0.5;
        const s2x = d * 0.5;

        dipper1.position.set(s1x, 0.45 + 0.12 * Math.sin(-omega * elapsed), 0);
        dipper2.position.set(s2x, 0.45 + 0.12 * Math.sin(-omega * elapsed), 0);

        const posAttr = surfaceGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          const r1 = Math.sqrt((x - s1x) * (x - s1x) + z * z + 0.15);
          const r2 = Math.sqrt((x - s2x) * (x - s2x) + z * z + 0.15);
          const y = 0.22 * (Math.sin(k * r1 - omega * elapsed) + Math.sin(k * r2 - omega * elapsed));
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
        surfaceGeo.computeVertexNormals();

        setReadout([
          { label: 'فاصله دو چشمه (d)', value: `${d.toFixed(2)} m` },
          { label: 'طول موج (λ)', value: `${lambda.toFixed(2)} m` },
          { label: 'نسبت d/λ', value: `${(d / lambda).toFixed(2)}` },
        ]);
      };
    } else if (kind === 'atomic-bohr') {
      // Educational Bohr model: Nucleus + quantized orbit rings n=1..4 + orbiting electron
      const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xbe123c,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      }));
      simGroup.add(nucleus);

      const orbitRadii = [0.85, 1.55, 2.3, 3.1];
      const orbitRings: THREE.Mesh[] = [];
      orbitRadii.forEach((r) => {
        const ringGeo = new THREE.TorusGeometry(r, 0.022, 12, 72);
        ringGeo.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0x64748b,
          roughness: 0.4,
          metalness: 0.6,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        simGroup.add(ring);
        orbitRings.push(ring);
      });

      const electron = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), cyanGlowMat);
      simGroup.add(electron);

      let angle = 0;
      let currentR = orbitRadii[2];
      resetKindState = () => {
        angle = 0;
      };
      updateKindScene = (_t, dt) => {
        const n = Math.min(4, Math.max(1, Math.round(paramARef.current)));
        const speedMult = paramBRef.current;
        const targetR = orbitRadii[n - 1];
        currentR = THREE.MathUtils.damp(currentR, targetR, 6, dt);

        orbitRings.forEach((ring, idx) => {
          const mat = ring.material as THREE.MeshStandardMaterial;
          if (idx === n - 1) {
            mat.color.setHex(0x22d3ee);
            mat.emissive.setHex(0x0891b2);
            mat.emissiveIntensity = 0.5;
          } else {
            mat.color.setHex(0x64748b);
            mat.emissiveIntensity = 0;
          }
        });

        const omega = (2.8 / Math.sqrt(currentR)) * speedMult;
        angle += omega * dt;
        electron.position.set(currentR * Math.cos(angle), 0, currentR * Math.sin(angle));

        const energy = -13.6 / (n * n);
        setReadout([
          { label: 'عدد کوانتومی (n)', value: `${n}` },
          { label: 'انرژی تراز (E_n)', value: `${energy.toFixed(2)} eV` },
          { label: 'انرژی بستگی', value: `${Math.abs(energy).toFixed(2)} eV` },
        ]);
      };
    } else if (kind === 'nuclear-decay') {
      // Educational 3D nuclear lattice cluster of decaying nuclei
      const maxCount = 40;
      const nucGeo = new THREE.SphereGeometry(0.24, 18, 18);
      const parentMat = new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0x9f1239,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.3,
      });
      const daughterMat = new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        roughness: 0.35,
        metalness: 0.5,
      });

      const meshes: { mesh: THREE.Mesh; decayTime: number; basePos: THREE.Vector3 }[] = [];
      const initCluster = (n0: number, halfLife: number) => {
        meshes.forEach((item) => simGroup.remove(item.mesh));
        meshes.length = 0;
        const count = Math.min(maxCount, Math.max(8, Math.round(n0)));
        const cols = Math.ceil(Math.sqrt(count));
        const lambda = Math.LN2 / Math.max(0.5, halfLife);
        for (let i = 0; i < count; i++) {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const x = (col - (cols - 1) / 2) * 0.72;
          const z = (row - (cols - 1) / 2) * 0.72;
          const m = new THREE.Mesh(nucGeo, parentMat.clone());
          m.position.set(x, 0.2, z);
          simGroup.add(m);
          // Exponential decay sample time
          const u = Math.max(0.01, Math.random());
          const tDecay = -Math.log(u) / lambda;
          meshes.push({ mesh: m, decayTime: tDecay, basePos: new THREE.Vector3(x, 0.2, z) });
        }
      };

      let elapsed = 0;
      let lastN0 = Math.round(paramBRef.current);
      let lastHL = paramARef.current;
      initCluster(lastN0, lastHL);

      resetKindState = () => {
        elapsed = 0;
        lastN0 = Math.round(paramBRef.current);
        lastHL = paramARef.current;
        initCluster(lastN0, lastHL);
      };

      updateKindScene = (_t, dt) => {
        const curN0 = Math.round(paramBRef.current);
        const curHL = paramARef.current;
        if (curN0 !== lastN0 || Math.abs(curHL - lastHL) > 0.05) {
          elapsed = 0;
          lastN0 = curN0;
          lastHL = curHL;
          initCluster(curN0, curHL);
        }
        elapsed += dt;
        let remaining = 0;
        for (let i = 0; i < meshes.length; i++) {
          const item = meshes[i];
          const decayed = elapsed >= item.decayTime;
          if (!decayed) {
            remaining++;
            item.mesh.material = parentMat;
            item.mesh.position.y = item.basePos.y + 0.06 * Math.sin(elapsed * 4 + i);
          } else {
            item.mesh.material = daughterMat;
            item.mesh.position.y = item.basePos.y - 0.1;
          }
        }
        const theoretical = curN0 * Math.pow(0.5, elapsed / curHL);
        setReadout([
          { label: 'زمان (t)', value: `${elapsed.toFixed(1)} s` },
          { label: 'هسته‌های فعال', value: `${remaining} / ${meshes.length}` },
          { label: 'پیش‌بینی نظری N(t)', value: `${theoretical.toFixed(1)}` },
        ]);
      };
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let totalTime = 0;
    let disposed = false;

    const requestRender = () => {
      if (disposed || isPlayingRef.current) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        updateKindScene(totalTime, 0);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) {
          afterSoftwareDraw(renderer, done, (id) => {
            frameId = id;
          });
        } else {
          done();
        }
      });
    };

    const tick = () => {
      if (disposed || !isPlayingRef.current) return;
      const now = performance.now();
      const dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;
      totalTime += dt;

      controls.update();
      updateKindScene(totalTime, dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterSoftwareDraw(
          renderer,
          tick,
          (id) => {
            frameId = id;
          },
          70,
        );
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const onControlChange = () => {
      if (!isPlayingRef.current) requestRender();
    };
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container || disposed) return;
      const rw = container.clientWidth || 640;
      const rh = container.clientHeight || 380;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      if (!isPlayingRef.current) requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    handlesRef.current = {
      renderer,
      scene,
      camera,
      requestRender,
      resumeLoop: () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        lastTime = performance.now();
        tick();
      },
      resetSim: () => {
        totalTime = 0;
        resetKindState();
        updateKindScene(0, 0);
        if (!isPlayingRef.current) requestRender();
      },
      updateTheme: (dark: boolean) => {
        const bg = dark ? 0x070b14 : 0xf1f5f9;
        scene.background = new THREE.Color(bg);
        scene.fog = new THREE.FogExp2(bg, 0.018);
        hemiLight.color.setHex(dark ? 0x7dd3fc : 0xe0f2fe);
        hemiLight.groundColor.setHex(dark ? 0x0f172a : 0x94a3b8);
        rimLight.intensity = dark ? 1.05 : 0.55;
        const tex = createLabFloorTexture(renderer, dark);
        floorMat.map?.dispose();
        floorMat.map = tex;
        floorMat.needsUpdate = true;
        if (!isPlayingRef.current) requestRender();
      },
    };

    if (isPlayingRef.current) tick();
    else requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposeObject3D(scene);
      pmremTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      handlesRef.current = null;
    };
  }, [kind, webglOk]);

  useEffect(() => {
    const h = handlesRef.current;
    if (!h) return;
    if (isPlaying) h.resumeLoop();
    else h.requestRender();
  }, [isPlaying]);

  useEffect(() => {
    handlesRef.current?.updateTheme(theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (!isPlaying) handlesRef.current?.requestRender();
  }, [paramA, paramB, isPlaying]);

  return (
    <div className="space-y-4">
      <div className="relative h-[300px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-[380px] lg:h-[420px] dark:border-slate-800 dark:bg-[#070B14]">
        {!webglOk || contextLost ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              نمایشگر سه‌بعدی WebGL در دسترس نیست.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        )}

        <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
          <div className="rounded-lg border border-slate-300/80 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700/80 dark:bg-slate-900/92 dark:text-slate-100">
            {title}
          </div>
          <button
            type="button"
            onClick={() => {
              const h = handlesRef.current;
              if (h) exportRendererPng(h.renderer, h.scene, h.camera, `physics-lab-${kind}.png`);
            }}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-300/80 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/92 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>ذخیره تصویر</span>
          </button>
        </div>

        {/* Bottom Play/Pause/Reset Dock */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-300/90 bg-white/95 px-3 py-1.5 shadow-sm dark:border-slate-700/90 dark:bg-slate-900/95">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-cyan-600 px-3 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'توقف' : 'شروع'}</span>
          </button>
          <button
            type="button"
            onClick={() => handlesRef.current?.resetSim()}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی</span>
          </button>
        </div>
      </div>

      {/* Controls & Readouts Deck */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-[#0D1526]">
        {kind === 'linear-motion' && (
          <>
            <SliderControl label="شتاب حرکت (a)" value={paramA} min={-1} max={3} step={0.1} unit="m/s²" onChange={setParamA} />
            <SliderControl label="سرعت اولیه (v₀)" value={paramB} min={0} max={4} step={0.2} unit="m/s" onChange={setParamB} />
          </>
        )}
        {kind === 'circular-motion' && (
          <>
            <SliderControl label="شعاع مسیر (r)" value={paramA} min={1.2} max={3.6} step={0.1} unit="m" onChange={setParamA} />
            <SliderControl label="تندی خطی (v)" value={paramB} min={1.0} max={6.0} step={0.2} unit="m/s" onChange={setParamB} />
          </>
        )}
        {kind === 'pendulum-spring' && (
          <>
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">نوع نوسانگر</span>
              <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setParamB(1)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium ${paramB === 1 ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-700 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  آونگ ساده
                </button>
                <button
                  type="button"
                  onClick={() => setParamB(2)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium ${paramB === 2 ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-700 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  فنر و جرم
                </button>
              </div>
            </div>
            <SliderControl
              label={paramB === 1 ? 'طول آونگ (L)' : 'ضریب سختی فنر'}
              value={paramA}
              min={1.0}
              max={3.2}
              step={0.1}
              unit={paramB === 1 ? 'm' : '×12 N/m'}
              onChange={setParamA}
            />
          </>
        )}
        {kind === 'wave-interference' && (
          <>
            <SliderControl label="فاصله دو چشمه (d)" value={paramA} min={0.8} max={4.4} step={0.2} unit="m" onChange={setParamA} />
            <SliderControl label="طول موج (λ)" value={paramB} min={0.7} max={2.4} step={0.1} unit="m" onChange={setParamB} />
          </>
        )}
        {kind === 'atomic-bohr' && (
          <>
            <SliderControl label="تراز انرژی الکترون (n)" value={paramA} min={1} max={4} step={1} unit="تراز" onChange={setParamA} />
            <SliderControl label="تندی نمایش چرخش" value={paramB} min={0.4} max={2.0} step={0.2} unit="×" onChange={setParamB} />
          </>
        )}
        {kind === 'nuclear-decay' && (
          <>
            <SliderControl label="نیمه‌عمر نمونه (T½)" value={paramA} min={1.5} max={10.0} step={0.5} unit="s" onChange={setParamA} />
            <SliderControl label="تعداد هسته اولیه (N₀)" value={paramB} min={12} max={40} step={4} unit="هسته" onChange={setParamB} />
          </>
        )}

        {/* Live telemetry column */}
        <div className="flex flex-col justify-center gap-1.5 border-t border-slate-200 pt-3 sm:col-span-2 lg:col-span-1 lg:border-t-0 lg:border-r lg:pt-0 lg:pr-4 dark:border-slate-800">
          {readout.map((r) => (
            <div key={r.label} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">{r.label}</span>
              <span dir="ltr" className="font-mono font-semibold text-slate-900 tabular-nums dark:text-cyan-300">
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        راهنمای آزمایش: {guideNote}
      </p>
    </div>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="flex flex-col justify-center gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span dir="ltr" className="font-mono font-semibold text-cyan-700 tabular-nums dark:text-cyan-400">
          {Number(value.toFixed(2))} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange( parseFloat(e.target.value) )}
        className="lab-slider w-full bg-slate-200 dark:bg-slate-700"
      />
    </label>
  );
}
