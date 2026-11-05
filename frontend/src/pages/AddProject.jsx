import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from '../services/api';


export default function AddProject() {
    const [clientName, setClientName] = useState('');
    const [designerId, setDesignerId] = useState('');
    const [designers, setDesigners] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDesigners = async () => {
            try {
                const response = await API.get('accounts/users/');
                setDesigners(response.data);
            }   catch (err) {
                console.error("Error fetching designers:", err);
            }
        };
        fetchDesigners();
    }, []);

    const handleSubmite = async (e) => {
        e.preventDefault();
        try {
            await API.post('projects/', {
                client_name: clientName,
                designer: designerId || null,
            });
            alert('Project Added.');
            navigate('/dashboard');
        }   catch (err) {
            console.error("Error adding project:", err);
            setError("Please try again.");
        }
    };
    return (
        <div style={{ maxWidth: "500px", margin: '50px auto', padding: "30px", background: "#fff", borderRadius: "12px", boxShadow: '0, 4px rgba(0,0,0,0.1)', fontFamily: 'Segoe UI, sans-serif' }}>
            <h2 style={{ color: "#1e293b", marginBottom: '20px', }}>➕ Add New Project</h2>
            {error && <div style={{ color: "#dc2626", marginBottom: '15px', fontSize: '16px' }}>{error}</div>}
            <form onSubmit={handleSubmite} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569'}}>Client Name / Project</label>
                    <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px'}}
                    />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>To Designer:</label>
                    <select
                        value={designerId}
                        onChange={(e) => setDesignerId(e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', backgroundColor: '#fff'}}
                    >
                        <option value="">No Designer</option>
                        {designers.map((d) => (
                            <option key={d.id} value={d.id}>{d.username}</option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    style={{ padding: '12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight:'600', cursor: 'pointer', marginTop: '10px' }}
                >
                    Add Project
                </button>
            </form>
        </div>
    );
}