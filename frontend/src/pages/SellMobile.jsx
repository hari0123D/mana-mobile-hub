import { useState } from "react";
import { MessageCircle, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SHOP, openWhatsApp } from "@/lib/shop";
import { toast } from "sonner";

export default function SellMobile() {
    const [f, setF] = useState({ name: "", brand: "", model: "", condition: "", price: "" });
    const set = (k, v) => setF({ ...f, [k]: v });

    const submit = (e) => {
        e.preventDefault();
        if (!f.name || !f.brand || !f.model || !f.condition) {
            toast.error("Please fill all required fields");
            return;
        }
        const msg = `Hello ${SHOP.name},\n\nI want to SELL my old mobile.\n\nName: ${f.name}\nBrand: ${f.brand}\nModel: ${f.model}\nCondition: ${f.condition}\nExpected Price: ${f.price || "Open to offers"}\n\nPlease share buy-back price.`;
        openWhatsApp(msg);
        toast.success("Opening WhatsApp...");
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="sell-mobile-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Buy-Back</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Sell Your Old Mobile</h1>
                <p className="text-ink-soft dark:text-slate-300 mt-3">Get a fair price for your old phone. Quick quote on WhatsApp.</p>
            </div>

            <form onSubmit={submit} className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 space-y-4" data-testid="sell-form">
                <h2 className="font-heading font-bold text-2xl flex items-center gap-2"><Smartphone className="w-6 h-6 text-brand" /> Your mobile details</h2>
                <div>
                    <Label htmlFor="sname">Name *</Label>
                    <Input id="sname" value={f.name} onChange={e => set("name", e.target.value)} className="h-11" data-testid="sell-name" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="sbrand">Mobile Brand *</Label>
                        <Input id="sbrand" value={f.brand} onChange={e => set("brand", e.target.value)} placeholder="e.g., Xiaomi" className="h-11" data-testid="sell-brand" />
                    </div>
                    <div>
                        <Label htmlFor="smodel">Mobile Model *</Label>
                        <Input id="smodel" value={f.model} onChange={e => set("model", e.target.value)} placeholder="e.g., Redmi Note 11" className="h-11" data-testid="sell-model" />
                    </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <Label>Condition *</Label>
                        <Select value={f.condition} onValueChange={(v) => set("condition", v)}>
                            <SelectTrigger className="h-11" data-testid="sell-condition"><SelectValue placeholder="Select condition" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Like New">Like New</SelectItem>
                                <SelectItem value="Good">Good</SelectItem>
                                <SelectItem value="Fair">Fair</SelectItem>
                                <SelectItem value="Damaged Display">Damaged Display</SelectItem>
                                <SelectItem value="Not Working">Not Working</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="sprice">Expected Price (₹)</Label>
                        <Input id="sprice" value={f.price} onChange={e => set("price", e.target.value)} placeholder="Optional" className="h-11" data-testid="sell-price" />
                    </div>
                </div>
                <Button type="submit" className="w-full h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full" data-testid="sell-submit">
                    <MessageCircle className="w-5 h-5 mr-2" /> Send on WhatsApp
                </Button>
            </form>
        </div>
    );
}
