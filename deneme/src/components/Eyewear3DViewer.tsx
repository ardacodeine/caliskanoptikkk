import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, RotateCw } from 'lucide-react';
import { EyewearModel, FrameFinish, LENS_SPECS, LensOption, ModelId } from '../data/eyewear';

interface Eyewear3DViewerProps {
  model: EyewearModel;
  finish: FrameFinish;
  lensOption: LensOption;
  compact?: boolean;
}

type CameraPresetKey = 'front' | 'quarter' | 'side' | 'top';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { label: 'Önden', pos: [0, 0.08, 4.35], target: [0, 0, 0] },
  quarter: { label: 'Çapraz', pos: [2.75, 0.72, 3.45], target: [0, 0, 0] },
  side: { label: 'Yandan', pos: [4.35, 0.12, 0.25], target: [0, 0, -0.35] },
  top: { label: 'Üstten', pos: [0.05, 4.35, 0.75], target: [0, 0, -0.45] },
};

function createRoundedRectShape(w: number, h: number, r: number, bevelTop = 0): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw + bevelTop, hh - rad);
  s.quadraticCurveTo(hw + bevelTop, hh, hw + bevelTop - rad, hh);
  s.lineTo(-hw - bevelTop + rad, hh);
  s.quadraticCurveTo(-hw - bevelTop, hh, -hw - bevelTop, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

function createTeardropShape(side: 1 | -1, scale = 1): THREE.Shape {
  // Aviator teardrop mirrored per side
  const s = new THREE.Shape();
  const sx = side;
  s.moveTo(0 * sx, 0.44 * scale);
  s.bezierCurveTo(
    0.42 * scale * sx,
    0.44 * scale,
    0.66 * scale * sx,
    0.26 * scale,
    0.64 * scale * sx,
    -0.06 * scale,
  );
  s.bezierCurveTo(
    0.61 * scale * sx,
    -0.44 * scale,
    0.22 * scale * sx,
    -0.58 * scale,
    -0.1 * scale * sx,
    -0.46 * scale,
  );
  s.bezierCurveTo(
    -0.44 * scale * sx,
    -0.34 * scale,
    -0.58 * scale * sx,
    -0.05 * scale,
    -0.55 * scale * sx,
    0.2 * scale,
  );
  s.bezierCurveTo(
    -0.52 * scale * sx,
    0.38 * scale,
    -0.3 * scale * sx,
    0.44 * scale,
    0 * sx,
    0.44 * scale,
  );
  return s;
}

function createCatEyeShape(side: 1 | -1, scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const sx = side;
  s.moveTo(-0.46 * scale * sx, 0.24 * scale);
  s.bezierCurveTo(
    -0.18 * scale * sx,
    0.34 * scale,
    0.34 * scale * sx,
    0.42 * scale,
    0.7 * scale * sx,
    0.5 * scale,
  );
  s.bezierCurveTo(
    0.64 * scale * sx,
    0.1 * scale,
    0.44 * scale * sx,
    -0.36 * scale,
    0.02 * scale * sx,
    -0.38 * scale,
  );
  s.bezierCurveTo(
    -0.38 * scale * sx,
    -0.38 * scale,
    -0.54 * scale * sx,
    -0.12 * scale,
    -0.46 * scale * sx,
    0.24 * scale,
  );
  return s;
}

function createHexShape(radiusX: number, radiusY: number): THREE.Shape {
  const s = new THREE.Shape();
  const pts: [number, number][] = [
    [-radiusX * 0.62, radiusY],
    [radiusX * 0.62, radiusY],
    [radiusX, 0.04 * radiusY],
    [radiusX * 0.58, -radiusY],
    [-radiusX * 0.58, -radiusY],
    [-radiusX, 0.04 * radiusY],
  ];
  pts.forEach(([x, y], idx) => {
    if (idx === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  });
  s.closePath();
  return s;
}

function createWayfarerShape(side: 1 | -1, scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const sx = side;
  s.moveTo(-0.54 * scale * sx, 0.36 * scale);
  s.bezierCurveTo(
    -0.1 * scale * sx,
    0.4 * scale,
    0.32 * scale * sx,
    0.42 * scale,
    0.6 * scale * sx,
    0.39 * scale,
  );
  s.bezierCurveTo(
    0.62 * scale * sx,
    0.08 * scale,
    0.52 * scale * sx,
    -0.36 * scale,
    0.12 * scale * sx,
    -0.39 * scale,
  );
  s.bezierCurveTo(
    -0.32 * scale * sx,
    -0.41 * scale,
    -0.56 * scale * sx,
    -0.2 * scale,
    -0.54 * scale * sx,
    0.36 * scale,
  );
  return s;
}

function createClubmasterLensShape(side: 1 | -1, scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  const sx = side;
  s.moveTo(-0.52 * scale * sx, 0.3 * scale);
  s.bezierCurveTo(
    -0.12 * scale * sx,
    0.38 * scale,
    0.28 * scale * sx,
    0.38 * scale,
    0.56 * scale * sx,
    0.31 * scale,
  );
  s.bezierCurveTo(
    0.56 * scale * sx,
    -0.06 * scale,
    0.38 * scale * sx,
    -0.42 * scale,
    0.0 * scale * sx,
    -0.42 * scale,
  );
  s.bezierCurveTo(
    -0.38 * scale * sx,
    -0.42 * scale,
    -0.54 * scale * sx,
    -0.1 * scale,
    -0.52 * scale * sx,
    0.3 * scale,
  );
  return s;
}

function shapeToClosedTube(
  shape: THREE.Shape,
  radius: number,
  tubularSegments = 96,
  radialSegments = 12,
): THREE.TubeGeometry {
  const pts2d = shape.getPoints(tubularSegments);
  const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(pts3d, true, 'catmullrom', 0.2);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, true);
}

function createHollowAcetateRim(
  outerShape: THREE.Shape,
  innerScale: number,
  depth: number,
  bevelSize = 0.025,
): THREE.ExtrudeGeometry {
  const pts = outerShape.getPoints(64);
  const hole = new THREE.Path();
  pts.forEach((p, idx) => {
    const x = p.x * innerScale;
    const y = p.y * innerScale;
    if (idx === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  });
  hole.closePath();

  const cloned = new THREE.Shape(pts);
  cloned.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(cloned, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createLensMesh(shape: THREE.Shape, material: THREE.Material, scale = 0.96): THREE.Mesh {
  const pts = shape.getPoints(56);
  const scaled = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x * scale, p.y * scale)));
  const geo = new THREE.ExtrudeGeometry(scaled, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.translate(0, 0, -0.014);
  return new THREE.Mesh(geo, material);
}

interface BuildResult {
  root: THREE.Group;
  frameMeshes: THREE.Mesh[];
  accentMeshes: THREE.Mesh[];
  lensMeshes: THREE.Mesh[];
  explodedTargets: { obj: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[];
}

function buildEyewearAssembly(
  modelId: ModelId,
  frameMat: THREE.MeshPhysicalMaterial,
  accentMat: THREE.MeshStandardMaterial,
  lensMat: THREE.MeshPhysicalMaterial,
): BuildResult {
  const root = new THREE.Group();
  const frameMeshes: THREE.Mesh[] = [];
  const accentMeshes: THREE.Mesh[] = [];
  const lensMeshes: THREE.Mesh[] = [];
  const explodedTargets: { obj: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[] =
    [];

  const registerExplode = (obj: THREE.Object3D, offset: THREE.Vector3) => {
    explodedTargets.push({ obj, basePos: obj.position.clone(), offset });
  };

  const frontGroup = new THREE.Group();
  const lensGroup = new THREE.Group();
  const bridgeGroup = new THREE.Group();
  const leftTempleGroup = new THREE.Group();
  const rightTempleGroup = new THREE.Group();

  root.add(frontGroup, lensGroup, bridgeGroup, leftTempleGroup, rightTempleGroup);

  const eyeCenterX = modelId === 'aviator' ? 0.78 : modelId === 'dikdortgen' ? 0.74 : 0.76;

  ([-1, 1] as const).forEach((side) => {
    let baseShape: THREE.Shape;
    let rimMesh: THREE.Mesh;

    if (modelId === 'aviator') {
      baseShape = createTeardropShape(side, 1.0);
      const tubeGeo = shapeToClosedTube(baseShape, 0.024, 96, 12);
      rimMesh = new THREE.Mesh(tubeGeo, frameMat);
      rimMesh.position.set(side * eyeCenterX, 0, 0);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);
    } else if (modelId === 'wayfarer') {
      baseShape = createWayfarerShape(side, 1.06);
      const rimGeo = createHollowAcetateRim(baseShape, 0.84, 0.11, 0.022);
      rimMesh = new THREE.Mesh(rimGeo, frameMat);
      rimMesh.position.set(side * eyeCenterX, 0.02, 0);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);

      // Iconic metal corner pins
      const pinGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12);
      pinGeo.rotateX(Math.PI / 2);
      const pin = new THREE.Mesh(pinGeo, accentMat);
      pin.position.set(side * (eyeCenterX + 0.52), 0.3, 0.072);
      frontGroup.add(pin);
      accentMeshes.push(pin);
    } else if (modelId === 'clubmaster') {
      baseShape = createClubmasterLensShape(side, 1.02);
      // Lower thin metal wire rim
      const wireGeo = shapeToClosedTube(baseShape, 0.02, 88, 10);
      const wireMesh = new THREE.Mesh(wireGeo, accentMat);
      wireMesh.position.set(side * eyeCenterX, 0, 0);
      frontGroup.add(wireMesh);
      accentMeshes.push(wireMesh);

      // Thick sculpted acetate upper browline bar
      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * (eyeCenterX - 0.54), 0.25, 0.01),
        new THREE.Vector3(side * (eyeCenterX - 0.18), 0.39, 0.02),
        new THREE.Vector3(side * (eyeCenterX + 0.24), 0.39, 0.02),
        new THREE.Vector3(side * (eyeCenterX + 0.6), 0.31, 0.01),
      ]);
      const browGeo = new THREE.TubeGeometry(browCurve, 32, 0.068, 12, false);
      browGeo.scale(1, 1.05, 0.85);
      rimMesh = new THREE.Mesh(browGeo, frameMat);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);

      // Brow corner rivet
      const rivet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.022, 0.02), accentMat);
      rivet.position.set(side * (eyeCenterX + 0.52), 0.32, 0.072);
      frontGroup.add(rivet);
      accentMeshes.push(rivet);
    } else if (modelId === 'kedi-gozu') {
      baseShape = createCatEyeShape(side, 1.02);
      const rimGeo = createHollowAcetateRim(baseShape, 0.82, 0.1, 0.024);
      rimMesh = new THREE.Mesh(rimGeo, frameMat);
      rimMesh.position.set(side * eyeCenterX, 0.0, 0);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);
    } else if (modelId === 'altigen') {
      baseShape = createHexShape(0.62, 0.48);
      const hexTube = shapeToClosedTube(baseShape, 0.022, 72, 12);
      rimMesh = new THREE.Mesh(hexTube, frameMat);
      rimMesh.position.set(side * eyeCenterX, 0, 0);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);
    } else {
      // dikdortgen
      baseShape = createRoundedRectShape(1.16, 0.68, 0.11, 0.02);
      const rectTube = shapeToClosedTube(baseShape, 0.02, 84, 12);
      rimMesh = new THREE.Mesh(rectTube, frameMat);
      rimMesh.position.set(side * eyeCenterX, 0, 0);
      frontGroup.add(rimMesh);
      frameMeshes.push(rimMesh);
    }

    // Lens
    const lensScale =
      modelId === 'wayfarer' || modelId === 'kedi-gozu' ? 0.87 : 0.96;
    const lens = createLensMesh(baseShape, lensMat, lensScale);
    lens.position.set(side * eyeCenterX, modelId === 'wayfarer' ? 0.02 : 0, 0);
    lensGroup.add(lens);
    lensMeshes.push(lens);

    // Nose pads (for metal / hybrid models)
    if (modelId !== 'wayfarer' && modelId !== 'kedi-gozu') {
      const padStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8),
        modelId === 'clubmaster' ? accentMat : frameMat,
      );
      padStem.position.set(side * 0.21, -0.02, -0.06);
      padStem.rotation.z = side * 0.45;
      padStem.rotation.x = 0.35;
      bridgeGroup.add(padStem);

      const pad = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.032, 0.06, 6, 12),
        new THREE.MeshPhysicalMaterial({
          color: '#f5efe6',
          transparent: true,
          opacity: 0.72,
          roughness: 0.2,
        }),
      );
      pad.scale.set(0.55, 1, 0.45);
      pad.position.set(side * 0.17, -0.06, -0.11);
      pad.rotation.y = side * 0.4;
      bridgeGroup.add(pad);
    }

    // Temples (arms)
    const isThickAcetate = modelId === 'wayfarer' || modelId === 'kedi-gozu';
    const templeAnchorX =
      side *
      (modelId === 'kedi-gozu'
        ? eyeCenterX + 0.65
        : modelId === 'wayfarer'
          ? eyeCenterX + 0.62
          : modelId === 'aviator'
            ? eyeCenterX + 0.62
            : eyeCenterX + 0.6);
    const templeAnchorY =
      modelId === 'kedi-gozu'
        ? 0.36
        : modelId === 'wayfarer' || modelId === 'clubmaster'
          ? 0.3
          : modelId === 'aviator'
            ? 0.22
            : 0.14;

    const templeGroup = side === -1 ? leftTempleGroup : rightTempleGroup;

    // Hinge block
    const hinge = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, isThickAcetate ? 0.09 : 0.045, 0.09),
      isThickAcetate ? frameMat : accentMat,
    );
    hinge.position.set(templeAnchorX, templeAnchorY, -0.03);
    templeGroup.add(hinge);
    if (isThickAcetate) frameMeshes.push(hinge);
    else accentMeshes.push(hinge);

    // Temple curve extending back along -Z with gentle ear bend
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(templeAnchorX, templeAnchorY, -0.04),
      new THREE.Vector3(templeAnchorX + side * 0.04, templeAnchorY, -0.78),
      new THREE.Vector3(templeAnchorX + side * 0.03, templeAnchorY - 0.02, -1.55),
      new THREE.Vector3(templeAnchorX - side * 0.03, templeAnchorY - 0.14, -2.02),
      new THREE.Vector3(templeAnchorX - side * 0.07, templeAnchorY - 0.44, -2.26),
    ]);

    const armRadius = isThickAcetate ? 0.044 : 0.019;
    const armGeo = new THREE.TubeGeometry(armCurve, 44, armRadius, 12, false);
    if (isThickAcetate) {
      armGeo.scale(0.62, 1.38, 1);
    }
    const armMesh = new THREE.Mesh(armGeo, frameMat);
    templeGroup.add(armMesh);
    frameMeshes.push(armMesh);

    // Acetate ear-tip sleeve for metal frames
    if (!isThickAcetate) {
      const tipCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(templeAnchorX + side * 0.025, templeAnchorY - 0.02, -1.56),
        new THREE.Vector3(templeAnchorX - side * 0.03, templeAnchorY - 0.14, -2.02),
        new THREE.Vector3(templeAnchorX - side * 0.07, templeAnchorY - 0.44, -2.26),
      ]);
      const tipGeo = new THREE.TubeGeometry(tipCurve, 22, 0.032, 10, false);
      const tipMesh = new THREE.Mesh(tipGeo, accentMat);
      templeGroup.add(tipMesh);
      accentMeshes.push(tipMesh);
    }
  });

  // Bridge construction per model
  if (modelId === 'aviator') {
    // Classic aviator double bridge
    const upperBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.4, 0.01),
      new THREE.Vector3(0, 0.44, 0.035),
      new THREE.Vector3(0.34, 0.4, 0.01),
    ]);
    const upperBar = new THREE.Mesh(
      new THREE.TubeGeometry(upperBarCurve, 24, 0.022, 10, false),
      frameMat,
    );
    bridgeGroup.add(upperBar);
    frameMeshes.push(upperBar);

    const lowerBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.22, 0.0),
      new THREE.Vector3(0, 0.27, 0.03),
      new THREE.Vector3(0.24, 0.22, 0.0),
    ]);
    const lowerBar = new THREE.Mesh(
      new THREE.TubeGeometry(lowerBarCurve, 24, 0.02, 10, false),
      frameMat,
    );
    bridgeGroup.add(lowerBar);
    frameMeshes.push(lowerBar);
  } else if (modelId === 'wayfarer' || modelId === 'kedi-gozu') {
    // Keyhole sculpted acetate bridge
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 0.2, 0),
      new THREE.Vector3(0, 0.27, 0.035),
      new THREE.Vector3(0.26, 0.2, 0),
    ]);
    const bridge = new THREE.Mesh(
      new THREE.TubeGeometry(bCurve, 24, 0.068, 12, false),
      frameMat,
    );
    bridge.scale.set(1, 0.9, 0.85);
    bridgeGroup.add(bridge);
    frameMeshes.push(bridge);
  } else {
    // Architectural metal bridge (clubmaster, altigen, dikdortgen)
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.16, 0),
      new THREE.Vector3(0, 0.23, 0.045),
      new THREE.Vector3(0.24, 0.16, 0),
    ]);
    const bMat = modelId === 'clubmaster' ? accentMat : frameMat;
    const bridge = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 24, 0.024, 10, false), bMat);
    bridgeGroup.add(bridge);
    if (modelId === 'clubmaster') accentMeshes.push(bridge);
    else frameMeshes.push(bridge);
  }

  // Slight natural pantoscopic tilt
  root.rotation.x = 0.06;

  // Register exploded offsets
  registerExplode(frontGroup, new THREE.Vector3(0, 0, 0.05));
  registerExplode(lensGroup, new THREE.Vector3(0, 0, 0.72));
  registerExplode(bridgeGroup, new THREE.Vector3(0, 0.34, 0.24));
  registerExplode(leftTempleGroup, new THREE.Vector3(-0.56, 0, -0.35));
  registerExplode(rightTempleGroup, new THREE.Vector3(0.56, 0, -0.35));

  return { root, frameMeshes, accentMeshes, lensMeshes, explodedTargets };
}

