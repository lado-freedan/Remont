import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlobalChatWidget from '../pages/GlobalChatWidget';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await API.get('projects/');
        setProjects(response.data);
      } catch (err) {
        console.error("Error fetching projects:", err);
        setError('Failed to load renovation projects. Please login again.');
        if (err.response && err.response.status === 401) {
          localStorage.clear();
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#1a202c', fontSize: '26px' }}>Remont - Renovation Projects Dashboard</h1>
        <button 
          onClick={handleLogout}
          style={{ padding: '10px 20px', backgroundColor: '#e53e3e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
        >
          Logout
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px', marginBottom: '20px', backgroundColor: '#fed7d7', color: '#c53030', borderRadius: '6px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: '#4a5568', fontSize: '18px' }}>Loading projects...</p>
      ) : (
        <div style={{ background: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#edf2f7', borderBottom: '1px solid #cbd5e0', color: '#2d3748' }}>
                <th style={{ padding: '15px' }}>Client Name</th>
                <th style={{ padding: '15px' }}>Designer</th>
                <th style={{ padding: '15px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {projects.length > 0 ? (
                projects.map((project) => (
                  <tr 
                    key={project.id} 
                    onClick={() => navigate(`/projects/${project.id}`)}
                    style={{ borderBottom: '1px solid #e2e8f0', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f7fafc"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '15px', color: '#2d3748', fontWeight: '500' }}>{project.client_name || 'N/A'}</td>
                    <td style={{ padding: '15px', color: '#4a5568' }}>{project.designer_username || 'Unassigned'}</td>
                    <td style={{ padding: '15px', color: '#4a5568' }}>{project.status || 'Active'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#718096' }}>
                    No renovation projects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <GlobalChatWidget />
    </div>
  );
}