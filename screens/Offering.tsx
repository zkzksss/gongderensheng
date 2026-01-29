import React, { useContext, useMemo, useState } from 'react';
import { GameContext } from '../App';
import { translations } from '../translations';

export const Offering: React.FC = () => {
  const { merit, offeringType, offeringEndsAt, purchaseOffering, performRelease, releaseCooldownUntil, language } = useContext(GameContext);
  const t = translations[language];
  const [showRelease, setShowRelease] = useState(false);
  const [releaseTarget, setReleaseTarget] = useState(12);
  const [releaseDone, setReleaseDone] = useState(0);
  const [releaseResult, setReleaseResult] = useState<'idle' | 'success' | 'fail'>('idle');

  const offerings = useMemo(() => ([
    { type: 'jasmine', name: t.jasmine_flower, bonus: 1.0, cost: 1000 },
    { type: 'lotus', name: t.sacred_lotus, bonus: 1.5, cost: 5000 },
    { type: 'mandala', name: t.mandala_flower, bonus: 2.0, cost: 15000 },
    { type: 'udumbara', name: t.udumbara_flower, bonus: 3.0, cost: 50000 },
  ]), [t]);

  const activeType = (() => {
    if (!offeringType || !offeringEndsAt) return null;
    const ends = new Date(offeringEndsAt);
    if (ends.getTime() <= Date.now()) return null;
    return offeringType;
  })();

  const releaseRemaining = (() => {
    if (!releaseCooldownUntil) return null;
    const ends = new Date(releaseCooldownUntil);
    const diff = ends.getTime() - Date.now();
    if (diff <= 0) return null;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  })();

  const startRelease = (taps: number) => {
    setReleaseTarget(taps);
    setReleaseDone(0);
    setReleaseResult('idle');
    setShowRelease(true);
  };

  const handleReleaseTap = () => {
    setReleaseDone(prev => {
      const next = prev + 1;
      if (next >= releaseTarget) {
        performRelease('carp')
          .then(() => setReleaseResult('success'))
          .catch(() => setReleaseResult('fail'));
      }
      return next;
    });
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 bg-[#1c1916] text-paper">
      {showRelease && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#2b2622] border border-[#493627] rounded-xl shadow-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sutra-yellow font-bold">{t.release_game_title}</h3>
              <button
                onClick={() => setShowRelease(false)}
                className="text-[#8D7F75] hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="text-sm text-[#b7aca4]">{t.release_taps_left}: {Math.max(0, releaseTarget - releaseDone)}</div>
              <button
                onClick={handleReleaseTap}
                className="w-full h-24 rounded-xl bg-sutra-yellow text-[#2b2622] font-bold text-lg active:scale-[0.98] transition-transform"
                disabled={releaseResult !== 'idle'}
              >
                {t.release_start}
              </button>
              {releaseResult === 'success' && (
                <div className="text-moss font-bold">{t.release_success}</div>
              )}
              {releaseResult === 'fail' && (
                <div className="text-red-400 font-bold">{t.release_fail}</div>
              )}
            </div>
          </div>
        </div>
      )}
        {/* Header */}
        <div className="sticky top-0 z-50 flex items-center bg-[#1c1916]/95 backdrop-blur-md p-4 pb-2 justify-between border-b border-[#3c352f]">
            <h2 className="text-paper text-xl font-medium italic leading-tight tracking-wide flex-1 text-center font-display">
                {t.offering_title}
            </h2>
            <div className="flex items-center justify-end gap-2 bg-[#2b2622] px-3 py-1.5 rounded-full border border-[#3c352f]">
                <span className="material-symbols-outlined text-moss" style={{ fontSize: '18px' }}>spa</span>
                <p className="text-paper text-sm font-bold leading-normal tracking-wide shrink-0 font-sans tabular-nums">{merit.toLocaleString()}</p>
            </div>
        </div>

      {/* Flower Offering Section */}
      <div className="flex flex-col pt-6">
        <div className="flex items-center justify-between px-5 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-cinnabar/80" style={{ fontSize: '20px' }}>local_florist</span>
            <h3 className="text-paper text-xl font-bold italic leading-tight tracking-wide font-display">{t.flower_offering}</h3>
          </div>
          <span className="text-xs text-[#b7aca4] font-sans uppercase tracking-widest opacity-60">{t.daily_ritual}</span>
        </div>

        <div className="flex flex-col gap-3 px-5 pb-6">
          {offerings.map(item => {
            const isActive = activeType === item.type;
            return (
              <div key={item.type} className="flex items-center justify-between bg-wood-dark/70 border border-[#3c352f] rounded-xl p-4 shadow-md">
                <div className="flex flex-col gap-1">
                  <p className="text-paper text-lg font-display font-bold">{item.name}</p>
                  <p className="text-xs text-[#b7aca4] font-sans">{t.auto_merit_bonus}: +{Math.round(item.bonus * 100)}%</p>
                  <p className="text-xs text-[#b7aca4] font-sans">{t.offering_duration}: 2 {t.offering_hours}</p>
                  <p className="text-xs text-[#b7aca4] font-sans">{t.cost}: {item.cost.toLocaleString()} {t.merit}</p>
                </div>
                <button
                  onClick={() => {
                    purchaseOffering(item.type).catch(() => {
                      alert(language === 'zh' ? '功德不足。' : 'Insufficient Merit.');
                    });
                  }}
                  className={`h-10 px-4 rounded-lg text-sm font-bold tracking-wide transition-colors ${isActive ? 'bg-sutra-yellow text-[#2b2622]' : 'bg-[#3c352f] text-paper hover:bg-[#4a413a]'}`}
                >
                  {isActive ? t.selected : t.offer_btn}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[#3c352f] to-transparent my-2 w-full"></div>

      {/* Release Life Section */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-moss" style={{ fontSize: '20px' }}>water_drop</span>
            <h3 className="text-paper text-xl font-bold italic leading-tight tracking-wide font-display">{t.release_life}</h3>
          </div>
        </div>

        <div className="relative w-full aspect-[4/5] sm:aspect-video px-4 pb-4">
          <div className="absolute inset-0 mx-4 mb-4 rounded-2xl overflow-hidden shadow-inner shadow-black/60 bg-[#151311]">
            <div className="w-full h-full bg-cover bg-bottom opacity-60 mix-blend-overlay" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAlJKt7UACV0urgGiQBktqhaYtNMqnLaernkFDiRxllMNQV5OqhoIPXBkLrb-Wb6QE7sbmp8kTfDLezb1A2HwnSN5M0MNJ8qdT9aOstwt58C0RGdxqVzZ7dXcTPIdXiH9DyiUXCDnh48OYp8RCDqyo6hcSW2JFQUr1PRwr5OAl_0XKXHbbs-mivC45xn_FMavilJpzkNTP_pAifpsM-Qa-fxv2popcpbKKYgjOFUYX6rkftNny0loOY3IKFk7iqkLRZwW0v6P0L6wut")' }}></div>
             <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-moss/5 rounded-full blur-3xl animate-pulse"></div>
          </div>

          <div className="relative h-full flex flex-col justify-end gap-3 z-10 p-3">
             {/* Card 1 */}
            <div className="glass-panel rounded-xl p-3 flex items-center gap-4 transition-transform hover:scale-[1.01]">
              <div className="relative size-16 shrink-0 rounded-lg overflow-hidden border border-[#3c352f]">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuC6fFNb0Kezk4hGmG49VlvFTLwZhJ4BXYHC9LYY8iUS_VzgzS0zVJL2pkHAxVzLJsjcNoCNG1HSMEmz42fR4sKZU13bwjC9Fxbsdi9rxk7gM8CaRTPKK948omBDQUONLc4e6ApqyqCqbxHRmluTKmY3Ij3uO77D2E3N1H4jODc3TJC4A3qY7aA0mmoKnan2NXcSktqL2SVh3PPnivTIih7aD420i9Yk0CrooqT-5qHYJaMKG5rZ4pbhEQeIAEm8K70-67dT6p2QPqQU")' }}></div>
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                  <svg className="size-10 -rotate-90" viewBox="0 0 36 36">
                    <path className="text-white/20" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
                    <path className="text-moss drop-shadow-[0_0_4px_rgba(107,142,35,0.8)]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="75, 100" strokeWidth="3"></path>
                  </svg>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-paper font-display font-bold text-lg leading-tight">{t.golden_carp}</h4>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="material-symbols-outlined text-moss animate-pulse" style={{ fontSize: '14px' }}>hourglass_top</span>
                  <p className="text-moss text-xs font-bold font-sans tracking-wide">{t.releasing} 04:30</p>
                </div>
              </div>
              <div className="px-3 py-1 bg-wood-dark/50 rounded text-[10px] text-paper/50 font-sans border border-[#3c352f]">{t.wait}</div>
            </div>

            {/* Card 2 */}
             <div className="glass-panel rounded-xl p-3 flex items-center gap-4 transition-transform hover:scale-[1.01]">
              <div className="size-16 shrink-0 rounded-lg overflow-hidden border border-[#3c352f] relative">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB-C7aPl9dXdDHQeqZJC0vFg_qeIQNKgba-wdkjz0mXODeny8kP1FQefgmZgtGOB-G2hzF3MYDAcP60OO5rzWGvZJAMAJnIry1fXdeoPtXWWJ-pTvUPak4h2pzPo2L_jJ4OyUwEVUQKpbNHHQ1ohnpbf9cdRgYMxtVMNdzHBpSzo7A9foeSfWxLalzm9VCsyQ48k_cApXMWg6xGVovrPuUUN7cyUpFxYIb01hTCqh9WqiBG5WTcgez9pn4j-dNr_Mv8MqUBYtByiD8k")' }}></div>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-paper font-display font-bold text-lg leading-tight">{t.white_deer}</h4>
                <p className="text-[#b7aca4] text-xs font-sans mt-1">{t.requires_compassion}</p>
              </div>
              <button
                onClick={() => {
                  if (releaseRemaining) {
                    alert(language === 'zh' ? '放生冷却中。' : 'Release on cooldown.');
                    return;
                  }
                  startRelease(5);
                }}
                className="flex flex-col items-center justify-center bg-moss/20 hover:bg-moss/30 border border-moss/40 rounded-lg px-4 py-2 transition-colors group"
              >
                <span className="text-paper text-xs font-bold font-sans tracking-wide">{t.help_now}</span>
                <span className="text-moss text-[10px] font-sans font-medium mt-0.5 group-hover:text-white transition-colors">
                  {releaseRemaining ? `${releaseRemaining}` : t.release_ready}
                </span>
              </button>
            </div>

            </div>
        </div>
      </div>
    </div>
  );
};
