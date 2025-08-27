"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import { ChevronDown, MoreVertical, Printer, Eye, Edit, Trash2 } from "lucide-react";

// --- Types ---------------------------------------------------------

export type Triase = "hijau" | "kuning" | "merah" | "biru" | null;

export type RegistrationRow = {
  id: number;
  noReg: string;
  noRm: string;
  namaPasien: string;
  penjamin: string; // e.g., "BPJS", "UMUM"
  lokasiPelayanan: string; // e.g., "RAWAT DARURAT LAINNYA"
  dpjp: string; // e.g., "dr. WAHYU WICAKSONO"
  ppaPemeriksa?: string; // e.g., "dr. NURLIA ..."
  triase: Triase;
  asalFasyankes?: string | null;
  tindakLanjut?: string | null; // e.g., "Pulang Diijinkan Dokter"
  tglReg: string;    // ISO or display string
  tglDibuat: string; // ISO or display string

  // UI state
  statusColor?: "normal" | "warning" | "ok"; // normal = default, warning = yellow, ok = green
  showOverdueBanner?: boolean;               // show "belum ditindak lanjut 1 jam" line before row
};

// --- Utils ---------------------------------------------------------

function clsx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function TriaseDot({ triase }: { triase: Triase }) {
  const color =
    triase === "merah"
      ? "bg-red-500"
      : triase === "kuning"
      ? "bg-yellow-400"
      : triase === "hijau"
      ? "bg-green-500"
      : triase === "biru"
      ? "bg-blue-500"
      : "bg-gray-300";
  return <span className={clsx("inline-block h-5 w-5 rounded-full", color)} />;
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-gray-300 bg-white px-2 py-0.5 text-xs font-medium">
      {children}
    </span>
  );
}

function useOutsideClose<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, onClose]);
  return ref;
}

// --- Demo data (replace with your API data) ------------------------

const demoRows: RegistrationRow[] = [
  {
    id: 1,
    noReg: "250822000134",
    noRm: "00162826",
    namaPasien: "SETYO WIYONO, Tn",
    penjamin: "BPJS",
    lokasiPelayanan: "RAWAT DARURAT LAINNYA",
    dpjp: "dr. WAHYU WICAKSONO",
    ppaPemeriksa: "dr. WAHYU WICAKSONO",
    triase: null,
    asalFasyankes: "",
    tindakLanjut: "",
    tglReg: "22-08-2025 11:10:24",
    tglDibuat: "22-08-2025 11:12:41",
    statusColor: "normal",
  },
  {
    id: 2,
    noReg: "250822000130",
    noRm: "00113691",
    namaPasien: "SRI UTAMI, Ny",
    penjamin: "BPJS",
    lokasiPelayanan: "RAWAT DARURAT LAINNYA",
    dpjp: "dr. WAHYU WICAKSONO",
    ppaPemeriksa: "dr. WAHYU WICAKSONO",
    triase: null,
    asalFasyankes: "",
    tindakLanjut: "",
    tglReg: "22-08-2025 10:06:35",
    tglDibuat: "22-08-2025 10:07:52",
    statusColor: "normal",
    showOverdueBanner: true,
  },
  {
    id: 3,
    noReg: "250822000129",
    noRm: "00162721",
    namaPasien: "ALIF HIDAYATUS SHOLIKAH, Nn",
    penjamin: "UMUM",
    lokasiPelayanan: "RAWAT DARURAT LAINNYA",
    dpjp: "dr. WAHYU WICAKSONO",
    ppaPemeriksa: "dr. WAHYU WICAKSONO",
    triase: "hijau",
    asalFasyankes: "",
    tindakLanjut: "Pulang Diijinkan Dokter",
    tglReg: "22-08-2025 10:05:40",
    tglDibuat: "22-08-2025 10:06:01",
    statusColor: "ok",
  },
  {
    id: 4,
    noReg: "250822000127",
    noRm: "00135014",
    namaPasien: "PITRI, Ny",
    penjamin: "BPJS",
    lokasiPelayanan: "RAWAT DARURAT LAINNYA",
    dpjp: "dr. WAHYU WICAKSONO",
    ppaPemeriksa: "dr. WAHYU WICAKSONO",
    triase: "kuning",
    asalFasyankes: "",
    tindakLanjut: "Rujuk Ruang INTAN",
    tglReg: "22-08-2025 09:54:47",
    tglDibuat: "22-08-2025 09:58:07",
    statusColor: "warning",
  },
  {
    id: 5,
    noReg: "250822000112",
    noRm: "00162817",
    namaPasien: "GHIBRAN MULYONO, An",
    penjamin: "UMUM",
    lokasiPelayanan: "RAWAT DARURAT ANAK",
    dpjp: "dr. NURLIA RIZKY ANDRI SEPTI WULAN",
    ppaPemeriksa: "dr. NURLIA RIZKY ANDRI SEPTI WULAN",
    triase: "hijau",
    asalFasyankes: "",
    tindakLanjut: "Pulang Diijinkan Dokter",
    tglReg: "22-08-2025 02:59:46",
    tglDibuat: "22-08-2025 03:12:00",
    statusColor: "ok",
  },
];

// --- Row menus -----------------------------------------------------

