/* oxlint-disable react/only-export-components */
import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three";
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
  Search,
  Navigation,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "./ui";
import { campusBuildings, CAMPUS_ZONES } from "../data/campusBuildings";

// --- PROCEDURAL ARCHITECTURAL MESHES ---

// 1. BLOCK 34 - Flagship Engineering & Technology
function Block34Mesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Main Multi-Floor Body */}
      <mesh position={[-0.2, 2.6, 0]}>
        <boxGeometry args={[3.2, 5.2, 2.6]} />
        <meshStandardMaterial
          color="#f97316"
          roughness={0.35}
          metalness={0.15}
          emissive={isSelected ? accentColor : isHovered ? "#ea580c" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* East Tier Wing */}
      <mesh position={[1.8, 1.8, 0.1]}>
        <boxGeometry args={[1.8, 3.6, 2.2]} />
        <meshStandardMaterial color="#ea580c" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* Glass Curtain Frontage */}
      <mesh position={[-0.2, 2.7, 1.32]}>
        <boxGeometry args={[2.8, 4.6, 0.06]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.08}
          metalness={0.85}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Window Mullions / Spandrel Bands */}
      {[1.2, 2.3, 3.4, 4.5].map((y, idx) => (
        <mesh key={idx} position={[-0.2, y, 1.34]}>
          <boxGeometry args={[2.9, 0.12, 0.04]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      ))}

      {/* Prominent Clock Tower */}
      <mesh position={[-0.8, 6.0, 0.3]}>
        <boxGeometry args={[1.3, 2.0, 1.3]} />
        <meshStandardMaterial color="#c2410c" roughness={0.4} />
      </mesh>
      {/* Clock Faces (North, South, East, West) */}
      <mesh position={[-0.8, 6.2, 0.96]}>
        <cylinderGeometry args={[0.34, 0.34, 0.04, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-0.14, 6.2, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.04, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
      </mesh>
      {/* Clock Tower Spire */}
      <mesh position={[-0.8, 7.3, 0.3]}>
        <coneGeometry args={[0.6, 1.4, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </mesh>

      {/* Rooftop Solar Panels and HVAC */}
      <mesh position={[0.6, 5.35, -0.4]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[1.5, 0.08, 1.2]} />
        <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[1.8, 3.8, 0]}>
        <boxGeometry args={[0.9, 0.4, 0.8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {/* Entrance Portico & Steps */}
      <mesh position={[-0.2, 0.12, 1.7]}>
        <boxGeometry args={[2.6, 0.24, 0.9]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[-0.2, 0.7, 1.65]}>
        <boxGeometry args={[2.4, 0.1, 0.8]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

// 2. BLOCK 13 - Management, Administration & Core Engineering
function Block13Mesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Main Admin Front Wing */}
      <mesh position={[0, 2.0, 0]}>
        <boxGeometry args={[4.4, 4.0, 2.4]} />
        <meshStandardMaterial
          color="#b91c1c"
          roughness={0.4}
          emissive={isSelected ? accentColor : isHovered ? "#991b1b" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* L-Shaped Engineering Return Wing */}
      <mesh position={[1.6, 1.6, -1.8]}>
        <boxGeometry args={[1.8, 3.2, 2.6]} />
        <meshStandardMaterial color="#991b1b" roughness={0.45} />
      </mesh>

      {/* Classical White Colonnade (6 Front Columns) */}
      {[-1.8, -1.1, -0.4, 0.4, 1.1, 1.8].map((x, i) => (
        <mesh key={i} position={[x, 1.9, 1.3]}>
          <cylinderGeometry args={[0.08, 0.08, 3.8, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      ))}

      {/* Grand Top Entablature / Pediment */}
      <mesh position={[0, 4.15, 0]}>
        <boxGeometry args={[4.6, 0.4, 2.6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>

      {/* Central Roof Clock/Pediment */}
      <mesh position={[0, 4.6, 0.8]}>
        <boxGeometry args={[1.6, 0.6, 0.4]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      {/* Courtyard Greenery / Planter */}
      <mesh position={[-0.8, 0.05, -1.4]}>
        <boxGeometry args={[2.2, 0.1, 1.8]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      <mesh position={[-0.8, 0.6, -1.4]}>
        <coneGeometry args={[0.4, 1.0, 6]} />
        <meshStandardMaterial color="#16a34a" />
      </mesh>

      {/* Entrance Portico */}
      <mesh position={[0, 0.15, 1.5]}>
        <boxGeometry args={[2.2, 0.3, 0.8]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
    </group>
  );
}

// 3. UNI-MALL - Central Dining & Student Life
function UniMallMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Central Commercial Mass */}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[4.8, 3.2, 3.4]} />
        <meshStandardMaterial
          color="#f59e0b"
          roughness={0.3}
          metalness={0.2}
          emissive={isSelected ? accentColor : isHovered ? "#d97706" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* Iconic Curved Vaulted Atrium Skylight */}
      <mesh position={[0, 3.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.3, 1.3, 4.6, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.05}
          metalness={0.8}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Front Glass Retail Windows */}
      <mesh position={[0, 1.4, 1.72]}>
        <boxGeometry args={[4.4, 2.2, 0.05]} />
        <meshStandardMaterial
          color="#bae6fd"
          roughness={0.1}
          metalness={0.85}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Outdoor Dining Plaza Deck */}
      <mesh position={[0, 0.06, 2.3]}>
        <boxGeometry args={[4.6, 0.12, 1.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>

      {/* 3 Outdoor Dining Umbrella Tables */}
      {[-1.4, 0, 1.4].map((x, idx) => (
        <group key={idx} position={[x, 0.12, 2.3]}>
          {/* Table Base & Pedestal */}
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.04, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {/* Colorful Umbrella */}
          <mesh position={[0, 0.95, 0]}>
            <coneGeometry args={[0.55, 0.35, 8]} />
            <meshStandardMaterial
              color={idx === 0 ? "#ef4444" : idx === 1 ? "#3b82f6" : "#10b981"}
            />
          </mesh>
        </group>
      ))}

      {/* Roof Signage Banner */}
      <mesh position={[0, 3.1, 1.73]}>
        <boxGeometry args={[2.6, 0.45, 0.06]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// 4. SDM AUDITORIUM - Grand Performance & Ceremonial Hall
function SDMAuditoriumMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Curved Fan-Shaped Main Theatre Block */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[2.5, 2.9, 3.6, 24, 1, false, 0, Math.PI * 1.3]} />
        <meshStandardMaterial
          color="#2563eb"
          roughness={0.4}
          metalness={0.2}
          emissive={isSelected ? accentColor : isHovered ? "#1d4ed8" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* Sweeping Acoustic Entrance Canopy */}
      <mesh position={[0, 2.9, 1.4]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[3.8, 0.25, 2.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Tall Tinted Glass Atrium Lobby */}
      <mesh position={[0, 1.4, 1.5]}>
        <boxGeometry args={[3.4, 2.4, 0.8]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Grand Stepped Cascading Approach (5 Tiers) */}
      {[0, 1, 2, 3].map((step) => (
        <mesh key={step} position={[0, 0.06 + step * 0.06, 2.0 + step * 0.3]}>
          <boxGeometry args={[4.2 - step * 0.3, 0.08, 0.4]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
      ))}

      {/* VIP & Backstage Wings */}
      <mesh position={[-2.4, 1.2, -0.4]}>
        <boxGeometry args={[1.2, 2.4, 1.8]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      <mesh position={[2.4, 1.2, -0.4]}>
        <boxGeometry args={[1.2, 2.4, 1.8]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
    </group>
  );
}

// 5. UNIPOLIS - Mega Covered Amphitheatre
function UnipolisMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* 4 Massive Corner Structural Pylons */}
      {[
        [-2.4, -2.0],
        [2.4, -2.0],
        [-2.4, 2.0],
        [2.4, 2.0],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 2.4, z]}>
          <boxGeometry args={[0.35, 4.8, 0.35]} />
          <meshStandardMaterial color="#7c3aed" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Sweeping Arched Space-Frame Canopy */}
      <mesh position={[0, 4.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[2.6, 2.6, 5.2, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color="#8b5cf6"
          roughness={0.3}
          metalness={0.25}
          side={THREE.DoubleSide}
          emissive={isSelected ? accentColor : isHovered ? "#7c3aed" : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
        />
      </mesh>

      {/* Central Concert Festival Stage */}
      <mesh position={[0, 0.45, -1.2]}>
        <boxGeometry args={[3.2, 0.7, 1.6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      {/* Stage Backdrop Truss */}
      <mesh position={[0, 1.8, -1.95]}>
        <boxGeometry args={[3.0, 2.2, 0.1]} />
        <meshStandardMaterial color="#1e1b4b" />
      </mesh>

      {/* Arena Seating Terraces (Concentric Half Rings) */}
      {[1.2, 1.8, 2.4].map((r, idx) => (
        <mesh key={idx} position={[0, 0.12 + idx * 0.1, 0.6 + idx * 0.4]}>
          <cylinderGeometry args={[r + 0.4, r + 0.4, 0.12, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      ))}

      {/* Stadium Floodlight Towers with Emissive Heads */}
      {[-2.7, 2.7].map((x, i) => (
        <group key={i} position={[x, 4.8, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 0.3, 0.8]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#fbbf24"
              emissiveIntensity={0.8}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 6. UNI-HOSPITAL - University Health & Medical Center
function UniHospitalMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Central Medical Hub */}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[2.2, 3.2, 2.2]} />
        <meshStandardMaterial
          color="#0891b2"
          roughness={0.35}
          emissive={isSelected ? accentColor : isHovered ? "#06b6d4" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* North & South Medical Wings */}
      <mesh position={[0, 1.4, 1.6]}>
        <boxGeometry args={[1.8, 2.8, 1.6]} />
        <meshStandardMaterial color="#06b6d4" />
      </mesh>
      <mesh position={[0, 1.4, -1.6]}>
        <boxGeometry args={[1.8, 2.8, 1.6]} />
        <meshStandardMaterial color="#06b6d4" />
      </mesh>

      {/* East & West Consultation Wings */}
      <mesh position={[1.6, 1.4, 0]}>
        <boxGeometry args={[1.6, 2.8, 1.8]} />
        <meshStandardMaterial color="#06b6d4" />
      </mesh>
      <mesh position={[-1.6, 1.4, 0]}>
        <boxGeometry args={[1.6, 2.8, 1.8]} />
        <meshStandardMaterial color="#06b6d4" />
      </mesh>

      {/* Rooftop Helipad Deck */}
      <mesh position={[0, 3.25, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.1, 24]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Helipad Red/White 'H' Marking */}
      <mesh position={[-0.22, 3.32, 0]}>
        <boxGeometry args={[0.1, 0.02, 0.6]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0.22, 3.32, 0]}>
        <boxGeometry args={[0.1, 0.02, 0.6]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0, 3.32, 0]}>
        <boxGeometry args={[0.4, 0.02, 0.1]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>

      {/* Emergency Ambulance Bay Canopy */}
      <mesh position={[0, 0.6, 2.6]}>
        <boxGeometry args={[1.8, 0.12, 1.0]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>

      {/* Low-Poly Campus Ambulance */}
      <group position={[0, 0.28, 2.5]}>
        <mesh>
          <boxGeometry args={[0.6, 0.45, 0.95]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Red Medical Cross Stripe */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.62, 0.1, 0.8]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Siren Light */}
        <mesh position={[0, 0.28, 0.1]}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 8]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// 7. HOSTEL TOWERS - High-Rise Student Residential Sector
function HostelTowersMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Tower A (West Block) */}
      <mesh position={[-1.2, 3.1, 0]}>
        <boxGeometry args={[1.8, 6.2, 2.2]} />
        <meshStandardMaterial
          color="#ea580c"
          roughness={0.45}
          emissive={isSelected ? accentColor : isHovered ? "#c2410c" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* Tower B (East Block) */}
      <mesh position={[1.2, 3.1, 0]}>
        <boxGeometry args={[1.8, 6.2, 2.2]} />
        <meshStandardMaterial
          color="#ea580c"
          roughness={0.45}
          emissive={isSelected ? accentColor : isHovered ? "#c2410c" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>

      {/* Connecting Skybridge at 5th Floor */}
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[1.2, 0.9, 1.2]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Grid of Residential Windows on Tower Facades */}
      {[1.2, 2.2, 3.2, 4.2, 5.2].map((y, row) => (
        <group key={row}>
          <mesh position={[-1.2, y, 1.12]}>
            <boxGeometry args={[1.4, 0.35, 0.04]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[1.2, y, 1.12]}>
            <boxGeometry args={[1.4, 0.35, 0.04]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}

      {/* Rooftop Utility Decks & Antennas */}
      <mesh position={[-1.2, 6.35, 0]}>
        <boxGeometry args={[1.0, 0.3, 1.0]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[1.2, 6.35, 0]}>
        <boxGeometry args={[1.0, 0.3, 1.0]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-1.2, 7.0, 0]}>
        <cylinderGeometry args={[0.03, 0.05, 1.0, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
      </mesh>
      <mesh position={[1.2, 7.0, 0]}>
        <cylinderGeometry args={[0.03, 0.05, 1.0, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} />
      </mesh>

      {/* Ground-Level Garden Hedge */}
      <mesh position={[0, 0.2, 1.4]}>
        <boxGeometry args={[4.4, 0.35, 0.35]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
    </group>
  );
}

// 8. SPORTS COMPLEX - Indoor Arena & Outdoor Athletic Stadium
function SportsComplexMesh({ isHovered, isSelected, accentColor }) {
  return (
    <group>
      {/* Indoor Arena with Barrel-Vault Roof */}
      <mesh position={[-0.8, 1.6, 0]}>
        <boxGeometry args={[3.2, 3.2, 3.2]} />
        <meshStandardMaterial
          color="#10b981"
          roughness={0.35}
          metalness={0.2}
          emissive={isSelected ? accentColor : isHovered ? "#059669" : "#000000"}
          emissiveIntensity={isSelected ? 0.4 : isHovered ? 0.25 : 0}
        />
      </mesh>
      <mesh position={[-0.8, 3.3, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.4, 1.4, 3.25, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#047857" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Outdoor Athletic Running Track (Red Tartan Oval) */}
      <group position={[2.2, 0.03, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.6, 2.6]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.8} />
        </mesh>
        {/* Inner Green Field */}
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.8, 1.8]} />
          <meshStandardMaterial color="#16a34a" roughness={0.9} />
        </mesh>
        {/* White Running Track Lane Lines */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.25, 24]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Outdoor Basketball Half-Court */}
      <group position={[-0.8, 0.04, 2.1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.8, 1.2]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        {/* Hoop Pole & Backboard */}
        <mesh position={[0, 0.5, 0.55]}>
          <cylinderGeometry args={[0.03, 0.03, 1.0, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 0.85, 0.55]}>
          <boxGeometry args={[0.35, 0.25, 0.02]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

// --- TREE & LANDSCAPING DETAILS ---

function StylizedTree({ position, type = 0, scale = 1 }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Trunk */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 0.7, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Foliage Variations */}
      {type === 0 && (
        // Conifer / Pine
        <>
          <mesh position={[0, 0.9, 0]}>
            <coneGeometry args={[0.5, 1.0, 6]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <coneGeometry args={[0.38, 0.8, 6]} />
            <meshStandardMaterial color="#16a34a" roughness={0.8} />
          </mesh>
        </>
      )}
      {type === 1 && (
        // Round Canopy Oak
        <mesh position={[0, 1.05, 0]}>
          <sphereGeometry args={[0.55, 8, 8]} />
          <meshStandardMaterial color="#22c55e" roughness={0.85} />
        </mesh>
      )}
      {type === 2 && (
        // Flowering Ornamental Shrub / Tree
        <mesh position={[0, 0.95, 0]}>
          <sphereGeometry args={[0.48, 8, 8]} />
          <meshStandardMaterial color="#ec4899" roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

// Stylized Parked Car
function ParkedCar({ position, rotation = [0, 0, 0], color = "#3b82f6" }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Lower Body */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.5, 0.18, 0.95]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Cabin & Windshield */}
      <mesh position={[0, 0.26, -0.05]}>
        <boxGeometry args={[0.42, 0.16, 0.52]} />
        <meshStandardMaterial color="#1e293b" roughness={0.1} />
      </mesh>
      {/* Wheels */}
      {[
        [-0.26, 0.08, -0.28],
        [0.26, 0.08, -0.28],
        [-0.26, 0.08, 0.28],
        [0.26, 0.08, 0.28],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.06, 8]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
    </group>
  );
}

// Street Light Pole with Warm Emissive Lamp
function StreetLight({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 1.8, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 1.82, 0.06]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

// --- CAMPUS TERRAIN & DETAILED LANDSCAPING ---

function CampusGround() {
  const trees = useMemo(
    () => [
      // Central Avenue Line
      { pos: [-3.4, 0, 1.8], type: 0, s: 1.0 },
      { pos: [-3.4, 0, 4.4], type: 1, s: 0.9 },
      { pos: [3.4, 0, 1.8], type: 0, s: 1.0 },
      { pos: [3.4, 0, 4.4], type: 1, s: 0.9 },
      // Mall Road Avenue
      { pos: [-5.0, 0, -1.8], type: 1, s: 0.85 },
      { pos: [-2.4, 0, -1.8], type: 0, s: 1.1 },
      { pos: [2.4, 0, -1.8], type: 0, s: 1.1 },
      { pos: [5.0, 0, -1.8], type: 1, s: 0.85 },
      // Academic Belt Landscaping
      { pos: [-4.2, 0, -6.8], type: 0, s: 0.95 },
      { pos: [-3.2, 0, -6.2], type: 2, s: 0.85 },
      { pos: [3.6, 0, -7.0], type: 0, s: 1.0 },
      { pos: [4.8, 0, -6.6], type: 1, s: 0.9 },
      // Residential & Healthcare Garden
      { pos: [-4.5, 0, 7.2], type: 1, s: 1.0 },
      { pos: [-3.6, 0, 8.4], type: 2, s: 0.8 },
      { pos: [3.8, 0, 7.0], type: 0, s: 1.05 },
      { pos: [4.8, 0, 8.4], type: 1, s: 0.95 },
      // Outer Campus Buffer
      { pos: [-9.6, 0, -2.5], type: 0, s: 1.1 },
      { pos: [9.6, 0, -2.5], type: 0, s: 1.1 },
      { pos: [-9.6, 0, 4.0], type: 1, s: 0.9 },
      { pos: [9.6, 0, 4.0], type: 1, s: 0.9 },
      { pos: [-9.6, 0, 7.8], type: 0, s: 1.0 },
      { pos: [9.6, 0, 7.8], type: 0, s: 1.0 },
    ],
    []
  );

  return (
    <group>
      {/* Campus Base Slate */}
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[28, 0.24, 24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.95} />
      </mesh>

      {/* East-West Main Boulevard (Mall Road) */}
      <mesh position={[0, 0.02, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[27, 2.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {/* Center White Dashed Lines */}
      {[-9, -6, -3, 3, 6, 9].map((x, i) => (
        <mesh key={i} position={[x, 0.03, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {/* Pedestrian Zebra Crosswalks */}
      {[-6.8, 0, 6.8].map((x, i) => (
        <group key={i} position={[x, 0.03, -0.6]}>
          {[-0.8, -0.4, 0, 0.4, 0.8].map((z, j) => (
            <mesh key={j} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.22, 0.2]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}

      {/* North-South Central Avenue */}
      <mesh position={[0, 0.02, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 22]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {[-6, -3, 3, 6, 9].map((z, i) => (
        <mesh key={i} position={[0, 0.03, z]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[1.5, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Central University Roundabout Plaza */}
      <mesh position={[0, 0.04, -0.6]}>
        <cylinderGeometry args={[3.2, 3.2, 0.08, 36]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      {/* Roundabout Tiered Water Fountain */}
      <mesh position={[0, 0.1, -0.6]}>
        <cylinderGeometry args={[1.5, 1.5, 0.16, 32]} />
        <meshStandardMaterial color="#475569" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.18, -0.6]}>
        <cylinderGeometry args={[1.3, 1.3, 0.05, 32]} />
        <meshStandardMaterial
          color="#0284c7"
          emissive="#0284c7"
          emissiveIntensity={0.35}
          metalness={0.7}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.35, -0.6]}>
        <cylinderGeometry args={[0.35, 0.35, 0.4, 16]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      {/* Paved Pedestrian Walkways Connecting Buildings */}
      <mesh position={[-6.8, 0.02, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[6.8, 0.02, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[-6.8, 0.02, 4.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[6.8, 0.02, 4.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 5.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* West Parking Bay with Parked Cars */}
      <mesh position={[-3.6, 0.02, -3.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 3.2]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      <ParkedCar position={[-3.2, 0.02, -3.4]} rotation={[0, Math.PI / 2, 0]} color="#ef4444" />
      <ParkedCar position={[-3.2, 0.02, -4.2]} rotation={[0, Math.PI / 2, 0]} color="#38bdf8" />
      <ParkedCar position={[-4.0, 0.02, -3.4]} rotation={[0, -Math.PI / 2, 0]} color="#ffffff" />
      <ParkedCar position={[-4.0, 0.02, -4.2]} rotation={[0, -Math.PI / 2, 0]} color="#475569" />

      {/* East Parking Bay with Parked Cars */}
      <mesh position={[3.6, 0.02, -3.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 3.2]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      <ParkedCar position={[3.2, 0.02, -3.4]} rotation={[0, Math.PI / 2, 0]} color="#10b981" />
      <ParkedCar position={[3.2, 0.02, -4.2]} rotation={[0, Math.PI / 2, 0]} color="#f59e0b" />
      <ParkedCar position={[4.0, 0.02, -3.4]} rotation={[0, -Math.PI / 2, 0]} color="#0f172a" />

      {/* Street Light Poles along Roads */}
      {[
        [-5.8, 0, -1.9],
        [-1.8, 0, -1.9],
        [1.8, 0, -1.9],
        [5.8, 0, -1.9],
        [-1.3, 0, 2.2],
        [1.3, 0, 2.2],
        [-1.3, 0, 6.2],
        [1.3, 0, 6.2],
      ].map((pos, i) => (
        <StreetLight key={i} position={pos} />
      ))}

      {/* Landscaped Trees */}
      {trees.map((t, idx) => (
        <StylizedTree key={idx} position={t.pos} type={t.type} scale={t.s} />
      ))}
    </group>
  );
}

// --- BUILDING DISPATCHER & INTERACTION WRAPPER ---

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
      markerRef.current.rotation.y += 0.025;
      const hoverBounce =
        isHovered || isSelected ? Math.sin(state.clock.elapsedTime * 4.5) * 0.16 : 0;
      markerRef.current.position.y = building.height + 1.2 + hoverBounce;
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
      {/* Dimming / Scaling Wrapper */}
      <group
        scale={
          isHovered
            ? [1.04, 1.04, 1.04]
            : dimmed
            ? [0.94, 0.94, 0.94]
            : [1, 1, 1]
        }
      >
        {building.id === "block-34" && (
          <Block34Mesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "block-13" && (
          <Block13Mesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "uni-mall" && (
          <UniMallMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "sdm-auditorium" && (
          <SDMAuditoriumMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "unipolis" && (
          <UnipolisMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "uni-hospital" && (
          <UniHospitalMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "hostels" && (
          <HostelTowersMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
        {building.id === "sports-complex" && (
          <SportsComplexMesh
            isHovered={isHovered}
            isSelected={isSelected}
            accentColor={building.accentColor || building.color}
          />
        )}
      </group>

      {/* Ground Selection Halo */}
      {isSelected && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.4, 2.75, 36]} />
          <meshBasicMaterial color={building.color} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Subtle Floating 3D Beacon Marker */}
      <group ref={markerRef} position={[0, building.height + 1.2, 0]}>
        <mesh scale={dimmed ? [0.65, 0.65, 0.65] : isHovered || isSelected ? [1.2, 1.2, 1.2] : [1, 1, 1]}>
          <octahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial
            color={building.color}
            emissive={building.color}
            emissiveIntensity={isHovered || isSelected ? 1.0 : dimmed ? 0.2 : 0.5}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

// --- SMOOTH CAMERA CONTROLLER ---

function SmoothCameraController({
  cameraTarget,
  controlsTarget,
  controlsRef,
}) {
  const { camera } = useThree();

  useFrame(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    // Smooth lerp camera position and orbit target
    if (cameraTarget) {
      camera.position.lerp(cameraTarget, 0.06);
    }
    if (controlsTarget) {
      controls.target.lerp(controlsTarget, 0.06);
    }
    controls.update();
  });

  return null;
}

// --- 3D CANVAS COMPONENT ---

function CampusCanvas({
  selectedBuilding,
  hoveredId,
  selectedCategory,
  onSelectBuilding,
  onHover,
  onUnhover,
  cameraMode,
  controlsRef,
}) {
  // Desired camera destination vectors
  const cameraTarget = useMemo(() => {
    if (selectedBuilding) {
      // Smooth focus on selected building
      const [bx, , bz] = selectedBuilding.position;
      return new THREE.Vector3(bx + 6.0, selectedBuilding.height + 5.5, bz + 7.5);
    }
    if (cameraMode === "top") {
      return new THREE.Vector3(0, 32, 0.01);
    }
    if (cameraMode === "street") {
      return new THREE.Vector3(0, 2.2, 12.5);
    }
    // Default cinematic isometric view
    return new THREE.Vector3(18, 16, 20);
  }, [selectedBuilding, cameraMode]);

  const controlsTarget = useMemo(() => {
    if (selectedBuilding) {
      const [bx, , bz] = selectedBuilding.position;
      return new THREE.Vector3(bx, selectedBuilding.height * 0.45, bz);
    }
    if (cameraMode === "street") {
      return new THREE.Vector3(0, 1.8, 0);
    }
    return new THREE.Vector3(0, 0, 0);
  }, [selectedBuilding, cameraMode]);

  return (
    <Canvas
      camera={{ position: [18, 16, 20], fov: 42 }}
      shadows
      gl={{ antialias: true, alpha: true }}
    >
      <fog attach="fog" args={["#f8fafc", 35, 95]} />
      <ambientLight intensity={1.9} />
      <directionalLight
        position={[16, 24, 12]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight skyColor="#bae6fd" groundColor="#64748b" intensity={0.95} />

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

      <SmoothCameraController
        cameraTarget={cameraTarget}
        controlsTarget={controlsTarget}
        controlsRef={controlsRef}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        enableDamping={true}
        dampingFactor={0.06}
        minDistance={6}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}

// --- 2D MINIMAP SCHEMATIC OVERLAY ---

function CampusMinimap({
  selectedBuilding,
  onSelectBuilding,
}) {
  // Map world coordinates [-10, 10] x [-8, 9] to SVG coordinates [15, 165] x [15, 125]
  function toSvgCoords(pos) {
    const [x, , z] = pos;
    const svgX = 90 + x * 7.5;
    const svgY = 70 + z * 6.5;
    return { x: svgX, y: svgY };
  }

  return (
    <div className="campus-minimap-card">
      <div className="minimap-header">
        <Navigation size={11} />
        <span>RADAR MINIMAP</span>
      </div>

      <svg viewBox="0 0 180 140" className="minimap-svg">
        {/* Background Grid */}
        <rect x="0" y="0" width="180" height="140" fill="transparent" />
        <circle cx="90" cy="70" r="55" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
        <circle cx="90" cy="70" r="30" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />

        {/* Road Axes */}
        <line x1="10" y1="70" x2="170" y2="70" stroke="rgba(255,255,255,0.18)" strokeWidth="4" />
        <line x1="90" y1="10" x2="90" y2="130" stroke="rgba(255,255,255,0.18)" strokeWidth="4" />

        {/* Building Blips */}
        {campusBuildings.map((b) => {
          const { x, y } = toSvgCoords(b.position);
          const isSelected = selectedBuilding?.id === b.id;

          return (
            <g
              key={b.id}
              className="minimap-blip"
              onClick={() => onSelectBuilding(b)}
              style={{ cursor: "pointer" }}
            >
              {isSelected && (
                <circle
                  cx={x}
                  cy={y}
                  r="10"
                  fill="none"
                  stroke={b.color}
                  strokeWidth="1.5"
                  className="minimap-pulse-ring"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 5.5 : 4}
                fill={b.color}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// --- EXPORTED COMPONENT (SUPPORTS COMPACT & FULL MODES) ---

export default function CampusScene({ mode = "compact" }) {
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cameraMode, setCameraMode] = useState("default"); // 'default', 'top', 'street'

  // Custom searchable dropdown states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const controlsRef = useRef(null);

  const hoveredBuilding = useMemo(
    () => campusBuildings.find((b) => b.id === hoveredId),
    [hoveredId]
  );

  const filteredBuildings = useMemo(() => {
    let result = campusBuildings;
    if (selectedCategory !== "All") {
      result = result.filter((b) => b.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [selectedCategory, searchQuery]);

  const handleHover = useCallback((id) => {
    setHoveredId(id);
  }, []);

  const handleUnhover = useCallback(() => {
    setHoveredId(null);
  }, []);

  // Close search menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isFull = mode === "full";

  function handleSelectBuilding(bldg) {
    setSelectedBuilding(bldg);
    setSearchOpen(false);
  }

  function handleResetView() {
    setSelectedBuilding(null);
    setCameraMode("default");
  }

  function handleTopView() {
    setSelectedBuilding(null);
    setCameraMode("top");
  }

  function handleStreetView() {
    setSelectedBuilding(null);
    setCameraMode("street");
  }

  return (
    <div className={`campus-scene-wrapper ${isFull ? "campus-scene-full" : "campus-scene-compact"}`}>
      {/* Top Glassmorphism HUD Bar */}
      <div className="campus-map-hud-top">
        {/* Brand / Mode Badge */}
        <div className="campus-hud-brand">
          <span className="live-pulsing-dot" />
          <span className="hud-brand-title">3D CAMPUS</span>
          <span className="hud-brand-divider">/</span>
          <span className="hud-brand-subtitle">
            {selectedCategory === "All" ? "Full Campus View" : selectedCategory}
          </span>
        </div>

        {/* Custom Searchable Command Input */}
        <div className="campus-hud-search-wrap" ref={searchRef}>
          <div
            className={`campus-search-input-box ${searchOpen ? "focused" : ""}`}
            onClick={() => setSearchOpen(true)}
          >
            <Search size={14} className="search-icon" />
            <input
              type="text"
              placeholder="Search campus buildings..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery("");
                }}
              >
                &times;
              </button>
            )}
          </div>

          {/* Search Results Flyout */}
          {searchOpen && (
            <div className="campus-search-dropdown-menu">
              <div className="search-dropdown-header">
                <span>CAMPUS BUILDINGS &amp; HUBS</span>
                <small>{filteredBuildings.length} results</small>
              </div>
              <div className="search-dropdown-list">
                {filteredBuildings.length > 0 ? (
                  filteredBuildings.map((b) => (
                    <button
                      type="button"
                      key={b.id}
                      className="search-result-row"
                      onClick={() => handleSelectBuilding(b)}
                    >
                      <span
                        className="result-color-badge"
                        style={{ background: b.color }}
                      />
                      <div className="result-text-col">
                        <strong>{b.name}</strong>
                        <small>{b.subtitle}</small>
                      </div>
                      <span className="result-category-pill">{b.category}</span>
                    </button>
                  ))
                ) : (
                  <div className="search-no-results">
                    <p>No buildings match "{searchQuery}"</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Category Filter Pills */}
      <div className="campus-category-pills-bar">
        {CAMPUS_ZONES.map((zone) => (
          <button
            key={zone}
            type="button"
            className={`campus-pill-btn ${selectedCategory === zone ? "active" : ""}`}
            onClick={() => setSelectedCategory(zone)}
          >
            {zone}
          </button>
        ))}
      </div>

      {/* 3D Canvas Viewport */}
      <div className="campus-scene-canvas-container">
        <CampusCanvas
          selectedBuilding={selectedBuilding}
          hoveredId={hoveredId}
          selectedCategory={selectedCategory}
          onSelectBuilding={handleSelectBuilding}
          onHover={handleHover}
          onUnhover={handleUnhover}
          cameraMode={cameraMode}
          controlsRef={controlsRef}
        />

        {/* Hover Tooltip */}
        {hoveredBuilding && !selectedBuilding && (
          <div className="campus-hover-tooltip">
            <div className="tooltip-tag-row">
              <span
                className="tooltip-dot"
                style={{ background: hoveredBuilding.color }}
              />
              <span className="tooltip-cat">{hoveredBuilding.category}</span>
            </div>
            <strong>{hoveredBuilding.name}</strong>
            <p>{hoveredBuilding.subtitle}</p>
            <small>Click to inspect details &amp; focus</small>
          </div>
        )}

        {/* Camera Angles Toolbar (Bottom-Left) */}
        <div className="campus-camera-toolbar">
          <button
            type="button"
            className={`cam-btn ${cameraMode === "default" && !selectedBuilding ? "active" : ""}`}
            onClick={handleResetView}
            title="Reset to default isometric overview"
          >
            <RotateCcw size={13} />
            <span>RESET</span>
          </button>
          <button
            type="button"
            className={`cam-btn ${cameraMode === "top" ? "active" : ""}`}
            onClick={handleTopView}
            title="Top-down plan perspective"
          >
            <Compass size={13} />
            <span>TOP VIEW</span>
          </button>
          <button
            type="button"
            className={`cam-btn ${cameraMode === "street" ? "active" : ""}`}
            onClick={handleStreetView}
            title="Street-level pedestrian view"
          >
            <Eye size={13} />
            <span>STREET VIEW</span>
          </button>
        </div>

        {/* Legend & Minimap (Bottom-Right) */}
        <div className="campus-bottom-right-cluster">
          {/* Category Color Legend */}
          <div className="campus-map-legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#f97316" }} />
              Academic
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#f59e0b" }} />
              Dining
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#2563eb" }} />
              Auditorium
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#06b6d4" }} />
              Facilities
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#ea580c" }} />
              Residential
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#10b981" }} />
              Sports
            </span>
          </div>

          {/* 2D Radar Minimap */}
          {isFull && (
            <CampusMinimap
              selectedBuilding={selectedBuilding}
              onSelectBuilding={handleSelectBuilding}
            />
          )}

          {/* Compact Mode Link to Full Map */}
          {!isFull && (
            <Link to="/dashboard/campus-map" className="campus-expand-btn">
              Full Map Explorer <ExternalLink size={13} />
            </Link>
          )}
        </div>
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
              <X size={16} />
            </button>
          </div>

          <div className="inspector-badges">
            <Badge>{selectedBuilding.category}</Badge>
            <span className="inspector-zone-tag">
              <MapPin size={11} /> {selectedBuilding.zone}
            </span>
          </div>

          <p className="inspector-desc">{selectedBuilding.description}</p>

          <div className="inspector-facilities">
            <p className="eyebrow">KEY AMENITIES &amp; FACILITIES</p>
            <ul>
              {selectedBuilding.facilities.map((facility, i) => (
                <li key={i}>
                  <CheckCircle2 size={13} /> <span>{facility}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="inspector-meta-row">
            <div>
              <Clock size={13} />
              <span>{selectedBuilding.hours}</span>
            </div>
            <div>
              <Building2 size={13} />
              <span>{selectedBuilding.stats}</span>
            </div>
          </div>

          <div className="inspector-actions">
            <button
              type="button"
              className="inspector-btn primary"
              onClick={() => {
                // Trigger camera focus lerp
                const target = { ...selectedBuilding };
                setSelectedBuilding(null);
                setTimeout(() => setSelectedBuilding(target), 20);
              }}
            >
              <Navigation size={13} /> Focus Building
            </button>
            <Link to="/report-issue" className="inspector-btn secondary">
              Report Care Issue Here
            </Link>
            <Link to="/events" className="inspector-btn accent">
              View Events Nearby
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
