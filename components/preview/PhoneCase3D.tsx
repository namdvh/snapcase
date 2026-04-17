"use client";

import { useEffect, useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox, Environment, PerspectiveCamera, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useEditorStore, PHONE_MODELS } from "@/lib/editor-store";

// ─── Phone model specs ────────────────────────────────────────────────────────
type PhoneSpec = {
  id: string;
  name: string;
  width: number;
  height: number;
  depth: number;
  radius: number;
  cameraStyle: "pill" | "square" | "round";
  cameraX: number;
  cameraY: number;
  cameraW: number;
  cameraH: number;
  lensCount: number;
  powerH: number;
  powerY: number;
  volH: number;
  vol1Y: number;
  vol2Y: number;
  hasMute: boolean;
  accentColor: string;
};

const PHONE_SPECS: PhoneSpec[] = [
  {
    id: "iphone-15",
    name: "iPhone 15",
    width: 2.28, height: 4.54, depth: 0.32, radius: 0.28,
    cameraStyle: "pill", cameraX: -0.45, cameraY: 1.58, cameraW: 1.0, cameraH: 1.0,
    lensCount: 2, powerH: 0.55, powerY: 0.5, volH: 0.4, vol1Y: 0.7, vol2Y: 0.2, hasMute: true,
    accentColor: "#6366f1",
  },
  {
    id: "iphone-15-pro",
    name: "iPhone 15 Pro",
    width: 2.22, height: 4.68, depth: 0.32, radius: 0.27,
    cameraStyle: "square", cameraX: -0.42, cameraY: 1.62, cameraW: 1.08, cameraH: 1.08,
    lensCount: 3, powerH: 0.55, powerY: 0.5, volH: 0.4, vol1Y: 0.7, vol2Y: 0.2, hasMute: false,
    accentColor: "#71717a",
  },
  {
    id: "iphone-16",
    name: "iPhone 16",
    width: 2.28, height: 4.60, depth: 0.32, radius: 0.28,
    cameraStyle: "pill", cameraX: -0.44, cameraY: 1.60, cameraW: 0.9, cameraH: 1.15,
    lensCount: 2, powerH: 0.55, powerY: 0.5, volH: 0.4, vol1Y: 0.7, vol2Y: 0.2, hasMute: false,
    accentColor: "#6366f1",
  },
  {
    id: "samsung-s24",
    name: "Samsung S24",
    width: 2.20, height: 4.62, depth: 0.30, radius: 0.22,
    cameraStyle: "round", cameraX: -0.35, cameraY: 1.65, cameraW: 0.38, cameraH: 1.2,
    lensCount: 3, powerH: 0.45, powerY: 0.3, volH: 0.35, vol1Y: 0.65, vol2Y: 0.22, hasMute: false,
    accentColor: "#8b5cf6",
  },
  {
    id: "pixel-9",
    name: "Google Pixel 9",
    width: 2.23, height: 4.64, depth: 0.31, radius: 0.28,
    cameraStyle: "pill", cameraX: 0, cameraY: 1.62, cameraW: 2.0, cameraH: 0.62,
    lensCount: 2, powerH: 0.45, powerY: 0.2, volH: 0.4, vol1Y: 0.7, vol2Y: 0.28, hasMute: false,
    accentColor: "#22c55e",
  },
];

