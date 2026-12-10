import * as THREE from 'three';
import { MugArtworkPresetId } from '@/lib/studio-data';

/**
 * Renders one crisp 440x420 artwork panel (either cropped from the real attached
 * dual-mug photo or immediate procedural artwork before the photo finishes loading).
 */
function renderMugArtworkPanel(
  preset: MugArtworkPresetId,
  artVariant: 'left' | 'right',
  photoImage?: HTMLImageElement | null
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = 440;
  off.height = 420;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.fillStyle = '#FFFFFF';
  octx.fillRect(0, 0, 440, 420);

  if (photoImage && photoImage.complete && photoImage.naturalWidth > 0) {
    const iw = photoImage.naturalWidth;
    const ih = photoImage.naturalHeight;

    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;

    if (preset === 'liberation') {
      if (artVariant === 'left') {
        sx = iw * 0.16;
        sy = ih * 0.40;
        sw = iw * 0.27;
        sh = ih * 0.31;
      } else {
        sx = iw * 0.58;
        sy = ih * 0.48;
        sw = iw * 0.20;
        sh = ih * 0.20;
      }
    } else {
      // couple preset ("Anh chiều" / "Bé điệu")
      if (artVariant === 'left') {
        sx = iw * 0.18;
        sy = ih * 0.41;
        sw = iw * 0.21;
        sh = ih * 0.37;
      } else {
        sx = iw * 0.56;
        sy = ih * 0.44;
        sw = iw * 0.22;
        sh = ih * 0.35;
      }
    }

    octx.filter = 'saturate(1.42) contrast(1.28) brightness(1.02)';
    const scale = Math.min(410 / sw, 384 / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    octx.drawImage(
      photoImage,
      sx,
      sy,
      sw,
      sh,
      (440 - dw) / 2,
      (420 - dh) / 2,
      dw,
      dh
    );
    octx.filter = 'none';

    // Feather light off-white mug background into pure white ceramic glaze
    const imgData = octx.getImageData(0, 0, 440, 420);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      if (minC > 216 && sat < 26) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
      }
    }
    octx.putImageData(imgData, 0, 0);

    // Soft edge vignette to white so zero rectangular border ever appears on cylinder
    const rad = octx.createRadialGradient(220, 210, 128, 220, 210, 220);
    rad.addColorStop(0, 'rgba(255,255,255,0)');
    rad.addColorStop(0.84, 'rgba(255,255,255,0)');
    rad.addColorStop(1, 'rgba(255,255,255,1)');
    octx.fillStyle = rad;
    octx.fillRect(0, 0, 440, 420);
  } else {
    // Immediate high-contrast procedural fallback matching both attached mug sets
    if (preset === 'liberation') {
      if (artVariant === 'left') {
        octx.textAlign = 'center';
        octx.fillStyle = '#B91C1C';
        octx.font = 'bold 26px sans-serif';
        octx.fillText('MỪNG ĐẠI LỄ', 220, 108);
        octx.fillStyle = '#DC2626';
        octx.font = '900 52px sans-serif';
        octx.fillText('GIẢI PHÓNG', 220, 168);
        octx.strokeStyle = '#F59E0B';
        octx.lineWidth = 3;
        octx.strokeText('GIẢI PHÓNG', 220, 168);

        const colors = ['#15803D', '#DC2626', '#F59E0B', '#2563EB', '#15803D'];
        colors.forEach((c, idx) => {
          const cx = 84 + idx * 68;
          octx.fillStyle = c;
          octx.beginPath();
          octx.arc(cx, 298, 30, 0, Math.PI * 2);
          octx.fill();
          octx.fillStyle = '#FDE68A';
          octx.beginPath();
          octx.arc(cx, 256, 19, 0, Math.PI * 2);
          octx.fill();
        });
        octx.fillStyle = '#FACC15';
        octx.font = 'bold 40px sans-serif';
        octx.fillText('★', 220, 312);
      } else {
        // Vietnamese red flag with yellow star + HỒNG NGỌC
        octx.fillStyle = '#DC2626';
        octx.fillRect(102, 114, 236, 154);

        octx.fillStyle = '#FACC15';
        octx.beginPath();
        const cx = 220;
        const cy = 191;
        for (let i = 0; i < 5; i++) {
          const outerA = ((i * 72 - 90) * Math.PI) / 180;
          const innerA = (((i * 72 + 36) - 90) * Math.PI) / 180;
          const ox = cx + Math.cos(outerA) * 46;
          const oy = cy + Math.sin(outerA) * 46;
          const ix = cx + Math.cos(innerA) * 19;
          const iy = cy + Math.sin(innerA) * 19;
          if (i === 0) octx.moveTo(ox, oy);
          else octx.lineTo(ox, oy);
          octx.lineTo(ix, iy);
        }
        octx.closePath();
        octx.fill();

        octx.textAlign = 'center';
        octx.fillStyle = '#B91C1C';
        octx.font = '900 42px sans-serif';
        octx.fillText('HỒNG NGỌC', 220, 330);
      }
    } else {
      // Couple preset ("Anh chiều" / "Bé điệu")
      octx.textAlign = 'center';
      const labelTop = artVariant === 'left' ? 'Anh' : 'Bé';
      const labelBot = artVariant === 'left' ? 'chiều' : 'điệu';

      octx.fillStyle = '#FCD34D';
      octx.beginPath();
      octx.roundRect(142, 232, 176, 146, 26);
      octx.fill();

      octx.fillStyle = '#3B82F6';
      octx.beginPath();
      octx.roundRect(170, 276, 120, 102, 16);
      octx.fill();

      octx.fillStyle = '#FEE2E2';
      octx.beginPath();
      octx.arc(230, 168, 58, 0, Math.PI * 2);
      octx.fill();

      octx.fillStyle = '#1E293B';
      octx.beginPath();
      octx.arc(230, 152, 56, Math.PI, Math.PI * 2);
      octx.fill();

      octx.fillStyle = '#C2410C';
      octx.font = '800 36px sans-serif';
      octx.fillText(labelTop, 88, 200);
      octx.font = '800 32px sans-serif';
      octx.fillText(labelBot, 88, 240);

      octx.fillStyle = '#F59E0B';
      octx.font = 'bold 28px sans-serif';
      octx.fillText('✦', 340, 140);
      octx.fillText('✦', 352, 265);
    }
  }

  return off;
}

