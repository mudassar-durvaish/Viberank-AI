import { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Zap, Cpu, Search, AlertTriangle, ShieldCheck, Database, Code, ListPlus } from 'lucide-react';

interface AnalysisResult {
  score: number;
  entities: { name: string; weight: number }[];
  feedback: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  additionalRecommendations: string[];
}

export default function App() {
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const analyzeVibe = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    setError('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate content from server');
      }

      const data = await response.json();
      if (data.text) {
        const parsed = JSON.parse(data.text);
        setResult(parsed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // calculate rotation for the dial (-135 to 135 degrees)
  const score = result?.score || 0;
  const rotation = -135 + (score / 100) * 270;

  return (
    <div className="min-h-screen crt-flicker relative pb-10">
      <div className="sun" />
      <div className="grid-floor" />
      <div className="scanlines" />

      <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 pt-12 text-white">
        {/* Header */}
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row items-center gap-4">
          <div className="p-3 glass-panel rounded-lg">
            <Zap className="w-8 h-8 text-[#05d9e8]" />
          </div>
          <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter neon-text-pink mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>
              VibeRank <span className="text-[#05d9e8] neon-text-cyan">AI</span>
            </h1>
            <p className="font-mono text-sm uppercase text-[#05d9e8] tracking-widest opacity-80">
              Generative Engine Optimizer (GEO)
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-6 flex flex-col">
            <div className="glass-panel p-6 flex flex-col flex-1 min-h-[400px]">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-5 h-5 text-[#ff2a6d]" />
                <h2 className="font-mono uppercase tracking-wider text-[#ff2a6d]">Source Input</h2>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="> INITIATING PROTOCOL...&#10;> PASTE SRS DOCS OR ARTICLE TEXT HERE&#10;> WAITING FOR DATA INPUT..."
                className="input-tactile flex-1 w-full rounded-md p-4 text-sm resize-none mb-6 leading-relaxed"
                spellCheck="false"
              />
              <button
                onClick={analyzeVibe}
                disabled={isAnalyzing || !content.trim()}
                className="tactile-btn py-4 px-8 rounded flex justify-center items-center gap-3 w-full sm:w-auto self-end mt-auto"
              >
                {isAnalyzing ? (
                  <>
                    <Activity className="w-5 h-5 animate-pulse" />
                    Analyzing Vibe...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Analyze Vibe
                  </>
                )}
              </button>
              {error && (
                <div className="mt-4 p-3 border border-red-500 bg-red-900/40 text-red-200 font-mono text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Dashboard */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* The Dial */}
            <div className="glass-panel p-6 flex flex-col items-center justify-center relative min-h-[300px]">
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#05d9e8] absolute top-6 left-6">
                AI Visibility Score
              </h2>
              
              <div className="relative mt-8">
                {/* Dial Background */}
                <div className="dial-container w-48 h-48 flex items-center justify-center relative overflow-hidden">
                   <div className="absolute inset-[15px] rounded-full border border-[rgba(255,42,109,0.3)]" />
                   <div className="absolute inset-[30px] rounded-full border-2 border-dashed border-[rgba(5,217,232,0.5)] opacity-50" />
                   
                   {/* Score Display inside */}
                   <div className="absolute inset-[40px] rounded-full bg-black/60 flex flex-col items-center justify-center shadow-[inset_0_0_20px_#ff2a6d]">
                     <span className="text-4xl font-black text-[#ff2a6d] drop-shadow-[0_0_10px_#ff2a6d]">
                       {score > 0 ? Math.round(score) : '--'}
                     </span>
                     <span className="text-[10px] font-mono text-[#05d9e8] uppercase">GEO Score</span>
                   </div>
                   
                   {/* Dial Pointer */}
                   <motion.div 
                     className="dial-pointer absolute top-[10px] bottom-1/2 w-1 bg-[#ff2a6d]"
                     animate={{ rotate: rotation }}
                     transition={{ type: "spring", stiffness: 60, damping: 15 }}
                     style={{
                       boxShadow: '0 0 10px #ff2a6d',
                     }}
                   />
                </div>
                
                {/* Min / Max Labels */}
                <div className="absolute -bottom-4 -left-4 font-mono text-xs text-[#05d9e8]">00</div>
                <div className="absolute -bottom-4 -right-4 font-mono text-xs text-[#05d9e8]">100</div>
              </div>
            </div>

            {/* Entities Extracted */}
            <div className="glass-panel p-6 min-h-[220px]">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-5 h-5 text-[#05d9e8]" />
                <h2 className="font-mono uppercase tracking-wider text-[#05d9e8]">Entity Extraction</h2>
              </div>
              
              <div className="space-y-3">
                {!result ? (
                   <div className="h-full flex items-center justify-center text-[#ff2a6d]/50 font-mono text-xs uppercase animate-pulse mt-10 text-center">
                     Awaiting sequence analysis...<br/>Input required.
                   </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ staggerChildren: 0.1 }}
                  >
                    <ul className="space-y-2 mb-4">
                      {result.entities.map((entity, idx) => (
                        <motion.li 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          key={idx} 
                          className="font-mono text-sm bg-[#ff2a6d]/10 border border-[#ff2a6d]/30 px-3 py-2 rounded text-white flex gap-3"
                        >
                          <span className="text-[#05d9e8]">0{idx + 1}</span>
                          {entity.name}
                        </motion.li>
                      ))}
                    </ul>
                    <div className="border-t border-[#05d9e8]/30 pt-3 mt-4">
                      <p className="text-xs font-mono text-[#05d9e8]/80 leading-relaxed">
                        <span className="text-[#ff2a6d] animate-pulse">_RAW_SYS_FEEDBACK: </span> 
                        {result.feedback}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Extended Analysis Modules (Bottom Row) */}
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8"
          >
            {/* Module 1: Entities & Weight */}
            <div className="glass-panel p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Database className="w-5 h-5 text-[#05d9e8]" />
                <h2 className="font-mono uppercase tracking-wider text-[#05d9e8] text-sm">Entities & Weights</h2>
              </div>
              <div className="space-y-5 flex-1">
                {result.entities.map((ent, i) => (
                  <div key={i} className="font-mono text-sm">
                    <div className="flex justify-between mb-2">
                      <span className="text-white line-clamp-1 pr-2">{ent.name}</span>
                      <span className="text-[#ff2a6d] font-bold">{ent.weight}%</span>
                    </div>
                    <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${ent.weight}%` }}
                        transition={{ delay: i * 0.1, duration: 0.8, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-[#05d9e8] to-[#ff2a6d]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Module 2: Meta Suggestions */}
            <div className="glass-panel p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Code className="w-5 h-5 text-[#ff2a6d]" />
                <h2 className="font-mono uppercase tracking-wider text-[#ff2a6d] text-sm">Suggested SEO Meta</h2>
              </div>
              <div className="space-y-4 font-mono text-sm flex-1">
                <div>
                  <span className="text-[#05d9e8] opacity-70 text-xs block mb-1">META TITLE</span>
                  <div className="text-white bg-black/40 p-2 rounded border border-[#05d9e8]/20 text-xs">
                    {result.metaTitle}
                  </div>
                </div>
                <div>
                  <span className="text-[#05d9e8] opacity-70 text-xs block mb-1">META DESCRIPTION</span>
                  <div className="text-white bg-black/40 p-2 rounded border border-[#05d9e8]/20 leading-relaxed text-xs">
                    {result.metaDescription}
                  </div>
                </div>
                <div>
                  <span className="text-[#05d9e8] opacity-70 text-xs block mb-1">KEYWORDS</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {result.metaKeywords.map((kw, i) => (
                      <span key={i} className="px-2 py-1 bg-[#ff2a6d]/20 text-[#ff2a6d] rounded text-[10px] border border-[#ff2a6d]/30 uppercase tracking-widest">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Module 3: Additional Points */}
            <div className="glass-panel p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <ListPlus className="w-5 h-5 text-[#05d9e8]" />
                <h2 className="font-mono uppercase tracking-wider text-[#05d9e8] text-sm">Content Gaps & Additions</h2>
              </div>
              <ul className="space-y-4 font-mono text-sm flex-1">
                {result.additionalRecommendations.map((rec, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-3 bg-black/40 p-3 rounded border border-white/10"
                  >
                    <div className="mt-0.5 text-[#ff2a6d]">&gt;</div>
                    <div className="text-white/90 leading-relaxed text-xs">{rec}</div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
