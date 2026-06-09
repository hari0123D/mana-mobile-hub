import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Share2, Eye, MessageCircle } from "lucide-react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIES } from "@/lib/data";
import { SHOP, openWhatsApp } from "@/lib/shop";
import { toast } from "sonner";

export default function Products() {
    const [params, setParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState(params.get("category") || "All");
    const [quickView, setQuickView] = useState(null);

    useEffect(() => { api.listProducts().then(setProducts).catch(() => {}); }, []);

    const filtered = useMemo(() => {
        return products.filter(p => {
            const matchCat = category === "All" || p.category === category;
            const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
            return matchCat && matchSearch;
        });
    }, [products, search, category]);

    const share = async (p) => {
        const url = `${window.location.origin}/products`;
        const text = `Check out ${p.name} at ${SHOP.name} - ₹${p.price}. ${url}`;
        if (navigator.share) {
            try { await navigator.share({ title: p.name, text, url }); } catch (_err) { /* user cancelled */ }
        } else {
            await navigator.clipboard.writeText(text);
            toast.success("Link copied to clipboard");
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="products-page">
            <div className="text-center mb-8">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Catalog</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">All Products</h1>
                <p className="text-ink-soft dark:text-slate-300 mt-2">Browse our full range. WhatsApp us to confirm any product.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-soft" />
                    <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="pl-10 h-12 bg-card border-black/10 dark:border-white/10" data-testid="search-input" />
                </div>
                <Select value={category} onValueChange={(v) => { setCategory(v); setParams(v === "All" ? {} : { category: v }); }}>
                    <SelectTrigger className="md:w-64 h-12 bg-card border-black/10 dark:border-white/10" data-testid="category-select">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Categories</SelectItem>
                        {CATEGORIES.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((p, i) => (
                    <div key={p.id} className="bg-card rounded-2xl overflow-hidden card-hover border border-black/5 dark:border-white/5 group relative" data-testid={`product-${i}`}>
                        {p.is_new && <Badge className="absolute top-2 right-2 z-10 bg-accent-yellow text-ink hover:bg-accent-yellow">NEW</Badge>}
                        <div className="relative h-44 overflow-hidden">
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                            <button onClick={() => setQuickView(p)} className="absolute inset-0 bg-ink/0 group-hover:bg-ink/40 transition-colors flex items-center justify-center text-white opacity-0 group-hover:opacity-100" data-testid={`quick-view-${i}`}>
                                <Eye className="w-6 h-6" /><span className="ml-2 text-sm">Quick View</span>
                            </button>
                        </div>
                        <div className="p-4">
                            <div className="text-xs uppercase tracking-wider text-ink-soft/70 dark:text-slate-400">{p.category}</div>
                            <h3 className="font-heading font-semibold text-base mt-1 line-clamp-1">{p.name}</h3>
                            <div className="flex items-center justify-between mt-2">
                                <p className="text-brand font-bold text-lg">₹{p.price}</p>
                                <span className={`text-xs font-semibold ${p.available ? "text-whatsapp" : "text-ink-soft/60"}`}>{p.available ? "In Stock" : "Out of Stock"}</span>
                            </div>
                            <div className="flex gap-2 mt-3">
                                <button onClick={() => openWhatsApp(`Hi, I'm interested in ${p.name} (₹${p.price}). Is it available?`)} className="flex-1 text-xs font-semibold py-2 rounded-lg bg-whatsapp text-white hover:bg-whatsapp-dark inline-flex items-center justify-center gap-1" data-testid={`wa-${i}`}>
                                    <MessageCircle className="w-4 h-4" /> WhatsApp
                                </button>
                                <button onClick={() => share(p)} className="px-3 py-2 rounded-lg bg-ink text-white hover:bg-ink-soft" data-testid={`share-${i}`}>
                                    <Share2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="text-center py-20 text-ink-soft" data-testid="no-products">
                    <p>No products found.</p>
                </div>
            )}

            <Dialog open={!!quickView} onOpenChange={() => setQuickView(null)}>
                <DialogContent className="max-w-2xl" data-testid="quick-view-modal">
                    {quickView && (
                        <>
                            <DialogHeader><DialogTitle>{quickView.name}</DialogTitle></DialogHeader>
                            <div className="grid md:grid-cols-2 gap-4">
                                <img src={quickView.image} alt={quickView.name} className="w-full rounded-xl object-cover h-64" />
                                <div>
                                    <Badge className="bg-brand/10 text-brand hover:bg-brand/10">{quickView.category}</Badge>
                                    <p className="text-2xl font-bold text-brand mt-3">₹{quickView.price}</p>
                                    <p className="text-sm text-ink-soft dark:text-slate-300 mt-2">{quickView.description}</p>
                                    <Button onClick={() => openWhatsApp(`Hi, I want to buy ${quickView.name} (₹${quickView.price}).`)} className="w-full mt-4 bg-whatsapp hover:bg-whatsapp-dark text-white h-11 rounded-full">
                                        <MessageCircle className="w-5 h-5 mr-2" /> Inquire on WhatsApp
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
