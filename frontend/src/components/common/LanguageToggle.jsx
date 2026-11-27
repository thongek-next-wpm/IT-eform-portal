import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export default function LanguageToggle({ className = '' }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold shadow-2xs ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5 shrink-0" />
      <button
        type="button"
        onClick={() => setLang('th')}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
          lang === 'th'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        TH
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
          lang === 'en'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN
      </button>
    </div>
  );
}
