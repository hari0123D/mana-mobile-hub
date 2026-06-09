import { useState } from "react";
import { Phone, Clock, MapPin, MessageCircle, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SHOP, openWhatsApp, callShop } from "@/lib/shop";
import { toast } from "sonner";

export default function Contact() {
    const [form, setForm] = useState({ name: "", phone: "", message: "" });

    const submit = (e) => {
        e.preventDefault();
        if (!form.name || !form.message) { toast.error("Please fill the form"); return; }
        const msg = `Hello ${SHOP.name},\n\nName: ${form.name}\nPhone: ${form.phone || "-"}\n\nMessage: ${form.message}`;
        openWhatsApp(msg);
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="contact-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Get in Touch</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Contact {SHOP.name}</h1>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-5">
                    <div className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 flex items-start gap-4" data-testid="contact-phone">
                        <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center"><Phone className="w-6 h-6" /></div>
                        <div>
                            <div className="text-xs uppercase tracking-wider text-ink-soft/70">Phone</div>
                            <div className="font-heading font-bold text-lg">{SHOP.phone}</div>
                        </div>
                    </div>
                    <div className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 flex items-start gap-4" data-testid="contact-hours">
                        <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center"><Clock className="w-6 h-6" /></div>
                        <div>
                            <div className="text-xs uppercase tracking-wider text-ink-soft/70">Business Hours</div>
                            <div className="font-heading font-bold text-lg">{SHOP.hours}</div>
                        </div>
                    </div>
                    <div className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 flex items-start gap-4" data-testid="contact-location">
                        <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center"><MapPin className="w-6 h-6" /></div>
                        <div>
                            <div className="text-xs uppercase tracking-wider text-ink-soft/70">Visit Us</div>
                            <a href={SHOP.mapsLink} target="_blank" rel="noopener noreferrer" className="font-heading font-bold text-lg text-brand hover:underline">Get Directions →</a>
                        </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                        <Button onClick={callShop} className="h-12 bg-brand hover:bg-brand-dark text-white rounded-full" data-testid="contact-call-btn">
                            <Phone className="w-5 h-5 mr-2" /> Call
                        </Button>
                        <Button onClick={() => openWhatsApp(`Hello ${SHOP.name}.`)} className="h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full" data-testid="contact-whatsapp-btn">
                            <MessageCircle className="w-5 h-5 mr-2" /> WhatsApp
                        </Button>
                    </div>
                </div>

                <form onSubmit={submit} className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 space-y-4" data-testid="contact-form">
                    <h2 className="font-heading font-bold text-2xl flex items-center gap-2"><Mail className="w-6 h-6 text-brand" /> Send a message</h2>
                    <div>
                        <Label htmlFor="cname">Name *</Label>
                        <Input id="cname" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="h-11" data-testid="contact-name" />
                    </div>
                    <div>
                        <Label htmlFor="cphone">Phone</Label>
                        <Input id="cphone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="h-11" data-testid="contact-phone-input" />
                    </div>
                    <div>
                        <Label htmlFor="cmsg">Message *</Label>
                        <Textarea id="cmsg" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={4} data-testid="contact-message" />
                    </div>
                    <Button type="submit" className="w-full h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full" data-testid="contact-submit">
                        <MessageCircle className="w-5 h-5 mr-2" /> Send via WhatsApp
                    </Button>
                </form>
            </div>

            {/* Google Maps Embed */}
            <div className="mt-10 rounded-2xl overflow-hidden border border-black/5 dark:border-white/5" data-testid="google-map">
                <iframe
                    title="Mana Mobile Hub location"
                    src={SHOP.mapsEmbed}
                    width="100%"
                    height="380"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
            </div>
            <p className="text-center text-xs text-ink-soft mt-2">Tip: Replace the map embed URL in <code>src/lib/shop.js</code> with your own Google Maps location link.</p>
        </div>
    );
}
