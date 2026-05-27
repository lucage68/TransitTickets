import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Map } from 'lucide-react';
import { routeAPI } from '../../services/routeAPI';
import { PageHeader, EmptyState, LoadingScreen, Spinner } from '../../components/UI';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const empty = { routeCode: '', departure: '', destination: '', distance: '', ticketPrice: '' };

const RoutesPage = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    routeAPI.getAll().then(r => setRoutes(r.data.data)).catch(() => toast.error('Failed to load routes')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = routes.filter(r =>
    r.routeCode.toLowerCase().includes(search.toLowerCase()) ||
    r.departure.toLowerCase().includes(search.toLowerCase()) ||
    r.destination.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r); setForm({ routeCode: r.routeCode, departure: r.departure, destination: r.destination, distance: r.distance, ticketPrice: r.ticketPrice }); setErrors({}); setModalOpen(true); };

  const ROUTE_CODE_REGEX = /^[A-Za-z0-9]{2,}$/;

  const validate = () => {
    const e = {};
    if (!form.routeCode.trim()) e.routeCode = 'Route code is required';
    else if (!ROUTE_CODE_REGEX.test(form.routeCode.trim())) e.routeCode = 'Route code must be alphanumeric and at least 2 characters';
    if (!form.departure.trim()) e.departure = 'Departure is required';
    if (!form.destination.trim()) e.destination = 'Destination is required';
    if (!form.distance || form.distance < 1) e.distance = 'Distance must be at least 1 km';
    else if (form.distance > 10000) e.distance = 'Distance cannot exceed 10000 km';
    if (form.ticketPrice === '' || form.ticketPrice < 0) e.ticketPrice = 'Ticket price is required';
    else if (form.ticketPrice > 1000000) e.ticketPrice = 'Ticket price cannot exceed 1,000,000 RWF';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        await routeAPI.update(editing._id, form);
        toast.success('Route updated');
      } else {
        await routeAPI.create(form);
        toast.success('Route added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving route');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({ title: 'Delete this route?', text: 'This action cannot be undone.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Delete' });
    if (!res.isConfirmed) return;
    try {
      await routeAPI.remove(id);
      toast.success('Route deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting route');
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm(p => ({ ...p, [field]: e.target.value })) });

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Routes" subtitle="Manage intercity routes" action={
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Route</button>
      } />

      <div className="card">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search by code, departure, destination..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">#</th>
              <th className="table-th">Route Code</th>
              <th className="table-th">Departure</th>
              <th className="table-th">Destination</th>
              <th className="table-th">Distance (km)</th>
              <th className="table-th">Ticket Price (RWF)</th>
              <th className="table-th">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon={Map} message="No routes found" /></td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r._id} className="hover:bg-gray-50">
                  <td className="table-td">{i + 1}</td>
                  <td className="table-td font-semibold">{r.routeCode}</td>
                  <td className="table-td">{r.departure}</td>
                  <td className="table-td">{r.destination}</td>
                  <td className="table-td">{r.distance}</td>
                  <td className="table-td">{r.ticketPrice.toLocaleString()}</td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(r)} className="text-blue-500 hover:text-blue-700"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(r._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Route' : 'Add New Route'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[['routeCode', 'Route Code', 'text'], ['departure', 'Departure', 'text'], ['destination', 'Destination', 'text'], ['distance', 'Distance (km)', 'number'], ['ticketPrice', 'Ticket Price (RWF)', 'number']].map(([field, label, type]) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input type={type} min={type === 'number' && field === 'distance' ? 1 : type === 'number' ? 0 : undefined} max={field === 'distance' ? 10000 : field === 'ticketPrice' ? 1000000 : undefined} {...f(field)} className={`input-field ${errors[field] ? 'border-red-400' : ''}`} />
              {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {saving ? <><Spinner size="sm" /> Saving...</> : (editing ? 'Update Route' : 'Add Route')}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RoutesPage;