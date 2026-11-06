import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';

export default function DesignerProfile() {
  const { id } = useParams();
  const [designer, setDesigner] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDesigner = async () => {
      try {
        setLoading(true);
        const response = await API.get(`accounts/users/${id}/`);
        setDesigner(response.data);
      } catch (err) {
        console.error("Error fetching designer profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDesigner();
  }, [id]);

  const handleDeleteDesigner = async () => {
  if (window.confirm('Are you sure you want to delete this designer?')) {
    try {
      await API.delete(`accounts/users/${id}/`);
      alert('Designer deleted successfully.');
      navigate('/dashboard');
    } catch (err) {
      console.error('Error deleting designer:', err);
      alert('Failed to delete designer.');
    }
  }
};

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Segoe UI' }}>Loading designer profile...</div>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', fontFamily: 'Segoe UI, sans-serif' }}>
      <h2 style={{ color: '#1e293b', marginBottom: '20px' }}>👤 Designer Profile</h2>
      {designer ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#334155', fontSize: '15px' }}>
          <p><strong>Username:</strong> {designer.username}</p>
          <p><strong>(ID):</strong> {designer.id}</p>
        </div>
      ) : (
        <p style={{ color: '#ef4444' }}>No designer found</p>
      )}
      <button
        onClick={handleDeleteDesigner}
        style={{
          padding: '10px 20px',
          backgroundColor: '#dc2626',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontWeight: '600',
          cursor: 'pointer',
          marginTop: '20px'
        }}
      >
        Delete Designer
      </button>
      <button
        onClick={() => navigate('/dashboard')}
        style={{ marginTop: '25px', padding: '10px 20px', backgroundColor: '#475569', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
      >
        ← Back to Dashborad
      </button>
    </div>
  );
}