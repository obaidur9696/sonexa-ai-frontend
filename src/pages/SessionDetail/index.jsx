import './report.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { useSession } from '../../hooks/useSessions';
import Loader from '../../components/ui/Loader/Loader';
import Button from '../../components/ui/Button/Button';

// UI field names are intentionally fixed in English. Only AI-generated insight
// values (title, summary, feedback, levels, strengths, improvements) are localized.
const UI = {
  back: 'Back to sessions',
  notFound: 'Session not found',
  notFoundBody: 'This session may have been deleted or you may not have access to it.',
  returnHome: 'Return home',
  loading: 'Loading your session report…',
  completed: 'Completed',
  active: 'In progress',
  duration: 'Duration',
  words: 'Total words',
  messages: 'Total messages',
  language: 'Primary language',
  topic: 'Topic',
  summary: 'Session summary',
  overall: 'Overall performance',
  score: 'Score',
  skills: 'Skills at a glance',
  scoreGuide: 'Score guide',
  scoreRangesUnavailable: 'Score ranges are not available for this session.',
  communication: 'Communication',
  engagement: 'Engagement',
  grammar: 'Grammar',
  strengths: 'Strengths',
  improvements: 'Areas to improve',
  noInsights: 'Insights are not available yet',
  noInsightsBody: 'There was not enough conversation content in this session to generate a meaningful communication report.',
  conversation: 'Conversation messages',
  showConversation: 'Show messages',
  hideConversation: 'Hide messages',
  user: 'User',
  assistant: 'Assistant',
  conversationEnd: 'End of conversation',
  sessionDetails: 'Session details',
  sessionId: 'Session ID',
  copy: 'Copy session ID',
  noData: 'Not enough data',
  userShare: 'User messages',
  assistantShare: 'Assistant messages',
  messageBalance: 'Message balance',
  languagesUsed: 'Languages used',
  ended: 'Ended',
  minute: 'min',
  second: 'sec',
  general: 'General conversation'
};

const Icon = ({ name, className = 'w-4 h-4' }) => {
  const paths = {
    arrowLeft: <path d="M19 12H5m7 7-7-7 7-7" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    message: <path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.7 9.7 0 0 1-4-.9L3 21l1.6-4.4A8.1 8.1 0 0 1 3 12a8.4 8.4 0 0 1 9-8.5 8.4 8.4 0 0 1 9 8Z" />,
    document: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
    language: <><path d="M5 8l6 6M4 14l6-6 2-2M2 5h12M7 2h1M13 20l4-9 4 9m-7-3h6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    sparkles: <><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5L12 3ZM5 16l-.7 2.3L2 19l2.3.7L5 22l.7-2.3L8 19l-2.3-.7L5 16Zm14-1-.9 2.1L16 18l2.1.9L19 21l.9-2.1L22 18l-2.1-.9L19 15Z" /></>,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    bot: <><rect x="4" y="7" width="16" height="12" rx="3" /><path d="M12 3v4M8 12h.01M16 12h.01M8 16h8" /></>,
    trendingUp: <><path d="M3 17l5-5 4 4 8-8" /><path d="M19 8h-4m4 0v4" /></>,
    barChart: <><path d="M4 20h16M6 16v4M12 12v8M18 8v12" /></>
  };

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

const getMessageWordCount = (messages = []) => messages.reduce(
  (total, message) => total + (message.text?.trim().split(/\s+/).filter(Boolean).length || 0),
  0
);

const formatDate = (date, locale) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
};

const formatTime = (date, locale) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
};

const formatDuration = (seconds, locale, t) => {
  const safeSeconds = Number(seconds) || 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  const number = new Intl.NumberFormat(locale);

  if (minutes === 0) {
    return `${number.format(remainingSeconds)} ${t.second}`;
  } else if (remainingSeconds === 0) {
    return `${number.format(minutes)} ${t.minute}`;
  } else {
    return `${number.format(minutes)} ${t.minute} ${number.format(remainingSeconds)} ${t.second}`;
  }
};

const MetricCard = ({ icon, label, value, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.35 }}
    className="report-metric"
  >
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-100">
      <Icon name={icon} />{label}
    </span>
    <p className="mt-1 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</p>
  </motion.div>
);

