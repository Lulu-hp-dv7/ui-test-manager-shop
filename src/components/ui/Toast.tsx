export const Toast = ({msg,type}:{msg:string;type:"success"|"error"}) => (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium
    ${type==="success"?"bg-green-600 text-white":"bg-red-600 text-white"}`}>
        {type==="success"?"✓":"✕"} {msg}
    </div>
);