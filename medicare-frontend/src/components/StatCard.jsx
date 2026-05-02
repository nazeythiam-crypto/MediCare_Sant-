export default function StatCard({ label, value, color, icon }) {
  const statStyles = {
    blue: { ring: 'from-cyan-600 to-teal-500', text: 'text-teal-800', iconBg: 'bg-teal-600' },
    purple: { ring: 'from-violet-600 to-fuchsia-500', text: 'text-violet-800', iconBg: 'bg-violet-600' },
    indigo: { ring: 'from-indigo-600 to-blue-500', text: 'text-indigo-800', iconBg: 'bg-indigo-600' },
    amber: { ring: 'from-amber-600 to-orange-500', text: 'text-amber-800', iconBg: 'bg-amber-600' },
    green: { ring: 'from-emerald-600 to-green-500', text: 'text-emerald-800', iconBg: 'bg-emerald-600' }
  };
  const style = statStyles[color] || statStyles.blue;

  return (
    <div className="medicare-card rounded-2xl p-5 group hover:-translate-y-0.5 transition-all">
      <div className={`h-1.5 w-20 rounded-full bg-gradient-to-r ${style.ring} mb-4`} />
      <div className="flex justify-between items-start gap-4">
        <div>
          <h3 className="text-sm font-medium text-slate-600">{label}</h3>
          <p className={`text-3xl font-semibold ${style.text} mt-1`}>{value}</p>
        </div>
        {icon && (
          <div className={`w-10 h-10 ${style.iconBg} text-white rounded-full flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
