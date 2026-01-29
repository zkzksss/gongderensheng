import React, { useContext, useState } from 'react';
import { GameContext } from '../App';
import { translations } from '../translations';

export const Temple: React.FC = () => {
  const { merit, templeStage, templeClicks, buildTemple, language } = useContext(GameContext);
  const t = translations[language];
  const [showInfo, setShowInfo] = useState(false);

  const stages = [
    { id: 1, name: t.grass_hut, meritReq: 1000, clickReq: 0 },
    { id: 2, name: t.mud_cottage, meritReq: 5000, clickReq: 50 },
    { id: 3, name: t.timber_shrine, meritReq: 10000, clickReq: 100 },
    { id: 4, name: t.stone_foundation, meritReq: 30000, clickReq: 200 },
    { id: 5, name: t.side_hall, meritReq: 50000, clickReq: 300 },
    { id: 6, name: t.bell_tower, meritReq: 80000, clickReq: 500 },
    { id: 7, name: t.drum_tower, meritReq: 120000, clickReq: 800 },
    { id: 8, name: t.dharma_hall, meritReq: 200000, clickReq: 1200 },
    { id: 9, name: t.great_hall, meritReq: 300000, clickReq: 2000 },
  ];

  const current = stages.find(stage => stage.id === templeStage);
  const nextStage = current ? current : stages[stages.length - 1];
  const meritProgress = Math.min(1, merit / nextStage.meritReq);
  const clickProgress = nextStage.clickReq > 0 ? Math.min(1, templeClicks / nextStage.clickReq) : 1;

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-24 bg-background-dark text-[#e8e6e3] font-display">
       {/* Mist overlay effect */}
      <div className="fixed inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-700 via-transparent to-transparent z-0"></div>
        
        {/* Header */}
        <header className="relative z-10 flex items-center bg-[#1c1916]/95 backdrop-blur-md p-4 pb-2 justify-between border-b border-[#3a322b]">
            <h2 className="text-[#e8e6e3] text-xl font-bold leading-tight tracking-wide flex-1 text-center">{t.temple_construction}</h2>
            <div className="flex w-12 items-center justify-end">
                <button
                  onClick={() => setShowInfo(true)}
                  className="text-[#e8e6e3] hover:bg-white/10 rounded-full p-2 flex items-center justify-center transition-colors"
                >
                    <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>info</span>
                </button>
            </div>
        </header>

      {showInfo && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl p-4 text-paper">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sutra-yellow font-bold">{t.temple_info_title}</h3>
              <button
                onClick={() => setShowInfo(false)}
                className="text-[#8D7F75] hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="text-sm text-[#b7aca4] space-y-2 font-sans">
              <p>{t.temple_info_line1}</p>
              <p>{t.temple_info_line2}</p>
              <p>{t.temple_info_line3}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col w-full max-w-md mx-auto relative z-10 px-4 pt-6">
        <div className="bg-[#2b2622] border border-[#3f3833] rounded-2xl p-4 shadow-xl">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-white text-2xl font-bold leading-tight">{nextStage.name}</h3>
              <p className="text-[#9ca3af] text-sm font-sans mt-1">{t.current_endeavor}</p>
            </div>
            <span className="bg-primary/40 text-accent text-xs px-2 py-1 rounded border border-accent/20 uppercase tracking-widest font-bold">{t.active}</span>
          </div>

          <div className="flex flex-col gap-2 mb-4">
            <div className="flex justify-between text-xs font-sans font-medium">
              <span className="text-[#e8e6e3]">{t.gathering_resources}</span>
              <span className="text-accent">{merit.toLocaleString()} <span className="text-gray-500">/ {nextStage.meritReq.toLocaleString()} {t.merit}</span></span>
            </div>
            <div className="h-3 w-full bg-[#1c1916] rounded-full overflow-hidden border border-[#3a322b]">
              <div className="h-full bg-accent/80 rounded-full" style={{ width: `${meritProgress * 100}%` }}></div>
            </div>
            <div className="flex justify-between text-xs font-sans font-medium">
              <span className="text-[#e8e6e3]">{t.clicks_required}</span>
              <span className="text-accent">{templeClicks.toLocaleString()} <span className="text-gray-500">/ {nextStage.clickReq.toLocaleString()}</span></span>
            </div>
            <div className="h-3 w-full bg-[#1c1916] rounded-full overflow-hidden border border-[#3a322b]">
              <div className="h-full bg-sutra-yellow/80 rounded-full" style={{ width: `${clickProgress * 100}%` }}></div>
            </div>
          </div>

          <button 
            onClick={() => {
              buildTemple().catch(() => {
                alert(language === 'zh' ? '条件不足，无法修建。' : 'Requirements not met.');
              });
            }}
            className="w-full h-14 rounded-xl flex items-center justify-center gap-2 text-[#e8e6e3] font-bold text-lg shadow-lg active:scale-95 transition-transform border-b-4 border-[#2e2218] hover:brightness-110 bg-[#493627]"
            style={{backgroundImage: "repeating-linear-gradient(45deg,rgba(0,0,0,0.05) 0px,rgba(0,0,0,0.05) 2px,transparent 2px,transparent 4px)"}}
          >
            <span className="material-symbols-outlined">gavel</span>
            <span>{t.build_btn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
