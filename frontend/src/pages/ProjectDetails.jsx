import React, { useEffect, useState} from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from '../services/api';
import Navbar from "./Navbar";


export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isOwner, setIsOwner] = useState(false);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingMaterial, setEditingMaterial] = useState(null)
    const [materialName, setMaterialName] = useState('');
    const [storeName, setStoreName] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unitPrice, setUnitPrice] = useState('');
    const [openInfoModal, setOpenInfoModal] = useState(false);
    const [openMediaModal, setOpenMediaModal] = useState(false);
    const [newInfo, setNewInfo] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [actionDropdownOpen, setActionDropdownOpen] = useState(false);
    const [openMaterialModal, setOpenMaterialModal] = useState(false);
    const [openChangeDesignerModal, setOpenChangeDesignerModal] = useState(false);
    const [openChangeStatusModal, setOpenChangeStatusModal] = useState(false);
    const [selectedDesigner, setSelectedDesigner] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [designers, setDesigners] = useState([]);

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

        API.get('accounts/me/')
            .then(res => {
                const userData = res.data;
                const ownerCheck = userData.role === 'OWNER' || userData.is_superuser || userData.username === 'Vako';
                setIsOwner(ownerCheck);
            })
            .catch(err => console.error('Error fetching current user:', err));

        API.get('accounts/users/')
            .then(res => setDesigners(res.data))
            .catch(err => console.error('Error fetching designers:', err));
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

    const handleUpdateInfo = async () => {
        try {
            await API.patch(`projects/${id}/`, { comments: newInfo });
            alert('Project info updated successfully!');
            window.location.reload();
        }   catch (err) {
            console.error('Error updating info:', err);
            alert('Failed to update info.');
        }
    };

    const handleUploadMedia = async () => {
        if (!selectedFile) {
            alert('Please select a file first.');
            return;
        }
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('media_type', 'RENDER');
        formData.append('title', selectedFile.name);

        try {
            await API.post(`projects/${id}/media/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            alert('Media uplaoded successfully!');
            window.location.reload();
        }   catch (err) {
            console.error('Error uploading media:', err);
            alert('Failed to upload media.');
        }
        const handleUpdateDesigner = async (newDesignerId) => {
            try {
                await API.patch(`projects/${id}/`, { designer: newDesignerId });
                alert('Designer updated successfully!');
                window.location.reload();
            } catch (err) {
                console.error('Error updating designer:', err);
                alert('Failed to update designer.');
            }
        };
        const handleUpdateStatus = async (newStatus) => {
            try {
                await API.post(`projects/${id}/status/`, { status: newStatus });
                alert('Project status updated successfully!');
                window.location.reload();
            }   catch (err) {
                console.error('Error updating status:', err);
                alert('Failed to update status.');
            }
        };
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading projects details...</div>;
    if (error) return <div style={{ padding: '40px', color: 'red', textAlign: 'center' }}>{error}</div>;
    if (!project) return null;

    return (
        <div style={{ padding: '30px', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', background: '#f4f6f9', minHeight: '100vh', direction: 'ltr' }}>
            <Navbar />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', position: 'relative' }}>
            
            <button
                onClick={() => navigate('/dashboard')}
                style={{ padding: '10px 18px', backgroundColor: '#334155', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
            >
                ← Back to Dashboard
            </button>

            <div style={{ position: 'relative' }}>
                <button
                onClick={() => setActionDropdownOpen(!actionDropdownOpen)}
                style={{ padding: '10px 20px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                Actions ▾
                </button>

                {actionDropdownOpen && (
                <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '110%',
                    backgroundColor: '#fff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    zIndex: 100,
                    minWidth: '200px',
                    border: '1px solid #e2e8f0'
                }}>
                    <div
                    onClick={() => { setActionDropdownOpen(false); openSwapWindow(); }}
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#334155' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    📦 Material Catalog
                    </div>
                    <div
                    onClick={() => { setActionDropdownOpen(false); setOpenInfoModal(true); }}
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#334155' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    ✏️ Add Project Info
                    </div>
                    <div
                    onClick={() => { setActionDropdownOpen(false); setOpenMediaModal(true); }}
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#334155' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    🖼️ Add Renders & Documents
                    </div>
                    <div
                    onClick={() => { setActionDropdownOpen(false); setOpenMaterialModal(true); }} 
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#334155' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    ➕ Add Material Item
                    </div>
                    <div
                    onClick={() => { setActionDropdownOpen(false); handleExportExcel(); }}
                    style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#16a34a', fontWeight: '500' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    📊 Download Excel Report
                    </div>
                    {isOwner && (
                        <>
                            <div
                            onClick={() => { setActionDropdownOpen(false); setOpenChangeDesignerModal(true); }}
                            style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#2563eb', fontWeight: '500' }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                            >
                            👤 Change Assigned Designer
                            </div>

                            <div
                            onClick={() => { setActionDropdownOpen(false); setOpenChangeStatusModal(true); }}
                            style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '14px', color: '#2563eb', fontWeight: '500' }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                            >
                            🔄 Change Project Status
                            </div>
                        </>
                    )}
                    <div
                    onClick={() => { setActionDropdownOpen(false); handleDeleteProject(); }}
                    style={{ padding: '10px 16px', cursor: 'pointer', fontSize: '14px', color: '#dc2626', fontWeight: '500' }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#fff'}
                    >
                    🗑️ Delete Project
                    </div>
                </div>
                )}
            </div>
            </div>

            <div style={{ background: '#ffffff', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)', marginBottom: '20px' }}>
                <h1 style={{ color: '#1a202c', marginBottom: '15px' }}>Project for Client: {project.client_name}</h1>
                <p><strong>Status:</strong> {project.status}</p>
                <p><strong>Assigned Designer:</strong> {project.designer_username || 'Unassignet'}</p>
                <p><strong>Projct Info:</strong> {project.comments}</p>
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
            
                {openInfoModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', width: '400px' }}>
                    <h3>Add Project Info</h3>
                    <textarea
                        rows="4"
                        placeholder="Enter project details..."
                        value={newInfo}
                        onChange={(e) => setNewInfo(e.target.value)}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '10px' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button onClick={() => setOpenInfoModal(false)} style={{ padding: '8px 12px', background: '#cbd5e1', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        <button onClick={handleUpdateInfo} style={{ padding: '8px 12px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save Info</button>
                    </div>
                    </div>
                </div>
                )}

                {openMediaModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', width: '400px' }}>
                    <h3>Upload Render or Document</h3>
                    <input
                        type="file"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        style={{ width: '100%', marginBottom: '15px' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button onClick={() => setOpenMediaModal(false)} style={{ padding: '8px 12px', background: '#cbd5e1', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        <button onClick={handleUploadMedia} style={{ padding: '8px 12px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Upload</button>
                    </div>
                    </div>
                </div>
                )}

                {openMaterialModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', width: '420px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
                    <h3 style={{ marginBottom: '15px', color: '#1e293b' }}>Add New Material Item</h3>
                    
                    <form onSubmit={handleAddMaterial}>
                        <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Material Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Ceramic Tile"
                            value={materialName}
                            onChange={(e) => setMaterialName(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Store Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Domino"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Quantity</label>
                        <input
                            type="number"
                            step="any"
                            placeholder="e.g. 46"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Unit Price (GEL)</label>
                        <input
                            type="number"
                            step="any"
                            placeholder="e.g. 15"
                            value={unitPrice}
                            onChange={(e) => setUnitPrice(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={() => setOpenMaterialModal(false)}
                            style={{ padding: '8px 14px', background: '#cbd5e1', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{ padding: '8px 14px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                        >
                            Add Material
                        </button>
                        </div>
                    </form>
                    </div>
                </div>
                )}
                {/* پاپ‌آپ تغییر طراح پروژه */}
                {openChangeDesignerModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', width: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
                    <h3 style={{ marginBottom: '15px', color: '#1e293b' }}>Change Assigned Designer</h3>
                    
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Select New Designer</label>
                        <select
                        value={selectedDesigner}
                        onChange={(e) => setSelectedDesigner(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        >
                        <option value="">-- Choose Designer --</option>
                        {/* فرض بر این است که لیست طراحان یا کاربران را در state داری */}
                        {designers?.filter(d => d.role !== 'OWNER' && !d.is_superuser).map(d => (
                            <option key={d.id} value={d.id}>{d.username}</option>
                        ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                        onClick={() => setOpenChangeDesignerModal(false)}
                        style={{ padding: '8px 14px', background: '#cbd5e1', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                        Cancel
                        </button>
                        <button
                        onClick={async () => {
                            try {
                            await API.patch(`projects/${id}/`, { designer: selectedDesigner });
                            alert('Designer updated successfully!');
                            window.location.reload();
                            } catch (err) {
                            console.error('Error updating designer:', err);
                            alert('Failed to update designer.');
                            }
                        }}
                        style={{ padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                        >
                        Update Designer
                        </button>
                    </div>
                    </div>
                </div>
                )}

                {/* پاپ‌آپ تغییر استاتوس پروژه */}
                {openChangeStatusModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', width: '400px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
                    <h3 style={{ marginBottom: '15px', color: '#1e293b' }}>Change Project Status</h3>
                    
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>Select Status</label>
                        <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                        >
                        <option value="">-- Choose Status --</option>
                        <option value="DRAFT">Draft</option>
                        <option value="PENDING_REVIEW">Pending Manager Review</option>
                        <option value="APPROVED">Approved by Manager</option>
                        <option value="CHANGED_REQUESTED">Change Request</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                        onClick={() => setOpenChangeStatusModal(false)}
                        style={{ padding: '8px 14px', background: '#cbd5e1', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                        Cancel
                        </button>
                        <button
                        onClick={async () => {
                            try {
                                await API.patch(`projects/${id}/status/`, { status: selectedStatus });
                                alert('Status updated successfully!');
                                window.location.reload();
                            }   catch (err) {
                                console.error('Error updating status:', err);
                                alert('Failed to update status.');
                                }
                            }}
                            style={{ padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                        >
                            Update Status
                        </button>
                    </div>
                </div>
            </div>
        )}
        </div>
    );
}