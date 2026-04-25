export default function LoadingSpinner({ size = "md", text = "" }) {
  const sizes = {
    sm: "w-4 h-4 border",
    md: "w-8 h-8 border-2",
    lg: "w-12 h-12 border-3",
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`${sizes[size]} border-accent-500 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-dark-300 text-sm">{text}</p>}
    </div>
  );
}