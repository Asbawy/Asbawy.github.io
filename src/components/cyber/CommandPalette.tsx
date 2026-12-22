import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { OPEN_SEARCH_EVENT } from "@/lib/open-search";

const SearchDialog = lazy(() => import("./SearchDialog"));

/** Opens search with Ctrl+K, Cmd+K, a search button, or an address that ends in #search. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const cameFrom = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Noted before the dialog opens, because the dialog takes the focus at once.
    const rememberFocus = () => {
      const el = document.activeElement as HTMLElement | null;
      if (el && !el.closest("[role=dialog]")) cameFrom.current = el;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        rememberFocus();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => {
      rememberFocus();
      setOpen(true);
    };
    if (window.location.hash === "#search") setOpen(true);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setLoaded(true);
      return;
    }
    // The dialog has no trigger of its own, so put the focus back by hand once it has gone.
    const target = cameFrom.current;
    cameFrom.current = null;
    if (!target) return;
    const timer = setTimeout(() => {
      if (target.isConnected) target.focus({ preventScroll: true });
    }, 50);
    return () => clearTimeout(timer);
  }, [open]);

  if (!loaded) return null;
  return (
    <Suspense fallback={null}>
      <SearchDialog open={open} onOpenChange={setOpen} />
    </Suspense>
  );
}
