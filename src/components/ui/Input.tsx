interface InputProps {
    label:        string;
    value:        string;
    onChange:     (value: string) => void;
    type?:        string;
    placeholder?: string;
    hint?:        string;
    required?:    boolean;
    error?:       string;
}

export function Input({
                          label, value, onChange, type = "text",
                          placeholder = "", hint, required, error,
                      }: InputProps) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2
          ${error
                    ? "border-red-300 focus:ring-red-400 bg-red-50"
                    : "border-gray-200 focus:ring-indigo-400 bg-gray-50"
                }`}
            />
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
        </div>
    );
}
