import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  // The script in the page head has already picked the theme.
  useEffect(() => {
    setIsLight(document.documentElement.classList.contains("light"));
  }, []);

  const toggleTheme = () => {
    const light = !isLight;
    const applyTheme = () => {
      setIsLight(light);
      document.documentElement.classList.toggle("light", light);
      document.documentElement.classList.toggle("dark", !light);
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
      onClick={toggleTheme}
      className="p-2 rounded-lg border border-glass-border bg-white/[0.02] hover:border-emerald-400/40 text-muted-foreground hover:text-foreground transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 shrink-0"
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      aria-label="Toggle theme"
    >
      {isLight ? (
        <Moon className="h-4 w-4 text-purple-400 transition-transform hover:-rotate-12" />
      ) : (
        <Sun className="h-4 w-4 text-emerald-400 transition-transform hover:rotate-45" />
      )}
    </button>
  );
}