const ScoreRing = ({ score, label, level, scoreLabel }) => {
  const reduced = useReducedMotion();
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  const circumference = 2 * Math.PI * 42;
  const dashOffset = circumference - (safeScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center text-center my-auto justify-center">
      <div className="report-dial relative h-40 w-40 shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" role="img" aria-label={`${label}: ${safeScore}`}>
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-100 dark:text-white/10" />
          <motion.circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={reduced ? false : { strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: dashOffset }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold tracking-tight tabular-nums text-gray-900 dark:text-white">{safeScore}</span>
          <span className="text-[0.58rem] uppercase tracking-wider text-gray-400">{scoreLabel} / 100</span>
        </div>
      </div>
      <p className="empty:hidden mt-4 rounded-full bg-indigo-500/10 px-4 py-1 text-sm text-indigo-700 dark:text-indigo-200 font-semibold" dir="auto">{level}</p>
    </div>
  );
};

const normalizeScoreRanges = (ranges) => (
  Array.isArray(ranges)
    ? ranges
      .filter((range) => Number.isFinite(Number(range?.minScore)) && Number.isFinite(Number(range?.maxScore)))
      .map((range) => ({ ...range, minScore: Number(range.minScore), maxScore: Number(range.maxScore) }))
      .filter((range) => range.minScore <= range.maxScore)
      .sort((left, right) => left.minScore - right.minScore)
    : []
);

const ScoreGuide = ({ ranges, t }) => (
  <div className="mt-6 border-t border-gray-100 pt-5 dark:border-white/10">
    <div className="mb-3 flex items-center gap-2">
      <span className="h-6 w-6 rounded-lg bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300 flex items-center justify-center">
        <Icon name="barChart" className="h-3.5 w-3.5" />
      </span>
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">{t.scoreGuide}</h3>
    </div>
    {ranges.length ? (
      <div className="report-ranges grid gap-2">
        {ranges.map((range) => (
          <div key={`${range.minScore}-${range.maxScore}-${range.level}`} className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-2.5 py-2 text-center dark:border-indigo-400/15 dark:bg-indigo-500/8">
            <p className="text-xs font-bold text-gray-800 dark:text-gray-100" dir="auto">{range.level}</p>
            <p className="mt-0.5 font-mono text-[0.65rem] font-semibold text-indigo-600 dark:text-indigo-300">{range.minScore}–{range.maxScore}</p>
          </div>
        ))}
      </div>
    ) : (
      <p className="rounded-xl bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-500 dark:bg-white/[0.04] dark:text-gray-400">{t.scoreRangesUnavailable}</p>
    )}
  </div>
);

const SkillChart = ({ axes }) => {
  const reduced = useReducedMotion();
  return (
    <div className="space-y-6">
      {axes.map((axis, index) => {
        const score = Math.min(100, Math.max(0, Number(axis.score)));
        return (
          <div key={axis.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{axis.label}</h3>
              <span className="text-sm font-semibold tabular-nums text-gray-500 dark:text-gray-400">
                <strong className="text-lg tracking-tight text-gray-900 dark:text-white">{score}</strong> / 100
              </span>
            </div>
            <div aria-hidden="true" className="report-track my-2.5">
              <motion.div
                className="report-fill"
                style={{ width: score + '%' }}
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.85, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            {axis.level && <p dir="auto" className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{axis.level}</p>}
            {axis.feedback && <p dir="auto" className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{axis.feedback}</p>}
          </div>
        );
      })}
    </div>
  );
};

const MessageBalance = ({ userMessages, assistantMessages, t }) => {
  const total = userMessages + assistantMessages;
  if (!total) return <p className="text-sm text-gray-500 dark:text-gray-400">{t.noData}</p>;
  const userPercent = Math.round(userMessages / total * 100);

  return (
    <div className="my-auto">
      <div className="flex justify-between gap-3">
        {[t.user, t.assistant].map((label, index) => (
          <div key={label} className={index ? 'text-right' : ''}>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-300">{label}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-gray-900 dark:text-white">
              {index ? 100 - userPercent : userPercent}%
            </p>
          </div>
        ))}
      </div>
      <motion.div aria-hidden="true" className="my-4 flex h-3 overflow-hidden rounded-full bg-teal-400"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
        <div className="bg-indigo-500" style={{ width: userMessages / total * 100 + '%' }} />
      </motion.div>
      <div className="flex justify-between gap-3 text-xs font-medium text-gray-600 dark:text-gray-300">
        <span><i className="mr-1 inline-block size-2 rounded-full bg-indigo-500" /> {userMessages} {userMessages === 1 ? 'message' : 'messages'}</span>
        <span>{assistantMessages} {assistantMessages === 1 ? 'message' : 'messages'} <i className="ml-1 inline-block size-2 rounded-full bg-teal-400" /></span>
      </div>
    </div>
  );
};

const DashboardCard = ({ icon, title, tone = 'indigo', children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
  >
    <div className={`card-md flex flex-col p-5 sm:p-6 h-full ${className}`}>
      <div className="flex items-center gap-2.5 mb-5">
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone === 'purple' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-300' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'}`}>
          <Icon name={icon} />
        </span>
        <h2 className="text-base font-bold text-gray-900 dark:text-white">{title}</h2>
      </div>
      {children}
    </div>
  </motion.div>
);

const FeedbackList = ({ title, icon, items, emptyText, tone = 'indigo' }) => (
  <div className="card-md p-5 sm:p-6 h-full">
    <div className="flex items-center gap-2.5 mb-5">
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone === 'emerald' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'}`}>
        <Icon name={icon} />
      </span>
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{title}</h2>
    </div>
    {items.length ? (
      <ul className="space-y-3">
        {items.map((item, index) => (
          <motion.li
            key={`${item}-${index}`}
            className="report-point flex gap-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300"
            dir="auto"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${tone === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
            <span>{item}</span>
          </motion.li>
        ))}
      </ul>
    ) : (
      <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{emptyText}</p>
    )}
  </div>
);

const MessageBubble = ({ message, index, t, locale }) => {
  const isUser = String(message.sender).toLowerCase() === 'user';
  const senderLabel = isUser ? t.user : t.assistant;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.4), duration: 0.28 }}
      className={`flex items-end gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <span className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${isUser ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white' : 'bg-gray-800 dark:bg-gray-700 text-white'}`}>
        <Icon name={isUser ? 'user' : 'bot'} className="w-4 h-4" />
      </span>
      <div className={`group max-w-[82%] sm:max-w-[72%] ${isUser ? 'text-right' : ''}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${isUser ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-sm' : 'surface-2 text-gray-800 dark:text-gray-100 rounded-bl-sm'}`}>
          <p className="whitespace-pre-wrap text-start" dir="auto">{message.text}</p>
          <div className={`mt-2 flex items-center gap-2 text-[0.62rem] ${isUser ? 'text-white/65 justify-end' : 'text-gray-400 dark:text-gray-500'}`}>
            <span>{senderLabel}</span>
            <span>•</span>
            <time>{formatTime(message.timestamp, locale)}</time>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(message.text)}
          className="mt-1.5 inline-flex items-center gap-1 text-[0.65rem] text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
          aria-label="Copy message"
        >
          <Icon name="copy" className="w-3 h-3" />
        </button>
      </div>
    </motion.article>
  );
};

