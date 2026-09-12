import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Card, Empty, Button } from "../components/ui";

export default function Section({ title }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="heading">
        <div>
          <small>CAMPUSHUB</small>
          <h1>{title}</h1>
          <p>A focused workspace for your campus life.</p>
        </div>
        <Button disabled title="Available in a later phase">
          Create new
        </Button>
      </div>
      <Card>
        <div className="empty">
          <Sparkles />
          <Empty title={`${title} is ready for your campus.`} />
        </div>
      </Card>
    </motion.div>
  );
}
