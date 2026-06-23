import Link from "next/link";
import type { ReactNode } from "react";
import { ExpandableTableRow } from "./ExpandableTableRow";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  baseHref: string;
  searchParams: Record<string, string | undefined>;
  sortKey?: string;
  sortDir?: "asc" | "desc";
  pageParam?: string;
  pageSize?: number;
  rowKey: (row: T) => string;
  emptyMessage?: string;
  renderExpanded?: (row: T) => ReactNode;
}

function hrefWith(
  baseHref: string,
  params: Record<string, string | undefined>,
  overrides: Record<string, string | number | undefined>,
): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...params, ...overrides })) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `${baseHref}?${s}` : baseHref;
}

export function DataTable<T>({
  columns,
  rows,
  baseHref,
  searchParams,
  sortKey,
  sortDir = "desc",
  pageParam = "page",
  pageSize = 25,
  rowKey,
  emptyMessage = "No data for this range yet.",
  renderExpanded,
}: DataTableProps<T>) {
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = Number.parseInt(searchParams[pageParam] ?? "", 10);
  const page = Math.min(Math.max(Number.isFinite(requestedPage) ? requestedPage : 1, 1), totalPages);
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const expandable = typeof renderExpanded === "function";
  const totalCols = columns.length + (expandable ? 1 : 0);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-[12.5px]">
          <thead>
            <tr>
              {expandable && <th className="w-5 border-b border-border" aria-hidden />}
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const nextDir = isSorted && sortDir === "desc" ? "asc" : "desc";
                const headerContent = (
                  <>
                    {col.label}
                    {isSorted && <span className="text-accent">{sortDir === "desc" ? " ▾" : " ▴"}</span>}
                  </>
                );
                const thClasses = `text-left py-2.5 px-2.5 text-muted font-semibold border-b border-border whitespace-nowrap ${
                  col.align === "right" ? "text-right" : ""
                }`;
                return (
                  <th key={col.key} className={thClasses}>
                    {col.sortable ? (
                      <Link
                        href={hrefWith(baseHref, searchParams, { sort: col.key, dir: nextDir, [pageParam]: undefined })}
                        scroll={false}
                        className="hover:text-text"
                      >
                        {headerContent}
                      </Link>
                    ) : (
                      headerContent
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={totalCols} className="text-center text-muted py-8">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const cells = columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-2.5 px-2.5 border-b border-border align-middle ${col.align === "right" ? "text-right" : ""}`}
                  >
                    {col.render(row)}
                  </td>
                ));
                if (expandable) {
                  return (
                    <ExpandableTableRow
                      key={rowKey(row)}
                      colSpan={totalCols}
                      cells={cells}
                      expandedContent={renderExpanded!(row)}
                    />
                  );
                }
                return (
                  <tr key={rowKey(row)} className="hover:bg-white/[0.02]">
                    {cells}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex gap-2 justify-end mt-3 items-center text-[12px] text-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <Link
            href={hrefWith(baseHref, searchParams, { [pageParam]: page > 1 ? page - 1 : 1 })}
            className={`bg-panel2 border border-border rounded-md px-2.5 py-1 ${page <= 1 ? "opacity-40 pointer-events-none" : "hover:text-text"}`}
          >
            Prev
          </Link>
          <Link
            href={hrefWith(baseHref, searchParams, { [pageParam]: page < totalPages ? page + 1 : totalPages })}
            className={`bg-panel2 border border-border rounded-md px-2.5 py-1 ${page >= totalPages ? "opacity-40 pointer-events-none" : "hover:text-text"}`}
          >
            Next
          </Link>
        </div>
      )}
    </div>
  );
}
