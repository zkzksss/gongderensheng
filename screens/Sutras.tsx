import React, { useContext, useEffect, useState } from 'react';
import { GameContext } from '../App';
import { translations } from '../translations';

export const Sutras: React.FC = () => {
  const { language, performZen, performVows, zenCooldownUntil, level, vowsLastAt } = useContext(GameContext);
  const t = translations[language];
  const [showZen, setShowZen] = useState(false);
  const [zenTarget, setZenTarget] = useState(false);
  const [zenHits, setZenHits] = useState(0);
  const [zenMisses, setZenMisses] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [vows, setVows] = useState<boolean[]>([false, false, false, false]);
  const [vowsMessage, setVowsMessage] = useState<string | null>(null);

  const zenRemaining = (() => {
    if (!zenCooldownUntil) return null;
    const ends = new Date(zenCooldownUntil);
    const diff = ends.getTime() - Date.now();
    if (diff <= 0) return null;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  })();

  const allVowsChecked = vows.every(Boolean);
  const alreadyDedicated = (() => {
    if (!vowsLastAt) return false;
    const last = new Date(vowsLastAt);
    const now = new Date();
    return last.toDateString() === now.toDateString();
  })();

  useEffect(() => {
    if (!showZen) return;
    const timer = setInterval(() => {
      setZenTarget(prev => !prev);
    }, 700);
    return () => clearInterval(timer);
  }, [showZen]);

  const startZen = () => {
    setZenHits(0);
    setZenMisses(0);
    setZenTarget(false);
    setShowZen(true);
  };

  const handleDedicate = async () => {
    if (alreadyDedicated) {
      setVowsMessage(t.vows_already);
      return;
    }
    if (!allVowsChecked) {
      setVowsMessage(t.vows_incomplete);
      return;
    }
    try {
      await performVows(vows.length);
      setVowsMessage(t.vows_success);
      setVows([false, false, false, false]);
    } catch {
      setVowsMessage(t.vows_fail);
    }
  };

  const handleZenTap = () => {
    if (zenTarget) {
      setZenHits(prev => prev + 1);
      if (zenHits + 1 >= 6) {
        performZen()
          .then(() => setShowZen(false))
          .catch(() => setShowZen(false));
      }
    } else {
      setZenMisses(prev => prev + 1);
      if (zenMisses + 1 >= 3) {
        setShowZen(false);
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 bg-paper dark:bg-background-dark text-primary dark:text-paper font-display">
      {showZen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sutra-yellow font-bold">{t.zen_game_title}</h3>
              <button
                onClick={() => setShowZen(false)}
                className="text-[#8D7F75] hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="text-xs text-[#b7aca4]">{t.zen_hit}: {zenHits} • {t.zen_miss}: {zenMisses}</div>
              <button
                onClick={handleZenTap}
                className={`w-full h-24 rounded-xl font-bold text-lg active:scale-[0.98] transition-transform ${zenTarget ? 'bg-sutra-yellow text-[#2b2622]' : 'bg-[#3c352f] text-paper'}`}
              >
                {t.zen_start}
              </button>
            </div>
          </div>
        </div>
      )}
      {showInfo && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl p-4 text-paper">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sutra-yellow font-bold">{t.sutras_info_title}</h3>
              <button
                onClick={() => setShowInfo(false)}
                className="text-[#8D7F75] hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="text-sm text-[#b7aca4] space-y-2 font-sans">
              <p>{t.sutras_info_line1}</p>
              <p>{t.sutras_info_line2}</p>
              <p>{t.sutras_info_line3}</p>
            </div>
          </div>
        </div>
      )}
       {/* Header */}
       <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-paper dark:bg-background-dark/95 backdrop-blur-sm border-b border-primary/10 dark:border-paper/10">
            <h1 className="text-xl font-bold tracking-tight text-primary dark:text-paper italic">{t.scripture_pavilion}</h1>
            <button
              onClick={() => setShowInfo(true)}
              className="flex size-10 items-center justify-center rounded-full text-primary dark:text-paper hover:bg-primary/5 dark:hover:bg-paper/10 transition-colors"
            >
                <span className="material-symbols-outlined text-[24px]">info</span>
            </button>
        </header>

      <div className="px-4 py-6">
        <div className="mb-4 rounded-xl border border-primary/20 dark:border-paper/20 p-4 bg-white/40 dark:bg-white/5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">{t.zen_practice}</h2>
              <p className="text-xs text-primary/60 dark:text-paper/60">{t.zen_reward}</p>
            </div>
            <button
              onClick={() => {
                if (zenRemaining) {
                  alert(language === 'zh' ? '禅修冷却中。' : 'Zen on cooldown.');
                  return;
                }
                startZen();
              }}
              className="px-4 py-2 rounded-lg bg-primary dark:bg-paper-dark text-paper dark:text-primary text-sm font-bold"
            >
              {zenRemaining ? zenRemaining : t.zen_start}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold italic text-primary dark:text-paper">{t.ancient_scrolls}</h2>
          <span className="text-xs font-bold uppercase tracking-widest text-primary/60 dark:text-paper/60 border border-primary/20 dark:border-paper/20 px-2 py-1 rounded">{t.level} {level}</span>
        </div>

        {/* Bookshelf */}
        <div className="w-full bg-wood-pattern rounded-2xl shadow-inner shadow-black/40 p-4 border-4 border-[#3a2a1e] dark:border-[#2a1e15]" style={{backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 49px, rgba(0,0,0,0.1) 50px, transparent 51px), linear-gradient(to bottom, #493627, #3a2a1e)"}}>
          <div className="grid grid-cols-3 gap-x-4 gap-y-8">
            {/* Scroll 1 - Mastered */}
            <div className="flex flex-col gap-2 group cursor-pointer relative">
               <div className="absolute -inset-2 bg-gold/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative w-full aspect-[2/3] rounded-lg shadow-lg overflow-hidden border border-white/10 bg-[#3a2a1e] flex items-center justify-center">
                <div className="w-full h-full bg-cover bg-center opacity-90 transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB0RcMFmQD0QWs3m-06OGmn3Lb61xa9afpVLZuEqHsP69XUhaHWu8gShk_-dG8H5EGnnmucFfNPEgK4fdiQ3IPzr-7t0qXRGNs8tXV0L2Rf-w6sGe8bMVrm6AzO3y13D8cEGwpklOPLzXUgfBo2P5sIIwRNnOrml1R0_fKX0rmkCNo8RmEnN2ALHPtCuDAZ7mv2Daq09U7D3kUS0KlzbX0LDAWP784U2rx0JLh9nsHGueGpbfUdl8HxmRJI21Z9ZdECGNTAO8xpSJZ7")' }}></div>
                <div className="absolute bottom-2 right-2 bg-gold text-[#3a2a1e] rounded-full size-6 flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[16px] font-bold">check</span>
                </div>
              </div>
              <div className="text-center z-10">
                <p className="text-[#e8e8d8] text-sm font-semibold leading-tight mb-0.5">{t.heart_sutra}</p>
                <p className="text-gold text-[10px] font-medium tracking-wide uppercase">{t.mastered}</p>
              </div>
            </div>

            {/* Scroll 2 - Progress */}
             <div className="flex flex-col gap-2 group cursor-pointer">
                <div className="relative w-full aspect-[2/3] rounded-lg shadow-md overflow-hidden border border-white/5 bg-[#3a2a1e] flex items-center justify-center">
                    <div className="w-full h-full bg-cover bg-center opacity-80 group-hover:opacity-100 transition-opacity" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDow5XvNewVR2Vr9OGS_GBWiikmfgEKvnpEb2VevmRTu4o6mnQ2bmo2htzIqi26cw9Vpmn_ZK5XHNqa2xbUQuhbFKnmKzyhnmM7mOnWr5i241eiRViQt0rTst3bGe7lc70G4Zrc9EsBAUxo7f4jr2JTIOsaqHUKq_-rFajt1dhVgPkdjE-F2snzF-morlndGs-QAysTmWCypQrLFRfDE26fk8GsUK_GStah2ioD92peFuUnOs1TWr5RsQGBKsHjbM1Odq9C-BzsYz-b")' }}></div>
                    <div className="absolute bottom-0 left-0 h-1 bg-gold w-[45%]"></div>
                </div>
                <div className="text-center">
                    <p className="text-[#e8e8d8] text-sm font-medium leading-tight mb-0.5">{t.diamond_sutra}</p>
                    <p className="text-[#b7aca4] text-[10px] font-normal">{t.read_progress} 45%</p>
                </div>
            </div>

            {/* Scroll 3 - Locked */}
            <div className="flex flex-col gap-2 opacity-50">
              <div className="relative w-full aspect-[2/3] rounded-lg shadow-none border border-white/5 bg-[#2a1e15] flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-cover bg-center grayscale opacity-40" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDJKh1fkmCnumxdADQ5f3jhIwlN5m2Hyr27DK7EM2xaHEbTzZZoBR_VccAgVV3HisyJSf0G3xdgmJuJgRhJ7OJB8Az77rArB9ANVa3T6HwavFjmi-IOae7KRhB1pWFrNnvLpf5XaEvmeNHuweFCt_nb0c5EmymKpVqpxNxX5F7V-0s72KCIO1AZRLPuYNJd7fGvvh_zJCvEYCfMfze-weHaLCjMrQm2G0zsZv5D09xU0B8BALDG3fG-uSxkAcnD-1-m6YMgTG2w9c7S")' }}></div>
                <span className="material-symbols-outlined text-white/40 absolute text-[32px]">lock</span>
              </div>
              <div className="text-center">
                <p className="text-[#b7aca4] text-sm font-medium leading-tight mb-0.5">{t.lotus_sutra}</p>
                <p className="text-[#6d5440] text-[10px] font-normal">{t.locked}</p>
              </div>
            </div>

          </div>
        </div>
      </div>

       <div className="px-8 py-2 flex items-center justify-center gap-4 opacity-30">
        <div className="h-px w-full bg-primary dark:bg-paper"></div>
        <span className="material-symbols-outlined text-primary dark:text-paper text-sm">spa</span>
        <div className="h-px w-full bg-primary dark:bg-paper"></div>
       </div>

      {/* Daily Vows */}
      <div className="px-4 pt-4">
        <div className="flex flex-col gap-1 mb-6">
          <h2 className="text-2xl font-bold italic text-primary dark:text-paper">{t.daily_vows}</h2>
          <p className="text-primary/70 dark:text-paper/70 text-sm font-sans">{t.vows_desc}</p>
        </div>
        
        <div className="bg-white/40 dark:bg-white/5 rounded-xl border border-primary/10 dark:border-paper/10 overflow-hidden">
            {[
                { titleKey: "vow_killing", descKey: "vow_killing_desc" },
                { titleKey: "vow_stealing", descKey: "vow_stealing_desc" },
                { titleKey: "vow_sexual", descKey: "vow_sexual_desc" },
                { titleKey: "vow_lying", descKey: "vow_lying_desc" },
            ].map((vow, i) => (
                <label key={i} className="group flex items-center gap-4 p-4 cursor-pointer hover:bg-primary/5 dark:hover:bg-white/5 transition-colors border-b border-primary/5 dark:border-paper/5 last:border-0">
                    <input
                      type="checkbox"
                      className="peer h-6 w-6 rounded border-2 border-[#493627] dark:border-[#e8e8d8] bg-transparent text-[#493627] dark:text-[#F5F5DC] focus:ring-0 focus:ring-offset-0"
                      checked={vows[i]}
                      onChange={() => {
                        setVowsMessage(null);
                        setVows(prev => prev.map((value, index) => index === i ? !value : value));
                      }}
                    />
                    <div className="flex flex-col">
                        <span className="text-base font-semibold text-primary dark:text-paper peer-checked:line-through peer-checked:opacity-50 transition-all">{t[vow.titleKey as keyof typeof t]}</span>
                        <span className="text-xs text-primary/60 dark:text-paper/60 peer-checked:opacity-40 font-sans">{t[vow.descKey as keyof typeof t]}</span>
                    </div>
                </label>
            ))}
        </div>

        <div className="mt-8 mb-4">
            <button
              onClick={handleDedicate}
              disabled={alreadyDedicated}
              className="w-full relative overflow-hidden group bg-primary dark:bg-paper-dark text-paper dark:text-primary rounded-xl py-4 font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
                <span className="relative z-10 flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined">hotel_class</span>
                    {t.dedicate_merit}
                </span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </button>
             <p className="text-center text-xs text-primary/50 dark:text-paper/50 mt-3 font-sans italic">{alreadyDedicated ? t.vows_already : t.resets_daily}</p>
             {vowsMessage && (
               <p className="text-center text-xs text-primary/70 dark:text-paper/70 mt-2 font-sans">{vowsMessage}</p>
             )}
        </div>
      </div>
    </div>
  );
};
