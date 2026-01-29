import React, { useRef, useState, useContext } from 'react';
import { GameContext } from '../App';
import { translations } from '../translations';

export const MainHall: React.FC = () => {
  const { merit, lifetimeMerit, wisdomRoot, performClick, comboCount, offeringBonus, offeringEndsAt, debuffUntil, language, setLanguage, leaderboard, refreshLeaderboard } = useContext(GameContext);
  const [isAnimating, setIsAnimating] = useState(false);
  const [clickPos, setClickPos] = useState<{ x: number; y: number } | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [ring, setRing] = useState(0);
  const [shake, setShake] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const t = translations[language];
  const comboMultiplier = 1 + comboCount * 0.001;

  const offeringRemaining = (() => {
    if (!offeringEndsAt) return null;
    const ends = new Date(offeringEndsAt);
    const diff = ends.getTime() - Date.now();
    if (diff <= 0) return null;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  })();

  const debuffRemaining = (() => {
    if (!debuffUntil) return null;
    const ends = new Date(debuffUntil);
    const diff = ends.getTime() - Date.now();
    if (diff <= 0) return null;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  })();

  const handleChant = (e: React.PointerEvent) => {
    setIsAnimating(true);
    performClick().catch(() => {});
    setRing(prev => prev + 1);
    setShake(prev => prev + 1);

    const rect = containerRef.current?.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const x = rect ? clientX - rect.left : clientX;
    const y = rect ? clientY - rect.top : clientY;

    setClickPos({ x, y });

    setTimeout(() => setIsAnimating(false), 100);
    setTimeout(() => setClickPos(null), 800);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'zh' ? 'en' : 'zh');
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center bg-sandalwood dark:bg-[#4A3728] text-white overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0 bg-wood-grain pointer-events-none opacity-40 mix-blend-multiply"></div>
      <div className="absolute inset-0 z-0 bg-vignette pointer-events-none"></div>

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        <button 
          onClick={() => {
            setShowLeaderboard(true);
            refreshLeaderboard();
          }}
          className="flex h-8 w-8 items-center justify-center bg-black/20 backdrop-blur-md border border-sutra-yellow/20 text-sutra-yellow rounded-full hover:bg-black/40 transition-colors"
          aria-label="Leaderboard"
        >
          <span className="material-symbols-outlined text-[18px]">leaderboard</span>
        </button>

        <button 
          onClick={toggleLanguage}
          className="flex h-8 w-8 items-center justify-center bg-black/20 backdrop-blur-md border border-sutra-yellow/20 text-sutra-yellow rounded-full text-xs font-bold tracking-wider hover:bg-black/40 transition-colors font-sans"
        >
          {language === 'zh' ? 'EN' : '文'}
        </button>
      </div>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-[pulse_0.1s_ease-out]">
           <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] relative">
              
              {/* Modal Header */}
              <div className="p-4 border-b border-[#3c352f] flex justify-between items-center bg-[#1c1916] relative z-10">
                 <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sutra-yellow">trophy</span>
                    <h2 className="text-sutra-yellow font-display text-xl font-bold tracking-wide">{t.leaderboard_title}</h2>
                 </div>
                 <button 
                    onClick={() => setShowLeaderboard(false)} 
                    className="h-8 w-8 flex items-center justify-center text-[#8D7F75] hover:text-white rounded-full hover:bg-white/10 transition-colors"
                 >
                    <span className="material-symbols-outlined">close</span>
                 </button>
              </div>

              {/* Modal List */}
              <div className="overflow-y-auto p-2 bg-[#2b2622] relative">
                 <div className="absolute inset-0 bg-wood-grain opacity-10 pointer-events-none mix-blend-multiply"></div>
                 
                 {/* Table Header */}
                 <div className="flex text-xs text-[#8D7F75] px-3 py-2 uppercase tracking-wider font-bold relative z-10">
                    <div className="w-8 text-center">{t.rank}</div>
                    <div className="flex-1 px-3">{t.name}</div>
                    <div className="text-right">{t.merit_count}</div>
                 </div>

                 <div className="flex flex-col gap-1 relative z-10">
                    {leaderboard.map((item, index) => (
                        <div key={item.userId} className="flex items-center text-sm text-[#e8e6e3] px-3 py-3 hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/5">
                            <div className="w-8 text-center font-display font-bold text-lg text-[#8D7F75]">
                                {index < 3 ? <span className={`material-symbols-outlined ${index === 0 ? 'text-gold' : index === 1 ? 'text-[#C0C0C0]' : 'text-[#CD7F32]'}`}>military_tech</span> : index + 1}
                            </div>
                            <div className="flex-1 px-3 flex flex-col">
                                <span className="font-medium text-paper font-display tracking-wide">{item.displayName}</span>
                                <span className="text-[10px] text-[#8D7F75] uppercase font-sans tracking-wider">{t.level_short} {item.level}</span>
                            </div>
                            <div className="text-right font-mono text-sutra-yellow/90 tabular-nums">{item.lifetimeMerit.toLocaleString()}</div>
                        </div>
                    ))}
                 </div>

                 {/* Separator */}
                 <div className="my-2 border-t border-white/5 mx-2 relative z-10"></div>

                 {/* Self */}
                 <div className="flex items-center text-sm text-[#e8e6e3] px-3 py-3 bg-sutra-yellow/10 rounded-lg border border-sutra-yellow/20 relative z-10 mx-1">
                       <div className="w-8 text-center font-bold text-sutra-yellow/60 font-sans text-xs">999+</div>
                       <div className="flex-1 px-3 flex flex-col">
                          <span className="font-bold text-sutra-yellow font-display tracking-wide">{t.you}</span>
                          <span className="text-[10px] text-sutra-yellow/60 uppercase font-sans tracking-wider">{t.level_short} {level}</span>
                       </div>
                       <div className="text-right font-mono text-sutra-yellow font-bold tabular-nums">{lifetimeMerit.toLocaleString()}</div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Header Stats */}
      <div className="relative z-10 flex flex-col items-center pt-14 pb-4 px-4 w-full">
        <h1 className="text-sutra-yellow text-[42px] leading-tight font-medium tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] font-display tabular-nums">
          {t.merit}: {merit.toLocaleString()}
        </h1>
        <div className="mt-1 flex items-center justify-center gap-2 opacity-80">
          <div className="h-[1px] w-8 bg-sutra-yellow/40"></div>
          <p className="text-sutra-yellow text-sm font-normal uppercase tracking-[0.15em] font-display">
            {t.root_of_wisdom}: {wisdomRoot.toFixed(1)}
          </p>
          <div className="h-[1px] w-8 bg-sutra-yellow/40"></div>
        </div>
      </div>

      {/* Active Buffs / Timers */}
      <div className="relative z-10 px-6 py-2 w-full">
        <div className="flex flex-wrap gap-3 justify-center">
          {offeringBonus > 0 && offeringRemaining && (
            <div className="flex h-8 items-center justify-center gap-x-2 rounded-full bg-black/20 border border-white/10 pl-2 pr-3 backdrop-blur-sm shadow-lg">
              <span className="material-symbols-outlined text-sutra-yellow text-[18px]">spa</span>
              <p className="text-sutra-yellow text-xs font-medium tabular-nums tracking-wide">+{Math.round(offeringBonus * 100)}% • {offeringRemaining}</p>
            </div>
          )}
          <div className="flex h-8 items-center justify-center gap-x-2 rounded-full bg-black/20 border border-white/10 pl-2 pr-3 backdrop-blur-sm shadow-lg">
            <span className="material-symbols-outlined text-sutra-yellow text-[18px]">local_fire_department</span>
            <p className="text-sutra-yellow text-xs font-medium tabular-nums tracking-wide">Combo x{comboMultiplier.toFixed(2)}</p>
          </div>
          {debuffRemaining && (
            <div className="flex h-8 items-center justify-center gap-x-2 rounded-full bg-black/20 border border-red-500/30 pl-2 pr-3 backdrop-blur-sm shadow-lg">
              <span className="material-symbols-outlined text-red-400 text-[18px]">warning</span>
              <p className="text-red-300 text-xs font-medium tabular-nums tracking-wide">{t.debuff_active} • {debuffRemaining}</p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Muyu (Wooden Fish) */}
      <div ref={containerRef} className="relative z-10 flex-1 flex flex-col items-center justify-center w-full -mt-16">
        
        {/* Floating Text Animation */}
        {clickPos && (
          <div 
            className="absolute z-50 pointer-events-none text-sutra-yellow text-2xl font-bold animate-[float_1s_ease-out_forwards] drop-shadow-md whitespace-nowrap font-display"
            style={{ left: clickPos.x, top: clickPos.y, transform: 'translate(-50%, -80%)' }}
          >
            {language === 'zh' ? '功德' : ''} +1 {language === 'en' ? 'Merit' : ''} {comboCount > 0 ? `${t.combo_count} ${comboCount} • x${comboMultiplier.toFixed(2)}` : ''}
          </div>
        )}

        <div 
          className="relative w-80 h-80 flex items-center justify-center group cursor-pointer select-none touch-manipulation"
          onPointerDown={handleChant}
        >
          {/* Shockwave */}
          <div
            key={ring}
            className="absolute inset-0 rounded-full border border-sutra-yellow/30 animate-[ping_0.6s_ease-out] pointer-events-none"
            style={{ borderRadius: '50% 50% 45% 45% / 55% 55% 45% 45%' }}
          ></div>
          {/* Mallet */}
          <div className={`absolute -right-4 top-0 z-20 w-32 h-32 pointer-events-none transition-transform duration-100 ease-in-out origin-bottom-left ${isAnimating ? 'rotate-[-12deg] translate-y-2' : ''}`}>
            <div className="absolute bottom-4 left-4 w-10 h-12 bg-[#3E2F26] rounded-full shadow-xl transform -rotate-45 border border-white/5">
              <div className="absolute inset-0 bg-white/5 rounded-full blur-[1px]"></div>
            </div>
            <div className="absolute bottom-6 left-6 w-40 h-5 bg-gradient-to-r from-[#5D4037] to-[#3E2F26] rounded-full shadow-lg transform -rotate-45 origin-left ring-1 ring-black/20"></div>
          </div>

          {/* Wooden Fish Body */}
          <div className={`relative z-10 transition-transform duration-100 ease-out ${isAnimating ? 'scale-[0.98] translate-y-1' : ''}`} key={shake}>
            {/* Impact Ripple */}
            <div className={`absolute inset-0 -m-2 rounded-full border-2 border-sutra-yellow/0 transition-all duration-300 pointer-events-none ${isAnimating ? 'border-sutra-yellow/40 scale-110 opacity-100' : 'opacity-0 scale-90'}`} style={{ borderRadius: '50% 50% 45% 45% / 55% 55% 45% 45%' }}></div>
            
            {/* Glow */}
            <div className={`absolute inset-0 bg-sutra-yellow/5 blur-[50px] rounded-full transition-all duration-300 ${isAnimating ? 'scale-100' : 'scale-90'}`}></div>
            
            {/* Main Shape */}
            <div className="relative w-64 h-52 bg-[#4A3728] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.9),inset_0_2px_20px_rgba(255,255,255,0.15),inset_0_-10px_30px_rgba(0,0,0,0.5)] overflow-hidden border-t border-white/10" style={{ borderRadius: '50% 50% 45% 45% / 55% 55% 45% 45%' }}>
              <div className="absolute inset-0 bg-wood-grain opacity-40 mix-blend-multiply"></div>
              {/* Carving details */}
              <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{backgroundImage: 'radial-gradient(circle at 75% 35%, rgba(0,0,0,0.4) 2px, transparent 4px), radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.1) 45%, transparent 50%)'}}></div>
              
              {/* Mouth/Slit */}
              <div className="absolute top-[62%] left-1/2 -translate-x-1/2 w-48 h-8">
                <div className="w-full h-full bg-[#1a0f0a] rounded-full shadow-[inset_0_4px_12px_rgba(0,0,0,0.9)] border-b border-white/5 flex items-center justify-center opacity-95">
                  <div className="w-24 h-1.5 bg-[#4A3728] opacity-10 rounded-full blur-[0.5px]"></div>
                </div>
              </div>
            </div>

            {/* Cushion/Stand */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-56 h-14 z-[-1]">
              <div className="w-full h-full bg-[#5c1818] rounded-[30px] shadow-[0_10px_20px_rgba(0,0,0,0.6)] flex items-center justify-center border-t border-white/10 overflow-hidden relative">
                <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 15px, #4b1414 15px, #4b1414 17px), repeating-linear-gradient(-45deg, transparent, transparent 15px, #3b0d0d 15px, #3b0d0d 17px)" }}></div>
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>
              </div>
              {/* Tassels/Feet */}
              <div className="absolute -bottom-2 w-full flex justify-between px-10 opacity-90">
                <div className="w-2 h-5 bg-[#cba161] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.5)] border-t border-white/20"></div>
                <div className="w-2 h-5 bg-[#cba161] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.5)] border-t border-white/20"></div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-12 text-sutra-yellow/60 text-sm font-light italic tracking-widest animate-pulse font-display">{t.tap_to_chant}</p>
        <div className="mt-3 flex items-center gap-2 text-xs text-sutra-yellow/80">
          <span className="material-symbols-outlined text-[16px]">local_fire_department</span>
          <span>{t.combo_count}: {comboCount}</span>
          <span className="opacity-60">({t.combo_bonus} x{comboMultiplier.toFixed(2)})</span>
        </div>
      </div>
    </div>
  );
};
