import React, { useEffect, useState} from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from '../services/api';


export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProjectDetail = async () => {
            try {
                const response = await API.get(`projects/${id}/`);
                setProject(response.data);
            } catch (err) {
                console.error("Error fetching project detail:", err);
                setError('Failed to load project details.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchProjectDetail();
        }
    }, [id]);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading projects details...</div>;
    if (error) return <div style={{ padding: '40px', color: 'red', textAlign: 'center' }}>{error}</div>;
    if (!project) return null;

    return (
        <div style={{ padding: '30px', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f4f6f9', minHeight: '100vh' }}>
            <button
                onClick={() => navigate('/dashboard')}
                style={{ marginBottom: '20px', padding: '8px 16px', backgroundColor: '#4a5568', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                >
                    Back to Dashboard
                </button>

                <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', marginBottom: '20px' }}>
                    <h1 style={{ color: '#1a202c', marginBottom: '15px' }}>Project for Client: {project.client_name}</h1>
                    <p><strong>Status:</strong> {project.status}</p>
                    <p><strong>Assigned Designer:</strong> {project.designer_username || 'Unassignet'}</p>
                    <p><strong>Ceiling:</strong> {project.ceiling}</p>
                    <p><strong>Flooring:</strong> {project.flooring}</p>
                    <p><strong>Comments:</strong> {project.comments}</p>
                    <p><strong>Total Cost:</strong> ${project.total_cost || 'N/A'}</p>
                </div>

                <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', marginBottom: '20px' }}>
                    <h3>3D Renders & Documents:</h3>
                    <ul>
                        {project.media_files && project.media_files.length > 0 ? (
                            project.media_files.map(media => {
                                const fileUrl = media.file.startsWith('http') ? media.file : `http://127.0.0.1:8000${media.file}`;
                                return (
                                    <li key={media.id} style={{ margin: '10px 0' }}>
                                        <a
                                            href={fileUrl}
                                            target="_blank"
                                            rel="noopener norefrrer"
                                            style={{ color: '#3182ce', textDecoration: 'none', fontWeight: '500'}}
                                        >
                                            {media.title || 'View File'} ({media.media_type})
                                        </a>
                                    </li>
                                );
                            })
                        ) : (
                            <p style={{ color: '#718096' }}>No Media Files Attached.</p>
                        )}
                    </ul>
                </div>

                <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h3>Material Items</h3>
                    </div>
                    
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#edf2f7', borderBottom: '1px solid #cbd5e0', color: '#2d3748' ,textAlign: 'left' }}>
                                <th style={{ padding: '10px' }}>Material Name</th>
                                <th style={{ padding: '10px' }}>Store</th>
                                <th style={{ padding: '10px' }}>Quantity</th>
                                <th style={{ padding: '10px' }}>Unit Price</th>
                                <th style={{ padding: '10px' }}>Total</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {project.material_items && project.material_items.length > 0 ? (
                                project.material_items.map(item => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '10px' }}>{item.material_name || 'N/A'}</td>
                                        <td style={{ padding: '10px' }}>{item.store_name || 'N/A'}</td>
                                        <td style={{ padding: '10px' }}>{item.quantity}</td>
                                        <td style={{ padding: '10px' }}>${item.unit_price}</td>
                                        <td style={{ padding: '10px' }}>${item.total_price || (item.quantity * item.unit_price)}</td>
                                        <td style={{ padding: '10px', textAlign: 'center' }}>
                                            <button
                                                onClick={() => alert(`Edit material ID: ${item.id}`)}
                                                style={{ marginRight: '8px', padding: '6px 12px', backgroundColor: '#3182ce', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteMaterial(item.id)}
                                                style={{ padding: '6px 12px', backgroundColor: '#e53e3e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#718096' }}>
                                        No material items found for this project.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
        </div>
    );
}