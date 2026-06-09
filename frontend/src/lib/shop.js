export const SHOP = {
    name: "Mana Mobile Hub",
    phone: "7671843340",
    phoneIntl: "917671843340",
    hours: "9:00 AM - 9:00 PM",
    tagline: "Your One Stop Mobile Accessories & Repair Shop",
    // Replace with your real Google Maps embed src
    mapsEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3826.0!2d78.4867!3d17.3850!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDIzJzA2LjAiTiA3OMKwMjknMTIuMSJF!5e0!3m2!1sen!2sin!4v1700000000000",
    mapsLink: "https://maps.google.com/?q=Mana+Mobile+Hub",
};

export const buildWhatsAppUrl = (message) => {
    const text = encodeURIComponent(message);
    return `https://wa.me/${SHOP.phoneIntl}?text=${text}`;
};

export const openWhatsApp = (message = "Hello Mana Mobile Hub, I would like to inquire.") => {
    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
};

export const callShop = () => {
    window.location.href = `tel:+${SHOP.phoneIntl}`;
};
