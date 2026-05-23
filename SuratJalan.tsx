import { useState } from "react";
import {
  Truck,
  Plus,
  Trash2,
  Printer,
  XCircle,
  Eye,
  CheckCircle2,
  Clock,
  Package,
  Search,
  FileText,
} from "lucide-react";
import { DeliveryOrder, DeliveryItem, Invoice, Client } from "../types";

interface SuratJalanProps {
  deliveryOrders: DeliveryOrder[];
  invoices: Invoice[];
  clients: Client[];
  onSaveDelivery: (d: DeliveryOrder) => void;
  onUpdateStatus: (id: string, status: DeliveryOrder["status"]) => void;
  onDeleteDelivery: (id: string) => void;
  formatDate: (d: string) => string;
  setPage: (page: string) => void;
  /** Pre-fill from invoice when navigating from InvoiceList */
  prefillInvoiceId?: string;
}

const EMPTY_ITEM: DeliveryItem = { desc: "", qty: 1, unit: "pcs", notes: "" };

function newSJId(existing: DeliveryOrder[]): string {
  const nums = existing
    .map((d) => parseInt(d.id.replace("SJ-", ""), 10))
    .filter((n) => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `SJ-${String(next).padStart(3, "0")}`;
}

export default function SuratJalan({
  deliveryOrders,
  invoices,
  clients,
  onSaveDelivery,
  onUpdateStatus,
  onDeleteDelivery,
  formatDate,
  setPage,
  prefillInvoiceId,
}: SuratJalanProps) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | DeliveryOrder["status"]>("all");
  const [showForm, setShowForm] = useState(!!prefillInvoiceId);
  const [previewDO, setPreviewDO] = useState<DeliveryOrder | null>(null);

  // ─── Form State ──────────────────────────────────────────────────────────────
  const blankForm = (): Partial<DeliveryOrder> => {
    if (prefillInvoiceId) {
      const inv = invoices.find((i) => i.id === prefillInvoiceId);
      const cli = clients.find((c) => c.name === inv?.client);
      return {
        invoiceId: inv?.id ?? "",
        client: inv?.client ?? "",
        clientAddress: cli?.address ?? "",
        date: new Date().toISOString().split("T")[0],
        driver: "",
        vehicleNo: "",
        items: inv
          ? inv.items.map((it) => ({ desc: it.desc, qty: it.qty, unit: "pcs", notes: "" }))
          : [{ ...EMPTY_ITEM }],
        notes: "",
        status: "pending",
      };
    }
    return {
      invoiceId: "",
      client: "",
      clientAddress: "",
      date: new Date().toISOString().split("T")[0],
      driver: "",
      vehicleNo: "",
      items: [{ ...EMPTY_ITEM }],
      notes: "",
      status: "pending",
    };
  };

  const [form, setForm] = useState<Partial<DeliveryOrder>>(blankForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ─── When invoice picker changes ─────────────────────────────────────────────
  const handleInvoiceSelect = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    const cli = clients.find((c) => c.name === inv?.client);
    setForm((f) => ({
      ...f,
      invoiceId,
      client: inv?.client ?? f.client ?? "",
      clientAddress: cli?.address ?? f.clientAddress ?? "",
      items: inv
        ? inv.items.map((it) => ({ desc: it.desc, qty: it.qty, unit: "pcs", notes: "" }))
        : f.items ?? [{ ...EMPTY_ITEM }],
    }));
  };

  // ─── Item helpers ─────────────────────────────────────────────────────────────
  const setItem = (idx: number, field: keyof DeliveryItem, value: string | number) => {
    setForm((f) => {
      const items = [...(f.items ?? [])];
      items[idx] = { ...items[idx], [field]: value };
      return { ...f, items };
    });
  };

  const addItem = () =>
    setForm((f) => ({ ...f, items: [...(f.items ?? []), { ...EMPTY_ITEM }] }));

  const removeItem = (idx: number) =>
    setForm((f) => ({ ...f, items: (f.items ?? []).filter((_, i) => i !== idx) }));

  // ─── Validation & Save ───────────────────────────────────────────────────────
  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.client?.trim()) e.client = "Nama penerima wajib diisi.";
    if (!form.clientAddress?.trim()) e.clientAddress = "Alamat pengiriman wajib diisi.";
    if (!form.date) e.date = "Tanggal pengiriman wajib diisi.";
    if (!form.driver?.trim()) e.driver = "Nama pengantar wajib diisi.";
    if (!form.vehicleNo?.trim()) e.vehicleNo = "No. kendaraan wajib diisi.";
    if (!form.items?.length || form.items.some((it) => !it.desc.trim()))
      e.items = "Semua item harus memiliki deskripsi.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const newDO: DeliveryOrder = {
      id: newSJId(deliveryOrders),
      invoiceId: form.invoiceId ?? "",
      client: form.client!,
      clientAddress: form.clientAddress!,
      date: form.date!,
      driver: form.driver!,
      vehicleNo: form.vehicleNo!,
      items: form.items as DeliveryItem[],
      notes: form.notes,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    onSaveDelivery(newDO);
    setForm(blankForm());
    setErrors({});
    setShowForm(false);
    setPreviewDO(newDO);
  };

  // ─── Filtered list ────────────────────────────────────────────────────────────
  const filtered = deliveryOrders.filter((d) => {
    const matchStatus = filterStatus === "all" || d.status === filterStatus;
    const matchSearch =
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.client.toLowerCase().includes(search.toLowerCase()) ||
      d.invoiceId.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // ─── Print helper ─────────────────────────────────────────────────────────────
  const handlePrint = () => {
    const printArea = document.getElementById("sj-printable");
    if (!printArea) return;
    const orig = document.body.innerHTML;
    document.body.innerHTML = printArea.innerHTML;
    window.print();
    document.body.innerHTML = orig;
    window.location.reload();
  };

  // ═════════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Page Header ── */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-blue-600" />
            Surat Jalan
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Buat, kelola, dan cetak surat jalan pengiriman barang secara otomatis dari invoice.
          </p>
        </div>
        <button
          onClick={() => {
            setForm(blankForm());
            setErrors({});
            setShowForm(true);
          }}
          className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Buat Surat Jalan Baru
        </button>
      </div>

      {/* ── Create Form ── */}
      {showForm && (
        <div className="bg-white border border-blue-200 rounded-xl shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Form Surat Jalan
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Referensi Invoice */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Referensi Invoice <span className="text-slate-400 font-normal normal-case">(opsional — otomatis mengisi data barang)</span>
            </label>
            <select
              value={form.invoiceId ?? ""}
              onChange={(e) => handleInvoiceSelect(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
            >
              <option value="">-- Tidak ada referensi invoice --</option>
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.id} — {inv.client} ({formatDate(inv.date)})
                </option>
              ))}
            </select>
          </div>

          {/* Grid Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Nama Penerima / Klien <span className="text-red-500">*</span>
              </label>
              <input
                value={form.client ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
                placeholder="Nama perusahaan / penerima"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
              />
              {errors.client && <p className="text-xs text-red-500 mt-1">{errors.client}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Tanggal Pengiriman <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.date ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
              />
              {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Alamat Pengiriman <span className="text-red-500">*</span>
              </label>
              <input
                value={form.clientAddress ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, clientAddress: e.target.value }))}
                placeholder="Alamat lengkap tujuan pengiriman"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
              />
              {errors.clientAddress && (
                <p className="text-xs text-red-500 mt-1">{errors.clientAddress}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Nama Pengantar / Driver <span className="text-red-500">*</span>
              </label>
              <input
                value={form.driver ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, driver: e.target.value }))}
                placeholder="Nama kurir / pengantar"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
              />
              {errors.driver && <p className="text-xs text-red-500 mt-1">{errors.driver}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                No. Kendaraan <span className="text-red-500">*</span>
              </label>
              <input
                value={form.vehicleNo ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, vehicleNo: e.target.value }))}
                placeholder="Contoh: B 1234 ABC"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800"
              />
              {errors.vehicleNo && <p className="text-xs text-red-500 mt-1">{errors.vehicleNo}</p>}
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Daftar Barang <span className="text-red-500">*</span>
              </label>
              <button
                onClick={addItem}
                className="text-xs text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris
              </button>
            </div>
            {errors.items && <p className="text-xs text-red-500 mb-2">{errors.items}</p>}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-500 uppercase">#</th>
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-500 uppercase">Nama / Deskripsi Barang</th>
                    <th className="py-2 px-3 text-center text-xs font-bold text-slate-500 uppercase w-20">Qty</th>
                    <th className="py-2 px-3 text-center text-xs font-bold text-slate-500 uppercase w-24">Satuan</th>
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-500 uppercase">Keterangan</th>
                    <th className="py-2 px-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(form.items ?? []).map((item, idx) => (
                    <tr key={idx} className="bg-white hover:bg-slate-50/30">
                      <td className="py-2 px-3 text-slate-400 text-xs font-mono">{idx + 1}</td>
                      <td className="py-1.5 px-3">
                        <input
                          value={item.desc}
                          onChange={(e) => setItem(idx, "desc", e.target.value)}
                          placeholder="Nama barang..."
                          className="w-full px-2 py-1 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 bg-transparent"
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <input
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) => setItem(idx, "qty", parseInt(e.target.value) || 1)}
                          className="w-full px-2 py-1 border border-slate-200 rounded text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 bg-transparent"
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          value={item.unit}
                          onChange={(e) => setItem(idx, "unit", e.target.value)}
                          className="w-full px-2 py-1 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 bg-white"
                        >
                          {["pcs", "unit", "box", "karton", "kg", "liter", "set", "lusin"].map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-1.5 px-3">
                        <input
                          value={item.notes ?? ""}
                          onChange={(e) => setItem(idx, "notes", e.target.value)}
                          placeholder="Opsional..."
                          className="w-full px-2 py-1 border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 bg-transparent"
                        />
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        {(form.items ?? []).length > 1 && (
                          <button
                            onClick={() => removeItem(idx)}
                            className="text-rose-400 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Catatan Pengiriman <span className="text-slate-400 font-normal normal-case">(opsional)</span>
            </label>
            <textarea
              value={form.notes ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Instruksi khusus pengiriman, kondisi barang, dll..."
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50/50 text-slate-800 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-500/10 transition-all flex items-center gap-2"
            >
              <Truck className="w-4 h-4" />
              Simpan & Lihat Surat Jalan
            </button>
          </div>
        </div>
      )}

      {/* ── List ── */}
      <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm p-6">
        {/* Filter bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-5">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              placeholder="Cari no. SJ, klien, atau invoice..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-slate-800"
            />
          </div>
          <div className="flex border border-slate-200 rounded-lg p-1 bg-slate-50/50 overflow-x-auto max-w-full">
            {(["all", "pending", "delivered", "cancelled"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  filterStatus === s
                    ? "bg-white text-blue-600 shadow-sm border border-slate-100"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {{ all: "Semua", pending: "Proses", delivered: "Terkirim", cancelled: "Dibatalkan" }[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/50">
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">No. SJ</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Ref. Invoice</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Penerima</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Tgl. Kirim</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Driver</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Status</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-sm text-blue-600 font-mono">{d.id}</td>
                  <td className="py-4 px-6 text-xs font-mono text-slate-500">
                    {d.invoiceId || <span className="text-slate-300">—</span>}
                  </td>
                  <td className="py-4 px-6 font-semibold text-slate-800 text-sm">{d.client}</td>
                  <td className="py-4 px-6 text-slate-500 text-xs font-medium">{formatDate(d.date)}</td>
                  <td className="py-4 px-6 text-slate-600 text-xs">{d.driver}</td>
                  <td className="py-4 px-6 text-center">
                    <StatusBadgeSJ status={d.status} />
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex justify-center items-center gap-1.5">
                      <button
                        onClick={() => setPreviewDO(d)}
                        title="Lihat & Cetak"
                        className="p-1 px-2.5 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 text-slate-600 text-xs font-medium flex items-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Lihat
                      </button>
                      {d.status === "pending" && (
                        <button
                          onClick={() => onUpdateStatus(d.id, "delivered")}
                          title="Tandai Terkirim"
                          className="p-1.5 text-emerald-600 border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100 rounded-md transition-all text-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm(`Hapus surat jalan ${d.id}?`)) onDeleteDelivery(d.id);
                        }}
                        className="p-1.5 text-rose-500 border border-rose-100 bg-rose-50/50 hover:bg-rose-100 rounded-md transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="text-3xl mb-2">🚚</div>
                    <div className="text-sm font-semibold">Belum Ada Surat Jalan</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Klik "Buat Surat Jalan Baru" atau tekan tombol Surat Jalan dari halaman Invoice.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          PREVIEW / PRINT MODAL
      ════════════════════════════════════════════════════════ */}
      {previewDO && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-3xl flex flex-col max-h-[90vh]">
            {/* Modal header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
              <div className="flex gap-2 items-center">
                <Truck className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  Pratinjau Surat Jalan ({previewDO.id})
                </h3>
              </div>
              <button
                onClick={() => setPreviewDO(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Printable area */}
            <div className="flex-1 overflow-y-auto p-8" id="sj-printable">
              <div className="border border-slate-200 rounded-lg p-8 shadow-sm">
                {/* Letterhead */}
                <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-xs shadow">FS</div>
                      <span className="font-black text-xl text-slate-900 tracking-tight">FakturStock Corp</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Jl. Jenderal Sudirman No. 45, Jakarta Selatan 12190<br />
                      Telp: (021) 5092-2340 • Email: logistik@fakturstock.com
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Dokumen Pengiriman</div>
                    <div className="text-2xl font-black text-slate-900 tracking-tight">SURAT JALAN</div>
                    <div className="text-base font-bold text-blue-600 font-mono mt-1">{previewDO.id}</div>
                    {previewDO.invoiceId && (
                      <div className="text-xs text-slate-400 mt-0.5">Ref: {previewDO.invoiceId}</div>
                    )}
                  </div>
                </div>

                {/* Meta info grid */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-6 text-sm">
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dikirim Kepada</div>
                    <div className="font-bold text-slate-800">{previewDO.client}</div>
                    <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{previewDO.clientAddress}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tgl. Pengiriman</div>
                      <div className="font-semibold text-slate-800 text-xs">{formatDate(previewDO.date)}</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Driver / Kurir</div>
                      <div className="font-semibold text-slate-800 text-xs">{previewDO.driver}</div>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 col-span-2">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">No. Kendaraan</div>
                      <div className="font-bold text-slate-800 font-mono tracking-widest">{previewDO.vehicleNo}</div>
                    </div>
                  </div>
                </div>

                {/* Items table */}
                <table className="w-full text-left border-collapse mb-6">
                  <thead>
                    <tr className="bg-slate-800 text-white">
                      <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wide w-8">No.</th>
                      <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wide">Nama / Deskripsi Barang</th>
                      <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wide text-center w-16">Qty</th>
                      <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wide text-center w-20">Satuan</th>
                      <th className="py-2.5 px-3 text-xs font-bold uppercase tracking-wide">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {previewDO.items.map((item, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                        <td className="py-3 px-3 text-slate-400 text-xs font-mono">{idx + 1}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800 text-sm">{item.desc}</td>
                        <td className="py-3 px-3 text-center font-bold font-mono text-slate-700">{item.qty}</td>
                        <td className="py-3 px-3 text-center text-slate-600 text-xs">{item.unit}</td>
                        <td className="py-3 px-3 text-xs text-slate-500">{item.notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Notes */}
                {previewDO.notes && (
                  <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">Catatan Pengiriman</div>
                    <p className="text-xs text-amber-800 leading-relaxed">{previewDO.notes}</p>
                  </div>
                )}

                {/* Signature block */}
                <div className="flex justify-between mt-10 pt-6 border-t border-dashed border-slate-200 text-center text-xs text-slate-500">
                  <div className="w-44 space-y-10">
                    <span className="font-semibold text-slate-600">Dikirim Oleh,</span>
                    <div>
                      <div className="border-b border-slate-400 pb-1 font-bold text-slate-800">{previewDO.driver}</div>
                      <div className="text-[10px] mt-1 text-slate-400">Pengantar / Driver</div>
                    </div>
                  </div>
                  <div className="w-44 space-y-10">
                    <span className="font-semibold text-slate-600">Diterima Oleh,</span>
                    <div>
                      <div className="border-b border-slate-400 pb-1 text-slate-300">__________________</div>
                      <div className="text-[10px] mt-1 text-slate-400">Nama & Tanda Tangan</div>
                    </div>
                  </div>
                  <div className="w-44 space-y-10">
                    <span className="font-semibold text-slate-600">Mengetahui,</span>
                    <div>
                      <div className="border-b border-slate-400 pb-1 text-slate-300">__________________</div>
                      <div className="text-[10px] mt-1 text-slate-400">Gudang / Supervisor</div>
                    </div>
                  </div>
                </div>

                {/* Footer note */}
                <div className="mt-6 text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
                  Dokumen ini merupakan bukti resmi pengiriman barang dari FakturStock Corp.
                  Harap ditanda-tangani dan dikembalikan sebagai konfirmasi penerimaan.
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
              <div className="flex items-center gap-3">
                <StatusBadgeSJ status={previewDO.status} />
                {previewDO.status === "pending" && (
                  <button
                    onClick={() => {
                      onUpdateStatus(previewDO.id, "delivered");
                      setPreviewDO({ ...previewDO, status: "delivered" });
                    }}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Tandai Terkirim
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Cetak / Simpan PDF
                </button>
                <button
                  onClick={() => setPreviewDO(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold transition-all shadow-md shadow-blue-500/10"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadgeSJ({ status }: { status: DeliveryOrder["status"] }) {
  const cfg = {
    pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: <Clock className="w-3 h-3" />, label: "Dalam Proses" },
    delivered: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <CheckCircle2 className="w-3 h-3" />, label: "Terkirim" },
    cancelled: { cls: "bg-slate-100 text-slate-500 border-slate-200", icon: <XCircle className="w-3 h-3" />, label: "Dibatalkan" },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}
