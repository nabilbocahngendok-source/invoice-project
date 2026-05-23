import { useState } from "react";
import { 
  Search, 
  Eye, 
  Trash2, 
  FileSpreadsheet, 
  Printer, 
  Building2,
  Calendar,
  Truck,
  XCircle
} from "lucide-react";
import { Invoice } from "../types";

interface InvoiceListProps {
  invoices: Invoice[];
  setPage: (page: string) => void;
  formatRupiah: (n: number) => string;
  formatDate: (d: string) => string;
  onDeleteInvoice: (id: string, restoreStock: boolean) => void;
  onCreateSuratJalan: (invoiceId: string) => void;
}

export default function InvoiceList({ invoices, setPage, formatRupiah, formatDate, onDeleteInvoice, onCreateSuratJalan }: InvoiceListProps) {
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const filtered = invoices.filter((inv) => {
    const matchFilter = filter === "all" || inv.status === filter;
    const matchSearch =
      inv.id.toLowerCase().includes(search.toLowerCase()) ||
      inv.client.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleDelete = (id: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus invoice ${id}? Stok barang dari invoice ini akan dikembalikan secara otomatis ke dalam inventori.`)) {
      onDeleteInvoice(id, true);
      if (selectedInvoice && selectedInvoice.id === id) {
        setSelectedInvoice(null);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Daftar Invoice</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola penjualan, cetak faktur, pantau pelunasan, dan batalkan tagihan.</p>
        </div>
        <button
          onClick={() => setPage("create")}
          className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-all"
        >
          + Buat Invoice Baru
        </button>
      </div>

      {/* Filter and Search Card */}
      <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              placeholder="Cari kode invoice atau nama klien..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-slate-800"
            />
          </div>
          <div className="flex border border-slate-200 rounded-lg p-1 bg-slate-50/50 overflow-x-auto max-w-full">
            {["all", "paid", "pending", "overdue", "draft"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  filter === f
                    ? "bg-white text-blue-650 shadow-sm border border-slate-100"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {{ all: "Semua", paid: "Lunas", pending: "Menunggu", overdue: "Terlambat", draft: "Draft" }[f]}
              </button>
            ))}
          </div>
        </div>

        {/* Invoice Table */}
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/50">
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider">No. Invoice</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider">Klien</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider">Tanggal Penerbitan</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider">Jatuh Tempo</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider text-right">Total Invoice</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider text-center">Status</th>
                <th className="py-3 px-6 text-xs font-bold text-slate-450 uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-bold text-sm text-blue-600">{inv.id}</td>
                  <td className="py-4 px-6 font-semibold text-slate-800 text-sm">{inv.client}</td>
                  <td className="py-4 px-6 text-slate-500 text-xs font-medium">{formatDate(inv.date)}</td>
                  <td className={`py-4 px-6 text-xs font-medium ${inv.status === "overdue" ? "text-rose-600 font-bold" : "text-slate-500"}`}>
                    {formatDate(inv.due)}
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-800 text-sm text-right">{formatRupiah(inv.total)}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                      inv.status === "paid" 
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                        : inv.status === "pending" 
                        ? "bg-amber-50 text-amber-700 border border-amber-200" 
                        : inv.status === "overdue"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {inv.status === "paid" ? "Lunas" : inv.status === "pending" ? "Menunggu" : inv.status === "overdue" ? "Terlambat" : "Draft"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button 
                        onClick={() => setSelectedInvoice(inv)}
                        title="Lihat Detail Faktur"
                        className="p-1 px-2.5 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 hover:border-slate-300 text-slate-600 text-xs font-medium flex items-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Pratinjau
                      </button>
                      <button 
                        onClick={() => onCreateSuratJalan(inv.id)}
                        title="Buat Surat Jalan dari Invoice ini"
                        className="p-1 px-2.5 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 hover:border-blue-300 text-blue-600 text-xs font-medium flex items-center gap-1.5 transition-all"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Surat Jalan
                      </button>
                      <button 
                        onClick={() => handleDelete(inv.id)}
                        title="Batalkan Invoice & Kembalikan Stok"
                        className="p-1.5 text-rose-500 border border-rose-100 bg-rose-50/50 hover:bg-rose-100 hover:text-rose-650 rounded-md transition-all scale-95 hover:scale-100"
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
                    <div className="text-3xl mb-2">📄</div>
                    <div className="text-sm font-semibold">Tidak Ada Hasil Ditemukan</div>
                    <div className="text-xs text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter status Anda.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice HTML Document Preview Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-3xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
              <div className="flex gap-2 items-center">
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-base">Pratinjau Faktur Resmi ({selectedInvoice.id})</h3>
              </div>
              <button 
                onClick={() => setSelectedInvoice(null)}
                className="p-1.5 hover:bg-slate-250/20 text-slate-400 hover:text-slate-650 rounded-full transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content - Printable Invoice Body */}
            <div className="flex-1 overflow-y-auto p-8" id="invoice-printable">
              <div className="border border-slate-200 rounded-lg p-6 min-h-[500px] shadow-sm relative">
                {/* Draft stamp */}
                {selectedInvoice.status === "draft" && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-dashed border-slate-300 text-slate-300 uppercase font-black text-6xl tracking-widest rotate-12 opacity-30 select-none">
                    Draft Only
                  </div>
                )}
                {/* Paid stamp */}
                {selectedInvoice.status === "paid" && (
                  <div className="absolute top-10 right-10 border-4 border-double border-emerald-500 rounded text-emerald-500 uppercase font-bold text-sm tracking-widest px-3 py-1 rotate-6 opacity-80 select-none">
                    LUNAS - PAID
                  </div>
                )}

                {/* Corporate Header */}
                <div className="flex justify-between items-start gap-6 border-b border-slate-100 pb-6 mb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-xs">FS</div>
                      <span className="font-bold text-lg text-slate-800">FakturStock Corp</span>
                    </div>
                    <p className="text-xs text-slate-405 leading-relaxed">
                      Jl. Jenderal Sudirman No. 45<br/>
                      Kawasan Bisnis Sudirman, Jakarta Selatan 12190<br/>
                      Telp: (021) 5092-2340 • Email: finance@fakturstock.com
                    </p>
                  </div>
                  <div className="text-right space-y-1.5">
                    <h2 className="text-xl font-bold text-slate-800 tracking-wider">FAKTUR PENJUALAN</h2>
                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-[0.05em]">INVOICE</div>
                    <div className="text-sm font-bold text-blue-600 font-mono pt-1">{selectedInvoice.id}</div>
                  </div>
                </div>

                {/* Invoice Meta Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm text-slate-700 bg-slate-50/50 p-4 rounded-lg border border-slate-150 mb-6">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Diterbitan Kepada</span>
                    <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {selectedInvoice.client}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1 font-sans">Tanggal Transaksi</span>
                    <div className="font-medium text-slate-800 flex items-center gap-1.5 mb-1 text-xs">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(selectedInvoice.date)}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1 font-sans">Jatuh Tempo</span>
                    <div className="font-medium text-rose-600 flex items-center gap-1.5 mb-1 text-xs font-bold">
                      <Calendar className="w-3.5 h-3.5 text-rose-400" />
                      {formatDate(selectedInvoice.due)}
                    </div>
                  </div>
                </div>

                {/* Items Invoice Table */}
                <div className="mb-6">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-slate-200 bg-slate-100/50">
                        <th className="py-2.5 px-3 text-xs font-bold text-slate-500 uppercase">Item / Deskripsi</th>
                        <th className="py-2.5 px-3 text-xs font-bold text-slate-500 uppercase text-center w-16">Kode</th>
                        <th className="py-2.5 px-3 text-xs font-bold text-slate-500 uppercase text-center w-12">Qty</th>
                        <th className="py-2.5 px-3 text-xs font-bold text-slate-500 uppercase text-right w-36">Harga Satuan</th>
                        <th className="py-2.5 px-2 text-xs font-bold text-slate-500 uppercase text-right w-36">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {selectedInvoice.items?.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/20">
                          <td className="py-3 px-3">
                            <span className="font-semibold text-slate-800 block">{item.desc}</span>
                          </td>
                          <td className="py-3 px-3 text-center text-xs font-mono text-slate-450 uppercase">
                            {item.productId !== "manual" ? item.productId : "-"}
                          </td>
                          <td className="py-3 px-3 text-center text-slate-700 font-mono">{item.qty}</td>
                          <td className="py-3 px-3 text-right text-slate-720 font-mono">{formatRupiah(item.price)}</td>
                          <td className="py-3 px-2 text-right font-semibold text-slate-800 font-mono">{formatRupiah(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary block */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 border-t border-slate-100 pt-5">
                  <div className="md:col-span-7 space-y-1.5">
                    {selectedInvoice.notes && (
                      <>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Syarat & Ketentuan Tambahan</span>
                        <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-md border border-slate-100 max-h-24 overflow-y-auto">
                          {selectedInvoice.notes}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="md:col-span-5 text-sm space-y-2 text-slate-705">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Subtotal:</span>
                      <span className="font-semibold font-mono">{formatRupiah(selectedInvoice.subtotal)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1">
                        Pajak (PPN {selectedInvoice.taxPercent}%):
                      </span>
                      <span className="font-semibold text-xs font-mono text-slate-500">{formatRupiah(selectedInvoice.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-150 pt-2 text-base font-bold text-slate-800">
                      <span>Total Tagihan:</span>
                      <span className="text-blue-600 font-mono">{formatRupiah(selectedInvoice.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Signature Block */}
                <div className="flex justify-end gap-12 mt-12 text-center text-xs text-slate-500 border-t border-dashed border-slate-150 pt-6">
                  <div className="w-40 space-y-12">
                    <span>Hormat Kami,</span>
                    <div className="font-bold text-slate-800 border-b border-slate-350 pb-0.5">Andi Wijaya</div>
                    <span className="text-[10px] text-slate-400 block font-medium">Finance & Admin Manager</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
              <span className="text-xs text-slate-400">Status Faktur: <StatusBadge status={selectedInvoice.status} /></span>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 border border-slate-250/80 rounded-lg text-slate-700 hover:bg-slate-100 text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Cetak / Simpan PDF
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold transition-all shadow-md shadow-blue-500/10"
                >
                  Selesai Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reuse Status Badge Helper with Tailwind UI
function StatusBadge({ status }: { status: "paid" | "pending" | "overdue" | "draft" }) {
  const cfg = {
    paid: { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Lunas" },
    pending: { bg: "bg-amber-50 text-amber-700 border-amber-200", label: "Menunggu" },
    overdue: { bg: "bg-rose-50 text-rose-700 border-rose-200", label: "Terlambat" },
    draft: { bg: "bg-slate-100 text-slate-500 border-slate-200", label: "Draft" },
  }[status] || { bg: "bg-slate-100 text-slate-500 border-slate-200", label: status };

  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} border`}>
      {cfg.label}
    </span>
  );
}
