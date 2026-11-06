import React, { useEffect, useState} from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from '../services/api';


export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingMaterial, setEditingMaterial] = useState(null)
    const [materialName, setMaterialName] = useState('');
    const [storeName, setStoreName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unitPrice, setUnitPrice] = useState('');

    const fetchProjectDetail = async () => {
        try {
            setLoading(true);
            const response = await API.get(`projects/${id}/`);
            setProject(response.data);
            setError(null)
        }   catch (err) {
            console.error("Error fetching project detail:", err);
            setError('Failed to load project details.');
        }   finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchProjectDetail();
        }
    }, [id]);

    const handleDeleteProject = async () => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await API.delete(`projects/${id}/`);
                alert('Project deleted successfully.');
                navigate('/dashboard');
            }   catch (err) {
                console.error('Error deleting project:', err);
                alert('Failed to delete project.');
            }
        }
    };

    const handleDeleteMaterial = async (materialId) => {
        if (window.confirm('Are you sure you want delete?')) {
            try {
                await API.delete(`projects/materials/${materialId}/`);
                fetchProjectDetail();
            }   catch (err) {
                console.error("Error in deleting:", err.response?.data || err.message);
                alert("Material deleting undone.");
            }
        }
    };

    const handleUpdateMaterial = async (e) => {
        e.preventDefault();
        try {
            await API.patch(`projects/materials/${editingMaterial.id}/`, editingMaterial);
            setEditingMaterial(null);
            fetchProjectDetail();
        }   catch (err) {
            console.error("Error in editing material:", err.response?.data || err.message);
            alert("Editing ondone.");
        }
    };

    const handleAddMaterial = async (e) => {
        e.preventDefault();
        try {
            await API.post(`projects/materials/`, {
                project: id,
                material_name: materialName,
                store_name: storeName,
                quantity: quantity,
                unit_price: unitPrice,
            });
            alert('Material added successfully!');
            window.location.reload();
        }   catch (err) {
            console.error('Error adding material:', err);
            alert('Failed to add material.');
        }
    };

    const handleExportExcel = async () => {
        try {
            const response = await API.get(`projects/${id}/export-excel/`, {
                responseType: 'blob',
            });
    
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Project_${id}_Materials.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        }   catch (err) {
            console.error('Error downloading excel:', err);
            alert('Failed to download Excel file.');
        }
    };

    const openSwapWindow = () => {
        window.open(
            '/swap-catalog',
            '_blank',
            'width=1000,height=750,toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes'
        );
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading projects details...</div>;
    if (error) return <div style={{ padding: '40px', color: 'red', textAlign: 'center' }}>{error}</div>;
    if (!project) return null;

    return (
        <div style={{ padding: '30px', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f4f6f9', minHeight: '100vh', direction: 'ltr' }}>
            <button
                onClick={() => navigate('/dashboard')}
                style={{ marginBottom: '20px', padding: '8px 16px', backgroundColor: '#4a5568', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
            >
                Back to Dashboard
            </button>

            <button
                onClick={openSwapWindow}
                style={{
                    padding: "8px 16px",
                    backgroundColor: "#8b5cf6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "bold"
                }}
            >
                Material Catalog
            </button>

            <button
                onClick={handleDeleteProject}
                style={{ padding: '10px 20px', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600'}}
            >
                Delete Project
            </button>

            <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', marginBottom: '20px' }}>
                <h1 style={{ color: '#1a202c', marginBottom: '15px' }}>Project for Client: {project.client_name}</h1>
                <p><strong>Status:</strong> {project.status}</p>
                <p><strong>Assigned Designer:</strong> {project.designer_username || 'Unassignet'}</p>
                <p><strong>Projct Info:</strong> {project.comments}</p>
                <p><strong>Total Cost:</strong> ${project.total_cost || 'N/A'}</p>
            </div>

            <button
                onClick={handleExportExcel}
                style={{
                    padding: '10px 20px',
                    backgroundColor: '#16a34a', 
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    marginLeft: '10px'
                }}
            >
                Download Excel Report
            </button>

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
                                            onClick={() => setEditingMaterial(item)}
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
            {editingMaterial && (
                <div style={{
                    position: "fixed", top: 0, left: 0, width: "100%", height:"100%",
                    backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center"
                }}>
                    <div style={{ background: "#fff", padding: "25px", borderRadius: "10px", width: "400px", boxShadow: "0 4px 15px rgba(0,0,0,0.2)" }}>
                        <h3>Edit Material</h3>
                        <form onSubmit={handleUpdateMaterial}>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "5px" }}>Material Name:</label>
                                <input 
                                    type="text"
                                    value={editingMaterial.material_name || ""}
                                    onChange={(e) => setEditingMaterial({ ...editingMaterial,  material_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "5px" }}>Store Name:</label>
                                <input
                                    type="text"
                                    value={editingMaterial.store_name || ""}
                                    onChange={(e) => setEditingMaterial({ ...editingMaterial, store_name: e.target.value })}
                                    style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
                                />
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "5px" }}>Quantity:</label>
                                <input 
                                    type="number"
                                    value={editingMaterial.quantity || ""}
                                    onChange={(e) => setEditingMaterial({ ...editingMaterial, quantity: e.target.value })}
                                    style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
                                    required
                                />
                            <div style={{ marginBottom: "15px" }}>
                                <label style={{ display: "block", marginBottom: "5px" }}>Unit Price:</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={editingMaterial.unit_price || ""}
                                    onChange={(e) => setEditingMaterial({ ...editingMaterial, unit_price: e.target.value })}
                                    style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
                                    required
                                />
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <button type="submit" style={{ padding: "8px 15px", backgroundColor: "#38a169", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                                    Save
                                </button>
                                <button type="button" onClick={() => setEditingMaterial(null)} style={{ padding: "8px 15px", backgroundColor: "#718096", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                                    Cancel
                                </button>
                            </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <div style={{ marginTop: '30px', background: '#fff', padding: '20px', borderRadius: '12px' }}>
                <h3>Add New Material Item</h3>
                <form onSubmit={handleAddMaterial} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input
                    type="text"
                    placeholder="Material Name"
                    value={materialName}
                    onChange={(e) => setMaterialName(e.target.value)}
                    required
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                    <input
                    type="text"
                    placeholder="Store Name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                    <input
                    type="number"
                    placeholder="Quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                    <input
                    type="number"
                    placeholder="Unit Price"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    required
                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                    <button
                    type="submit"
                    style={{ padding: '10px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                    >
                    Add Material
                    </button>
                </form>
                </div>
        </div>
    );
}