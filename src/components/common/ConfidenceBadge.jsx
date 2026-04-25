export default function ConfidenceBadge({ score }) {
  if (score === null || score === undefined) return null;

  const percentage = Math.round(score * 100);

  let color, label;
  if (percentage >= 80) {
    color = "bg-green-500/20 text-green-400 border-green-500/30";
    label = "High";
  } else if (percentage >= 60) {
    color = "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    label = "Medium";
  } else {
    color = "bg-red-500/20 text-red-400 border-red-500/30";
    label = "Low";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${color}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          percentage >= 80
            ? "bg-green-400"
            : percentage >= 60
            ? "bg-yellow-400"
            : "bg-red-400"
        }`}
      />
      {label} Confidence — {percentage}%
    </span>
  );
}