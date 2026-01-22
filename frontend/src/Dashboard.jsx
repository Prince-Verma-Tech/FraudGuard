import React, { useEffect, useState } from "react";
import axios from "axios";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, DollarSign, Users, ShieldAlert, AlertCircle, ArrowUpRight } from 'lucide-react';
import StatCard from "./components/StatCard";

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({
    totalAmount: 0,
    fraudCount: 0,
    txCount: 0,
    avgRisk: 0
  });

  const chartData = [
    { name: '00:00', amount: 4000 },
    { name: '04:00', amount: 3000 },
    { name: '08:00', amount: 2000 },
    { name: '12:00', amount: 2780 },
    { name: '16:00', amount: 1890 },
    { name: '20:00', amount: 2390 },
    { name: '23:59', amount: 3490 },
  ];

  const fraudDistribution = [
    { name: 'Safe', value: 88, color: '#10b981' },
    { name: 'Suspicious', value: 8, color: '#f59e0b' },
    { name: 'Fraud', value: 4, color: '#ef4444' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("http://localhost:8000/transactions/history");
        const data = response.data;
        setTransactions(data);

        const totalAmount = data.reduce((acc, curr) => acc + (curr.amount || 0), 0);
        const fraudCount = data.filter(tx => tx.is_fraud).length;
        const avgRisk = data.length > 0 ? (data.reduce((acc, curr) => acc + (curr.fraud_probability || 0), 0) / data.length) : 0;

        setStats({
          totalAmount: totalAmount.toFixed(2),
          fraudCount,
          txCount: data.length,
          avgRisk: (avgRisk * 100).toFixed(1)
        });
      } catch (err) {
        console.error("Failed to fetch transactions", err);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ marginLeft: '280px', padding: '2.5rem 3rem' }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="gradient-text" style={{ marginBottom: '0.5rem' }}>
            Dashboard Overview
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Real-time fraud detection and system monitoring
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.375rem 0.75rem',
            borderRadius: '9999px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#4ade80' }} className="animate-pulse" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4ade80' }}>
              System Operational
            </span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last Updated</p>
            <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', fontFamily: 'monospace' }}>{new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard
          title="Total Volume"
          value={`$${stats.totalAmount}`}
          change="+12.5%"
          isPositive={true}
          icon={DollarSign}
          color="bg-blue-500"
          index={0}
        />
        <StatCard
          title="Transactions"
          value={stats.txCount}
          change="+8.2%"
          isPositive={true}
          icon={Activity}
          color="bg-purple-500"
          index={1}
        />
        <StatCard
          title="Fraud Detected"
          value={stats.fraudCount}
          change="-2.1%"
          isPositive={true}
          icon={ShieldAlert}
          color="bg-pink-500"
          index={2}
        />
        <StatCard
          title="Avg Risk Score"
          value={`${stats.avgRisk}%`}
          change="+0.4%"
          isPositive={false}
          icon={AlertCircle}
          color="bg-cyan-500"
          index={3}
        />
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem', marginBottom: '2.5rem' }}>
        {/* Transaction Volume Chart */}
        <div className="glass-card" style={{ gridColumn: 'span 8', padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Transaction Volume</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>24-hour transaction activity</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem', borderRadius: '0.5rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#6366f1' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Volume</span>
            </div>
          </div>

          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    fontSize: '12px'
                  }}
                  itemStyle={{ color: '#fff' }}
                  cursor={{ stroke: 'rgba(99, 102, 241, 0.5)', strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAmt)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fraud Distribution Pie Chart */}
        <div className="glass-card" style={{ gridColumn: 'span 4', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '0.25rem' }}>Risk Distribution</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>Transaction safety analysis</p>

          <div style={{ flex: 1, minHeight: '200px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fraudDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {fraudDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <span style={{ fontSize: '1.875rem', fontWeight: 700, color: 'white' }}>98%</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.025em' }}>Safety Score</span>
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {fraudDistribution.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem', borderRadius: '0.5rem', cursor: 'default' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                    {item.name}
                  </span>
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Transaction Feed */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h3 style={{ marginBottom: '0.25rem' }}>Recent Activity</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Live transaction monitoring feed</p>
          </div>
          <button style={{ fontSize: '0.75rem', fontWeight: 600, color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
            View Full History <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="table-container">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr>
                <th style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, paddingBottom: '1rem', paddingLeft: '1rem' }}>Status</th>
                <th style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, paddingBottom: '1rem' }}>Account ID</th>
                <th style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, paddingBottom: '1rem' }}>Location</th>
                <th style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, paddingBottom: '1rem' }}>Time</th>
                <th style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 600, paddingBottom: '1rem', textAlign: 'right', paddingRight: '1rem' }}>Amount</th>
              </tr>
            </thead>
            <tbody style={{ fontSize: '0.875rem' }}>
              {transactions.length > 0 ? (
                transactions.map((tx, idx) => (
                  <tr key={idx} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '1rem', paddingLeft: '1rem' }}>
                      <div style={{
                        width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: tx.is_fraud ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                        color: tx.is_fraud ? '#ef4444' : '#10b981'
                      }}>
                        {tx.is_fraud ? <ShieldAlert size={14} /> : <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: 'currentColor' }} />}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>{tx.account_id}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{tx.location}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.75rem' }}>{new Date(tx.event_time).toLocaleTimeString()}</td>
                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)', paddingRight: '1rem' }}>${tx.amount}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Activity style={{ margin: '0 auto 0.5rem', opacity: 0.2 }} size={32} />
                    No transactions recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;