// ─── Camera island ─────────────────────────────────────────────────────────────
function CameraIsland({ spec }: { spec: PhoneSpec }) {
  const Z = spec.depth / 2;

  if (spec.cameraStyle === "round") {
    // Samsung-style: individual round lenses in a vertical column
    const offsets = [-0.42, 0, 0.42].slice(0, spec.lensCount);
    return (
      <group position={[spec.cameraX, spec.cameraY, Z + 0.01]}>
        {offsets.map((yOff, i) => (
          <group key={i} position={[0, yOff * (spec.cameraH / 2.5), 0]}>
            <mesh>
              <cylinderGeometry args={[0.19, 0.19, 0.07, 32]} />
              <meshStandardMaterial color="#0a0a0a" roughness={0.3} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <cylinderGeometry args={[0.12, 0.12, 0.04, 32]} />
              <meshStandardMaterial color="#1a1a2e" roughness={0.05} metalness={0.9} />
            </mesh>
            <mesh position={[0.04, 0.04, 0.07]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} roughness={0} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // iPhone / Pixel pill or square island
  const isHorizontal = spec.id === "pixel-9";
  const islandW = spec.cameraW * (isHorizontal ? 1 : 0.72);
  const islandH = spec.cameraH * (isHorizontal ? 0.7 : 0.72);
  const islandR = spec.cameraStyle === "pill" ? Math.min(islandW, islandH) / 2 : 0.12;

  const lensPos =
    spec.lensCount === 1 ? [[0, 0]] :
    spec.lensCount === 2 ? [[-0.28, 0.28], [0.28, -0.28]] :
    [[-0.28, 0.28], [0.28, 0.28], [-0.28, -0.28]];

  return (
    <group position={[spec.cameraX, spec.cameraY, Z + 0.01]}>
      {/* Island base */}
      <RoundedBox args={[islandW, islandH, 0.08]} radius={islandR} smoothness={4}>
        <meshStandardMaterial color="#0a0a0a" roughness={0.25} metalness={0.5} />
      </RoundedBox>

      {/* Lenses */}
      {lensPos.slice(0, spec.lensCount).map(([lx, ly], i) => {
        const px = isHorizontal ? (i === 0 ? -0.32 : 0.32) : lx;
        const py = isHorizontal ? 0 : ly;
        return (
          <group key={i} position={[px, py, 0.06]}>
            <mesh>
              <cylinderGeometry args={[0.17, 0.17, 0.06, 32]} />
              <meshStandardMaterial color="#111" roughness={0.4} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <cylinderGeometry args={[0.11, 0.11, 0.03, 32]} />
              <meshStandardMaterial color="#1a1a2e" roughness={0.0} metalness={1} />
            </mesh>
            {/* glint */}
            <mesh position={[0.04, 0.04, 0.08]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.4} roughness={0} />
            </mesh>
          </group>
        );
      })}

      {/* Flash */}
      <mesh position={[isHorizontal ? 0.58 : 0.28, isHorizontal ? 0 : -0.28, 0.06]}>
        <cylinderGeometry args={[0.065, 0.065, 0.04, 16]} />
        <meshStandardMaterial color="#ffe08a" roughness={0.2} metalness={0.6} emissive="#ffe08a" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

// ─── Side buttons ──────────────────────────────────────────────────────────────
function SideButtons({ spec }: { spec: PhoneSpec }) {
  const W = spec.width / 2;
  const H = spec.height / 2;
  return (
    <>
      {/* Power – right */}
      <mesh position={[W + 0.03, spec.powerY, 0]}>
        <boxGeometry args={[0.07, spec.powerH, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Vol up – left */}
      <mesh position={[-W - 0.03, spec.vol1Y, 0]}>
        <boxGeometry args={[0.07, spec.volH, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Vol down – left */}
      <mesh position={[-W - 0.03, spec.vol2Y, 0]}>
        <boxGeometry args={[0.07, spec.volH, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Mute switch – iPhone */}
      {spec.hasMute && (
        <mesh position={[-W - 0.03, spec.vol1Y + spec.volH + 0.18, 0]}>
          <boxGeometry args={[0.07, 0.22, 0.10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
        </mesh>
      )}
      {/* USB-C port */}
      <mesh position={[0, -H + 0.02, 0]}>
        <boxGeometry args={[0.32, 0.06, spec.depth + 0.02]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* Speaker grilles */}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x * 0.44, -H + 0.02, 0]}>
          <boxGeometry args={[0.20, 0.04, spec.depth + 0.02]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      ))}
    </>
  );
}

// ─── Full case mesh ────────────────────────────────────────────────────────────
function PhoneCaseMesh({ spec, texture }: { spec: PhoneSpec; texture: THREE.Texture | null }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.3;
  });

  const W = spec.width * 0.88;
  const H = spec.height * 0.88;
  const Z = spec.depth / 2 + 0.002;

  return (
    <group ref={groupRef}>
      {/* Case body */}
      <RoundedBox args={[spec.width, spec.height, spec.depth]} radius={spec.radius} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.1} />
      </RoundedBox>

      {/* Design face on front */}
      <mesh position={[0, 0, Z]}>
        <planeGeometry args={[W, H]} />
        {texture ? (
          <meshStandardMaterial map={texture} roughness={0.25} metalness={0.05} />
        ) : (
          <meshStandardMaterial color={spec.accentColor} roughness={0.3} transparent opacity={0.5} />
        )}
      </mesh>

      {/* Camera island */}
      <CameraIsland spec={spec} />

      {/* Buttons & ports */}
      <SideButtons spec={spec} />

      {/* Dynamic island / notch */}
      <RoundedBox
        args={[0.42, 0.09, 0.01]}
        radius={0.04}
        smoothness={4}
        position={[0, spec.height / 2 - 0.22, Z]}
      >
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </RoundedBox>
    </group>
  );
}

// ─── Main export ───────────────────────────────────────────────────────────────
export default function PhoneCase3D({ thumbnailDataUrl }: { thumbnailDataUrl: string | null }) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const { selectedPhoneModel } = useEditorStore();

  const spec = PHONE_SPECS.find((s) => s.id === selectedPhoneModel.id) ?? PHONE_SPECS[0];

  useEffect(() => {
    if (!thumbnailDataUrl) return;
    new THREE.TextureLoader().load(thumbnailDataUrl, (tex) => {
      tex.flipY = true;
      tex.needsUpdate = true;
      setTexture(tex);
    });
  }, [thumbnailDataUrl]);

  return (
    <div className="w-full h-full min-h-[600px] relative" style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)" }}>
      {/* Phone model selector */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <p className="text-white/50 text-xs font-medium tracking-widest uppercase">
          {spec.name} · drag to rotate
        </p>
        <div className="flex gap-1.5 flex-wrap justify-center">
          {PHONE_SPECS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                const m = PHONE_MODELS.find((m) => m.id === s.id);
                if (m) useEditorStore.getState().setPhoneModel(m);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-all ${
                s.id === spec.id
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={40} />
        <OrbitControls enablePan={false} minDistance={4} maxDistance={14} minPolarAngle={Math.PI * 0.1} maxPolarAngle={Math.PI * 0.9} />

        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 5]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#818cf8" />
        <pointLight position={[0, 8, 4]} intensity={0.8} color="#c7d2fe" />
        <spotLight position={[0, -6, 4]} intensity={0.4} color={spec.accentColor} angle={0.4} />

        <Environment preset="night" />

        <PhoneCaseMesh spec={spec} texture={texture} />

        {/* Reflection floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.5, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <MeshReflectorMaterial
            blur={[300, 100]}
            resolution={1024}
            mixBlur={0.8}
            mixStrength={40}
            roughness={1}
            depthScale={1.2}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#050505"
            metalness={0.5}
            mirror={0}
          />
        </mesh>
      </Canvas>

      {!thumbnailDataUrl && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ paddingTop: "100px" }}>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 max-w-xs text-center">
            <p className="text-4xl mb-3">🎨</p>
            <p className="text-white font-semibold text-lg mb-2">No design yet</p>
            <p className="text-white/50 text-sm leading-relaxed">
              Switch to Edit mode, add text or images, then come back to see your design on the 3D case.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
