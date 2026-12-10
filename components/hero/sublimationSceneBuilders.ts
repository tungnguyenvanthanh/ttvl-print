import * as THREE from 'three';

/**
 * Generates an immediate high-craft procedural fallback canvas texture
 * echoing the attached Saigon Skyline sunset/cyan artwork while the real
 * image texture loads asynchronously.
 */
export function createFallbackSaigonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm cream studio margin & sunset/cyan sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#FFF8EE');
    sky.addColorStop(0.28, '#2CA9E1');
    sky.addColorStop(0.55, '#FFB347');
    sky.addColorStop(0.8, '#F37021');
    sky.addColorStop(1, '#FDE68A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 768);

    // Stylized sky clouds
    ctx.fillStyle = 'rgba(0, 174, 239, 0.72)';
    ctx.beginPath();
    ctx.arc(370, 210, 130, Math.PI, 0);
    ctx.arc(540, 230, 110, Math.PI, 0);
    ctx.arc(710, 240, 95, Math.PI, 0);
    ctx.fill();

    // Saigon River band
    const river = ctx.createLinearGradient(0, 440, 0, 720);
    river.addColorStop(0, '#00AEEF');
    river.addColorStop(0.55, '#0284C7');
    river.addColorStop(1, '#0369A1');
    ctx.fillStyle = river;
    ctx.fillRect(0, 460, 1024, 240);

    // Golden sunset reflection on river
    const refGrad = ctx.createLinearGradient(120, 460, 620, 680);
    refGrad.addColorStop(0, 'rgba(255, 196, 61, 0.75)');
    refGrad.addColorStop(0.5, 'rgba(243, 112, 33, 0.45)');
    refGrad.addColorStop(1, 'rgba(0, 174, 239, 0)');
    ctx.fillStyle = refGrad;
    ctx.fillRect(100, 465, 580, 190);

    // Bitexco Financial Tower silhouette with helipad
    ctx.fillStyle = '#0F4C81';
    ctx.beginPath();
    ctx.moveTo(190, 465);
    ctx.lineTo(205, 225);
    ctx.lineTo(222, 225);
    ctx.lineTo(234, 465);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(174, 295, 36, 8);

    // Surrounding Saigon skyline towers
    const buildings = [
      { x: 55, y: 290, w: 46, h: 175, c: '#263344' },
      { x: 112, y: 360, w: 34, h: 105, c: '#1E3A5F' },
      { x: 155, y: 390, w: 48, h: 75, c: '#F59E0B' },
      { x: 255, y: 375, w: 42, h: 90, c: '#0EA5E9' },
      { x: 325, y: 330, w: 48, h: 135, c: '#1E3A5F' },
      { x: 420, y: 380, w: 54, h: 85, c: '#FBBF24' },
      { x: 480, y: 315, w: 28, h: 150, c: '#0284C7' },
      { x: 860, y: 365, w: 46, h: 95, c: '#1E293B' },
    ];
    for (const b of buildings) {
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    // Ba Son / Thu Thiem cable bridge hint
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(645, 455);
    ctx.lineTo(745, 365);
    ctx.lineTo(805, 455);
    ctx.stroke();

    // Foreground warm wave bands
    ctx.fillStyle = '#F37021';
    ctx.beginPath();
    ctx.moveTo(0, 670);
    ctx.quadraticCurveTo(220, 610, 440, 710);
    ctx.lineTo(0, 768);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#00AEEF';
    ctx.beginPath();
    ctx.moveTo(320, 768);
    ctx.quadraticCurveTo(560, 650, 820, 768);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(680, 768);
    ctx.quadraticCurveTo(860, 625, 1024, 650);
    ctx.lineTo(1024, 768);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createEpsonScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 300);

    // Top bar
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 512, 54);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('EPSON SC-F530 · Sẵn sàng', 22, 34);

    ctx.fillStyle = '#F37021';
    ctx.fillRect(422, 16, 68, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('PRINT', 435, 32);

    // 3 UI tiles mimicking SC-F530 touchscreen
    const tiles = [
      { x: 24, label: 'Cuộn 24"', color: '#2563EB' },
      { x: 184, label: 'DS 2400', color: '#0284C7' },
      { x: 344, label: 'ICC 99%', color: '#F37021' },
    ];
    for (const t of tiles) {
      ctx.fillStyle = t.color;
      ctx.fillRect(t.x, 78, 144, 118);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(t.label, t.x + 22, 146);
    }

    // CMYK ink level bar
    const inks = [
      { x: 24, c: '#00AEEF', l: 'C 94%' },
      { x: 146, c: '#EC008C', l: 'M 91%' },
      { x: 268, c: '#FFF200', l: 'Y 96%' },
      { x: 390, c: '#94A3B8', l: 'K 98%' },
    ];
    for (const ink of inks) {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(ink.x, 220, 98, 52);
      ctx.fillStyle = ink.c;
      ctx.fillRect(ink.x + 8, 228, 82, 14);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(ink.l, ink.x + 22, 263);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPidReadoutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0B0F17';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 240);

    ctx.fillStyle = '#F37021';
    ctx.font = 'bold 64px monospace';
    ctx.fillText('200°C', 28, 108);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('00:45', 46, 188);

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PID THERMAL LOCK', 44, 228);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export interface EpsonBuildResult {
  group: THREE.Group;
  statusLedMat: THREE.MeshStandardMaterial;
  screenMat: THREE.MeshStandardMaterial;
}

/**
 * Composite 10-part procedural 3D model of the Epson SureColor SC-F530 24" Printer
 * modeled directly after the attached studio photograph.
 */
export function buildEpsonSCF530(screenTexture: THREE.Texture): EpsonBuildResult {
  const group = new THREE.Group();

  const whiteBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f9,
    roughness: 0.32,
    metalness: 0.06,
  });
  const whiteTopMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.24,
    metalness: 0.04,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1b2029,
    roughness: 0.45,
    metalness: 0.25,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.86,
    metalness: 0.05,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.2,
    metalness: 0.85,
  });

  // 1. Base chassis & rubber feet (bottom sits cleanly at y = 0)
  const baseFootGeo = new THREE.BoxGeometry(3.45, 0.14, 1.48);
  const baseFoot = new THREE.Mesh(baseFootGeo, darkTrimMat);
  baseFoot.position.set(0, 0.07, 0);
  baseFoot.castShadow = true;
  baseFoot.receiveShadow = true;
  group.add(baseFoot);

  // 2. Main white printer body
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 1.62), whiteBodyMat);
  mainBody.position.set(0, 0.56, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // 3. Sculpted top lid with dark seam reveal
  const darkSeam = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.06, 1.58), darkTrimMat);
  darkSeam.position.set(0, 1.02, 0.01);
  group.add(darkSeam);

  const topLid = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.13, 1.56), whiteTopMat);
  topLid.position.set(0, 1.11, -0.02);
  topLid.castShadow = true;
  group.add(topLid);

  // 4. Rear top roll-paper cover hatch
  const rollCover = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.09, 0.68), whiteBodyMat);
  rollCover.position.set(0.05, 1.2, -0.22);
  group.add(rollCover);

  // 5. Recessed front paper output throat & metallic exit guide
  const slotThroat = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.24, 0.26), rubberMat);
  slotThroat.position.set(-0.24, 0.3, 0.74);
  group.add(slotThroat);

  const exitLip = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.04, 0.18), chromeMat);
  exitLip.position.set(-0.24, 0.19, 0.84);
  group.add(exitLip);

  // 6. Front brand accent stripe (subtle silver badge mimicking EPSON logo placement)
  const logoBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.02), chromeMat);
  logoBar.position.set(-0.12, 0.66, 0.815);
  group.add(logoBar);

  // 7. Front-left tilted touchscreen display unit (signature SC-F530 detail)
  const panelPivot = new THREE.Group();
  panelPivot.position.set(-1.38, 1.18, 0.56);
  panelPivot.rotation.x = -0.52;
  panelPivot.rotation.y = 0.14;

  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 0.09), whiteTopMat);
  panelFrame.castShadow = true;
  panelPivot.add(panelFrame);

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color(0x1e3a5f),
    emissiveIntensity: 0.38,
    roughness: 0.15,
    metalness: 0.1,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.41), screenMat);
  screenMesh.position.set(0, 0, 0.048);
  panelPivot.add(screenMesh);
  group.add(panelPivot);

  // 8. Right-side black CMYK Ink Tank Bay with 4 color windows
  const tankHousing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.44), darkTrimMat);
  tankHousing.position.set(1.42, 0.47, 0.68);
  tankHousing.castShadow = true;
  group.add(tankHousing);

  const inkColors = [0x231f20, 0x00aeef, 0xec008c, 0xfff200];
  inkColors.forEach((hex, idx) => {
    const windowX = 1.18 + idx * 0.16;
    const inkMat = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: new THREE.Color(hex),
      emissiveIntensity: hex === 0x231f20 ? 0.02 : 0.22,
      roughness: 0.18,
      metalness: 0.12,
    });
    const tankBar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.06), inkMat);
    tankBar.position.set(windowX, 0.34, 0.89);
    group.add(tankBar);
  });

  // 9. Status LED strip on top-left shoulder
  const statusLedMat = new THREE.MeshStandardMaterial({
    color: 0x00aeef,
    emissive: new THREE.Color(0x00aeef),
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });
  const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), statusLedMat);
  statusLed.position.set(-1.38, 0.92, 0.81);
  group.add(statusLed);

  return { group, statusLedMat, screenMat };
}

