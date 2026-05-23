import { useState, FormEvent } from "react";
import { 
  Package, 
  Plus, 
  Layers, 
  TrendingUp, 
  AlertTriangle, 
  Search, 
  Trash2, 
  Settings, 
  ArrowUpRight, 
  ArrowDownRight, 
  History, 
  Check, 
  X,
  Database
} from "lucide-react";
import { Product, StockLog } from "../types";

interface InventoryProps {
  products: Product[];
  stockLogs: StockLog[];
  onAddProduct: (product: Product) => boolean; // returns success
  onAdjustStock: (productId: string, quantity: number, type: "adjustment", referenceId: string) => void;
  onDeleteProduct: (productId: string) => void;
  formatRupiah: (n: number) => string;
  formatDate: (d: string) => string;
}

export default function Inventory({ 
  products, 
  stockLogs, 
  onAddProduct, 
  onAdjustStock, 
  onDeleteProduct,
  formatRupiah,
  formatDate
}: InventoryProps) {
  const [search, setSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockStatusFilter, setStockStatusFilter] = useState<string>("all"); // 'all', 'low', 'empty'

  // Modal / Add Product Form State
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newProduct, setNewProduct] = useState({
    id: "",
    name: "",
    category: "",
    price: "",
    stock: "",
    minStock: "5"
  });
  const [addError, setAddError] = useState<string>("");

  // Adjustment State (Modifying stock manually on existing product)
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [adjustmentQty, setAdjustmentQty] = useState<string>("10");
  const [adjustmentType, setAdjustmentType] = useState<"in" | "out">("in");
  const [adjustmentMemo, setAdjustmentMemo] = useState<string>("Restock Barang Baru");

  // Get unique categories for filter
  const categories = Array.from(new Set(products.map((p) => p.category)));

  // Filtered Products
  const filteredProducts = products.filter((prod) => {
    const matchSearch =
      prod.id.toLowerCase().includes(search.toLowerCase()) ||
      prod.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || prod.category === categoryFilter;
    
    let matchStock = true;
    if (stockStatusFilter === "low") {
      matchStock = prod.stock <= prod.minStock && prod.stock > 0;
    } else if (stockStatusFilter === "empty") {
      matchStock = prod.stock === 0;
    }
    
    return matchSearch && matchCategory && matchStock;
  });

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    setAddError("");

    if (!newProduct.id.trim()) {
      setAddError("SKU / Kode barang tidak boleh kosong.");
      return;
    }
    if (!newProduct.name.trim()) {
      setAddError("Nama barang tidak boleh kosong.");
      return;
    }
    if (!newProduct.category.trim()) {
      setAddError("Kategori tidak boleh kosong.");
      return;
    }
    if (Number(newProduct.price) <= 0) {
      setAddError("Harga barang harus lebih dari Rp 0.");
      return;
    }
    if (Number(newProduct.stock) < 0) {
      setAddError("Stok barang tidak bisa bernilai negatif.");
      return;
    }

    const skuCode = newProduct.id.toUpperCase().replace(/\s+/g, "-");
    const success = onAddProduct({
      id: skuCode,
      name: newProduct.name,
      category: newProduct.category,
      price: Number(newProduct.price),
      stock: Number(newProduct.stock),
      minStock: Number(newProduct.minStock) || 5
    });

    if (success) {
      setNewProduct({
        id: "",
        name: "",
        category: "",
        price: "",
        stock: "",
        minStock: "5"
      });
      setShowAddForm(false);
    } else {
      setAddError("Kode SKU tersebut sudah terdaftar di sistem. Harap gunakan kode unik.");
    }
  };

  const handleSaveStockAdjustment = () => {
    if (!adjustingProduct) return;
    const qtyModifier = Number(adjustmentQty);
    if (isNaN(qtyModifier) || qtyModifier <= 0) {
      alert("Masukkan angka jumlah valid (> 0)");
      return;
    }

    const adjustmentAmount = adjustmentType === "in" ? qtyModifier : -qtyModifier;

    // Check if drawing more stock than available
    if (adjustmentType === "out" && adjustingProduct.stock + adjustmentAmount < 0) {
      alert(`Stok tidak mencukupi untuk dikurangi! Stok saat ini: ${adjustingProduct.stock}`);
      return;
    }

    onAdjustStock(
      adjustingProduct.id, 
      adjustmentAmount, 
      "adjustment", 
      adjustmentMemo || (adjustmentType === "in" ? "Penambahan Stok Manual" : "Pengurangan Stok Koreksi")
    );
    setAdjustingProduct(null);
  };

  const handleDeleteProduct = (sku: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus barang '${name}' (${sku}) dari katalog? Tindakan ini tidak akan menghapus invoice historis.`)) {
      onDeleteProduct(sku);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sistem Inventori</h1>
          <p className="text-sm text-slate-500 mt-1">Katalog komoditas, tingkat stok, penyesuaian opname manual, dan riwayat mutasi.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-600/10 transition-all"
        >
          <Plus className="w-4 h-4" />
          Katalog Produk Baru
        </button>
      </div>

      {/* Grid Overview Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Total Jenis Produk</div>
            <div className="text-xl font-extrabold text-slate-800 mt-0.5">{products.length} SKU</div>
          </div>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Stok Kritis (≤ Batas Limit)</div>
            <div className="text-xl font-extrabold text-amber-600 mt-0.5">
              {products.filter((p) => p.stock <= p.minStock && p.stock > 0).length} Barang
            </div>
          </div>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <X className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Stok Habis / Kosong</div>
            <div className="text-xl font-extrabold text-rose-600 mt-0.5">
              {products.filter((p) => p.stock === 0).length} SKU
            </div>
          </div>
        </div>
      </div>

      {/* Filter panel & lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex md:flex-row flex-col justify-between items-center gap-4">
            <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-blue-500" />
              Katalog Stok Fisik Gudang
            </h2>
            
            {/* Simple Searching */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                placeholder="Cari SKU atau nama produk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50/50 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Filtering row */}
          <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-50">
            <div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs rounded-lg border border-slate-200 p-1.5 bg-white text-slate-700 focus:outline-none"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={stockStatusFilter}
                onChange={(e) => setStockStatusFilter(e.target.value)}
                className="text-xs rounded-lg border border-slate-200 p-1.5 bg-white text-slate-700 focus:outline-none"
              >
                <option value="all">Semua Kondisi Stok</option>
                <option value="low">Stok Mengkhawatirkan</option>
                <option value="empty">Stok Habis (0)</option>
              </select>
            </div>
          </div>

          {/* Catalog Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase">Kode SKU</th>
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase">Komersial Barang</th>
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase">Kategori</th>
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase text-right">Harga Unit</th>
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase text-center w-24">Stok</th>
                  <th className="py-2.5 px-3 text-xs font-bold text-slate-450 uppercase text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredProducts.map((p) => {
                  const isLow = p.stock <= p.minStock && p.stock > 0;
                  const isVacant = p.stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-all duration-100">
                      <td className="py-3 px-3 font-mono font-bold text-slate-450 uppercase">{p.id}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-800 text-sm block">{p.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">Batas Minimum: {p.minStock} unit</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="bg-slate-100 text-slate-650 px-2 py-0.5 rounded font-semibold text-[10px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-705 font-mono">{formatRupiah(p.price)}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-black font-mono border ${
                          isVacant 
                            ? "bg-rose-50 text-rose-700 border-rose-200" 
                            : isLow 
                            ? "bg-amber-50 text-amber-700 border-amber-200" 
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex justify-center items-center gap-1">
                          <button
                            onClick={() => {
                              setAdjustingProduct(p);
                              setAdjustmentQty("10");
                              setAdjustmentMemo("Restock Stok Gudang");
                              setAdjustmentType("in");
                            }}
                            className="p-1 px-1.5 border border-slate-200 bg-white hover:bg-slate-100 rounded text-[10px] font-bold text-blue-650"
                            title="Lakukan koreksi stok / Restock"
                          >
                            Ubah Stok
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1 text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded transition-colors"
                            title="Hapus Produk"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <div className="text-3xl mb-1 flex items-center justify-center">📦</div>
                      <div className="text-sm font-semibold">Produk Tidak Ditemukan</div>
                      <div className="text-xs text-slate-405 mt-1">Coba cari kata kunci lain atau pilih saringan filter berbeda.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-time Mutasi Stok Log Side Panel */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 mb-4 pb-2 border-b border-slate-50">
              <History className="w-5 h-5 text-indigo-500" />
              Mutasi Riwayat Stok
            </h3>
            
            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
              {stockLogs.map((log) => {
                const isAddition = log.qty > 0;
                return (
                  <div key={log.id} className="p-3 bg-slate-50/70 border border-slate-100 rounded-lg text-xs space-y-1 hover:border-slate-200 transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[9px] text-slate-350">{formatDate(log.timestamp)}</span>
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.2 rounded font-bold ${
                        isAddition 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                          : "bg-rose-50 text-rose-700 border border-rose-100"
                      }`}>
                        {isAddition ? "+" : ""}{log.qty}
                      </span>
                    </div>
                    <div className="text-slate-800 font-bold truncate">{log.productName}</div>
                    <div className="font-mono text-[10px] text-slate-400 tracking-tight uppercase">SKU: {log.productId}</div>
                    <div className="border-t border-slate-200/50 mt-1.5 pt-1.5 flex justify-between text-[11px] text-slate-500">
                      <span>Sumber:</span>
                      <strong className={`font-semibold ${log.type === "invoice" ? "text-blue-600 font-bold" : "text-slate-600 font-semibold"}`}>
                        {log.referenceId}
                      </strong>
                    </div>
                  </div>
                );
              })}

              {stockLogs.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <span className="text-2xl block">📜</span>
                  <div className="text-xs font-semibold mt-1">Belum Ada Catatan Mutasi</div>
                  <p className="text-[10px] text-slate-405 mt-1 px-6 leading-relaxed">
                    Setiap pengurangan otomatis dari transaksi invoice atau koreksi opname manual akan tercantum kronologis di sini.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 mt-4 text-[11px] text-slate-400 font-light text-center leading-relaxed">
            Catatan mutasi stok bersifat audit-safe dan terintegrasi secara asinkron dengan sistem faktur.
          </div>
        </div>
      </div>

      {/* Add New Product Dialogue Box Overlay */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden animate-zoom-in">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Package className="w-5 h-5 text-blue-600" />
                Registrasi Unit Katalog Baru
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 hover:bg-slate-200/50 rounded-full transition-colors text-slate-450"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAddProduct} className="p-5 space-y-4">
              {addError && (
                <div className="bg-rose-50 border-l-4 border-rose-500 p-3 rounded text-xs text-rose-700 font-semibold">
                  {addError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Sandi SKU / Kode *</label>
                  <input
                    placeholder="PROD-101"
                    value={newProduct.id}
                    onChange={(e) => setNewProduct({ ...newProduct, id: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Kategori Barang *</label>
                  <input
                    placeholder="Elektronik / Jasa"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Dagang Barang *</label>
                <input
                  placeholder="Korsel Keychron K8 Pro"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Harga Unit Satuan (Rupiah) *</label>
                <input
                  type="number"
                  placeholder="1450000"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Stok Awal Gudang *</label>
                  <input
                    type="number"
                    placeholder="50"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tingkat Limit Merah</label>
                  <input
                    type="number"
                    value={newProduct.minStock}
                    onChange={(e) => setNewProduct({ ...newProduct, minStock: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-650 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded shadow-md shadow-blue-600/10"
                >
                  Daftarkan Masuk Gudang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Stock Adjustment Dialog Box Overlay */}
      {adjustingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm border border-slate-200 overflow-hidden animate-zoom-in">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Opname Koreksi / Stok Manual</h3>
                <span className="text-[9px] text-slate-405 block uppercase mt-0.5">SKU: {adjustingProduct.id}</span>
              </div>
              <button 
                onClick={() => setAdjustingProduct(null)}
                className="p-1 hover:bg-slate-200/50 rounded-full transition-colors text-slate-450"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs select-none">
              <div className="bg-blue-50/50 p-2 rounded border border-blue-100 text-[11px] leading-relaxed">
                Produk: <strong>{adjustingProduct.name}</strong><br/>
                Stok Fisik Saat Ini: <strong className="text-slate-800">{adjustingProduct.stock} unit</strong>
              </div>

              {/* Adjustment Mode Selection button */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Arah Modifikasi</label>
                <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded p-1 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setAdjustmentType("in")}
                    className={`p-1.5 rounded font-bold text-center flex items-center justify-center gap-1 transition-all ${
                      adjustmentType === "in"
                        ? "bg-white text-emerald-700 shadow-sm border border-slate-100"
                        : "text-slate-550"
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                    Tambah (+ In)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustmentType("out")}
                    className={`p-1.5 rounded font-bold text-center flex items-center justify-center gap-1 transition-all ${
                      adjustmentType === "out"
                        ? "bg-white text-rose-700 shadow-sm border border-slate-100"
                        : "text-slate-550"
                    }`}
                  >
                    <ArrowDownRight className="w-4 h-4 text-rose-500" />
                    Kurangi (- Out)
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Jumlah Unit Yang Dimodifikasi</label>
                <input
                  type="number"
                  min={1}
                  value={adjustmentQty}
                  onChange={(e) => setAdjustmentQty(e.target.value)}
                  className="w-full text-xs rounded border border-slate-250 p-2 outline-none focus:border-blue-400 text-slate-800 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Memo Perubahan (Audit-trail)</label>
                <input
                  placeholder="Pembelian stok baru / Retur barang pecah"
                  value={adjustmentMemo}
                  onChange={(e) => setAdjustmentMemo(e.target.value)}
                  className="w-full text-xs rounded border border-slate-250 p-2 outline-none focus:border-blue-400 text-slate-800"
                />
              </div>

              <div className="pt-4 border-t border-slate-150 flex gap-2 justify-end">
                <button
                  onClick={() => setAdjustingProduct(null)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-slate-650 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveStockAdjustment}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow-md shadow-blue-600/10"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
