import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import InvoiceList from "./components/InvoiceList";
import CreateInvoice from "./components/CreateInvoice";
import Clients from "./components/Clients";
import Inventory from "./components/Inventory";
import Reports from "./components/Reports";
import SuratJalan from "./components/SuratJalan";
import { Invoice, Client, Product, StockLog, DeliveryOrder } from "./types";

// ── INITIAL DATA BOOTSTRAP ───────────────────────────────────────────────────

const INITIAL_CLIENTS: Client[] = [
  { id: 1, name: "PT Maju Bersama", email: "info@majubersama.co.id", phone: "021-5551234", address: "Jl. Jenderal Sudirman No. 12, Jakarta" },
  { id: 2, name: "CV Teknologi Nusantara", email: "contact@teknusa.id", phone: "022-6667890", address: "Jl. Asia Afrika No. 5, Bandung" },
  { id: 3, name: "UD Karya Mandiri", email: "order@karyamandiri.id", phone: "031-7778901", address: "Jl. Raya Gubeng No. 30, Surabaya" },
];

const INITIAL_PRODUCTS: Product[] = [
  { id: "PROD-001", name: "Laptop Asus Zenbook PRO", category: "Elektronik", price: 15500000, stock: 12, minStock: 3 },
  { id: "PROD-002", name: "Mouse Logitech MX Master 3S", category: "Aksesoris", price: 1350000, stock: 25, minStock: 5 },
  { id: "PROD-003", name: "Keyboard Keychron K2 Pro", category: "Aksesoris", price: 1450000, stock: 18, minStock: 4 },
  { id: "PROD-004", name: "Monitor LG UltraFine 27\" Nano IPS", category: "Elektronik", price: 6800000, stock: 6, minStock: 2 },
  { id: "PROD-005", name: "Anker USB-C Hub 8-in-1 Premium", category: "Aksesoris", price: 650000, stock: 40, minStock: 10 },
];

const INITIAL_INVOICES: Invoice[] = [
  {
    id: "INV-001",
    client: "PT Maju Bersama",
    date: "2026-04-15",
    due: "2026-05-15",
    items: [
      { productId: "PROD-001", desc: "Laptop Asus Zenbook PRO", qty: 1, price: 15500000, total: 15500000 }
    ],
    subtotal: 15500000,
    taxPercent: 11,
    taxAmount: 1705000,
    total: 17205000,
    status: "paid",
    notes: "Pembayaran lunas via transfer Mandiri Cabang Sudirman."
  },
  {
    id: "INV-002",
    client: "CV Teknologi Nusantara",
    date: "2026-04-20",
    due: "2026-05-20",
    items: [
      { productId: "PROD-002", desc: "Mouse Logitech MX Master 3S", qty: 2, price: 1350000, total: 2700000 },
      { productId: "PROD-005", desc: "Anker USB-C Hub 8-in-1 Premium", qty: 1, price: 650000, total: 650005 }
    ],
    subtotal: 3350000,
    taxPercent: 11,
    taxAmount: 368500,
    total: 3718500,
    status: "pending",
  },
  {
    id: "INV-003",
    client: "UD Karya Mandiri",
    date: "2026-05-01",
    due: "2026-05-30",
    items: [
      { productId: "PROD-004", desc: "Monitor LG UltraFine 27\" Nano IPS", qty: 3, price: 6800000, total: 20400000 }
    ],
    subtotal: 20400000,
    taxPercent: 11,
    taxAmount: 2244000,
    total: 22644000,
    status: "overdue",
    notes: "Pengiriman via ekspedisi Kargo Laut bergaransi resmi."
  }
];

const INITIAL_LOGS: StockLog[] = [
  { id: "log-1", productId: "PROD-001", productName: "Laptop Asus Zenbook PRO", qty: -1, type: "invoice", referenceId: "INV-001", timestamp: "2026-04-15T08:30:00Z" },
  { id: "log-2", productId: "PROD-002", productName: "Mouse Logitech MX Master 3S", qty: -2, type: "invoice", referenceId: "INV-002", timestamp: "2026-04-20T10:15:00Z" },
  { id: "log-3", productId: "PROD-005", productName: "Anker USB-C Hub 8-in-1 Premium", qty: -1, type: "invoice", referenceId: "INV-002", timestamp: "2026-04-20T10:15:00Z" },
  { id: "log-4", productId: "PROD-004", productName: "Monitor LG UltraFine 27\" Nano IPS", qty: -3, type: "invoice", referenceId: "INV-003", timestamp: "2026-05-01T14:45:00Z" },
];

