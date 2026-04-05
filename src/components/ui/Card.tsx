type Props = { 
    children: React.ReactNode; 
    cls?: string 
};
export const Card = ({ children, cls = "" }: Props) => (
  <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${cls}`}>
    {children}
  </div>
);
