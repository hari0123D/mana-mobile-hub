import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Phone, Wrench, X, Plus, MessageCircle } from "lucide-react";
import { SHOP, openWhatsApp, callShop } from "@/lib/shop";

export default function FloatingActions() {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const loc = useLocation();
    if (loc.pathname.startsWith("/admin")) return null;

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3" data-testid="floating-actions">
            {open && (
                <>
                    <button
                        onClick={() => { navigate("/repair-quote"); setOpen(false); }}
                        className="flex items-center gap-2 bg-ink text-white px-4 py-3 rounded-full shadow-lg hover:bg-ink-soft animate-fade-up"
                        data-testid="fab-repair"
                    >
                        <Wrench className="w-5 h-5" /> Repair Quote
                    </button>
                    <button
                        onClick={callShop}
                        className="flex items-center gap-2 bg-brand text-white px-4 py-3 rounded-full shadow-lg hover:bg-brand-dark animate-fade-up"
                        data-testid="fab-call"
                    >
                        <Phone className="w-5 h-5" /> Call Now
                    </button>
                </>
            )}
            <button
                onClick={() => openWhatsApp(`Hello ${SHOP.name}, I have an inquiry.`)}
                className="w-14 h-14 rounded-full bg-whatsapp hover:bg-whatsapp-dark text-white flex items-center justify-center shadow-xl pulse-ring"
                data-testid="fab-whatsapp"
                aria-label="WhatsApp"
            >
                <MessageCircle className="w-7 h-7" />
            </button>
            <button
                onClick={() => setOpen(!open)}
                className="w-12 h-12 rounded-full bg-ink dark:bg-white dark:text-ink text-white flex items-center justify-center shadow-lg"
                data-testid="fab-toggle"
                aria-label="Toggle actions"
            >
                {open ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </button>
        </div>
    );
}
