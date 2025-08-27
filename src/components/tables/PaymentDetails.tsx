"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
// Keep your existing imports if you still sometimes pass props
import { Payment } from "@/types/payment";
import { PaymentItem } from "@/types/paymentItem";

interface PaymentDetailsProps {
  patientId: number;
  payments?: Payment[];
  paymentItems?: PaymentItem[];
}

const API = process.env.NEXT_PUBLIC_API_URL!;

export default function PaymentDetails({
  patientId,
  payments: paymentsProp,
  paymentItems: paymentItemsProp,
}: PaymentDetailsProps) {
  const { data: session } = useSession();
  const accessToken = (session as any)?.accessToken as string | undefined;

  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState<any[] | null>(paymentsProp ?? null);
  const [items, setItems] = useState<any[] | null>(paymentItemsProp ?? null);
  const [error, setError] = useState<string | null>(null);

  const headers: HeadersInit = useMemo(
    () => ({
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    }),
    [accessToken]
  );

  useEffect(() => {
    if (paymentsProp && paymentItemsProp) return; 
    if (!accessToken) return;

    const run = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1) Payments for patient
        const payRes = await fetch(`${API}/patients/${patientId}/payments`, { headers });
        if (!payRes.ok) throw new Error(await payRes.text());
        const payData = await payRes.json(); // expect array
        setPayments(payData);

        // 2) Choose latest payment (paidAt > issuedAt)
        const sortDate = (p: any) =>
          new Date(p?.paidAt ?? p?.issuedAt ?? p?.paymentDate ?? 0).getTime();
        const latest = [...(payData ?? [])].sort((a, b) => sortDate(b) - sortDate(a))[0];

        if (!latest) {
          setItems([]);
          return;
        }

        // 3) Items for that payment
        const itemRes = await fetch(`${API}/payments/${latest.id}/items`, { headers });
        if (!itemRes.ok) throw new Error(await itemRes.text());
        const itemData = await itemRes.json(); // expect array
        setItems(itemData);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load payment details.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [paymentsProp, paymentItemsProp, accessToken, patientId, headers]);

  // Compute latest payment even when using props
  const latestPayment = useMemo(() => {
    const list = payments ?? [];
    if (!list.length) return undefined;
    const sortDate = (p: any) =>
      new Date(p?.paidAt ?? p?.issuedAt ?? (p as any)?.paymentDate ?? 0).getTime();
    return [...list].sort((a, b) => sortDate(b) - sortDate(a))[0];
  }, [payments]);

  // Partition items by your schema fields
  const relatedItems = useMemo(() => {
    if (!items) return [];
    // If props were provided, they may include items for other payments;
    // keep only those of the latest payment.
    return items.filter((it: any) => it.paymentId === latestPayment?.id);
  }, [items, latestPayment?.id]);

  const serviceItems = relatedItems.filter((i: any) => i.serviceOnServiceItemId);
  const prescriptionItems = relatedItems.filter((i: any) => i.prescriptionItemId);

  const totalAmount = latestPayment?.totalAmount ?? 0;

  return (
    <section className="bg-white p-6 rounded-xl shadow-md border">
      <h2 className="text-lg font-semibold text-green-900 mb-4">Payment Details</h2>

      {loading && <div className="text-sm text-gray-600 mb-3">Loading…</div>}
      {error && (
        <div className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Services */}
      {serviceItems.length > 0 && (
        <>
          <h3 className="text-md font-medium mb-2 text-gray-700">Services</h3>
          <table className="w-full text-sm border mb-4">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-2 border">Description</th>
                <th className="text-right p-2 border">Amount (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {serviceItems.map((item: any) => (
                <tr key={item.id}>
                  <td className="p-2 border">
                    {/* serviceOnServiceItemId points to the junction row; link to a detail page if you have one */}
                    <Link
                      href={`/services/${item.serviceOnServiceItemId}`}
                      className="text-green-700 hover:underline"
                    >
                      {item.description ?? "Service"}
                    </Link>
                  </td>
                  <td className="p-2 border text-right">
                    {Number(item.amount ?? 0).toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Prescriptions */}
      {prescriptionItems.length > 0 && (
        <>
          <h3 className="text-md font-medium mb-2 text-gray-700">Prescriptions</h3>
          <table className="w-full text-sm border mb-4">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-2 border">Description</th>
                <th className="text-right p-2 border">Amount (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {prescriptionItems.map((item: any) => (
                <tr key={item.id}>
                  <td className="p-2 border">
                    {/* prescriptionItemId points to a prescription-item row */}
                    <Link
                      href={`/pharmacy/${item.prescriptionItemId}`}
                      className="text-green-700 hover:underline"
                    >
                      {item.description ?? "Prescription"}
                    </Link>
                  </td>
                  <td className="p-2 border text-right">
                    {Number(item.amount ?? 0).toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Total */}
      <div className="flex justify-between border-t pt-3 mt-4 font-bold">
        <span>Total</span>
        <span>Rp {Number(totalAmount).toLocaleString("id-ID")}</span>
      </div>
    </section>
  );
}