export interface PoloBuildResult {
  group: THREE.Group;
  artworkMaterial: THREE.MeshStandardMaterial;
}

/**
 * Composite procedural 3D White Sublimation Polo Shirt with black-and-red
 * collar & sleeve trim modeled after Image 3, with a dedicated chest print layer.
 */
export function buildWhiteTrimPolo(artworkTexture: THREE.Texture): PoloBuildResult {
  const group = new THREE.Group();

  const fabricWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.84,
    metalness: 0.02,
  });
  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.72,
    metalness: 0.05,
  });
  const trimRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.68,
    metalness: 0.04,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.15,
  });

  // 1. Sculpted Polo Shirt Torso (ExtrudeGeometry with soft curved bevels)
  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-0.88, -1.18);
  torsoShape.lineTo(0.88, -1.18);
  torsoShape.quadraticCurveTo(0.92, -0.2, 0.94, 0.45);
  torsoShape.lineTo(1.48, 0.26);
  torsoShape.lineTo(1.66, 0.78);
  torsoShape.quadraticCurveTo(1.22, 1.06, 0.46, 1.18);
  // Neck cutout curve
  torsoShape.quadraticCurveTo(0, 0.92, -0.46, 1.18);
  torsoShape.quadraticCurveTo(-1.22, 1.06, -1.66, 0.78);
  torsoShape.lineTo(-1.48, 0.26);
  torsoShape.lineTo(-0.94, 0.45);
  torsoShape.quadraticCurveTo(-0.92, -0.2, -0.88, -1.18);

  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 5,
    curveSegments: 16,
  });
  torsoGeo.center();
  const torsoMesh = new THREE.Mesh(torsoGeo, fabricWhiteMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  group.add(torsoMesh);

  // 2. Sleeve Black & Red Double Trim Bands (Left & Right)
  const buildSleeveTrim = (side: -1 | 1) => {
    const sleeveGroup = new THREE.Group();
    sleeveGroup.position.set(side * 1.56, 0.52, 0);
    sleeveGroup.rotation.z = side * -0.34;

    const redBand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.57, 0.36), trimRedMat);
    redBand.position.set(side * -0.025, 0, 0);
    sleeveGroup.add(redBand);

    const blackBand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.57, 0.365), trimBlackMat);
    blackBand.position.set(side * 0.025, 0, 0);
    sleeveGroup.add(blackBand);

    return sleeveGroup;
  };
  group.add(buildSleeveTrim(-1));
  group.add(buildSleeveTrim(1));

  // 3. Folded Polo Collar Wings with signature Black & Red Edge Trim
  const buildCollarWing = (side: -1 | 1) => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.26, 1.07, 0.15);
    wing.rotation.z = side * -0.44;
    wing.rotation.y = side * -0.18;

    const mainCollar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.07), fabricWhiteMat);
    mainCollar.castShadow = true;
    wing.add(mainCollar);

    const redEdge = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.028, 0.076), trimRedMat);
    redEdge.position.set(0, -0.088, 0.004);
    wing.add(redEdge);

    const blackEdge = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.026, 0.078), trimBlackMat);
    blackEdge.position.set(0, -0.114, 0.005);
    wing.add(blackEdge);

    return wing;
  };
  group.add(buildCollarWing(-1));
  group.add(buildCollarWing(1));

  // Inner back neck band
  const neckBack = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.06, 12, 24, Math.PI),
    fabricWhiteMat
  );
  neckBack.position.set(0, 1.08, -0.02);
  neckBack.rotation.x = Math.PI * 0.42;
  group.add(neckBack);

  // 4. Center Placket & 2 Polo Buttons
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.04), fabricWhiteMat);
  placket.position.set(0, 0.7, 0.18);
  group.add(placket);

  [0.84, 0.62].forEach((btnY) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16), buttonMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, btnY, 0.205);
    group.add(btn);
  });

  // 5. Sublimation Chest Print Layer (Saigon Skyline artwork revealed after Phase 3 heat press)
  const artworkMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xc4c9d0),
    map: artworkTexture,
    envMapIntensity: 0.06,
    transparent: true,
    opacity: 0,
    roughness: 0.96,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const artworkMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.1), artworkMaterial);
  artworkMesh.position.set(0, -0.15, 0.196);
  group.add(artworkMesh);

  return { group, artworkMaterial };
}

