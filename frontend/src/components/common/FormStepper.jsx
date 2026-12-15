import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function FormStepperBar({
  steps = [],
  currentStep = 1,
  onStepClick = () => {},
}) {
  return (
    <div className="no-print mb-5 bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4">
      <div className="flex items-center justify-between max-w-xl mx-auto">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          const isActive = currentStep === s.id;
          const isCompleted = currentStep > s.id;
          return (
            <React.Fragment key={s.id}>
              <button
                type="button"
                onClick={() => onStepClick(s.id)}
                className="flex items-center gap-2 group cursor-pointer text-left"
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 shadow-xs'
                      : isCompleted
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white border border-slate-300 text-slate-500 group-hover:border-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : Icon ? <Icon className="w-3.5 h-3.5" /> : s.id}
                </div>
                <div className="hidden sm:block">
                  <div className={`text-xs font-bold leading-tight ${isActive ? 'text-emerald-700' : 'text-slate-700'}`}>
                    {s.title}
                  </div>
                  {s.desc && <div className="text-[10px] text-slate-400">{s.desc}</div>}
                </div>
              </button>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                    currentStep > idx + 1 ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export function FormStepperNav({
  currentStep = 1,
  totalSteps = 3,
  onPrev = () => {},
  onNext = () => {},
  nextLabel = '',
}) {
  const { t } = useLanguage();
  return (
    <div className="no-print mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onPrev}
        disabled={currentStep === 1}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        {t('common.back')}
      </button>

      <div className="text-[11px] text-slate-500 font-medium">
        {t('modals.stepper.stepLabel')} {currentStep} {t('modals.stepper.ofLabel')} {totalSteps}
      </div>

      {currentStep < totalSteps ? (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
        >
          {nextLabel ? `${t('modals.stepper.nextPrefix')} ${nextLabel}` : t('modals.stepper.next')}
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
          <Check className="w-4 h-4" /> {t('modals.stepper.readyToSubmit')}
        </div>
      )}
    </div>
  );
}