export default function Eyewear3DViewer({
  model,
  finish,
  lensOption,
  compact = false,
}: Eyewear3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('quarter');
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const controlsApiRef = useRef<{
    setPreset: (preset: CameraPresetKey) => void;
    setExploded: (val: boolean) => void;
    setAutoRotate: (val: boolean) => void;
    updateMaterials: (finish: FrameFinish, lensOption: LensOption) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(rendererInfo);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    (roomEnv as unknown as { dispose?: () => void }).dispose?.();
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.quarter.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 6.8;
    controls.maxPolarAngle = Math.PI * 0.78;
    // 'Üstten' ön ayarı ~0.086π kutup açısında; alt sınır bunun altında olmalı
    controls.minPolarAngle = Math.PI * 0.04;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.15;

    if (isSoftwareGl) {
      setAutoRotate(false);
    }

    // Studio three-point lighting in warm stone/bronze harmony
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(4.5, 5.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0004;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9cfc4, 0.95);
    fillLight.position.set(-4.5, 2.2, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe5c39c, 1.3);
    rimLight.position.set(0, 3.5, -5.0);
    scene.add(rimLight);

    // Subtle ground contact shadow plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.ShadowMaterial({ opacity: 0.11 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.82;
    shadowPlane.receiveShadow = !isSoftwareGl;
    scene.add(shadowPlane);

    // Materials
    const lensSpec = LENS_SPECS[lensOption];
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.frameHex),
      metalness: finish.metalness,
      roughness: finish.roughness,
      clearcoat: finish.isAcetate ? 0.75 : 0.25,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.15,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      metalness: 0.85,
      roughness: 0.24,
      envMapIntensity: 1.1,
    });

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(lensSpec.tintHex),
      transparent: true,
      opacity: lensSpec.opacity,
      roughness: 0.05,
      metalness: 0.08,
      reflectivity: lensSpec.reflectivity,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    });

    const assembly = buildEyewearAssembly(model.id, frameMat, accentMat, lensMat);
    assembly.root.position.set(0, 0.04, 0.45);
    assembly.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = !isSoftwareGl;
      }
    });
    scene.add(assembly.root);

    // Coalesced on-demand rendering loop
    let rafId = 0;
    let disposed = false;
    let explodeTarget = 0;
    let explodeCurrent = 0;
    let targetCamPos: THREE.Vector3 | null = null;
    let targetLookAt: THREE.Vector3 | null = null;
    let isAutoRotating = !isSoftwareGl;

    const renderFrame = () => {
      rafId = 0;
      if (disposed) return;

      let needsNext = false;

      if (targetCamPos && targetLookAt) {
        camera.position.lerp(targetCamPos, 0.1);
        controls.target.lerp(targetLookAt, 0.1);
        if (
          camera.position.distanceTo(targetCamPos) < 0.015 &&
          controls.target.distanceTo(targetLookAt) < 0.015
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          targetCamPos = null;
          targetLookAt = null;
        } else {
          needsNext = true;
        }
      }

      if (Math.abs(explodeTarget - explodeCurrent) > 0.002) {
        explodeCurrent += (explodeTarget - explodeCurrent) * 0.12;
        assembly.explodedTargets.forEach(({ obj, basePos, offset }) => {
          obj.position.copy(basePos).addScaledVector(offset, explodeCurrent);
        });
        needsNext = true;
      }

      const controlsChanged = controls.update();
      renderer.render(scene, camera);

      if (needsNext || controlsChanged || isAutoRotating) {
        requestRender();
      }
    };

    const requestRender = () => {
      if (disposed || rafId) return;
      rafId = requestAnimationFrame(renderFrame);
    };

    const onControlStart = () => {
      targetCamPos = null;
      targetLookAt = null;
      isAutoRotating = false;
      controls.autoRotate = false;
      setAutoRotate(false);
    };

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', onControlStart);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    controlsApiRef.current = {
      setPreset: (preset) => {
        const p = CAMERA_PRESETS[preset];
        targetCamPos = new THREE.Vector3(...p.pos);
        targetLookAt = new THREE.Vector3(...p.target);
        isAutoRotating = false;
        controls.autoRotate = false;
        setAutoRotate(false);
        requestRender();
      },
      setExploded: (val) => {
        explodeTarget = val ? 1 : 0;
        requestRender();
      },
      setAutoRotate: (val) => {
        isAutoRotating = val;
        controls.autoRotate = val;
        if (val) {
          targetCamPos = null;
          targetLookAt = null;
        }
        requestRender();
      },
      updateMaterials: (nextFinish, nextLens) => {
        frameMat.color.set(nextFinish.frameHex);
        frameMat.metalness = nextFinish.metalness;
        frameMat.roughness = nextFinish.roughness;
        frameMat.clearcoat = nextFinish.isAcetate ? 0.75 : 0.25;
        frameMat.needsUpdate = true;

        accentMat.color.set(nextFinish.accentHex);
        accentMat.needsUpdate = true;

        const nextSpec = LENS_SPECS[nextLens];
        lensMat.color.set(nextSpec.tintHex);
        lensMat.opacity = nextSpec.opacity;
        lensMat.reflectivity = nextSpec.reflectivity;
        lensMat.needsUpdate = true;
        requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      // Model/görünüm değiştikçe WebGL bağlamı birikmesin (tarayıcı ~16 bağlamla sınırlı)
      renderer.forceContextLoss();
      controlsApiRef.current = null;
    };
  }, [model.id]);

  // Live updates without recreating WebGL context
  useEffect(() => {
    controlsApiRef.current?.updateMaterials(finish, lensOption);
  }, [finish, lensOption]);

  useEffect(() => {
    controlsApiRef.current?.setExploded(exploded);
  }, [exploded]);

  const handlePreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    controlsApiRef.current?.setPreset(key);
  };

  const handleToggleRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    controlsApiRef.current?.setAutoRotate(next);
  };

  return (
    <div className="relative flex flex-col w-full bg-[#EFEBE6] border border-[#32201A]/15">
      {/* Top technical coordinate bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#32201A]/10 text-[11px] font-mono tracking-[0.14em] uppercase text-[#7A6C62]">
        <span>{model.code} · 3B MODEL</span>
        <span>{model.dimensions} · {model.weightGrams}G</span>
      </div>

      {/* Interactive 3D Viewport */}
      <div
        className={`relative w-full select-none overflow-hidden ${
          compact ? 'aspect-[16/10]' : 'aspect-[4/3] sm:aspect-[16/11]'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, #FAF7F2 0%, #EFEBE6 58%, #E1DAD2 100%)',
        }}
      >
        {/* Subtle corner crosshair markers */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-[#32201A]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-[#32201A]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[#32201A]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#32201A]/25"
        />

        {webglUnavailable ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <img
              src={model.views[0].src}
              alt={model.ad}
              className="max-h-56 object-contain mb-3"
            />
            <p className="text-xs text-[#7A6C62]">
              Tarayıcınız WebGL desteklemiyor; 360° stüdyo çekimini kullanabilirsiniz.
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
            aria-label={`${model.ad} etkileşimli 3 boyutlu görünüm`}
          />
        )}

        {/* Drag cue (solid chip, NO backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#EFEBE6] border border-[#32201A]/15 text-[11px] tracking-[0.06em] text-[#7A6C62]">
          Sürükleyerek 360° çevirin · Yakınlaştırın
        </div>
      </div>

      {/* Camera presets + Exploded + Auto-rotate bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t border-[#32201A]/10 bg-[#F6F2ED]">
        <div className="flex flex-wrap items-center gap-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => {
            const active = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePreset(key)}
                className={`px-2.5 py-1.5 text-[11px] tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#32201A] text-[#EFEBE6]'
                    : 'text-[#7A6C62] hover:text-[#32201A] hover:bg-[#32201A]/6'
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
              exploded
                ? 'bg-[#32201A] text-[#EFEBE6] border-[#32201A]'
                : 'border-[#32201A]/20 text-[#32201A] hover:bg-[#32201A]/6'
            }`}
            title="Çerçeve, cam ve sap katmanlarını ayır"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Parçalı</span>
          </button>

          <button
            type="button"
            onClick={handleToggleRotate}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
              autoRotate
                ? 'bg-[#32201A] text-[#EFEBE6] border-[#32201A]'
                : 'border-[#32201A]/20 text-[#32201A] hover:bg-[#32201A]/6'
            }`}
            title="Otomatik döndürmeyi aç veya durdur"
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
            <span>Döndür</span>
          </button>
        </div>
      </div>
    </div>
  );
}
