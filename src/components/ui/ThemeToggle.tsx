import { useTheme } from "../../context/ThemeContext";

export function ThemeToggle() {
    const { isDark, toggleTheme } = useTheme();
    return (
        <button
            onClick={toggleTheme}
            title={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
            className={`
                w-9 h-9 flex items-center justify-center rounded-xl
                transition-all text-base
                ${isDark
                ? "bg-slate-700 hover:bg-slate-600 text-yellow-300"
                : "bg-gray-100 hover:bg-gray-200 text-gray-600"}
            `}
            aria-label="Basculer le thème"
        >
            {isDark ? "☀️" : "🌙"}
        </button>
    );
}
