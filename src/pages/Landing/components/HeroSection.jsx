import { RefreshCw } from 'lucide-react';
import { memo } from 'react';
import { motion } from 'framer-motion';
import { HERO_STATS } from './landingConstants';

const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const HeroSection = memo(({
  user,
  images,
  imagesReady,
  currentImageIndex,
  onSlideChange,
  totalSessions,
  totalTalkTime,
  statsLoading,
  statsError,
  onRetryStats,
  silencePeriod,
}) => {
  const hasImages = imagesReady && images.length > 0;
  const activeImageIndex = Math.min(currentImageIndex, Math.max(images.length - 1, 0));

  return (
    <section className="voice-hero relative isolate flex items-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        {hasImages && images.map((image, index) => (
          <motion.div key={image} initial={false} animate={{ opacity: index === activeImageIndex ? 1 : 0 }}
            transition={{ duration: 1.15, ease: 'easeInOut' }}
            className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(' + image + ')' }} />
        ))}
      </div>
      <div aria-hidden="true" className="voice-light absolute inset-0" />
      <svg aria-hidden="true" viewBox="0 0 1440 540" preserveAspectRatio="none" className="voice-lines pointer-events-none absolute inset-x-0 w-full">
        <defs>
          <linearGradient id="voice-spectrum">
            <stop stopColor="#74eaff" />
            <stop offset=".24" stopColor="#8986ff" stopOpacity=".42" />
            <stop offset=".45" stopColor="#897eff" stopOpacity="0" />
            <stop offset=".55" stopColor="#897eff" stopOpacity="0" />
            <stop offset=".76" stopColor="#a08aff" stopOpacity=".5" />
            <stop offset="1" stopColor="#f0bcff" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#voice-spectrum)" strokeWidth="1.1">
          {Array.from({ length: 25 }, (_, i) => (
            <path key={i} d={`M-20 ${80 + i * 10} C170 ${10 + i * 24} 225 ${590 - i * 12} 490 294 S890 230 990 270 C1220 ${-110 + i * 12} 1230 ${590 - i * 19} 1460 ${370 - i * 10}`} />
          ))}
        </g>
      </svg>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }} className="mx-auto max-w-4xl text-center">
          <div className="mb-6 flex min-h-5 flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium tracking-wide text-white/70 sm:text-sm">
            {statsLoading ? (
              <span role="status" className="h-2 w-44 animate-pulse rounded-full bg-white/20">
                <span className="sr-only">Loading conversation statistics</span>
              </span>
            ) : statsError ? (
              <button
                type="button"
                onClick={onRetryStats}
                aria-label="Refresh conversation statistics"
                title="Refresh conversation statistics"
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
              >
                Live stats unavailable
                <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 motion-safe:transition-transform group-hover:rotate-45" />
              </button>
            ) : <>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />{totalSessions.toLocaleString()} conversations completed</span>
              {totalTalkTime !== '0s' && <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />{totalTalkTime} total talk time</span>}
            </>}
          </div>

          <h1 className="voice-title mb-6 text-white">
            Voice AI that feels<br />
            truly <em>human</em>
          </h1>
          <p className="mx-auto mb-9 max-w-xl text-pretty text-base leading-relaxed text-indigo-50/80 sm:text-lg">
            Speak naturally. Sonexa follows the conversation, picks up on emotion, and responds in <span className="font-semibold text-cyan-200">&lt;{silencePeriod}ms</span>.
          </p>

          <div className="mb-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => scrollToSection('start-session')} className="group relative w-full overflow-hidden rounded-full voice-primary px-8 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition-shadow hover:shadow-indigo-500/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:px-10 sm:text-base">
              <span className="relative z-10 flex items-center justify-center gap-2.5">{user ? 'Start Premium Session' : 'Start Free Trial'}<svg aria-hidden="true" className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg></span>
            </motion.button>
            <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => scrollToSection('features')} className="w-full rounded-full border border-white/20 px-8 py-3.5 text-sm font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:px-10 sm:text-base">Explore Features</motion.button>
          </div>

          <div className="voice-metrics mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-y-6 sm:grid-cols-4">
            {HERO_STATS.map((stat, index) => {
              const value = stat.label === 'Latency' ? `<${silencePeriod}ms` : stat.value;
              return <motion.div key={stat.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.06 }} className="text-center">
                <div className="flex items-center justify-center gap-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  <stat.Icon aria-hidden="true" className="h-5 w-5 text-indigo-200" strokeWidth={1.6} />{value}
                </div>
                <div className="mt-1 text-xs font-medium text-indigo-100/75">{stat.label}</div>
              </motion.div>;
            })}
          </div>

          {hasImages && images.length > 1 && <div className="mt-7 flex items-center justify-center gap-2" aria-label="Hero slides">
            {images.map((image, index) => <button key={`${image}-${index}`} type="button" onClick={() => onSlideChange(index)} aria-label={`Go to slide ${index + 1}`} aria-current={index === activeImageIndex ? 'true' : undefined} className={`rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${index === activeImageIndex ? 'h-2 w-8 bg-white' : 'h-2 w-2 bg-white/35 hover:bg-white/60'}`} />)}
          </div>}
        </motion.div>
      </div>

    </section>
  );
});

HeroSection.displayName = 'HeroSection';
export default HeroSection;
