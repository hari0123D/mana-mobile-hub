// Minimal CSV parser that handles quoted values, commas inside quotes, escaped quotes
export function parseCSV(text) {
    const rows = [];
    let row = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];
        if (inQuotes) {
            if (ch === '"' && next === '"') { cur += '"'; i++; }
            else if (ch === '"') { inQuotes = false; }
            else { cur += ch; }
        } else {
            if (ch === '"') { inQuotes = true; }
            else if (ch === ',') { row.push(cur); cur = ""; }
            else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ""; }
            else if (ch === '\r') { /* skip */ }
            else { cur += ch; }
        }
    }
    if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
    return rows.filter(r => r.length > 1 || (r.length === 1 && r[0].trim() !== ""));
}

// CSV columns expected for product upload
export const PRODUCT_CSV_HEADERS = ["name", "category", "price", "image", "description", "available", "is_new"];

export function buildProductsFromCSV(text) {
    const rows = parseCSV(text);
    if (rows.length < 2) throw new Error("CSV is empty or missing data rows");
    const headers = rows[0].map(h => h.trim().toLowerCase());
    const required = ["name", "category", "price", "image"];
    for (const r of required) {
        if (!headers.includes(r)) throw new Error(`Missing required column: ${r}`);
    }
    const idx = (k) => headers.indexOf(k);
    const products = [];
    for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        if (r.every(v => !v.trim())) continue;
        const get = (k) => (idx(k) >= 0 ? (r[idx(k)] || "").trim() : "");
        const price = parseFloat(get("price"));
        if (Number.isNaN(price)) throw new Error(`Row ${i + 1}: price is not a number`);
        products.push({
            name: get("name"),
            category: get("category"),
            price,
            image: get("image"),
            description: get("description") || "",
            available: get("available") ? !/^(false|no|0)$/i.test(get("available")) : true,
            is_new: get("is_new") ? /^(true|yes|1)$/i.test(get("is_new")) : false,
        });
    }
    return products;
}

export const PRODUCT_CSV_TEMPLATE = `name,category,price,image,description,available,is_new
Sample Product,Mobile Covers,299,https://example.com/image.jpg,A great product,true,true
Another One,Chargers,499,https://example.com/charger.jpg,Fast charging,true,false`;

export function downloadCSV(filename, content) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
