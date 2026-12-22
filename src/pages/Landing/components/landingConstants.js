import { Languages, MessagesSquare, Zap, Clock3, Globe2, Brain, ShieldCheck, SlidersHorizontal, BarChart3 } from 'lucide-react';

export const HERO_STATS = [
  { value: '100+', label: 'Languages', Icon: Languages },
  { value: '1000+', label: 'Topics', Icon: MessagesSquare },
  { value: '<1000ms', label: 'Latency', Icon: Zap },
  { value: '24/7', label: 'Available', Icon: Clock3 },
];

export const FEATURES = [
  { Icon: Globe2, title: 'Multi-Language Support', description: 'Speak naturally in 100+ languages with near-native voice quality and real-time translation.', gradient: 'from-blue-500 to-cyan-500' },
  { Icon: Brain, title: 'Deep Conversation AI', description: 'Intelligent, context-aware conversations that stay focused on your selected topic. Speak at any time to interrupt the AI—the conversation pauses and listens to you.', gradient: 'from-violet-500 to-purple-500' },
  { Icon: Zap, title: 'Lightning Fast', description: 'Ultra-low latency responses that keep up with your thoughts. If you are away, Sonexa offers gentle reminders before safely ending an inactive session.', gradient: 'from-orange-500 to-rose-500' },
  { Icon: ShieldCheck, title: 'Enterprise Security', description: 'Bank-grade encryption, data privacy, and compliance. Your conversations are always secure.', gradient: 'from-emerald-500 to-teal-500' },
  { Icon: SlidersHorizontal, title: 'Personalized Experience', description: 'Adapts to your speaking style, preferences, and learning goals for a truly tailored interaction.', note: 'Your first session is on us—one free trial per device. Create an account to continue with premium sessions.', gradient: 'from-pink-500 to-rose-500' },
  { Icon: BarChart3, title: 'Conversation Insights', description: 'Get detailed analytics on your communication skills, engagement, and language proficiency.', gradient: 'from-indigo-500 to-purple-500' },
];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer-not', label: 'Prefer not to say' },
];
