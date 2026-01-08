
import React, { useState, useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard';
import HUD from './components/HUD';
import { GameState } from './types';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('neon-synthesis-highscore') || '0'),
    isStarted: false,
    isGameOver: false,
    nextLevel: Math.floor(Math.random() * 3),
    combo: 0
  });

  const [prophecy, setProphecy] = useState<string>("");
  const [isLoadingProphecy, setIsLoadingProphecy] = useState(false);

  const fetchProphecy = async (score: number) => {
    setIsLoadingProphecy(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `你是一位赛博新中式预言家。玩家刚在一场名为《霓虹合成》的游戏中获得了 ${score} 分。
        请根据这个分数，写一段简短的、充满玄学气息和赛博朋克感的“合成预言”（30字以内）。
        包含一点对运势的调侃或祝福。用中文回复。`,
      });
      setProphecy(response.text || "数据流干扰，预言未成。");
    } catch (error) {
      console.error("Prophecy failed", error);
      setProphecy("气运在虚空之中，无法观测。");
    } finally {
      setIsLoadingProphecy(false);
    }
  };

  const handleScoreUpdate = useCallback((points: number) => {
    setGameState(prev => {
      const newScore = prev.score + points;
      const newHighScore = Math.max(prev.highScore, newScore);
      if (newHighScore > prev.highScore) {
        localStorage.setItem('neon-synthesis-highscore', newHighScore.toString());
      }
      return { ...prev, score: newScore, highScore: newHighScore };
    });
  }, []);

  const handleStartGame = () => {
    setGameState(prev => ({ ...prev, isStarted: true, isGameOver: false, score: 0 }));
    setProphecy("");
  };

  const handleGameOver = useCallback(() => {
    setGameState(prev => {
      if (!prev.isGameOver) {
        fetchProphecy(prev.score);
        return { ...prev, isGameOver: true };
      }
      return prev;
    });
  }, []);

  const resetGame = () => {
    setGameState({
      score: 0,
      highScore: parseInt(localStorage.getItem('neon-synthesis-highscore') || '0'),
      isStarted: false,
      isGameOver: false,
      nextLevel: Math.floor(Math.random() * 3),
      combo: 0
    });
    setProphecy("");
  };

  const setNextLevel = useCallback((level: number) => {
    setGameState(prev => ({ ...prev, nextLevel: level }));
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#020617] flex items-center justify-center overflow-hidden touch-none selection:bg-cyan-500/30">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`,
            backgroundSize: '30px 30px',
            maskImage: 'radial-gradient(circle at center, black, transparent 80%)'
          }}
        />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-cyan-900/10 via-transparent to-pink-900/10" />
      </div>

      <div className="relative z-10 w-full h-full max-w-[400px] md:max-h-[90vh] bg-black/60 backdrop-blur-xl border-x border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden md:rounded-2xl flex flex-col transition-all">
        <HUD 
          score={gameState.score} 
          highScore={gameState.highScore} 
          nextLevel={gameState.nextLevel} 
          isStarted={gameState.isStarted}
          onEnd={handleGameOver}
        />
        
        <GameBoard 
          isStarted={gameState.isStarted}
          isGameOver={gameState.isGameOver}
          nextLevel={gameState.nextLevel}
          onScore={handleScoreUpdate}
          onGameOver={handleGameOver}
          onReset={resetGame}
          setNextLevel={setNextLevel}
        />

        {/* Start Overlay */}
        {!gameState.isStarted && !gameState.isGameOver && (
          <div className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
            <div className="relative mb-8">
              <h1 className="text-6xl font-digital text-cyan-400 neon-text animate-pulse">NEO-SYNTH</h1>
              <div className="absolute -top-6 -right-6 text-4xl opacity-50 rotate-12">☯️</div>
              <p className="text-slate-400 mt-2 font-light tracking-[0.4em] uppercase text-[10px]">新中式赛博合成</p>
            </div>
            
            <button 
              onClick={handleStartGame}
              className="group relative px-16 py-5 overflow-hidden rounded-full transition-all active:scale-95"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 group-hover:from-cyan-500 group-hover:to-blue-500 transition-all" />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-50 bg-cyan-400 blur-2xl transition-opacity" />
              <span className="relative text-white font-bold tracking-widest text-xl font-digital">INITIALIZE CYCLE</span>
            </button>
            
            <div className="mt-16 flex gap-6 text-3xl opacity-40 grayscale hover:grayscale-0 transition-all duration-1000">
               <span>🏮</span>
               <span>🦁</span>
               <span>🐲</span>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameState.isGameOver && (
          <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-8 animate-in slide-in-from-bottom duration-500">
            <h2 className="text-4xl font-digital text-red-500 neon-text mb-2">CYCLE ENDED</h2>
            <div className="h-px w-32 bg-gradient-to-r from-transparent via-red-500/50 to-transparent mb-6" />
            
            <div className="text-center space-y-4 mb-10">
              <div className="text-sm text-slate-500 uppercase tracking-widest">Synthesis Energy</div>
              <div className="text-5xl font-digital text-white tabular-nums drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                {gameState.score}
              </div>
            </div>

            {/* Prophecy Box */}
            <div className="w-full bg-slate-900/50 border border-slate-700/50 p-4 rounded-xl mb-10 min-h-[80px] flex items-center justify-center relative">
              <div className="absolute -top-3 left-4 bg-slate-900 px-2 text-[9px] text-cyan-500 font-digital tracking-widest">CYBER_PROPHECY</div>
              {isLoadingProphecy ? (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              ) : (
                <p className="text-slate-300 italic text-sm font-light leading-relaxed">
                  "{prophecy || "在虚空的数据流中，你合成了一场梦。"}"
                </p>
              )}
            </div>

            <button 
              onClick={resetGame}
              className="w-full py-4 bg-white hover:bg-slate-100 text-black font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              RETURN TO CORE
            </button>
          </div>
        )}
      </div>

      {/* Atmospheric Borders */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent blur-[2px]" />
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500/40 to-transparent blur-[2px]" />
    </div>
  );
};

export default App;
