import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";

function Building({ position, scale = [1, 1, 1], color = "#dbeafe" }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 2.15, 0]}>
        <boxGeometry args={[2.2, 0.3, 2.2]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0.65, 1.03]}>
        <boxGeometry args={[0.55, 0.9, 0.08]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}

function CampusGround() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[16, 12]} />
      <meshStandardMaterial color="#f1f5f9" />
    </mesh>
  );
}

function CampusModel() {
  return (
    <>
      <CampusGround />
      <Building position={[-4, 0, -1]} scale={[1.4, 1.5, 1.4]} color="#bfdbfe" />
      <Building position={[0, 0, -2]} scale={[1.7, 2, 1.5]} color="#93c5fd" />
      <Building position={[4, 0, -1]} scale={[1.3, 1.7, 1.3]} color="#c7d2fe" />
      <Building position={[-2.5, 0, 2.5]} scale={[1, 1.2, 1]} color="#dbeafe" />
      <Building position={[2.5, 0, 2.5]} scale={[1, 1.3, 1]} color="#e0e7ff" />
    </>
  );
}

export default function CampusScene() {
  return (
    <div className="campus-scene">
      <Canvas camera={{ position: [9, 8, 11], fov: 45 }}>
        <ambientLight intensity={2} />
        <directionalLight position={[5, 10, 5]} intensity={3} />
        <CampusModel />
        <Environment preset="city" />
        <OrbitControls enablePan={false} minDistance={8} maxDistance={20} />
      </Canvas>
    </div>
  );
}
