"use client";

import { useState } from "react";

export default function TransaksiPage() {
  const [query, setQuery] = useState("");
  const [services, setServices] = useState<any[]>([]);
  const [form, setForm] = useState({
    kodePelayanan: "",
    namaPelayanan: "",
    harga: 0,
    banyaknya: 1,
    diskon: 0,
  });

  // search layanan
  async function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);

    if (val.length >= 2) {
      const res = await fetch(`/api/services?q=${val}`);
      const data = await res.json();
      setServices(data);
    } else {
      setServices([]);
    }
  }

  // select layanan
  function handleSelect(service: any) {
    setForm({
      ...form,
      kodePelayanan: service.kode,
      namaPelayanan: service.nama,
      harga: service.harga,
    });
    setServices([]);
    setQuery(service.nama);
  }

  // submit transaksi
  async function handleSubmit() {
    await fetch("/api/transaksi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    alert("Transaksi berhasil disimpan!");
    setForm({
      kodePelayanan: "",
      namaPelayanan: "",
      harga: 0,
      banyaknya: 1,
      diskon: 0,
    });
    setQuery("");
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-xl font-bold mb-4">Transaksi Layanan Medis</h1>

      <input
        value={query}
        onChange={handleSearch}
        placeholder="Cari pelayanan..."
        className="border p-2 w-full mb-2 rounded"
      />

      {services.length > 0 && (
        <ul className="border rounded bg-white shadow-md">
          {services.map((s) => (
            <li
              key={s.id}
              onClick={() => handleSelect(s)}
              className="p-2 hover:bg-green-100 cursor-pointer"
            >
              {s.kode} - {s.nama} (Rp {s.harga})
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-2">
        <input
          value={form.kodePelayanan}
          readOnly
          className="border p-2 w-full rounded bg-gray-100"
          placeholder="Kode Pelayanan"
        />
        <input
          value={form.namaPelayanan}
          readOnly
          className="border p-2 w-full rounded bg-gray-100"
          placeholder="Nama Pelayanan"
        />
        <input
          type="number"
          value={form.harga}
          readOnly
          className="border p-2 w-full rounded bg-gray-100"
          placeholder="Harga"
        />
        <input
          type="number"
          value={form.banyaknya}
          onChange={(e) =>
            setForm({ ...form, banyaknya: parseInt(e.target.value) })
          }
          className="border p-2 w-full rounded"
          placeholder="Banyaknya"
        />
        <input
          type="number"
          value={form.diskon}
          onChange={(e) =>
            setForm({ ...form, diskon: parseInt(e.target.value) })
          }
          className="border p-2 w-full rounded"
          placeholder="Diskon"
        />
      </div>

      <button
        onClick={handleSubmit}
        className="mt-4 w-full bg-green-700 hover:bg-green-900 text-white rounded p-2"
      >
        Simpan Transaksi
      </button>
    </div>
  );
}