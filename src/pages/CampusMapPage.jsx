import { motion } from "framer-motion";
import { MapPin, Compass, Building, CalendarDays } from "lucide-react";
import CampusScene from "../components/CampusScene";
import { Card, Badge } from "../components/ui";

export default function CampusMapPage() {
  return (
    <motion.div
      className="campus-map-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="heading">
        <div>
          <small>CAMPUSHUB CAMPUS</small>
          <h1>Explore the campus in 3D</h1>
          <p>
            Interactive campus directory • Buildings • Facilities • Student life
          </p>
        </div>
        <div className="campus-map-page-stats">
          <Badge className="badge-lpu-model">
            <span className="live-pulsing-dot" />
            CAMPUS MAP
          </Badge>
        </div>
      </div>

      <Card className="campus-map-main-card">
        <CampusScene mode="full" />
      </Card>

      {/* Quick Campus Zone Directory Grid */}
      <div className="campus-zones-summary-grid">
        <div className="zone-summary-item">
          <div className="zone-summary-icon" style={{ background: "#fff7ed", color: "#ea580c" }}>
            <Building size={18} />
          </div>
          <div>
            <strong>Central Academic Belt</strong>
            <p>Block 34 (Computer Science) &amp; Block 13 (Core Engineering &amp; Admin)</p>
          </div>
        </div>

        <div className="zone-summary-item">
          <div className="zone-summary-icon" style={{ background: "#fef3c7", color: "#d97706" }}>
            <MapPin size={18} />
          </div>
          <div>
            <strong>Student Central Square</strong>
            <p>Uni-Mall · Central Food Court · Stationery &amp; Printing · Banking Hub</p>
          </div>
        </div>

        <div className="zone-summary-item">
          <div className="zone-summary-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
            <CalendarDays size={18} />
          </div>
          <div>
            <strong>Cultural &amp; Event Venues</strong>
            <p>SDM Auditorium (2,500 seats) &amp; Unipolis Covered Mega Amphitheatre</p>
          </div>
        </div>

        <div className="zone-summary-item">
          <div className="zone-summary-icon" style={{ background: "#f0fdf4", color: "#16a34a" }}>
            <Compass size={18} />
          </div>
          <div>
            <strong>Residential &amp; Athletics</strong>
            <p>Hostels Complex (BH &amp; GH) · Indoor Sports Arena · Olympic Pool</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
