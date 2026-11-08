import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlobalChatWidget from '../pages/GlobalChatWidget';
import Navbar from './Navbar';
import Sidebar from './Sidebar';



export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [designers, setDesigners] = useState([]);
  const [isOwner, setIsOwner] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  
  const [designerDropdownOpen, setDesignerDropdownOpen] = useState(false);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const meResponse = await API.get('accounts/me/');
        const userData = meResponse.data;
        const ownerCheck = userData.username === 'Vako' ||userData.is_superuser || userData.role === 'OWNER';
        setIsOwner(ownerCheck);
        setUsername(userData.username || '');

        const projResponse = await API.get('projects/');
        setProjects(projResponse.data);

        if (ownerCheck) {
          const userResponse = await API.get('accounts/users/');
          setDesigners(userResponse.data);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError('Failed to load dashboard data. Please login again.');
        if (err.response && err.response.status === 401) {
          localStorage.clear();
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (

      
        <div style={{ padding: '30px', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', position: 'relative' }}>
          <Navbar />
          {/* Top Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h1 style={{ color: '#1a202c', fontSize: '26px', margin: 0 }}>
              Welcome, {username} 
            </h1>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              
              {isOwner && (
                <div 
                  style={{ position: 'relative' }}
                  onMouseEnter={() => setDesignerDropdownOpen(true)}
                  onMouseLeave={() => setDesignerDropdownOpen(false)}
                >
                  <button style={{ padding: '10px 16px', backgroundColor: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>
                    Designers ▾
                  </button>
                  
                  {designerDropdownOpen && (
                    <div style={{ position: 'absolute', top: '100%', right: 0, backgroundColor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', minWidth: '200px', padding: '8px 0', zIndex: 100, border: '1px solid #e2e8f0' }}>
                      {designers.length > 0 ? (
                        designers
                          .filter((designer) => designer.role !== 'OWNER' && !designer.is_superuser)  
                          .map((designer) => (
                          <div 
                            key={designer.id} 
                            onClick={() => navigate(`/designers/${designer.id}`)}
                            style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            {designer.username}
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: '8px 16px', fontSize: '12px', color: '#94a3b8' }}>No designers found</div>
                      )}
                      <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }}></div>
                      
                      <div 
                        onClick={() => navigate('/add-designer')}
                        style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#2563eb', fontWeight: '600' }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        + Add Designer
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div 
                style={{ position: 'relative' }}
                onMouseEnter={() => setProjectDropdownOpen(true)}
                onMouseLeave={() => setProjectDropdownOpen(false)}
              >
                <button style={{ padding: '10px 16px', backgroundColor: '#ffffff', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>
                  Projects ▾
                </button>
                
                {projectDropdownOpen && (
                  <div style={{ position: 'absolute', top: '100%', right: 0, backgroundColor: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', minWidth: '200px', padding: '8px 0', zIndex: 100, border: '1px solid #e2e8f0' }}>
                    {projects.length > 0 ? (
                      projects.map((project) => (
                        <div 
                          key={project.id} 
                          onClick={() => navigate(`/projects/${project.id}`)}
                          style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#334155' }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          {project.client_name || `Project #${project.id}`}
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '8px 16px', fontSize: '12px', color: '#94a3b8' }}>No projects found</div>
                    )}

                    {isOwner && (
                      <>
                        <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }}></div>
                        <div 
                          onClick={() => navigate('/add-project')}
                          style={{ padding: '8px 16px', fontSize: '13px', cursor: 'pointer', color: '#2563eb', fontWeight: '600' }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          + Add Project
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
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
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f7fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '15px', color: '#2d3748', fontWeight: '500' }}>{project.client_name  || 'N/A'}</td>
                        <td style={{ padding: '15px', color: '#4a5568' }}>{project.designer_username  || 'Unassigned'}</td>
                        <td style={{ padding: '15px', color: '#4a5568' }}>{project.status || 'Active'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: '#718096' }}>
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