/**
 * Draws a double-sided 360° cylindrical mug wrap texture (1024x512).
 * With printGeo.rotateY(Math.PI / 2):
 *  - u = 0.75 (x = 768) faces FRONT (+Z) -> primary face artwork
 *  - u = 0.25 (x = 256) faces BACK  (-Z) -> complementary second artwork
 *  - u = 0.0 / 0.5 (x = 0 / 512) align cleanly with the +X / -X C-handle axes
 * This guarantees every mug displays 2 distinct artworks on its 2 faces with zero blank-white viewing angle.
 */
export function createMugCanvasTexture(
  preset: MugArtworkPresetId,
  side: 'left' | 'right',
  photoImage?: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1024, 512);

    const frontVariant: 'left' | 'right' = side;
    const backVariant: 'left' | 'right' = side === 'left' ? 'right' : 'left';

    const frontPanel = renderMugArtworkPanel(preset, frontVariant, photoImage);
    const backPanel = renderMugArtworkPanel(preset, backVariant, photoImage);

    // Back face (-Z) centered at x = 256 (u = 0.25)
    ctx.drawImage(backPanel, 256 - 216, 46, 432, 420);
    // Front face (+Z) centered at x = 768 (u = 0.75)
    ctx.drawImage(frontPanel, 768 - 216, 46, 432, 420);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws the centered sublimation transfer sheet texture (1024x512) for the silk-wrapping
 * paper in Stages 1–3, showing the primary front artwork in the center and subtle back-side
 * preview + CMYK registration ticks along the edges.
 */
