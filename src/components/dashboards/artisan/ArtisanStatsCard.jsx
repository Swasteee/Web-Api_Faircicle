
export default function ArtisanStatsCard({ title, value, icon: Icon, color = "#4b3b2b" }) {
  return (
    <div className="flex items-center bg-white rounded-xl shadow p-4 min-w-[180px]">
      {Icon && (
        <div className="mr-4">
          <Icon size={32} color={color} />
        </div>
      )}
      <div>
        <div className="text-lg font-semibold text-gray-700">{title}</div>
        <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      </div>
    </div>
  );
}
