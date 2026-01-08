
import React from 'react';
import { ITEM_TIERS } from '../constants';

interface HUDProps {
  score: number;
  highScore: number;
  nextLevel: number;
  isStarted: boolean;
  onEnd: () => void;
}

const HUD: React.FC<HUDProps> = ({ score, highScore, nextLevel, isStarted, onEnd }) => {
  const nextItem = ITEM_TIERS[nextLevel];

  return (
    <div className="p-4 flex justify-between items-start border-b border-slate-800/50 bg-slate-900/40 relative">
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Zen Energy</span>
        <div className="text-3xl font-digital text-cyan-400 neon-text tabular-nums leading-none">
          {score.toLocaleString()}
        </div>
        <div className="text-[10px] text-slate-600 mt-1 uppercase tracking-tighter">
          Peak: <span className="font-digital text-slate-400">{highScore.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Incoming</span>
          <div className="w-10 h-10 rounded-lg border border-slate-700 bg-slate-950 flex items-center justify-center relative group">
            <span 
              className="text-xl transition-transform group-hover:scale-125 duration-300" 
              style={{ textShadow: `0 0 10px ${nextItem.glowColor}` }}
            >
              {nextItem.symbol}
            </span>
          </div>
        </div>

        {isStarted && (
          <button 
            onClick={onEnd}
            className="px-3 py-1 bg-red-950/50 border border-red-500/50 hover:bg-red-600 hover:text-white text-red-400 text-[10px] font-digital rounded uppercase tracking-widest transition-all hover:shadow-[0_0_10px_rgba(239,68,68,0.5)]"
          >
            End Cycle
          </button>
        )}
      </div>
      
      {/* Decorative vertical scanline */}
      <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-500/20 to-transparent" />
    </div>
  );
};

export default HUD;
