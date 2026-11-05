import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';


export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await API.post('accounts/token/', {
                username: username,
                password: password
            });

            console.log("Login Response Data:", response.data);

            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);
            localStorage.setItem("username", username);

            console.log("Saved Token Check:", localStorage.getItem('access_token'));

            alert('loged in!');
            navigate('/dashboard');
        } catch (err) {
            console.error("Login error response:", err.response?.data);
            setError("username or password is wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f4f6f9',
        fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '400px',
                padding: '30px',
                background: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                boxSizing: 'border-box'
            }}>
                <h2 style={{ textAlign: 'center', marginBottom: '25px', color: '#1a202c', fontSize: '24px' }}>
                Remont Renovation
                </h2>
                
                {error && (
                <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: '#fed7d7', color: '#c53030', borderRadius: '6px', fontSize: '14px', textAlign: 'center' }}>
                    {error}
                </div>
                )}

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontSize: '14px', fontWeight: '600' }}>
                    Username
                    </label>
                    <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    placeholder="Enter your username"
                    style={{ width: '100%', padding: '12px', boxSizing: 'border-box', border: '1px solid #cbd5e0', borderRadius: '6px', fontSize: '14px', outline: 'none' }}
                    required 
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontSize: '14px', fontWeight: '600' }}>
                    Password
                    </label>
                    <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="Enter your password"
                    style={{ width: '100%', padding: '12px', boxSizing: 'border-box', border: '1px solid #cbd5e0', borderRadius: '6px', fontSize: '14px', outline: 'none' }}
                    required 
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    style={{ 
                    width: '100%', 
                    padding: '12px', 
                    backgroundColor: loading ? '#a0aec0' : '#3182ce', 
                    color: 'white', 
                    border: 'none', 
                    cursor: loading ? 'not-allowed' : 'pointer', 
                    borderRadius: '6px', 
                    fontSize: '16px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                    }}
                >
                    {loading ? 'Signing in...' : 'Sign In'}
                </button>
                </form>
            </div>
            </div>
        );
        }