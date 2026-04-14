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

export function Input({ label, value, onChange, type = "text",
                          placeholder = "", hint, required, error }: InputProps) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <input type={type} value={value} onChange={e => onChange(e.target.value)}
                   placeholder={placeholder}
                   className={`w-full border rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2
          ${error ? "border-red-300 focus:ring-red-400 bg-red-50"
                       : "border-gray-200 focus:ring-indigo-400 bg-gray-50"}`} />
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
        </div>
    );
}

interface SelectProps {
    label:    string;
    value:    string;
    onChange: (value: string) => void;
    children: React.ReactNode;
    required?: boolean;
}

export function Select({ label, value, onChange, children, required }: SelectProps) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <select value={value} onChange={e => onChange(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                {children}
            </select>
        </div>
    );
}
