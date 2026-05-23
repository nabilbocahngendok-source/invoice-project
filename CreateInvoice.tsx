import { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Save, 
  ArrowLeft, 
  Building2, 
  Package, 
  AlertCircle, 
  CheckCircle, 
  Info 
} from "lucide-react";
import { Client, Product, InvoiceItem, Invoice } from "../types";

interface CreateInvoiceProps {
  clients: Client[];
  products: Product[];
  onSaveInvoice: (invoice: Invoice) => void;
  setPage: (page: string) => void;
  formatRupiah: (n: number) => string;
}

export default function CreateInvoice({ clients, products, onSaveInvoice, setPage, formatRupiah }: CreateInvoiceProps) {
  const [clientId, setClientId] = useState<number | "">("");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [due, setDue] = useState<string>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] // default 30 days due
  );
  
  // Invoice items state
  const [items, setItems] = useState<InvoiceItem[]>([
    { productId: "", desc: "", qty: 1, price: 0, total: 0 }
  ]);
  const [notes, setNotes] = useState<string>("");
  const [taxPercent, setTaxPercent] = useState<number>(11); // PPN indonesian standard 11%
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const selectedClient = clients.find((c) => c.id === clientId);

  const handleProductChange = (index: number, sku: string) => {
    const updated = [...items];
    const item = updated[index];
    
    if (sku === "manual" || !sku) {
      item.productId = sku;
      item.desc = sku === "manual" ? "Item Manual" : "";
      item.price = 0;
      item.qty = 1;
      item.total = 0;
    } else {
      const prod = products.find((p) => p.id === sku);
      if (prod) {
        item.productId = prod.id;
        item.desc = prod.name;
        item.price = prod.price;
        item.qty = 1;
        item.total = prod.price;
      }
    }
    setItems(updated);
  };

  const updateItemQty = (index: number, val: number) => {
    const updated = [...items];
    const item = updated[index];
    item.qty = Math.max(1, val);
    item.total = item.qty * item.price;
    setItems(updated);
  };

  const updateItemPrice = (index: number, val: number) => {
    const updated = [...items];
    const item = updated[index];
    item.price = Math.max(0, val);
    item.total = item.qty * item.price;
    setItems(updated);
  };

  const updateItemDesc = (index: number, desc: string) => {
    const updated = [...items];
    const item = updated[index];
    item.desc = desc;
    setItems(updated);
  };

  const addItemLine = () => {
    setItems([...items, { productId: "", desc: "", qty: 1, price: 0, total: 0 }]);
  };

  const removeItemLine = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = subtotal * (taxPercent / 100);
  const grandTotal = subtotal + taxAmount;

  // Validation before saving
  const handleSave = () => {
    setErrorMessage("");

    if (!selectedClient) {
      setErrorMessage("Silakan pilih klien terlebih dahulu.");
      return;
    }

    if (items.some((item) => !item.desc.trim())) {
      setErrorMessage("Deskripsi atau nama item tidak boleh kosong.");
      return;
    }

    if (items.some((item) => item.total <= 0)) {
      setErrorMessage("Harap lengkapi harga setiap produk.");
      return;
    }

    // Verify stock checks for all products in the invoice
    // Gather sum of qty per product first in case the same product is added multiple times
    const productQuantities: { [sku: string]: number } = {};
    for (const item of items) {
      if (item.productId && item.productId !== "manual") {
        productQuantities[item.productId] = (productQuantities[item.productId] || 0) + item.qty;
      }
    }

    // Checking against current actual stock levels
    for (const sku in productQuantities) {
      const prod = products.find((p) => p.id === sku);
      if (prod) {
        if (prod.stock < productQuantities[sku]) {
          setErrorMessage(
            `Kekurangan Stok: Produk '${prod.name}' memiliki stok ${prod.stock} unit, sedangkan invoice meminta ${productQuantities[sku]} unit.`
          );
          return;
        }
      }
    }

    // Complete saving process
    const invoiceId = `INV-${Math.floor(100 + Math.random() * 900)}`;
    const newInvoice: Invoice = {
      id: invoiceId,
      client: selectedClient.name,
      date,
      due,
      items,
      subtotal,
      taxPercent,
      taxAmount,
      total: grandTotal,
      status: "pending",
      notes
    };

    onSaveInvoice(newInvoice);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setPage("invoices");
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setPage("invoices")}
            className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Buat Invoice</h1>
            <p className="text-sm text-slate-500 mt-1">Draf penjualan baru, kurangi stok, dan jadwalkan jatuh tempo.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setPage("invoices")}
            className="px-4 py-2 border border-slate-250 rounded-lg text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-all"
          >
            Batal
          </button>
          <button 
            id="btn-save-invoice"
            onClick={handleSave}
            disabled={savedSuccess}
            className={`px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-500/10 flex items-center gap-2 transition-all ${
              savedSuccess ? "bg-emerald-600 hover:bg-emerald-600 cursor-not-allowed" : ""
            }`}
          >
            {savedSuccess ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Tersimpan!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Daftarkan Invoice & Potong Stok
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Block */}
      {errorMessage && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-lg flex gap-3 items-start animate-pulse">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-rose-800">Verifikasi Gagal</h4>
            <p className="text-xs text-rose-700 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-150 rounded-xl p-4 flex gap-3 items-start text-blue-700">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <strong>Sistem Integrasi Inventori Aktif:</strong> Saat Anda menyimpan invoice ini, seluruh kuantitas stok barang di gudang akan langsung terpotong secara otomatis. Anda dapat memantau catatan di tab <strong>Inventori</strong>. Jika invoice dihapus di masa mendatang, stok akan otomatis dikembalikan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Client Selection */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200/85 rounded-xl shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 uppercase tracking-wide text-xs text-slate-400">
              <Building2 className="w-4 h-4 text-slate-400" />
              Informasi Klien
            </h3>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Pilih Klien Sasaran *</label>
              <select
                id="invoice-client-select"
                value={clientId}
                onChange={(e) => setClientId(e.target.value ? Number(e.target.value) : "")}
                className="w-full text-sm rounded-lg border border-slate-250 p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-slate-800"
              >
                <option value="">Pilih instansi klien...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {selectedClient ? (
              <div className="bg-slate-50/50 p-3.5 rounded-lg border border-slate-100 text-xs space-y-2.5">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px] mb-0.5">Nama Instansi</span>
                  <span className="text-slate-800 font-bold">{selectedClient.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px] mb-0.5">Email Penagihan</span>
                  <span className="text-slate-600 font-medium">{selectedClient.email || "-"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px] mb-0.5">Kontak Telepon</span>
                  <span className="text-slate-600 font-medium">{selectedClient.phone || "-"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px] mb-0.5">Alamat Pengiriman</span>
                  <span className="text-slate-600 font-medium leading-relaxed block">{selectedClient.address || "-"}</span>
                </div>
              </div>
            ) : (
              <div className="py-6 border border-dashed border-slate-200 rounded-lg text-center text-slate-400 text-xs">
                Klien belum terpilih. Informasi korespondensi akan ditampilkan di sini.
              </div>
            )}
          </div>

          {/* Dates & Terms */}
          <div className="bg-white border border-slate-200/85 rounded-xl shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide text-xs text-slate-400">
              Jadwal Pembayaran
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Tanggal Selesai Faktur</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-250 p-2 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Batas Jatuh Tempo (Due Date)</label>
                <input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-250 p-2 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-slate-800"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Itemized Ledger */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/85 rounded-xl shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-500" />
                Ledger Penjualan Barang & Jasa
              </h3>
              <span className="text-xs bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded">
                {items.length} Baris Item
              </span>
            </div>

            <div className="space-y-4 divide-y divide-slate-100 pt-1">
              {items.map((item, index) => {
                // Find matching product in inventory to display stock level
                const matchedProduct = products.find((p) => p.id === item.productId);
                const isOutOfStock = matchedProduct ? matchedProduct.stock <= 0 : false;
                const isExceedingStock = matchedProduct ? item.qty > matchedProduct.stock : false;

                return (
                  <div key={index} className={`grid grid-cols-12 gap-3 pt-4 ${index === 0 ? "pt-0 border-t-0" : ""}`}>
                    {/* Product Selector */}
                    <div className="col-span-12 md:col-span-4 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Produk / Layanan</label>
                      <select
                        value={item.productId}
                        onChange={(e) => handleProductChange(index, e.target.value)}
                        className="w-full text-xs rounded-lg border border-slate-250 p-2 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 text-slate-800"
                      >
                        <option value="">Pilih produk...</option>
                        <optgroup label="Daftar Katalog Inventori">
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.id} - {p.name} (Stok: {p.stock})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Lainnya">
                          <option value="manual">Manual / Layanan Jasa</option>
                        </optgroup>
                      </select>
                    </div>

                    {/* Description (Manual overrides allowed) */}
                    <div className="col-span-12 md:col-span-3 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Deskripsi Transaksi</label>
                      <input
                        value={item.desc}
                        placeholder="Nama produk/jasa..."
                        disabled={item.productId !== "manual" && item.productId !== ""}
                        onChange={(e) => updateItemDesc(index, e.target.value)}
                        className="w-full text-xs rounded-lg border border-slate-250 p-2 text-slate-800 disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200"
                      />
                    </div>

                    {/* Qty */}
                    <div className="col-span-4 md:col-span-1 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">Qty</label>
                      <input
                        type="number"
                        value={item.qty}
                        min={1}
                        onChange={(e) => updateItemQty(index, Number(e.target.value))}
                        className="w-full text-xs rounded-lg border border-slate-250 p-2 text-center text-slate-800"
                      />
                    </div>

                    {/* Price */}
                    <div className="col-span-8 md:col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-right">Harga Satuan</label>
                      <input
                        type="number"
                        value={item.price}
                        disabled={item.productId !== "manual" && item.productId !== ""}
                        placeholder="Rp 0"
                        onChange={(e) => updateItemPrice(index, Number(e.target.value))}
                        className="w-full text-xs rounded-lg border border-slate-250 p-2 text-right text-slate-800 disabled:bg-slate-50 disabled:text-slate-500"
                      />
                    </div>

                    {/* Line Total */}
                    <div className="col-span-10 md:col-span-1.5 flex flex-col justify-end text-right pb-2.5 font-mono">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Jumlah</span>
                      <span className="text-slate-800 font-bold text-xs">{formatRupiah(item.total)}</span>
                    </div>

                    {/* Actions */}
                    <div className="col-span-2 md:col-span-0.5 flex items-end justify-center pb-2">
                      <button
                        onClick={() => removeItemLine(index)}
                        disabled={items.length <= 1}
                        className="p-1.5 text-rose-500 rounded-md hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                        title="Hapus Baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Stock Alert helper row below the line */}
                    {matchedProduct && (
                      <div className="col-span-12 px-2 pb-2">
                        <div className="flex md:flex-row flex-col md:items-center justify-between gap-1.5 p-2 bg-slate-50 border border-slate-100 rounded-lg text-[11px]">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-slate-500">Sandi Gudang:</span>
                            <span className="bg-slate-200/90 text-slate-650 px-1 py-0.2 rounded font-mono">{matchedProduct.id}</span>
                            <span className="text-slate-350 mx-1">•</span>
                            <span className="text-slate-500 font-semibold">Tingkat Persediaan Sekarang:</span>
                            <span className={`font-bold ${matchedProduct.stock <= matchedProduct.minStock ? "text-rose-600" : "text-emerald-600"}`}>
                              {matchedProduct.stock} unit
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {isOutOfStock ? (
                              <span className="text-rose-600 font-bold">❌ Gudang Habis!</span>
                            ) : isExceedingStock ? (
                              <span className="text-rose-600 font-bold flex items-center gap-0.5">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Melebihi batas! Sisa {matchedProduct.stock} unit
                              </span>
                            ) : (
                              <span className="text-slate-500 font-medium">
                                Stok Akhir: <strong className="text-blue-600 font-mono font-bold">{matchedProduct.stock - item.qty} unit</strong>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              onClick={addItemLine}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-dashed border-blue-300 rounded-lg transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Baris Produk Baru
            </button>
          </div>

          {/* Invoice Summary and Ledger Total */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6">
            <div className="md:col-span-7 bg-white border border-slate-200/85 rounded-xl shadow-sm p-5 space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-relaxed">Catatan Tambahan / Garansi</label>
              <textarea
                placeholder="Ketentuan pengembalian barang, nomor rekening Mandiri/BCA, atau masa garansi barang diketik di sini..."
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-slate-800"
              />
            </div>

            <div className="md:col-span-5 bg-white border border-slate-200/85 rounded-xl shadow-sm p-5 space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-500 font-semibold mb-1">
                <span>Subtotal Penjualan</span>
                <span className="font-mono text-slate-800 font-bold text-sm">{formatRupiah(subtotal)}</span>
              </div>
              
              <div className="flex justify-between items-center border-t border-slate-50 pt-2.5 text-xs text-slate-500">
                <span className="font-semibold">Pajak Pertambahan Nilai (PPN)</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Math.max(0, Number(e.target.value)))}
                    className="w-12 p-1 text-center border border-slate-200 rounded text-xs text-slate-800 font-mono"
                  />
                  <span>%</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-400 pl-4 font-medium italic">
                <span>Jumlah Pajak Terhitung</span>
                <span className="font-mono">{formatRupiah(taxAmount)}</span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-200 pt-3 text-sm font-bold text-slate-800">
                <span>Total Tagihan Akhir</span>
                <span className="text-blue-600 font-mono text-lg font-black">{formatRupiah(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
