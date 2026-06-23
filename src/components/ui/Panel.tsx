export function Panel({
  title,
  headerRight,
  children,
  className = "",
}: {
  title?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-panel border border-border rounded-xl p-5 ${className}`}>
      {(title || headerRight) && (
        <div className="flex justify-between items-center gap-2 mb-3.5 flex-wrap">
          {title && <h2 className="text-[15px] font-semibold text-text m-0">{title}</h2>}
          {headerRight}
        </div>
      )}
      {children}
    </div>
  );
}
