import { useState } from "react";
import { useRoute } from "wouter";
import { Minus, Plus, ShoppingBag, Truck, ArrowLeft, Star } from "lucide-react";
import { useGetProduct, useAddToCart, useListProducts } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const productId = Number(params?.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: product, isLoading, error } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });

  const { data: relatedProducts } = useListProducts(
    { category: product?.category },
    { query: { enabled: !!product?.category } }
  );

  const { mutate: addToCart, isPending: isAdding } = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Added to cart",
          description: `${quantity}x ${product?.name} added to your cart.`,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not add item to cart. Please try again.",
          variant: "destructive"
        });
      }
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 flex justify-center">
          <div className="animate-pulse flex flex-col md:flex-row gap-12 w-full">
            <div className="w-full md:w-1/2 aspect-square bg-muted rounded-2xl"></div>
            <div className="w-full md:w-1/2 space-y-4 pt-8">
              <div className="h-8 bg-muted rounded w-3/4"></div>
              <div className="h-6 bg-muted rounded w-1/4"></div>
              <div className="h-32 bg-muted rounded w-full"></div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !product) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <Button onClick={() => window.history.back()} variant="outline">
            <ArrowLeft className="mr-2 w-4 h-4" /> Go Back
          </Button>
        </div>
      </Layout>
    );
  }

  const images = product.images?.length > 0 ? product.images : [product.imageUrl];
  const activeImg = selectedImage || images[0];

  const handleAdd = () => {
    addToCart({
      data: {
        sessionId: getSessionId(),
        productId: product.id,
        quantity
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          
          {/* Images Section */}
          <div className="w-full lg:w-1/2 flex flex-col-reverse md:flex-row gap-4">
            <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto no-scrollbar pb-2 md:pb-0">
              {images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden border-2 transition-colors ${activeImg === img ? 'border-primary' : 'border-transparent hover:border-primary/30'}`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-1 relative aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden bg-muted/20">
              <img src={activeImg} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Details Section */}
          <div className="w-full lg:w-1/2 flex flex-col pt-2 lg:pt-8">
            <div className="mb-2">
              <p className="text-sm font-medium text-muted-foreground tracking-wider uppercase">{product.category}</p>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1 bg-muted px-2 py-1 rounded-full text-sm font-medium">
                <Star className="w-4 h-4 fill-primary text-primary" />
                {product.rating.toFixed(1)} <span className="text-muted-foreground ml-1">({product.reviewCount})</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-semibold text-primary">${product.price.toFixed(2)}</span>
                {product.compareAtPrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${product.compareAtPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            <div className="prose prose-sm text-muted-foreground mb-8">
              <p>{product.description}</p>
            </div>

            <div className="space-y-6 mt-auto">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-border rounded-lg p-1 w-32">
                  <button 
                    className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="flex-1 text-center font-medium">{quantity}</span>
                  <button 
                    className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    onClick={() => setQuantity(Math.min(product.inventory, quantity + 1))}
                    disabled={quantity >= product.inventory}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">
                  {product.inventory > 0 ? `${product.inventory} in stock` : 'Out of stock'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="flex-1 h-14 text-base rounded-xl shadow-lg hover:shadow-xl transition-all"
                  onClick={handleAdd}
                  disabled={isAdding || product.inventory === 0}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  {isAdding ? "Adding..." : product.inventory === 0 ? "Sold Out" : "Add to Cart"}
                </Button>
              </div>

              <div className="bg-muted/50 rounded-xl p-4 flex items-start gap-4 mt-6">
                <div className="bg-background p-2 rounded-lg shrink-0">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Free Shipping</h4>
                  <p className="text-xs text-muted-foreground mt-1">Enjoy free standard shipping on all orders. Delivery typically takes 3-5 business days.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 1 && (
          <div className="mt-24 pt-12 border-t border-border">
            <h2 className="text-2xl font-display font-bold mb-8">You might also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts
                .filter(p => p.id !== product.id)
                .slice(0, 4)
                .map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
