import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Users } from 'lucide-react';
import { passengerAPI } from '../../services/passengerAPI';
import { PageHeader, EmptyState, LoadingScreen, Spinner } from '../../components/UI';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const empty = { fullName: '', phoneNumber: '' };

const PassengersPage = () => {
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    passengerAPI.getAll().then(r => setPassengers(r.data.data)).catch(() => toast.error('Failed to load passengers')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = passengers.filter(p =>
    (p.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.phoneNumber || '').includes(search)
  );

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ fullName: p.fullName, phoneNumber: p.phoneNumber }); setErrors({}); setModalOpen(true); };

  const PHONE_REGEX = /^(?:\+250|0)7\d{8}$/;

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.phoneNumber.trim()) e.phoneNumber = 'Phone number is required';
    else if (!PHONE_REGEX.test(form.phoneNumber.trim())) e.phoneNumber = 'Enter a valid Rwandan phone (e.g. 07XXXXXXXX or +2507XXXXXXXX)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        await passengerAPI.update(editing._id, form);
        toast.success('Passenger updated');
      } else {
        await passengerAPI.create(form);
        toast.success('Passenger added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving passenger');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({ title: 'Delete this passenger?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Delete' });
    if (!res.isConfirmed) return;
    try {
      await passengerAPI.remove(id);
      toast.success('Passenger deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting passenger');
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm(p => ({ ...p, [field]: e.target.value })) });

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Passengers" subtitle="Manage passenger records" action={
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Passenger</button>
      } />

      <div className="card">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">#</th>
              <th className="table-th">Full Name</th>
              <th className="table-th">Phone Number</th>
              <th className="table-th">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={4}><EmptyState icon={Users} message="No passengers found" /></td></tr>
              ) : filtered.map((p, i) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="table-td">{i + 1}</td>
                  <td className="table-td font-medium">{p.fullName}</td>
                  <td className="table-td">{p.phoneNumber}</td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="text-blue-500 hover:text-blue-700"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Passenger' : 'Add New Passenger'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input type="text" {...f('fullName')} className={`input-field ${errors.fullName ? 'border-red-400' : ''}`} />
            {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input type="text" {...f('phoneNumber')} className={`input-field ${errors.phoneNumber ? 'border-red-400' : ''}`} />
            {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {saving ? <><Spinner size="sm" /> Saving...</> : (editing ? 'Update Passenger' : 'Add Passenger')}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PassengersPage;