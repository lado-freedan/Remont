import React from 'react';
import { useNavigate } from 'react-router-dom';
import companyLogo from '../assets/logo.png';

export default function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };
    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#fff', borderBottom: '1px solid #e2e8f0', marginBottom: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                <img src={companyLogo} alt="Logo" style={{ height: '32px', objectFit: 'contain' }} />
                <span style={{ fontWeight: 'bold', fontSize: '18px', color: '#1e293b' }}>Mshenoveli Remont Dashboard</span>
            </div>
            <button
                onClick={handleLogout}
                style={{
                    padding: '8px 16px',
                    background: '#dc2626',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '14px',
                    transition: 'background 0.2s'
                }}
            >
                Logout
            </button>
        </nav>
    );
}