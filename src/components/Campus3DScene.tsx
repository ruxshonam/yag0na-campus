import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Student, StudentLocation, SeatPosture } from '../types/campus';
import { CLASSROOM_DESKS, ROOM_MAP } from '../constants/campusRooms';
import { ChevronDown, ChevronUp, Eye, Play, Pause, RotateCcw } from 'lucide-react';

interface Campus3DSceneProps {
  students: Student[];
  onSelectStudent?: (studentId: string) => void;
  previewWalkers: boolean;
  onTogglePreviewWalkers: () => void;
}

type CameraPresetKey = 'entrance' | 'overview' | 'classroom' | 'top';

const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  entrance: { pos: [8.5, 5.2, 16.5], target: [0, 1.8, 3.2], label: 'Kirish (Darvoza)' },
  overview: { pos: [16, 12.5, 19], target: [0, 1.4, 0.8], label: 'Umumiy' },
  classroom: { pos: [0, 8.8, 7.6], target: [0, 0.8, -2.5], label: 'Darsxona (Partalar)' },
  top: { pos: [0, 21.5, 4.5], target: [0, 0.5, 0.5], label: 'Yuqoridan (Xarita)' },
};

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _actorGoal = new THREE.Vector3();
const _dirVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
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
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  accent: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, 102);

  ctx.fillStyle = accent;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeLabelSprite(
  text: string,
  subtext: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 22);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text.slice(0, 18), canvas.width / 2, 48);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(subtext.slice(0, 24), canvas.width / 2, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.3, 0.67, 1);
  return sprite;
}

function makeFloorLabel(text: string, color: string, maxAnisotropy: number): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 16, canvas.width - 28, canvas.height - 32, 20);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.05),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function makeDeskNumberPlate(num: number, maxAnisotropy: number): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.36),
    new THREE.MeshBasicMaterial({
      map: tex,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  plate.rotation.x = -Math.PI / 2;
  return plate;
}

interface ActorRig {
  id: string;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  label: THREE.Sprite;
  labelKey: string;
  targetPos: THREE.Vector3;
  isPreview: boolean;
  previewPhase: number;
  shirtColor: number;
  posture: SeatPosture;
  location: StudentLocation;
  seatNumber: number | null;
}

function buildStudentAvatar(
  name: string,
  subtext: string,
  shirtColor: number,
  hairColor: number,
  accentHex: string,
  maxAnisotropy: number
): Omit<
  ActorRig,
  'id' | 'labelKey' | 'targetPos' | 'isPreview' | 'previewPhase' | 'shirtColor' | 'posture' | 'location' | 'seatNumber'
> {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65, metalness: 0.0 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5, metalness: 0.05 });
  const pantMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.1 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8, metalness: 0.05 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.15 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.3 });

  // Ground contact shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  group.add(shadowDisc);

  // Legs (pivoted at hip y = 0.62)
  const makeLeg = (offsetX: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(offsetX, 0.62, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.18), pantMat);
    leg.position.y = -0.26;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.28), shoeMat);
    shoe.position.set(0, -0.56, 0.05);
    shoe.castShadow = true;
    legPivot.add(leg, shoe);
    return legPivot;
  };
  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);
  bodyGroup.add(leftLeg, rightLeg);

  // Torso hoodie
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), shirtMat);
  torso.position.y = 0.91;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Backpack
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.16), packMat);
  backpack.position.set(0, 0.93, -0.2);
  backpack.castShadow = true;
  bodyGroup.add(backpack);

  // Arms (pivoted at shoulder y = 1.14)
  const makeArm = (offsetX: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(offsetX, 1.14, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), shirtMat);
    sleeve.position.y = -0.2;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    hand.position.y = -0.45;
    armPivot.add(sleeve, hand);
    return armPivot;
  };
  const leftArm = makeArm(-0.31);
  const rightArm = makeArm(0.31);
  bodyGroup.add(leftArm, rightArm);

  // Head + hair + eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), skinMat);
  head.position.y = 1.44;
  head.castShadow = true;
  bodyGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.set(0, 1.46, -0.02);
  hair.rotation.x = -0.18;
  bodyGroup.add(hair);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
  eyeL.position.set(-0.08, 1.45, 0.21);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  bodyGroup.add(eyeL, eyeR);

  // Floating name badge sprite
  const label = makeLabelSprite(name, subtext, accentHex, maxAnisotropy);
  label.position.set(0, 2.08, 0);
  group.add(label);

  return { group, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, label };
}