// ── Copy Button with Check Animation ──
const CopyButton = ({ textToCopy }) => {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(resetTimerRef.current), []);

  const handleCopy = () => {
    if (textToCopy) {
      navigator.clipboard?.writeText(textToCopy);
      setCopied(true);
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 shrink-0 transition-colors duration-200 cursor-pointer"
      aria-label={UI.copy}
    >
      <Icon name={copied ? 'check' : 'copy'} className="w-3.5 h-3.5" />
    </button>
  );
};

const SessionDetail = () => {
  const reduced = useReducedMotion();
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { session, isLoading, error } = useSession(sessionId);
  const [conversationOpen, setConversationOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const conversationRef = useRef(null);
  const report = session?.insights;
  const insightReady = report?.analysisStatus?.completed === true;
  const languageCode = String(report?.languages?.primary || session?.preferences?.language || 'en').toLowerCase();
  const t = UI;
  const locale = languageCode;

  useEffect(() => {
    if (!conversationOpen || !session?.messages?.length) return undefined;
    const timer = window.setTimeout(() => conversationRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 80);
    return () => window.clearTimeout(timer);
  }, [conversationOpen, session?.messages?.length, reduced]);

  const conversationMetrics = useMemo(() => {
    const messages = session?.messages || [];
    const totalMessages = session?.totalMessages ?? messages.length;
    const totalWords = session?.totalWords ?? getMessageWordCount(messages);
    const userMessages = messages.filter((message) => String(message.sender).toLowerCase() === 'user').length;

    return {
      totalMessages,
      totalWords,
      userMessages,
      assistantMessages: Math.max(0, messages.length - userMessages),
      duration: session?.totalTalkTimeSeconds ?? session?.duration ?? 0
    };
  }, [session]);

  if (isLoading) {
    return (
      <div className="min-h-screen page-gradient flex items-center justify-center px-4">
        <div className="text-center">
          <Loader size="lg" />
          <p className="text-body mt-4">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen page-gradient flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-sm">
          <span className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            <Icon name="message" className="w-7 h-7" />
          </span>
          <h1 className="text-heading-2 mb-2">{t.notFound}</h1>
          <p className="text-body mb-6">{t.notFoundBody}</p>
          <Button onClick={() => navigate('/')}>{t.returnHome}</Button>
        </motion.div>
      </div>
    );
  }

  // ✅ Use session.title directly from API
  const displayTitle = session.title || session.preferences?.topic || t.general;

  const detectedLanguages = [
    ...(report?.languages?.primary ? [report.languages.primary] : [session.preferences?.language || 'en']),
    ...(report?.languages?.detected || [])
  ].filter((language, index, array) => language && array.indexOf(language) === index);

  const skillAxes = [
    { label: t.communication, ...report?.communicationSkill },
    { label: t.engagement, ...report?.engagement },
    { label: t.grammar, ...report?.grammar }
  ].filter((item) => item.status && Number.isFinite(Number(item.score)));
  const scoreRanges = normalizeScoreRanges(report?.scoreRanges);

  const strengths = report?.strengths?.status ? (report.strengths.items || []) : [];
  const improvements = report?.improvements?.status ? (report.improvements.items || []) : [];
  const overall = report?.overallConversation;
  const sessionStatus = session.status === 'ended' ? t.completed : t.active;

  return (
    <MotionConfig reducedMotion="user" transition={reduced ? { duration: 0 } : undefined}>
      <div className="session-report min-h-screen px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div key={sessionId} className="mx-auto max-w-6xl">
        <motion.header initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-gray-500 transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-gray-400 dark:hover:text-indigo-300"
          >
            <Icon name="arrowLeft" className="w-4 h-4" />
            {t.back}
          </button>
          <button
            type="button"
            aria-controls="session-conversation"
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-500/20 dark:text-indigo-200"
            onClick={() => conversationOpen
              ? conversationRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
              : setConversationOpen(true)}
          >
            <Icon name="message" /> View transcript
          </button>
        </motion.header>

        {/* Hero: everything a person needs at first glance, shown exactly once. */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.4 }} className="report-cover mb-5">
          <svg aria-hidden="true" viewBox="0 0 360 120" className="report-wave">
            {Array.from({ length: 60 }, (_, i) => {
              const amplitude = 3 + 46 * Math.sin(i / 19) ** 2 * (0.55 + 0.45 * Math.cos(i * 0.79));
              return <path key={i} d={`M${i * 6 + 3} ${60 - amplitude} v${amplitude * 2}`} />;
            })}
          </svg>
          <div className="relative p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${session.status === 'ended' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-indigo-400/20 text-indigo-100'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${session.status === 'ended' ? 'bg-emerald-500' : 'bg-indigo-500 animate-pulse'}`} />
                {sessionStatus}
              </span>
              <span className="text-xs text-indigo-100 flex items-center gap-1.5">
                <Icon name="calendar" className="w-3.5 h-3.5" />
                {formatDate(session.createdAt, locale)}
              </span>
            </div>
            {/* ✅ Only ONE title - no duplicate */}
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance break-words sm:max-w-[72%]" dir="auto">{displayTitle}</h1>

            <div className="report-metrics grid grid-cols-2 md:grid-cols-4 mt-6 sm:mt-8">
              <MetricCard icon="clock" label={t.duration} value={formatDuration(conversationMetrics.duration, locale, t)} delay={0.1} />
              <MetricCard icon="document" label={t.words} value={new Intl.NumberFormat(locale).format(conversationMetrics.totalWords)} delay={0.15} />
              <MetricCard icon="message" label={t.messages} value={new Intl.NumberFormat(locale).format(conversationMetrics.totalMessages)} delay={0.2} />
              <MetricCard icon="language" label={t.language} value={languageCode.toUpperCase()} delay={0.25} />
            </div>
          </div>
        </motion.section>

        {insightReady ? (
          <>
            {/* Executive summary — the one place the narrative text lives. */}
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="card-md p-5 sm:p-7 mb-5 relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-[0.07] pointer-events-none" style={{ background: 'var(--grad-brand)' }} />
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-9 h-9 rounded-xl bg-indigo-500/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                  <Icon name="sparkles" />
                </span>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">{t.summary}</h2>
              </div>
              <p className="text-sm sm:text-[0.94rem] leading-7 text-gray-700 dark:text-gray-300 relative" dir="auto">
                {report?.summary?.status ? report.summary.value : t.noData}
              </p>
            </motion.section>

            {/* The dashboard: three distinct visualizations, none repeating the same data. */}
            <section className="grid xl:grid-cols-[1.65fr_1fr] gap-5 mb-5">
              <DashboardCard icon="activity" title={t.skills} delay={0.15}>
                {skillAxes.length ? <SkillChart axes={skillAxes} /> : <p className="text-sm text-gray-500 dark:text-gray-400 py-10 text-center">{t.noData}</p>}
                <ScoreGuide ranges={scoreRanges} t={t} />
              </DashboardCard>

              <div className="grid sm:grid-cols-2 xl:grid-cols-1 gap-5">
                <DashboardCard icon="sparkles" title={t.overall} tone="purple" delay={0.2}>
                  {overall?.status && Number.isFinite(Number(overall.score)) ? (
                    <ScoreRing score={overall.score} label={t.overall} level={overall.level} scoreLabel={t.score} />
                  ) : (
                    <div className="flex-1 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 py-8">
                      {t.noData}
                    </div>
                  )}
                </DashboardCard>

                <DashboardCard icon="message" title={t.messageBalance} delay={0.25}>
                  <MessageBalance userMessages={conversationMetrics.userMessages} assistantMessages={conversationMetrics.assistantMessages} t={t} />
                </DashboardCard>
              </div>
            </section>

            <section className="grid xl:grid-cols-2 gap-5 mb-5">
              <FeedbackList title={t.strengths} icon="check" items={strengths} emptyText={t.noData} tone="emerald" />
              <FeedbackList title={t.improvements} icon="sparkles" items={improvements} emptyText={t.noData} />
            </section>
          </>
        ) : (
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card-md p-6 sm:p-8 mb-5">
            <div className="max-w-2xl mx-auto text-center">
              <span className="mx-auto mb-4 w-12 h-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                <Icon name="sparkles" className="w-6 h-6" />
              </span>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t.noInsights}</h2>
              <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">{t.noInsightsBody}</p>
            </div>
          </motion.section>
        )}

        <section ref={conversationRef} className="card-md overflow-hidden mb-5">
          <button
            type="button"
            onClick={() => setConversationOpen((open) => !open)}
            aria-expanded={conversationOpen}
            aria-controls="session-conversation"
            className="w-full p-5 sm:px-6 sm:py-5 flex items-center justify-between gap-4 text-left transition-colors hover:bg-gray-50/70 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-500 dark:hover:bg-white/[0.02]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Icon name="message" />
              </span>
              <span>
                <span className="block text-base font-bold text-gray-900 dark:text-white">{t.conversation}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">{conversationMetrics.totalMessages} {t.messages}</span>
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-300 shrink-0 cursor-pointer">
              <span className="hidden sm:inline">{conversationOpen ? t.hideConversation : t.showConversation}</span>
              <Icon name="chevronDown" className={`w-4 h-4 transition-transform ${conversationOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {conversationOpen && (
              <motion.div id="session-conversation" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.28 }} className="overflow-hidden">
                <div className="report-thread border-t border-gray-100 dark:border-white/10 px-5 py-6 sm:px-7 space-y-5">
                  {session.messages?.map((message, index) => (
                    <MessageBubble key={`${message.timestamp}-${index}`} message={message} index={index} t={t} locale={locale} />
                  ))}
                  <div className="flex items-center justify-center gap-2 pt-2 text-xs text-gray-400 dark:text-gray-500">
                    <Icon name="check" className="w-3.5 h-3.5 text-emerald-500" />
                    {t.conversationEnd}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Everything below is metadata not already shown above: end time, full language list, session id. */}
        <section className="mb-3">
          <button type="button" onClick={() => setDetailsOpen((open) => !open)} aria-expanded={detailsOpen} aria-controls="session-metadata" className="w-full flex items-center justify-between gap-4 rounded-lg py-3 text-sm text-gray-500 transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-gray-400 dark:hover:text-indigo-300">
            <span className="font-medium">{t.sessionDetails}</span>
            <Icon name="chevronDown" className={`w-4 h-4 transition-transform ${detailsOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div id="session-metadata" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden">
                <div className="surface-2 rounded-2xl p-4 sm:p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t.ended}</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100 break-words">{formatDate(session.endedAt, locale)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">{t.languagesUsed}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {detectedLanguages.map((language) => (
                        <span key={language} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-white/5 text-xs font-medium text-gray-700 dark:text-gray-200">
                          <Icon name="language" className="w-3 h-3 text-indigo-500" />
                          {language}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t.sessionId}</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-gray-700 dark:text-gray-300 break-all">{session.id || session.sessionId}</code>
                      {/* ✅ Copy Button with check animation */}
                      <CopyButton textToCopy={session.id || session.sessionId || ''} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        </div>
      </div>
    </MotionConfig>
  );
};

export default SessionDetail;
