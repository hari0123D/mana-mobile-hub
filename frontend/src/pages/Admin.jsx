import { useEffect, useState } from "react";
import { Lock, LogOut, Trash2, Plus, ShoppingBag, Tag, Star, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, getToken, setToken, clearToken } from "@/lib/api";
import { CATEGORIES } from "@/lib/data";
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
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="font-heading font-bold text-3xl">Admin Dashboard</h1>
                    <p className="text-sm text-ink-soft">Manage your products, offers, gallery and reviews</p>
                </div>
                <Button variant="outline" onClick={logout} data-testid="admin-logout"><LogOut className="w-4 h-4 mr-2" /> Logout</Button>
            </div>

            <Tabs defaultValue="products">
                <TabsList className="grid grid-cols-4 w-full max-w-2xl">
                    <TabsTrigger value="products" data-testid="tab-products"><ShoppingBag className="w-4 h-4 mr-2" />Products</TabsTrigger>
                    <TabsTrigger value="offers" data-testid="tab-offers"><Tag className="w-4 h-4 mr-2" />Offers</TabsTrigger>
                    <TabsTrigger value="gallery" data-testid="tab-gallery"><ImageIcon className="w-4 h-4 mr-2" />Gallery</TabsTrigger>
                    <TabsTrigger value="reviews" data-testid="tab-reviews"><Star className="w-4 h-4 mr-2" />Reviews</TabsTrigger>
                </TabsList>
                <TabsContent value="products" className="mt-6"><ProductsAdmin /></TabsContent>
                <TabsContent value="offers" className="mt-6"><OffersAdmin /></TabsContent>
                <TabsContent value="gallery" className="mt-6"><GalleryAdmin /></TabsContent>
                <TabsContent value="reviews" className="mt-6"><ReviewsAdmin /></TabsContent>
            </Tabs>
        </div>
    );
}

function ProductsAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState({ name: "", category: CATEGORIES[0].name, price: "", image: "", description: "", available: true, is_new: false });
    const load = () => api.listProducts().then(setItems);
    useEffect(() => { load(); }, []);

    const add = async (e) => {
        e.preventDefault();
        try {
            await api.createProduct({ ...f, price: parseFloat(f.price) });
            toast.success("Product added");
            setF({ name: "", category: CATEGORIES[0].name, price: "", image: "", description: "", available: true, is_new: false });
            load();
        } catch { toast.error("Failed to add"); }
    };
    const del = async (id) => { await api.deleteProduct(id); load(); toast.success("Deleted"); };

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3" data-testid="add-product-form">
                <h3 className="font-heading font-bold text-lg flex items-center gap-2"><Plus className="w-5 h-5" />Add Product</h3>
                <Input placeholder="Name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required data-testid="p-name" />
                <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
                    <SelectTrigger data-testid="p-category"><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
                <Input type="number" placeholder="Price (₹)" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} required data-testid="p-price" />
                <Input placeholder="Image URL" value={f.image} onChange={e => setF({ ...f, image: e.target.value })} required data-testid="p-image" />
                <Textarea placeholder="Description" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} data-testid="p-desc" />
                <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 text-sm"><Switch checked={f.available} onCheckedChange={(v) => setF({ ...f, available: v })} data-testid="p-available" />Available</label>
                    <label className="flex items-center gap-2 text-sm"><Switch checked={f.is_new} onCheckedChange={(v) => setF({ ...f, is_new: v })} data-testid="p-new" />Mark as NEW</label>
                </div>
                <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white" data-testid="p-submit">Add Product</Button>
            </form>
            <div className="space-y-2 max-h-[600px] overflow-y-auto" data-testid="products-list">
                {items.map(p => (
                    <div key={p.id} className="bg-card rounded-xl p-3 flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-14 h-14 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm truncate">{p.name}</div>
                            <div className="text-xs text-ink-soft">{p.category} · ₹{p.price}</div>
                        </div>
                        <button onClick={() => del(p.id)} className="text-brand hover:text-brand-dark" data-testid={`del-p-${p.id}`}><Trash2 className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function OffersAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState({ title: "", discount: "", description: "", expiry: "", image: "" });
    const load = () => api.listOffers().then(setItems);
    useEffect(() => { load(); }, []);
    const add = async (e) => { e.preventDefault(); try { await api.createOffer(f); toast.success("Added"); setF({ title: "", discount: "", description: "", expiry: "", image: "" }); load(); } catch { toast.error("Failed"); } };
    const del = async (id) => { await api.deleteOffer(id); load(); };

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3">
                <h3 className="font-heading font-bold text-lg">Add Offer</h3>
                <Input placeholder="Title" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} required />
                <Input placeholder="Discount (e.g. 30% OFF)" value={f.discount} onChange={e => setF({ ...f, discount: e.target.value })} required />
                <Textarea placeholder="Description" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
                <Input type="date" value={f.expiry} onChange={e => setF({ ...f, expiry: e.target.value })} required />
                <Input placeholder="Image URL (optional)" value={f.image} onChange={e => setF({ ...f, image: e.target.value })} />
                <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white">Add Offer</Button>
            </form>
            <div className="space-y-2">
                {items.map(o => (
                    <div key={o.id} className="bg-card rounded-xl p-3 flex items-center gap-3">
                        <div className="flex-1"><div className="font-semibold text-sm">{o.title}</div><div className="text-xs text-ink-soft">{o.discount}</div></div>
                        <button onClick={() => del(o.id)} className="text-brand"><Trash2 className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function GalleryAdmin() {
    const [items, setItems] = useState([]);
    const [f, setF] = useState({ url: "", caption: "" });
    const load = () => api.listGallery().then(setItems);
    useEffect(() => { load(); }, []);
    const add = async (e) => { e.preventDefault(); try { await api.addGallery(f); toast.success("Added"); setF({ url: "", caption: "" }); load(); } catch { toast.error("Failed"); } };
    const del = async (id) => { await api.deleteGallery(id); load(); };

    return (
        <div className="grid lg:grid-cols-2 gap-6">
            <form onSubmit={add} className="bg-card rounded-2xl p-5 space-y-3">
                <h3 className="font-heading font-bold text-lg">Add Image</h3>
                <Input placeholder="Image URL" value={f.url} onChange={e => setF({ ...f, url: e.target.value })} required />
                <Input placeholder="Caption" value={f.caption} onChange={e => setF({ ...f, caption: e.target.value })} />
                <Button type="submit" className="w-full bg-brand hover:bg-brand-dark text-white">Add</Button>
            </form>
            <div className="grid grid-cols-3 gap-2">
                {items.map(g => (
                    <div key={g.id} className="relative">
                        <img src={g.url} className="w-full aspect-square object-cover rounded-lg" alt={g.caption} />
                        <button onClick={() => del(g.id)} className="absolute top-1 right-1 bg-brand text-white rounded-full p-1"><Trash2 className="w-3 h-3" /></button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ReviewsAdmin() {
    const [items, setItems] = useState([]);
    const load = () => api.listReviews().then(setItems);
    useEffect(() => { load(); }, []);
    const del = async (id) => { await api.deleteReview(id); load(); };
    return (
        <div className="space-y-2">
            {items.map(r => (
                <div key={r.id} className="bg-card rounded-xl p-4 flex items-center gap-3">
                    <div className="flex-1"><div className="font-semibold">{r.name} ({r.rating}★)</div><div className="text-sm text-ink-soft">{r.text}</div></div>
                    <button onClick={() => del(r.id)} className="text-brand"><Trash2 className="w-4 h-4" /></button>
                </div>
            ))}
        </div>
    );
}
