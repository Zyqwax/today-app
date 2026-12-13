export function initWordGame(root: HTMLElement) {
  const answer = root.dataset.answer ?? '';
  const date = root.dataset.date ?? '';
  const locale = root.dataset.locale ?? 'en-US';
  const msgNotEnough = root.dataset.msgNotEnough ?? 'Enter 5 letters';
  const msgWon = root.dataset.msgWon ?? 'Solved';
  const msgLost = root.dataset.msgLost ?? 'Answer';
  const msgCopy = root.dataset.msgCopy ?? 'Copy grid';
  const msgCopied = root.dataset.msgCopied ?? 'Copied';

  const storageKey = `today:wordgame:v1:${date}:${locale}`;
  const isTr = locale === 'tr-TR';

  const gridEl = root.querySelector<HTMLElement>('[data-wg-grid]');
  const statusEl = root.querySelector<HTMLElement>('[data-wg-status]');
  const hintBtn = root.querySelector<HTMLButtonElement>('[data-wg-hint-btn]');
  const hintBox = root.querySelector<HTMLElement>('[data-wg-hint-box]');
  const copyBtn = root.querySelector<HTMLButtonElement>('[data-wg-copy-btn]');
  const keys = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wg-key]'));

  if (!gridEl || !answer) return;

  const MAX_ROWS = 6;
  const WORD_LEN = 5;

  interface SavedState {
    guesses: string[];
    status: 'playing' | 'won' | 'lost';
  }

  let guesses: string[] = [];
  let current = '';
  let gameStatus: 'playing' | 'won' | 'lost' = 'playing';

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (Array.isArray(parsed.guesses)) {
        guesses = parsed.guesses.slice(0, MAX_ROWS);
        gameStatus = parsed.status ?? 'playing';
      }
    }
  } catch {}

  function toUpper(ch: string): string {
    return isTr ? ch.toLocaleUpperCase('tr-TR') : ch.toUpperCase();
  }

  function isValidLetter(ch: string): boolean {
    const up = toUpper(ch);
    if (isTr) {
      return /^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]$/.test(up);
    }
    return /^[A-Z]$/.test(up);
  }

  function scoreGuess(guess: string, target: string): Array<'correct' | 'present' | 'absent'> {
    const g = [...guess];
    const t = [...target];
    const result: Array<'correct' | 'present' | 'absent'> = Array(WORD_LEN).fill('absent');
    const remaining: Record<string, number> = {};

    for (let i = 0; i < WORD_LEN; i++) {
      if (g[i] === t[i]) {
        result[i] = 'correct';
      } else {
        remaining[t[i]] = (remaining[t[i]] ?? 0) + 1;
      }
    }

    for (let i = 0; i < WORD_LEN; i++) {
      if (result[i] === 'correct') continue;
      if ((remaining[g[i]] ?? 0) > 0) {
        result[i] = 'present';
        remaining[g[i]] -= 1;
      }
    }

    return result;
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ guesses, status: gameStatus }));
    } catch {}
  }

  function setStatus(text: string) {
    if (statusEl) statusEl.textContent = text;
  }

  function render(animateRow = -1) {
    const rowEls = Array.from(gridEl!.children) as HTMLElement[];
    const keyRank: Record<string, number> = {};
    const rankOrder = { absent: 1, present: 2, correct: 3 };

    for (let r = 0; r < MAX_ROWS; r++) {
      const rowEl = rowEls[r];
      const tiles = Array.from(rowEl.children) as HTMLElement[];
      const guess = r < guesses.length ? guesses[r] : r === guesses.length ? current : '';
      const letters = [...guess];
      const isSubmitted = r < guesses.length;
      const states = isSubmitted ? scoreGuess(guess, answer) : null;

      for (let c = 0; c < WORD_LEN; c++) {
        const tile = tiles[c];
        const ch = letters[c] ?? '';
        tile.textContent = ch;
        tile.classList.remove('is-filled', 'is-correct', 'is-present', 'is-absent', 'tile-flip');
        tile.style.animationDelay = '';

        if (ch && !isSubmitted) {
          tile.classList.add('is-filled');
        }
        if (isSubmitted && states) {
          const st = states[c];
          tile.classList.add(`is-${st}`);
          if (r === animateRow) {
            tile.classList.add('tile-flip');
            tile.style.animationDelay = `${c * 75}ms`;
          }
          const prevRank = keyRank[ch] ?? 0;
          if (rankOrder[st] > prevRank) {
            keyRank[ch] = rankOrder[st];
          }
        }
      }
    }

    for (const keyBtn of keys) {
      const k = keyBtn.dataset.wgKey ?? '';
      keyBtn.classList.remove('is-correct', 'is-present', 'is-absent');
      if (keyRank[k] === 3) keyBtn.classList.add('is-correct');
      else if (keyRank[k] === 2) keyBtn.classList.add('is-present');
      else if (keyRank[k] === 1) keyBtn.classList.add('is-absent');
    }

    if (gameStatus === 'won') {
      setStatus(`${msgWon} (${guesses.length}/6)`);
      if (copyBtn) copyBtn.hidden = false;
    } else if (gameStatus === 'lost') {
      setStatus(`${msgLost}: ${answer}`);
      if (copyBtn) copyBtn.hidden = false;
    } else {
      if (copyBtn) copyBtn.hidden = true;
    }
  }

  function submitGuess() {
    if (gameStatus !== 'playing') return;
    const letters = [...current];
    if (letters.length < WORD_LEN) {
      const activeRow = gridEl!.children[guesses.length] as HTMLElement | undefined;
      if (activeRow) {
        activeRow.classList.remove('row-shake');
        void activeRow.offsetWidth;
        activeRow.classList.add('row-shake');
      }
      setStatus(msgNotEnough);
      return;
    }

    const rowIdx = guesses.length;
    guesses.push(current);
    if (current === answer) {
      gameStatus = 'won';
    } else if (guesses.length >= MAX_ROWS) {
      gameStatus = 'lost';
    }
    current = '';
    setStatus('');
    saveState();
    render(rowIdx);
    if (gameStatus !== 'playing') {
      window.dispatchEvent(new CustomEvent('almanac:progress'));
    }
  }

  function handleKey(rawKey: string) {
    if (gameStatus !== 'playing') return;
    if (rawKey === 'ENTER') {
      submitGuess();
      return;
    }
    if (rawKey === 'BACK' || rawKey === 'BACKSPACE') {
      const letters = [...current];
      letters.pop();
      current = letters.join('');
      setStatus('');
      render();
      return;
    }
    const up = toUpper(rawKey);
    if (isValidLetter(up) && [...current].length < WORD_LEN) {
      current += up;
      setStatus('');
      render();
      const rowEl = gridEl!.children[guesses.length] as HTMLElement | undefined;
      const tile = rowEl?.children[[...current].length - 1] as HTMLElement | undefined;
      if (tile) {
        tile.classList.remove('tile-pop');
        void tile.offsetWidth;
        tile.classList.add('tile-pop');
      }
    }
  }

  keys.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.wgKey ?? '';
      handleKey(key);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (root.closest('[hidden]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (document.querySelector('dialog[open]')) return;

    if (e.key === 'Enter') {
      // Only handle Enter if user is not focused on another interactive button/link
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
      handleKey('ENTER');
    } else if (e.key === 'Backspace') {
      handleKey('BACK');
    } else if (e.key.length === 1) {
      handleKey(e.key);
    }
  });

  if (hintBtn && hintBox) {
    hintBtn.addEventListener('click', () => {
      hintBox.hidden = !hintBox.hidden;
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const lines = guesses.map((g) =>
        scoreGuess(g, answer)
          .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬜'))
          .join('')
      );
      const text = `${date} (${locale}) ${gameStatus === 'won' ? guesses.length : 'X'}/6\n${lines.join('\n')}`;
      try {
        await navigator.clipboard.writeText(text);
        const span = copyBtn.querySelector('span');
        if (span) {
          span.textContent = msgCopied;
          setTimeout(() => {
            span.textContent = msgCopy;
          }, 1800);
        }
      } catch {}
    });
  }

  render();
}
