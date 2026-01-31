import { motion } from "framer-motion";

interface InstructionStepProps {
  number: number;
  title: string;
  description: string;
  delay?: number;
}

export function InstructionStep({ number, title, description, delay = 0 }: InstructionStepProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay }}
      className="flex gap-4 group"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{title}</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}
