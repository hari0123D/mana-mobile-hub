import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { openWhatsApp } from "@/lib/shop";

export default function Offers() {
    const [offers, setOffers] = useState([]);
    useEffect(() => { api.listOffers().then(setOffers).catch(() => {}); }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="offers-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Limited Time</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Today&apos;s Best Offers</h1>
                <p className="text-ink-soft dark:text-slate-300 mt-3">Grab them before they&apos;re gone.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {offers.map((o, i) => (
                    <div key={o.id} className="relative rounded-2xl overflow-hidden bg-ink text-white card-hover min-h-[280px]" data-testid={`offer-card-${i}`}>
                        {o.image && <img src={o.image} alt={o.title} className="absolute inset-0 w-full h-full object-cover opacity-60" loading="lazy" />}
                        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                        <div className="relative p-6 flex flex-col h-full justify-end min-h-[280px]">
                            <Badge className="self-start bg-accent-yellow text-ink hover:bg-accent-yellow font-bold">{o.discount}</Badge>
                            <h3 className="font-heading font-bold text-2xl mt-2">{o.title}</h3>
                            <p className="text-sm opacity-90 mt-1">{o.description}</p>
                            <p className="text-xs opacity-75 mt-2">Valid until: {new Date(o.expiry).toLocaleDateString()}</p>
                            <button onClick={() => openWhatsApp(`Hi, I want to claim: ${o.title} (${o.discount})`)} className="mt-4 self-start bg-brand hover:bg-brand-dark text-white text-sm font-semibold px-5 py-2.5 rounded-full" data-testid={`offer-claim-${i}`}>
                                Claim on WhatsApp
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {offers.length === 0 && (
                <p className="text-center text-ink-soft py-10">No offers right now. Check back soon!</p>
            )}
        </div>
    );
}
