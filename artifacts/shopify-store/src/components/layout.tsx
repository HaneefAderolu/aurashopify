import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, User, Search, X } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const sessionId = getSessionId();
  
  const { data: cart } = useGetCart({ sessionId }, {
    query: {
      enabled: !!sessionId,
      staleTime: 1000 * 60,
    }
  });

  const cartItemCount = cart?.itemCount || 0;

  const NavLinks = () => (
    <>
      <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}>Home</Link>
      <Link href="/shop" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/shop' ? 'text-primary' : 'text-muted-foreground'}`}>Shop</Link>
      <Link href="/admin" className={`text-sm font-medium transition-colors hover:text-primary ${location.startsWith('/admin') ? 'text-primary' : 'text-muted-foreground'}`}>Admin</Link>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full glass-panel">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden mr-2">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                  <nav className="flex flex-col gap-4 mt-8">
                    <NavLinks />
                  </nav>
                </SheetContent>
              </Sheet>
              <Link href="/" className="font-display font-bold text-xl tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <span>AURA</span>
              </Link>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <NavLinks />
            </nav>

            <div className="flex items-center gap-2 sm:gap-4">
              <Button variant="ghost" size="icon" className="hidden sm:flex">
                <Search className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="hidden sm:flex">
                <User className="h-5 w-5" />
              </Button>
              <Link href="/cart" className="relative group">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  {cartItemCount > 0 && (
                    <span className="absolute top-1 right-1 -translate-y-1/2 translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-white border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <span className="font-display font-bold text-xl tracking-tight flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-primary text-primary-foreground rounded flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                AURA
              </span>
              <p className="text-muted-foreground text-sm max-w-xs">
                Premium lifestyle essentials curated for the modern individual. Designed with purpose, built to last.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-4 uppercase tracking-wider">Shop</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><Link href="/shop" className="hover:text-primary transition-colors">All Products</Link></li>
                <li><Link href="/shop?category=new" className="hover:text-primary transition-colors">New Arrivals</Link></li>
                <li><Link href="/shop?category=featured" className="hover:text-primary transition-colors">Featured</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-4 uppercase tracking-wider">Support</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Shipping</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Returns</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Aura Store. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary text-xs transition-colors">Terms</a>
              <a href="#" className="text-muted-foreground hover:text-primary text-xs transition-colors">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
