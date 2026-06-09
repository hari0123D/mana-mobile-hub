import { Link } from "react-router-dom";
import { Phone, MessageCircle, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SHOP, openWhatsApp, callShop } from "@/lib/shop";
import { WHY_CHOOSE_US, CATEGORIES, FAQS } from "@/lib/data";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

export default function Home() {
    const [newProducts, setNewProducts] = useState([]);
    const [offers, setOffers] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [gallery, setGallery] = useState([]);

    useEffect(() => {
        api.listProducts().then(p => setNewProducts(p.filter(x => x.is_new).slice(0, 8))).catch(() => {});
        api.listOffers().then(setOffers).catch(() => {});
        api.listReviews().then(setReviews).catch(() => {});
        api.listGallery().then(setGallery).catch(() => {});
    }, []);

    return (
        <div data-testid="home-page">
            {/* HERO */}
            <section className="relative overflow-hidden hero-grid-pattern" data-testid="hero-section">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 animate-fade-up">
                        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-brand bg-brand/10 px-3 py-1.5 rounded-full">
                            <Sparkles className="w-4 h-4" /> Trusted Local Shop
                        </span>
                        <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight mt-4 leading-[1.05]">
                            ALL MOBILE ACCESSORIES & <span className="brand-gradient-text">MOBILE REPAIR</span> SERVICES AVAILABLE
                        </h1>
                        <p className="mt-5 text-lg text-ink-soft dark:text-slate-300 max-w-xl">
                            {SHOP.tagline}. Premium products, friendly experts, fair prices — all under one roof.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3" data-testid="hero-ctas">
                            <Button onClick={callShop} className="h-12 px-6 bg-brand hover:bg-brand-dark text-white rounded-full text-base" data-testid="hero-call">
                                <Phone className="w-5 h-5 mr-2" /> Call Now
                            </Button>
                            <Button onClick={() => openWhatsApp(`Hello ${SHOP.name}, I'd like to inquire.`)} className="h-12 px-6 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full text-base" data-testid="hero-whatsapp">
                                <MessageCircle className="w-5 h-5 mr-2" /> WhatsApp Now
                            </Button>
                            <a href={SHOP.mapsLink} target="_blank" rel="noopener noreferrer" data-testid="hero-directions">
                                <Button variant="outline" className="h-12 px-6 rounded-full text-base border-ink/20">
                                    <MapPin className="w-5 h-5 mr-2" /> Get Directions
                                </Button>
                            </a>
                        </div>
                        <div className="mt-8 flex items-center gap-6 text-sm text-ink-soft dark:text-slate-300">
                            <div><span className="font-heading text-2xl font-bold text-brand">500+</span> Happy Customers</div>
                            <div className="h-8 w-px bg-black/10 dark:bg-white/10" />
                            <div><span className="font-heading text-2xl font-bold text-brand">5★</span> Local Rating</div>
                        </div>
                    </div>
                    <div className="lg:col-span-5 relative">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-brand/20">
                            <img src="https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/yr73oz8x_IMG_20260606_135044.jpg" alt="Mana Mobile Hub shop front" className="w-full h-[400px] lg:h-[480px] object-cover" loading="eager" />
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-4 right-4 glass rounded-2xl p-4 flex items-center gap-3">
                                <div className="w-10 h-10 bg-accent-yellow rounded-xl flex items-center justify-center">
                                    <Sparkles className="w-5 h-5 text-ink" />
                                </div>
                                <div>
                                    <div className="font-heading font-bold text-sm">Visit Our Shop</div>
                                    <div className="text-xs opacity-80">Open 9 AM - 9 PM · Same-day repairs</div>
                                </div>
                            </div>
                        </div>
                        <div className="hidden lg:block absolute -top-6 -right-6 w-24 h-24 diagonal-stripe rounded-2xl rotate-6" />
                    </div>
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="py-16 lg:py-20 bg-card/40" data-testid="why-choose-us">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                        <div>
                            <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Why Choose Us</span>
                            <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">Local trust, premium experience</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {WHY_CHOOSE_US.map((w, i) => (
                            <div key={w.title} className="bg-card rounded-2xl p-6 card-hover border border-black/5 dark:border-white/5" data-testid={`why-${i}`}>
                                <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center mb-4">
                                    <w.icon className="w-6 h-6" />
                                </div>
                                <h3 className="font-heading font-semibold text-lg">{w.title}</h3>
                                <p className="text-sm text-ink-soft dark:text-slate-300 mt-1">{w.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CATEGORIES */}
            <section className="py-16 lg:py-20" data-testid="categories-section">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                        <div>
                            <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Shop by Category</span>
                            <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">Everything for your mobile</h2>
                        </div>
                        <Link to="/products" className="text-brand font-semibold text-sm hover:underline" data-testid="see-all-products">See all products →</Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {CATEGORIES.map((c, i) => (
                            <div key={c.name} className="bg-card rounded-2xl overflow-hidden card-hover border border-black/5 dark:border-white/5 group" data-testid={`category-${i}`}>
                                <div className="relative h-32 overflow-hidden">
                                    <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                                    <div className="absolute top-2 left-2 w-9 h-9 rounded-lg bg-white/90 text-brand flex items-center justify-center">
                                        <c.icon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-heading font-semibold text-base">{c.name}</h3>
                                    <div className="flex gap-2 mt-3">
                                        <Link to={`/products?category=${encodeURIComponent(c.name)}`} className="flex-1 text-center text-xs font-semibold py-2 rounded-lg bg-ink text-white hover:bg-ink-soft" data-testid={`view-cat-${i}`}>View</Link>
                                        <button onClick={() => openWhatsApp(`Hi ${SHOP.name}, I'm interested in ${c.name}.`)} className="flex-1 text-center text-xs font-semibold py-2 rounded-lg bg-whatsapp text-white hover:bg-whatsapp-dark" data-testid={`wa-cat-${i}`}>WhatsApp</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* NEW ARRIVALS */}
            {newProducts.length > 0 && (
                <section className="py-16 lg:py-20 bg-card/40" data-testid="new-arrivals">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                            <div>
                                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Just In</span>
                                <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">New Arrivals</h2>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {newProducts.map((p, i) => (
                                <div key={p.id} className="bg-card rounded-2xl overflow-hidden card-hover border border-black/5 dark:border-white/5 group relative" data-testid={`new-product-${i}`}>
                                    <Badge className="absolute top-2 right-2 z-10 bg-accent-yellow text-ink hover:bg-accent-yellow">NEW</Badge>
                                    <img src={p.image} alt={p.name} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                                    <div className="p-4">
                                        <h3 className="font-heading font-semibold text-sm line-clamp-1">{p.name}</h3>
                                        <p className="text-brand font-bold mt-1">₹{p.price}</p>
                                        <button onClick={() => openWhatsApp(`Hi, I want to buy ${p.name} (₹${p.price}).`)} className="w-full mt-3 text-xs font-semibold py-2 rounded-lg bg-whatsapp text-white hover:bg-whatsapp-dark" data-testid={`buy-new-${i}`}>WhatsApp</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* OFFERS preview */}
            {offers.length > 0 && (
                <section className="py-16 lg:py-20" data-testid="offers-preview">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                            <div>
                                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Limited Time</span>
                                <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">Today&apos;s Best Offers</h2>
                            </div>
                            <Link to="/offers" className="text-brand font-semibold text-sm hover:underline" data-testid="all-offers">See all offers →</Link>
                        </div>
                        <div className="grid md:grid-cols-3 gap-5">
                            {offers.slice(0, 3).map((o, i) => (
                                <div key={o.id} className="relative rounded-2xl overflow-hidden bg-ink text-white card-hover" data-testid={`offer-${i}`}>
                                    {o.image && <img src={o.image} alt={o.title} className="w-full h-44 object-cover opacity-70" loading="lazy" />}
                                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                                    <div className="absolute inset-0 p-5 flex flex-col justify-end">
                                        <Badge className="self-start bg-accent-yellow text-ink hover:bg-accent-yellow font-bold">{o.discount}</Badge>
                                        <h3 className="font-heading font-bold text-xl mt-2">{o.title}</h3>
                                        <p className="text-sm opacity-90">{o.description}</p>
                                        <button onClick={() => openWhatsApp(`Hi, I want to claim: ${o.title} (${o.discount})`)} className="mt-3 self-start bg-brand hover:bg-brand-dark text-white text-xs font-semibold px-4 py-2 rounded-full" data-testid={`claim-${i}`}>Claim Offer</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* GALLERY preview */}
            {gallery.length > 0 && (
                <section className="py-16 lg:py-20 bg-card/40" data-testid="gallery-preview">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                            <div>
                                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Our Shop</span>
                                <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">Inside Mana Mobile Hub</h2>
                            </div>
                            <Link to="/gallery" className="text-brand font-semibold text-sm hover:underline" data-testid="all-gallery">Open gallery →</Link>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {gallery.slice(0, 8).map((g, i) => (
                                <Link key={g.id} to="/gallery" className="block aspect-square overflow-hidden rounded-xl group" data-testid={`gallery-thumb-${i}`}>
                                    <img src={g.url} alt={g.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* REVIEWS preview */}
            {reviews.length > 0 && (
                <section className="py-16 lg:py-20" data-testid="reviews-preview">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
                            <div>
                                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Loved by Locals</span>
                                <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2">What customers say</h2>
                            </div>
                            <Link to="/reviews" className="text-brand font-semibold text-sm hover:underline">Read all →</Link>
                        </div>
                        <div className="grid md:grid-cols-3 gap-5">
                            {reviews.slice(0, 3).map((r, i) => (
                                <div key={r.id} className="bg-card rounded-2xl p-6 card-hover border border-black/5 dark:border-white/5" data-testid={`review-${i}`}>
                                    <div className="flex gap-1 text-accent-yellow">{Array.from({ length: r.rating }).map((_, k) => <span key={k}>★</span>)}</div>
                                    <p className="mt-3 text-sm text-ink-soft dark:text-slate-300">&ldquo;{r.text}&rdquo;</p>
                                    <div className="mt-4 font-heading font-semibold">{r.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* FAQ */}
            <section className="py-16 lg:py-20 bg-card/40" data-testid="faq-section">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">FAQ</span>
                    <h2 className="font-heading font-bold text-3xl sm:text-4xl mt-2 mb-8">Frequently asked</h2>
                    <Accordion type="single" collapsible className="w-full">
                        {FAQS.map((f, i) => (
                            <AccordionItem key={i} value={`item-${i}`} data-testid={`faq-${i}`}>
                                <AccordionTrigger className="text-left font-heading font-semibold">{f.q}</AccordionTrigger>
                                <AccordionContent className="text-ink-soft dark:text-slate-300">{f.a}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </section>

            {/* CTA bottom */}
            <section className="py-16 lg:py-20" data-testid="cta-section">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="rounded-3xl bg-ink text-white p-8 lg:p-12 relative overflow-hidden">
                        <div className="absolute inset-0 hero-grid-pattern opacity-20" />
                        <div className="relative grid md:grid-cols-2 gap-6 items-center">
                            <div>
                                <h2 className="font-heading font-bold text-3xl lg:text-4xl">Need help with your mobile?</h2>
                                <p className="mt-3 opacity-90">Chat with us on WhatsApp — quick replies, fair quotes.</p>
                            </div>
                            <div className="flex flex-wrap gap-3 md:justify-end">
                                <Button onClick={() => openWhatsApp(`Hello ${SHOP.name}, I need help.`)} className="h-12 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full px-6" data-testid="cta-whatsapp">
                                    <MessageCircle className="w-5 h-5 mr-2" /> WhatsApp Us
                                </Button>
                                <Button onClick={callShop} className="h-12 bg-brand hover:bg-brand-dark text-white rounded-full px-6" data-testid="cta-call">
                                    <Phone className="w-5 h-5 mr-2" /> Call {SHOP.phone}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
