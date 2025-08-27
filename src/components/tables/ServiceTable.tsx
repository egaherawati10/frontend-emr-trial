"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Edit3, Save, X, Trash2, Plus } from "lucide-react";
import { useCan } from "@/lib/useCan";
import { serviceItem as catalog } from "@/lib/mockServiceItem";

type SimpleServiceItem = { id: number; name: string; price: number; code?: string };

type Row = {
  rowId: number;
  dbId?: number;               // ServiceOnServiceItem.id
  service?: SimpleServiceItem;
  serviceItemId?: number;
  quantity: number;
  isEditing: boolean;
  isNew: boolean;
};

type Props = { medicalRecordId: number | string };
const API = process.env.NEXT_PUBLIC_API_URL!;

export default function ServiceTable({ medicalRecordId }: Props) {
  const { data: session } = useSession();
  const accessToken = (session as any)?.accessToken as string | undefined;

  const canCreate = useCan("Service", "create");
  const canUpdate = useCan("Service", "update");
  const canDelete = useCan("Service", "delete");

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const nextRowId = useRef(1);

  // Safe headers (no union type issue)
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/medical-records/${medicalRecordId}/services`, { headers });
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json(); // expect array of ServiceOnServiceItem DTOs

        const initial: Row[] = data.map((d: any) => {
          const svc = d.serviceItem ?? catalog.find((c) => c.id === d.serviceItemId);
          return {
            rowId: nextRowId.current++,
            dbId: d.id,
            service: svc,
            serviceItemId: svc?.id ?? d.serviceItemId,
            quantity: d.quantity,
            isEditing: false,
            isNew: false,
          };
        });
        setRows(initial);
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicalRecordId, accessToken]);

  const grandTotal = useMemo(
    () => rows.reduce((acc, r) => acc + (r.service?.price ?? 0) * (r.quantity || 0), 0),
    [rows]
  );

  const addRow = () => {
    if (!canCreate) return;
    setRows((prev) => [
      ...prev,
      { rowId: nextRowId.current++, quantity: 1, isEditing: true, isNew: true },
    ]);
  };

  const setEditing = (rowId: number, editing: boolean) =>
    setRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, isEditing: editing } : r)));

  const saveRow = async (row: Row) => {
    if (!row.serviceItemId) return;

    if (row.dbId) {
      await fetch(`${API}/medical-records/${medicalRecordId}/services/${row.dbId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ serviceItemId: row.serviceItemId, quantity: row.quantity }),
      });
    } else {
      await fetch(`${API}/medical-records/${medicalRecordId}/services`, {
        method: "POST",
        headers,
        body: JSON.stringify({ items: [{ serviceItemId: row.serviceItemId, quantity: row.quantity }] }),
      });
    }
    setEditing(row.rowId, false);
    setRows((prev) => prev.map((r) => (r.rowId === row.rowId ? { ...r, isNew: false } : r)));
  };

  const removeRow = async (row: Row) => {
    if (row.dbId) {
      await fetch(`${API}/medical-records/${medicalRecordId}/services/${row.dbId}`, {
        method: "DELETE",
        headers,
      });
    }
    setRows((prev) => prev.filter((r) => r.rowId !== row.rowId));
  };

  return (
    <div className="p-4 border rounded-md">
      <div className="flex justify-between mb-2">
        <h2 className="font-bold">Medical Service Transactions</h2>
        <button
          onClick={addRow}
          disabled={!canCreate}
          className={`inline-flex items-center gap-2 px-3 py-1 rounded ${
            canCreate ? "bg-green-600 text-white hover:bg-green-800" : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          <Plus size={16} /> Add Service
        </button>
      </div>

      <table className="w-full border-collapse border text-sm">
        <thead>
          <tr className="bg-green-600 text-white">
            <th className="border p-2">#</th>
            <th className="border p-2">Service Code</th>
            <th className="border p-2">Service Name</th>
            <th className="border p-2">Price</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">Sub Total</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={7} className="text-center p-4">Loading…</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={7} className="text-center p-4">No services yet.</td></tr>
          ) : (
            rows.map((r) => {
              const subtotal = (r.service?.price ?? 0) * (r.quantity || 0);
              return (
                <tr key={r.rowId} className="odd:bg-white even:bg-gray-50">
                  <td className="border p-2 text-center">{r.rowId}</td>
                  <td className="border p-2">{r.service?.code ?? "—"}</td>
                  <td className="border p-2">
                    {r.isEditing ? (
                      <select
                        className="w-full border rounded p-1"
                        value={r.service?.name || ""}
                        onChange={(e) => {
                          const svc = catalog.find((s) => s.name === e.target.value);
                          setRows((prev) =>
                            prev.map((row) =>
                              row.rowId === r.rowId ? { ...row, service: svc, serviceItemId: svc?.id } : row
                            )
                          );
                        }}
                      >
                        <option value="">-- Choose --</option>
                        {catalog.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    ) : (
                      r.service?.name ?? "-"
                    )}
                  </td>
                  <td className="border p-2 text-right">{(r.service?.price ?? 0).toLocaleString()}</td>
                  <td className="border p-2">
                    {r.isEditing ? (
                      <input
                        type="number"
                        className="w-20 border rounded p-1"
                        min={1}
                        value={r.quantity}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((row) =>
                              row.rowId === r.rowId
                                ? { ...row, quantity: parseInt(e.target.value, 10) || 1 }
                                : row
                            )
                          )
                        }
                      />
                    ) : (
                      r.quantity
                    )}
                  </td>
                  <td className="border p-2 text-right">{subtotal.toLocaleString()}</td>
                  <td className="border p-2 text-center">
                    {r.isEditing ? (
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => saveRow(r)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                        >
                          <Save size={16} /> Save
                        </button>
                        <button
                          onClick={() => setEditing(r.rowId, false)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
                        >
                          <X size={16} /> Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => setEditing(r.rowId, true)}
                          disabled={!canUpdate}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
                            canUpdate ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          <Edit3 size={16} /> Edit
                        </button>
                        <button
                          onClick={() => removeRow(r)}
                          disabled={!canDelete}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
                            canDelete ? "bg-red-600 text-white hover:bg-red-700" : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <div className="flex justify-end mt-2 font-bold">
        Grand Total: {grandTotal.toLocaleString()}
      </div>
    </div>
  );
}