// CampusHub 3D Campus Map - LPU-Inspired Zones & Buildings
// Concept visualization inspired by Lovely Professional University (LPU) campus layout.
// For visualization and campus navigation demo purposes.

export const CAMPUS_ZONES = [
  "All",
  "Academic",
  "Dining",
  "Auditorium",
  "Facilities",
  "Residential",
  "Sports",
];

export const campusBuildings = [
  {
    id: "block-34",
    name: "Block 34",
    subtitle: "School of Computer Science & Engineering",
    category: "Academic",
    color: "#f97316", // Tech Orange
    accentColor: "#ea580c",
    position: [-6.8, 0, 1.2],
    height: 5.4,
    description:
      "LPU's flagship computing and technology hub. Houses advanced artificial intelligence labs, cloud computing clusters, software engineering studios, and student hackathon spaces.",
    facilities: [
      "AI & Machine Learning Research Labs",
      "Apple Mac Studio & Mobile Dev Bay",
      "High-Performance Computing Cluster",
      "Smart Lecture Theatres (34-101 to 34-612)",
      "CampusHub Innovation Cell",
    ],
    hours: "8:00 AM – 8:00 PM",
    zone: "Central Academic Belt",
    stats: "60+ Tech Labs · Tech Incubator",
  },
  {
    id: "block-13",
    name: "Block 13",
    subtitle: "Core Engineering & Central Administration",
    category: "Academic",
    color: "#dc2626", // Crimson Red
    accentColor: "#b91c1c",
    position: [6.8, 0, 1.2],
    height: 4.2,
    description:
      "Prominent university landmark housing the School of Mechanical, Civil & Electrical Engineering alongside central administrative and academic directorates.",
    facilities: [
      "Robotics & Mechatronics Testing Bay",
      "University Administrative Offices",
      "Materials & Structural Engineering Lab",
      "Examination & Records Directorate",
    ],
    hours: "9:00 AM – 6:00 PM",
    zone: "East Academic Belt",
    stats: "Central Admin · Core Engg Wings",
  },
  {
    id: "uni-mall",
    name: "Uni-Mall",
    subtitle: "Central Dining, Retail & Student Services",
    category: "Dining",
    color: "#f59e0b", // Amber Gold
    accentColor: "#d97706",
    position: [0, 0, 3.2],
    height: 3.2,
    description:
      "The premier student lifestyle hub at the center of campus. Features a multi-cuisine food court, department stores, stationery and printing shops, bank ATMs, and leisure spaces.",
    facilities: [
      "Multi-Cuisine Student Food Court",
      "Campus Supermarket & Daily Essentials",
      "University Bookstore & Digital Print Center",
      "Nationalized Bank Branches & ATMs",
      "Student Lounge & Coffee Bar",
    ],
    hours: "8:30 AM – 10:30 PM",
    zone: "Student Central Commons",
    stats: "40+ Food Outlets · Retail Plaza",
  },
  {
    id: "sdm-auditorium",
    name: "SDM Auditorium",
    subtitle: "Shanti Devi Mittal Auditorium",
    category: "Auditorium",
    color: "#3b82f6", // Royal Blue
    accentColor: "#2563eb",
    position: [-7.2, 0, -5.5],
    height: 3.6,
    description:
      "LPU's premier ceremonial hall with state-of-the-art acoustic architecture. Venue for global convocations, international conferences, dignitary visits, and major symposia.",
    facilities: [
      "Main Acoustic Theatre (2,500 Capacity)",
      "VIP Reception & Green Rooms",
      "High-Definition Broadcast Suite",
      "Exhibition & Registration Foyer",
    ],
    hours: "Event-Scheduled Access",
    zone: "West Cultural Wing",
    stats: "2,500 Seating · Fully Air-conditioned",
  },
  {
    id: "unipolis",
    name: "Unipolis",
    subtitle: "Covered Mega Amphitheatre & Event Grounds",
    category: "Auditorium",
    color: "#8b5cf6", // Festival Purple
    accentColor: "#7c3aed",
    position: [0, 0, -4.8],
    height: 4.6,
    description:
      "Iconic mega-scale covered open-air amphitheater known nationwide as the venue for YouthVibe, university star concerts, cultural festivals, and major student exhibitions.",
    facilities: [
      "Grand Festival Stage & Truss Rigging",
      "Sweeping Tensioned Architectural Canopy",
      "10,000+ Amphitheater Seating Capacity",
      "Acoustic Sound Towers & Arena Lighting",
    ],
    hours: "Open Campus Grounds",
    zone: "Festival & Event Grounds",
    stats: "10,000+ Capacity · Iconic Canopy",
  },
  {
    id: "uni-hospital",
    name: "Uni-Hospital",
    subtitle: "University Health & Medical Center",
    category: "Facilities",
    color: "#06b6d4", // Cyan
    accentColor: "#0891b2",
    position: [-7.2, 0, 7.2],
    height: 3.2,
    description:
      "Comprehensive healthcare facility serving the university community with 24/7 emergency response, specialized OPDs, physiotherapy, trauma care, and an in-house pharmacy.",
    facilities: [
      "24/7 Emergency & Critical Care",
      "Outpatient Consultation Clinics (OPD)",
      "Licensed Round-the-Clock Pharmacy",
      "Dedicated Campus Ambulance Fleet",
    ],
    hours: "24/7 Emergency · OPD: 9 AM - 8 PM",
    zone: "West Healthcare Zone",
    stats: "24/7 Medical Care · On-site Doctors",
  },
  {
    id: "hostels",
    name: "Hostel Towers",
    subtitle: "Student Residential Sector",
    category: "Residential",
    color: "#ea580c", // Terracotta
    accentColor: "#c2410c",
    position: [7.2, 0, 7.2],
    height: 6.2,
    description:
      "Modern high-rise residential towers accommodating thousands of students with integrated dining halls, 24/7 power backup, study rooms, laundromats, and security.",
    facilities: [
      "Twin Residential Towers (BH & GH)",
      "Mess Halls & Night Canteens",
      "Indoor Recreation & Fitness Rooms",
      "Quiet Study & Wi-Fi Lounges",
      "Wardens Office & 24/7 Security Desk",
    ],
    hours: "24/7 Resident Access",
    zone: "East Residential Sector",
    stats: "Twin High-Rise Towers · Wi-Fi Enabled",
  },
  {
    id: "sports-complex",
    name: "Sports Complex",
    subtitle: "Indoor Arena & Athletic Stadium",
    category: "Sports",
    color: "#10b981", // Emerald Green
    accentColor: "#059669",
    position: [7.2, 0, -5.5],
    height: 3.2,
    description:
      "World-class athletics and sports facility featuring Olympic-standard indoor courts, aquatic center, modern strength gymnasium, and outdoor floodlit sporting turf.",
    facilities: [
      "Olympic-size Indoor Swimming Pool",
      "Multi-court Badminton & Squash Arena",
      "Wooden Flooring Basketball Courts",
      "Strength & Conditioning Gym",
      "Floodlit Football & Athletics Field",
    ],
    hours: "6:00 AM – 9:00 PM",
    zone: "North-East Sports Sector",
    stats: "Olympic Pool · 12 Badminton Courts",
  },
];
