import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useGetCart, useUpdateCartItem, useRemoveFromCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function Cart() {
  const [, setLocation] = useLocation();
  const sessionId = getSessionId();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId }
  });

  const { mutate: updateItem } = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/cart'] })
    }
  });

  const { mutate: removeItem } = useRemoveFromCart({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/cart'] })
    }
  });

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItem({ itemId, data: { quantity: newQuantity } });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  const isEmpty = !cart?.items || cart.items.length === 0;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-display font-bold mb-10">Your Cart</h1>

        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-muted/20 rounded-3xl border border-dashed border-border text-center">
            <img 
              src={`${import.meta.env.BASE_URL}images/empty-cart.png`} 
              alt="Empty Cart" 
              className="w-48 h-48 object-contain mb-8 opacity-80 mix-blend-multiply"
            />
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8 max-w-md">Looks like you haven't added anything to your cart yet. Discover our premium collection and find something you love.</p>
            <Link href="/shop">
              <Button size="lg" className="h-12 px-8 rounded-full">
                Start Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Cart Items */}
            <div className="flex-1 space-y-6">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-4 sm:gap-6 py-6 border-b border-border last:border-0">
                  <Link href={`/product/${item.product.id}`} className="shrink-0">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-muted">
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                  </Link>
                  
                  <div className="flex flex-col flex-1 py-1">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <Link href={`/product/${item.product.id}`} className="font-medium text-base sm:text-lg hover:text-primary transition-colors line-clamp-2">
                          {item.product.name}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-1">{item.product.category}</p>
                      </div>
                      <p className="font-semibold text-lg shrink-0">${(item.product.price * item.quantity).toFixed(2)}</p>
                    </div>

                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-border rounded-lg p-1 w-28 bg-background">
                        <button 
                          className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="flex-1 text-center text-sm font-medium">{item.quantity}</span>
                        <button 
                          className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem({ itemId: item.id })}
                        className="text-muted-foreground hover:text-destructive flex items-center text-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="w-full lg:w-96 shrink-0">
              <div className="bg-muted/30 rounded-3xl p-6 sm:p-8 sticky top-24 border border-border">
                <h3 className="text-xl font-bold mb-6">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({cart.itemCount} items)</span>
                    <span className="text-foreground">${cart.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-foreground">Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Taxes</span>
                    <span className="text-foreground">Calculated at checkout</span>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-border mb-8">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-lg font-bold">Estimated Total</span>
                    <span className="text-2xl font-bold text-primary">${cart.subtotal.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Taxes, discounts and shipping calculated at checkout.</p>
                </div>
                
                <Button 
                  size="lg" 
                  className="w-full h-14 text-base rounded-xl shadow-lg hover:shadow-xl transition-all group"
                  onClick={() => setLocation('/checkout')}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Proceed to Checkout
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>

                <div className="mt-6 flex items-center justify-center gap-4 text-muted-foreground opacity-60">
                  <svg className="h-6" viewBox="0 0 38 24" xmlns="http://www.w3.org/2000/svg" role="img" width="38" height="24" aria-labelledby="pi-visa"><title id="pi-visa">Visa</title><path opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z"></path><path fill="#fff" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32"></path><path d="M28.3 10.1H28c-.4 1-.7 1.5-1 3h1.9c-.3-1.5-.3-2.2-.6-3zm2.9 5.9h-1.7c-.1 0-.1 0-.2-.1l-.2-.9-.1-.2h-2.4c-.1 0-.2 0-.2.2l-.3.9c0 .1-.1.1-.3.1h-1.9c-.1 0-.1-.1-.1-.2l2.2-7.3c0-.1.1-.1.2-.1h1.7c.1 0 .1.1.2.2l2.7 7.3c0 .1-.1.2-.2.2zm-8.9-6h-1.4c-.1 0-.1.1-.1.2l-2.7 7.2c0 .1.1.2.2.2h1.5c.1 0 .1 0 .1-.1l.7-2.3c.1-.1.1-.1.2-.1h3c.1 0 .1 0 .1.1l.6 2.3c0 .1.1.1.2.1h1.5c.1 0 .2-.1.1-.2l-2.7-7.2c0-.1-.1-.2-.2-.2zm-5.4 6h-1.4c-.1 0-.1.1-.1.2l-2.7 7.2c0 .1.1.2.2.2h1.5c.1 0 .1 0 .1-.1l.7-2.3c.1-.1.1-.1.2-.1h3c.1 0 .1 0 .1.1l.6 2.3c0 .1.1.1.2.1h1.5c.1 0 .2-.1.1-.2l-2.7-7.2c0-.1-.1-.2-.2-.2zM12.9 10.1h-.3c-.4 1-.7 1.5-1 3h1.9c-.3-1.5-.3-2.2-.6-3z"></path></svg>
                  <svg className="h-6" viewBox="0 0 38 24" xmlns="http://www.w3.org/2000/svg" role="img" width="38" height="24" aria-labelledby="pi-master"><title id="pi-master">Mastercard</title><path opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z"></path><path fill="#fff" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32"></path><circle fill="#EB001B" cx="15" cy="12" r="7"></circle><circle fill="#F79E1B" cx="23" cy="12" r="7"></circle><path fill="#FF5F00" d="M22 12c0-2.4-1.2-4.5-3-5.7-1.8 1.3-3 3.4-3 5.7s1.2 4.5 3 5.7c1.8-1.2 3-3.3 3-5.7z"></path></svg>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
