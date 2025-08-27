"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Edit3, Save, X, Trash2, Plus } from "lucide-react";
import { useCan } from "@/lib/useCan";
import { serviceItem as mockCatalog } from "@/lib/mockServiceItem";

type SimpleServiceItem = { id: number; name: string; price: number; code?: string };

type Row = {
  rowId: number;
  dbId?: number;                 // ServiceOnServiceItem.id
  service?: SimpleServiceItem;
  serviceItemId?: number;
  quantity: number;
  isEditing: boolean;
  isNew: boolean;
};

type Props = { medicalRecordId: number | string };

export default function ServiceTable({ medicalRecordId }: Props) {
  const canCreate = useCan("Service", "create");
  const canUpdate = useCan("Service", "update");
  const canDelete = useCan("Service", "delete");

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<SimpleServiceItem[]>(mockCatalog);
  const nextRowId = useRef(1);

  // Build a normalized row list from either shape:
  //  A) [{ id, serviceItemId, quantity, serviceItem? }]
  //  B) [{ id, serviceItems: [{ id, serviceItemId, quantity, serviceItem? }, ...] }]
  const normalize = (data: any[]): Row[] => {
    const flat: Array<any> = Array.isArray(data)
      ? data.flatMap((d: any) =>
          Array.isArray(d?.serviceItems) ? d.serviceItems : [d]
        )
      : [];

    return flat
      .filter(Boolean)
      .map((d: any) => {
        const svc =
          d.serviceItem ??
          catalog.find((c) => c.id === (d.serviceItemId ?? d.serviceItem?.id));
        return {
          rowId: nextRowId.current++,
          dbId: d.id, // this should be the ServiceOnServiceItem.id in both shapes
          service: svc,
          serviceItemId: svc?.id ?? d.serviceItemId,
          quantity: Number(d.quantity ?? 1),
          isEditing: false,
          isNew: false,
        } as Row;
      });
  };

  const loadCatalog = async () => {
    try {
      const res = await fetch(`/api/service-items`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const json = await res.json();
      // Accept either { items: [...] } or plain array
      const items: any[] = Array.isArray(json?.items) ? json.items : Array.isArray(json) ? json : [];
      const mapped: SimpleServiceItem[] = items.map((x: any) => ({
        id: x.id,
        name: x.name,
        price: Number(x.price ?? 0),
        code: x.code ?? x.slug ?? undefined,
      }));
      if (mapped.length) setCatalog(mapped);
    } catch {
      // fallback to mockCatalog
    }
  };

  const loadRows = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/medical-records/${encodeURIComponent(String(medicalRecordId))}/services`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        let msg = `Failed to load (HTTP ${res.status})`;
        try {
          const j = await res.json();
          if (j?.message) msg = Array.isArray(j.message) ? j.message.join(", ") : j.message;
        } catch {}
        throw new Error(msg);
      }
      const json = await res.json();
      const list = Array.isArray(json?.items) ? json.items : Array.isArray(json) ? json : [];
      nextRowId.current = 1; // reset counter when reloading
      setRows(normalize(list));
    } catch (e: any) {
      setError(e?.message ?? "Failed to load services");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog().finally(loadRows);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicalRecordId]);

  const grandTotal = useMemo(
    () =>
      rows.reduce(
        (acc, r) => acc + (r.service?.price ?? 0) * (r.quantity || 0),
        0
      ),
    [rows]
  );

  const addRow = () => {
    if (!canCreate) return;
    setRows((prev) => [
      ...prev,
      {
        rowId: nextRowId.current++,
        quantity: 1,
        isEditing: true,
        isNew: true,
      },
    ]);
  };

  const setEditing = (rowId: number, editing: boolean) =>
    setRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, isEditing: editing } : r))
    );

  const saveRow = async (row: Row) => {
    if (!row.serviceItemId || row.quantity <= 0) return;
    setError(null);

    const base = `/api/medical-records/${encodeURIComponent(
      String(medicalRecordId)
    )}/services`;

    try {
      if (row.dbId) {
        // Update a specific ServiceOnServiceItem
        const res = await fetch(`${base}/${row.dbId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            serviceItemId: row.serviceItemId,
            quantity: row.quantity,
          }),
        });
        if (!res.ok) throw new Error(`Update failed (HTTP ${res.status})`);
      } else {
        // Create service (or append) with a single item
        const res = await fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            items: [{ serviceItemId: row.serviceItemId, quantity: row.quantity }],
          }),
        });
        if (!res.ok) throw new Error(`Create failed (HTTP ${res.status})`);
      }

      await loadRows(); // refresh to get real dbId/values
    } catch (e: any) {
      setError(e?.message ?? "Save failed");
      return;
    } finally {
      setEditing(row.rowId, false);
    }
  };

  const removeRow = async (row: Row) => {
    setError(null);
    if (!row.dbId) {
      // Not saved yet — just remove locally
      setRows((prev) => prev.filter((r) => r.rowId !== row.rowId));
      return;
    }

    try {
      const res = await fetch(
        `/api/medical-records/${encodeURIComponent(
          String(medicalRecordId)
        )}/services/${row.dbId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error(`Delete failed (HTTP ${res.status})`);
      await loadRows();
    } catch (e: any) {
      setError(e?.message ?? "Delete failed");
    }
  };

  return (
    <div className="p-4 border rounded-md">
      <div className="flex justify-between mb-2">
        <h2 className="font-bold">Medical Service Transactions</h2>
        <button
          onClick={addRow}
          disabled={!canCreate}
          className={`inline-flex items-center gap-2 px-3 py-1 rounded ${
            canCreate
              ? "bg-green-600 text-white hover:bg-green-800"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          <Plus size={16} /> Add Service
        </button>
      </div>

      {error && (
        <div className="mb-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-red-700 text-sm">
          {error}
        </div>
      )}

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
            <tr>
              <td colSpan={7} className="text-center p-4">
                Loading…
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center p-4">
                No services yet.
              </td>
            </tr>
          ) : (
            rows.map((r) => {
              const unit = r.service?.price ?? 0;
              const subtotal = unit * (r.quantity || 0);
              return (
                <tr key={r.rowId} className="odd:bg-white even:bg-gray-50">
                  <td className="border p-2 text-center">{r.rowId}</td>
                  <td className="border p-2">{r.service?.code ?? "—"}</td>
                  <td className="border p-2">
                    {r.isEditing ? (
                      <select
                        className="w-full border rounded p-1"
                        value={r.serviceItemId ?? ""}
                        onChange={(e) => {
                          const id = Number(e.target.value);
                          const svc = catalog.find((s) => s.id === id);
                          setRows((prev) =>
                            prev.map((row) =>
                              row.rowId === r.rowId
                                ? {
                                    ...row,
                                    service: svc,
                                    serviceItemId: svc?.id,
                                  }
                                : row
                            )
                          );
                        }}
                      >
                        <option value="">-- Choose --</option>
                        {catalog.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      r.service?.name ?? "-"
                    )}
                  </td>
                  <td className="border p-2 text-right">
                    {unit.toLocaleString()}
                  </td>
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
                                ? {
                                    ...row,
                                    quantity:
                                      parseInt(e.target.value, 10) || 1,
                                  }
                                : row
                            )
                          )
                        }
                      />
                    ) : (
                      r.quantity
                    )}
                  </td>
                  <td className="border p-2 text-right">
                    {subtotal.toLocaleString()}
                  </td>
                  <td className="border p-2 text-center">
                    {r.isEditing ? (
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => saveRow(r)}
                          disabled={!r.serviceItemId || r.quantity <= 0}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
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
                            canUpdate
                              ? "bg-blue-600 text-white hover:bg-blue-700"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }`}
                        >
                          <Edit3 size={16} /> Edit
                        </button>
                        <button
                          onClick={() => removeRow(r)}
                          disabled={!canDelete}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
                            canDelete
                              ? "bg-red-600 text-white hover:bg-red-700"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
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