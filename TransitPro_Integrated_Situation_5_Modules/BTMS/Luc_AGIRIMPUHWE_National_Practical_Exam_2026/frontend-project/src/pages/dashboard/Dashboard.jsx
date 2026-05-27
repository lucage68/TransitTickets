import React, { useEffect, useState } from 'react';
import { Bus, Map, Calendar, Users, Ticket, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { reportAPI } from '../../services/reportAPI';
import { LoadingScreen, StatusBadge } from '../../components/UI';

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  </div>
);

const COLORS = ['#16a34a', '#ca8a04', '#dc2626'];

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen />;
  if (!data) return <p className="text-gray-500">Failed to load dashboard data.</p>;

  const pieData = [
    { name: 'Fully Paid', value: data.fullyPaid },
    { name: 'Partially Paid', value: data.partiallyPaid },
    { name: 'Unpaid', value: data.unpaid },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-primary rounded-2xl p-6 flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Welcome back, {user?.username}!</h2>
          <p className="text-gray-300 text-sm mt-1">TransitPro Bus Ticket Management System</p>
        </div>
        <Bus size={48} className="text-white/20 hidden sm:block" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Bus} label="Total Buses" value={data.totalBuses} color="bg-blue-500" />
        <StatCard icon={Map} label="Total Routes" value={data.totalRoutes} color="bg-purple-500" />
        <StatCard icon={Calendar} label="Total Trips" value={data.totalTrips} color="bg-orange-500" />
        <StatCard icon={Ticket} label="Total Tickets" value={data.totalTickets} color="bg-primary" />
      </div>

      {/* Status & Chart row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment status */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700">Payment Status Breakdown</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <span className="text-sm font-medium text-green-800">Fully Paid</span>
              <span className="font-bold text-green-700">{data.fullyPaid}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <span className="text-sm font-medium text-yellow-800">Partially Paid</span>
              <span className="font-bold text-yellow-700">{data.partiallyPaid}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
              <span className="text-sm font-medium text-red-800">Unpaid</span>
              <span className="font-bold text-red-700">{data.unpaid}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border-l-4 border-primary">
              <span className="text-sm font-medium text-primary flex items-center gap-2"><TrendingUp size={14} /> Total Revenue</span>
              <span className="font-bold text-primary">{data.totalRevenue.toLocaleString()} RWF</span>
            </div>
          </div>
        </div>

        {/* Donut chart */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Ticket Payment Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [v, 'Tickets']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No ticket data yet</div>
          )}
        </div>
      </div>

      {/* Recent tickets */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">Recent Tickets</h3>
        {data.recentTickets.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No tickets yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-th">#</th>
                  <th className="table-th">Passenger</th>
                  <th className="table-th">Route</th>
                  <th className="table-th">Seat</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.recentTickets.map((t, i) => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="table-td">{i + 1}</td>
                    <td className="table-td font-medium">{t.passenger?.fullName || '—'}</td>
                    <td className="table-td">{t.trip?.route ? `${t.trip.route.departure} → ${t.trip.route.destination}` : '—'}</td>
                    <td className="table-td">{t.seatNumber}</td>
                    <td className="table-td"><StatusBadge status={t.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;