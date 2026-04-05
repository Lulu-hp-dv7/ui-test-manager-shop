export const Badge = ({label,cls}:{label:string;cls:string}) => (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cls}`}>{label}</span>
);
