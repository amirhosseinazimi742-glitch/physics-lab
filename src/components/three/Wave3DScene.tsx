import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Camera, Download, Pause, Play, RotateCcw } from 'lucide-react';
import { WaveParameters, computeWaveDerived } from '../../physics/waveEngine';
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

interface Wave3DSceneProps {
  params: WaveParameters;
  isPlaying: boolean;
  simTimeRef: React.MutableRefObject<number>;
  onTimeTick?: (t: number) => void;
  onTogglePlay: () => void;
  onReset: () => void;
  showMarkedParticle: boolean;
  showWaveRibbon: boolean;
}

type CameraPreset = 'perspective' | 'side' | 'top';

// Module-scope reusable math objects for zero GC inside render loop
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3(0, 0.3, 0);

const PARTICLE_COUNT = 49;
const X_SPAN = 12; // -6m to +6m -> mapped to 0..12m on ruler
const RIBBON_SEGMENTS = 140;

export function Wave3DScene({
  params,
  isPlaying,
  simTimeRef,
  onTimeTick,
  onTogglePlay,
  onReset,
  showMarkedParticle,
  showWaveRibbon,
}: Wave3DSceneProps) {
  const { theme } = useTheme();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglOk] = useState(() => isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('perspective');

  // Mutable refs so React prop changes never recreate the WebGL scene
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const onTimeTickRef = useRef(onTimeTick);
  onTimeTickRef.current = onTimeTick;
  const showParticleRef = useRef(showMarkedParticle);
  showParticleRef.current = showMarkedParticle;
  const showRibbonRef = useRef(showWaveRibbon);
  showRibbonRef.current = showWaveRibbon;

  // Imperative handles exposed to buttons
  const sceneHandlesRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    requestRender: () => void;
    resumeLoop: () => void;
    setPreset: (preset: CameraPreset) => void;
    updateTheme: (dark: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglOk) return;

    const isSoftwareGl = detectSoftwareGl();
    const isDark = theme === 'dark';

    const scene = new THREE.Scene();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 3.8, 11.2);

    const renderer = createLabRenderer(container, isSoftwareGl);
    const { pmremTexture, hemiLight, keyLight, rimLight } = setupLabEnvironmentAndLights(
      scene,
      renderer,
      isDark,
      isSoftwareGl,
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0.3, 0);
    controls.update();

    // Ground plane with lab grid & contact grounding
    const floorTex = createLabFloorTexture(renderer, isDark);
    const floorGeo = new THREE.PlaneGeometry(42, 42);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.35;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Composite Lab Bench Apparatus (3-12 part procedural group)
    const apparatusGroup = new THREE.Group();
    scene.add(apparatusGroup);

    const baseBeamMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x162033 : 0x334155,
      roughness: 0.42,
      metalness: 0.72,
    });
    const steelAccentMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.22,
      metalness: 0.9,
    });
    const rulerTex = createCalibratedRulerTexture(renderer, isDark);
    const rulerMat = new THREE.MeshStandardMaterial({
      map: rulerTex,
      roughness: 0.5,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    // 1. Main optical rail bed
    const railBed = new THREE.Mesh(new THREE.BoxGeometry(X_SPAN + 1.2, 0.24, 1.5), baseBeamMat);
    railBed.position.set(0, -1.95, 0);
    railBed.receiveShadow = !isSoftwareGl;
    railBed.castShadow = !isSoftwareGl;
    apparatusGroup.add(railBed);

    // 2. Calibrated Ruler strip on front edge of rail
    const rulerStrip = new THREE.Mesh(new THREE.PlaneGeometry(X_SPAN, 0.5), rulerMat);
    rulerStrip.position.set(0, -1.825, 0.45);
    rulerStrip.rotation.x = -Math.PI / 2;
    apparatusGroup.add(rulerStrip);

    // 3. Support Pedestals (left & right)
    const pedestalGeo = new THREE.CylinderGeometry(0.28, 0.42, 0.32, 24);
    const leftPedestal = new THREE.Mesh(pedestalGeo, steelAccentMat);
    leftPedestal.position.set(-X_SPAN / 2, -2.19, 0);
    const rightPedestal = new THREE.Mesh(pedestalGeo, steelAccentMat);
    rightPedestal.position.set(X_SPAN / 2, -2.19, 0);
    apparatusGroup.add(leftPedestal, rightPedestal);

    // 4. End Anchor Towers + Equilibrium Tension Wire
    const towerGeo = new THREE.CylinderGeometry(0.08, 0.11, 2.2, 20);
    const leftTower = new THREE.Mesh(towerGeo, steelAccentMat);
    leftTower.position.set(-X_SPAN / 2 - 0.35, -0.85, 0);
    const rightTower = new THREE.Mesh(towerGeo, steelAccentMat);
    rightTower.position.set(X_SPAN / 2 + 0.35, -0.85, 0);
    apparatusGroup.add(leftTower, rightTower);

    // 5. Equilibrium Reference Axis (y = 0)
    const eqLineGeo = new THREE.CylinderGeometry(0.015, 0.015, X_SPAN + 0.7, 12);
    eqLineGeo.rotateZ(Math.PI / 2);
    const eqLineMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x475569 : 0x64748b,
      roughness: 0.4,
      metalness: 0.5,
    });
    const eqLine = new THREE.Mesh(eqLineGeo, eqLineMat);
    eqLine.position.set(0, 0.3, 0);
    apparatusGroup.add(eqLine);

    // 6. Instanced Oscillator Beads (49 particles oscillating vertically)
    const beadGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const beadMat = new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 0.85,
    });
    const beadsInstanced = new THREE.InstancedMesh(beadGeo, beadMat, PARTICLE_COUNT);
    beadsInstanced.castShadow = !isSoftwareGl;
    beadsInstanced.frustumCulled = false;
    scene.add(beadsInstanced);

    // 7. Instanced Vertical Displacement Rods connecting equilibrium/rail to beads
    const rodGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 8);
    const rodMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x38bdf8 : 0x0284c7,
      roughness: 0.35,
      metalness: 0.6,
      transparent: true,
      opacity: 0.55,
    });
    const rodsInstanced = new THREE.InstancedMesh(rodGeo, rodMat, PARTICLE_COUNT);
    rodsInstanced.frustumCulled = false;
    scene.add(rodsInstanced);

    // 8. Highlighted Single Reference Particle (x = 0, golden sphere showing pure vertical SHM)
    const highlightGeo = new THREE.SphereGeometry(0.175, 28, 28);
    const highlightMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.55,
      clearcoat: 1,
    });
    const highlightSphere = new THREE.Mesh(highlightGeo, highlightMat);
    highlightSphere.castShadow = !isSoftwareGl;
    scene.add(highlightSphere);

    // 9. Continuous Wave Ribbon / Tube Mesh along the wave profile
    const ribbonGeo = new THREE.BufferGeometry();
    const ribbonPositions = new Float32Array((RIBBON_SEGMENTS + 1) * 2 * 3);
    const ribbonIndices: number[] = [];
    for (let i = 0; i < RIBBON_SEGMENTS; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      ribbonIndices.push(a, b, c, b, d, c);
    }
    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPositions, 3));
    ribbonGeo.setIndex(ribbonIndices);
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: isDark ? 0.35 : 0.15,
      roughness: 0.25,
      metalness: 0.25,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.frustumCulled = false;
    scene.add(ribbonMesh);

    // 10. Propagation Direction Arrow above apparatus
    const arrowDir = new THREE.Vector3(1, 0, 0);
    const propArrow = new THREE.ArrowHelper(arrowDir, new THREE.Vector3(-2.5, 2.25, 0), 5, 0x38bdf8, 0.42, 0.22);
    scene.add(propArrow);

    // Animation & Render State
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isTransitioningCam = false;
    let lastTimestamp = performance.now();
    let lastUiReport = 0;
    let disposed = false;

    const updateWaveGeometry = (t: number) => {
      const p = paramsRef.current;
      const { waveNumber, angularFrequency } = computeWaveDerived(p);
      const yCenter = 0.3;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const xWorld = -X_SPAN / 2 + (i / (PARTICLE_COUNT - 1)) * X_SPAN;
        const xPhys = xWorld + X_SPAN / 2; // 0 to 12m
        const y = p.amplitude * Math.sin(waveNumber * xPhys - angularFrequency * t);

        _pos.set(xWorld, yCenter + y, 0);
        _scale.set(1, 1, 1);
        _mat4.compose(_pos, _quat, _scale);
        beadsInstanced.setMatrixAt(i, _mat4);

        const rodLen = Math.max(0.02, Math.abs(y));
        _pos.set(xWorld, yCenter + y * 0.5, 0);
        _scale.set(1, rodLen, 1);
        _mat4.compose(_pos, _quat, _scale);
        rodsInstanced.setMatrixAt(i, _mat4);
      }
      beadsInstanced.instanceMatrix.needsUpdate = true;
      rodsInstanced.instanceMatrix.needsUpdate = true;

      // Marked particle at xPhys = 6m (world x = 0)
      highlightSphere.visible = showParticleRef.current;
      if (showParticleRef.current) {
        const yMid = p.amplitude * Math.sin(waveNumber * 6 - angularFrequency * t);
        highlightSphere.position.set(0, yCenter + yMid, 0);
      }

      // Continuous 3D wave ribbon (depth Z = -0.35 to +0.35)
      ribbonMesh.visible = showRibbonRef.current;
      if (showRibbonRef.current) {
        const posAttr = ribbonGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
          const xWorld = -X_SPAN / 2 + (i / RIBBON_SEGMENTS) * X_SPAN;
          const xPhys = xWorld + X_SPAN / 2;
          const y = yCenter + p.amplitude * Math.sin(waveNumber * xPhys - angularFrequency * t);
          posAttr.setXYZ(i * 2, xWorld, y, -0.34);
          posAttr.setXYZ(i * 2 + 1, xWorld, y, 0.34);
        }
        posAttr.needsUpdate = true;
        ribbonGeo.computeVertexNormals();
      }
    };

    const stepCameraTransition = (dt: number) => {
      if (!isTransitioningCam) return false;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 6, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 6, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 6, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 6, dt);
      if (camera.position.distanceTo(_camTargetPos) < 0.03) {
        isTransitioningCam = false;
      }
      return isTransitioningCam;
    };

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
        const now = performance.now();
        const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
        lastTimestamp = now;

        const stillMovingCam = stepCameraTransition(dt);
        controls.update();
        updateWaveGeometry(simTimeRef.current);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMovingCam) requestRender();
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
      const dt = Math.min(0.08, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      simTimeRef.current += dt * paramsRef.current.timeScale;
      if (now - lastUiReport > 45 && onTimeTickRef.current) {
        lastUiReport = now;
        onTimeTickRef.current(simTimeRef.current);
      }

      stepCameraTransition(dt);
      controls.update();
      updateWaveGeometry(simTimeRef.current);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterSoftwareDraw(
          renderer,
          tick,
          (id) => {
            frameId = id;
          },
          60,
        );
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const onControlStart = () => {
      isTransitioningCam = false;
    };
    const onControlChange = () => {
      if (!isPlayingRef.current) requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    sceneHandlesRef.current = {
      renderer,
      scene,
      camera,
      controls,
      requestRender,
      resumeLoop: () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        lastTimestamp = performance.now();
        tick();
      },
      setPreset: (preset: CameraPreset) => {
        if (preset === 'perspective') _camTargetPos.set(0, 3.8, 11.2);
        if (preset === 'side') _camTargetPos.set(0, 0.35, 11.8);
        if (preset === 'top') _camTargetPos.set(0, 12.2, 0.6);
        _camTargetLook.set(0, 0.3, 0);
        isTransitioningCam = true;
        if (!isPlayingRef.current) requestRender();
      },
      updateTheme: (dark: boolean) => {
        const bg = dark ? 0x070b14 : 0xf1f5f9;
        scene.background = new THREE.Color(bg);
        scene.fog = new THREE.FogExp2(bg, 0.018);
        hemiLight.color.setHex(dark ? 0x7dd3fc : 0xe0f2fe);
        hemiLight.groundColor.setHex(dark ? 0x0f172a : 0x94a3b8);
        hemiLight.intensity = dark ? 0.65 : 0.85;
        rimLight.intensity = dark ? 1.05 : 0.55;
        baseBeamMat.color.setHex(dark ? 0x162033 : 0x334155);
        ribbonMat.emissiveIntensity = dark ? 0.35 : 0.15;

        const nextFloorTex = createLabFloorTexture(renderer, dark);
        floorMat.map?.dispose();
        floorMat.map = nextFloorTex;
        floorMat.needsUpdate = true;

        const nextRulerTex = createCalibratedRulerTexture(renderer, dark);
        rulerMat.map?.dispose();
        rulerMat.map = nextRulerTex;
        rulerMat.needsUpdate = true;

        if (!isPlayingRef.current) requestRender();
      },
    };

    // Initial render
    updateWaveGeometry(simTimeRef.current);
    if (isPlayingRef.current) {
      tick();
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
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
      sceneHandlesRef.current = null;
    };
  }, [webglOk]);

  useEffect(() => {
    const h = sceneHandlesRef.current;
    if (!h) return;
    if (isPlaying) {
      h.resumeLoop();
    } else {
      h.requestRender();
    }
  }, [isPlaying]);

  // Update theme dynamically without tearing down scene
  useEffect(() => {
    sceneHandlesRef.current?.updateTheme(theme === 'dark');
  }, [theme]);

  // Re-render when paused and parameters or toggles change
  useEffect(() => {
    if (!isPlaying) {
      sceneHandlesRef.current?.requestRender();
    }
  }, [params, showMarkedParticle, showWaveRibbon, isPlaying]);

  if (!webglOk || contextLost) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          شتاب‌دهنده سه‌بعدی WebGL در این مرورگر در دسترس نیست.
        </p>
        <p className="max-w-md text-xs text-slate-600 dark:text-slate-400">
          می‌توانید از نمودار دوبعدی همگام و ماشین‌حساب موج در همین صفحه برای مشاهده رفتار موج استفاده کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[410px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-[460px] dark:border-slate-800 dark:bg-[#070B14]">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top minimal overlay legend (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-center justify-between gap-2">
        <div className="rounded-lg border border-slate-300/80 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700/80 dark:bg-slate-900/92 dark:text-slate-200">
          نمای سه‌بعدی موج عرضی پیشرو · چرخش و زوم با ماوس
        </div>
        <button
          type="button"
          onClick={() => {
            const h = sceneHandlesRef.current;
            if (h) exportRendererPng(h.renderer, h.scene, h.camera, 'physics-lab-wave-3d.png');
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-300/80 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/92 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <Download className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>خروجی تصویر 3D</span>
        </button>
      </div>

      {/* Unified Bottom Control Dock (no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 flex w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/90 bg-white/95 px-3 py-2 shadow-sm dark:border-slate-700/90 dark:bg-slate-900/95">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cyan-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'توقف' : 'پخش'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی</span>
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <Camera className="mx-1 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          {(
            [
              { id: 'perspective', label: 'سه‌بعدی' },
              { id: 'side', label: 'جانبی' },
              { id: 'top', label: 'بالا' },
            ] as const
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => {
                setCameraPreset(cam.id);
                sceneHandlesRef.current?.setPreset(cam.id);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                cameraPreset === cam.id
                  ? 'bg-white text-cyan-700 shadow-xs dark:bg-slate-700 dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
