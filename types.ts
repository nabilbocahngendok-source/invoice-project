export interface Product {
  id: string; // SKU code
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number; // For low stock warning
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface InvoiceItem {
  productId: string; // SKU code if selected, or 'manual'
  desc: string;
  qty: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  client: string;
  date: string;
  due: string;
  items: InvoiceItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  status: "paid" | "pending" | "overdue" | "draft";
  notes?: string;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  qty: number; // positive for addition, negative for reduction
  type: "invoice" | "adjustment";
  referenceId: string; // e.g. "INV-001" or "Manual Adjustment"
  timestamp: string;
}

export interface DeliveryOrder {
  id: string;           // e.g. "SJ-001"
  invoiceId: string;    // reference to Invoice.id
  client: string;
  clientAddress: string;
  date: string;         // delivery date
  driver: string;
  vehicleNo: string;    // no. kendaraan
  items: DeliveryItem[];
  notes?: string;
  status: "pending" | "delivered" | "cancelled";
  createdAt: string;
}

export interface DeliveryItem {
  desc: string;
  qty: number;
  unit: string;         // satuan: pcs, unit, box, dll
  notes?: string;
}
