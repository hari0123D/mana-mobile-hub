import { useEffect, useState } from "react";
import { Lock, LogOut, Trash2, Plus, ShoppingBag, Tag, Star, Image as ImageIcon, Pencil, Upload, Download, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { api, getToken, setToken, clearToken } from "@/lib/api";
import { CATEGORIES } from "@/lib/data";
import { buildProductsFromCSV, PRODUCT_CSV_TEMPLATE, downloadCSV } from "@/lib/csv";
import { toast } from "sonner";

export default function Admin() {
    const [logged, setLogged] = useState(!!getToken());
    const [creds, setCreds] = useState({ username: "", password: "" });

    const login = async (e) => {
        e.preventDefault();
        try {
            const res = await api.login(creds.username, creds.password);
            setToken(res.token);
            setLogged(true);
            toast.success("Welcome back!");
        } catch { toast.error("Invalid credentials"); }
    };

    const logout = () => { clearToken(); setLogged(false); };

    if (!logged) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4 bg-card/30" data-testid="admin-login">
                <form onSubmit={login} className="w-full max-w-sm bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 space-y-4">
                    <div className="text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-brand text-white flex items-center justify-center mb-3"><Lock className="w-6 h-6" /></div>
                        <h1 className="font-heading font-bold text-2xl">Admin Login</h1>
                        <p className="text-sm text-ink-soft mt-1">Mana Mobile Hub</p>
                    </div>
                    <div>
                        <Label>Username</Label>
                        <Input value={creds.username} onChange={e => setCreds({ ...creds, username: e.target.value })} className="h-11" data-testid="admin-username" />
                    </div>
                    <div>
                        <Label>Password</Label>
                        <Input type="password" value={creds.password} onChange={e => setCreds({ ...creds, password: e.target.value })} className="h-11" data-testid="admin-password" />
                    </div>
                    <Button type="submit" className="w-full h-11 bg-brand hover:bg-brand-dark text-white rounded-full" data-testid="admin-login-btn">Login</Button>
                </form>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8" data-testid="admin-dashboard">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                    <h1 className="font-heading font-bold text-3xl">Admin Dashboard</h1>
                    <p className="text-sm text-ink-soft">Manage products, offers, gallery, reviews & your password</p>
                </div>
                <Button variant="outline" onClick={logout} data-testid="admin-logout"><LogOut className="w-4 h-4 mr-2" /> Logout</Button>
            </div>

            <Tabs defaultValue="products">
                <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full md:max-w-3xl gap-1 h-auto p-1">
                    <TabsTrigger value="products" data-testid="tab-products"><ShoppingBag className="w-4 h-4 mr-1" />Products</TabsTrigger>
                    <TabsTrigger value="offers" data-testid="tab-offers"><Tag className="w-4 h-4 mr-1" />Offers</TabsTrigger>
                    <TabsTrigger value="gallery" data-testid="tab-gallery"><ImageIcon className="w-4 h-4 mr-1" />Gallery</TabsTrigger>
                    <TabsTrigger value="reviews" data-testid="tab-reviews"><Star className="w-4 h-4 mr-1" />Reviews</TabsTrigger>
                    <TabsTrigger value="settings" data-testid="tab-settings"><KeyRound className="w-4 h-4 mr-1" />Settings</TabsTrigger>
                </TabsList>
                <TabsContent value="products" className="mt-6"><ProductsAdmin /></TabsContent>
                <TabsContent value="offers" className="mt-6"><OffersAdmin /></TabsContent>
                <TabsContent value="gallery" className="mt-6"><GalleryAdmin /></TabsContent>
                <TabsContent value="reviews" className="mt-6"><ReviewsAdmin /></TabsContent>
                <TabsContent value="settings" className="mt-6"><SettingsAdmin /></TabsContent>
            </Tabs>
        </div>
    );
}

const emptyProduct = { name: "", category: CATEGORIES[0].name, price: "", image: "", description: "", available: true, is_new: false };

