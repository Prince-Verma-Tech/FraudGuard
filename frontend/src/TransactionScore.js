import React, { useState } from "react";
import axios from "axios";
import { CheckCircle, AlertTriangle, Activity, Send, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const initialData = {
  account_id: "ACC_2024_001",
  TransactionAmount: 350.25,
  CustomerAge: 27,
  TransactionDuration: 4.2,
  LoginAttempts: 2,
  AccountBalance: 8000.0,
  user_transaction_count: 12,
  user_avg_transaction_amount: 300.0,
  deviation_from_user_avg: 50.25,
  transaction_hour: 16,
  transaction_day_of_week: 3,
  TransactionType: "Credit",
  Location: "Los Angeles",
  Channel: "Web",
  CustomerOccupation: "Designer",
  user_primary_location: "Los Angeles",
  is_unusual_location: "False"
};

const formFields = [
  { key: 'account_id', label: 'Account ID', type: 'text', col: 2 },
  { key: 'TransactionAmount', label: 'Transaction Amount ($)', type: 'number', col: 1 },
  { key: 'CustomerAge', label: 'Customer Age', type: 'number', col: 1 },
  { key: 'TransactionDuration', label: 'Duration (min)', type: 'number', col: 1 },
  { key: 'LoginAttempts', label: 'Login Attempts', type: 'number', col: 1 },
  { key: 'AccountBalance', label: 'Account Balance ($)', type: 'number', col: 1 },
  { key: 'user_transaction_count', label: 'User Tx Count', type: 'number', col: 1 },
  { key: 'user_avg_transaction_amount', label: 'Avg Tx Amount ($)', type: 'number', col: 1 },
  { key: 'deviation_from_user_avg', label: 'Deviation from Avg', type: 'number', col: 1 },
  { key: 'transaction_hour', label: 'Transaction Hour', type: 'number', col: 1 },
  { key: 'transaction_day_of_week', label: 'Day of Week (0-6)', type: 'number', col: 1 },
  { key: 'TransactionType', label: 'Transaction Type', type: 'text', col: 1 },
  { key: 'Location', label: 'Location', type: 'text', col: 1 },
  { key: 'Channel', label: 'Channel', type: 'text', col: 1 },
  { key: 'CustomerOccupation', label: 'Occupation', type: 'text', col: 1 },
  { key: 'user_primary_location', label: 'Primary Location', type: 'text', col: 1 },
  { key: 'is_unusual_location', label: 'Unusual Location', type: 'text', col: 1 }
];

export default function TransactionScore() {
  const [form, setForm] = useState(initialData);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleReset = () => {
    setForm(initialData);
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setError(null);
    setLoading(true);

    await new Promise(r => setTimeout(r, 1000));

    try {
      const response = await axios.post("http://localhost:8000/transactions/score", {
        ...form,
        TransactionAmount: parseFloat(form.TransactionAmount),
        CustomerAge: parseInt(form.CustomerAge),
        TransactionDuration: parseFloat(form.TransactionDuration),
        LoginAttempts: parseInt(form.LoginAttempts),
        AccountBalance: parseFloat(form.AccountBalance),
        user_transaction_count: parseFloat(form.user_transaction_count),
        user_avg_transaction_amount: parseFloat(form.user_avg_transaction_amount),
        deviation_from_user_avg: parseFloat(form.deviation_from_user_avg),
        transaction_hour: parseInt(form.transaction_hour),
        transaction_day_of_week: parseInt(form.transaction_day_of_week)
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response ? err.response.data : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginLeft: '280px', padding: '2rem' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{
              padding: '0.75rem',
              borderRadius: '0.75rem',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              boxShadow: '0 8px 24px rgba(139, 92, 246, 0.25)'
            }}>
              <Activity color="white" size={28} />
            </div>
            <div>
              <h2 className="gradient-text" style={{ fontSize: '1.875rem', fontWeight: 700, margin: 0 }}>
                Manual Transaction Analysis
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Enter transaction details for fraud detection analysis
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }}>
          {/* Form Section */}
          <div>
            <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {formFields.map((field) => (
                  <div key={field.key} style={field.col === 2 ? { gridColumn: 'span 2' } : {}}>
                    <label htmlFor={field.key} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {field.label}
                    </label>
                    <input
                      id={field.key}
                      name={field.key}
                      value={form[field.key]}
                      onChange={handleChange}
                      type={field.type}
                      step={field.type === 'number' ? 'any' : undefined}
                      required
                      style={{
                        width: '100%',
                        background: 'rgba(15, 23, 42, 0.4)',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-primary)',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.625rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        transition: 'all 0.2s',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                  style={{ flex: 1 }}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="animate-spin" size={20} />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Send size={20} />
                      Analyze Transaction
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    fontWeight: 600,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Result Panel */}
          <div>
            <AnimatePresence mode="wait">
              {result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card"
                  style={{
                    padding: '2rem',
                    textAlign: 'center',
                    position: 'sticky',
                    top: '2rem',
                    background: result.is_fraud
                      ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%)'
                      : 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%)',
                    border: `2px solid ${result.is_fraud ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
                  }}
                >
                  {/* Icon */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div
                      style={{
                        width: '5rem',
                        height: '5rem',
                        margin: '0 auto',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: result.is_fraud
                          ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                          : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        boxShadow: result.is_fraud
                          ? '0 8px 24px rgba(239, 68, 68, 0.4)'
                          : '0 8px 24px rgba(16, 185, 129, 0.4)'
                      }}
                    >
                      {result.is_fraud ? (
                        <AlertTriangle size={40} color="white" />
                      ) : (
                        <CheckCircle size={40} color="white" />
                      )}
                    </div>
                  </div>

                  {/* Status */}
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    {result.is_fraud ? "⚠️ Fraud Detected" : "✓ Transaction Safe"}
                  </h3>

                  <p style={{ fontSize: '0.875rem', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                    {result.is_fraud
                      ? "This transaction shows suspicious patterns"
                      : "No fraudulent activity detected"}
                  </p>

                  {/* Anomaly Score */}
                  <div style={{
                    padding: '1.5rem',
                    borderRadius: '1rem',
                    marginBottom: '1.5rem',
                    background: 'rgba(0, 0, 0, 0.2)',
                    border: '1px solid var(--glass-border)'
                  }}>
                    <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Anomaly Score
                    </p>
                    <p style={{ fontSize: '2.25rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--text-primary)' }}>
                      {result.anomaly_score.toFixed(4)}
                    </p>
                  </div>

                  {/* Risk Level Bar */}
                  <div>
                    <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Risk Level
                    </p>
                    <div style={{ width: '100%', height: '0.75rem', borderRadius: '9999px', overflow: 'hidden', background: 'rgba(0, 0, 0, 0.2)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(result.anomaly_score * 100, 100)}%`,
                          background: result.is_fraud
                            ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'
                            : 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                          transition: 'width 1s ease-out'
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-card"
                  style={{
                    padding: '1.5rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)'
                  }}
                >
                  <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', color: '#f87171' }}>Error</h3>
                  <pre style={{ fontSize: '0.75rem', overflow: 'auto', color: 'var(--text-secondary)' }}>
                    {JSON.stringify(error, null, 2)}
                  </pre>
                </motion.div>
              )}

              {!result && !error && (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card"
                  style={{ padding: '2rem', textAlign: 'center' }}
                >
                  <div style={{ margin: '0 auto 1rem', display: 'inline-block' }}>
                    <Activity size={64} color="#475569" style={{ opacity: 0.5 }} />
                  </div>
                  <p style={{ color: 'var(--text-muted)' }}>
                    Fill in the transaction details and click "Analyze" to see results
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}