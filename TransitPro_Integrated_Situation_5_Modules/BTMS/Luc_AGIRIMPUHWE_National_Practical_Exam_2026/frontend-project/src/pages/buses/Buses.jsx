import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Bus } from 'lucide-react';
import { busAPI } from '../../services/busAPI';
import { PageHeader, EmptyState, LoadingScreen, Spinner } from '../../components/UI';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const empty = { plateNumber: '', model: '', capacity: '', driverName: '', driverPhone: '' };

const BusesPage = () => {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    busAPI.getAll().then(r => setBuses(r.data.data)).catch(() => toast.error('Failed to load buses')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = buses.filter(b =>
    b.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
    b.driverName.toLowerCase().includes(search.toLowerCase()) ||
    b.model.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (b) => { setEditing(b); setForm({ plateNumber: b.plateNumber, model: b.model, capacity: b.capacity, driverName: b.driverName, driverPhone: b.driverPhone }); setErrors({}); setModalOpen(true); };

  const PHONE_REGEX = /^(?:\+250|0)7\d{8}$/;

  const validate = () => {
    const e = {};
    if (!form.plateNumber.trim()) e.plateNumber = 'Plate number is required';
    else if (form.plateNumber.trim().length < 3) e.plateNumber = 'Plate number must be at least 3 characters';
    if (!form.model.trim()) e.model = 'Model is required';
    if (!form.capacity || form.capacity < 1) e.capacity = 'Capacity must be at least 1';
    else if (form.capacity > 100) e.capacity = 'Capacity cannot exceed 100';
    if (!form.driverName.trim()) e.driverName = 'Driver name is required';
    if (!form.driverPhone.trim()) e.driverPhone = 'Driver phone is required';
    else if (!PHONE_REGEX.test(form.driverPhone.trim())) e.driverPhone = 'Enter a valid Rwandan phone (e.g. 07XXXXXXXX or +2507XXXXXXXX)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        await busAPI.update(editing._id, form);
        toast.success('Bus updated');
      } else {
        await busAPI.create(form);
        toast.success('Bus added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving bus');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({ title: 'Delete this bus?', text: 'This action cannot be undone.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Delete' });
    if (!res.isConfirmed) return;
    try {
      await busAPI.remove(id);
      toast.success('Bus deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting bus');
    }
  };

  const f = (field) => ({
    value: form[field],
    onChange: e => setForm(p => ({ ...p, [field]: e.target.value })),
  });

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Buses" subtitle="Manage fleet buses" action={
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Bus</button>
      } />

      <div className="card">
        <div className="flex items-center gap-2 mb-4 relative">
          <Search size={16} className="absolute left-3 text-gray-400" />
          <input placeholder="Search by plate, model, driver..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">#</th>
              <th className="table-th">Plate Number</th>
              <th className="table-th">Model</th>
              <th className="table-th">Capacity</th>
              <th className="table-th">Driver Name</th>
              <th className="table-th">Driver Phone</th>
              <th className="table-th">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon={Bus} message="No buses found" /></td></tr>
              ) : filtered.map((b, i) => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="table-td">{i + 1}</td>
                  <td className="table-td font-semibold">{b.plateNumber}</td>
                  <td className="table-td">{b.model}</td>
                  <td className="table-td">{b.capacity}</td>
                  <td className="table-td">{b.driverName}</td>
                  <td className="table-td">{b.driverPhone}</td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(b)} className="text-blue-500 hover:text-blue-700"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(b._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Bus' : 'Add New Bus'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[['plateNumber', 'Plate Number', 'text'], ['model', 'Model', 'text'], ['capacity', 'Capacity', 'number'], ['driverName', 'Driver Name', 'text'], ['driverPhone', 'Driver Phone', 'text']].map(([field, label, type]) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input type={type} min={type === 'number' ? 1 : undefined} max={field === 'capacity' ? 100 : undefined} {...f(field)} className={`input-field ${errors[field] ? 'border-red-400' : ''}`} />
              {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {saving ? <><Spinner size="sm" /> Saving...</> : (editing ? 'Update Bus' : 'Add Bus')}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BusesPage;