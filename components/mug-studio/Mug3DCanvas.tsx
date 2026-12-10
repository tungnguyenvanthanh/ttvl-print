'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MugArtworkPresetId, STUDIO_ASSETS } from '@/lib/studio-data';
import { createContactShadowTexture } from '@/components/hero/sublimationSceneBuilders';
import {
  buildCeramicMug11oz,
  buildDigitalMugPress,
  createMugCanvasTexture,
  createMugPressLedController,
  createTransferPaperTexture,
  updateCylindricalWrapPaper,
} from './mugSceneBuilders';

interface Mug3DCanvasProps {
  progressRef: React.MutableRefObject<number>;
  activePreset: MugArtworkPresetId;
  freeOrbitMode: boolean;
  onWebGLError: () => void;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

interface VortexParticle {
  angle: number;
  radius: number;
  height: number;
  speed: number;
  scale: number;
  kind: 'ember' | 'ink' | 'steam';
}

export function Mug3DCanvas({
  progressRef,
  activePreset,
  freeOrbitMode,
  onWebGLError,
}: Mug3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<MugArtworkPresetId>(activePreset);
  const freeOrbitRef = useRef<boolean>(freeOrbitMode);
  const applyPresetTexturesRef = useRef<((preset: MugArtworkPresetId) => void) | null>(null);

  useEffect(() => {
    presetRef.current = activePreset;
    applyPresetTexturesRef.current?.(activePreset);
  }, [activePreset]);

  useEffect(() => {
    freeOrbitRef.current = freeOrbitMode;
  }, [freeOrbitMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection via renderer string only
    let isSoftwareGl = false;
    let hasWebGL = true;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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
    renderer.toneMappingExposure = 1.06;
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
    // Always deep midnight studio navy so white ceramic mugs & red silicone press pop sharply
    const bgColor = new THREE.Color('#0C1322');
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgColor.getHex(), 0.048);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(0, 2.0, 5.2);

    // Cinematic 3-Point Studio Lighting + Orange Thermal Accent Rim
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(4.8, 7.6, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const orangeRim = new THREE.DirectionalLight(0xf37021, 1.45);
    orangeRim.position.set(-5.2, 3.0, -4.2);
    scene.add(orangeRim);

    const cyanFill = new THREE.DirectionalLight(0x00aeef, 0.55);
    cyanFill.position.set(4.2, 1.6, -3.5);
    scene.add(cyanFill);

    // Subtle Volumetric Light Grid Pedestal & Contact Shadow
    const contactTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.8, 7.8),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.01;
    scene.add(contactPlane);

    const lightGrid = new THREE.GridHelper(18, 28, 0xf37021, 0x334155);
    lightGrid.position.y = -0.02;
    const gridMat = lightGrid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.24;
    scene.add(lightGrid);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Load both attached dual-mug photos & maintain cached high-res canvas textures
    const loadedPhotos: Partial<Record<MugArtworkPresetId, HTMLImageElement>> = {};
    const disposableTextures: THREE.Texture[] = [];

    const initialLeftTex = createMugCanvasTexture(presetRef.current, 'left');
    const initialRightTex = createMugCanvasTexture(presetRef.current, 'right');
    const initialPaperTex = createTransferPaperTexture(presetRef.current);
    initialLeftTex.anisotropy = maxAniso;
    initialRightTex.anisotropy = maxAniso;
    initialPaperTex.anisotropy = maxAniso;
    disposableTextures.push(initialLeftTex, initialRightTex, initialPaperTex);

    // 1. Primary Hero Mug (Left tilted mug in Stage 4 finale)
    const primaryMug = buildCeramicMug11oz(initialLeftTex, -1);
    scene.add(primaryMug.group);

    // 2. Partner Mug (Swoops in during Stage 4 to lock into tilted dual-mug "kiss" pose)
    const partnerMug = buildCeramicMug11oz(initialRightTex, 1);
    partnerMug.printMaterial.opacity = 1;
    partnerMug.group.visible = false;
    scene.add(partnerMug.group);

    // Interactive Dual-Mug Pivot Group for 360° user drag rotation
    const dualFinaleGroup = new THREE.Group();
    scene.add(dualFinaleGroup);

    // 3. Silk-Curving Sublimation Transfer Paper Sheet
    const paperGeo = new THREE.PlaneGeometry(3.55, 1.38, 42, 10);
    const paperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xd0d6df),
      map: initialPaperTex,
      roughness: 0.36,
      metalness: 0.02,
      envMapIntensity: 0.18,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });
    const transferPaper = new THREE.Mesh(paperGeo, paperMat);
    scene.add(transferPaper);

    // 4. Two Amber-Gold Translucent Kapton Tape Strips & Glowing #F37021 Laser Alignment Rings
    const kaptonMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
      clearcoat: 0.8,
    });
    const kaptonLeft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.02), kaptonMat);
    const kaptonRight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.02), kaptonMat);
    scene.add(kaptonLeft, kaptonRight);

    const laserRingMat = new THREE.MeshBasicMaterial({
      color: 0xf37021,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const laserRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.014, 10, 48), laserRingMat);
    laserRingTop.rotation.x = Math.PI / 2;
    const laserRingBot = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.014, 10, 48), laserRingMat);
    laserRingBot.rotation.x = Math.PI / 2;
    scene.add(laserRingTop, laserRingBot);

    // 5. 14-Part Digital Ceramic Mug Heat Press Machine
    const ledController = createMugPressLedController();
    ledController.texture.anisotropy = maxAniso;
    const mugPress = buildDigitalMugPress(ledController.texture);
    mugPress.group.position.set(5.5, 0, 0);
    scene.add(mugPress.group);

    // 6. Instanced Particle Pool (220 vortex embers, luminous CMYK ink molecules & steam wisps)
    const PARTICLE_COUNT = 220;
    const particleGeo = new THREE.IcosahedronGeometry(0.048, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.25,
      emissive: new THREE.Color(0xf37021),
      emissiveIntensity: 0.32,
    });
    const particlesMesh = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
    particlesMesh.frustumCulled = false;

    const pPalette = [
      new THREE.Color('#F37021'),
      new THREE.Color('#FF8C42'),
      new THREE.Color('#00AEEF'),
      new THREE.Color('#EC008C'),
      new THREE.Color('#FFF200'),
      new THREE.Color('#F8FAFC'),
    ];
    const particles: VortexParticle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const kind: VortexParticle['kind'] =
        i < 110 ? 'ember' : i < 175 ? 'ink' : 'steam';
      particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 0.68 + Math.random() * 1.45,
        height: 0.2 + Math.random() * 1.6,
        speed: 0.8 + Math.random() * 2.2,
        scale: kind === 'steam' ? 0.8 + Math.random() * 0.9 : 0.45 + Math.random() * 0.85,
        kind,
      });
      particlesMesh.setColorAt(
        i,
        kind === 'steam'
          ? pPalette[5]
          : kind === 'ember'
          ? pPalette[i % 2]
          : pPalette[2 + (i % 3)]
      );
    }
    if (particlesMesh.instanceColor) particlesMesh.instanceColor.needsUpdate = true;
    scene.add(particlesMesh);

    const refreshTextures = (preset: MugArtworkPresetId) => {
      const photo = loadedPhotos[preset] ?? null;
      const leftTex = createMugCanvasTexture(preset, 'left', photo);
      const rightTex = createMugCanvasTexture(preset, 'right', photo);
      const paperTex = createTransferPaperTexture(preset, photo);
      leftTex.anisotropy = maxAniso;
      rightTex.anisotropy = maxAniso;
      paperTex.anisotropy = maxAniso;
      disposableTextures.push(leftTex, rightTex, paperTex);

      primaryMug.printMaterial.map = leftTex;
      primaryMug.printMaterial.needsUpdate = true;
      paperMat.map = paperTex;
      paperMat.needsUpdate = true;
      partnerMug.printMaterial.map = rightTex;
      partnerMug.printMaterial.needsUpdate = true;
    };
    applyPresetTexturesRef.current = refreshTextures;

    // Async load both real attached dual-mug photos
    let disposed = false;
    const loadPresetPhoto = (preset: MugArtworkPresetId, url: string) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        loadedPhotos[preset] = img;
        if (presetRef.current === preset) {
          refreshTextures(preset);
        }
      };
      img.src = url;
    };
    loadPresetPhoto('liberation', STUDIO_ASSETS.mugLiberation);
    loadPresetPhoto('couple', STUDIO_ASSETS.mugCouple);

    // Interactive Drag-to-Spin 360° State (works in Free Orbit Mode AND Stage 4 Finale!)
    const drag = {
      isDown: false,
      lastX: 0,
      lastY: 0,
      yaw: 0,
      pitch: 0.14,
      targetYaw: 0,
      targetPitch: 0.14,
    };

    const onPointerDown = (e: PointerEvent) => {
      drag.isDown = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag.isDown) return;
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.targetYaw += dx * 0.011;
      drag.targetPitch = THREE.MathUtils.clamp(drag.targetPitch + dy * 0.006, -0.35, 0.72);
    };
    const onPointerUp = () => {
      drag.isDown = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLError();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let smoothP = progressRef.current;
    let frameId = 0;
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

      const effectiveTargetP = freeOrbitRef.current ? 1.0 : progressRef.current;
      smoothP = THREE.MathUtils.damp(smoothP, effectiveTargetP, 6.8, dt);

      if (!drag.isDown && (freeOrbitRef.current || smoothP > 0.85)) {
        // Gentle automatic showcase turntable when idle in Stage 4 / Free 360° mode
        drag.targetYaw += dt * 0.24;
      }
      drag.yaw = THREE.MathUtils.damp(drag.yaw, drag.targetYaw, 6.5, dt);
      drag.pitch = THREE.MathUtils.damp(drag.pitch, drag.targetPitch, 6.5, dt);

      // 4 Stages:
      // Stage 1 (0.00 - 0.25): Cylindrical silk paper wrap + Kapton tape snap + laser rings
      // Stage 2 (0.25 - 0.55): Mug press enters, mug docks into red silicone sleeve, lever clamps, LED counts 185°C / 180->000s
      // Stage 3 (0.55 - 0.80): Molecular ink sublimation + glowing #F37021 thermal wave sweeping vertically + steam
      // Stage 4 (0.80 - 1.00): Lever snaps open, mug ejects, paper peels/dissolves into golden vortex, partner mug swoops in for dual "kiss" finale

      const s1 = THREE.MathUtils.clamp(smoothP / 0.25, 0, 1);
      const s2 = THREE.MathUtils.clamp((smoothP - 0.25) / 0.30, 0, 1);
      const s3 = THREE.MathUtils.clamp((smoothP - 0.55) / 0.25, 0, 1);
      const s4 = THREE.MathUtils.clamp((smoothP - 0.80) / 0.20, 0, 1);

      const e1 = THREE.MathUtils.smoothstep(s1, 0, 1);
      const e2 = THREE.MathUtils.smoothstep(s2, 0, 1);
      const e3 = THREE.MathUtils.smoothstep(s3, 0, 1);
      const e4 = THREE.MathUtils.smoothstep(s4, 0, 1);

      // --- 1. DIGITAL MUG PRESS MOTION ---
      const pressEnter = THREE.MathUtils.smoothstep(s2, 0.0, 0.42);
      const pressClamp = THREE.MathUtils.smoothstep(s2, 0.48, 0.85);
      const pressRelease = THREE.MathUtils.smoothstep(s4, 0.0, 0.32);
      const pressRetreat = THREE.MathUtils.smoothstep(s4, 0.18, 0.82);

      if (smoothP < 0.24 || pressRetreat > 0.99) {
        mugPress.group.visible = false;
      } else {
        mugPress.group.visible = true;
        mugPress.group.position.set(
          THREE.MathUtils.lerp(6.4, 0.62, pressEnter) + pressRetreat * 5.8,
          THREE.MathUtils.lerp(0, -0.5, pressRetreat),
          THREE.MathUtils.lerp(-0.5, 0, pressEnter) - pressRetreat * 2.5
        );
        mugPress.group.rotation.y = THREE.MathUtils.lerp(0.45, -0.18, pressEnter);

        // Lever pulls down with spring-like firmness in Stage 2, snaps up in Stage 4
        const clampedAngle = THREE.MathUtils.lerp(0.72, -0.14, pressClamp);
        mugPress.leverPivot.rotation.z = THREE.MathUtils.lerp(clampedAngle, 0.78, pressRelease);

        // Clamping jaws tighten gently around the mug
        const jawTighten = pressClamp * (1 - pressRelease) * 0.05;
        mugPress.leftJaw.scale.setScalar(1 - jawTighten);
        mugPress.rightJaw.scale.setScalar(1 - jawTighten);

        // Digital LED Countdown (185°C · 180s -> 000s)
        const isHeating = smoothP >= 0.42 && smoothP <= 0.82;
        const countdownProgress = THREE.MathUtils.clamp((smoothP - 0.44) / 0.36, 0, 1);
        const secondsLeft = Math.round(180 * (1 - countdownProgress));
        const currentTemp = isHeating
          ? 185
          : Math.round(THREE.MathUtils.lerp(142, 185, pressEnter));
        ledController.update(currentTemp, secondsLeft, isHeating);

        // Stage 3 Vertical Thermal Shader Wave Ring sweeping up & down the red sleeve
        const waveActivity =
          smoothP >= 0.54 && smoothP <= 0.82
            ? Math.sin(THREE.MathUtils.clamp((smoothP - 0.54) / 0.28, 0, 1) * Math.PI)
            : 0;
        mugPress.sleeveGlowMat.emissiveIntensity = waveActivity * 2.2;
        mugPress.thermalWaveMat.opacity = waveActivity * 0.9;
        mugPress.thermalWaveRing.position.y =
          0.98 + Math.sin(elapsed * 4.5 + e3 * Math.PI * 2) * 0.62;
        mugPress.thermalWaveRing.scale.setScalar(1 + waveActivity * 0.08);
      }

      // --- 2. PRIMARY MUG, TRANSFER PAPER, KAPTON TAPE & LASER RINGS ---
      const paperWrap = THREE.MathUtils.smoothstep(s1, 0.05, 0.72);
      const tapeSnap = THREE.MathUtils.smoothstep(s1, 0.66, 0.96);
      const dockInPress = THREE.MathUtils.smoothstep(s2, 0.18, 0.58);
      const ejectOut = THREE.MathUtils.smoothstep(s4, 0.06, 0.52);
      const kissPose = THREE.MathUtils.smoothstep(s4, 0.28, 0.92);

      // Update dynamic silk wrap + Stage 4 peel/dissolve geometry
      const paperPeel = THREE.MathUtils.smoothstep(s4, 0.08, 0.58);
      updateCylindricalWrapPaper(paperGeo, paperWrap, paperPeel, elapsed);

      // Compute primary mug world position across stages
      let mugX = 0;
      let mugY = 0.05;
      let mugZ = 0;
      let mugRotY = 0;
      let mugRotZ = 0;

      if (smoothP < 0.80) {
        // Stages 1-3: Centered -> Docks cleanly inside the red silicone heating wrap (world x=0, y=0.14)
        mugX = THREE.MathUtils.lerp(0, 0.0, dockInPress);
        mugY = THREE.MathUtils.lerp(0.06, 0.16, dockInPress);
        mugZ = THREE.MathUtils.lerp(0, 0.02, dockInPress);
        mugRotY = THREE.MathUtils.lerp(-0.28 + e1 * 0.36, 0.0, dockInPress);
        mugRotZ = 0;

        primaryMug.group.position.set(mugX, mugY, mugZ);
        primaryMug.group.rotation.set(0, mugRotY, mugRotZ);
        primaryMug.group.scale.setScalar(1.0);
        // Sublimation print penetrates ceramic glaze during Stage 3!
        primaryMug.printMaterial.opacity = THREE.MathUtils.smoothstep(s3, 0.25, 0.88);
        partnerMug.group.visible = false;
      } else {
        // Stage 4 Finale: Both mugs lock into the iconic tilted two-mug "kiss" composition!
        // Rotate both around the shared origin via drag.yaw!
        const cosY = Math.cos(drag.yaw);
        const sinY = Math.sin(drag.yaw);

        // Left mug local offset: x = -0.88, tilted right (-0.23 rad) leaning gently against right mug
        const lx = THREE.MathUtils.lerp(0, -0.86, kissPose);
        const ly = THREE.MathUtils.lerp(0.16, 0.19, kissPose) + Math.sin(elapsed * 1.9) * 0.03;
        const lz = THREE.MathUtils.lerp(0.02, 0.12, ejectOut);

        primaryMug.group.position.set(lx * cosY - lz * sinY, ly, lx * sinY + lz * cosY);
        primaryMug.group.rotation.set(0, drag.yaw, THREE.MathUtils.lerp(0, -0.23, kissPose));
        primaryMug.group.scale.setScalar(THREE.MathUtils.lerp(1.0, 1.04, kissPose));
        primaryMug.printMaterial.opacity = 1;

        // Right partner mug swoops in from the right & stands upright beside the tilted left mug
        partnerMug.group.visible = true;
        const rx = THREE.MathUtils.lerp(3.6, 0.72, kissPose);
        const ry = THREE.MathUtils.lerp(0.65, 0.04, kissPose) + Math.sin(elapsed * 1.9 + 0.6) * 0.02;
        const rz = THREE.MathUtils.lerp(-0.9, 0.04, kissPose);
        partnerMug.group.position.set(rx * cosY - rz * sinY, ry, rx * sinY + rz * cosY);
        partnerMug.group.rotation.set(0, drag.yaw, THREE.MathUtils.lerp(0.35, 0.0, kissPose));
        partnerMug.group.scale.setScalar(THREE.MathUtils.lerp(0.75, 1.04, kissPose));
      }

      // Sync Transfer Paper & Kapton Tape with Primary Mug
      const paperVisible = smoothP < 0.90;
      transferPaper.visible = paperVisible;
      if (paperVisible) {
        transferPaper.position.copy(primaryMug.group.position);
        transferPaper.rotation.copy(primaryMug.group.rotation);
        // Dissolve paper opacity smoothly in Stage 4 as embers erupt
        paperMat.opacity = smoothP < 0.80 ? 1 : 1 - THREE.MathUtils.smoothstep(s4, 0.12, 0.62);
      }

      // Kapton Amber Tape strips fly in on left & right seams in Stage 1, vanish upon Stage 4 unclamp
      const tapeVisible = smoothP > 0.14 && smoothP < 0.83;
      kaptonLeft.visible = tapeVisible;
      kaptonRight.visible = tapeVisible;
      if (tapeVisible) {
        const tapeFly = 1 - tapeSnap;
        kaptonMat.opacity = (smoothP < 0.78 ? 0.82 : 0.82 * (1 - pressRelease)) * tapeSnap;
        kaptonLeft.position.set(
          primaryMug.group.position.x - 0.64 - tapeFly * 0.9,
          primaryMug.group.position.y + 1.12,
          primaryMug.group.position.z - 0.28
        );
        kaptonLeft.rotation.y = Math.PI * 0.35;

        kaptonRight.position.set(
          primaryMug.group.position.x - 0.64 - tapeFly * 0.9,
          primaryMug.group.position.y + 0.52,
          primaryMug.group.position.z - 0.28
        );
        kaptonRight.rotation.y = Math.PI * 0.35;
      }

      // Glowing #F37021 Laser Alignment Rings during Stage 1 wrap & tape seal
      const laserVisible = smoothP < 0.30;
      laserRingTop.visible = laserVisible;
      laserRingBot.visible = laserVisible;
      if (laserVisible) {
        const laserAlpha = Math.sin(THREE.MathUtils.clamp(smoothP / 0.28, 0, 1) * Math.PI);
        laserRingMat.opacity = laserAlpha * 0.85;
        const scanOffset = Math.sin(elapsed * 4.2) * 0.14;
        laserRingTop.position.set(0, 1.48 + scanOffset, 0);
        laserRingBot.position.set(0, 0.22 - scanOffset, 0);
      }

      // --- 3. MOLECULAR INK, STEAM & STAGE 4 GOLDEN EMBER VORTEX ---
      const stage3Intensity =
        smoothP > 0.54 && smoothP < 0.84
          ? Math.sin(THREE.MathUtils.clamp((smoothP - 0.54) / 0.30, 0, 1) * Math.PI)
          : 0;
      const stage4Vortex = THREE.MathUtils.clamp((smoothP - 0.80) / 0.20, 0, 1);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        if (p.kind === 'steam') {
          if (stage3Intensity > 0.02) {
            const cyc = (elapsed * 0.75 + p.angle) % 1;
            _dummy.position.set(
              Math.cos(p.angle) * 0.55,
              1.62 + cyc * 1.35,
              Math.sin(p.angle) * 0.55
            );
            _dummy.rotation.set(elapsed, elapsed * 0.6, 0);
            _dummy.scale.setScalar(p.scale * stage3Intensity * (1 - cyc * 0.7) * 0.72);
          } else {
            _dummy.scale.setScalar(0.0001);
          }
        } else if (p.kind === 'ink' && stage3Intensity > 0.02) {
          // Luminous CMYK ink molecules spiraling inward into ceramic glaze during Stage 3
          const spiralR = 1.45 - ((elapsed * 0.9 + p.angle) % 1) * 0.78;
          const a = p.angle + elapsed * p.speed;
          _dummy.position.set(
            Math.cos(a) * spiralR,
            0.28 + p.height * 0.75,
            Math.sin(a) * spiralR
          );
          _dummy.rotation.set(elapsed * 2, elapsed * 3, 0);
          _dummy.scale.setScalar(p.scale * stage3Intensity * 0.95);
        } else if (stage4Vortex > 0.01) {
          // Stage 4 Swirling Vortex of #F37021 Golden Embers & CMYK Glaze Sparkles
          const swirlAngle = p.angle + elapsed * p.speed * 1.45 + stage4Vortex * 4.2;
          const r = 0.75 + stage4Vortex * p.radius * 1.35;
          const yWave =
            0.35 + ((p.height + elapsed * 0.45) % 2.15) + Math.sin(swirlAngle) * 0.12;
          _dummy.position.set(Math.cos(swirlAngle) * r, yWave, Math.sin(swirlAngle) * r);
          _dummy.rotation.set(elapsed * 3.1, elapsed * 2.4, elapsed);
          const fade = Math.sin(Math.min(1, stage4Vortex * 1.2) * Math.PI * 0.85);
          _dummy.scale.setScalar(Math.max(0.001, p.scale * (0.28 + fade * 0.95)));
        } else {
          _dummy.scale.setScalar(0.0001);
        }
        _dummy.updateMatrix();
        particlesMesh.setMatrixAt(i, _dummy.matrix);
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      // --- 4. CINEMATIC CAMERA CHOREOGRAPHY ---
      if (freeOrbitRef.current) {
        _camPos.set(0, 1.25 + drag.pitch * 2.1, 4.15);
        _camTarget.set(0, 0.86, 0);
      } else if (smoothP < 0.25) {
        // Stage 1: Smooth dolly-in orbit around gleaming ceramic mug
        const orbitA = THREE.MathUtils.lerp(-0.55, 0.35, e1);
        const dist = THREE.MathUtils.lerp(4.4, 3.55, e1);
        _camPos.set(Math.sin(orbitA) * dist, THREE.MathUtils.lerp(1.75, 1.38, e1), Math.cos(orbitA) * dist);
        _camTarget.set(0, 0.88, 0);
      } else if (smoothP < 0.55) {
        // Stage 2: Dramatic 3/4 sweep revealing Black & Red Mug Press + Digital LED Console
        _camPos.set(
          THREE.MathUtils.lerp(1.2, 2.35, e2),
          THREE.MathUtils.lerp(1.38, 2.05, e2),
          THREE.MathUtils.lerp(3.55, 5.15, e2)
        );
        _camTarget.set(THREE.MathUtils.lerp(0, 0.55, e2), 0.92, 0);
      } else if (smoothP < 0.80) {
        // Stage 3: Tight thermal close-up orbiting slightly around red silicone wrap & LED countdown
        _camPos.set(
          THREE.MathUtils.lerp(2.35, 1.55, e3),
          THREE.MathUtils.lerp(2.05, 1.65, e3),
          THREE.MathUtils.lerp(5.15, 4.35, e3)
        );
        _camTarget.set(THREE.MathUtils.lerp(0.55, 0.28, e3), 0.96, 0);
      } else {
        // Stage 4: Heroic frontal presentation of both tilted mugs ready for 360° spin
        _camPos.set(
          THREE.MathUtils.lerp(1.55, 0.0, e4),
          THREE.MathUtils.lerp(1.65, 1.24 + drag.pitch * 1.4, e4),
          THREE.MathUtils.lerp(4.35, 4.25, e4)
        );
        _camTarget.set(THREE.MathUtils.lerp(0.28, 0, e4), 0.86, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 5.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 5.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 5.8, dt);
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      disposableTextures.forEach((t) => t.dispose());
      ledController.texture.dispose();
      contactTex.dispose();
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
  }, [onWebGLError, progressRef]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      aria-label="Studio 3D Ép Nhiệt Ly Sứ TNL DESIGN & PRINT"
    />
  );
}
