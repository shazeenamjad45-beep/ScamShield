import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  MessageSquareText,
  Image as ImageIcon,
  Mic,
  Link2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  return (
    <section className="h-[calc(100vh-65px)] flex items-center justify-center bg-gradient-to-b from-[#F2FBF7] via-white to-[#F2FBF7]/50 px-4 animate-fade-up overflow-hidden">
      <div className="max-w-2xl w-full text-center flex flex-col items-center">
        {/* Clean Brand Emblem */}
        <div className="w-16 h-16 rounded-2xl bg-[#059669] flex items-center justify-center shadow-lg shadow-[#059669]/25 mb-6">
          <ShieldCheck className="w-9 h-9 text-white" />
        </div>

        {/* Project Name */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#1E293B]">
          Scam<span className="text-[#059669]">Shield</span>
        </h1>

        {/* Simple One-Line Tagline */}
        <p className="mt-4 text-base sm:text-lg text-[#1E293B]/70 max-w-lg leading-relaxed">
          Check suspicious messages, screenshots, voice calls, and links in seconds.
        </p>

        {/* Primary GET STARTED CTA */}
        <button
          type="button"
          onClick={() => navigate(user ? '/scan' : '/login')}
          className="mt-8 inline-flex items-center gap-2.5 px-9 py-4 rounded-2xl bg-[#059669] hover:bg-[#10B981] text-white font-bold text-base tracking-wide shadow-lg shadow-[#059669]/25 hover:shadow-xl hover:shadow-[#10B981]/30 transition-all duration-200 cursor-pointer"
        >
          GET STARTED
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Compact Capability Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
          {[
            { icon: MessageSquareText, label: 'Text & SMS' },
            { icon: ImageIcon, label: 'Screenshots' },
            { icon: Mic, label: 'Voice Calls' },
            { icon: Link2, label: 'Website Links' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#059669]/15 text-xs font-semibold text-[#1E293B]/75 shadow-2xs"
              >
                <Icon className="w-3.5 h-3.5 text-[#059669]" />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
};
