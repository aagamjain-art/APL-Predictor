import { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Zap, Flame, MessageCircle, Hash, Tv, AlertTriangle, MonitorPlay, ChevronDown, Camera
} from 'lucide-react';

// --- Types & Mock Data Generators ---

type ChartDataPoint = {
  over: string;
  rr_pulse: number;
  lsg_pulse: number;
  rr_mindset: string;
  lsg_mindset: string;
  event?: string;
};

const RR_MINDSETS = ["We need a wicket now!", "Samson looking dangerous", "Bowling is too loose", "They are panicking", "Absolute dominance", "Halla Bol! Excellent over.", "Partnership is building...", "Feeling anxious here."];
const LSG_MINDSETS = ["KL anchoring the innings", "Need to accelerate", "Pooran will save us", "Why are we giving extras?", "Match is slipping away", "Super Giants on the charge!", "Crucial dot balls", "Wait for the death overs."];

const getRandomMindset = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

type FeedItem = {
  id: string;
  platform: 'X' | 'Insta' | 'YT' | 'WA';
  team: 'RR' | 'LSG' | 'Neutral';
  userAvatar: string;
  userHandle: string;
  city: string;
  sentiment: string;
  message: string;
  timestamp: string;
};

const generateInitialChartData = (): ChartDataPoint[] => {
  return Array.from({ length: 20 }, (_, i) => ({
    over: `${i + 1}`,
    rr_pulse: Math.floor(Math.random() * 50) + 30, // RR higher base
    lsg_pulse: Math.floor(Math.random() * 50) + 20, // LSG varying
    rr_mindset: getRandomMindset(RR_MINDSETS),
    lsg_mindset: getRandomMindset(LSG_MINDSETS),
    event: Math.random() > 0.85 ? 'Massive Wicket!' : undefined,
  }));
};

const CITIES = ['Jaipur', 'Lucknow', 'Indore', 'Delhi', 'Ahmedabad', 'Kanpur', 'Jodhpur'];
const PLATFORMS: ('X' | 'Insta' | 'YT' | 'WA')[] = ['X', 'Insta', 'YT', 'WA'];
const TEAMS: ('RR' | 'LSG' | 'Neutral')[] = ['RR', 'LSG', 'Neutral'];

const MESSAGES = {
  'RR': ["Samson is batting on another level! 🔥", "Halla Bol! What a massive six into the stands!", "Jaiswal looking dangerous today 😍", "Pink army taking complete control here."],
  'LSG': ["KL Rahul anchors perfectly. Beautiful shot! 🏏", "Pooran is an absolute beast! 🤯", "LSG bowlers keeping it super tight 🥶", "Super Giants closing in on a massive total!"],
  'Neutral': ["What an absolute thriller of a match!", "T20 cricket at its finest 🎯", "Crowd is going absolutely feral...", "Can't look away from this nail-biter!"]
};

const getPlatformIcon = (platform: string) => {
  switch (platform) {
    case 'X': return <Hash className="w-3 h-3 text-white" />;
    case 'Insta': return <Camera className="w-3 h-3 text-pink-500" />;
    case 'YT': return <Tv className="w-3 h-3 text-red-500" />;
    case 'WA': return <MessageCircle className="w-3 h-3 text-green-400" />;
    default: return <MessageCircle className="w-3 h-3 text-white" />;
  }
};

