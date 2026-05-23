import { 
  TrendingUp, 
  Package, 
  FileCheck, 
  HelpCircle, 
  ShieldAlert, 
  ShoppingBag,
  Percent,
  Calculator
} from "lucide-react";
import { Invoice, Product } from "../types";

interface ReportsProps {
  invoices: Invoice[];
  products: Product[];
  formatRupiah: (n: number) => string;
}

export default function Reports({ invoices, products, formatRupiah }: ReportsProps) {
  // 1. Financial stats
  const totalRevenue = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const totalTaxes = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.taxAmount, 0);
  const pendingRevenue = invoices.filter((i) => i.status === "pending" || i.status === "overdue").reduce((s, i) => s + i.total, 0);

  // 2. Inventory Valuation (Capitalization of Stock)
  const totalInventoryValuation = products.reduce((s, p) => s + p.price * p.stock, 0);
  const totalUnitCount = products.reduce((s, p) => s + p.stock, 0);

  // 3. Best Selling Products (Extract from invoices)
  const productSalesMap: { [name: string]: { qty: number; value: number; sku: string } } = {};
  for (const inv of invoices) {
    if (inv.status === "paid" || inv.status === "pending") {
      for (const item of inv.items) {
        if (item.productId && item.productId !== "manual") {
          if (!productSalesMap[item.desc]) {
            productSalesMap[item.desc] = { qty: 0, value: 0, sku: item.productId };
          }
          productSalesMap[item.desc].qty += item.qty;
          productSalesMap[item.desc].value += item.total;
        }
      }
    }
  }

  const bestSellers = Object.keys(productSalesMap)
    .map((name) => ({
      name,
      qty: productSalesMap[name].qty,
      value: productSalesMap[name].value,
      sku: productSalesMap[name].sku,
    }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // 4. Payment statuses summary ratios
  const paidInvoicesCount = invoices.filter((i) => i.status === "paid").length;
  const pendingInvoicesCount = invoices.filter((i) => i.status === "pending").length;
  const overdueInvoicesCount = invoices.filter((i) => i.status === "overdue").length;
  const draftInvoicesCount = invoices.filter((i) => i.status === "draft").length;
  const totalInvoicesCount = invoices.length;

  const paymentRatio = totalInvoicesCount > 0 ? (paidInvoicesCount / totalInvoicesCount) * 100 : 0;

  // 5. Hardcoded monthly data for sales trends visualizer
  const monthlyData = [
    { label: "Jan", val: 15500000 },
    { label: "Feb", val: 19800000 },
    { label: "Mar", val: 24300000 },
    { label: "Apr", val: 17505000 },
    { label: "Mei (Kini)", val: invoices.reduce((s, i) => s + i.total, 0) }, // dynamically loaded from live state
  ];
  const maxMonthlyVal = Math.max(...monthlyData.map((d) => d.val), 10000000);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Laporan Keuangan & Inventori</h1>
        <p className="text-sm text-slate-500 mt-1">Audit terperinci omzet penjualan, piutang, aset sisa gudang, serta penyerapan produk terlaris.</p>
      </div>

      {/* Grid Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue Collected */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wide">Omset Terkumpul (Lunas)</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl font-black text-slate-805 leading-tight">{formatRupiah(totalRevenue)}</div>
          <div className="text-[10px] text-slate-400 font-medium pt-1">Dari {paidInvoicesCount} invoice lunas</div>
        </div>

        {/* Real-time Inventory Assets Valuation */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wide">Kapitalisasi Aset Gudang</span>
            <Package className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-xl font-black text-blue-600 leading-tight">{formatRupiah(totalInventoryValuation)}</div>
          <div className="text-[10px] text-slate-400 font-medium pt-1">Menampung total {totalUnitCount} unit stok aktif</div>
        </div>

        {/* Tax (PPN 11%) Collected */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wide">Kewajiban PPN Terkumpul</span>
            <Percent className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-xl font-black text-slate-805 leading-tight">{formatRupiah(totalTaxes)}</div>
          <div className="text-[10px] text-slate-400 font-medium pt-1">PPN terakumulasi dari transaksi lunas</div>
        </div>

        {/* Accounts Receivers (Piutang) */}
        <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-1">
          <div className="flex justify-between items-center text-slate-450">
            <span className="text-[10px] font-bold uppercase tracking-wide">Piutang Berjalan (Unpaid)</span>
            <Calculator className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-black text-amber-600 leading-tight">{formatRupiah(pendingRevenue)}</div>
          <div className="text-[10px] text-slate-400 font-medium pt-1">Menunggu {pendingInvoicesCount + overdueInvoicesCount} invoice dibayar</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales trends vector charts column */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-slate-850 text-base mb-1">Tren Pendapatan Bulanan</h2>
            <p className="text-xs text-slate-400 mb-6">Analisis omset penjualan kotor (Gross Revenues) dari awal tahun sampai bulan berjalan.</p>
            
            {/* Custom vector bars */}
            <div className="flex items-end gap-5 h-56 pt-8 pr-2 select-none">
              {monthlyData.map((d, index) => {
                const heightPercent = (d.val / maxMonthlyVal) * 100;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                    <div className="text-[10px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap mb-1">
                      {formatRupiah(d.val)}
                    </div>
                    <div 
                      style={{ height: `${Math.max(5, heightPercent)}%` }} 
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        index === monthlyData.length - 1 
                          ? "bg-gradient-to-t from-blue-600 to-blue-400 opacity-100 shadow-md shadow-blue-500/10" 
                          : "bg-slate-200 group-hover:bg-slate-305"
                      }`}
                    />
                    <div className="text-[11px] font-semibold text-slate-550 truncate max-w-full text-center mt-1">{d.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6 flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>Metode Akuntansi: Akrual</span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full inline-block" />
              Bulan Berjalan
            </span>
          </div>
        </div>

        {/* Payment audit ratios column */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h2 className="font-bold text-slate-850 text-base">Rasio Pelunasan</h2>
              <p className="text-xs text-slate-400 mt-0.5">Efektivitas tagihan lunas berbanding tertunda.</p>
            </div>

            {/* Circular ratio visualization mockup done cleanly in CSS */}
            <div className="flex flex-col items-center justify-center py-4 relative">
              <div className="w-28 h-28 rounded-full border-8 border-slate-100 flex flex-col items-center justify-center relative">
                <div 
                  className="absolute inset-0 rounded-full border-8 border-blue-500" 
                  style={{ clipPath: `polygon(50% 50%, 50% 0%, ${paymentRatio >= 50 ? "100% 0%, 100% 100%," : ""} 50% 100%)` }}
                />
                <span className="text-xl font-black text-slate-800 leading-tight">{paymentRatio.toFixed(0)}%</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Lunas</span>
              </div>
            </div>

            {/* Invoices segment labels */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-1.5 rounded bg-slate-50">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Lunas (Paid)
                </span>
                <strong className="text-slate-800">{paidInvoicesCount} invoice</strong>
              </div>
              <div className="flex justify-between items-center p-1.5 rounded bg-slate-50">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  Menunggu (Pending)
                </span>
                <strong className="text-slate-800">{pendingInvoicesCount} invoice</strong>
              </div>
              <div className="flex justify-between items-center p-1.5 rounded bg-slate-50">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-rose-500 rounded-full" />
                  Terlambat (Overdue)
                </span>
                <strong className="text-slate-800">{overdueInvoicesCount} invoice</strong>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            Meningkatkan durasi kolektivitas memperlancar arus kas operasional komersial.
          </p>
        </div>
      </div>

      {/* Top Best Selling Products table integrated with invoices & inventory */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingBag className="w-5 h-5 text-emerald-500" />
          <h2 className="font-bold text-slate-900 text-base">Top 5 Produk Terlaris (Volume Unit)</h2>
        </div>
        
        <p className="text-xs text-slate-405 mb-4">
          Visualisasi barang yang paling mendominasi volume penjualan berdasarkan kuantitas faktur yang berhasil diterbitkan.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="py-2.5 px-3 text-xs font-bold text-slate-400 uppercase">Peringkat</th>
                <th className="py-2.5 px-3 text-xs font-bold text-slate-405 uppercase">Kode SKU</th>
                <th className="py-2.5 px-4 text-xs font-bold text-slate-405 uppercase">Deskripsi Komoditas</th>
                <th className="py-2.5 px-3 text-xs font-bold text-slate-405 uppercase text-center">Unit Terjual</th>
                <th className="py-2.5 px-3 text-xs font-bold text-slate-405 uppercase text-right">Nilai Rupiah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {bestSellers.map((prod, index) => (
                <tr key={prod.sku} className="hover:bg-slate-50/55 transition-colors">
                  <td className="py-3 px-3">
                    <span className={`inline-flex w-5 h-5 items-center justify-center rounded-full font-bold text-[10px] ${
                      index === 0 
                        ? "bg-amber-100 text-amber-800 border border-amber-200" 
                        : index === 1 
                        ? "bg-slate-200 text-slate-700" 
                        : index === 2 
                        ? "bg-orange-100 text-orange-850" 
                        : "bg-slate-100 text-slate-500"
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-405 uppercase font-medium">{prod.sku}</td>
                  <td className="py-3 px-4 font-bold text-slate-805 text-sm">{prod.name}</td>
                  <td className="py-3 px-3 text-center font-extrabold text-blue-605 font-mono">{prod.qty} unit</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-700 font-mono">{formatRupiah(prod.value)}</td>
                </tr>
              ))}
              {bestSellers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    <div className="text-3xl mb-1 flex items-center justify-center">🧺</div>
                    <div className="text-sm font-semibold">Belum Ada Penjualan Produk Terrekam</div>
                    <div className="text-xs text-slate-450 mt-1">Daftarkan invoice lunas/pending dengan produk inventori untuk melihat statistik di sini.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
