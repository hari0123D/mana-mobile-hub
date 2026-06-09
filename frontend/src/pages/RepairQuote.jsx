import { useState } from "react";
import { Wrench, MessageCircle, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { REPAIR_SERVICES } from "@/lib/data";
import { SHOP, openWhatsApp } from "@/lib/shop";
import { toast } from "sonner";

export default function RepairQuote() {
    const [form, setForm] = useState({ name: "", brand: "", model: "", issue: "", notes: "" });
    const update = (k, v) => setForm({ ...form, [k]: v });

    const submit = (e) => {
        e.preventDefault();
        if (!form.name || !form.brand || !form.model || !form.issue) {
            toast.error("Please fill all required fields");
            return;
        }
        const msg = `Hello ${SHOP.name},\n\nI need a repair quotation.\n\nName: ${form.name}\nBrand: ${form.brand}\nModel: ${form.model}\nIssue: ${form.issue}\nAdditional Notes: ${form.notes || "-"}\n\nPlease provide repair cost details.`;
        openWhatsApp(msg);
        toast.success("Opening WhatsApp...");
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="repair-quote-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Mobile Repair</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Need Mobile Repair Cost?</h1>
                <p className="text-ink-soft dark:text-slate-300 mt-3">Send your mobile details and get a repair quote on WhatsApp.</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5" data-testid="repair-form-card">
                    <h2 className="font-heading font-bold text-2xl mb-5 flex items-center gap-2"><Wrench className="w-6 h-6 text-brand" /> Repair Form</h2>
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <Label htmlFor="name">Customer Name *</Label>
                            <Input id="name" value={form.name} onChange={e => update("name", e.target.value)} placeholder="Your full name" className="h-11" data-testid="repair-name" />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="brand">Mobile Brand *</Label>
                                <Input id="brand" value={form.brand} onChange={e => update("brand", e.target.value)} placeholder="e.g., Samsung" className="h-11" data-testid="repair-brand" />
                            </div>
                            <div>
                                <Label htmlFor="model">Mobile Model *</Label>
                                <Input id="model" value={form.model} onChange={e => update("model", e.target.value)} placeholder="e.g., Galaxy M14" className="h-11" data-testid="repair-model" />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="issue">Issue *</Label>
                            <Input id="issue" value={form.issue} onChange={e => update("issue", e.target.value)} placeholder="e.g., Broken display" className="h-11" data-testid="repair-issue" />
                        </div>
                        <div>
                            <Label htmlFor="notes">Additional Notes</Label>
                            <Textarea id="notes" value={form.notes} onChange={e => update("notes", e.target.value)} placeholder="Any other details..." rows={4} data-testid="repair-notes" />
                        </div>
                        <Button type="submit" className="w-full h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full" data-testid="repair-submit">
                            <MessageCircle className="w-5 h-5 mr-2" /> Send Quote Request on WhatsApp
                        </Button>
                        <div className="flex gap-2 text-xs text-ink-soft dark:text-slate-300 p-3 bg-accent-yellow/20 rounded-lg" data-testid="repair-notice">
                            <Info className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>Repair prices are estimated only. Final price will be confirmed after inspection.</span>
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-5">
                    <h3 className="font-heading font-bold text-xl mb-4">Services we offer</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {REPAIR_SERVICES.map((s, i) => (
                            <div key={s} className="bg-card rounded-xl p-3 text-sm font-medium border border-black/5 dark:border-white/5 hover:border-brand/40 transition-colors" data-testid={`service-${i}`}>
                                <Wrench className="w-4 h-4 text-brand mb-1.5" />
                                {s}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
