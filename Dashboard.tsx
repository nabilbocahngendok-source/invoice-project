import { 
  DollarSign, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Plus, 
  ArrowRight,
  PackageCheck
} from "lucide-react";
import { Invoice, Product } from "../types";

interface DashboardProps {
  invoices: Invoice[];
  products: Product[];
  setPage: (page: string) => void;
  formatRupiah: (n: number) => string;
  formatDate: (d: string) => string;
}

export default function Dashboard({ invoices, products, setPage, formatRupiah, formatDate }: DashboardProps) {
  const total = invoices.reduce((s, i) => s + i.total, 0);
  const paid = invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const pending = invoices.filter(i => i.status === "pending").reduce((s, i) => s + i.total, 0);
  const overdue = invoices.filter(i => i.status === "overdue").reduce((s, i) => s + i.total, 0);

  // Inventory stats: items with low stock or out of stock
  const lowStockProducts = products.filter(p => p.stock <= p.minStock);
  const outOfStockCount = products.filter(p => p.stock === 0).length;

  const stats = [
    { 
      label: "Total Invoice", 
      value: formatRupiah(total), 
      sub: `${invoices.length} invoice terbit`, 
      color: "border-blue-500 text-blue-600 bg-blue-50", 
      icon: DollarSign 
    },
    { 
      label: "Sudah Dibayar (Lunas)", 
      value: formatRupiah(paid), 
      sub: `${invoices.filter(i=>i.status==="paid").length} invoice lunas`, 
      color: "border-emerald-500 text-emerald-600 bg-emerald-50", 
      icon: CheckCircle 
    },
    { 
      label: "Menunggu Pembayaran", 
      value: formatRupiah(pending + overdue), 
      sub: `${invoices.filter(i=>["pending","overdue"].includes(i.status)).length} tertunda/terlambat`, 
      color: "border-amber-500 text-amber-600 bg-amber-50", 
      icon: Clock 
    },
    { 
      label: "Peringatan Stok Rendah", 
      value: `${lowStockProducts.length} Produk`, 
      sub: `${outOfStockCount} produk habis`, 
      color: lowStockProducts.length > 0 ? "border-rose-500 text-rose-600 bg-rose-50" : "border-slate-300 text-slate-500 bg-slate-50", 
      icon: AlertTriangle 
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Ringkasan Faktur & Stok</h1>
          <p className="text-sm text-slate-500 mt-1">Sistem invoicing otomatis yang terhubung langsung ke inventori barang Anda.</p>
        </div>
        <div className="flex gap-3">
          <button
            id="btn-add-product"
            onClick={() => setPage("inventory")}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-sm font-semibold text-slate-700 bg-white rounded-lg hover:bg-slate-50 shadow-sm transition-all"
          >
            <PackageCheck className="w-4 h-4" />
            Atur Stok
          </button>
          <button
            id="btn-create-invoice"
            onClick={() => setPage("create")}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-all"
          >
            <Plus className="w-4 h-4" />
            Buat Invoice Baru
          </button>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className={`bg-white border-l-4 ${s.color.split(" ")[0]} border border-slate-200/80 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-150`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.label}</span>
                  <h3 className="text-xl font-bold text-slate-800 mt-1">{s.value}</h3>
                  <span className="text-xs text-slate-500 font-medium block mt-1">{s.sub}</span>
                </div>
                <div className={`p-2 rounded-lg ${s.color.split(" ")[2]}`}>
                  <Icon className={`w-5 h-5 ${s.color.split(" ")[1]}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Invoice Terbaru</h2>
              <p className="text-xs text-slate-500 mt-0.5">Daftar transaksi penjualan terakhir yang diterbitkan.</p>
            </div>
            <button 
              onClick={() => setPage("invoices")} 
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-all"
            >
              Lihat semua <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 pb-3">
                  <th className="py-3 px-2 text-xs font-semibold text-slate-400 capitalize">No. Invoice</th>
                  <th className="py-3 px-2 text-xs font-semibold text-slate-400 capitalize">Klien</th>
                  <th className="py-3 px-2 text-xs font-semibold text-slate-400 capitalize">Tanggal</th>
                  <th className="py-3 px-2 text-xs font-semibold text-slate-400 capitalize text-right">Total</th>
                  <th className="py-3 px-2 text-xs font-semibold text-slate-400 capitalize text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3.5 px-2 font-bold text-sm text-blue-600">{inv.id}</td>
                    <td className="py-3.5 px-2 font-medium text-slate-800 text-sm">{inv.client}</td>
                    <td className="py-3.5 px-2 text-slate-500 text-xs">{formatDate(inv.date)}</td>
                    <td className="py-3.5 px-2 font-bold text-slate-800 text-sm text-right">{formatRupiah(inv.total)}</td>
                    <td className="py-3.5 px-2 text-center">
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
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-sm">
                      Belum ada data invoice terbit.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-time Inventory Alerts Panel */}
        <div className="bg-white border border-slate-200/80 rounded-xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Alert Stok Barang</h2>
                <p className="text-xs text-slate-500 mt-0.5">Stok kritis yang memerlukan restock secepatnya.</p>
              </div>
              <button 
                onClick={() => setPage("inventory")} 
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-all"
              >
                Inventori <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 rounded-lg bg-rose-50/50 border border-rose-100/80">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs text-slate-400 font-bold tracking-tight">{p.id}</div>
                    <div className="text-sm font-semibold text-slate-800 truncate">{p.name}</div>
                    <div className="text-xs text-slate-500">Kategori: {p.category}</div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                      p.stock === 0 ? "bg-rose-100 text-rose-800 border border-rose-200" : "bg-rose-50 text-rose-700"
                    }`}>
                      Stok: {p.stock}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-1">Batas minimum: {p.minStock}</div>
                  </div>
                </div>
              ))}
              {lowStockProducts.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50/20">
                  <span className="text-3xl mb-1">✅</span>
                  <div className="text-sm font-medium text-slate-650">Stok Barang Aman</div>
                  <div className="text-xs text-slate-400 text-center px-4">Semua unit produk aktif berada pada tingkat stok aman.</div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6">
            <div className="bg-slate-50 rounded-lg p-3 flex gap-3 items-start">
              <span className="text-lg flex-shrink-0">📦</span>
              <div className="text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-800 block mb-0.5">Tips Integrasi</span>
                Ketika produk dipilih saat membuat invoice baru, persediaan stok produk tersebut akan langsung menunjukkan kapasitas terkini dan akan dipotong sesaat setelah invoice disimpan demi keakuratan.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
