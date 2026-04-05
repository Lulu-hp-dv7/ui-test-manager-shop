export const Input = ({label,value,onChange,type="text",placeholder=""}:{
    label:string;value:string;onChange:(v:string)=>void;type?:string;placeholder?:string
}) => (
    <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
        <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
               className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"/>
    </div>
);