function buildTree(x: number, z: number, scale: number): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92, metalness: 0.0 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, metalness: 0.0 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68, metalness: 0.0 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.9, 8), trunkMat);
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  tree.add(trunk);

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), leafDark);
  crown1.position.set(0, 2.35, 0);
  crown1.castShadow = true;
  tree.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), leafLight);
  crown2.position.set(0.45, 2.95, 0.2);
  crown2.castShadow = true;
  tree.add(crown2);

  const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), leafLight);
  crown3.position.set(-0.4, 2.75, -0.25);
  tree.add(crown3);

  return tree;
}

function buildLampPost(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 8), poleMat);
  base.position.y = 0.14;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), poleMat);
  pole.position.y = 1.6;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.07, 0.07), poleMat);
  arm.position.set(0.28, 3.15, 0);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );
  bulb.position.set(0.55, 3.05, 0);
  g.add(base, pole, arm, bulb);
  return g;
}

function getStudentTargetPosition(student: Student): THREE.Vector3 {
  const loc: StudentLocation = student.location || 'entering';
  if ((loc === 'robotics_room' || loc === 'web_canva_room') && student.seatNumber) {
    const desk = CLASSROOM_DESKS.find((d) => d.seatNumber === student.seatNumber);
    if (desk) {
      // Chair sits slightly behind desk (+Z facing monitor at -Z)
      return new THREE.Vector3(desk.x, 0.25, desk.z + 0.62);
    }
  }
  const meta = ROOM_MAP[loc] || ROOM_MAP.entering;
  // Deterministic offset so multiple students don't overlap
  let hash = 0;
  for (let i = 0; i < student.id.length; i++) hash = (hash * 31 + student.id.charCodeAt(i)) | 0;
  const ox = ((Math.abs(hash) % 5) - 2) * 0.85;
  const oz = ((Math.abs(hash >> 3) % 3) - 1) * 0.8;
  return new THREE.Vector3(meta.anchor[0] + ox, meta.anchor[1], meta.anchor[2] + oz);
}

const PREVIEW_WALKERS: Array<{
  id: string;
  name: string;
  sub: string;
  shirt: number;
  hair: number;
  accent: string;
  phase: number;
}> = [
  { id: 'demo-1', name: 'Kirayotgan o\'quvchi', sub: 'Robototexnika (Nurasyit)', shirt: 0x0ea5e9, hair: 0x1e1b4b, accent: '#38bdf8', phase: 0 },
  { id: 'demo-2', name: 'Kirayotgan o\'quvchi', sub: 'Canva & Veb (Ruxshona)', shirt: 0xa855f7, hair: 0x451a03, accent: '#c084fc', phase: 2.2 },
  { id: 'demo-3', name: 'Kirayotgan o\'quvchi', sub: 'Qabulxona (Javlonbek)', shirt: 0xf59e0b, hair: 0x0f172a, accent: '#fbbf24', phase: 4.5 },
];

const SHIRT_PALETTE = [0x0ea5e9, 0xa855f7, 0x10b981, 0xf59e0b, 0xec4899, 0x6366f1];
const HAIR_PALETTE = [0x0f172a, 0x451a03, 0x1e1b4b, 0x3b0764];

