import React, { useState } from 'react';
import { Search, Printer, FileText, TrendingUp } from 'lucide-react';
import { reportAPI } from '../../services/reportAPI';
import { PageHeader, EmptyState, StatusBadge, Spinner } from '../../components/UI';
import toast from 'react-hot-toast';

const ReportsPage = () => {
  const [tab, setTab] = useState('tickets');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  // Ticket Report
  const [ticketFilters, setTicketFilters] = useState({ from: '', to: '', plateNumber: '' });
  const [ticketData, setTicketData] = useState([]);
  const [ticketTotal, setTicketTotal] = useState(0);

  // Daily Sales Report
  const [salesFilters, setSalesFilters] = useState({ from: '', to: '' });
  const [salesData, setSalesData] = useState([]);
  const [salesTotal, setSalesTotal] = useState(0);

  const validateTicketFilters = () => {
    if (ticketFilters.from && ticketFilters.to && new Date(ticketFilters.from) > new Date(ticketFilters.to)) {
      toast.error('"From" date cannot be after "To" date');
      return false;
    }
    return true;
  };

  const validateSalesFilters = () => {
    if (salesFilters.from && salesFilters.to && new Date(salesFilters.from) > new Date(salesFilters.to)) {
      toast.error('"From" date cannot be after "To" date');
      return false;
    }
    return true;
  };

  const generateTicketReport = async () => {
    if (!validateTicketFilters()) return;
    setLoading(true);
    setGenerated(false);
    try {
      const res = await reportAPI.getTicketReport(ticketFilters);
      setTicketData(res.data.data);
      setTicketTotal(res.data.totalAmount);
      setGenerated(true);
    } catch {
      toast.error('Failed to generate report');
    } finally { setLoading(false); }
  };

  const generateSalesReport = async () => {
    if (!validateSalesFilters()) return;
    setLoading(true);
    setGenerated(false);
    try {
      const res = await reportAPI.getDailySalesReport(salesFilters);
      setSalesData(res.data.data);
      setSalesTotal(res.data.totalAmount);
      setGenerated(true);
    } catch {
      toast.error('Failed to generate report');
    } finally { setLoading(false); }
  };

  const printDate = new Date().toLocaleString();

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Generate and print operational reports"
        action={
          <button onClick={() => window.print()} className="btn-secondary flex items-center gap-2 no-print">
            <Printer size={16} /> Print Report
          </button>
        }
      />

      {/* Print Header */}
      <div className="print-only mb-6 text-center">
        <h1 className="text-2xl font-bold">TransitPro Rwanda Ltd</h1>
        <h2 className="text-lg mt-1">{tab === 'tickets' ? 'Ticket Report' : 'Daily Ticket Sales Report'}</h2>
        <p className="text-sm text-gray-500 mt-1">Printed on: {printDate}</p>
        <hr className="mt-3" />
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 mb-6 no-print">
        <button onClick={() => { setTab('tickets'); setGenerated(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'tickets' ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
          <FileText size={16} /> Ticket Report
        </button>
        <button onClick={() => { setTab('sales'); setGenerated(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'sales' ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
          <TrendingUp size={16} /> Daily Sales Report
        </button>
      </div>

      {/* Ticket Report */}
      {tab === 'tickets' && (
        <div className="space-y-4">
          <div className="card no-print">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input type="date" value={ticketFilters.from} onChange={e => setTicketFilters(p => ({ ...p, from: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input type="date" value={ticketFilters.to} onChange={e => setTicketFilters(p => ({ ...p, to: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number</label>
                <input type="text" placeholder="e.g. RAB 123A" value={ticketFilters.plateNumber} onChange={e => setTicketFilters(p => ({ ...p, plateNumber: e.target.value }))} className="input-field" />
              </div>
            </div>
            <button onClick={generateTicketReport} disabled={loading} className="btn-primary flex items-center gap-2 mt-4">
              {loading ? <><Spinner size="sm" /> Generating...</> : <><Search size={16} /> Generate Report</>}
            </button>
          </div>

          {generated && (
            <div className="card">
              <h3 className="font-semibold text-gray-700 mb-4">Ticket Report</h3>
              {ticketData.length === 0 ? (
                <EmptyState icon={FileText} message="No records found for the selected filters" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50"><tr>
                      <th className="table-th">#</th>
                      <th className="table-th">Passenger Name</th>
                      <th className="table-th">Plate Number</th>
                      <th className="table-th">Route</th>
                      <th className="table-th">Trip Date</th>
                      <th className="table-th">Seat No.</th>
                      <th className="table-th">Amount Paid (RWF)</th>
                      <th className="table-th">Payment Status</th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {ticketData.map((t, i) => (
                        <tr key={t._id} className="hover:bg-gray-50">
                          <td className="table-td">{i + 1}</td>
                          <td className="table-td font-medium">{t.passenger?.fullName || '—'}</td>
                          <td className="table-td">{t.trip?.bus?.plateNumber || '—'}</td>
                          <td className="table-td">{t.trip?.route ? `${t.trip.route.departure} → ${t.trip.route.destination}` : '—'}</td>
                          <td className="table-td">{t.trip?.tripDate ? new Date(t.trip.tripDate).toLocaleDateString() : '—'}</td>
                          <td className="table-td">{t.seatNumber}</td>
                          <td className="table-td">{t.amountPaid?.toLocaleString()}</td>
                          <td className="table-td"><StatusBadge status={t.paymentStatus} /></td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-100 border-t-2 border-gray-300">
                      <tr>
                        <td colSpan={6} className="table-td font-bold text-right">Total Amount Collected:</td>
                        <td className="table-td font-bold text-primary">{ticketTotal.toLocaleString()} RWF</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Daily Sales Report */}
      {tab === 'sales' && (
        <div className="space-y-4">
          <div className="card no-print">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input type="date" value={salesFilters.from} onChange={e => setSalesFilters(p => ({ ...p, from: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input type="date" value={salesFilters.to} onChange={e => setSalesFilters(p => ({ ...p, to: e.target.value }))} className="input-field" />
              </div>
            </div>
            <button onClick={generateSalesReport} disabled={loading} className="btn-primary flex items-center gap-2 mt-4">
              {loading ? <><Spinner size="sm" /> Generating...</> : <><Search size={16} /> Generate Report</>}
            </button>
          </div>

          {generated && (
            <div className="card">
              <h3 className="font-semibold text-gray-700 mb-4">Daily Ticket Sales Report</h3>
              {salesData.length === 0 ? (
                <EmptyState icon={TrendingUp} message="No sales records found for the selected filters" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50"><tr>
                      <th className="table-th">#</th>
                      <th className="table-th">Trip Date</th>
                      <th className="table-th">Route</th>
                      <th className="table-th">Passenger</th>
                      <th className="table-th">Seat</th>
                      <th className="table-th">Amount Paid (RWF)</th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {salesData.map((t, i) => (
                        <tr key={t._id} className="hover:bg-gray-50">
                          <td className="table-td">{i + 1}</td>
                          <td className="table-td">{t.trip?.tripDate ? new Date(t.trip.tripDate).toLocaleDateString() : '—'}</td>
                          <td className="table-td">{t.trip?.route ? `${t.trip.route.departure} → ${t.trip.route.destination}` : '—'}</td>
                          <td className="table-td">{t.passenger?.fullName || '—'}</td>
                          <td className="table-td">{t.seatNumber}</td>
                          <td className="table-td">{t.amountPaid?.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-100 border-t-2 border-gray-300">
                      <tr>
                        <td colSpan={5} className="table-td font-bold text-right">Total Sales:</td>
                        <td className="table-td font-bold text-primary">{salesTotal.toLocaleString()} RWF</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;