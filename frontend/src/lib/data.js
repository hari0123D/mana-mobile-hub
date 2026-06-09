import {
    Smartphone, Shield, Cable, Headphones, Speaker, Watch, Battery,
    Layers, Phone, Image as ImageIcon, Wrench, Zap, Sparkles,
} from "lucide-react";

export const CATEGORIES = [
    { name: "Mobile Covers", icon: Smartphone, image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600" },
    { name: "Tempered Glass", icon: Shield, image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600" },
    { name: "Chargers", icon: Zap, image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600" },
    { name: "Data Cables", icon: Cable, image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600" },
    { name: "Earphones", icon: Headphones, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600" },
    { name: "Neckbands", icon: Headphones, image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600" },
    { name: "Bluetooth Speakers", icon: Speaker, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600" },
    { name: "Smart Watches", icon: Watch, image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600" },
    { name: "Power Banks", icon: Battery, image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600" },
    { name: "Mobile Skins", icon: Layers, image: "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600" },
    { name: "Keypad Mobiles", icon: Phone, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600" },
    { name: "Custom Mobile Covers", icon: ImageIcon, image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600" },
];

export const WHY_CHOOSE_US = [
    { title: "Quality Products", desc: "Only genuine, tested accessories that last.", icon: Sparkles },
    { title: "Affordable Prices", desc: "Best local rates with combo deals daily.", icon: Zap },
    { title: "Latest Accessories", desc: "Fresh stock arriving every week.", icon: Smartphone },
    { title: "Fast Mobile Repair", desc: "Most repairs completed same day.", icon: Wrench },
    { title: "Friendly Service", desc: "We speak your language and care about you.", icon: Headphones },
    { title: "Trusted Local Shop", desc: "Loved by hundreds of customers nearby.", icon: Shield },
];

export const REPAIR_SERVICES = [
    "Display Replacement", "Touch Issues", "Battery Replacement",
    "Charging Problems", "Speaker Repair", "Mic Repair",
    "Camera Repair", "Software Issues", "Water Damage",
    "Back Panel Replacement",
];

export const SKIN_OPTIONS = [
    "God Images", "Family Photos", "Kids Photos",
    "Celebrity Images", "Anime Designs", "Car Designs", "Custom Design",
];

export const FAQS = [
    { q: "Do you repair mobiles?", a: "Yes, we repair all major brands — display, battery, charging port, speaker, software issues and more." },
    { q: "Do you install tempered glass?", a: "Yes, free installation with every tempered glass purchase from our shop." },
    { q: "Do you sell keypad mobiles?", a: "Yes, we stock reliable dual-SIM keypad phones from popular brands." },
    { q: "Do you accept UPI?", a: "Yes, we accept all UPI apps — Google Pay, PhonePe, Paytm, plus cash and cards." },
    { q: "What are your timings?", a: "We are open every day from 9:00 AM to 9:00 PM." },
    { q: "Do you provide custom skins?", a: "Yes! Bring your photo or design idea and we'll print custom mobile skins and covers." },
];
