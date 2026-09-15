/* oxlint-disable react/only-export-components */
import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import {
  Compass,
  MapPin,
  Clock,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Eye,
  X,
  Building2,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "./ui";
import { campusBuildings, CAMPUS_ZONES } from "../data/campusBuildings";

// --- PROCEDURAL 3D ARCHITECTURAL MESHES ---

function Block34Mesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Main High-Rise Tower */}
      <mesh position={[-0.4, 2.6, 0]}>
        <boxGeometry args={[2.6, 5.2, 2.2]} />
        <meshStandardMaterial
          color="#f97316"
          roughness={0.4}
          metalness={0.1}
          emissive={isSelected ? accentColor : isHovered ? "#ea580c" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Stepped East Wing */}
      <mesh position={[1.2, 1.7, 0.1]}>
        <boxGeometry args={[1.6, 3.4, 1.8]} />
        <meshStandardMaterial
          color="#ea580c"
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>
      {/* Glass Curtain Wall Accent */}
      <mesh position={[-0.4, 2.7, 1.12]}>
        <boxGeometry args={[2.2, 4.6, 0.08]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
      {/* Rooftop Tech Deck & Spire */}
      <mesh position={[-0.4, 5.3, 0]}>
        <boxGeometry args={[1.4, 0.25, 1.4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-0.4, 6.2, 0]}>
        <cylinderGeometry args={[0.04, 0.08, 1.6, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
      </mesh>
      {/* Entrance Glass Canopy */}
      <mesh position={[-0.4, 0.45, 1.45]}>
        <boxGeometry args={[2.2, 0.12, 0.9]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

function Block13Mesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Central Imposing Block */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[3.8, 3.8, 2.8]} />
        <meshStandardMaterial
          color="#b91c1c"
          roughness={0.5}
          emissive={isSelected ? accentColor : isHovered ? "#991b1b" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* West Wing Colonnade */}
      <mesh position={[-1.7, 1.4, 0.1]}>
        <boxGeometry args={[1.2, 2.8, 2.4]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      {/* East Wing Colonnade */}
      <mesh position={[1.7, 1.4, 0.1]}>
        <boxGeometry args={[1.2, 2.8, 2.4]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      {/* Architectural White Entablature Top */}
      <mesh position={[0, 3.9, 0]}>
        <boxGeometry args={[4.2, 0.35, 3.0]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Entrance Colonnade Columns */}
      {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
        <mesh key={i} position={[x, 0.8, 1.55]}>
          <cylinderGeometry args={[0.12, 0.12, 1.6, 12]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
      ))}
      <mesh position={[0, 1.65, 1.55]}>
        <boxGeometry args={[3.2, 0.2, 0.6]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
    </group>
  );
}

function UniMallMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Main Commercial Atrium Podium */}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[4.4, 2.0, 3.2]} />
        <meshStandardMaterial
          color="#f59e0b"
          roughness={0.4}
          emissive={isSelected ? accentColor : isHovered ? "#d97706" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Upper Stepped Terrace */}
      <mesh position={[0, 2.3, -0.2]}>
        <boxGeometry args={[3.2, 0.9, 2.2]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
      {/* Glazed Central Skylight Dome */}
      <mesh position={[0, 2.85, -0.2]}>
        <cylinderGeometry args={[1.0, 1.2, 0.45, 16]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} metalness={0.5} />
      </mesh>
      {/* Modern Entrance Glass Awning */}
      <mesh position={[0, 0.6, 1.8]}>
        <boxGeometry args={[2.8, 0.15, 1.0]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Outdoor Patio Umbrella accents */}
      {[-1.5, 1.5].map((x, i) => (
        <group key={i} position={[x, 0.7, 1.8]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.2, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[0.65, 0.35, 8]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SDMAuditoriumMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Grand Amphitheatrical Hall Body */}
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[4.2, 2.8, 3.8]} />
        <meshStandardMaterial
          color="#1e3a8a"
          roughness={0.4}
          emissive={isSelected ? accentColor : isHovered ? "#2563eb" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Iconic Domed Roof */}
      <mesh position={[0, 2.8, 0]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[1.9, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.3} />
      </mesh>
      {/* Ceremonial Colonnaded Entrance Front */}
      <mesh position={[0, 1.0, 2.05]}>
        <boxGeometry args={[3.6, 2.0, 0.5]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {[-1.3, -0.4, 0.4, 1.3].map((x, i) => (
        <mesh key={i} position={[x, 0.9, 2.35]}>
          <cylinderGeometry args={[0.12, 0.12, 1.8, 12]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      ))}
      <mesh position={[0, 1.9, 2.35]}>
        <boxGeometry args={[3.2, 0.25, 0.7]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
    </group>
  );
}

function UnipolisMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Tiered Semicircular Amphitheatre Seating */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[3.2, 3.6, 0.6, 28, 1, false, 0, Math.PI]} rotation={[0, Math.PI, 0]} />
        <meshStandardMaterial
          color="#475569"
          roughness={0.6}
        />
      </mesh>
      {/* Stage Platform */}
      <mesh position={[0, 0.45, 0.6]}>
        <boxGeometry args={[4.0, 0.4, 1.8]} />
        <meshStandardMaterial
          color="#7c3aed"
          emissive={isSelected ? accentColor : isHovered ? "#8b5cf6" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Stage Backdrop Screen */}
      <mesh position={[0, 1.7, 1.4]}>
        <boxGeometry args={[3.6, 2.2, 0.2]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Iconic Sweeping Tension Arch Canopy */}
      <mesh position={[0, 2.2, -0.4]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[3.5, 3.5, 3.2, 24, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#f8fafc" side={2} roughness={0.3} />
      </mesh>
      {/* Arch Support Pylons */}
      <mesh position={[-3.3, 1.1, -0.4]}>
        <cylinderGeometry args={[0.12, 0.14, 2.2, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      <mesh position={[3.3, 1.1, -0.4]}>
        <cylinderGeometry args={[0.12, 0.14, 2.2, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
    </group>
  );
}

function UniHospitalMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Main Clinical Block */}
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[3.4, 2.8, 2.8]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.3}
          emissive={isSelected ? accentColor : isHovered ? "#06b6d4" : "#000000"}
          emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.15 : 0}
        />
      </mesh>
      {/* Cyan Accent Band */}
      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[3.45, 0.25, 2.85]} />
        <meshStandardMaterial color="#06b6d4" />
      </mesh>
      {/* Emergency Ambulance Bay Portico */}
      <mesh position={[1.4, 0.7, 1.5]}>
        <boxGeometry args={[1.8, 1.4, 1.6]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* Red Cross Emblem on Facade */}
      <group position={[-0.8, 1.8, 1.45]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.65, 0.22, 0.05]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.22, 0.65, 0.05]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
      {/* Emergency Beacon Lights */}
      <mesh position={[1.4, 1.5, 1.9]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

function HostelTowersMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Tower A */}
      <mesh position={[-1.1, 2.8, 0]}>
        <boxGeometry args={[1.8, 5.6, 2.0]} />
        <meshStandardMaterial
          color="#ea580c"
          roughness={0.5}
          emissive={isSelected ? accentColor : isHovered ? "#c2410c" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Tower B */}
      <mesh position={[1.1, 2.5, 0]}>
        <boxGeometry args={[1.8, 5.0, 2.0]} />
        <meshStandardMaterial
          color="#c2410c"
          roughness={0.5}
          emissive={isSelected ? accentColor : isHovered ? "#9a3412" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      {/* Skybridge Walkway connecting Level 4 */}
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[1.4, 0.65, 1.0]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.7} />
      </mesh>
      {/* Entrance Plaza Podium */}
      <mesh position={[0, 0.4, 1.1]}>
        <boxGeometry args={[3.8, 0.8, 1.2]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
    </group>
  );
}

function SportsComplexMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Barrel-Vaulted Indoor Stadium Arena */}
      <mesh position={[-0.8, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.6, 1.6, 3.2, 20, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color="#2563eb"
          roughness={0.3}
          metalness={0.2}
          emissive={isSelected ? accentColor : isHovered ? "#1d4ed8" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>
      <mesh position={[-0.8, 0.65, 0]}>
        <boxGeometry args={[3.2, 1.3, 3.2]} />
        <meshStandardMaterial color="#1e40af" />
      </mesh>
      {/* Adjacent Green Athletics Turf Field */}
      <mesh position={[1.8, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 3.4]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      {/* Running Track Border Line */}
      <mesh position={[1.8, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.35, 24]} />
        <meshStandardMaterial color="#ea580c" />
      </mesh>
      {/* Corner Stadium Floodlight Pylons */}
      {[
        [-2.3, -1.5],
        [-2.3, 1.5],
        [3.0, -1.5],
        [3.0, 1.5],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 3.0, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.3]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ffffff" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// --- BUILDING DISPATCHER & FLOATING MARKER ---

function BuildingZone({
  building,
  isHovered,
  isSelected,
  dimmed,
  onPointerOver,
  onPointerOut,
  onSelect,
}) {
  const markerRef = useRef();

  useFrame((state) => {
    if (markerRef.current) {
      markerRef.current.rotation.y += 0.02;
      const hoverBounce = isHovered || isSelected ? Math.sin(state.clock.elapsedTime * 4) * 0.12 : 0;
      markerRef.current.position.y = building.height + 1.1 + hoverBounce;
    }
  });

  return (
    <group
      position={building.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(building);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onPointerOver(building.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onPointerOut();
      }}
    >
      {/* Dimming/Highlighting Wrapper */}
      <group scale={isHovered ? [1.03, 1.03, 1.03] : dimmed ? [0.95, 0.95, 0.95] : [1, 1, 1]}>
        {building.id === "block-34" && (
          <Block34Mesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "block-13" && (
          <Block13Mesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "uni-mall" && (
          <UniMallMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "sdm-auditorium" && (
          <SDMAuditoriumMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "unipolis" && (
          <UnipolisMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "uni-hospital" && (
          <UniHospitalMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "hostels" && (
          <HostelTowersMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
        {building.id === "sports-complex" && (
          <SportsComplexMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.color}
          />
        )}
      </group>

      {/* Ground Selection Halo */}
      {isSelected && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.4, 2.7, 32]} />
          <meshBasicMaterial color={building.color} />
        </mesh>
      )}

      {/* Floating 3D Beacon Indicator */}
      <group ref={markerRef} position={[0, building.height + 1.1, 0]}>
        <mesh scale={dimmed ? [0.65, 0.65, 0.65] : [1, 1, 1]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color={building.color}
            emissive={building.color}
            emissiveIntensity={isHovered || isSelected ? 0.9 : dimmed ? 0.15 : 0.4}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

// --- ENVIRONMENT: ROADS, LAWNS, TREES & PLAZA ---

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Trunk */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.7, 6]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Foliage */}
      <mesh position={[0, 0.95, 0]}>
        <coneGeometry args={[0.55, 1.1, 6]} />
        <meshStandardMaterial color="#16a34a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <coneGeometry args={[0.42, 0.85, 6]} />
        <meshStandardMaterial color="#22c55e" roughness={0.8} />
      </mesh>
    </group>
  );
}

function CampusGround() {
  const treePositions = useMemo(
    () => [
      // Central Avenue Line
      [-3.2, 0, 1.8],
      [-3.2, 0, 4.2],
      [3.2, 0, 1.8],
      [3.2, 0, 4.2],
      // Mall Road Tree Line
      [-5.0, 0, -1.8],
      [-2.4, 0, -1.8],
      [2.4, 0, -1.8],
      [5.0, 0, -1.8],
      // Academic Green Quadrants
      [-4.0, 0, -7.0],
      [-3.0, 0, -6.5],
      [3.5, 0, -7.2],
      [4.5, 0, -6.8],
      // Hospital & Hostels Park
      [-4.2, 0, 6.8],
      [-3.5, 0, 8.2],
      [3.8, 0, 7.0],
      [4.6, 0, 8.4],
      // Outer Campus Corners
      [-9.2, 0, -2.5],
      [9.2, 0, -2.5],
      [-9.2, 0, 4.0],
      [9.2, 0, 4.0],
    ],
    []
  );

  return (
    <group>
      {/* Campus Base Slate */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[26, 0.2, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Main East-West Boulevard (Mall Road) */}
      <mesh position={[0, 0.02, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[25, 2.2]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Center White Dashed Lane */}
      {[-8, -5, -2, 2, 5, 8].map((x, i) => (
        <mesh key={i} position={[x, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* North-South Central Avenue */}
      <mesh position={[0, 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 21]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>

      {/* Central University Plaza */}
      <mesh position={[0, 0.04, -0.6]}>
        <cylinderGeometry args={[2.8, 2.8, 0.06, 32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      {/* Central Plaza Water Fountain */}
      <mesh position={[0, 0.08, -0.6]}>
        <cylinderGeometry args={[1.1, 1.1, 0.14, 24]} />
        <meshStandardMaterial color="#0284c7" metalness={0.6} roughness={0.1} />
      </mesh>

      {/* Pedestrian Paved Walkways */}
      <mesh position={[-6.8, 0.02, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 5]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[6.8, 0.02, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 5]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      {/* Campus Greenery / Trees */}
      {treePositions.map((pos, i) => (
        <Tree key={i} position={pos} scale={0.8 + (i % 3) * 0.15} />
      ))}
    </group>
  );
}

// --- MAIN CANVAS COMPONENT ---

function CampusCanvas({
  selectedBuilding,
  hoveredId,
  selectedCategory,
  onSelectBuilding,
  onHover,
  onUnhover,
  cameraMode,
}) {
  const controlsRef = useRef();

  useEffect(() => {
    if (!controlsRef.current) return;
    if (cameraMode === "top") {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.object.position.set(0, 24, 0.01);
    } else if (cameraMode === "street") {
      controlsRef.current.target.set(0, 1.5, 0);
      controlsRef.current.object.position.set(13, 5, 12);
    } else {
      // Default isometric
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.object.position.set(15, 14, 17);
    }
  }, [cameraMode]);

  return (
    <Canvas
      camera={{ position: [15, 14, 17], fov: 42 }}
      shadows
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.8} />
      <directionalLight
        position={[14, 20, 10]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight skyColor="#bfdbfe" groundColor="#64748b" intensity={0.9} />

      <CampusGround />

      {campusBuildings.map((building) => {
        const isSelected = selectedBuilding?.id === building.id;
        const isHovered = hoveredId === building.id;
        const dimmed =
          selectedCategory !== "All" && building.category !== selectedCategory;

        return (
          <BuildingZone
            key={building.id}
            building={building}
            isSelected={isSelected}
            isHovered={isHovered}
            dimmed={dimmed}
            onSelect={onSelectBuilding}
            onPointerOver={onHover}
            onPointerOut={onUnhover}
          />
        );
      })}

      <Environment preset="city" />
      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        enableDamping={true}
        dampingFactor={0.08}
        minDistance={8}
        maxDistance={32}
        maxPolarAngle={Math.PI / 2.1}
      />
    </Canvas>
  );
}

// --- EXPORTED COMPONENT (SUPPORTS COMPACT & FULL MODES) ---

export default function CampusScene({ mode = "compact" }) {
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cameraMode, setCameraMode] = useState("default");

  const hoveredBuilding = useMemo(
    () => campusBuildings.find((b) => b.id === hoveredId),
    [hoveredId]
  );

  const filteredBuildings = useMemo(() => {
    if (selectedCategory === "All") return campusBuildings;
    return campusBuildings.filter((b) => b.category === selectedCategory);
  }, [selectedCategory]);

  const handleHover = useCallback((id) => {
    setHoveredId(id);
    document.body.style.cursor = "pointer";
  }, []);

  const handleUnhover = useCallback(() => {
    setHoveredId(null);
    document.body.style.cursor = "default";
  }, []);

  const isFull = mode === "full";

  return (
    <div className={`campus-scene-wrapper ${isFull ? "campus-scene-full" : ""}`}>
      {/* Floating Category Filter Pills */}
      <div className="campus-map-hud-top">
        <div className="campus-zone-pills">
          {CAMPUS_ZONES.map((zone) => (
            <button
              key={zone}
              type="button"
              className={`campus-zone-pill ${selectedCategory === zone ? "active" : ""}`}
              onClick={() => setSelectedCategory(zone)}
            >
              {zone}
            </button>
          ))}
        </div>

        {/* Quick-Jump Building Selector */}
        <div className="campus-quick-select">
          <select
            value={selectedBuilding?.id || ""}
            onChange={(e) => {
              const target = campusBuildings.find((b) => b.id === e.target.value);
              setSelectedBuilding(target || null);
            }}
            aria-label="Select campus building"
          >
            <option value="">Jump to building…</option>
            {filteredBuildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.category})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="campus-scene-canvas-container">
        <CampusCanvas
          selectedBuilding={selectedBuilding}
          hoveredId={hoveredId}
          selectedCategory={selectedCategory}
          onSelectBuilding={(b) => setSelectedBuilding(b)}
          onHover={handleHover}
          onUnhover={handleUnhover}
          cameraMode={cameraMode}
        />

        {/* Hover Floating Tooltip HUD */}
        {hoveredBuilding && !selectedBuilding && (
          <div className="campus-hover-tooltip">
            <span className="tooltip-dot" style={{ background: hoveredBuilding.color }} />
            <div>
              <strong>{hoveredBuilding.name}</strong>
              <small>{hoveredBuilding.subtitle}</small>
            </div>
            <Badge>{hoveredBuilding.category}</Badge>
          </div>
        )}

        {/* Bottom Left Camera Controls */}
        <div className="campus-camera-toolbar">
          <button
            type="button"
            className={cameraMode === "default" ? "active" : ""}
            onClick={() => setCameraMode("default")}
            title="Isometric Campus Overview"
          >
            <RotateCcw size={15} /> <span>Reset</span>
          </button>
          <button
            type="button"
            className={cameraMode === "top" ? "active" : ""}
            onClick={() => setCameraMode("top")}
            title="Top-Down Bird's Eye View"
          >
            <Compass size={15} /> <span>Plan</span>
          </button>
          <button
            type="button"
            className={cameraMode === "street" ? "active" : ""}
            onClick={() => setCameraMode("street")}
            title="Eye-Level Street Perspective"
          >
            <Eye size={15} /> <span>Street</span>
          </button>
        </div>

        {/* Compact Mode Link to Full Map */}
        {!isFull && (
          <Link to="/dashboard/campus-map" className="campus-expand-btn">
            Full Map <ExternalLink size={14} />
          </Link>
        )}
      </div>

      {/* Selected Building Inspector Slide-Out Drawer */}
      {selectedBuilding && (
        <div className="campus-building-inspector">
          <div className="inspector-head">
            <div className="inspector-title-wrap">
              <span
                className="inspector-color-dot"
                style={{ background: selectedBuilding.color }}
              />
              <div>
                <h2>{selectedBuilding.name}</h2>
                <p>{selectedBuilding.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              className="inspector-close"
              onClick={() => setSelectedBuilding(null)}
              aria-label="Close inspector"
            >
              <X size={18} />
            </button>
          </div>

          <div className="inspector-badges">
            <Badge>{selectedBuilding.category}</Badge>
            <span className="inspector-zone-tag">
              <MapPin size={12} /> {selectedBuilding.zone}
            </span>
          </div>

          <p className="inspector-desc">{selectedBuilding.description}</p>

          <div className="inspector-facilities">
            <p className="eyebrow">KEY AMENITIES & FACILITIES</p>
            <ul>
              {selectedBuilding.facilities.map((facility, i) => (
                <li key={i}>
                  <CheckCircle2 size={14} /> <span>{facility}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="inspector-meta-row">
            <div>
              <Clock size={14} />
              <span>{selectedBuilding.hours}</span>
            </div>
            <div>
              <Building2 size={14} />
              <span>{selectedBuilding.stats}</span>
            </div>
          </div>

          <div className="inspector-actions">
            <Link to="/report-issue" className="inspector-btn primary">
              Report Issue Here
            </Link>
            <Link to="/events" className="inspector-btn secondary">
              Find Events Nearby
            </Link>
          </div>
        </div>
      )}

      {/* LPU Inspiration Watermark / Disclaimer Note */}
      <div className="campus-map-footer-note">
        <Sparkles size={13} />
        <span>
          LPU-inspired interactive campus visualization. Zone layouts and landmark placements for demo navigation.
        </span>
      </div>
    </div>
  );
}