export const Campus3DScene: React.FC<Campus3DSceneProps> = ({
  students,
  onSelectStudent,
  previewWalkers,
  onTogglePreviewWalkers,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('entrance');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const studentsRef = useRef<Student[]>(students);
  const previewRef = useRef<boolean>(previewWalkers);
  const pausedRef = useRef<boolean>(isPaused);
  const onSelectRef = useRef(onSelectStudent);
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    studentsRef.current = students;
  }, [students]);
  useEffect(() => {
    previewRef.current = previewWalkers;
  }, [previewWalkers]);
  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);
  useEffect(() => {
    onSelectRef.current = onSelectStudent;
  }, [onSelectStudent]);

  const applyPreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    const p = CAMERA_PRESETS[key];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1224);
    scene.fog = new THREE.FogExp2(0x0b1224, 0.018);

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 140);
    camera.position.set(...CAMERA_PRESETS.entrance.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.entrance.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 38;
    controls.update();

    controls.addEventListener('start', () => {
      cameraGoalRef.current = null;
    });

    // Lighting rig (warm key, cool hemisphere fill, soft cyan rim)
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
    keyLight.position.set(14, 22, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-14, 12, -16);
    scene.add(rimLight);

    // Wide extended outdoor campus ground (natural perimeter)
    const grass = new THREE.Mesh(
      new THREE.CircleGeometry(65, 48),
      new THREE.MeshStandardMaterial({ color: 0x132a22, roughness: 0.95, metalness: 0.0 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.02;
    grass.receiveShadow = true;
    scene.add(grass);

    // Courtyard paved walkway leading into the academy
    const walkwayMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.08 });
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 13.5), walkwayMat);
    walkway.position.set(0, 0.005, 10.6);
    walkway.receiveShadow = true;
    scene.add(walkway);

    // Walkway edge LED strips
    const ledCyan = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const ledPurple = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x9333ea,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const edgeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 13.5), ledCyan);
    edgeL.position.set(-2.6, 0.04, 10.6);
    const edgeR = edgeL.clone();
    edgeR.position.x = 2.6;
    scene.add(edgeL, edgeR);

    // Front Campus Entrance Arch / Gate
    const archGroup = new THREE.Group();
    const metalDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.85 });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.8, 0.48), metalDark);
    pillarL.position.set(-3.0, 1.9, 12.2);
    pillarL.castShadow = true;
    const pillarR = pillarL.clone();
    pillarR.position.x = 3.0;
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.65, 0.6), metalDark);
    archBeam.position.set(0, 3.9, 12.2);
    archBeam.castShadow = true;
    const archSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 0.9),
      new THREE.MeshBasicMaterial({
        map: makeSignTexture("XUSH KELIBSIZ!", "OLTINKO'L CAMPUS AI ACADEMY", '#0f172a', '#22d3ee', maxAnisotropy),
      })
    );
    archSign.position.set(0, 3.9, 12.52);
    archGroup.add(pillarL, pillarR, archBeam, archSign);
    scene.add(archGroup);

    // ====================================================
    // CAMPUS AI ACADEMY MAIN BUILDING (Multi-part Group)
    // ====================================================
    const building = new THREE.Group();
    scene.add(building);

    // Foundation slab & stairs
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.15 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.25, 10.6), floorMat);
    slab.position.set(0, 0.125, -1.5);
    slab.receiveShadow = true;
    building.add(slab);

    const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.8), walkwayMat);
    step1.position.set(0, 0.06, 4.1);
    step1.receiveShadow = true;
    building.add(step1);

    // Back wall (solid modern slate)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.2 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.6, 4.4, 0.35), wallMat);
    backWall.position.set(0, 2.45, -6.65);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    building.add(backWall);

    // Side glass panels (transparent so interior desks remain visible!)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 4.2), glassMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-8.2, 2.35, -1.5);
    leftWall.renderOrder = 2;
    const rightWall = leftWall.clone();
    rightWall.position.x = 8.2;
    building.add(leftWall, rightWall);

    // Front glass flanking open doorway (doorway x from -1.9 to 1.9)
    const frontGlassL = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.2), glassMat);
    frontGlassL.position.set(-5.1, 2.35, 3.68);
    frontGlassL.renderOrder = 2;
    const frontGlassR = frontGlassL.clone();
    frontGlassR.position.x = 5.1;
    building.add(frontGlassL, frontGlassR);

    // Steel structural columns
    const colPositions: Array<[number, number]> = [
      [-8.1, 3.65], [-2.0, 3.65], [2.0, 3.65], [8.1, 3.65],
      [-8.1, -6.5], [8.1, -6.5],
    ];
    for (const [cx, cz] of colPositions) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.5, 0.32), metalDark);
      col.position.set(cx, 2.45, cz);
      col.castShadow = true;
      building.add(col);
    }

    // Center glowing doorway frame
    const doorTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 0.18), ledCyan);
    doorTrimL.position.set(-1.95, 2.05, 3.72);
    const doorTrimR = doorTrimL.clone();
    doorTrimR.position.x = 1.95;
    const doorTrimTop = new THREE.Mesh(new THREE.BoxGeometry(4.04, 0.16, 0.18), ledCyan);
    doorTrimTop.position.set(0, 3.85, 3.72);
    building.add(doorTrimL, doorTrimR, doorTrimTop);

    // Roof fascia frame (open skylight center so camera sees classroom desks clearly!)
    const roofFront = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.55, 1.4), metalDark);
    roofFront.position.set(0, 4.75, 3.55);
    roofFront.castShadow = true;
    const roofAccent = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.1, 0.12), ledPurple);
    roofAccent.position.set(0, 4.5, 4.28);
    building.add(roofFront, roofAccent);

    // Main Glowing Roof Sign
    const mainSign = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 1.85, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 })
    );
    mainSign.position.set(0, 5.9, 3.65);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(10.3, 1.65),
      new THREE.MeshBasicMaterial({
        map: makeSignTexture(
          'CAMPUS AI ACADEMY',
          'ROBOTOTEXNIKA • CANVA • VEB • DIZAYN',
          '#0c1528',
          '#38bdf8',
          maxAnisotropy
        ),
      })
    );
    signFace.position.set(0, 5.9, 3.84);
    building.add(mainSign, signFace);

    // Room floor labels (visible through glass / from above)
    const lblLeft = makeFloorLabel('ROBOTOTEXNIKA • NURASYIT', '#38bdf8', maxAnisotropy);
    lblLeft.position.set(-4.9, 0.27, 0.8);
    const lblRight = makeFloorLabel('CANVA & VEB • RUXSHONA', '#a855f7', maxAnisotropy);
    lblRight.position.set(4.9, 0.27, 0.8);
    const lblRec = makeFloorLabel('QABULXONA • JAVLONBEK', '#f59e0b', maxAnisotropy);
    lblRec.position.set(0, 0.27, 2.75);
    building.add(lblLeft, lblRight, lblRec);

    // Reception Desk (Javlonbek)
    const recDesk = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.95, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 })
    );
    recDesk.position.set(0, 0.72, 1.35);
    const recTrim = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.08, 0.06), new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.4,
    }));
    recTrim.position.set(0, 1.15, 1.72);
    building.add(recDesk, recTrim);

    // ====================================================
    // 12 NUMBERED CLASSROOM DESKS (with PCs & Chairs)
    // ====================================================
    const deskTopMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.2 });
    const legMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.8 });
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.1 });
    const monFrameMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.3, metalness: 0.7 });
    const monScreenBlue = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.2,
    });
    const monScreenPurple = new THREE.MeshStandardMaterial({
      color: 0xc084fc, emissive: 0x7e22ce, emissiveIntensity: 0.9, roughness: 0.2,
    });

    for (const d of CLASSROOM_DESKS) {
      const dg = new THREE.Group();
      dg.position.set(d.x, 0.25, d.z);

      const top = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.76), deskTopMat);
      top.position.y = 0.72;
      top.castShadow = true;
      top.receiveShadow = true;
      dg.add(top);

      // 4 legs
      for (const [lx, lz] of [[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), legMetalMat);
        leg.position.set(lx, 0.35, lz);
        dg.add(leg);
      }

      // Monitor
      const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), monFrameMat);
      monStand.position.set(0, 0.84, -0.18);
      const monFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, 0.05), monFrameMat);
      monFrame.position.set(0, 1.08, -0.18);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.64, 0.36),
        d.room === 'robotics_room' ? monScreenBlue : monScreenPurple
      );
      screen.position.set(0, 1.08, -0.15);
      dg.add(monStand, monFrame, screen);

      // Desk Number Plate
      const plate = makeDeskNumberPlate(d.seatNumber, maxAnisotropy);
      plate.position.set(0.55, 0.765, 0.2);
      dg.add(plate);

      // Chair
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.44), chairMat);
      chairSeat.position.set(0, 0.44, 0.62);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.06), chairMat);
      chairBack.position.set(0, 0.66, 0.82);
      const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), legMetalMat);
      chairPost.position.set(0, 0.22, 0.62);
      dg.add(chairSeat, chairBack, chairPost);

      building.add(dg);
    }

    // Center divider wall glass inside building
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 6.2), glassMat);
    divider.position.set(0, 1.35, -2.9);
    building.add(divider);

    // Outdoor Trees & Lamps framing natural campus perimeter
    const treeCoords: Array<[number, number, number]> = [
      [-11.5, 9.5, 1.15],
      [-13.5, 3.2, 0.95],
      [-11.8, -5.0, 1.25],
      [11.5, 9.8, 1.1],
      [13.4, 2.8, 1.0],
      [12.0, -5.5, 1.2],
      [-6.5, 14.5, 0.9],
      [6.8, 14.2, 0.95],
    ];
    for (const [tx, tz, sc] of treeCoords) {
      scene.add(buildTree(tx, tz, sc));
    }

    scene.add(buildLampPost(-3.6, 7.6));
    scene.add(buildLampPost(3.6, 7.6));
    scene.add(buildLampPost(-3.6, 15.2));
    scene.add(buildLampPost(3.6, 15.2));

    // Pre-warm shaders once on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Dynamic Actors Map
    const actorMap = new Map<string, ActorRig>();

    const syncActors = () => {
      const realStudents = studentsRef.current;
      const desiredIds = new Set<string>();

      // Add/update real students from DB
      realStudents.forEach((s, idx) => {
        if (s.location === 'absent') return;
        desiredIds.add(s.id);
        const loc = s.location || 'entering';
        const roomMeta = ROOM_MAP[loc] || ROOM_MAP.entering;
        const statusText =
          s.seatNumber && (loc === 'robotics_room' || loc === 'web_canva_room')
            ? `Parta #${s.seatNumber} • ${roomMeta.shortLabel}`
            : roomMeta.shortLabel;
        const labelKey = `${s.firstName}|${statusText}|${roomMeta.color}`;

        let rig = actorMap.get(s.id);
        if (!rig) {
          const shirt = SHIRT_PALETTE[idx % SHIRT_PALETTE.length];
          const hair = HAIR_PALETTE[idx % HAIR_PALETTE.length];
          const parts = buildStudentAvatar(
            s.firstName,
            statusText,
            shirt,
            hair,
            roomMeta.color,
            maxAnisotropy
          );
          // New students start right outside the entrance gate and walk in!
          parts.group.position.set(((idx % 3) - 1) * 0.9, 0, 14.5 + (idx % 2) * 1.4);
          scene.add(parts.group);
          rig = {
            ...parts,
            id: s.id,
            labelKey,
            targetPos: getStudentTargetPosition(s),
            isPreview: false,
            previewPhase: idx * 1.3,
            shirtColor: shirt,
            posture: s.posture || 'walking',
            location: loc,
            seatNumber: s.seatNumber ?? null,
          };
          actorMap.set(s.id, rig);
        } else {
          rig.targetPos.copy(getStudentTargetPosition(s));
          rig.posture = s.posture || 'walking';
          rig.location = loc;
          rig.seatNumber = s.seatNumber ?? null;

          if (rig.labelKey !== labelKey) {
            rig.group.remove(rig.label);
            (rig.label.material as THREE.SpriteMaterial).map?.dispose();
            rig.label.material.dispose();
            const newLabel = makeLabelSprite(s.firstName, statusText, roomMeta.color, maxAnisotropy);
            newLabel.position.set(0, 2.08, 0);
            rig.group.add(newLabel);
            rig.label = newLabel;
            rig.labelKey = labelKey;
          }
        }
      });

      // Add optional visual-only preview walkers (NEVER saved to DB!)
      if (previewRef.current) {
        PREVIEW_WALKERS.forEach((pw) => {
          desiredIds.add(pw.id);
          if (!actorMap.has(pw.id)) {
            const parts = buildStudentAvatar(
              pw.name,
              pw.sub,
              pw.shirt,
              pw.hair,
              pw.accent,
              maxAnisotropy
            );
            parts.group.position.set(0, 0, 15.5);
            scene.add(parts.group);
            actorMap.set(pw.id, {
              ...parts,
              id: pw.id,
              labelKey: pw.id,
              targetPos: new THREE.Vector3(0, 0, 2.5),
              isPreview: true,
              previewPhase: pw.phase,
              shirtColor: pw.shirt,
              posture: 'walking',
              location: 'entering',
              seatNumber: null,
            });
          }
        });
      }

      // Remove deleted actors
      for (const [id, rig] of actorMap.entries()) {
        if (!desiredIds.has(id)) {
          scene.remove(rig.group);
          (rig.label.material as THREE.SpriteMaterial).map?.dispose();
          rig.label.material.dispose();
          actorMap.delete(id);
        }
      }
    };

    // Raycast clicking on real student avatars
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleCanvasClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const realRigs = Array.from(actorMap.values()).filter((r) => !r.isPreview);
      for (const rig of realRigs) {
        const hits = raycaster.intersectObject(rig.group, true);
        if (hits.length > 0) {
          onSelectRef.current?.(rig.id);
          break;
        }
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    // ResizeObserver for crisp responsive viewport
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function animate() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      syncActors();

      // Smooth damped camera preset transition
      if (cameraGoalRef.current) {
        _camTargetPos.copy(cameraGoalRef.current.pos);
        _camTargetLook.copy(cameraGoalRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 4.5, delta);

        if (camera.position.distanceTo(_camTargetPos) < 0.08) {
          cameraGoalRef.current = null;
        }
      }

      if (!pausedRef.current) {
        for (const rig of actorMap.values()) {
          if (rig.isPreview) {
            // Smooth continuous loop: kids walk from street -> through gate -> into building -> room!
            const cycle = (elapsed * 0.14 + rig.previewPhase / 6.2) % 1;
            const laneX = rig.id === 'demo-1' ? -1.1 : rig.id === 'demo-2' ? 1.1 : 0;
            if (cycle < 0.7) {
              const t = cycle / 0.7;
              const targetZ = THREE.MathUtils.lerp(16.2, 2.2, t);
              const targetX = t > 0.72 ? laneX * (1 - (t - 0.72) / 0.28) : laneX;
              rig.group.position.set(targetX, 0, targetZ);
              rig.group.rotation.y = Math.PI; // face -Z (entering academy!)
            } else {
              const t = (cycle - 0.7) / 0.3;
              const roomX = rig.id === 'demo-1' ? -4.8 : rig.id === 'demo-2' ? 4.8 : 0;
              const roomZ = rig.id === 'demo-3' ? 1.9 : -1.5;
              const x = THREE.MathUtils.lerp(0, roomX, t);
              const z = THREE.MathUtils.lerp(2.2, roomZ, t);
              rig.group.position.set(x, 0.24, z);
              rig.group.rotation.y = Math.atan2(roomX, roomZ - 2.2);
            }
            const swing = Math.sin(elapsed * 7 + rig.previewPhase) * 0.55;
            rig.leftLeg.rotation.x = swing;
            rig.rightLeg.rotation.x = -swing;
            rig.leftArm.rotation.x = -swing * 0.75;
            rig.rightArm.rotation.x = swing * 0.75;
            rig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 7 + rig.previewPhase)) * 0.05;
          } else {
            _actorGoal.copy(rig.targetPos);
            _dirVec.subVectors(_actorGoal, rig.group.position);
            const distXZ = Math.hypot(_dirVec.x, _dirVec.z);

            if (distXZ > 0.14) {
              const speed = 2.6;
              const step = Math.min(distXZ, speed * delta);
              rig.group.position.x += (_dirVec.x / distXZ) * step;
              rig.group.position.z += (_dirVec.z / distXZ) * step;
              rig.group.position.y = THREE.MathUtils.damp(rig.group.position.y, _actorGoal.y, 6, delta);
              rig.group.rotation.y = Math.atan2(_dirVec.x, _dirVec.z);

              const swing = Math.sin(elapsed * 8 + rig.previewPhase) * 0.55;
              rig.leftLeg.rotation.x = swing;
              rig.rightLeg.rotation.x = -swing;
              rig.leftArm.rotation.x = -swing * 0.75;
              rig.rightArm.rotation.x = swing * 0.75;
              rig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 8 + rig.previewPhase)) * 0.04;
            } else {
              rig.group.position.y = THREE.MathUtils.damp(rig.group.position.y, _actorGoal.y, 6, delta);
              const isSeated =
                (rig.location === 'robotics_room' || rig.location === 'web_canva_room') &&
                rig.seatNumber !== null &&
                (rig.posture === 'sitting_focused' || rig.posture === 'working_pc');

              if (isSeated) {
                // Face the monitor (-Z) and sit neatly on chair
                rig.group.rotation.y = Math.PI;
                rig.bodyGroup.position.y = -0.18;
                rig.leftLeg.rotation.x = -1.25;
                rig.rightLeg.rotation.x = -1.25;
                const typing = rig.posture === 'working_pc' ? Math.sin(elapsed * 10 + rig.previewPhase) * 0.12 : 0;
                rig.leftArm.rotation.x = -0.95 + typing;
                rig.rightArm.rotation.x = -0.95 - typing;
              } else {
                rig.bodyGroup.position.y = Math.sin(elapsed * 2 + rig.previewPhase) * 0.015;
                rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
                rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
                rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0, 8, delta);
                rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, 0, 8, delta);
              }
            }
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(animate);
      else frameId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] md:h-[540px] rounded-3xl overflow-hidden border border-indigo-500/30 bg-slate-950 shadow-2xl">
      {/* Dedicated empty WebGL mount container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Badge (solid rgba, NO backdrop-blur over WebGL) */}
      <div
        className="absolute top-3 left-3 px-3 py-1.5 rounded-xl border border-cyan-500/30 text-xs font-bold text-slate-100 pointer-events-none"
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-cyan-300">3D CAMPUS AI ACADEMY</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300 font-mono text-[11px]">
            {students.length > 0 ? `${students.length} talaba jonli` : previewWalkers ? 'Demo kirish' : '0 talaba (bo\'sh)'}
          </span>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-auto max-w-[94%]">
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setDockCollapsed((p) => !p)}
            className="px-3 py-1 rounded-full border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Boshqaruv' : 'Yashirish'}</span>
          </button>
        </div>

        {!dockCollapsed && (
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 p-2 rounded-2xl border border-slate-700/80 shadow-xl"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
          >
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  activePreset === key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>{CAMERA_PRESETS[key].label}</span>
              </button>
            ))}

            <div className="w-px h-5 bg-slate-700 mx-0.5 hidden sm:block" />

            <button
              type="button"
              onClick={onTogglePreviewWalkers}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border transition-colors ${
                previewWalkers
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : 'bg-slate-800 text-cyan-300 border-cyan-500/30 hover:bg-slate-700'
              }`}
            >
              {previewWalkers ? 'Demo kirish: Yoqilgan' : 'Demo kirish ko\'rish'}
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title={isPaused ? 'Davom ettirish' : 'To\'xtatish'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => applyPreset('entrance')}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Kamerani qaytarish"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
