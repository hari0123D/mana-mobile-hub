import { Link, useLocation } from "react-router-dom";
import { Phone, MapPin, Clock, Smartphone } from "lucide-react";
import { SHOP, openWhatsApp } from "@/lib/shop";

export default function Footer() {
    const loc = useLocation();
    if (loc.pathname.startsWith("/admin")) return null;
    return (
        <footer className="bg-ink dark:bg-slate-950 text-white mt-16" data-testid="footer">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-4 gap-8">
                <div>
                    <Link to="/" className="flex items-center gap-2 font-heading font-extrabold text-xl">
                        <img
                            src="https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/p0tuilfu_Screenshot_20260512_161918.jpg"
                            alt="Mana Mobile Hub"
                            className="w-9 h-9 rounded-xl object-cover"
                        />
                        Mana Mobile Hub
                    </Link>
                    <p className="text-sm text-slate-300 mt-3">{SHOP.tagline}</p>
                </div>
                <div>
                    <h4 className="font-heading font-semibold mb-3">Quick Links</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                        <li><Link to="/products" className="hover:text-accent-yellow">Products</Link></li>
                        <li><Link to="/repair-quote" className="hover:text-accent-yellow">Repair Quote</Link></li>
                        <li><Link to="/custom-orders" className="hover:text-accent-yellow">Custom Orders</Link></li>
                        <li><Link to="/sell-mobile" className="hover:text-accent-yellow">Sell Old Mobile</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-heading font-semibold mb-3">Contact</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                        <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand" /> {SHOP.phone}</li>
                        <li className="flex items-center gap-2"><Clock className="w-4 h-4 text-brand" /> {SHOP.hours}</li>
                        <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand" /> Local Shop</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-heading font-semibold mb-3">Get in Touch</h4>
                    <button
                        onClick={() => openWhatsApp(`Hello ${SHOP.name}, I have an inquiry.`)}
                        className="inline-flex items-center gap-2 bg-whatsapp hover:bg-whatsapp-dark text-white px-4 py-2 rounded-full text-sm font-semibold"
                        data-testid="footer-whatsapp"
                    >
                        WhatsApp Us
                    </button>
                </div>
            </div>
            <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
                © {new Date().getFullYear()} Mana Mobile Hub. All rights reserved.
            </div>
        </footer>
    );
}
