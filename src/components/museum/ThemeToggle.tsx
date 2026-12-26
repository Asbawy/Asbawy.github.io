/** The label comes from CSS, so it is right on the first paint, before React starts. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggleTheme = () => {
    const root = document.documentElement;
    const light = !root.classList.contains("light");
    const applyTheme = () => {
      root.classList.toggle("light", light);
      root.classList.toggle("dark", !light);
      try {
        localStorage.setItem("theme", light ? "light" : "dark");
      } catch {
        // Private windows can block storage; the theme still changes for this visit.
      }
    };

    if ("startViewTransition" in document) {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`pill pill-line min-h-10 px-4 text-[0.9375rem] ${className}`}
    >
      <span className="dark:hidden">Night mode</span>
      <span className="hidden dark:inline">Day mode</span>
    </button>
  );
}