export function createTransferPaperTexture(
  preset: MugArtworkPresetId,
  photoImage?: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1024, 512);

    const primaryPanel = renderMugArtworkPanel(preset, 'left', photoImage);
    const secondaryPanel = renderMugArtworkPanel(preset, 'right', photoImage);

    // Front transfer centered at x = 512 (wraps directly onto +Z face)
    ctx.drawImage(primaryPanel, 512 - 205, 46, 410, 420);

    // Secondary back-face artwork positioned cleanly on the left/right wrap wings
    ctx.drawImage(secondaryPanel, 0, 0, 220, 420, 1024 - 220, 46, 220, 420);
    ctx.drawImage(secondaryPanel, 220, 0, 220, 420, 0, 46, 220, 420);

    // Subtle CMYK registration marks along top transfer sheet margin
    const cmyk = ['#00AEEF', '#EC008C', '#FFF200', '#F37021'];
    cmyk.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(464 + idx * 24, 14, 18, 6);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface LedControllerHandle {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  update: (tempC: number, secondsLeft: number, isActive: boolean) => void;
}

/**
 * Dynamic Digital LED Controller Faceplate modeled directly after New Image 2
 * (blue-accented control bezel, red/cyan 7-segment readout, 4 tactile control buttons).
 */
export function createMugPressLedController(): LedControllerHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  let lastState = '';

  const update = (tempC: number, secondsLeft: number, isActive: boolean) => {
    const key = `${Math.round(tempC)}-${Math.round(secondsLeft)}-${isActive ? 1 : 0}`;
    if (key === lastState) return;
    lastState = key;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Silver-white upper faceplate & blue wave lower bezel (matching Image 2)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.moveTo(0, 235);
    ctx.quadraticCurveTo(180, 195, 512, 248);
    ctx.lineTo(512, 384);
    ctx.lineTo(0, 384);
    ctx.closePath();
    ctx.fill();

    // Recessed dark LED display box
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(46, 48, 300, 124);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(46, 48, 300, 124);

    // Glowing LED digits (Temp + Countdown)
    ctx.textAlign = 'left';
    ctx.fillStyle = isActive ? '#F37021' : '#64748B';
    ctx.font = 'bold 54px monospace';
    ctx.fillText(`${Math.round(tempC)}°C`, 64, 108);

    ctx.fillStyle = isActive ? '#38BDF8' : '#475569';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(`${String(Math.max(0, Math.round(secondsLeft))).padStart(3, '0')}s`, 68, 156);

    // Side status indicators (TEMP / SET / TIME)
    const labels = [
      { y: 78, text: 'TEMP', lit: isActive },
      { y: 112, text: 'SET', lit: false },
      { y: 146, text: 'TIME', lit: isActive && secondsLeft < 180 },
    ];
    labels.forEach((l) => {
      ctx.fillStyle = l.lit ? '#F37021' : '#94A3B8';
      ctx.beginPath();
      ctx.arc(374, l.y - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(l.text, 392, l.y);
    });

    // 4 tactile keypad buttons on lower blue bezel
    const btns = ['SET', '◀', '▲', '▼'];
    btns.forEach((b, idx) => {
      const bx = 64 + idx * 98;
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(bx, 246, 78, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'center';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(b, bx + 39, 283);
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TNL DIGITAL MUG PRESS · 360°', 256, 348);

    texture.needsUpdate = true;
  };

  update(185, 180, false);

  return { canvas, texture, update };
}

export interface CeramicMugResult {
  group: THREE.Group;
  printMaterial: THREE.MeshPhysicalMaterial;
}

/**
 * Composite procedural 11oz glossy white ceramic mug with LatheGeometry hollow cup,
 * smooth TubeGeometry C-handle, and dedicated clearcoated sublimation print layer.
 */
export function buildCeramicMug11oz(
  printTexture: THREE.Texture,
  handleSide: -1 | 1 = 1
): CeramicMugResult {
  const group = new THREE.Group();

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.95,
  });

  // 1. Hollow mug profile via LatheGeometry (bottom at y = 0, top rim at y = 1.66)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.58, 0.0),
    new THREE.Vector2(0.64, 0.04),
    new THREE.Vector2(0.65, 0.12),
    new THREE.Vector2(0.65, 1.58),
    new THREE.Vector2(0.645, 1.64),
    new THREE.Vector2(0.615, 1.66),
    new THREE.Vector2(0.585, 1.63),
    new THREE.Vector2(0.575, 1.54),
    new THREE.Vector2(0.565, 0.14),
    new THREE.Vector2(0.0, 0.12),
  ];
  const cupGeo = new THREE.LatheGeometry(profile, 48);
  const cupMesh = new THREE.Mesh(cupGeo, ceramicMat);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  group.add(cupMesh);

  // 2. Sculpted C-Handle using CatmullRomCurve3 + TubeGeometry
  const s = handleSide;
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(s * 0.62, 1.34, 0),
    new THREE.Vector3(s * 0.98, 1.34, 0),
    new THREE.Vector3(s * 1.12, 1.08, 0),
    new THREE.Vector3(s * 1.10, 0.62, 0),
    new THREE.Vector3(s * 0.94, 0.34, 0),
    new THREE.Vector3(s * 0.62, 0.36, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 28, 0.095, 14, false);
  const handleMesh = new THREE.Mesh(handleGeo, ceramicMat);
  handleMesh.scale.set(1, 1, 0.72);
  handleMesh.castShadow = true;
  group.add(handleMesh);

  // 3. Dedicated Cylindrical Sublimation Print Glaze Sleeve (calibrated to stay bold & vibrant!)
  const printMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xcfd4dc),
    map: printTexture,
    transparent: true,
    opacity: 0,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // Orient open-ended cylinder so UV seam sits on +X/-X handle axes:
  // u = 0.75 faces FRONT (+Z) and u = 0.25 faces BACK (-Z)
  const printGeo = new THREE.CylinderGeometry(0.654, 0.654, 1.38, 48, 1, true);
  printGeo.rotateY(Math.PI / 2);
  const printMesh = new THREE.Mesh(printGeo, printMaterial);
  printMesh.position.y = 0.84;
  group.add(printMesh);

  return { group, printMaterial };
}

