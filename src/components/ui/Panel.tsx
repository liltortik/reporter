import { InfoButton } from "./InfoButton";

export function Panel({
  title,
  headerRight,
  children,
  className = "",
  info,
}: {
  title?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  info?: string;
}) {
  return (
    <div className={`bg-panel border border-border rounded-xl p-5 ${className}`}>
      {(title || headerRight || info) && (
        <div className="flex justify-between items-center gap-2 mb-3.5 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-text m-0">{title}</h2>}
            {info && <InfoButton info={info} />}
          </div>
          {headerRight}
        </div>
      )}
      {children}
    </div>
  );
}
