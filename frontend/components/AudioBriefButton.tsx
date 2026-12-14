'use client';

import { useEffect, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

export default function AudioBriefButton({
  text,
  label = 'Listen Briefing',
}: {
  text: string;
  label?: string;
}) {
  const { language } = useDistrictFilter();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function toggleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text.slice(0, 1800));
    utter.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utter.rate = 0.98;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  }

  return (
    <button type="button" onClick={toggleSpeak} className="ap-btn no-print" title="Audio Text-to-Speech Briefing">
      <span>{speaking ? '■ Stop Audio' : `🔊 ${label}`}</span>
    </button>
  );
}
