'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { STUDIO_ASSETS } from '@/lib/studio-data';
import {
  buildEpsonSCF530,
  buildHeatPress4060,
  buildWhiteTrimPolo,
  createContactShadowTexture,
  createEnhancedArtworkTexture,
  createEpsonScreenTexture,
  createFallbackSaigonTexture,
  createPidReadoutTexture,
  updateTransferSheetCurve,
} from './sublimationSceneBuilders';

interface Sublimation3DCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  resolvedTheme: 'light' | 'dark';
  onWebGLError: () => void;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

interface BurstParticle {
  dir: THREE.Vector3;
  speed: number;
  rotSpeed: THREE.Vector3;
  baseScale: number;
  phaseOffset: number;
  isSteam: boolean;
}

export function Sublimation3DCanvas({
  scrollProgressRef,
  resolvedTheme,
  onWebGLError,
}: Sublimation3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<'light' | 'dark'>(resolvedTheme);

  useEffect(() => {
    themeRef.current = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP) via renderer string only
    let isSoftwareGl = false;
    let hasWebGL = true;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        hasWebGL = false;
      } else {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      hasWebGL = false;
    }

    if (!hasWebGL) {
      onWebGLError();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onWebGLError();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Always keep the 3D studio stage dark so the white Epson SC-F530 printer
    // and white Polo shirt stand out crisply in both Light and Dark modes.
    const lightModeStageBg = new THREE.Color('#162030');
    const darkModeStageBg = new THREE.Color('#0C1320');
    const currentBg = new THREE.Color(
      themeRef.current === 'dark' ? darkModeStageBg : lightModeStageBg
    );
    scene.background = currentBg;
    scene.fog = new THREE.FogExp2(currentBg.getHex(), 0.042);

    // Mandatory Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(2.4, 2.35, 6.2);

    // Balanced 3-Point Studio Lighting (Warm key + Cool Hemisphere + Brand Orange Rim)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.95);
    keyLight.position.set(5.2, 8.4, 5.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf37021, 1.15);
    rimLight.position.set(-5.8, 3.2, -4.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.42);
    fillLight.position.set(-4.0, 2.0, 4.5);
    scene.add(fillLight);

    // Subtle architectural studio pedestal grid & contact shadow grounding
    const contactShadowTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.01;
    scene.add(contactPlane);

    const gridHelper = new THREE.GridHelper(16, 24, 0xf37021, 0x94a3b8);
    gridHelper.position.y = -0.03;
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.14;
    scene.add(gridHelper);

    // Procedural + Real Attached Artwork Textures
    const saigonTex = createFallbackSaigonTexture();
    const screenTex = createEpsonScreenTexture();
    const pidTex = createPidReadoutTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    saigonTex.anisotropy = maxAniso;
    screenTex.anisotropy = maxAniso;
    pidTex.anisotropy = maxAniso;

    let loadedPhotoTex: THREE.Texture | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      const enhancedTex = createEnhancedArtworkTexture(img, maxAniso);
      loadedPhotoTex = enhancedTex;
      transferFrontMat.map = enhancedTex;
      transferFrontMat.needsUpdate = true;
      polo.artworkMaterial.map = enhancedTex;
      polo.artworkMaterial.needsUpdate = true;
    };
    img.src = STUDIO_ASSETS.saigonArtwork;

    // 1. Epson SC-F530 Printer Assembly
    const epson = buildEpsonSCF530(screenTex);
    epson.group.position.set(0, 0, -0.4);
    scene.add(epson.group);

    // 2. Curved Sublimation Transfer Paper Sheet (Saigon Skyline)
    const sheetGeo = new THREE.PlaneGeometry(1.9, 1.42, 24, 16);
    const transferFrontMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xc8cdd4),
      map: saigonTex,
      envMapIntensity: 0.12,
      roughness: 0.52,
      metalness: 0.02,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });
    const transferSheet = new THREE.Mesh(sheetGeo, transferFrontMat);
    transferSheet.castShadow = true;
    scene.add(transferSheet);

    // 3. White Sublimation Polo Shirt with Red/Black Trim
    const polo = buildWhiteTrimPolo(saigonTex);
    polo.group.position.set(0, 1.35, 0.2);
    polo.group.scale.setScalar(0.01);
    scene.add(polo.group);

    // 4. Heavy-Duty Black & Red-Platen Clamshell Heat Press
    const heatPress = buildHeatPress4060(pidTex);
    heatPress.group.position.set(4.5, 0, -0.35);
    scene.add(heatPress.group);

    // 5. Thermal Wave Halo Ring (Phase 3)
    const heatRingGeo = new THREE.RingGeometry(0.9, 1.45, 48);
    const heatRingMat = new THREE.MeshBasicMaterial({
      color: 0xf37021,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const heatRing = new THREE.Mesh(heatRingGeo, heatRingMat);
    heatRing.rotation.x = -Math.PI / 2;
    heatRing.position.set(0, 0.85, 0.4);
    scene.add(heatRing);

    // 6. Instanced Kinetic Particle Pool (Thermal #F37021 sparks + CMYK ink droplets + steam)
    const PARTICLE_COUNT = 150;
    const particleGeo = new THREE.OctahedronGeometry(0.055, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.2,
      emissive: new THREE.Color(0xf37021),
      emissiveIntensity: 0.25,
    });
    const particlesMesh = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
    particlesMesh.frustumCulled = false;

    const palette = [
      new THREE.Color('#F37021'),
      new THREE.Color('#FF8C42'),
      new THREE.Color('#00AEEF'),
      new THREE.Color('#EC008C'),
      new THREE.Color('#FFF200'),
      new THREE.Color('#F8FAFC'),
    ];
    const particlesData: BurstParticle[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const isSteam = i >= 115;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.abs(Math.cos(phi)) * 0.85 + 0.15,
        Math.sin(phi) * Math.sin(theta)
      ).normalize();

      particlesData.push({
        dir,
        speed: isSteam ? 0.9 + Math.random() * 1.1 : 1.6 + Math.random() * 2.8,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4
        ),
        baseScale: isSteam ? 0.65 + Math.random() * 0.9 : 0.45 + Math.random() * 0.95,
        phaseOffset: Math.random() * Math.PI * 2,
        isSteam,
      });

      particlesMesh.setColorAt(
        i,
        isSteam ? palette[5] : palette[i % 5]
      );
    }
    if (particlesMesh.instanceColor) {
      particlesMesh.instanceColor.needsUpdate = true;
    }
    scene.add(particlesMesh);

    // Mouse / pointer interactive tilt tracking
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLError();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smoothly damped scroll progress inside render loop
    let smoothP = scrollProgressRef.current;
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smoothly track scrollProgress and pointer
      smoothP = THREE.MathUtils.damp(smoothP, scrollProgressRef.current, 7.5, dt);
      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 6.0, dt);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 6.0, dt);

      // Sync studio stage dark shade smoothly across themes
      const targetBg = themeRef.current === 'dark' ? darkModeStageBg : lightModeStageBg;
      currentBg.lerp(targetBg, Math.min(1, dt * 8));
      scene.background = currentBg;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(currentBg);
      }

      // 4-Phase Sublimation Timeline:
      // Phase 1: 0.00 -> 0.25 (Epson SC-F530 prints curved Saigon Skyline sheet)
      // Phase 2: 0.25 -> 0.55 (Transfer sheet floats up, flips, aligns onto White Polo chest)
      // Phase 3: 0.55 -> 0.80 (Heat Press orbits in, clamps down at 200°C with glow & steam)
      // Phase 4: 0.80 -> 1.00 (Clamshell opens swiftly -> particle burst -> finished Polo floats interactively)

      const p1 = THREE.MathUtils.clamp(smoothP / 0.25, 0, 1);
      const p2 = THREE.MathUtils.clamp((smoothP - 0.25) / 0.30, 0, 1);
      const p3 = THREE.MathUtils.clamp((smoothP - 0.55) / 0.25, 0, 1);
      const p4 = THREE.MathUtils.clamp((smoothP - 0.80) / 0.20, 0, 1);

      const easeP1 = THREE.MathUtils.smoothstep(p1, 0, 1);
      const easeP2 = THREE.MathUtils.smoothstep(p2, 0, 1);
      const easeP3 = THREE.MathUtils.smoothstep(p3, 0, 1);
      const easeP4 = THREE.MathUtils.smoothstep(p4, 0, 1);

      // --- 1. EPSON SC-F530 MOTION ---
      const epsonExit = THREE.MathUtils.smoothstep(p2, 0.25, 0.95);
      epson.group.position.x = THREE.MathUtils.lerp(0.1, -6.2, epsonExit);
      epson.group.position.y = THREE.MathUtils.lerp(0, -0.35, epsonExit);
      epson.group.rotation.y = THREE.MathUtils.lerp(-0.22, -0.65, epsonExit) + pointer.x * 0.05;
      // Subtle printing micro-vibration during Phase 1
      if (smoothP < 0.27) {
        epson.group.position.z = -0.35 + Math.sin(elapsed * 42) * 0.005 * (0.2 + easeP1);
        epson.statusLedMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 8) * 0.5;
      } else {
        epson.group.position.z = -0.35;
        epson.statusLedMat.emissiveIntensity = 0.6;
      }
      epson.group.visible = epsonExit < 0.99;

      // --- 2. TRANSFER SHEET (SAIGON SKYLINE) MOTION ---
      const curlAmount = Math.max(0, 1 - easeP2 * 1.45);
      updateTransferSheetCurve(sheetGeo, curlAmount, elapsed);

      if (smoothP <= 0.25) {
        // Feeds smoothly out of the Epson output slot
        transferSheet.visible = true;
        transferFrontMat.opacity = THREE.MathUtils.clamp(easeP1 * 1.6, 0.12, 1);
        transferSheet.position.set(
          -0.14,
          THREE.MathUtils.lerp(0.32, 0.34, easeP1),
          THREE.MathUtils.lerp(0.25, 1.38, easeP1)
        );
        transferSheet.rotation.set(
          THREE.MathUtils.lerp(-1.45, -1.08, easeP1),
          epson.group.rotation.y,
          0
        );
        transferSheet.scale.setScalar(THREE.MathUtils.lerp(0.55, 0.92, easeP1));
      } else if (smoothP <= 0.55) {
        // Lifts up, arcs gracefully, flips onto Polo chest
        transferSheet.visible = true;
        transferFrontMat.opacity = 1;
        const arcHeight = Math.sin(easeP2 * Math.PI) * 0.95;
        transferSheet.position.set(
          THREE.MathUtils.lerp(-0.14, 0.0, easeP2),
          THREE.MathUtils.lerp(0.34, 1.18, easeP2) + arcHeight,
          THREE.MathUtils.lerp(1.38, 0.42, easeP2)
        );
        transferSheet.rotation.set(
          THREE.MathUtils.lerp(-1.08, 0.0, easeP2),
          THREE.MathUtils.lerp(-0.22, Math.PI * 2, easeP2),
          THREE.MathUtils.lerp(0, 0, easeP2)
        );
        transferSheet.scale.setScalar(THREE.MathUtils.lerp(0.92, 0.76, easeP2));
      } else if (smoothP <= 0.80) {
        // Lies flat onto the Polo on the red silicone platen as the press closes
        const settleOnPad = THREE.MathUtils.smoothstep(p3, 0, 0.42);
        const vanishUnderHeat = THREE.MathUtils.smoothstep(p3, 0.72, 0.98);
        transferSheet.visible = vanishUnderHeat < 0.98;
        transferFrontMat.opacity = 1 - vanishUnderHeat;
        transferSheet.position.set(
          0,
          THREE.MathUtils.lerp(1.18, heatPress.lowerPlatenTopY + 0.25, settleOnPad),
          THREE.MathUtils.lerp(0.42, 0.44, settleOnPad)
        );
        transferSheet.rotation.set(
          THREE.MathUtils.lerp(0, -Math.PI / 2, settleOnPad),
          0,
          0
        );
        transferSheet.scale.setScalar(0.75);
      } else {
        // Sublimation complete: transfer paper lifts away and fades
        transferSheet.visible = false;
      }

      // --- 3. WHITE TRIM POLO SHIRT MOTION ---
      const poloAppear = THREE.MathUtils.smoothstep(p2, 0.05, 0.55);
      const poloToPlaten = THREE.MathUtils.smoothstep(p3, 0.0, 0.42);
      const poloReveal = THREE.MathUtils.smoothstep(p4, 0.08, 0.78);

      if (smoothP < 0.24) {
        polo.group.visible = false;
      } else {
        polo.group.visible = true;
        if (smoothP < 0.55) {
          // Floating hero blank Polo awaiting alignment
          polo.group.scale.setScalar(THREE.MathUtils.lerp(0.2, 0.92, poloAppear));
          polo.group.position.set(
            0,
            1.32 + Math.sin(elapsed * 2.1) * 0.06,
            0.05
          );
          polo.group.rotation.set(
            pointer.y * 0.12,
            pointer.x * 0.24 + Math.sin(elapsed * 0.8) * 0.06,
            0
          );
          polo.artworkMaterial.opacity = 0;
        } else if (smoothP < 0.80) {
          // Lays flat onto the red silicone pad of the Heat Press
          polo.group.scale.setScalar(0.84);
          polo.group.position.set(
            0,
            THREE.MathUtils.lerp(1.32, heatPress.lowerPlatenTopY + 0.12, poloToPlaten),
            THREE.MathUtils.lerp(0.05, 0.44, poloToPlaten)
          );
          polo.group.rotation.set(
            THREE.MathUtils.lerp(0, -Math.PI / 2, poloToPlaten),
            0,
            0
          );
          // Artwork sublimates into fibers during peak heat press!
          polo.artworkMaterial.opacity = THREE.MathUtils.smoothstep(p3, 0.52, 0.88);
        } else {
          // Phase 4: Finished Polo rises dramatically and tilts interactively with mouse
          polo.group.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.06, poloReveal));
          polo.group.position.set(
            0,
            THREE.MathUtils.lerp(heatPress.lowerPlatenTopY + 0.12, 1.48, poloReveal) +
              Math.sin(elapsed * 2.4) * 0.07,
            THREE.MathUtils.lerp(0.44, 0.65, poloReveal)
          );
          polo.group.rotation.set(
            THREE.MathUtils.lerp(-Math.PI / 2, -0.05 + pointer.y * 0.22, poloReveal),
            pointer.x * 0.42 + Math.sin(elapsed * 1.1) * 0.09,
            -pointer.x * 0.05
          );
          polo.artworkMaterial.opacity = 1;
        }
      }

      // --- 4. CLAMSHELL HEAT PRESS 40x60 MOTION ---
      const pressEnter = THREE.MathUtils.smoothstep(p3, 0.0, 0.36);
      const pressClamp = THREE.MathUtils.smoothstep(p3, 0.36, 0.68);
      const pressOpen = THREE.MathUtils.smoothstep(p4, 0.0, 0.45);
      const pressRetreat = THREE.MathUtils.smoothstep(p4, 0.3, 0.95);

      if (smoothP < 0.50) {
        heatPress.group.visible = false;
      } else {
        heatPress.group.visible = true;
        heatPress.group.position.set(
          THREE.MathUtils.lerp(5.8, 0.0, pressEnter),
          THREE.MathUtils.lerp(0, -0.85, pressRetreat),
          THREE.MathUtils.lerp(-0.2, -1.65, pressRetreat)
        );
        heatPress.group.rotation.y =
          THREE.MathUtils.lerp(0.55, -0.26, pressEnter) + pointer.x * 0.04;

        // Hinge mechanics: Open (-0.78 rad) -> Clamped (-0.02 rad) -> Snaps Open (-0.86 rad)
        const clampAngle = THREE.MathUtils.lerp(-0.78, -0.02, pressClamp);
        const finalAngle = THREE.MathUtils.lerp(clampAngle, -0.88, pressOpen);
        heatPress.hingeGroup.rotation.x = finalAngle;

        // Thermal #F37021 glow peaks while clamped at 200°C
        const heatIntensity =
          smoothP >= 0.55 && smoothP <= 0.85
            ? Math.sin(THREE.MathUtils.clamp((smoothP - 0.60) / 0.24, 0, 1) * Math.PI)
            : 0;
        heatPress.thermalGlowMat.emissiveIntensity = heatIntensity * 2.4;
        heatRingMat.opacity = heatIntensity * 0.52;
        const ringPulse = 1 + Math.sin(elapsed * 10) * 0.08 + heatIntensity * 0.35;
        heatRing.scale.setScalar(ringPulse);
        heatRing.position.set(0, heatPress.lowerPlatenTopY + 0.14, 0.44);
      }

      // --- 5. THERMAL STEAM (Phase 3) & KINETIC EXPLOSION BURST (Phase 4) ---
      const steamFactor =
        smoothP > 0.62 && smoothP < 0.86
          ? Math.sin(THREE.MathUtils.clamp((smoothP - 0.62) / 0.24, 0, 1) * Math.PI)
          : 0;
      const burstProgress = THREE.MathUtils.clamp((smoothP - 0.80) / 0.20, 0, 1);
      const burstWave = Math.sin(Math.min(1, burstProgress * 1.15) * Math.PI * 0.85);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particlesData[i];
        if (p.isSteam) {
          if (steamFactor > 0.02) {
            const cycle = ((elapsed * 0.85 + p.phaseOffset) % 1);
            _dummy.position.set(
              p.dir.x * 1.15,
              heatPress.lowerPlatenTopY + 0.18 + cycle * 1.45,
              0.44 + p.dir.z * 0.9
            );
            _dummy.rotation.set(elapsed, elapsed * 0.7, 0);
            const s = p.baseScale * steamFactor * (1 - cycle * 0.7) * 0.75;
            _dummy.scale.setScalar(Math.max(0.001, s));
          } else {
            _dummy.scale.setScalar(0.0001);
          }
        } else {
          if (burstProgress > 0.01) {
            const radius = 0.35 + burstProgress * p.speed * 1.65;
            const orbitDrift = Math.sin(elapsed * 1.5 + p.phaseOffset) * 0.12;
            _dummy.position.set(
              p.dir.x * radius + orbitDrift,
              1.35 + p.dir.y * radius * 0.82 + Math.cos(elapsed * 1.2 + p.phaseOffset) * 0.08,
              0.45 + p.dir.z * radius
            );
            _dummy.rotation.set(
              elapsed * p.rotSpeed.x,
              elapsed * p.rotSpeed.y,
              elapsed * p.rotSpeed.z
            );
            const s = p.baseScale * (0.35 + burstWave * 0.95);
            _dummy.scale.setScalar(Math.max(0.001, s));
          } else {
            _dummy.scale.setScalar(0.0001);
          }
        }
        _dummy.updateMatrix();
        particlesMesh.setMatrixAt(i, _dummy.matrix);
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      // --- 6. CINEMATIC STUDIO CAMERA CHOREOGRAPHY ---
      if (smoothP < 0.25) {
        _camPos.set(
          THREE.MathUtils.lerp(2.1, 1.55, easeP1),
          THREE.MathUtils.lerp(2.05, 1.85, easeP1),
          THREE.MathUtils.lerp(5.2, 4.75, easeP1)
        );
        _camTarget.set(-0.05, 0.55, 0.25);
      } else if (smoothP < 0.55) {
        _camPos.set(
          THREE.MathUtils.lerp(1.55, -0.35, easeP2),
          THREE.MathUtils.lerp(1.85, 1.72, easeP2),
          THREE.MathUtils.lerp(4.75, 4.85, easeP2)
        );
        _camTarget.set(0, THREE.MathUtils.lerp(0.55, 1.25, easeP2), 0.15);
      } else if (smoothP < 0.80) {
        _camPos.set(
          THREE.MathUtils.lerp(-0.35, 2.75, easeP3),
          THREE.MathUtils.lerp(1.72, 2.25, easeP3),
          THREE.MathUtils.lerp(4.85, 4.95, easeP3)
        );
        _camTarget.set(0, THREE.MathUtils.lerp(1.25, 0.88, easeP3), 0.22);
      } else {
        _camPos.set(
          THREE.MathUtils.lerp(2.75, 0.0, easeP4),
          THREE.MathUtils.lerp(2.25, 1.52, easeP4),
          THREE.MathUtils.lerp(4.95, 4.35, easeP4)
        );
        _camTarget.set(0, THREE.MathUtils.lerp(0.88, 1.42, easeP4), 0.45);
      }

      // Subtle interactive parallax offset
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        _camPos.x + pointer.x * 0.28,
        5.5,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        _camPos.y + pointer.y * 0.16,
        5.5,
        dt
      );
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 5.5, dt);
      camera.lookAt(_camTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      saigonTex.dispose();
      loadedPhotoTex?.dispose();
      screenTex.dispose();
      pidTex.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onWebGLError, scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full"
      aria-label="Mô phỏng quy trình in chuyển nhiệt 3D TNL DESIGN & PRINT"
    />
  );
}
