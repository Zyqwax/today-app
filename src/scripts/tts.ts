let activeBtn: HTMLButtonElement | null = null;

function setBtnState(btn: HTMLButtonElement, speaking: boolean) {
  btn.classList.toggle('is-active', speaking);
  btn.setAttribute('aria-pressed', speaking ? 'true' : 'false');
  const label = btn.querySelector<HTMLElement>('[data-tts-label]');
  if (label) {
    label.textContent = speaking
      ? btn.dataset.stopLabel ?? 'Stop'
      : btn.dataset.listenLabel ?? 'Listen';
  }
}

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const normalized = lang.toLowerCase();
  const prefix = normalized.split('-')[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === normalized) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
    null
  );
}

export function speakText(btn: HTMLButtonElement, text: string, lang: string) {
  if (!('speechSynthesis' in window)) return;

  const wasSame = activeBtn === btn && window.speechSynthesis.speaking;
  window.speechSynthesis.cancel();
  if (activeBtn) {
    setBtnState(activeBtn, false);
    activeBtn = null;
  }

  if (wasSame) return;

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  const voice = pickVoice(lang);
  if (voice) utter.voice = voice;
  utter.rate = 0.96;

  activeBtn = btn;
  setBtnState(btn, true);

  const reset = () => {
    if (activeBtn === btn) {
      setBtnState(btn, false);
      activeBtn = null;
    }
  };
  utter.onend = reset;
  utter.onerror = reset;

  window.speechSynthesis.speak(utter);
}
