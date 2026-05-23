import { useState, FormEvent } from "react";
import { 
  Users, 
  Plus, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  Search, 
  Trash2,
  X
} from "lucide-react";
import { Client } from "../types";

interface ClientsProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
  onDeleteClient: (id: number) => void;
}

export default function Clients({ clients, onAddClient, onDeleteClient }: ClientsProps) {
  const [showForm, setShowForm] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });
  const [formError, setFormError] = useState<string>("");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!newClient.name.trim()) {
      setFormError("Nama Instansi / Klien tidak boleh kosong.");
      return;
    }

    onAddClient({
      id: Date.now(),
      name: newClient.name,
      email: newClient.email,
      phone: newClient.phone,
      address: newClient.address
    });

    setNewClient({ name: "", email: "", phone: "", address: "" });
    setShowForm(false);
  };

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data kontak klien '${name}'?`)) {
      onDeleteClient(id);
    }
  };

  const filteredClients = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Katalog Klien</h1>
          <p className="text-sm text-slate-500 mt-1">Simpan mitra korporasi, identitas administrasi penagihan, dan kontak logistik fisik.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-500/10 transition-all"
        >
          <Plus className="w-4 h-4" />
          Registrasi Klien Baru
        </button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Mitra Aktif List ({clients.length})</span>
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-450" />
          <input
            placeholder="Cari klien berdasarkan nama, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
          />
        </div>
      </div>

      {/* Grid of Client Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((client) => (
          <div key={client.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-150 flex flex-col justify-between relative group">
            <div>
              {/* Card Title Header with avatar */}
              <div className="flex items-center gap-3.5 mb-4 pb-3 border-b border-slate-50">
                <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm shadow-sm">
                  {client.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-905 text-base truncate">{client.name}</h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">ID: CLT-{client.id.toString().slice(-4)}</span>
                </div>
              </div>

              {/* Informational Contacts with Icons */}
              <div className="space-y-3 text-xs text-slate-600 mb-6">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span className="truncate" title={client.email}>{client.email || <em className="text-slate-350">Tidak ada email</em>}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span>{client.phone || <em className="text-slate-350">Tidak ada kontak</em>}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed text-slate-500 truncate" title={client.address}>
                    {client.address || <em className="text-slate-350">Tidak ada alamat</em>}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick delete / edits */}
            <div className="pt-3 border-t border-slate-100 flex justify-between items-center select-none text-xs">
              <span className="text-[11px] text-slate-400">Terdaftar aktif</span>
              <button
                onClick={() => handleDelete(client.id, client.name)}
                className="p-1 px-2 border border-rose-100 text-rose-500 hover:bg-rose-50 hover:text-rose-700 bg-rose-50/20 rounded transition-all flex items-center gap-1.5 font-semibold text-[10px]"
              >
                <Trash2 className="w-3 h-3" />
                Hapus
              </button>
            </div>
          </div>
        ))}

        {filteredClients.length === 0 && (
          <div className="col-span-12 py-12 text-center text-slate-400">
            <div className="text-4xl mb-2">👥</div>
            <div className="text-sm font-semibold">Tidak Ada Klien Ditemukan</div>
            <p className="text-xs text-slate-405 mt-1">Coba sesuaikan kata kunci pencarian Anda.</p>
          </div>
        )}
      </div>

      {/* Add Client Dialog Overlay */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden animate-zoom-in">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Building2 className="w-5 h-5 text-blue-600" />
                Daftarkan Instansi Klien Baru
              </h3>
              <button 
                onClick={() => setShowForm(false)}
                className="p-1 hover:bg-slate-200/50 rounded-full transition-colors text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              {formError && (
                <div className="bg-rose-50 border-l-4 border-rose-500 p-3 rounded text-xs text-rose-700 font-semibold">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Instansi / Perusahaan *</label>
                <input
                  placeholder="PT Maju Kerja Mandiri"
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                  className="w-full text-xs rounded border border-slate-250 p-2.5 text-slate-850 outline-none focus:border-blue-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Surel / Email Korespondensi</label>
                  <input
                    type="email"
                    placeholder="purchase@majukerja.com"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2.5 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Nomor Telepon Kantor/Hub</label>
                  <input
                    placeholder="021-3450912"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    className="w-full text-xs rounded border border-slate-250 p-2.5 text-slate-850 outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Alamat Gedung / HQ Lengkap</label>
                <textarea
                  placeholder="Gedung Cyber Blok M Lantai 5, Kebayoran Baru, Jakarta"
                  rows={3}
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                  className="w-full text-xs rounded border border-slate-250 p-2 text-slate-850 outline-none focus:border-blue-400 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end select-none">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-3 py-1.5 border border-slate-200 rounded text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded shadow-md shadow-blue-600/10"
                >
                  Daftarkan Korporat Klien
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
