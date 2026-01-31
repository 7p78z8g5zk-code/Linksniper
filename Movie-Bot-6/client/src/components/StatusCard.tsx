import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatusCardProps {
  label: string;
  value: string;
  status?: "active" | "inactive" | "neutral";
  icon: React.ReactNode;
  delay?: number;
}

export function StatusCard({ label, value, status = "neutral", icon, delay = 0 }: StatusCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-bold tracking-tight text-foreground">{value}</h3>
            {status === "active" && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            )}
          </div>
        </div>
        <div className={cn(
          "p-3 rounded-xl",
          status === "active" ? "bg-emerald-50 text-emerald-600" : 
          status === "inactive" ? "bg-red-50 text-red-600" : 
          "bg-secondary text-primary"
        )}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
