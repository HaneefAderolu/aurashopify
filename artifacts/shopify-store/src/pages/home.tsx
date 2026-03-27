import { Link } from "wouter";
import { ArrowRight, Star, Shield, Zap } from "lucide-react";
import { useListProducts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: featuredProducts, isLoading } = useListProducts({ 
    sort: 'popular',
    // We would normally pass a featured filter if supported by the backend 
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-muted/20">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero abstract background" 
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent mix-blend-multiply" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-background/50 backdrop-blur-md border border-white/20 text-sm font-medium mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            New Season. New Style.
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tighter text-foreground mb-6 max-w-4xl mx-auto leading-tight animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150 fill-mode-both">
            Dress with intention.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300 fill-mode-both">
            Premium shirts, trousers, and shoes — curated for the modern wardrobe. Quality that lasts, style that endures.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-500 fill-mode-both">
            <Link href="/shop">
              <Button size="lg" className="h-14 px-8 text-base rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                Shop the Collection
              </Button>
            </Link>
            <Link href="/shop?category=shoes">
              <Button variant="outline" size="lg" className="h-14 px-8 text-base rounded-full bg-background/50 backdrop-blur-sm border-border hover:bg-background/80">
                Explore Shoes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
            <div className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center mb-4">
                <Star className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">Premium Fabrics</h3>
              <p className="text-muted-foreground text-sm">Every garment crafted from carefully selected materials — cotton, linen, suede, and fine wool blends.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">Easy Returns</h3>
              <p className="text-muted-foreground text-sm">Not the right fit? Return any item within 30 days — no questions asked, free of charge.</p>
            </div>
            <div className="flex flex-col items-center p-6">
              <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">Fast Shipping</h3>
              <p className="text-muted-foreground text-sm">Complimentary express shipping on all orders over $100. Delivered in 2–4 business days worldwide.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Featured Selection</h2>
              <p className="text-muted-foreground">Handpicked favorites for the current season.</p>
            </div>
            <Link href="/shop" className="hidden sm:flex items-center font-medium text-primary hover:text-primary/80 transition-colors group">
              View All <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-xl aspect-[4/5] mb-4"></div>
                  <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts?.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          
          <div className="mt-10 sm:hidden">
            <Link href="/shop">
              <Button variant="outline" className="w-full">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
