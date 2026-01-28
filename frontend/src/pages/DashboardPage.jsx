import React, { useEffect, useState, useRef } from "react";
import { User, CreditCard } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Count up animation hook
function useCountUp(target, start = 0, duration = 1200) {
  const [count, setCount] = useState(start);
  const raf = useRef();

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * (target - start) + start));
      if (progress < 1) {
        raf.current = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, start, duration]);
  return count;
}

const DashboardPage = () => {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingAmount, setPendingAmount] = useState(0);

  useEffect(() => {
    // Fetch students and payments in parallel
    const fetchData = async () => {
      setLoading(true);
      try {
        const [studentsRes, paymentsRes] = await Promise.all([
          fetch("http://localhost:5000/students"),
          fetch("http://localhost:5000/payments"),
        ]);
        const studentsData = await studentsRes.json();
        const paymentsData = await paymentsRes.json();
        setStudents(studentsData);
        setPayments(paymentsData);
      } catch (err) {
        // Handle error as needed
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Calculate stats
  const totalStudents = students.length;
  const totalFeesCollected = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalExpected = totalStudents * 120000;
  // Pending = expected - paid, never negative
  useEffect(() => {
    setPendingAmount(Math.max(totalExpected - totalFeesCollected, 0));
  }, [totalExpected, totalFeesCollected]);

  // Animated values (animate on value change)
  const animatedStudents = useCountUp(totalStudents, 0, 1200);
  const animatedFees = useCountUp(totalFeesCollected, 0, 1200);

  // Get 5 most recent payments
  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
    .slice(0, 5);

  // Helper to get student name by ID
  const getStudentName = (student_id) => {
    const student = students.find((s) => s.student_id === student_id);
    return student ? student.full_name : student_id;
  };

  // Helper to group payments by month and sum total amount
  const getMonthlyTotals = (payments) => {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const grouped = {};
    payments.forEach((p) => {
      if (!p.payment_date) return;
      const date = new Date(p.payment_date);
      const month = months[date.getMonth()];
      grouped[month] = (grouped[month] || 0) + Number(p.amount);
    });
    // Return as array for recharts
    return months.map((m) => ({ month: m, total: grouped[m] || 0 }));
  };

  // Helper to group payments by month and year and sum total amount
  const getMonthlyYearlyTotals = (payments) => {
    const grouped = {};
    payments.forEach((p) => {
      if (!p.payment_date) return;
      const date = new Date(p.payment_date);
      const month = date.toLocaleString('default', { month: 'short' });
      const year = date.getFullYear();
      const key = `${month} ${year}`;
      grouped[key] = (grouped[key] || 0) + Number(p.amount);
    });
    // Sort by year and month
    const sortedKeys = Object.keys(grouped).sort((a, b) => {
      const [ma, ya] = a.split(' ');
      const [mb, yb] = b.split(' ');
      const dateA = new Date(`${ma} 1, ${ya}`);
      const dateB = new Date(`${mb} 1, ${yb}`);
      return dateA - dateB;
    });
    return sortedKeys.map((k) => ({ month: k, total: grouped[k] }));
  };

  // Minimalistic & artistic color palette for bars
  const BAR_COLORS = [
    '#2563eb', // blue
    '#818cf8', // indigo
    '#38bdf8', // sky
    '#fbbf24', // yellow
    '#34d399', // green
    '#f472b6', // pink
    '#a3e635', // lime
    '#f87171', // red
    '#facc15', // amber
    '#c084fc', // violet
  ];

  // Helper to get color for a given month
  const getMonthColor = (monthLabel, idx) => {
    // monthLabel: e.g. 'Jun', 'Jul', or 'Jun 2024', 'Jul 2025'
    // Extract month part
    const month = monthLabel.split(' ')[0];
    if (month === 'Jun') return '#2563eb'; // blue
    if (month === 'Jul') return '#a3e635'; // lime
    return BAR_COLORS[idx % BAR_COLORS.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-300">Loading dashboard...</div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Students",
      value: animatedStudents,
      icon: <User className="w-6 h-6 text-blue-500 dark:text-blue-300" />,
      color: "bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200",
    },
    {
      label: "Total Fees Collected",
      value: `RWF${animatedFees.toLocaleString()}`,
      icon: <CreditCard className="w-6 h-6 text-green-500 dark:text-green-300" />,
      color: "bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-200",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`flex items-center p-5 rounded-lg shadow-sm ${stat.color}`}
          >
            <div className="mr-4">{stat.icon}</div>
            <div>
              <div className="text-lg font-semibold">{stat.value}</div>
              <div className="text-sm opacity-70">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Bar Chart for Monthly Collections */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Monthly Collections</h2>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={getMonthlyTotals(payments)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 14 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 14 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#fff', border: 'none', borderRadius: 8, color: '#334155' }}
                labelStyle={{ color: '#64748b' }}
                cursor={{ fill: '#e0e7ef', opacity: 0.2 }}
                formatter={(value) => [`RWF${Number(value).toLocaleString()}`, 'Total']}
              />
              <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                {getMonthlyTotals(payments).map((entry, idx) => (
                  <Cell key={`cell-monthly-${idx}`} fill={getMonthColor(entry.month, idx)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Doughnut Chart for Paid vs Pending */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-8 flex flex-col items-center">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Overall Payment Status</h2>
        <div className="w-full flex justify-center">
          <ResponsiveContainer width={300} height={220}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Paid', value: totalFeesCollected },
                  { name: 'Pending', value: pendingAmount },
                ]}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                startAngle={90}
                endAngle={-270}
              >
                <Cell key="paid" fill="#2563eb" />
                <Cell key="pending" fill="#fbbf24" />
              </Pie>
              <Tooltip
                contentStyle={{ background: '#fff', border: 'none', borderRadius: 8, color: '#334155' }}
                labelStyle={{ color: '#64748b' }}
                formatter={(value, name) => [`RWF${Number(value).toLocaleString()}`, name]}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ color: '#64748b', fontSize: 14 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-8 mt-4">
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-blue-600 dark:bg-blue-400"></span>
            <span className="text-gray-700 dark:text-gray-200 text-sm">Paid: RWF{totalFeesCollected.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-yellow-400 dark:bg-yellow-300"></span>
            <span className="text-gray-700 dark:text-gray-200 text-sm">Pending: RWF{pendingAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
      {/* Recent Collections Table */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Recent Collections</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800">
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Payment ID</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Student Name</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Amount</th>
                <th className="py-2 px-4 text-gray-700 dark:text-gray-200">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.length > 0 ? (
                recentPayments.map((p) => (
                  <tr key={p.payment_id} className="border-b last:border-b-0 border-gray-200 dark:border-gray-700">
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{p.payment_id}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">{getStudentName(p.student_id)}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">RWF{Number(p.amount).toLocaleString()}</td>
                    <td className="py-2 px-4 text-gray-900 dark:text-gray-100">
                      {p.payment_date ? new Date(p.payment_date).toLocaleDateString() : ""}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-4 px-4 text-center text-gray-500 dark:text-gray-400">
                    No recent collections.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Bar Chart for Total Payments per Month */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Payment Trends</h2>
        <div className="w-full h-72 flex items-center justify-center">
          {getMonthlyYearlyTotals(payments).length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getMonthlyYearlyTotals(payments)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 14 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 14 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: 'none', borderRadius: 8, color: '#334155' }}
                  labelStyle={{ color: '#64748b' }}
                  cursor={{ fill: '#e0e7ef', opacity: 0.2 }}
                  formatter={(value) => [`RWF${Number(value).toLocaleString()}`, 'Total']}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}
                  >
                  {getMonthlyYearlyTotals(payments).map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={getMonthColor(entry.month, idx)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500 dark:text-gray-400 text-center w-full">No payment trends data available.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;