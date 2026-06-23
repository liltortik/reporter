"use client";

import { useState, type ReactNode } from "react";

export function ExpandableTableRow({
  cells,
  expandedContent,
  colSpan,
}: {
  cells: ReactNode;
  expandedContent: ReactNode;
  colSpan: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <tr
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="cursor-pointer hover:bg-white/[0.02] select-none"
      >
        <td className="py-2.5 pl-2.5 pr-0 border-b border-border align-middle w-5 text-muted">
          <span className={`inline-block transition-transform duration-150 ${open ? "rotate-90" : ""}`}>›</span>
        </td>
        {cells}
      </tr>
      {open && (
        <tr>
          <td colSpan={colSpan} className="border-b border-border bg-white/[0.015] p-0">
            <div className="px-2.5 py-3">{expandedContent}</div>
          </td>
        </tr>
      )}
    </>
  );
}
