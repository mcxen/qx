import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";

const SAVE_DELAY_MS = 600;
const RESTORE_WINDOW_MS = 1800;
const RESTORE_SCROLL_TOLERANCE_PX = 4;
const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  " ",
  "Home",
  "End",
]);

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function progressFor(element: HTMLElement): number {
  const maxScroll = element.scrollHeight - element.clientHeight;
  if (maxScroll <= 0) return 100;
  return clampProgress((element.scrollTop / maxScroll) * 100);
}

interface ArticleReadingProgressOptions {
  articleId: number | null;
  storedProgress: number;
  scrollRef: RefObject<HTMLDivElement | null>;
  saveProgress: (articleId: number, progress: number) => Promise<void>;
}

interface ReadingSession {
  articleId: number;
  initialProgress: number;
  progress: number;
  dirty: boolean;
  restoring: boolean;
  programmaticScroll: boolean;
  expectedScrollTop: number;
  saveTimer: number | null;
}

/**
 * RSS reading-session port: restores a normalized article position and writes
 * it back after scroll settles. Percentage survives font, width and window-size
 * changes better than a raw pixel offset.
 */
export function useArticleReadingProgress({
  articleId,
  storedProgress,
  scrollRef,
  saveProgress,
}: ArticleReadingProgressOptions): number {
  const [progress, setProgress] = useState(0);
  const sessionRef = useRef<ReadingSession | null>(null);
  const storedProgressRef = useRef(storedProgress);
  storedProgressRef.current = storedProgress;

  const persist = useCallback((id: number, nextProgress: number) => {
    const normalized = clampProgress(nextProgress);
    void saveProgress(id, normalized);
  }, [saveProgress]);

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || articleId == null) {
      sessionRef.current = null;
      setProgress(0);
      return;
    }

    const restoredProgress = clampProgress(storedProgressRef.current);
    const needsRestore = restoredProgress > 0;
    const session: ReadingSession = {
      articleId,
      initialProgress: restoredProgress,
      progress: restoredProgress,
      dirty: false,
      restoring: needsRestore,
      programmaticScroll: false,
      expectedScrollTop: 0,
      saveTimer: null,
    };
    sessionRef.current = session;
    setProgress(restoredProgress);

    let firstFrame: number | null = null;
    let secondFrame: number | null = null;
    let programmaticFrame: number | null = null;
    let restoreTimer: number | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const scheduleSave = () => {
      if (session.saveTimer != null) window.clearTimeout(session.saveTimer);
      session.saveTimer = window.setTimeout(() => {
        session.saveTimer = null;
        if (sessionRef.current !== session || !session.dirty) return;
        session.initialProgress = session.progress;
        session.dirty = false;
        persist(session.articleId, session.progress);
      }, SAVE_DELAY_MS);
    };

    const stopRestoring = () => {
      if (sessionRef.current !== session || !session.restoring) return;
      session.restoring = false;
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (restoreTimer != null) {
        window.clearTimeout(restoreTimer);
        restoreTimer = null;
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!session.restoring) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (SCROLL_KEYS.has(event.key)) stopRestoring();
    };

    const onScroll = () => {
      if (sessionRef.current !== session) return;
      const nextProgress = progressFor(element);
      if (session.restoring) {
        const diverged = !session.programmaticScroll
          && Math.abs(element.scrollTop - session.expectedScrollTop) > RESTORE_SCROLL_TOLERANCE_PX;
        if (!diverged) {
          session.progress = nextProgress;
          setProgress(nextProgress);
          return;
        }
        stopRestoring();
      }
      session.progress = nextProgress;
      session.dirty = nextProgress !== session.initialProgress;
      setProgress(nextProgress);
      if (session.dirty) scheduleSave();
    };

    element.addEventListener("scroll", onScroll, { passive: true });

    if (needsRestore) {
      const restore = () => {
        if (sessionRef.current !== session || !session.restoring) return;
        const maxScroll = Math.max(0, element.scrollHeight - element.clientHeight);
        const targetTop = maxScroll * (restoredProgress / 100);
        session.programmaticScroll = true;
        session.expectedScrollTop = targetTop;
        element.scrollTo({ top: targetTop, left: 0, behavior: "auto" });
        if (programmaticFrame != null) window.cancelAnimationFrame(programmaticFrame);
        programmaticFrame = window.requestAnimationFrame(() => {
          programmaticFrame = null;
          session.programmaticScroll = false;
        });
      };
      firstFrame = window.requestAnimationFrame(() => {
        restore();
        secondFrame = window.requestAnimationFrame(restore);
      });
      resizeObserver = new ResizeObserver(restore);
      const content = element.firstElementChild;
      if (content) resizeObserver.observe(content);
      restoreTimer = window.setTimeout(stopRestoring, RESTORE_WINDOW_MS);
      element.addEventListener("wheel", stopRestoring, { once: true, passive: true });
      element.addEventListener("pointerdown", stopRestoring, { once: true, passive: true });
      element.addEventListener("touchstart", stopRestoring, { once: true, passive: true });
      window.addEventListener("keydown", onKeyDown, { capture: true, passive: true });
    } else {
      // Fresh article: reset scroll once before paint without locking against
      // subsequent user scrolling while images or comments finish loading.
      element.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    return () => {
      if (firstFrame != null) window.cancelAnimationFrame(firstFrame);
      if (secondFrame != null) window.cancelAnimationFrame(secondFrame);
      if (programmaticFrame != null) window.cancelAnimationFrame(programmaticFrame);
      if (restoreTimer != null) window.clearTimeout(restoreTimer);
      resizeObserver?.disconnect();
      element.removeEventListener("scroll", onScroll);
      element.removeEventListener("wheel", stopRestoring);
      element.removeEventListener("pointerdown", stopRestoring);
      element.removeEventListener("touchstart", stopRestoring);
      window.removeEventListener("keydown", onKeyDown, true);
      session.restoring = false;
      if (session.saveTimer != null) {
        window.clearTimeout(session.saveTimer);
        session.saveTimer = null;
      }
      // Persist the retiring session's own snapshot only if reading progressed.
      // The scroll DOM is reused by React and may already describe the next article.
      if (session.dirty) {
        persist(session.articleId, session.progress);
      }
      if (sessionRef.current === session) sessionRef.current = null;
    };
    // storedProgress is intentionally sampled only when articleId changes.
    // A successful background save updates the store but must not re-run
    // restoration and pull the reader back while they continue scrolling.
  }, [articleId, persist, scrollRef]);

  return progress;
}
