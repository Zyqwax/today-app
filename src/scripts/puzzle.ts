export function initPuzzle(root: HTMLElement) {
  const date = root.dataset.date ?? '';
  const locale = root.dataset.locale ?? '';
  const accepted: string[] = JSON.parse(root.dataset.accepted ?? '[]');
  const msgSolved = root.dataset.msgSolved ?? 'Solved';
  const msgTryAgain = root.dataset.msgTryAgain ?? 'Try again';

  const storageKey = `today:puzzle:v1:${date}:${locale}`;

  const form = root.querySelector<HTMLFormElement>('[data-puzzle-form]');
  const input = root.querySelector<HTMLInputElement>('[data-puzzle-input]');
  const statusEl = root.querySelector<HTMLElement>('[data-puzzle-status]');
  const hintBtn = root.querySelector<HTMLButtonElement>('[data-puzzle-hint-btn]');
  const hintList = root.querySelector<HTMLElement>('[data-puzzle-hints]');
  const revealBtn = root.querySelector<HTMLButtonElement>('[data-puzzle-reveal-btn]');
  const solutionEl = root.querySelector<HTMLElement>('[data-puzzle-solution]');

  let hintsShown = 0;

  function norm(val: string): string {
    return val.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  const acceptedSet = new Set(accepted.map(norm));

  function openSolution() {
    if (!solutionEl) return;
    solutionEl.hidden = false;
    solutionEl.classList.add('is-open');
  }

  function showSolved(savedValue?: string) {
    if (input && savedValue) input.value = savedValue;
    if (statusEl) {
      statusEl.textContent = msgSolved;
      statusEl.className = 'puzzle-status is-ok';
    }
    openSolution();
  }

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as { solved?: boolean; value?: string };
      if (parsed.solved) showSolved(parsed.value);
    }
  } catch {}

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value;
      if (!val.trim()) return;
      if (acceptedSet.has(norm(val))) {
        showSolved(val);
        try {
          localStorage.setItem(storageKey, JSON.stringify({ solved: true, value: val }));
        } catch {}
        window.dispatchEvent(new CustomEvent('almanac:progress'));
      } else if (statusEl) {
        statusEl.textContent = msgTryAgain;
        statusEl.className = 'puzzle-status is-err';
      }
    });
  }

  if (hintBtn && hintList) {
    const hintItems = Array.from(hintList.children) as HTMLElement[];
    hintBtn.addEventListener('click', () => {
      if (hintsShown < hintItems.length) {
        hintItems[hintsShown].hidden = false;
        hintsShown += 1;
        hintList.hidden = false;
        hintList.classList.add('is-open');
      }
      if (hintsShown >= hintItems.length) {
        hintBtn.disabled = true;
      }
    });
  }

  if (revealBtn && solutionEl) {
    revealBtn.addEventListener('click', () => {
      openSolution();
    });
  }
}