export default function App() {
  const [page, setPage] = useState<string>("dashboard");
  const [sjPrefillInvoiceId, setSjPrefillInvoiceId] = useState<string | undefined>(undefined);

  const navigateToSuratJalan = (invoiceId?: string) => {
    setSjPrefillInvoiceId(invoiceId);
    setPage("suratjalan");
  };

  // State with Local Storage Synchronization fallback to initial seeds
  const [clients, setClients] = useState<Client[]>(() => {
    const raw = localStorage.getItem("fakturstock_clients");
    return raw ? JSON.parse(raw) : INITIAL_CLIENTS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const raw = localStorage.getItem("fakturstock_products");
    return raw ? JSON.parse(raw) : INITIAL_PRODUCTS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const raw = localStorage.getItem("fakturstock_invoices");
    return raw ? JSON.parse(raw) : INITIAL_INVOICES;
  });

  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => {
    const raw = localStorage.getItem("fakturstock_logs");
    return raw ? JSON.parse(raw) : INITIAL_LOGS;
  });

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>(() => {
    const raw = localStorage.getItem("fakturstock_delivery");
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem("fakturstock_delivery", JSON.stringify(deliveryOrders));
  }, [deliveryOrders]);

  // Keep LocalStorage up to date upon mutations
  useEffect(() => {
    localStorage.setItem("fakturstock_clients", JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem("fakturstock_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("fakturstock_invoices", JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem("fakturstock_logs", JSON.stringify(stockLogs));
  }, [stockLogs]);

  // ── CORE BUSINESS PROCESS MUTATORS ──────────────────────────────────────────

  // Function to register a new invoice and automatically subtract stock
  const handleSaveInvoice = (newInvoice: Invoice) => {
    // 1. Save invoice
    setInvoices((prev) => [newInvoice, ...prev]);

    // 2. Decrement corresponding products in stocks & record movement logs
    const newLogs: StockLog[] = [];
    
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        // Find if this product sits in the saved invoice's items
        const invoiceMatches = newInvoice.items.filter(
          (item) => item.productId && item.productId !== "manual" && item.productId === p.id
        );

        if (invoiceMatches.length > 0) {
          const totalDeductedQty = invoiceMatches.reduce((sum, item) => sum + item.qty, 0);
          
          // Construct automated movement log
          newLogs.push({
            id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            productId: p.id,
            productName: p.name,
            qty: -totalDeductedQty,
            type: "invoice",
            referenceId: newInvoice.id,
            timestamp: new Date().toISOString()
          });

          return {
            ...p,
            stock: Math.max(0, p.stock - totalDeductedQty)
          };
        }
        return p;
      });
    });

    // Update stock movement logs
    if (newLogs.length > 0) {
      setStockLogs((prevLogs) => [...newLogs, ...prevLogs]);
    }
  };

  // Function to cancel/delete invoice, and optionally reintegrate depleted stocks
  const handleDeleteInvoice = (invoiceId: string, restoreStock: boolean) => {
    const targetInvoice = invoices.find((i) => i.id === invoiceId);
    if (!targetInvoice) return;

    // Remove invoice
    setInvoices((prev) => prev.filter((i) => i.id !== invoiceId));

    if (restoreStock && targetInvoice.items) {
      const recoveryLogs: StockLog[] = [];

      setProducts((prevProducts) => {
        return prevProducts.map((p) => {
          const invoiceMatches = targetInvoice.items.filter(
            (item) => item.productId && item.productId !== "manual" && item.productId === p.id
          );

          if (invoiceMatches.length > 0) {
            const restoredQty = invoiceMatches.reduce((sum, item) => sum + item.qty, 0);

            recoveryLogs.push({
              id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              productId: p.id,
              productName: p.name,
              qty: restoredQty,
              type: "adjustment",
              referenceId: `Pembatalan ${targetInvoice.id}`,
              timestamp: new Date().toISOString()
            });

            return {
              ...p,
              stock: p.stock + restoredQty
            };
          }
          return p;
        });
      });

      if (recoveryLogs.length > 0) {
        setStockLogs((prevLogs) => [...recoveryLogs, ...prevLogs]);
      }
    }
  };

  // Function to register a new product catalog item
  const handleAddProduct = (newProd: Product): boolean => {
    // Prevent SKU duplication
    if (products.some((p) => p.id.toUpperCase() === newProd.id.toUpperCase())) {
      return false;
    }

    setProducts((prev) => [newProd, ...prev]);

    // Construct inventory log for opening stock
    if (newProd.stock > 0) {
      const openingLog: StockLog = {
        id: `log-${Date.now()}`,
        productId: newProd.id,
        productName: newProd.name,
        qty: newProd.stock,
        type: "adjustment",
        referenceId: "Saldo Awal",
        timestamp: new Date().toISOString()
      };
      setStockLogs((prev) => [openingLog, ...prev]);
    }

    return true;
  };

  // Function to perform manual warehouse stock adjustments (opname)
  const handleAdjustStock = (
    productId: string, 
    quantity: number, 
    type: "adjustment", 
    referenceId: string
  ) => {
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        if (p.id === productId) {
          // Record mutation log
          const adjustmentLog: StockLog = {
            id: `log-${Date.now()}`,
            productId: p.id,
            productName: p.name,
            qty: quantity,
            type: "adjustment",
            referenceId: referenceId || "Penyesuaian Manual",
            timestamp: new Date().toISOString()
          };
          setStockLogs((prev) => [adjustmentLog, ...prev]);

          return {
            ...p,
            stock: Math.max(0, p.stock + quantity)
          };
        }
        return p;
      });
    });
  };

  // Function to delete product SKU
  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    // Filter out logs of deleted products as well if desired, or keep as historical audit trail
  };

  // Function to add customer
  const handleAddClient = (newClient: Client) => {
    setClients((prev) => [...prev, newClient]);
  };

  // Function to delete customer
  const handleDeleteClient = (id: number) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };


  // Function to add a new delivery order
  const handleSaveDelivery = (newDO: DeliveryOrder) => {
    setDeliveryOrders((prev) => [newDO, ...prev]);
  };

  // Function to update delivery order status
  const handleUpdateDeliveryStatus = (id: string, status: DeliveryOrder["status"]) => {
    setDeliveryOrders((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
  };

  // Function to delete a delivery order
  const handleDeleteDelivery = (id: string) => {
    setDeliveryOrders((prev) => prev.filter((d) => d.id !== id));
  };

  // ── HELPER UTILS ────────────────────────────────────────────────────────────

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // ── ROUTING VIEW RENDERER ───────────────────────────────────────────────────

  const renderPageContent = () => {
    switch (page) {
      case "dashboard":
        return (
          <Dashboard 
            invoices={invoices} 
            products={products} 
            setPage={setPage} 
            formatRupiah={formatRupiah} 
            formatDate={formatDate} 
          />
        );
      case "invoices":
        return (
          <InvoiceList 
            invoices={invoices} 
            setPage={setPage} 
            formatRupiah={formatRupiah} 
            formatDate={formatDate} 
            onDeleteInvoice={handleDeleteInvoice}
            onCreateSuratJalan={navigateToSuratJalan}
          />
        );
      case "create":
        return (
          <CreateInvoice 
            clients={clients} 
            products={products} 
            onSaveInvoice={handleSaveInvoice} 
            setPage={setPage} 
            formatRupiah={formatRupiah} 
          />
        );
      case "inventory":
        return (
          <Inventory 
            products={products} 
            stockLogs={stockLogs} 
            onAddProduct={handleAddProduct} 
            onAdjustStock={handleAdjustStock} 
            onDeleteProduct={handleDeleteProduct} 
            formatRupiah={formatRupiah} 
            formatDate={formatDate} 
          />
        );
      case "clients":
        return (
          <Clients 
            clients={clients} 
            onAddClient={handleAddClient} 
            onDeleteClient={handleDeleteClient} 
          />
        );
      case "reports":
        return (
          <Reports 
            invoices={invoices} 
            products={products} 
            formatRupiah={formatRupiah} 
          />
        );
      case "suratjalan":
        return (
          <SuratJalan
            deliveryOrders={deliveryOrders}
            invoices={invoices}
            clients={clients}
            onSaveDelivery={handleSaveDelivery}
            onUpdateStatus={handleUpdateDeliveryStatus}
            onDeleteDelivery={handleDeleteDelivery}
            formatDate={formatDate}
            setPage={setPage}
            prefillInvoiceId={sjPrefillInvoiceId}
          />
        );
      default:
        return (
          <Dashboard 
            invoices={invoices} 
            products={products} 
            setPage={setPage} 
            formatRupiah={formatRupiah} 
            formatDate={formatDate} 
          />
        );
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 antialiased font-sans">
      <Sidebar 
        page={page} 
        setPage={setPage} 
        invoiceCount={invoices.length} 
        productCount={products.length}
        deliveryCount={deliveryOrders.length}
      />
      <main className="flex-grow p-6 md:p-8 h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {renderPageContent()}
        </div>
      </main>
    </div>
  );
}
