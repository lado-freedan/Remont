import React, { useEffect, useState } from "react";
import API from "../services/api";


export default function SwapCatalog() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedCategory, setSelectCategory] = useState("All");

    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                setLoading(true);

                const response = await API.get("projects/materials/catalog/");
                setItems(response.data);
            }   catch (err) {
                console.error("Error fetching catalog:", err);
                setError("Failed to load material catalog.");
            }   finally {
                setLoading(false);
            }
        };

        fetchCatalog();
    }, []);

    const uniqueMaterials = items.filter((item, index, self) => 
        index === self.findIndex((t) =>
            (t.material_name || "").toLowerCase() === (item.material_name || "").toLowerCase() &&
            (t.store_name || "").toLowerCase() === (item.store_name || "").toLowerCase()
        )
    );

    if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Loading Catalog...</div>;
    if (error) return <div style={{ padding: "40px", color: "red", textAlign: "center" }}>{error}</div>;

    return (
        <div style={{ padding: "20px", fontFamily: "Segoe UI, Tahoma, sans-serif", backgroundColor: "#f8fafc", minHeight: "100vh" }}>
            <header style={{ marginBottom: "20px", borderBottom: "2px solid #e2e8f0", paddingBottom: "15px" }}>
                <h2 style={{ color: "#1e293b", margin: 0 }}>Material Swap Catalog</h2>
                <p style={{ color: "#64748b", margin: "5px 0 0 0" }}>Showcase models aand options directly to clients</p>
            </header>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
                {uniqueMaterials.length > 0 ? (
                    uniqueMaterials.map((item) => {
                        const imageUrl = item.image_url
                            ? (String(item.imageUrl).startsWith('http') ? item.image_url : `${import.meta.env.VITE_API_BASE_URL}${item.image_url}`)
                            : null;
                        return (
                            <div
                                key={item.id}
                                onClick={() => {
                                    if (item.product_url) {
                                        window.open(item.product_url, '_blank');
                                    }   else {
                                        const searchQuery = encodeURIComponent(`${item.store_name || ''} ${item.material_name || ''}`);
                                        const searchUrl = `https://www.google.com/search?q=${searchQuery}`;
                                        window.open(searchUrl, '_blank');
                                    }
                                }}
                                style={{
                                    background: "#ffffff",
                                    borderRadius: "10px",
                                    border: "1px solid #e2e8f0",
                                    overflow: "hidden",
                                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                                    display: "flex",
                                    flexDirection: "column",
                                    cursor: "pointer",
                                    transition: "transform 0.2s ease, box-shadow 0.2s ease"
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = "translateY(-4px)";
                                    e.currentTarget.style.boxShadow = "0 6px 16px rgba(0, 0, 0, 0.1)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = "translateY(0)";
                                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.05)";
                                }}
                            >
                                <div style={{ height: "160px" ,backgroundColor: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center"}}>
                                    {item.image_url ? (
                                        <img src={imageUrl} alt={item.material_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                    ) : (
                                        <span style={{ color: "#94a3b8", fontSize: "14px" }}>No Image Available</span>
                                    )}
                                </div>
                                <div style={{ padding: "15px", flexGrow: 1 }}>
                                    <h3 style={{ margin: "0 0 8px 0", color: "#0f172a" , fontSize: "16px"}}>
                                        {item.material_name || "Material Option"}
                                    </h3>
                                    {item.store_name && (
                                        <p style={{ margin: "0 0 5px 0", color: "#64748b", fontSize: "13px" }}>
                                            <strong>Store / Collection:</strong> {item.store_name}
                                        </p>
                                    )}
                                    {item.product_url && (
                                        <a
                                            href={item.product_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ color: "#2563eb", fontSize: "12px", textDecoration: "none", fontWeight: "bold" }}
                                        >
                                            View Official Webpage
                                        </a>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )   :   (
                    <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#64748b", padding: "40px" }}>
                        No Material items available in catalog.
                    </div>
                )}
            </div>
        </div>
    );
}