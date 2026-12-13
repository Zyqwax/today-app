export function initQuiz(root: HTMLElement) {
  const date = root.dataset.date ?? '';
  const locale = root.dataset.locale ?? '';
  const correctIndex = Number(root.dataset.correctIndex ?? 0);
  const msgCorrect = root.dataset.msgCorrect ?? 'Correct';
  const msgIncorrect = root.dataset.msgIncorrect ?? 'Not quite';

  const streakKey = `today:quiz:streak:v1:${locale}`;
  const dayKey = `today:quiz:day:v1:${date}:${locale}`;

  const optionBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-quiz-option]'));
  const feedbackEl = root.querySelector<HTMLElement>('[data-quiz-feedback]');
  const statusEl = root.querySelector<HTMLElement>('[data-quiz-status]');
  const streakEl = root.querySelector<HTMLElement>('[data-quiz-streak]');
  const bestEl = root.querySelector<HTMLElement>('[data-quiz-best]');

  interface StreakData {
    current: number;
    best: number;
    lastDate: string | null;
  }

  function loadStreak(): StreakData {
    try {
      const raw = localStorage.getItem(streakKey);
      if (raw) return JSON.parse(raw) as StreakData;
    } catch {}
    return { current: 0, best: 0, lastDate: null };
  }

  function saveStreak(data: StreakData) {
    try {
      localStorage.setItem(streakKey, JSON.stringify(data));
    } catch {}
  }

  function renderStreak() {
    const s = loadStreak();
    if (streakEl) streakEl.textContent = String(s.current);
    if (bestEl) bestEl.textContent = String(s.best);
  }

  function applySelection(chosenIdx: number, updateStreakNow: boolean) {
    const isCorrect = chosenIdx === correctIndex;
    optionBtns.forEach((btn, idx) => {
      btn.disabled = true;
      btn.classList.remove('is-selected', 'is-correct', 'is-wrong');
      if (idx === correctIndex) {
        btn.classList.add('is-correct');
      } else if (idx === chosenIdx && !isCorrect) {
        btn.classList.add('is-wrong');
      }
    });

    if (statusEl) {
      statusEl.textContent = isCorrect ? msgCorrect : msgIncorrect;
      statusEl.className = `quiz-status ${isCorrect ? 'is-ok' : 'is-err'}`;
    }
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.classList.add('is-open');
    }

    if (updateStreakNow) {
      const s = loadStreak();
      if (s.lastDate !== date) {
        if (isCorrect) {
          const isConsecutive = (() => {
            if (!s.lastDate) return false;
            const prevMs = Date.parse(`${s.lastDate}T12:00:00Z`);
            const currMs = Date.parse(`${date}T12:00:00Z`);
            return Math.round((currMs - prevMs) / 86_400_000) === 1;
          })();
          s.current = isConsecutive ? s.current + 1 : 1;
          if (s.current > s.best) s.best = s.current;
        } else {
          s.current = 0;
        }
        s.lastDate = date;
        saveStreak(s);
      }
      try {
        localStorage.setItem(dayKey, JSON.stringify({ chosenIdx }));
      } catch {}
      renderStreak();
      window.dispatchEvent(new CustomEvent('almanac:progress'));
    }
  }

  renderStreak();

  try {
    const saved = localStorage.getItem(dayKey);
    if (saved) {
      const parsed = JSON.parse(saved) as { chosenIdx: number };
      if (typeof parsed.chosenIdx === 'number') {
        applySelection(parsed.chosenIdx, false);
      }
    }
  } catch {}

  optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.quizOption ?? -1);
      if (idx >= 0) applySelection(idx, true);
    });
  });
}
