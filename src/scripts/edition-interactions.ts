import { speakText } from './tts';
import { isFavorited, toggleFavorite } from './favorites';
import {
  renderShareCard,
  type ShareCardPayload,
  type ShareFormat,
  type SharePaper,
} from './share-card';
import { initWordGame } from './wordgame';
import { initQuiz } from './quiz';
import { initPuzzle } from './puzzle';

export function bootEditionPage() {
  // 1. TTS buttons
  document.querySelectorAll<HTMLButtonElement>('[data-tts-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.ttsText ?? '';
      const lang = btn.dataset.ttsLang ?? 'en-US';
      speakText(btn, text, lang);
    });
  });

  // 2. Favorite buttons
  document.querySelectorAll<HTMLButtonElement>('[data-fav-btn]').forEach((btn) => {
    const id = btn.dataset.favId ?? '';
    const sync = (saved: boolean) => {
      btn.classList.toggle('is-active', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      const label = saved ? btn.dataset.savedLabel : btn.dataset.saveLabel;
      if (label) btn.setAttribute('aria-label', label);
    };

    sync(isFavorited(id));

    btn.addEventListener('click', () => {
      const saved = toggleFavorite({
        id,
        date: btn.dataset.favDate ?? '',
        locale: btn.dataset.favLocale ?? '',
        routeLocale: btn.dataset.favRoute ?? '',
        category: btn.dataset.favCategory ?? '',
        title: btn.dataset.favTitle ?? '',
        subtitle: btn.dataset.favSubtitle ?? '',
        body: btn.dataset.favBody ?? '',
      });
      sync(saved);
    });
  });

  // 3. Upgraded Share Card Studio + Direct Social Share Links
  const dialog = document.getElementById('share-dialog') as HTMLDialogElement | null;
  const canvas = document.getElementById('share-canvas') as HTMLCanvasElement | null;
  const closeBtn = document.getElementById('share-close-btn');
  const downloadBtn = document.getElementById('share-download-btn');
  const nativeBtn = document.getElementById('share-native-btn') as HTMLButtonElement | null;
  const copyLinkBtn = document.getElementById('share-copy-link-btn') as HTMLButtonElement | null;
  const paperBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-paper-btn]'));
  const formatBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-format-btn]'));

  const linkX = document.getElementById('share-link-x') as HTMLAnchorElement | null;
  const linkWa = document.getElementById('share-link-wa') as HTMLAnchorElement | null;
  const linkTg = document.getElementById('share-link-tg') as HTMLAnchorElement | null;
  const linkLi = document.getElementById('share-link-li') as HTMLAnchorElement | null;

  let currentPayload: Omit<ShareCardPayload, 'paper' | 'format'> | null = null;
  let currentShareUrl = window.location.href;
  let currentShareText = '';
  let currentPaper: SharePaper =
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  let currentFormat: ShareFormat = 'post';

  function updateSocialLinks() {
    const encodedUrl = encodeURIComponent(currentShareUrl);
    const encodedText = encodeURIComponent(currentShareText);
    const encodedWa = encodeURIComponent(`${currentShareText}\n${currentShareUrl}`);

    if (linkX) linkX.href = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
    if (linkWa) linkWa.href = `https://wa.me/?text=${encodedWa}`;
    if (linkTg) linkTg.href = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    if (linkLi) linkLi.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  }

  function drawCurrent() {
    if (!canvas || !currentPayload) return;
    void renderShareCard(canvas, {
      ...currentPayload,
      paper: currentPaper,
      format: currentFormat,
    });
    paperBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.paperBtn === currentPaper);
    });
    formatBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.formatBtn === currentFormat);
    });
  }

  if (nativeBtn && 'share' in navigator) {
    nativeBtn.hidden = false;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-share-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!dialog) return;
      const brand = dialog.dataset.brand ?? 'Today';
      const dateLabel = dialog.dataset.dateLabel ?? '';
      const dateCode = dialog.dataset.dateCode ?? '';
      const permalinkPath = dialog.dataset.permalinkPath ?? window.location.pathname;
      const anchor = btn.dataset.shareAnchor ? `#${btn.dataset.shareAnchor}` : '';

      const category = btn.dataset.shareCategory ?? '';
      const title = btn.dataset.shareTitle ?? '';
      const body = btn.dataset.shareBody ?? '';

      currentShareUrl = `${window.location.origin}${permalinkPath}${anchor}`;
      const shortBody = body.length > 140 ? `${body.slice(0, 137)}...` : body;
      currentShareText = `${category}: ${title} — ${shortBody} (${dateLabel})`;

      currentPayload = {
        brand,
        dateLabel,
        dateCode,
        category,
        title,
        subtitle: btn.dataset.shareSubtitle ?? '',
        body,
        example: btn.dataset.shareExample ?? '',
        footerMeta: `${brand} · ${window.location.host}`,
      };

      updateSocialLinks();
      drawCurrent();
      dialog.showModal();
    });
  });

  paperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.paperBtn as SharePaper | undefined;
      if (p === 'light' || p === 'dark' || p === 'terracotta') {
        currentPaper = p;
        drawCurrent();
      }
    });
  });

  formatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.formatBtn as ShareFormat | undefined;
      if (f === 'post' || f === 'story') {
        currentFormat = f;
        drawCurrent();
      }
    });
  });

  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  downloadBtn?.addEventListener('click', () => {
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `today-${currentFormat}-${currentPaper}.png`;
    a.click();
  });

  copyLinkBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentShareUrl);
      const span = copyLinkBtn.querySelector<HTMLElement>('[data-copy-text]');
      if (span && dialog) {
        span.textContent = dialog.dataset.copiedLabel ?? 'Copied';
        setTimeout(() => {
          span.textContent = dialog.dataset.copyLabel ?? 'Copy link';
        }, 1800);
      }
    } catch {}
  });

  nativeBtn?.addEventListener('click', async () => {
    if (!canvas || !currentPayload) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `today-${currentFormat}.png`, { type: 'image/png' });
      try {
        await navigator.share({
          title: currentPayload?.title ?? 'Today',
          text: currentShareText,
          url: currentShareUrl,
          files: [file],
        });
      } catch {
        try {
          await navigator.share({
            title: currentPayload?.title ?? 'Today',
            text: currentShareText,
            url: currentShareUrl,
          });
        } catch {}
      }
    }, 'image/png');
  });

  // 4. Interactive workbench
  const wgRoot = document.querySelector<HTMLElement>('[data-wordgame-root]');
  if (wgRoot) initWordGame(wgRoot);

  const quizRoot = document.querySelector<HTMLElement>('[data-quiz-root]');
  if (quizRoot) initQuiz(quizRoot);

  const puzzleRoot = document.querySelector<HTMLElement>('[data-puzzle-root]');
  if (puzzleRoot) initPuzzle(puzzleRoot);

  // 5. Workbench 3-Stamp Progress Strip
  const progRoot = document.querySelector<HTMLElement>('[data-progress-root]');
  if (progRoot) {
    const date = progRoot.dataset.date ?? '';
    const locale = progRoot.dataset.locale ?? '';
    const wgPill = progRoot.querySelector<HTMLElement>('[data-prog-item="wordgame"]');
    const quizPill = progRoot.querySelector<HTMLElement>('[data-prog-item="quiz"]');
    const puzzlePill = progRoot.querySelector<HTMLElement>('[data-prog-item="puzzle"]');
    const completeStamp = progRoot.querySelector<HTMLElement>('[data-prog-stamp]');

    const syncProgress = () => {
      let wgDone = false;
      let quizDone = false;
      let puzzleDone = false;
      try {
        const wg = JSON.parse(localStorage.getItem(`today:wordgame:v1:${date}:${locale}`) || 'null');
        wgDone = wg?.status === 'won' || wg?.status === 'lost';
        quizDone = Boolean(localStorage.getItem(`today:quiz:day:v1:${date}:${locale}`));
        const pz = JSON.parse(localStorage.getItem(`today:puzzle:v1:${date}:${locale}`) || 'null');
        puzzleDone = Boolean(pz?.solved);
      } catch {}

      wgPill?.classList.toggle('is-done', wgDone);
      quizPill?.classList.toggle('is-done', quizDone);
      puzzlePill?.classList.toggle('is-done', puzzleDone);
      if (completeStamp) {
        completeStamp.hidden = !(wgDone && quizDone && puzzleDone);
      }
    };

    syncProgress();
    window.addEventListener('almanac:progress', syncProgress);
  }
}