function ProductForm({ value, onChange }) {
    const set = (k, v) => onChange({ ...value, [k]: v });
    return (
        <div className="space-y-3">
            <Input placeholder="Name" value={value.name} onChange={e => set("name", e.target.value)} required data-testid="p-name" />
            <Select value={value.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger data-testid="p-category"><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" placeholder="Price (₹)" value={value.price} onChange={e => set("price", e.target.value)} required data-testid="p-price" />
            <Input placeholder="Image URL" value={value.image} onChange={e => set("image", e.target.value)} required data-testid="p-image" />
            <Textarea placeholder="Description" value={value.description} onChange={e => set("description", e.target.value)} data-testid="p-desc" />
            <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm"><Switch checked={value.available} onCheckedChange={(v) => set("available", v)} data-testid="p-available" />Available</label>
                <label className="flex items-center gap-2 text-sm"><Switch checked={value.is_new} onCheckedChange={(v) => set("is_new", v)} data-testid="p-new" />Mark as NEW</label>
            </div>
        </div>
    );
}

function ProductsAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState(emptyProduct);
    const [editing, setEditing] = useState(null);
    const [bulkOpen, setBulkOpen] = useState(false);
    const [filter, setFilter] = useState("");
    const load = () => api.listProducts().then(setItems);
    useEffect(() => { load(); }, []);

    const add = async (e) => {
        e.preventDefault();
        try {
            await api.createProduct({ ...f, price: parseFloat(f.price) });
            toast.success("Product added");
            setF(emptyProduct);
            load();
        } catch { toast.error("Failed to add"); }
    };

    const saveEdit = async () => {
        try {
            await api.updateProduct(editing.id, { ...editing, price: parseFloat(editing.price) });
            toast.success("Product updated");
            setEditing(null);
            load();
        } catch { toast.error("Failed to update"); }
    };

    const del = async (id) => {
        if (!window.confirm("Delete this product?")) return;
        await api.deleteProduct(id); load(); toast.success("Deleted");
    };

    const filtered = items.filter(p => !filter || p.name.toLowerCase().includes(filter.toLowerCase()) || p.category.toLowerCase().includes(filter.toLowerCase()));

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4">
                <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3" data-testid="add-product-form">
                    <div className="flex items-center justify-between">
                        <h3 className="font-heading font-bold text-lg flex items-center gap-2"><Plus className="w-5 h-5" />Add Product</h3>
                        <Button type="button" variant="outline" size="sm" onClick={() => setBulkOpen(true)} data-testid="open-bulk-upload">
                            <Upload className="w-4 h-4 mr-1" /> Bulk Upload (CSV)
                        </Button>
                    </div>
                    <ProductForm value={f} onChange={setF} />
                    <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white" data-testid="p-submit">Add Product</Button>
                </form>
            </div>
            <div className="space-y-2" data-testid="products-list">
                <div className="flex items-center justify-between gap-2">
                    <Input placeholder="Search products..." value={filter} onChange={e => setFilter(e.target.value)} className="h-10" data-testid="admin-search" />
                    <span className="text-sm text-ink-soft whitespace-nowrap">{filtered.length} / {items.length}</span>
                </div>
                <div className="max-h-[600px] overflow-y-auto space-y-2 pr-1">
                    {filtered.map(p => (
                        <div key={p.id} className="bg-card rounded-xl p-3 flex items-center gap-3">
                            <img src={p.image} alt={p.name} className="w-14 h-14 rounded-lg object-cover" />
                            <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm truncate">{p.name}</div>
                                <div className="text-xs text-ink-soft">{p.category} · ₹{p.price} {p.is_new && <span className="ml-1 px-1.5 py-0.5 rounded bg-accent-yellow text-ink text-[10px] font-bold">NEW</span>}</div>
                            </div>
                            <button onClick={() => setEditing({ ...p, price: String(p.price) })} className="text-ink-soft hover:text-brand p-1" data-testid={`edit-p-${p.id}`}><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => del(p.id)} className="text-brand hover:text-brand-dark p-1" data-testid={`del-p-${p.id}`}><Trash2 className="w-4 h-4" /></button>
                        </div>
                    ))}
                    {filtered.length === 0 && <p className="text-center text-sm text-ink-soft py-8">No products found.</p>}
                </div>
            </div>

            {/* Edit Product Modal */}
            <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
                <DialogContent className="max-w-lg" data-testid="edit-product-modal">
                    <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
                    {editing && <ProductForm value={editing} onChange={setEditing} />}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                        <Button onClick={saveEdit} className="bg-brand hover:bg-brand-dark text-white" data-testid="save-edit-product">Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Bulk Upload Modal */}
            <BulkUploadModal open={bulkOpen} onOpenChange={setBulkOpen} onDone={load} />
        </div>
    );
}

