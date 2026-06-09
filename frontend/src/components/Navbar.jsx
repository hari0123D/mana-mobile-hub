import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Moon, Sun, Smartphone } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const LINKS = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Products" },
    { to: "/repair-quote", label: "Repair Quote" },
    { to: "/custom-orders", label: "Custom Orders" },
    { to: "/offers", label: "Offers" },
    { to: "/gallery", label: "Gallery" },
    { to: "/reviews", label: "Reviews" },
    { to: "/contact", label: "Contact" },
];

export default function Navbar() {
    const { theme, setTheme } = useTheme();
    const [open, setOpen] = useState(false);
    const loc = useLocation();
    if (loc.pathname.startsWith("/admin")) return null;

    return (
        <header className="sticky top-0 z-40 glass border-b border-black/5 dark:border-white/5" data-testid="navbar">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 font-heading font-extrabold text-lg" data-testid="logo-link">
                    <img
                        src="https://customer-assets.emergentagent.com/job_mobile-repair-hub-94/artifacts/p0tuilfu_Screenshot_20260512_161918.jpg"
                        alt="Mana Mobile Hub"
                        className="w-9 h-9 rounded-xl object-cover shadow-md shadow-brand/30"
                    />
                    <span className="tracking-tight">
                        Mana <span className="text-brand">Mobile</span> Hub
                    </span>
                </Link>

                <nav className="hidden lg:flex items-center gap-1" data-testid="desktop-nav">
                    {LINKS.map(l => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            data-testid={`nav-${l.label.toLowerCase().replace(/\s/g, '-')}`}
                            className={({ isActive }) =>
                                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    isActive ? "text-brand bg-brand/10" : "text-ink-soft dark:text-slate-200 hover:text-brand hover:bg-brand/5"
                                }`
                            }
                            end
                        >
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        data-testid="theme-toggle"
                        aria-label="Toggle theme"
                    >
                        {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </Button>

                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="lg:hidden" data-testid="mobile-menu-btn">
                                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-72" data-testid="mobile-nav">
                            <div className="mt-8 flex flex-col gap-1">
                                {LINKS.map(l => (
                                    <NavLink
                                        key={l.to}
                                        to={l.to}
                                        onClick={() => setOpen(false)}
                                        data-testid={`mnav-${l.label.toLowerCase().replace(/\s/g, '-')}`}
                                        className={({ isActive }) =>
                                            `px-4 py-3 rounded-lg text-base font-medium ${
                                                isActive ? "text-brand bg-brand/10" : "text-ink-soft dark:text-slate-200 hover:bg-brand/5"
                                            }`
                                        }
                                        end
                                    >
                                        {l.label}
                                    </NavLink>
                                ))}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
