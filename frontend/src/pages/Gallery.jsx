import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { api } from "@/lib/api";

export default function Gallery() {
    const [images, setImages] = useState([]);
    const [active, setActive] = useState(null);
    useEffect(() => { api.listGallery().then(setImages).catch(() => {}); }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="gallery-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Shop Gallery</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Inside Mana Mobile Hub</h1>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {images.map((g, i) => (
                    <button key={g.id} onClick={() => setActive(g)} className="block aspect-square overflow-hidden rounded-xl group relative" data-testid={`gallery-item-${i}`}>
                        <img src={g.url} alt={g.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                        {g.caption && (
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                <span className="text-white text-sm font-medium">{g.caption}</span>
                            </div>
                        )}
                    </button>
                ))}
            </div>

            <Dialog open={!!active} onOpenChange={() => setActive(null)}>
                <DialogContent className="max-w-3xl p-0 overflow-hidden bg-transparent border-0" data-testid="lightbox">
                    {active && (
                        <div className="relative">
                            <img src={active.url} alt={active.caption} className="w-full h-auto rounded-xl" />
                            {active.caption && <p className="text-white bg-ink/80 absolute bottom-0 left-0 right-0 p-3 text-center text-sm">{active.caption}</p>}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
