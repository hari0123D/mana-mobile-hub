import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import RepairQuote from "@/pages/RepairQuote";
import CustomOrders from "@/pages/CustomOrders";
import SellMobile from "@/pages/SellMobile";
import Offers from "@/pages/Offers";
import Gallery from "@/pages/Gallery";
import Reviews from "@/pages/Reviews";
import Contact from "@/pages/Contact";
import Admin from "@/pages/Admin";

function App() {
    return (
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
            <BrowserRouter>
                <div className="App flex flex-col min-h-screen">
                    <Navbar />
                    <main className="flex-1">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/products" element={<Products />} />
                            <Route path="/repair-quote" element={<RepairQuote />} />
                            <Route path="/custom-orders" element={<CustomOrders />} />
                            <Route path="/sell-mobile" element={<SellMobile />} />
                            <Route path="/offers" element={<Offers />} />
                            <Route path="/gallery" element={<Gallery />} />
                            <Route path="/reviews" element={<Reviews />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/admin" element={<Admin />} />
                        </Routes>
                    </main>
                    <Footer />
                    <FloatingActions />
                    <Toaster position="top-right" richColors />
                </div>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
