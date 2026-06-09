import { useState } from "react";
import { Upload, MessageCircle, Image as ImageIcon, Palette } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SKIN_OPTIONS } from "@/lib/data";
import { SHOP, openWhatsApp } from "@/lib/shop";
import { toast } from "sonner";

export default function CustomOrders() {
    const [skin, setSkin] = useState("");
    const [cover, setCover] = useState({ model: "", requirements: "", fileName: "" });

    const orderSkin = (option) => {
        const msg = `Hello ${SHOP.name},\n\nI want to order a custom mobile skin.\nDesign: ${option}\n\nPlease share more details.`;
        openWhatsApp(msg);
    };

    const orderSkinCustom = () => {
        if (!skin.trim()) { toast.error("Please describe your design"); return; }
        orderSkin(skin);
    };

    const submitCover = (e) => {
        e.preventDefault();
        if (!cover.model) { toast.error("Please enter your mobile model"); return; }
        const msg = `Hello ${SHOP.name},\n\nI'd like to order a CUSTOM MOBILE COVER.\n\nMobile Model: ${cover.model}\nRequirements: ${cover.requirements || "-"}\nImage attached: ${cover.fileName ? "Yes, will share next" : "Will share next"}\n\nPlease confirm price and delivery.`;
        openWhatsApp(msg);
        toast.success("Opening WhatsApp. Please share your image directly there.");
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="custom-orders-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Personalize</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Custom Mobile Skins & Covers</h1>
                <p className="text-ink-soft dark:text-slate-300 mt-3">Make your mobile uniquely yours.</p>
            </div>

            {/* SKINS */}
            <section className="bg-card rounded-3xl p-6 lg:p-10 border border-black/5 dark:border-white/5 mb-8" data-testid="custom-skins-section">
                <h2 className="font-heading font-bold text-2xl flex items-center gap-2"><Palette className="w-6 h-6 text-brand" /> Custom Mobile Skins Available</h2>
                <p className="text-sm text-ink-soft dark:text-slate-300 mt-1">Choose a category or describe your idea &mdash; we&apos;ll print it.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                    {SKIN_OPTIONS.map((s, i) => (
                        <button key={s} onClick={() => orderSkin(s)} className="bg-white dark:bg-slate-900 rounded-xl p-4 text-sm font-semibold border border-black/5 dark:border-white/10 hover:border-brand/40 hover:bg-brand/5 transition-all" data-testid={`skin-opt-${i}`}>
                            {s}
                        </button>
                    ))}
                </div>
                <div className="mt-6 grid sm:grid-cols-[1fr_auto] gap-3">
                    <Input value={skin} onChange={e => setSkin(e.target.value)} placeholder="Describe your custom design..." className="h-12 bg-white dark:bg-slate-900" data-testid="skin-custom-input" />
                    <Button onClick={orderSkinCustom} className="h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full px-6" data-testid="skin-order-btn">
                        <MessageCircle className="w-5 h-5 mr-2" /> Order on WhatsApp
                    </Button>
                </div>
            </section>

            {/* COVERS */}
            <section className="bg-card rounded-3xl p-6 lg:p-10 border border-black/5 dark:border-white/5" data-testid="custom-covers-section">
                <h2 className="font-heading font-bold text-2xl flex items-center gap-2"><ImageIcon className="w-6 h-6 text-brand" /> Custom Mobile Cover Orders</h2>
                <p className="text-sm text-ink-soft dark:text-slate-300 mt-1">Upload your photo and we&apos;ll print it on a quality back cover.</p>
                <form onSubmit={submitCover} className="grid md:grid-cols-2 gap-4 mt-6">
                    <div>
                        <Label>Upload Image</Label>
                        <label className="mt-1 flex items-center gap-2 h-11 px-4 rounded-md bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 cursor-pointer hover:border-brand/40">
                            <Upload className="w-4 h-4 text-brand" />
                            <span className="text-sm">{cover.fileName || "Choose file (image)"}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={e => setCover({ ...cover, fileName: e.target.files?.[0]?.name || "" })} data-testid="cover-file" />
                        </label>
                    </div>
                    <div>
                        <Label htmlFor="cmodel">Mobile Model *</Label>
                        <Input id="cmodel" value={cover.model} onChange={e => setCover({ ...cover, model: e.target.value })} placeholder="e.g., iPhone 13" className="h-11" data-testid="cover-model" />
                    </div>
                    <div className="md:col-span-2">
                        <Label htmlFor="creq">Requirements</Label>
                        <Textarea id="creq" value={cover.requirements} onChange={e => setCover({ ...cover, requirements: e.target.value })} placeholder="Style, finish, text to add, etc." rows={3} data-testid="cover-requirements" />
                    </div>
                    <div className="md:col-span-2">
                        <Button type="submit" className="w-full h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full" data-testid="cover-submit">
                            <MessageCircle className="w-5 h-5 mr-2" /> Order Custom Cover
                        </Button>
                        <p className="text-xs text-ink-soft dark:text-slate-300 mt-2 text-center">Tip: After clicking, please share your image directly on WhatsApp.</p>
                    </div>
                </form>
            </section>
        </div>
    );
}
