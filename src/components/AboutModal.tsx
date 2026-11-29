import React from 'react';
import { Language } from '../types/cleanAir';
import { Info, ShieldAlert, Wind, X } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;
  const isHi = language === 'hi';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-teal-600" />
            <h2 id="about-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {isHi ? 'यह ऐप आपकी मदद कैसे करता है?' : 'How Clean Air Coach Helps You'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <p>
            {isHi
              ? 'क्लीन एयर कोच (Clean Air Coach) भारत के परिवारों, बच्चों और बुजुर्गों को सर्दियों के धुएं और हवा के प्रदूषण से बचाने के लिए आसान, रोजमर्रा के उपाय बताता है।'
              : 'Clean Air Coach gives simple, practical steps to protect your family, children, and elders from winter smog and dirty air.'}
          </p>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-teal-600 shrink-0" />
              <span>
                {isHi ? 'आसान भाषा और अनुमान' : 'Simple Numbers & Honest Estimates'}
              </span>
            </div>
            <p>
              {isHi
                ? 'इस ऐप में बताए गए सभी प्रतिशत (%) और बचत के आंकड़े एक सरल अनुमान हैं ताकि आप समझ सकें कि कौन सा उपाय सबसे ज्यादा फायदेमंद है। वास्तविक असर आपके कमरे के आकार और बाहरी मौसम पर निर्भर करता है।'
                : 'All percentages and numbers shown are approximate estimates so you can easily see which steps help the most. Actual results depend on your room size, windows, and daily weather.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-900 dark:text-red-200 space-y-1">
            <div className="font-bold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
              <span>{isHi ? 'डॉक्टर की सलाह का विकल्प नहीं' : 'Not a Substitute for a Doctor'}</span>
            </div>
            <p>
              {isHi
                ? 'यह ऐप केवल सामान्य घरेलू मार्गदर्शन देता है, डॉक्टरी इलाज नहीं। यदि किसी को सांस लेने में तकलीफ, घरघराहट या सीने में दर्द हो, तो तुरंत डॉक्टर से संपर्क करें।'
                : 'This app provides general home guidance, not medical treatment. If anyone has difficulty breathing, wheezing, or chest pain, please consult a doctor immediately.'}
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold cursor-pointer min-h-[44px]"
          >
            {isHi ? 'ठीक है, समझ गया' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
