import React from 'react';
import { ShieldAlert, LayoutDashboard, Activity, Settings, User, LogOut, Bell, Search } from 'lucide-react';

const Sidebar = () => {
    return (
        <div style={{
            width: '280px',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            background: 'rgba(10, 14, 26, 0.95)',
            backdropFilter: 'blur(24px)',
            borderRight: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 50
        }}>
            {/* Logo Section */}
            <div style={{
                padding: '2rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        padding: '0.625rem',
                        borderRadius: '0.75rem',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                    }}>
                        <ShieldAlert color="white" size={24} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <h1 style={{
                            fontSize: '1.25rem',
                            fontWeight: 700,
                            letterSpacing: '-0.025em',
                            background: 'linear-gradient(to right, #fff, #cbd5e1)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            lineHeight: 1,
                            marginBottom: '0.25rem'
                        }}>
                            FraudGuard
                        </h1>
                        <span style={{
                            fontSize: '0.625rem',
                            fontWeight: 500,
                            letterSpacing: '0.1em',
                            textTransform: 'uppercase',
                            color: '#64748b',
                            opacity: 0.8
                        }}>
                            AI Detection System
                        </span>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div style={{ padding: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                    <Search
                        style={{
                            position: 'absolute',
                            left: '0.875rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#64748b'
                        }}
                        size={16}
                    />
                    <input
                        type="text"
                        placeholder="Search..."
                        style={{
                            width: '100%',
                            paddingLeft: '2.75rem',
                            paddingRight: '1rem',
                            paddingTop: '0.75rem',
                            paddingBottom: '0.75rem',
                            fontSize: '0.875rem',
                            background: 'rgba(20, 24, 36, 0.5)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            borderRadius: '12px',
                            color: '#f1f5f9',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            {/* Navigation */}
            <nav style={{
                flex: 1,
                padding: '0 1rem',
                overflowY: 'auto'
            }}>
                <div style={{ marginBottom: '2rem' }}>
                    <p style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#475569',
                        padding: '0 1rem',
                        marginBottom: '0.75rem'
                    }}>
                        Main Menu
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <NavItem icon={LayoutDashboard} label="Dashboard" active />
                        <NavItem icon={Activity} label="Live Monitoring" badge="3" />
                        <NavItem icon={Bell} label="Alerts" badge="12" badgeColor="danger" />
                    </div>
                </div>

                <div>
                    <p style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: '#475569',
                        padding: '0 1rem',
                        marginBottom: '0.75rem'
                    }}>
                        Account
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <NavItem icon={User} label="Profile" />
                        <NavItem icon={Settings} label="Settings" />
                    </div>
                </div>
            </nav>

            {/* User Profile Section */}
            <div style={{
                padding: '1rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                }}>
                    <div style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)'
                    }}>
                        JD
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: '#f1f5f9',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}>John Doe</p>
                        <p style={{
                            fontSize: '0.75rem',
                            color: '#64748b',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}>Administrator</p>
                    </div>
                    <div style={{
                        padding: '0.5rem',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}>
                        <LogOut size={16} color="#64748b" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const NavItem = ({ icon: Icon, label, active, badge, badgeColor = 'info' }) => {
    const getBadgeStyles = () => {
        const colors = {
            info: { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)' },
            danger: { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' },
            success: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' }
        };
        return colors[badgeColor] || colors.info;
    };

    const badgeStyles = getBadgeStyles();

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: active ? 'linear-gradient(90deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15))' : 'transparent',
                borderLeft: active ? '3px solid #8b5cf6' : '3px solid transparent',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                <Icon
                    size={20}
                    color={active ? '#818cf8' : '#94a3b8'}
                    strokeWidth={active ? 2.5 : 2}
                />
                <span style={{
                    fontSize: '0.875rem',
                    letterSpacing: '0.025em',
                    fontWeight: active ? 600 : 500,
                    color: active ? '#fff' : '#94a3b8'
                }}>
                    {label}
                </span>
            </div>
            {badge && (
                <span style={{
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    padding: '0.125rem 0.5rem',
                    borderRadius: '0.375rem',
                    background: badgeStyles.bg,
                    color: badgeStyles.text,
                    border: `1px solid ${badgeStyles.border}`
                }}>
                    {badge}
                </span>
            )}
        </div>
    );
};

export default Sidebar;
