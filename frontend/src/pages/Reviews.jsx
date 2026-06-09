import { useEffect, useState } from "react";
import { Star, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [form, setForm] = useState({ name: "", rating: 5, text: "" });
    const load = () => api.listReviews().then(setReviews).catch(() => {});
    useEffect(() => { load(); }, []);

    const submit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.text) { toast.error("Please add name and review"); return; }
        try {
            await api.createReview(form);
            toast.success("Thanks for your review!");
            setForm({ name: "", rating: 5, text: "" });
            load();
        } catch { toast.error("Could not submit. Try again."); }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="reviews-page">
            <div className="text-center mb-10">
                <span className="text-xs uppercase tracking-[0.2em] text-brand font-semibold">Loved by Locals</span>
                <h1 className="font-heading font-bold text-4xl sm:text-5xl mt-2">Customer Reviews</h1>
                <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="inline-block mt-4" data-testid="google-review-btn">
                    <Button className="bg-brand hover:bg-brand-dark text-white rounded-full">Review Us On Google</Button>
                </a>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-10">
                {reviews.map((r, i) => (
                    <div key={r.id} className="bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 card-hover" data-testid={`review-card-${i}`}>
                        <div className="flex gap-0.5 text-accent-yellow">
                            {Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="w-4 h-4 fill-current" />)}
                        </div>
                        <p className="mt-3 text-sm text-ink-soft dark:text-slate-300">&ldquo;{r.text}&rdquo;</p>
                        <div className="mt-4 flex items-center justify-between">
                            <span className="font-heading font-semibold">{r.name}</span>
                            <span className="text-xs text-ink-soft/70">{new Date(r.date).toLocaleDateString()}</span>
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={submit} className="max-w-2xl mx-auto bg-card rounded-2xl p-6 border border-black/5 dark:border-white/5 space-y-4" data-testid="review-form">
                <h2 className="font-heading font-bold text-2xl flex items-center gap-2"><MessageCircle className="w-6 h-6 text-brand" /> Share your experience</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="rname">Your Name</Label>
                        <Input id="rname" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="h-11" data-testid="review-name" />
                    </div>
                    <div>
                        <Label>Rating</Label>
                        <div className="flex gap-1 mt-2" data-testid="review-rating">
                            {[1, 2, 3, 4, 5].map(n => (
                                <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} className={`p-1 ${n <= form.rating ? "text-accent-yellow" : "text-ink-soft/40"}`}>
                                    <Star className="w-7 h-7 fill-current" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div>
                    <Label htmlFor="rtext">Review</Label>
                    <Textarea id="rtext" value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} rows={4} data-testid="review-text" />
                </div>
                <Button type="submit" className="w-full h-12 bg-brand hover:bg-brand-dark text-white rounded-full" data-testid="review-submit">Post Review</Button>
            </form>
        </div>
    );
}
