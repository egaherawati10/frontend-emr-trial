"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Eye, Printer, RefreshCw } from "lucide-react";

// ---------- Types (matched to your minimal endpoint) ----------
type MinimalRow = {
  id: number;
  visitDate: string;  // ISO
  createdAt: string;  // ISO
  mrId: number | null;
  patientName: string;
  doctorName: string;
  clerkName: string;
};

// ---------- Utilities ----------
function clsx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/api";
const pad8 = (n: number | null) => (n == null ? "-" : n.toString().padStart(8, "0"));

function Menu({
  onView,
  onPrint,
  disabled,
}: {
  onView: () => void;
  onPrint: () => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm",
          disabled ? "opacity-50" : "hover:bg-gray-50"
        )}
      >
        Aksi <ChevronDown size={14} />
      </button>
      {open && !disabled && (
        <div className="absolute left-0 z-50 mt-1 w-36 overflow-hidden rounded-md border bg-white shadow-lg">
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onView();
            }}
          >
            <Eye size={14} /> Detail
          </button>
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onPrint();
            }}
          >
            <Printer size={14} /> Cetak
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- Main component ----------
export default function NewRegistrationTable() {
  // filters & paging
  const [q, setQ] = useState("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [perPage, setPerPage] = useState<number>(25);
  const [page, setPage] = useState<number>(1);

  // data
  const [rows, setRows] = useState<MinimalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const skip = (page - 1) * perPage;
  const controllerRef = useRef<AbortController | null>(null);

  async function fetchData(isReload = false) {
    controllerRef.current?.abort();
    const ac = new AbortController();
    controllerRef.current = ac;

    const params = new URLSearchParams();
    params.set("take", String(perPage));
    params.set("skip", String(skip));
    if (q.trim()) params.set("q", q.trim());
    if (from) params.set("from", new Date(from).toISOString());
    if (to) params.set("to", new Date(to).toISOString());

    try {
      isReload ? setReloading(true) : setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/medical-records/minimal?` + params.toString(), {
        credentials: "include",
        signal: ac.signal,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as MinimalRow[];
      setRows(data);
    } catch (e: any) {
      if (e?.name !== "AbortError") setError(e?.message || "Failed to load");
    } finally {
      isReload ? setReloading(false) : setLoading(false);
    }
  }

  // initial + whenever filters/paging change
  useEffect(() => {
    fetchData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, from, to, perPage, page]);

  const hasFilters = q.trim() || from || to;

  const columns = useMemo(
    () => [
      { key: "no", label: "NO", width: "w-14" },
      { key: "aksi", label: "AKSI", width: "w-28" },
      { key: "tglReg", label: "REG DATE", width: "w-56" },
      { key: "tglCreated", label: "CREATE DATE", width: "w-56" },
      { key: "mrid", label: "MRId", width: "w-28" },
      { key: "nama", label: "PATIENT NAME", width: "w-[260px]" },
      { key: "doctor", label: "DOCTOR", width: "w-[200px]" },
      { key: "clerk", label: "CLERK", width: "w-[200px]" },
      { key: "print", label: "CETAK", width: "w-24 text-right pr-4" },
    ],
    []
  );

  return (
    <div className="w-full rounded-lg border bg-white">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 p-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col">
            <label className="text-xs text-gray-600">Cari</label>
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Pasien / Dokter / Clerk"
              className="h-9 rounded-md border px-2 text-sm"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-gray-600">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setPage(1);
                setFrom(e.target.value);
              }}
              className="h-9 rounded-md border px-2 text-sm"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-gray-600">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setPage(1);
                setTo(e.target.value);
              }}
              className="h-9 rounded-md border px-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Show</label>
            <select
              className="h-9 rounded-md border px-2 text-sm"
              value={perPage}
              onChange={(e) => {
                setPage(1);
                setPerPage(Number(e.target.value));
              }}
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-700">entries</span>
          </div>

          <button
            onClick={() => fetchData(true)}
            disabled={reloading || loading}
            className={clsx(
              "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm",
              reloading || loading ? "opacity-60" : "hover:bg-gray-50"
            )}
            title="Reload"
          >
            <RefreshCw size={16} className={clsx(reloading && "animate-spin")} />
            Reload
          </button>
        </div>

        {hasFilters && (
          <div className="text-xs text-gray-500">
            {q ? <>Query: “{q}”</> : null}
            {(q && (from || to)) ? " • " : null}
            {from ? <>From: {from}</> : null}
            {(from && to) ? " – " : (to ? " To: " : null)}
            {to ? <>{to}</> : null}
          </div>
        )}
      </div>

      {/* Error / Loading */}
      {error && (
        <div className="mx-3 mb-3 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="min-w-[1100px] w-full border-t text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left">
              {columns.map((c) => (
                <th key={c.key} className={clsx("px-3 py-2", c.width)}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">
                  Loading…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">
                  No data
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={r.id} className="border-y">
                  {/* NO */}
                  <td className="px-3 py-3 align-top">{(skip || 0) + idx + 1}</td>

                  {/* AKSI */}
                  <td className="px-3 py-3 align-top">
                    <Menu
                      onView={() => {
                        // navigate to detail page
                        window.location.href = `/medical-records/${r.id}`;
                      }}
                      onPrint={() => {
                        // print endpoint/page (adjust to your route)
                        window.open(`/print/medical-record/${r.id}`, "_blank");
                      }}
                    />
                  </td>

                  {/* REG DATE */}
                  <td className="px-3 py-3 align-top">
                    {new Date(r.visitDate).toLocaleString()}
                  </td>

                  {/* CREATE DATE */}
                  <td className="px-3 py-3 align-top">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>

                  {/* MRId */}
                  <td className="px-3 py-3 align-top">{pad8(r.mrId)}</td>

                  {/* PATIENT NAME */}
                  <td className="px-3 py-3 align-top">
                    <a className="text-blue-700 underline-offset-2 hover:underline" href={`/patients/${r.mrId ?? ""}`}>
                      {r.patientName}
                    </a>
                  </td>

                  {/* DOCTOR */}
                  <td className="px-3 py-3 align-top">{r.doctorName}</td>

                  {/* CLERK */}
                  <td className="px-3 py-3 align-top">{r.clerkName}</td>

                  {/* CETAK */}
                  <td className="px-3 py-3 align-top text-right pr-4">
                    <button
                      onClick={() => window.open(`/print/medical-record/${r.id}`, "_blank")}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-50"
                    >
                      <Printer size={14} /> Cetak
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      <div className="flex items-center justify-between p-3 text-sm text-gray-700">
        <div>
          Showing <b>{rows.length ? skip + 1 : 0}</b> to <b>{skip + rows.length}</b> of{" "}
          <b>?</b> entries
          <span className="text-gray-500"> (backend total optional)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="rounded-md border px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span>Page {page}</span>
          <button
            className="rounded-md border px-2 py-1 hover:bg-gray-50 disabled:opacity-50"
            disabled={rows.length < perPage || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}