/**
 * Enhances the loaded Saigon Skyline image on an offscreen canvas with richer
 * dye-sublimation saturation and contrast so it prints boldly onto the 3D Polo.
 */
export function createEnhancedArtworkTexture(
  sourceImage: HTMLImageElement | HTMLCanvasElement,
  anisotropy: number
): THREE.CanvasTexture {
  const width = sourceImage instanceof HTMLImageElement ? sourceImage.naturalWidth || 1024 : sourceImage.width;
  const height = sourceImage instanceof HTMLImageElement ? sourceImage.naturalHeight || 768 : sourceImage.height;
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(2048, width);
  canvas.height = Math.min(2048, height);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.filter = 'saturate(1.6) contrast(1.3) brightness(0.82)';
    ctx.drawImage(sourceImage, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface HeatPressBuildResult {
  group: THREE.Group;
  hingeGroup: THREE.Group;
  thermalGlowMat: THREE.MeshStandardMaterial;
  lowerPlatenTopY: number;
}

/**
 * Composite 11-part procedural 3D Matte Black Clamshell Heat Press with
 * Bright Red Silicone Pad (#DC2626) & White Heating Platen (#F8FAFC)
 * modeled directly after Image 1.
 */
export function buildHeatPress4060(pidTexture: THREE.Texture): HeatPressBuildResult {
  const group = new THREE.Group();

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.46,
    metalness: 0.38,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.35,
    metalness: 0.65,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe4,
    roughness: 0.26,
    metalness: 0.82,
  });
  const redSiliconeMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.84,
    metalness: 0.02,
  });
  const whitePlatenMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.08,
  });
  const chromeBoltMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.92,
  });

  // 1. Heavy-duty steel base rails (bottom at y = 0)
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 2.75), matteBlackMat);
  basePlate.position.set(0, 0.11, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  // 2. Rear vertical control tower housing
  const rearTower = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.52, 0.96), matteBlackMat);
  rearTower.position.set(0, 0.96, -0.92);
  rearTower.castShadow = true;
  rearTower.receiveShadow = true;
  group.add(rearTower);

  // 3. Digital PID temperature readout panel on tower front-side
  const pidMat = new THREE.MeshStandardMaterial({
    map: pidTexture,
    emissive: new THREE.Color(0xf37021),
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const pidDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), pidMat);
  pidDisplay.position.set(0.6, 1.18, -0.78);
  pidDisplay.rotation.y = Math.PI / 2;
  group.add(pidDisplay);

  // Red illuminated power rocker switch on tower side
  const switchMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xef4444),
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const powerSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.1), switchMat);
  powerSwitch.position.set(0.6, 0.56, -0.74);
  group.add(powerSwitch);

  // 4. Pressure adjustment star knob atop rear tower
  const knobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), chromeBoltMat);
  knobStem.position.set(0, 1.8, -0.92);
  group.add(knobStem);

  const knobCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.14, 8), matteBlackMat);
  knobCap.position.set(0, 1.94, -0.92);
  group.add(knobCap);

  // 5. Lower platen pedestal + machined aluminum plate + bright red silicone pad
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.36, 20), darkSteelMat);
  pedestal.position.set(0, 0.36, 0.44);
  group.add(pedestal);

  const lowerAlum = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 2.08), aluminumMat);
  lowerAlum.position.set(0, 0.56, 0.44);
  lowerAlum.castShadow = true;
  lowerAlum.receiveShadow = true;
  group.add(lowerAlum);

  const redPad = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.085, 2.05), redSiliconeMat);
  redPad.position.set(0, 0.662, 0.44);
  redPad.receiveShadow = true;
  group.add(redPad);

  const lowerPlatenTopY = 0.705;

  // 6. Clamshell Hinged Upper Heating Platen Assembly (pivots around rear hinge at z = -0.68, y = 0.96)
  const hingeGroup = new THREE.Group();
  hingeGroup.position.set(0, 0.96, -0.68);

  // Twin hinge pivot bolts
  [-0.58, 0.58].forEach((bx) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16), chromeBoltMat);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(bx, 0, 0);
    hingeGroup.add(bolt);
  });

  // Upper matte black hood shell
  const upperHood = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.15, 2.1), matteBlackMat);
  upperHood.position.set(0, -0.1, 1.12);
  upperHood.castShadow = true;
  hingeGroup.add(upperHood);

  // Crisp White Coated Upper Heating Platen underneath
  const whiteHeatingPlaten = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.075, 2.04), whitePlatenMat);
  whiteHeatingPlaten.position.set(0, -0.21, 1.12);
  hingeGroup.add(whiteHeatingPlaten);

  // Glowing #F37021 thermal coil rim under platen (illuminates during Phase 3 heat press)
  const thermalGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf37021,
    emissive: new THREE.Color(0xf37021),
    emissiveIntensity: 0.0,
    roughness: 0.3,
    transparent: true,
    opacity: 0.9,
  });
  const thermalRim = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.024, 1.98), thermalGlowMat);
  thermalRim.position.set(0, -0.252, 1.12);
  hingeGroup.add(thermalRim);

  // Articulated steel scissor linkage arms & ergonomic black grip pull handle
  const armLeft = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.24, 0.12), darkSteelMat);
  armLeft.position.set(-0.22, 0.54, 0.72);
  armLeft.rotation.x = 0.42;
  hingeGroup.add(armLeft);

  const armRight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.24, 0.12), darkSteelMat);
  armRight.position.set(0.22, 0.54, 0.72);
  armRight.rotation.x = 0.42;
  hingeGroup.add(armRight);

  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.62, 16), matteBlackMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 1.12, 0.98);
  hingeGroup.add(handleBar);

  // Default open angle (~42 degrees)
  hingeGroup.rotation.x = -0.72;
  group.add(hingeGroup);

  return { group, hingeGroup, thermalGlowMat, lowerPlatenTopY };
}

/**
 * Updates vertex curvature of the sublimation transfer paper sheet
 * (curlFactor = 1 curves cleanly out of the Epson output slot; 0 is completely flat).
 */
export function updateTransferSheetCurve(
  geometry: THREE.PlaneGeometry,
  curlFactor: number,
  time: number
) {
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const width = 1.9;
  const height = 1.42;

  for (let i = 0; i < count; i++) {
    const u = pos.getX(i) / (width * 0.5); // -1..1
    const v = pos.getY(i) / (height * 0.5); // -1..1 (top to bottom)

    // Smooth waterfall arc along Y when exiting printer + subtle flutter
    const arcDrop = curlFactor * (-0.32 * Math.pow(Math.max(0, -v + 0.35), 2));
    const gentleWave =
      Math.sin(u * 2.2 + time * 1.8) * 0.03 * (0.35 + curlFactor * 0.65);

    pos.setZ(i, arcDrop + gentleWave);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}
