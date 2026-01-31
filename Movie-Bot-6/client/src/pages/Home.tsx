import { useMovies } from "@/hooks/use-movies";
import { Activity, Bot, Database, Film, MessageSquare, Plus, Search, Star } from "lucide-react";
import { StatusCard } from "@/components/StatusCard";
import { InstructionStep } from "@/components/InstructionStep";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const { data: movies } = useMovies();
  const { data: motd } = useQuery<{ name: string; synopsis?: string }>({
    queryKey: ["/api/motd"],
  });
  
  // Calculate stats for display
  const movieCount = movies?.length || 0;
  const status = "Running";

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-primary/20 font-sans">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-5xl mx-auto px-6 py-12 md:py-20">
        
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-border mb-6"
          >
            <Bot className="w-8 h-8 text-primary" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight"
          >
            Telegram Movie Bot
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-500 max-w-xl mx-auto"
          >
            Your personal automated movie assistant is online and ready to serve.
          </motion.p>
        </div>

        {/* Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <StatusCard 
            label="System Status" 
            value={status} 
            status="active" 
            icon={<Activity className="w-5 h-5" />}
            delay={0.3}
          />
          <StatusCard 
            label="Bot Platform" 
            value="Telegram API" 
            status="neutral" 
            icon={<MessageSquare className="w-5 h-5" />}
            delay={0.4}
          />
          <StatusCard 
            label="Movies Indexed" 
            value={movieCount.toString()} 
            status="neutral" 
            icon={<Film className="w-5 h-5" />}
            delay={0.5}
          />
        </div>

        {/* Movie of the Day Section */}
        {motd && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.55 }}
            className="mb-16 p-8 bg-gradient-to-br from-primary/5 to-blue-500/5 border border-primary/10 rounded-3xl relative overflow-hidden group hover:shadow-xl transition-all duration-300"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Star className="w-24 h-24 text-primary fill-primary" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
              <div className="w-24 h-24 bg-white rounded-2xl shadow-sm border border-primary/20 flex items-center justify-center shrink-0">
                <Film className="w-12 h-12 text-primary" />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-xs font-semibold text-primary mb-3">
                  <Star className="w-3 h-3 fill-primary" /> Movie of the Day
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{motd.name}</h3>
                <p className="text-slate-600 leading-relaxed max-w-2xl">
                  {motd.synopsis || "Today's featured movie recommended by our smart assistant."}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Instructions Section */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">How to Use</h2>
                <p className="text-slate-500">Follow these simple steps to interact with the bot.</p>
              </div>

              <div className="space-y-6">
                <InstructionStep 
                  number={1}
                  title="Find the Bot"
                  description="Open Telegram and search for the bot username to start a conversation."
                  delay={0.7}
                />
                <InstructionStep 
                  number={2}
                  title="Start Session"
                  description="Send the /start command to initialize the bot and receive a welcome message."
                  delay={0.8}
                />
                <InstructionStep 
                  number={3}
                  title="Search Movies"
                  description="Simply type any movie name to search our database instantly."
                  delay={0.9}
                />
                <InstructionStep 
                  number={4}
                  title="Admin Access"
                  description="Administrators can use /add <MovieName> to expand the database."
                  delay={1.0}
                />
              </div>
            </div>

            {/* Visual Decoration */}
            <div className="relative hidden md:block h-full min-h-[400px] bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
              <div className="absolute inset-0 flex items-center justify-center text-slate-200">
                <Database className="w-32 h-32 opacity-20" />
              </div>
              
              {/* Mock Chat Interface */}
              <div className="absolute top-8 left-8 right-8 bottom-8 flex flex-col gap-4">
                 <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[80%] self-start border border-slate-100">
                   <p className="text-xs text-slate-400 mb-1">User</p>
                   <p className="text-sm text-slate-700">/start</p>
                 </div>
                 <div className="bg-primary/10 p-3 rounded-lg rounded-tr-none max-w-[80%] self-end">
                   <p className="text-xs text-primary/60 mb-1">Movie Bot</p>
                   <p className="text-sm text-primary-900">Hello! Welcome to the Movie Bot. 🎬</p>
                 </div>
                 <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[80%] self-start border border-slate-100">
                   <p className="text-xs text-slate-400 mb-1">User</p>
                   <p className="text-sm text-slate-700">Inception</p>
                 </div>
                 <div className="bg-primary/10 p-3 rounded-lg rounded-tr-none max-w-[80%] self-end">
                    <p className="text-xs text-primary/60 mb-1">Movie Bot</p>
                    <p className="text-sm text-primary-900">Found! Link: [Download Link]</p>
                 </div>
              </div>
            </div>

          </div>
        </motion.div>

        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 shadow-sm text-sm text-slate-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Operational • Interaction happens in Telegram
          </div>
        </motion.div>

      </div>
    </div>
  );
}