/**
 * Updates vertex coordinates of the sublimation transfer paper sheet as it
 * smoothly curves like silk from a flat sheet (wrap=0) around the 11oz mug
 * cylinder (wrap=1), and peels outward in Stage 4 (peel > 0).
 */
export function updateCylindricalWrapPaper(
  geometry: THREE.PlaneGeometry,
  wrapProgress: number,
  peelProgress: number,
  time: number
) {
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const width = 3.55;
  const radius = 0.682 + peelProgress * 0.45;
  const maxArc = Math.PI * 1.72; // Leaves clean gap for C-handle on +X/-X side

  for (let i = 0; i < count; i++) {
    // Original plane grid u in [-0.5, 0.5], v in [-0.5, 0.5]
    const uv = geometry.attributes.uv as THREE.BufferAttribute;
    const uNorm = uv.getX(i) - 0.5; // -0.5..0.5
    const vNorm = uv.getY(i) - 0.5; // -0.5..0.5

    // Flat coordinates (facing +Z in front of mug)
    const flatX = uNorm * width;
    const flatY = vNorm * 1.38 + 0.84;
    const flatZ = 1.45 + Math.sin(uNorm * 5.0 + time * 2.2) * 0.06;

    // Wrapped cylindrical coordinates centered around +Z (angle = 0 at +Z)
    const theta = uNorm * maxArc * (1 - peelProgress * 0.55);
    const curlLift = peelProgress * Math.pow(Math.abs(uNorm) * 2, 1.6) * 0.55;
    const cylX = Math.sin(theta) * (radius + curlLift);
    const cylZ = Math.cos(theta) * (radius + curlLift);
    const cylY = vNorm * 1.38 + 0.84 + peelProgress * (0.25 + Math.sin(uNorm * 8 + time * 6) * 0.08);

    const x = THREE.MathUtils.lerp(flatX, cylX, wrapProgress);
    const y = THREE.MathUtils.lerp(flatY, cylY, wrapProgress);
    const z = THREE.MathUtils.lerp(flatZ, cylZ, wrapProgress);

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

export interface DigitalMugPressResult {
  group: THREE.Group;
  leverPivot: THREE.Group;
  leftJaw: THREE.Mesh;
  rightJaw: THREE.Mesh;
  thermalWaveRing: THREE.Mesh;
  thermalWaveMat: THREE.MeshBasicMaterial;
  sleeveGlowMat: THREE.MeshStandardMaterial;
}

/**
 * Composite 14-part procedural 3D Digital Ceramic Mug Heat Press modeled directly
 * after New Image 2 (matte black cradle, red silicone 360° heating sleeve,
 * red/black lever handle, blue-accented digital LED console, coiled power cable).
 */
export function buildDigitalMugPress(ledTexture: THREE.Texture): DigitalMugPressResult {
  const group = new THREE.Group();

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.45,
    metalness: 0.36,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.32,
    metalness: 0.68,
  });
  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe4,
    roughness: 0.22,
    metalness: 0.88,
  });
  const redSiliconeMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.78,
    metalness: 0.04,
  });
  const redHandleMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.42,
    metalness: 0.08,
  });
  const sleeveGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf37021,
    emissive: new THREE.Color(0xf37021),
    emissiveIntensity: 0.0,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });

  // 1. Heavy-duty matte black steel base plate (bottom at y = 0)
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 2.25), matteBlackMat);
  basePlate.position.set(0.35, 0.07, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  // 2. Left U-frame steel cradle supporting the cylindrical heating wrap
  const cradleBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 0.12), matteBlackMat);
  cradleBack.position.set(-0.62, 0.96, -0.82);
  cradleBack.castShadow = true;
  group.add(cradleBack);

  const cradleLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.56, 1.62), matteBlackMat);
  cradleLeftWall.position.set(-1.45, 0.92, -0.04);
  cradleLeftWall.castShadow = true;
  group.add(cradleLeftWall);

  const cradleRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.56, 1.62), matteBlackMat);
  cradleRightWall.position.set(0.22, 0.92, -0.04);
  cradleRightWall.castShadow = true;
  group.add(cradleRightWall);

  // 3. 360° Cylindrical Heating Wrap Sleeve (Horizontal/Vertical cradle aligned to accept mug at x=-0.62, y=0.95)
  // Built as two articulated wrap halves (leftJaw / rightJaw) that squeeze tightly around the mug!
  const outerShellGeo = new THREE.CylinderGeometry(
    0.84,
    0.84,
    1.46,
    36,
    1,
    true,
    Math.PI * 0.12,
    Math.PI * 0.82
  );
  const leftJaw = new THREE.Mesh(outerShellGeo, brushedSteelMat);
  leftJaw.position.set(-0.62, 0.98, 0.02);
  leftJaw.rotation.y = Math.PI * 0.45;
  leftJaw.castShadow = true;
  group.add(leftJaw);

  const rightJaw = new THREE.Mesh(outerShellGeo.clone(), brushedSteelMat);
  rightJaw.position.set(-0.62, 0.98, 0.02);
  rightJaw.rotation.y = -Math.PI * 0.55;
  rightJaw.castShadow = true;
  group.add(rightJaw);

  // Bright Red Silicone Inner Heating Wrap Liner
  const siliconeGeo = new THREE.CylinderGeometry(
    0.785,
    0.785,
    1.42,
    40,
    1,
    true,
    Math.PI * 0.16,
    Math.PI * 1.68
  );
  const siliconeLiner = new THREE.Mesh(siliconeGeo, redSiliconeMat);
  siliconeLiner.position.set(-0.62, 0.98, 0.02);
  siliconeLiner.rotation.y = Math.PI * 0.5;
  group.add(siliconeLiner);

  // Inner thermal coil glow layer
  const innerGlowGeo = new THREE.CylinderGeometry(
    0.755,
    0.755,
    1.36,
    36,
    1,
    true,
    Math.PI * 0.18,
    Math.PI * 1.64
  );
  const innerGlow = new THREE.Mesh(innerGlowGeo, sleeveGlowMat);
  innerGlow.position.set(-0.62, 0.98, 0.02);
  innerGlow.rotation.y = Math.PI * 0.5;
  group.add(innerGlow);

  // Red silicone top rim accents + 4 chrome thumbscrews
  const topBracket = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.24), brushedSteelMat);
  topBracket.position.set(-0.62, 1.76, -0.58);
  group.add(topBracket);

  [-1.12, -0.82, -0.42, -0.12].forEach((tx) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), brushedSteelMat);
    screw.position.set(tx, 1.88, -0.58);
    group.add(screw);
  });

  // 4. Vertical Thermal Wave Ring that sweeps along the heating sleeve in Stage 3
  const thermalWaveMat = new THREE.MeshBasicMaterial({
    color: 0xf37021,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const thermalWaveRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.89, 0.032, 12, 48),
    thermalWaveMat
  );
  thermalWaveRing.rotation.x = Math.PI / 2;
  thermalWaveRing.position.set(-0.62, 0.98, 0.02);
  group.add(thermalWaveRing);

  // 5. Top Red-and-Black Ergonomic Lever Handle (pivots at back-right of cradle)
  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.18, 1.66, -0.56);

  const toggleRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 14), brushedSteelMat);
  toggleRod.rotation.z = Math.PI / 2;
  toggleRod.position.set(-0.42, 0.08, 0);
  leverPivot.add(toggleRod);

  const armA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.14), matteBlackMat);
  armA.position.set(-0.08, 0.52, -0.22);
  armA.rotation.z = 0.24;
  leverPivot.add(armA);

  const armB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.14), matteBlackMat);
  armB.position.set(-0.08, 0.52, 0.22);
  armB.rotation.z = 0.24;
  leverPivot.add(armB);

  // Signature Red Grip Bar atop Black Handle
  const redGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.62, 16), redHandleMat);
  redGrip.rotation.x = Math.PI / 2;
  redGrip.position.set(-0.22, 1.02, 0);
  redGrip.castShadow = true;
  leverPivot.add(redGrip);

  leverPivot.rotation.z = 0.68; // Open position by default
  group.add(leverPivot);

  // 6. Right-Side Sloped Digital Controller Box (modeled after Image 2)
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.18, 1.48), matteBlackMat);
  consoleBase.position.set(1.38, 0.72, -0.05);
  consoleBase.castShadow = true;
  consoleBase.receiveShadow = true;
  group.add(consoleBase);

  const ledMat = new THREE.MeshStandardMaterial({
    map: ledTexture,
    emissive: new THREE.Color(0x1e293b),
    emissiveIntensity: 0.35,
    roughness: 0.24,
    metalness: 0.08,
  });
  const ledFace = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.88), ledMat);
  ledFace.position.set(1.38, 0.86, 0.705);
  ledFace.rotation.x = -0.18;
  group.add(ledFace);

  // Side Red Illuminated Power Rocker Switch
  const switchMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xef4444),
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });
  const powerSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.14), switchMat);
  powerSwitch.position.set(2.09, 0.48, 0.25);
  group.add(powerSwitch);

  // Coiled Power Aviation Connector & Cable from Digital Box to Red Silicone Wrap
  const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 14), brushedSteelMat);
  connector.rotation.x = Math.PI / 2;
  connector.position.set(0.94, 0.32, 0.72);
  group.add(connector);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.94, 0.32, 0.82),
    new THREE.Vector3(0.62, 0.14, 1.18),
    new THREE.Vector3(0.08, 0.12, 1.06),
    new THREE.Vector3(-0.34, 0.34, 0.76),
  ]);
  const cableGeo = new THREE.TubeGeometry(cableCurve, 24, 0.036, 8, false);
  const cableMesh = new THREE.Mesh(cableGeo, darkSteelMat);
  group.add(cableMesh);

  return {
    group,
    leverPivot,
    leftJaw,
    rightJaw,
    thermalWaveRing,
    thermalWaveMat,
    sleeveGlowMat,
  };
}