function RowMenu({
  onDetail,
  onEdit,
  onDelete,
  label = "Aksi",
}: {
  onDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div className="relative" ref={ref}>
      <button
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-50"
        onClick={() => setOpen((v) => !v)}
      >
        {label} <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute left-0 z-50 mt-1 w-36 overflow-hidden rounded-md border bg-white shadow-lg">
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onDetail();
            }}
          >
            <Eye size={14} /> Detail
          </button>
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <Edit size={14} /> Ubah
          </button>
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={14} /> Hapus
          </button>
        </div>
      )}
    </div>
  );
}

function PrintMenu({ onPrint }: { onPrint: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div className="relative" ref={ref}>
      <button
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-50"
        onClick={() => setOpen((v) => !v)}
      >
        Cetak <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-1 w-44 overflow-hidden rounded-md border bg-white shadow-lg">
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onPrint();
            }}
          >
            <Printer size={14} /> Ringkasan Kunjungan
          </button>
          <button
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50"
            onClick={() => {
              setOpen(false);
              onPrint();
            }}
          >
            <Printer size={14} /> Resep
          </button>
        </div>
      )}
    </div>
  );
}

// --- Main component ------------------------------------------------

export default function ERRegistrationTable({
  rows = demoRows,
}: {
  rows?: RegistrationRow[];
}) {
  const [perPage, setPerPage] = useState(100);

  const visible = useMemo(() => rows.slice(0, perPage), [rows, perPage]);

  return (
    <div className="w-full overflow-x-auto rounded-lg border bg-white">
      {/* Toolbar */}
      <div className="flex items-center gap-3 p-3">
        <label className="text-sm text-gray-700">
          Tampilkan{" "}
          <select
            className="mx-1 rounded-md border px-2 py-1 text-sm"
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>{" "}
          entri
        </label>
      </div>

      {/* Table */}
      <table className="min-w-[1200px] w-full border-t text-sm">
        <thead className="bg-gray-50">
          <tr className="text-left">
            <th className="px-3 py-2 w-14">NO</th>
            <th className="px-3 py-2 w-28">AKSI</th>
            <th className="px-3 py-2 w-64">TGL.REG</th>
            <th className="px-3 py-2">NO.REG</th>
            <th className="px-3 py-2">NO.RM</th>
            <th className="px-3 py-2 w-[220px]">NAMA PASIEN</th>
            <th className="px-3 py-2">PENJAMIN</th>
            <th className="px-3 py-2 w-[220px]">LOKASI PELAYANAN</th>
            <th className="px-3 py-2 w-[200px]">DPJP</th>
            <th className="px-3 py-2 w-[220px]">PPA PEMERIKSA</th>
            <th className="px-3 py-2">TRIASE</th>
            <th className="px-3 py-2">ASAL FASYANKES</th>
            <th className="px-3 py-2 w-[220px]">TINDAK LANJUT</th>
            <th className="px-3 py-2 w-28 text-right pr-4">CETAK</th>
          </tr>
        </thead>

        <tbody>
          {visible.map((r, idx) => (
            <FragmentRow key={r.id} index={idx + 1} row={r} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FragmentRow({ index, row }: { index: number; row: RegistrationRow }) {
  return (
    <>
      {row.showOverdueBanner && (
        <tr>
          <td colSpan={14} className="px-3 py-2 text-center text-xs text-red-600">
            Pasien ini belum ditindak lanjut lebih dari 1 jam
          </td>
        </tr>
      )}

      <tr
        className={clsx(
          "border-y",
          row.statusColor === "ok" && "bg-green-200/70",
          row.statusColor === "warning" && "bg-yellow-200/70"
        )}
      >
        <td className="px-3 py-3 align-top">{index}</td>

        {/* AKSI */}
        <td className="px-3 py-3 align-top">
          <RowMenu
            onDetail={() => console.log("detail", row.id)}
            onEdit={() => console.log("edit", row.id)}
            onDelete={() => console.log("delete", row.id)}
          />
        </td>

        {/* TGL.REG (two-line) */}
        <td className="px-3 py-3 align-top text-[13px] leading-5">
          <div>
            <span className="font-semibold">Tgl Reg:</span>
            <div>{row.tglReg}</div>
          </div>
          <div className="mt-2">
            <span className="font-semibold">Tgl Dibuat:</span>
            <div>{row.tglDibuat}</div>
          </div>
        </td>

        <td className="px-3 py-3 align-top">{row.noReg}</td>
        <td className="px-3 py-3 align-top">{row.noRm}</td>

        <td className="px-3 py-3 align-top">
          <a className="text-blue-700 underline-offset-2 hover:underline" href="#">
            {row.namaPasien}
          </a>
        </td>

        <td className="px-3 py-3 align-top">{row.penjamin}</td>
        <td className="px-3 py-3 align-top">{row.lokasiPelayanan}</td>

        <td className="px-3 py-3 align-top">
          <div>{row.dpjp}</div>
        </td>

        <td className="px-3 py-3 align-top">
          {row.ppaPemeriksa ? <Tag>{row.ppaPemeriksa}</Tag> : "-"}
        </td>

        <td className="px-3 py-3 align-top">
          <TriaseDot triase={row.triase} />
        </td>

        <td className="px-3 py-3 align-top">{row.asalFasyankes || "-"}</td>
        <td className="px-3 py-3 align-top">{row.tindakLanjut || "-"}</td>

        {/* CETAK */}
        <td className="px-3 py-3 align-top text-right pr-4">
          <PrintMenu onPrint={() => console.log("print", row.id)} />
        </td>
      </tr>
    </>
  );
}