function BulkUploadModal({ open, onOpenChange, onDone }) {
    const [parsed, setParsed] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            const products = buildProductsFromCSV(text);
            setParsed(products);
            setError("");
            toast.success(`Parsed ${products.length} products. Review below and click Upload.`);
        } catch (err) {
            setError(err.message);
            setParsed([]);
        }
    };

    const upload = async () => {
        setLoading(true);
        try {
            const res = await api.bulkCreateProducts(parsed);
            toast.success(`Uploaded ${res.inserted} products!`);
            setParsed([]);
            onDone();
            onOpenChange(false);
        } catch (err) {
            toast.error(err.response?.data?.detail || "Upload failed");
        }
        setLoading(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl" data-testid="bulk-upload-modal">
                <DialogHeader><DialogTitle>Bulk Upload Products (CSV)</DialogTitle></DialogHeader>
                <div className="space-y-3">
                    <div className="bg-accent-yellow/20 rounded-lg p-3 text-sm">
                        <p className="font-semibold mb-1">CSV format:</p>
                        <code className="text-xs">name, category, price, image, description, available, is_new</code>
                        <p className="text-xs text-ink-soft mt-2">Use a valid category exactly as listed in the Add Product form. Image must be a public URL.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => downloadCSV("mana-mobile-products-template.csv", PRODUCT_CSV_TEMPLATE)} data-testid="download-template">
                            <Download className="w-4 h-4 mr-1" /> Download Template
                        </Button>
                        <label className="inline-flex items-center gap-2 h-9 px-3 rounded-md bg-ink text-white text-sm cursor-pointer hover:bg-ink-soft" data-testid="bulk-file-label">
                            <Upload className="w-4 h-4" /> Choose CSV
                            <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} data-testid="bulk-file-input" />
                        </label>
                    </div>
                    {error && <p className="text-sm text-brand bg-brand/10 p-2 rounded" data-testid="bulk-error">{error}</p>}
                    {parsed.length > 0 && (
                        <div className="border border-black/10 dark:border-white/10 rounded-lg max-h-64 overflow-y-auto" data-testid="bulk-preview">
                            <table className="w-full text-xs">
                                <thead className="bg-card sticky top-0">
                                    <tr className="text-left">
                                        <th className="p-2">Name</th><th className="p-2">Category</th><th className="p-2">Price</th><th className="p-2">NEW</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parsed.slice(0, 100).map((p, i) => (
                                        <tr key={i} className="border-t border-black/5 dark:border-white/5">
                                            <td className="p-2 truncate max-w-[180px]">{p.name}</td>
                                            <td className="p-2">{p.category}</td>
                                            <td className="p-2">₹{p.price}</td>
                                            <td className="p-2">{p.is_new ? "Yes" : "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {parsed.length > 100 && <p className="text-center text-xs text-ink-soft py-2">+ {parsed.length - 100} more rows</p>}
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button disabled={parsed.length === 0 || loading} onClick={upload} className="bg-brand hover:bg-brand-dark text-white" data-testid="bulk-upload-btn">
                        {loading ? "Uploading..." : `Upload ${parsed.length} Products`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

const emptyOffer = { title: "", discount: "", description: "", expiry: "", image: "" };

function OfferForm({ value, onChange }) {
    const set = (k, v) => onChange({ ...value, [k]: v });
    return (
        <div className="space-y-3">
            <Input placeholder="Title" value={value.title} onChange={e => set("title", e.target.value)} required />
            <Input placeholder="Discount (e.g. 30% OFF)" value={value.discount} onChange={e => set("discount", e.target.value)} required />
            <Textarea placeholder="Description" value={value.description} onChange={e => set("description", e.target.value)} />
            <Input type="date" value={value.expiry} onChange={e => set("expiry", e.target.value)} required />
            <Input placeholder="Image URL (optional)" value={value.image} onChange={e => set("image", e.target.value)} />
        </div>
    );
}

function OffersAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState(emptyOffer);
    const [editing, setEditing] = useState(null);
    const load = () => api.listOffers().then(setItems);
    useEffect(() => { load(); }, []);
    const add = async (e) => { e.preventDefault(); try { await api.createOffer(f); toast.success("Added"); setF(emptyOffer); load(); } catch { toast.error("Failed"); } };
    const del = async (id) => { if (!window.confirm("Delete this offer?")) return; await api.deleteOffer(id); load(); };
    const saveEdit = async () => { try { await api.updateOffer(editing.id, editing); toast.success("Updated"); setEditing(null); load(); } catch { toast.error("Failed"); } };

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3">
                <h3 className="font-heading font-bold text-lg flex items-center gap-2"><Plus className="w-5 h-5" />Add Offer</h3>
                <OfferForm value={f} onChange={setF} />
                <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white">Add Offer</Button>
            </form>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {items.map(o => (
                    <div key={o.id} className="bg-card rounded-xl p-3 flex items-center gap-3">
                        <div className="flex-1"><div className="font-semibold text-sm">{o.title}</div><div className="text-xs text-ink-soft">{o.discount} · expires {o.expiry}</div></div>
                        <button onClick={() => setEditing(o)} className="text-ink-soft hover:text-brand p-1" data-testid={`edit-o-${o.id}`}><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => del(o.id)} className="text-brand p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>

            <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>Edit Offer</DialogTitle></DialogHeader>
                    {editing && <OfferForm value={editing} onChange={setEditing} />}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                        <Button onClick={saveEdit} className="bg-brand hover:bg-brand-dark text-white">Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function GalleryAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState({ url: "", caption: "" });
    const [editing, setEditing] = useState(null);
    const load = () => api.listGallery().then(setItems);
    useEffect(() => { load(); }, []);
    const add = async (e) => { e.preventDefault(); try { await api.addGallery(f); toast.success("Added"); setF({ url: "", caption: "" }); load(); } catch { toast.error("Failed"); } };
    const del = async (id) => { if (!window.confirm("Delete this image?")) return; await api.deleteGallery(id); load(); };
    const saveEdit = async () => { try { await api.updateGallery(editing.id, { url: editing.url, caption: editing.caption }); toast.success("Updated"); setEditing(null); load(); } catch { toast.error("Failed"); } };

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3">
                <h3 className="font-heading font-bold text-lg flex items-center gap-2"><Plus className="w-5 h-5" />Add Image</h3>
                <Input placeholder="Image URL" value={f.url} onChange={e => setF({ ...f, url: e.target.value })} required />
                <Input placeholder="Caption" value={f.caption} onChange={e => setF({ ...f, caption: e.target.value })} />
                <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white">Add</Button>
            </form>
            <div className="grid grid-cols-3 gap-2 max-h-[600px] overflow-y-auto">
                {items.map(g => (
                    <div key={g.id} className="relative group">
                        <img src={g.url} className="w-full aspect-square object-cover rounded-lg" alt={g.caption} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1 rounded-lg">
                            <button onClick={() => setEditing(g)} className="bg-white text-ink rounded-full p-2" data-testid={`edit-g-${g.id}`}><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => del(g.id)} className="bg-brand text-white rounded-full p-2"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                    </div>
                ))}
            </div>

            <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Edit Image</DialogTitle></DialogHeader>
                    {editing && (
                        <div className="space-y-3">
                            <img src={editing.url} className="w-full h-48 object-cover rounded-lg" alt="" />
                            <Input value={editing.url} onChange={e => setEditing({ ...editing, url: e.target.value })} placeholder="Image URL" />
                            <Input value={editing.caption} onChange={e => setEditing({ ...editing, caption: e.target.value })} placeholder="Caption" />
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                        <Button onClick={saveEdit} className="bg-brand hover:bg-brand-dark text-white">Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function ReviewsAdmin() {
    const [items, setItems] = useState([]);
    const load = () => api.listReviews().then(setItems);
    useEffect(() => { load(); }, []);
    const del = async (id) => { if (!window.confirm("Delete this review?")) return; await api.deleteReview(id); load(); };
    return (
        <div className="space-y-2 max-w-3xl">
            {items.map(r => (
                <div key={r.id} className="bg-card rounded-xl p-4 flex items-center gap-3">
                    <div className="flex-1"><div className="font-semibold">{r.name} <span className="text-accent-yellow ml-1">{"★".repeat(r.rating)}</span></div><div className="text-sm text-ink-soft">{r.text}</div></div>
                    <button onClick={() => del(r.id)} className="text-brand p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
            ))}
            {items.length === 0 && <p className="text-center text-sm text-ink-soft py-8">No reviews yet.</p>}
        </div>
    );
}

function SettingsAdmin() {
    const [f, setF] = useState({ current_password: "", new_password: "", confirm: "" });
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (f.new_password !== f.confirm) { toast.error("New passwords do not match"); return; }
        if (f.new_password.length < 6) { toast.error("New password must be at least 6 characters"); return; }
        setLoading(true);
        try {
            await api.changePassword(f.current_password, f.new_password);
            toast.success("Password updated. Please log in again.");
            clearToken();
            window.location.reload();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to change password");
        }
        setLoading(false);
    };

    return (
        <div className="max-w-md">
            <form onSubmit={submit} className="bg-card rounded-2xl p-6 space-y-4" data-testid="change-password-form">
                <h3 className="font-heading font-bold text-lg flex items-center gap-2"><KeyRound className="w-5 h-5 text-brand" /> Change Password</h3>
                <div>
                    <Label>Current Password</Label>
                    <Input type="password" value={f.current_password} onChange={e => setF({ ...f, current_password: e.target.value })} required data-testid="current-password" />
                </div>
                <div>
                    <Label>New Password</Label>
                    <Input type="password" value={f.new_password} onChange={e => setF({ ...f, new_password: e.target.value })} required data-testid="new-password" />
                    <p className="text-xs text-ink-soft mt-1">Minimum 6 characters. Choose something only you know.</p>
                </div>
                <div>
                    <Label>Confirm New Password</Label>
                    <Input type="password" value={f.confirm} onChange={e => setF({ ...f, confirm: e.target.value })} required data-testid="confirm-password" />
                </div>
                <Button type="submit" disabled={loading} className="w-full bg-brand hover:bg-brand-dark text-white h-11 rounded-full" data-testid="change-password-btn">
                    {loading ? "Updating..." : "Update Password"}
                </Button>
            </form>
        </div>
    );
}
