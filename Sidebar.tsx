import { 
  LayoutDashboard, 
  ReceiptText, 
  PlusCircle, 
  Package, 
  Users, 
  TrendingUp,
  Truck
} from "lucide-react";

interface SidebarProps {
  page: string;
  setPage: (page: string) => void;
  invoiceCount: number;
  productCount: number;
  deliveryCount: number;
}

export default function Sidebar({ page, setPage, invoiceCount, productCount, deliveryCount }: SidebarProps) {
  const items = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "invoices", icon: ReceiptText, label: "Invoice" },
    { id: "create", icon: PlusCircle, label: "Buat Invoice" },
    { id: "suratjalan", icon: Truck, label: "Surat Jalan" },
    { id: "inventory", icon: Package, label: "Inventori" },
    { id: "clients", icon: Users, label: "Klien" },
    { id: "reports", icon: TrendingUp, label: "Laporan" },
  ];

  return (
    <div className="w-64 bg-slate-900 min-h-screen flex flex-col justify-between text-slate-100 flex-shrink-0 border-r border-slate-800">
      <div>
        {/* Header/Branding */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/20">
              INV
            </div>
            <div>
              <div className="font-bold text-base leading-tight tracking-tight text-white">
                FakturStock
              </div>
              <div className="text-blue-400 text-xs font-medium">
                Invoice & Inventori
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 group ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-transform duration-150 ${
                    isActive ? "scale-100" : "scale-95 group-hover:scale-100"
                  }`} />
                  <span>{item.label}</span>
                </div>
                {item.id === "suratjalan" && deliveryCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    isActive ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
                  }`}>
                    {deliveryCount}
                  </span>
                )}
                {item.id === "invoices" && invoiceCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    isActive ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
                  }`}>
                    {invoiceCount}
                  </span>
                )}
                {item.id === "inventory" && productCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    isActive ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
                  }`}>
                    {productCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Account / Status Badge */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-850">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
              Statistik Sistem
            </span>
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Produk Stok:</span>
              <span className="font-semibold text-slate-200">{productCount} item</span>
            </div>
            <div className="flex justify-between">
              <span>Invoice Terbuat:</span>
              <span className="font-semibold text-slate-200">{invoiceCount} data</span>
            </div>
            <div className="flex justify-between">
              <span>Surat Jalan:</span>
              <span className="font-semibold text-slate-200">{deliveryCount} data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
