import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ title, value, change, isPositive, icon: Icon, color, index }) => {
    const getColorStyles = () => {
        const colors = {
            'bg-blue-500': { primary: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)' },
            'bg-purple-500': { primary: '#a855f7', gradient: 'linear-gradient(135deg, #a855f7, #7c3aed)' },
            'bg-pink-500': { primary: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' },
            'bg-cyan-500': { primary: '#06b6d4', gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)' },
        };
        return colors[color] || colors['bg-blue-500'];
    };

    const colorStyles = getColorStyles();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            style={{
                background: 'rgba(22, 27, 40, 0.7)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '16px',
                padding: '1.5rem',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
            }}
        >
            {/* Accent line at bottom */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: colorStyles.gradient,
                opacity: 0.7
            }} />

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                    <p style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: '#64748b',
                        marginBottom: '0.5rem'
                    }}>
                        {title}
                    </p>
                    <p style={{
                        fontSize: '1.875rem',
                        fontWeight: 700,
                        color: '#f1f5f9',
                        lineHeight: 1.2
                    }}>
                        {value}
                    </p>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        marginTop: '0.5rem'
                    }}>
                        {isPositive ? (
                            <TrendingUp size={14} color="#10b981" />
                        ) : (
                            <TrendingDown size={14} color="#ef4444" />
                        )}
                        <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: isPositive ? '#10b981' : '#ef4444'
                        }}>
                            {change}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>vs last period</span>
                    </div>
                </div>

                <div style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    background: colorStyles.gradient,
                    boxShadow: `0 4px 12px ${colorStyles.primary}40`
                }}>
                    <Icon size={24} color="white" />
                </div>
            </div>
        </motion.div>
    );
};

export default StatCard;
