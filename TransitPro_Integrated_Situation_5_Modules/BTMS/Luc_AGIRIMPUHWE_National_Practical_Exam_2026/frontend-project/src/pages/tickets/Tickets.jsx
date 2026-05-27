import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, Ticket } from 'lucide-react';
import { ticketAPI } from '../../services/ticketAPI';
import { tripAPI } from '../../services/tripAPI';
import { passengerAPI } from '../../services/passengerAPI';
import { PageHeader, EmptyState, LoadingScreen, Spinner, StatusBadge } from '../../components/UI';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const empty = { trip: '', passenger: '', seatNumber: '', amountPaid: '', paymentDate: '' };

const TicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [trips, setTrips] = useState([]);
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
    Promise.all([ticketAPI.getAll(), tripAPI.getAll(), passengerAPI.getAll()])
      .then(([t, tr, p]) => { setTickets(t.data.data); setTrips(tr.data.data); setPassengers(p.data.data); })
      .catch(() => toast.error('Failed to load tickets'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = tickets.filter(t =>
    t.passenger?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    t.trip?.bus?.plateNumber?.toLowerCase().includes(search.toLowerCase()) ||
    String(t.seatNumber).includes(search)
  );

  const selectedTrip = trips.find(t => t._id === form.trip);
  const ticketPrice = selectedTrip?.route?.ticketPrice || 0;
  const remaining = ticketPrice - (parseFloat(form.amountPaid) || 0);

  const openAdd = () => { setEditing(null); setForm(empty); setErrors({}); setModalOpen(true); };
  const openEdit = (t) => {
    setEditing(t);
    setForm({
      trip: t.trip?._id || '',
      passenger: t.passenger?._id || '',
      seatNumber: t.seatNumber || '',
      amountPaid: t.amountPaid ?? '',
      paymentDate: t.paymentDate ? t.paymentDate.slice(0, 10) : '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.trip) e.trip = 'Trip is required';
    if (!form.passenger) e.passenger = 'Passenger is required';
    if (!form.seatNumber || form.seatNumber < 1) e.seatNumber = 'Valid seat number is required';
  else if (form.seatNumber > 100) e.seatNumber = 'Seat number cannot exceed 100';
    if (form.amountPaid === '' || form.amountPaid < 0) e.amountPaid = 'Amount paid is required';
    if (form.paymentDate && isNaN(new Date(form.paymentDate).getTime())) e.paymentDate = 'Invalid payment date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        await ticketAPI.update(editing._id, { seatNumber: form.seatNumber, amountPaid: form.amountPaid, paymentDate: form.paymentDate || undefined });
        toast.success('Ticket updated');
      } else {
        await ticketAPI.create(form);
        toast.success('Ticket booked');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving ticket');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({ title: 'Delete this ticket?', text: 'Seat will be released.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Delete' });
    if (!res.isConfirmed) return;
    try {
      await ticketAPI.remove(id);
      toast.success('Ticket deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting ticket');
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div>
      <PageHeader title="Tickets" subtitle="Book and manage tickets" action={
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Book Ticket</button>
      } />

      <div className="card">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search by passenger, plate, seat..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">#</th>
              <th className="table-th">Passenger</th>
              <th className="table-th">Bus Plate</th>
              <th className="table-th">Route</th>
              <th className="table-th">Seat</th>
              <th className="table-th">Ticket Price</th>
              <th className="table-th">Amount Paid</th>
              <th className="table-th">Remaining</th>
              <th className="table-th">Status</th>
              <th className="table-th">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={10}><EmptyState icon={Ticket} message="No tickets found" /></td></tr>
              ) : filtered.map((t, i) => (
                <tr key={t._id} className="hover:bg-gray-50">
                  <td className="table-td">{i + 1}</td>
                  <td className="table-td font-medium">{t.passenger?.fullName || '—'}</td>
                  <td className="table-td">{t.trip?.bus?.plateNumber || '—'}</td>
                  <td className="table-td">{t.trip?.route ? `${t.trip.route.departure} → ${t.trip.route.destination}` : '—'}</td>
                  <td className="table-td">{t.seatNumber}</td>
                  <td className="table-td">{t.ticketPrice?.toLocaleString()}</td>
                  <td className="table-td">{t.amountPaid?.toLocaleString()}</td>
                  <td className="table-td">{(t.ticketPrice - t.amountPaid).toLocaleString()}</td>
                  <td className="table-td"><StatusBadge status={t.paymentStatus} /></td>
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Ticket' : 'Book New Ticket'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trip</label>
                <select value={form.trip} onChange={e => setForm(p => ({ ...p, trip: e.target.value }))} className={`input-field ${errors.trip ? 'border-red-400' : ''}`}>
                  <option value="">-- Select Trip --</option>
                  {trips.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.bus?.plateNumber} | {t.route?.departure} → {t.route?.destination} | {new Date(t.tripDate).toLocaleDateString()} {t.departureTime} | Seats: {t.availableSeats}
                    </option>
                  ))}
                </select>
                {errors.trip && <p className="text-red-500 text-xs mt-1">{errors.trip}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passenger</label>
                <select value={form.passenger} onChange={e => setForm(p => ({ ...p, passenger: e.target.value }))} className={`input-field ${errors.passenger ? 'border-red-400' : ''}`}>
                  <option value="">-- Select Passenger --</option>
                  {passengers.map(p => <option key={p._id} value={p._id}>{p.fullName} ({p.phoneNumber})</option>)}
                </select>
                {errors.passenger && <p className="text-red-500 text-xs mt-1">{errors.passenger}</p>}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Seat Number</label>
            <input type="number" min={1} max={100} value={form.seatNumber} onChange={e => setForm(p => ({ ...p, seatNumber: e.target.value }))} className={`input-field ${errors.seatNumber ? 'border-red-400' : ''}`} />
            {errors.seatNumber && <p className="text-red-500 text-xs mt-1">{errors.seatNumber}</p>}
          </div>

          {!editing && ticketPrice > 0 && (
            <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
              Ticket Price: <strong>{ticketPrice.toLocaleString()} RWF</strong>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid (RWF)</label>
            <input type="number" min={0} max={1000000} value={form.amountPaid} onChange={e => setForm(p => ({ ...p, amountPaid: e.target.value }))} className={`input-field ${errors.amountPaid ? 'border-red-400' : ''}`} />
            {errors.amountPaid && <p className="text-red-500 text-xs mt-1">{errors.amountPaid}</p>}
          </div>

          {!editing && form.amountPaid !== '' && ticketPrice > 0 && (
            <div className={`text-sm rounded-lg p-3 ${remaining > 0 ? 'bg-yellow-50 text-yellow-800' : 'bg-green-50 text-green-800'}`}>
              Remaining Balance: <strong>{Math.max(0, remaining).toLocaleString()} RWF</strong>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
            <input type="date" value={form.paymentDate} onChange={e => setForm(p => ({ ...p, paymentDate: e.target.value }))} className={`input-field ${errors.paymentDate ? 'border-red-400' : ''}`} />
            {errors.paymentDate && <p className="text-red-500 text-xs mt-1">{errors.paymentDate}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {saving ? <><Spinner size="sm" /> Saving...</> : (editing ? 'Update Ticket' : 'Book Ticket')}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TicketsPage;