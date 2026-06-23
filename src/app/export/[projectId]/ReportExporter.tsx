"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

const PAGE_BG = "#111317";
const REPORT_WIDTH = 1040;

type Status = "idle" | "rendering" | "generating" | "done" | "error";

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "report";
}

async function waitForReady() {
  if (document.fonts?.ready) await document.fonts.ready;
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  // Recharts only renders after it measures its container; wait before rasterizing so charts aren't blank.
  await new Promise<void>((r) => setTimeout(r, 600));
}

export function ReportExporter({
  projectName,
  since,
  until,
  backHref,
  children,
}: {
  projectName: string;
  since: string;
  until: string;
  backHref: string;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  const generate = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    setError(null);
    setStatus("rendering");
    try {
      await waitForReady();
      setStatus("generating");

      const sections = Array.from(container.querySelectorAll<HTMLElement>("[data-export-section]"));
      if (sections.length === 0) throw new Error("Nothing to export");

      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 24;
      const contentW = pageW - margin * 2;
      const pageContentH = pageH - margin * 2;
      const sectionGap = 16;

      let cursorY = margin;
      let drawnAnything = false;

      for (const el of sections) {
        const canvas = await html2canvas(el, {
          scale: 2,
          backgroundColor: PAGE_BG,
          useCORS: true,
          logging: false,
        });
        const imgW = contentW;
        const imgH = (canvas.height / canvas.width) * imgW;

        if (imgH <= pageContentH) {
          if (drawnAnything && cursorY + imgH > pageH - margin) {
            pdf.addPage();
            cursorY = margin;
          }
          pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", margin, cursorY, imgW, imgH);
          cursorY += imgH + sectionGap;
          drawnAnything = true;
        } else {
          if (drawnAnything && cursorY > margin) {
            pdf.addPage();
            cursorY = margin;
          }
          const slicePx = (canvas.width * pageContentH) / imgW;
          let sy = 0;
          let firstSlice = true;
          while (sy < canvas.height - 1) {
            if (!firstSlice) pdf.addPage();
            const sliceH = Math.min(slicePx, canvas.height - sy);
            const slice = document.createElement("canvas");
            slice.width = canvas.width;
            slice.height = sliceH;
            const ctx = slice.getContext("2d");
            if (!ctx) throw new Error("Canvas not supported");
            ctx.fillStyle = PAGE_BG;
            ctx.fillRect(0, 0, slice.width, slice.height);
            ctx.drawImage(canvas, 0, sy, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
            const sliceImgH = (sliceH / canvas.width) * imgW;
            pdf.addImage(slice.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, imgW, sliceImgH);
            cursorY = margin + sliceImgH + sectionGap;
            sy += sliceH;
            firstSlice = false;
            drawnAnything = true;
          }
        }
      }

      pdf.save(`${sanitizeFilename(projectName)}-${since}_${until}.pdf`);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate PDF");
      setStatus("error");
    }
  }, [projectName, since, until]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void generate();
  }, [generate]);

  const busy = status === "rendering" || status === "generating";
  const statusText =
    status === "rendering"
      ? "Preparing report…"
      : status === "generating"
        ? "Generating PDF…"
        : status === "done"
          ? "PDF downloaded."
          : status === "error"
            ? error ?? "Something went wrong."
            : "";

  return (
    <div className="min-h-screen bg-bg text-text">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 flex-wrap px-6 py-3 bg-panel/95 backdrop-blur border-b border-border print:hidden">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">{projectName} — Report</span>
          {statusText && (
            <span className={`text-[12px] ${status === "error" ? "text-red-fg" : "text-muted"}`}>{statusText}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={backHref}
            className="bg-panel2 border border-border rounded-md px-3 py-1.5 text-[12px] font-semibold text-text hover:border-accent/60"
          >
            Back to dashboard
          </Link>
          <button
            onClick={() => void generate()}
            disabled={busy}
            className="bg-accent text-[#0d0f12] font-semibold rounded-md px-3 py-1.5 text-[12px] disabled:opacity-50"
          >
            {busy ? "Working…" : status === "done" ? "Download again" : "Download PDF"}
          </button>
        </div>
      </div>

      <div className="flex justify-center py-6 px-4">
        <div ref={containerRef} style={{ width: REPORT_WIDTH }} className="bg-bg">
          {children}
        </div>
      </div>
    </div>
  );
}
