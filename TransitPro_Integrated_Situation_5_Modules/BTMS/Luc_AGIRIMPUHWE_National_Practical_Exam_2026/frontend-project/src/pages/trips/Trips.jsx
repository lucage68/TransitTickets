import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import { tripAPI } from '../../services/tripAPI';
import { busAPI } from '../../services/busAPI';
import { routeAPI } from '../../services/routeAPI';
import { PageHeader, EmptyState, LoadingScreen, Spinner } from '../../components/UI';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const empty = { bus: '', route: '', tripDate: '', departureTime: '' };

const TripsPage = () => {
  const [trips, setTrips] = useState([]);
  const [buses, setBuses] = useState([]);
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
    Promise.all([tripAPI.getAll(), busAPI.getAll(), routeAPI.getAll()])
      .then(([t, b, r]) => { setTrips(t.data.data); setBuses(b.data.data); setRoutes(r.data.data); })
      .catch(() => toast.error('Failed to load trips'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = trips.filter(t =>
    t.bus?.plateNumber?.toLowerCase().includes(search.toLowerCase()) ||
    t.route?.departure?.toLowerCase().includes(search.toLowerCase()) ||
    t.route?.destination?.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({ bus: t.bus?._id || '', route: t.route?._id || '', tripDate: t.tripDate?.slice(0, 10) || '', departureTime: t.departureTime || '' });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.bus) e.bus = 'Bus is required';
    if (!form.route) e.route = 'Route is required';
    if (!form.tripDate) e.tripDate = 'Trip date is required';
    if (!form.departureTime) e.departureTime = 'Departure time is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        await tripAPI.update(editing._id, form);
        toast.success('Trip updated');
      } else {
        await tripAPI.create(form);
        toast.success('Trip added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving trip');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({ title: 'Delete this trip?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Delete' });
    if (!res.isConfirmed) return;
    try {
      await tripAPI.remove(id);
      toast.success('Trip deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting trip');
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Trips" subtitle="Manage scheduled trips" action={
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Trip</button>
      } />

      <div className="card">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search by plate, departure, destination..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">#</th>
              <th className="table-th">Bus (Plate)</th>
              <th className="table-th">Route</th>
              <th className="table-th">Trip Date</th>
              <th className="table-th">Departure Time</th>
              <th className="table-th">Available Seats</th>
              <th className="table-th">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon={Calendar} message="No trips found" /></td></tr>
              ) : filtered.map((t, i) => (
                <tr key={t._id} className="hover:bg-gray-50">
                  <td className="table-td">{i + 1}</td>
                  <td className="table-td font-semibold">{t.bus?.plateNumber}</td>
                  <td className="table-td">{t.route ? `${t.route.departure} → ${t.route.destination}` : '—'}</td>
                  <td className="table-td">{new Date(t.tripDate).toLocaleDateString()}</td>
                  <td className="table-td">{t.departureTime}</td>
                  <td className="table-td">
                    <span className={`font-semibold ${t.availableSeats === 0 ? 'text-red-600' : 'text-green-600'}`}>{t.availableSeats}</span>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(t)} className="text-blue-500 hover:text-blue-700"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(t._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Trip' : 'Add New Trip'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bus</label>
            <select value={form.bus} onChange={e => setForm(p => ({ ...p, bus: e.target.value }))} className={`input-field ${errors.bus ? 'border-red-400' : ''}`}>
              <option value="">-- Select Bus --</option>
              {buses.map(b => <option key={b._id} value={b._id}>{b.plateNumber} - {b.model}</option>)}
            </select>
            {errors.bus && <p className="text-red-500 text-xs mt-1">{errors.bus}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Route</label>
            <select value={form.route} onChange={e => setForm(p => ({ ...p, route: e.target.value }))} className={`input-field ${errors.route ? 'border-red-400' : ''}`}>
              <option value="">-- Select Route --</option>
              {routes.map(r => <option key={r._id} value={r._id}>{r.routeCode}: {r.departure} → {r.destination}</option>)}
            </select>
            {errors.route && <p className="text-red-500 text-xs mt-1">{errors.route}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Trip Date</label>
            <input type="date" value={form.tripDate} onChange={e => setForm(p => ({ ...p, tripDate: e.target.value }))} className={`input-field ${errors.tripDate ? 'border-red-400' : ''}`} />
            {errors.tripDate && <p className="text-red-500 text-xs mt-1">{errors.tripDate}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Departure Time</label>
            <input type="time" value={form.departureTime} onChange={e => setForm(p => ({ ...p, departureTime: e.target.value }))} className={`input-field ${errors.departureTime ? 'border-red-400' : ''}`} />
            {errors.departureTime && <p className="text-red-500 text-xs mt-1">{errors.departureTime}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {saving ? <><Spinner size="sm" /> Saving...</> : (editing ? 'Update Trip' : 'Add Trip')}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TripsPage;