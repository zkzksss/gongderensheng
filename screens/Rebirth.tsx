import React, { useContext, useState } from 'react';
import { GameContext } from '../App';
import { translations } from '../translations';

export const Rebirth: React.FC = () => {
    const { lifetimeMerit, karma, wisdomRoot, rebirthCount, talentPoints, talentLevels, performRebirth, upgradeTalent, language } = useContext(GameContext);
    const t = translations[language];
    const [showInfo, setShowInfo] = useState(false);

    const trees = [
        { key: 'dana', name: t.talent_dana },
        { key: 'sila', name: t.talent_sila },
        { key: 'kshanti', name: t.talent_kshanti },
        { key: 'viriya', name: t.talent_viriya },
        { key: 'dhyana', name: t.talent_dhyana },
        { key: 'prajna', name: t.talent_prajna },
        { key: 'karuna', name: t.talent_karuna },
        { key: 'bodhi', name: t.talent_bodhi },
    ];
    const costs = [2, 3, 5];

  return (
    <div className="relative flex-1 overflow-hidden bg-background-dark text-white font-display flex flex-col">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c1916] via-[#2a221d] to-[#1c1916] z-0 pointer-events-none"></div>
        <div className="absolute inset-0 z-0 pointer-events-none opacity-30" style={{ backgroundImage: "radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 3px)", backgroundSize: "550px 550px" }}></div>
        <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none opacity-40">
            <div className="w-[500px] h-[500px] bg-gold rounded-full blur-[120px] opacity-20 animate-pulse-slow"></div>
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center p-4 pt-4 pb-2 justify-between bg-gradient-to-b from-black/80 to-transparent">
            <h2 className="text-white text-xl font-bold leading-tight tracking-wide text-center flex-1 drop-shadow-md">{t.rebirth_nirvana}</h2>
            <button
              onClick={() => setShowInfo(true)}
              className="flex w-12 items-center justify-center rounded-full hover:bg-white/10 h-12 transition-colors"
            >
                <span className="material-symbols-outlined text-[#b7aca4] text-[24px]">help</span>
            </button>
        </div>

        {showInfo && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl p-4 text-paper">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sutra-yellow font-bold">{t.rebirth_info_title}</h3>
                <button
                  onClick={() => setShowInfo(false)}
                  className="text-[#8D7F75] hover:text-white"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="text-sm text-[#b7aca4] space-y-2 font-sans">
                <p>{t.rebirth_info_line1}</p>
                <p>{t.rebirth_info_line2}</p>
                <p>{t.rebirth_info_line3}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="relative z-10 px-4 mt-2">
            <div className="flex flex-wrap gap-3">
                <div className="flex flex-1 flex-col gap-1 rounded-xl p-4 bg-primary/40 backdrop-blur-md border border-primary/50 shadow-lg">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-gold-light text-lg">cyclone</span>
                        <p className="text-white/70 text-sm font-medium leading-normal">{t.karma_cycle}</p>
                    </div>
                    <p className="text-white tracking-wide text-2xl font-bold leading-tight drop-shadow-sm">{karma}</p>
                </div>
                <div className="flex flex-1 flex-col gap-1 rounded-xl p-4 bg-primary/40 backdrop-blur-md border border-primary/50 shadow-lg">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-gold-light text-lg">workspace_premium</span>
                        <p className="text-white/70 text-sm font-medium leading-normal">{t.lifetime_merit}</p>
                    </div>
                    <p className="text-gold-light tracking-wide text-2xl font-bold leading-tight drop-shadow-sm">{(lifetimeMerit / 1000).toFixed(1)}k</p>
                </div>
                <div className="flex flex-1 flex-col gap-1 rounded-xl p-4 bg-primary/40 backdrop-blur-md border border-primary/50 shadow-lg">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-gold-light text-lg">auto_awesome</span>
                        <p className="text-white/70 text-sm font-medium leading-normal">{t.wisdom_root}</p>
                    </div>
                    <p className="text-gold-light tracking-wide text-2xl font-bold leading-tight drop-shadow-sm">{wisdomRoot.toFixed(1)}</p>
                    <p className="text-white/50 text-xs">{t.rebirth_count}: {rebirthCount}</p>
                </div>
            </div>
        </div>

        {/* Tree Area */}
        <div className="relative z-0 flex-grow w-full flex items-center justify-center p-8 overflow-hidden">
            <div className="relative w-[360px] h-[360px] flex-shrink-0 animate-float">
                {/* Central Image */}
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 bg-center bg-no-repeat bg-contain opacity-80 rounded-full shadow-[0_0_60px_rgba(212,175,55,0.2)]" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCEupsF9ELCMAcioBhLTwqnTYKcKh9sojz1HdR5zbC7SSV_v1HCnSLv-uUktHd9Yazfu16OVf3Jb1mckGaze-c_86tSl-hh2zjttJdjIxHpODkmvQKXUGooKr30ToisBv09LkzcltL3cflqJFAC9a2bgQhGfVU3bDqzIk-uVDpIl3M3q8ev4VKljUMxjX_JLPQmN-qok-9PyvMEBZDbf96NKw0P4gHS4cI-4ah8jC2OQPWaOf_c7LlM1w3JW1Wrzy3Z826_681ugCxD")' }}></div>
                 </div>

                 {/* Lines SVG */}
                 <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                    <path d="M180 180 L180 60" stroke="#F9E076" strokeDasharray="4 2" strokeOpacity="0.6" strokeWidth="2"></path>
                    <path d="M180 180 L284 240" stroke="#F9E076" strokeDasharray="4 2" strokeOpacity="0.6" strokeWidth="2"></path>
                    <path d="M180 180 L76 240" stroke="#6d5440" strokeOpacity="0.4" strokeWidth="2"></path>
                    <path d="M180 60 L120 40" stroke="#F9E076" strokeOpacity="0.4" strokeWidth="1"></path>
                 </svg>

                 {/* Nodes */}
                 <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-gold-dark border-2 border-white/20 shadow-[0_0_20px_rgba(212,175,55,0.6)] flex items-center justify-center">
                        <span className="material-symbols-outlined text-white text-3xl">spa</span>
                    </div>
                </div>

                {/* Top Node */}
                <div className="absolute top-[60px] left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 group">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-light to-gold border border-gold-dark shadow-[0_0_15px_rgba(212,175,55,0.4)] flex items-center justify-center transition-transform hover:scale-110">
                        <span className="material-symbols-outlined text-primary text-xl">visibility</span>
                    </div>
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs text-gold-light whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">{t.minds_eye}</span>
                </div>

                {/* Left Branch */}
                <div className="absolute top-[40px] left-[120px] transform -translate-x-1/2 -translate-y-1/2 z-10 group">
                    <div className="relative">
                        <div className="absolute inset-0 rounded-full bg-gold-light blur-sm animate-pulse"></div>
                        <div className="relative w-10 h-10 rounded-full bg-[#2a221d] border-2 border-gold-light flex items-center justify-center cursor-pointer hover:bg-primary transition-colors">
                            <span className="material-symbols-outlined text-gold-light text-lg">bolt</span>
                        </div>
                    </div>
                     <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-white/80 whitespace-nowrap opacity-100 font-bold bg-black/50 px-2 rounded-full backdrop-blur-sm mt-1">{t.tap_to_unlock}</span>
                </div>

                {/* Right Bottom Node */}
                 <div className="absolute top-[240px] left-[284px] transform -translate-x-1/2 -translate-y-1/2 z-10 group">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-light to-gold border border-gold-dark shadow-[0_0_15px_rgba(212,175,55,0.4)] flex items-center justify-center transition-transform hover:scale-110">
                        <span className="material-symbols-outlined text-primary text-xl">savings</span>
                    </div>
                    <span className="absolute bottom-[-24px] left-1/2 -translate-x-1/2 text-xs text-gold-light whitespace-nowrap">{t.greed}</span>
                </div>
            </div>
        </div>

        {/* Talent Tree */}
        <div className="relative z-20 px-4 pb-4">
            <div className="bg-black/30 border border-white/10 rounded-2xl p-4">
                <h3 className="text-gold-light text-lg font-bold mb-3">{t.talent_tree}</h3>
                <div className="flex flex-col gap-3">
                    {trees.map(tree => {
                        const level = talentLevels[tree.key] || 0;
                        const points = talentPoints[tree.key] || 0;
                        const cost = level < 3 ? costs[level] : null;
                        return (
                            <div key={tree.key} className="flex items-center justify-between bg-black/30 border border-white/10 rounded-xl p-3">
                                <div className="flex flex-col">
                                    <span className="text-white font-semibold">{tree.name}</span>
                                    <span className="text-xs text-white/60">{t.talent_level} {level} • {t.talent_points}: {points}</span>
                                </div>
                                <button
                                    onClick={() => {
                                        upgradeTalent(tree.key).catch(() => {
                                            alert(language === 'zh' ? '天赋点不足或已满。' : 'Not enough points or maxed.');
                                        });
                                    }}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gold text-primary disabled:opacity-50"
                                    disabled={level >= 3 || (cost !== null && points < cost)}
                                >
                                    {level >= 3 ? t.talent_max : `${t.talent_upgrade} (${cost})`}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Bottom Action */}
        <div className="relative z-20 flex flex-col items-center justify-end w-full pb-24 pt-4 bg-gradient-to-t from-background-dark via-background-dark/95 to-transparent">
            <div className="mb-4 text-center">
                <h2 className="text-gold-light tracking-wide text-lg font-medium leading-tight">{t.path_enlightenment}</h2>
                <p className="text-white/40 text-sm mt-1">{t.reset_desc}</p>
            </div>
            
            <div className="px-6 w-full max-w-md">
                <button
                    onClick={() => {
                        performRebirth().catch(() => {
                            alert(language === 'zh' ? '转世失败。' : 'Rebirth failed.');
                        });
                    }}
                    className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#6d5440] via-primary to-[#6d5440] p-[1px] shadow-[0_0_25px_rgba(212,175,55,0.2)] transition-all hover:shadow-[0_0_40px_rgba(212,175,55,0.4)] hover:scale-[1.02] active:scale-[0.98]"
                >
                    <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)] opacity-0 group-hover:opacity-10 transition-opacity duration-500"></span>
                    <span className="relative flex h-full w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-primary/90 to-black/90 px-3 py-4 text-sm font-medium text-white backdrop-blur-3xl">
                        <span className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-gold animate-pulse text-2xl">all_inclusive</span>
                            <span className="text-2xl font-display font-bold text-gold-light tracking-wider">{t.enter_nirvana}</span>
                            <span className="material-symbols-outlined text-gold animate-pulse text-2xl">all_inclusive</span>
                        </span>
                        <span className="text-white/60 text-xs mt-1 font-sans">+50% {t.reset_multiplier}</span>
                    </span>
                </button>
            </div>
        </div>
    </div>
  );
};