const AnimatedBubbles = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {Array.from({ length: 15 }).map((_, i) => (
      <motion.div
        key={`bubble-${i}`}
        className="absolute rounded-full opacity-20 mix-blend-screen"
        style={{
          background: i % 2 === 0 ? 'radial-gradient(circle, #ec4899 0%, transparent 60%)' : 'radial-gradient(circle, #22d3ee 0%, transparent 60%)',
          width: Math.random() * 400 + 100,
          height: Math.random() * 400 + 100,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          filter: 'blur(40px)',
        }}
        animate={{
          x: [0, Math.random() * 200 - 100, 0],
          y: [0, Math.random() * 200 - 100, 0],
          scale: [1, Math.random() * 0.5 + 0.8, 1],
        }}
        transition={{
          duration: Math.random() * 10 + 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    ))}
  </div>
);

// --- Custom Recharts Tooltip ---
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-deep-navy/95 backdrop-blur-md border border-metallic-gold/30 p-3 rounded-lg shadow-[0_0_20px_rgba(212,175,55,0.15)] min-w-[220px] z-50">
        <p className="text-gray-400 text-[10px] uppercase mb-2 font-mono border-b border-white/10 pb-1.5 tracking-widest">Over {label}</p>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-pink-400 font-bold text-xs uppercase tracking-wide">Rajasthan Royals</span>
              <span className="text-pink-400 font-mono text-xs bg-pink-500/10 px-1.5 py-0.5 rounded">{data.rr_pulse.toFixed(1)}%</span>
            </div>
            <p className="text-gray-300 text-[11px] leading-snug flex gap-1.5">
              <span className="opacity-60 text-pink-400">💭</span> <span className="italic">"{data.rr_mindset}"</span>
            </p>
          </div>

          <div className="w-full h-px bg-white/5 my-0.5"></div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-cyan-400 font-bold text-xs uppercase tracking-wide">Lucknow Super G.</span>
              <span className="text-cyan-400 font-mono text-xs bg-cyan-400/10 px-1.5 py-0.5 rounded">{data.lsg_pulse.toFixed(1)}%</span>
            </div>
            <p className="text-gray-300 text-[11px] leading-snug flex gap-1.5">
              <span className="opacity-60 text-cyan-400">💭</span> <span className="italic">"{data.lsg_mindset}"</span>
            </p>
          </div>

          {data.event && (
            <div className="mt-2 bg-red-500/10 text-red-500 text-[10px] uppercase font-bold p-1.5 rounded flex items-center justify-center gap-1.5 border border-red-500/20">
              <Flame className="w-3 h-3" /> {data.event}
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

// --- Main Application Component ---

export default function App() {
  const [broadcastMode, setBroadcastMode] = useState(false);
  const [chartData, setChartData] = useState<ChartDataPoint[]>(generateInitialChartData());
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [nationalMood, setNationalMood] = useState(87); // Starts at 87%
  const [liveScore, setLiveScore] = useState("RR vs LSG (Connecting Live...)");
  const [team1Score, setTeam1Score] = useState("RR");
  const [team2Score, setTeam2Score] = useState("LSG");

  // Real-time Data Mocking Effect
  useEffect(() => {
    // Initial feed
    const generateMessage = (team: 'RR' | 'LSG' | 'Neutral') => MESSAGES[team][Math.floor(Math.random() * MESSAGES[team].length)];

    const initialFeed: FeedItem[] = Array.from({ length: 4 }, (_, i) => {
      const team = TEAMS[Math.floor(Math.random() * TEAMS.length)];
      return {
        id: `init-${i}`,
        platform: PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)],
        team,
        userAvatar: `https://i.pravatar.cc/100?img=${Math.floor(Math.random() * 70)}`,
        userHandle: `@fan_${Math.floor(Math.random() * 9999)}`,
        city: CITIES[Math.floor(Math.random() * CITIES.length)],
        sentiment: team === 'RR' ? '🔥 Dominating' : team === 'LSG' ? '🥶 Steady' : '📈 Tense',
        message: generateMessage(team),
        timestamp: `${i + 1}m ago`
      };
    });
    setFeed(initialFeed);

    const interval = setInterval(() => {
      // Simulate live feeling by tweaking the last data point
      setChartData(prev => {
        const newData = [...prev];
        const lastIndex = newData.length - 1;
        newData[lastIndex] = {
          ...newData[lastIndex],
          rr_pulse: Math.min(100, Math.max(0, newData[lastIndex].rr_pulse + (Math.random() * 14 - 7))),
          lsg_pulse: Math.min(100, Math.max(0, newData[lastIndex].lsg_pulse + (Math.random() * 14 - 7))),
          rr_mindset: Math.random() > 0.7 ? getRandomMindset(RR_MINDSETS) : newData[lastIndex].rr_mindset,
          lsg_mindset: Math.random() > 0.7 ? getRandomMindset(LSG_MINDSETS) : newData[lastIndex].lsg_mindset,
        };
        return newData;
      });

      // Update National Mood randomly between 80 and 95
      setNationalMood(prev => {
        const change = Math.random() * 4 - 2;
        return Math.min(100, Math.max(75, prev + change));
      });

      if (Math.random() > 0.4) {
        const t = TEAMS[Math.floor(Math.random() * TEAMS.length)];
        const newItem: FeedItem = {
          id: `live-${Date.now()}`,
          platform: PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)],
          team: t,
          userAvatar: `https://i.pravatar.cc/100?img=${Math.floor(Math.random() * 70)}`,
          userHandle: `@live_${Math.floor(Math.random() * 9999)}`,
          city: CITIES[Math.floor(Math.random() * CITIES.length)],
          sentiment: t === 'RR' ? '🔥 Dominating' : t === 'LSG' ? '🥶 Steady' : '📈 Tense',
          message: MESSAGES[t][Math.floor(Math.random() * MESSAGES[t].length)],
          timestamp: 'Just now'
        };
        setFeed(prev => [newItem, ...prev].slice(0, 5)); // Keep max 5 items
      }
    }, 2000);

    // Fetch True Real World Score
    const fetchLiveScore = async () => {
      try {
        const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent('http://static.cricinfo.com/rss/livescores.xml')}`);
        const data = await response.json();
        const xml = data.contents;
        const matchRegex = /<title>(.*?(?:Rajasthan Royals|Lucknow Super Giants).*?)<\/title>/g;
        let match;
        while ((match = matchRegex.exec(xml)) !== null) {
          if (match[1].includes("v Rajasthan Royals") || match[1].includes("Rajasthan Royals v")) {
            const rawScore = match[1].replace(/&amp;/g, '&');
            setLiveScore("🚨 LIVE: " + rawScore);

            const parts = rawScore.split(' v ');
            if (parts.length === 2) {
              setTeam1Score(parts[0].trim());
              setTeam2Score(parts[1].trim());
            }
            break;
          }
        }
      } catch (err) { }
    };

    fetchLiveScore();
    const scoreInterval = setInterval(fetchLiveScore, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(scoreInterval);
    };
  }, []);

  // -- Broadcast Mode Render --
  if (broadcastMode) {
    return (
      <div className="w-screen h-screen bg-transparent flex items-center justify-center relative overflow-hidden">
        {/* We can simulate a green-screen or completely transparent BG if broadcasting software supports it. For now, solid dark overlay to contrast. */}
        <div className="absolute inset-0 bg-deep-navy/80 backdrop-blur-sm z-0"></div>

        {/* Exit Button */}
        <button
          onClick={() => setBroadcastMode(false)}
          className="absolute top-4 left-4 z-50 bg-metallic-gold/10 text-metallic-gold px-4 py-2 rounded font-mono text-sm border border-metallic-gold/30 hover:bg-metallic-gold hover:text-deep-navy transition-colors"
        >
          Exit Broadcast View
        </button>

        {/* Isolated Widget */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 bg-deep-navy border border-metallic-gold/40 p-6 rounded-2xl shadow-[0_0_40px_rgba(212,175,55,0.15)] flex flex-col items-center min-w-[320px]"
        >
          <div className="text-metallic-gold font-mono text-xs mb-2 tracking-widest uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            National Mood
          </div>
          <div className="text-6xl font-bold text-white mb-4 tracking-tighter">
            {nationalMood.toFixed(1)}<span className="text-3xl text-gray-400">%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${nationalMood}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-metallic-gold/50 to-metallic-gold rounded-full shadow-[0_0_15px_#D4AF37]"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  // -- Normal Dashboard Render --
  return (
    <div
      className="min-h-screen flex flex-col pt-16 relative bg-deep-navy overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(11, 14, 20, 0.85), rgba(11, 14, 20, 0.95)), url('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=2000&auto=format&fit=crop')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <AnimatedBubbles />

      {/* HEADER (Sticky, Glassmorphism) */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-deep-navy/70 backdrop-blur-md border-b border-white/5 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-10 h-10 rounded-full bg-metallic-gold/10 flex items-center justify-center border border-metallic-gold/30"
          >
            <Activity className="text-metallic-gold w-5 h-5" />
          </motion.div>
          <h1 className="text-xl font-bold tracking-widest text-metallic-gold">CROWD PULSE</h1>
          <div className="flex items-center gap-2 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30 ml-4">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-xs font-mono text-red-500 uppercase font-semibold">Live</span>
          </div>
        </div>

        <div className="flex items-center gap-6 z-10">
          <div className="bg-gray-800/60 backdrop-blur-md flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 cursor-pointer hover:bg-gray-800 transition shadow-lg">
            <div className="flex -space-x-2">
              <img src="https://ui-avatars.com/api/?name=RR&background=ec4899&color=fff&rounded=true&font-size=0.4" alt="RR" className="w-6 h-6 rounded-full border border-gray-800" />
              <img src="https://ui-avatars.com/api/?name=LSG&background=22d3ee&color=fff&rounded=true&font-size=0.4" alt="LSG" className="w-6 h-6 rounded-full border border-gray-800" />
            </div>
            <span className="text-sm font-semibold text-yellow-400 max-w-[400px] truncate">{liveScore}</span>
            <span className="text-[10px] font-mono text-gray-400 bg-gray-900/50 px-2 py-0.5 rounded ml-1">REAL-TIME</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
          <button
            onClick={() => setBroadcastMode(true)}
            className="flex items-center gap-2 bg-metallic-gold text-deep-navy px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition-colors shadow-[0_0_15px_rgba(212,175,55,0.3)]"
          >
            <MonitorPlay className="w-4 h-4" />
            <span className="text-sm">Broadcast Mode</span>
          </button>
        </div>
      </header>

      {/* DASHBOARD CONTENT (Bento Box Layout) */}
      <main className="flex-1 p-6 grid grid-cols-10 gap-6 max-w-[1600px] mx-auto w-full">

        {/* HERO SECTION (70% width -> 7 cols) */}
        <section className="col-span-10 lg:col-span-7 flex flex-col gap-6">

          {/* LIVE SCORE WIDGET */}
          <div className="flex items-center justify-between bg-gray-900/60 p-5 rounded-2xl border border-white/10 z-10 backdrop-blur-md relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-2 h-full bg-gradient-to-b from-cyan-400 to-pink-500"></div>
            <div className="flex flex-col">
              <span className="text-pink-400 font-black text-2xl tracking-wide uppercase">{team1Score.includes('Rajasthan') ? team1Score.replace('*', '') : team2Score.replace('*', '')}</span>
              <span className="text-gray-500 text-xs font-mono tracking-widest mt-1">RAJASTHAN ROYALS</span>
            </div>
            <div className="text-gray-400 font-black italic opacity-20 text-4xl px-8 tracking-tighter">VS</div>
            <div className="flex flex-col text-right">
              <span className="text-cyan-400 font-black text-2xl tracking-wide uppercase">{team1Score.includes('Lucknow') ? team1Score.replace('*', '') : team2Score.replace('*', '')}</span>
              <span className="text-gray-500 text-xs font-mono tracking-widest mt-1">LUCKNOW SUPER GIANTS</span>
            </div>
          </div>

          <div className="relative bg-gray-900/40 border border-white/5 rounded-2xl p-6 h-[420px] flex flex-col">
            <div className="flex items-center justify-between mb-4 z-10">
              <h2 className="text-lg font-semibold text-gray-200">Emotional Tug-of-War</h2>
              <div className="flex gap-4">
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-pink-500 shadow-[0_0_8px_#ec4899]"></span><span className="text-xs text-gray-400 font-mono">RR Pulse</span></div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span><span className="text-xs text-gray-400 font-mono">LSG Pulse</span></div>
              </div>
            </div>

            {/* LIVE CARD OVERLAY */}
            <div className="absolute top-6 right-6 z-20 bg-deep-navy/90 backdrop-blur-md border border-metallic-gold/30 p-4 rounded-xl shadow-lg flex items-center gap-4">
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">National Mood</p>
                <p className="text-2xl font-bold font-mono text-white mt-1">{nationalMood.toFixed(1)}%</p>
              </div>
              <div className="w-1 h-12 bg-gray-800 rounded-full relative overflow-hidden">
                <motion.div
                  animate={{ height: `${nationalMood}%` }}
                  className="absolute bottom-0 left-0 right-0 bg-metallic-gold shadow-[0_0_10px_#D4AF37]"
                />
              </div>
            </div>

            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRR" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLSG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                  <XAxis dataKey="over" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="rr_pulse" stroke="#ec4899" strokeWidth={3} fillOpacity={1} fill="url(#colorRR)" isAnimationActive={false} activeDot={{ r: 6, fill: '#ec4899', stroke: '#fff', strokeWidth: 2 }} />
                  <Area type="monotone" dataKey="lsg_pulse" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorLSG)" isAnimationActive={false} activeDot={{ r: 6, fill: '#22d3ee', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Predictive Analytics Footer */}
          <div className="grid grid-cols-3 gap-6 mt-auto">
            {/* Moment Card 1 */}
            <div className="bg-gray-900/40 border border-red-500/30 rounded-xl p-4 flex flex-col relative overflow-hidden group hover:bg-gray-900/60 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-red-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">Viral Prediction</span>
                </div>
                <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-mono">LIVE AI</span>
              </div>
              <h3 className="text-[13px] font-medium text-gray-300 leading-snug">Historical match data indicates explosive crowd reaction imminent around Over 19.4.</h3>
              <div className="mt-auto pt-3">
                <p className="text-2xl font-mono font-bold text-white flex items-end gap-1">
                  94.2% <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5">Probability</span>
                </p>
              </div>
            </div>

            {/* Moment Card 2 */}
            <div className="bg-gray-900/40 border border-metallic-gold/30 rounded-xl p-4 flex flex-col relative overflow-hidden group hover:bg-gray-900/60 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-metallic-gold/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-metallic-gold">
                  <Flame className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">High Velocity</span>
                </div>
                <span className="text-[10px] bg-metallic-gold/20 text-metallic-gold px-2 py-0.5 rounded font-mono">+340%</span>
              </div>
              <h3 className="text-[13px] font-medium text-gray-300 leading-snug">Social traffic surging across platforms. Fans reacting massively to recent boundaries.</h3>
              <div className="mt-auto pt-3">
                <p className="text-2xl font-mono font-bold text-white flex items-end gap-1">
                  2.4m <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5">Mentions/Min</span>
                </p>
              </div>
            </div>

            {/* Moment Card 3 */}
            <div className="bg-gray-900/40 border border-cyan-500/30 rounded-xl p-4 flex flex-col relative overflow-hidden group hover:bg-gray-900/60 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">Sentiment Shift</span>
                </div>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded font-mono">DIPPING</span>
              </div>
              <h3 className="text-[13px] font-medium text-gray-300 leading-snug">Overall mood in Jaipur rapidly shifting to 'Anxious' territory due to falling run rate.</h3>
              <div className="mt-auto pt-3">
                <p className="text-2xl font-mono font-bold text-white flex items-end gap-1">
                  -45.8 <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5">Mood Index</span>
                </p>
              </div>
            </div>
          </div>

        </section>

        {/* SIDEBAR (30% width -> 3 cols) */}
        <aside className="col-span-10 lg:col-span-3 bg-gray-900/20 border border-white/5 rounded-2xl p-5 flex flex-col h-[580px]">
          <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-4">
            <h2 className="text-lg font-semibold text-gray-200 flex items-center gap-2">
              Live Pulse
            </h2>
            <span className="text-xs font-mono bg-metallic-gold/10 text-metallic-gold px-2 py-1 rounded">Feed active</span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            <AnimatePresence initial={false}>
              {feed.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className={`bg-gray-900/80 backdrop-blur-md border border-white/5 p-4 rounded-xl flex flex-col gap-3 transition-colors ${item.team === 'RR' ? 'hover:border-pink-500/50 hover:bg-pink-500/5' :
                    item.team === 'LSG' ? 'hover:border-cyan-400/50 hover:bg-cyan-400/5' : 'hover:border-metallic-gold/30'
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <img src={item.userAvatar} alt="avatar" className="w-8 h-8 rounded-full border border-gray-700 object-cover" />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-200 truncate">{item.userHandle}</span>
                        {item.team !== 'Neutral' && (
                          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${item.team === 'RR' ? 'bg-pink-500/20 text-pink-400' : 'bg-cyan-400/20 text-cyan-400'
                            }`}>
                            {item.team} Fan
                          </span>
                        )}
                        <span className="text-xs font-mono text-gray-500 ml-auto whitespace-nowrap">{item.timestamp}</span>
                      </div>

                      <p className="text-sm font-medium text-gray-100 mt-1 leading-snug">{item.message}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1 border-t border-white/5 pt-3">
                    <div className="flex items-center gap-1.5 bg-gray-800/50 px-2 py-1 rounded border border-white/5">
                      {getPlatformIcon(item.platform)}
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mix-blend-screen">{item.platform}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                        {item.city}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono tracking-widest bg-white/5 px-2 py-0.5 rounded">{item.sentiment}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </aside>

      </main>
    </div>
  );
}
