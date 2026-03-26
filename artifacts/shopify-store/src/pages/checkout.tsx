import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Lock, ArrowLeft, ChevronRight } from "lucide-react";
import { useGetCart, useCreateOrder } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQueryClient } from "@tanstack/react-query";

const checkoutSchema = z.object({
  customerEmail: z.string().email({ message: "Invalid email address" }),
  customerName: z.string().min(2, { message: "Name must be at least 2 characters" }),
  addressLine1: z.string().min(5, { message: "Address is required" }),
  city: z.string().min(2, { message: "City is required" }),
  state: z.string().min(2, { message: "State/Province is required" }),
  zip: z.string().min(3, { message: "ZIP/Postal code is required" }),
});

export default function Checkout() {
  const [, setLocation] = useLocation();
  const sessionId = getSessionId();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cart, isLoading: isCartLoading } = useGetCart({ sessionId });

  useEffect(() => {
    if (!isCartLoading && (!cart || cart.items.length === 0)) {
      setLocation('/cart');
    }
  }, [cart, isCartLoading, setLocation]);

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerEmail: "",
      customerName: "",
      addressLine1: "",
      city: "",
      state: "",
      zip: "",
    },
  });

  const { mutate: createOrder, isPending } = useCreateOrder({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
        setLocation(`/order/${data.id}`);
      },
      onError: () => {
        toast({
          title: "Order Failed",
          description: "There was a problem processing your order. Please try again.",
          variant: "destructive",
        });
      }
    }
  });

  const onSubmit = (values: z.infer<typeof checkoutSchema>) => {
    const shippingAddress = `${values.addressLine1}, ${values.city}, ${values.state} ${values.zip}`;
    
    createOrder({
      data: {
        sessionId,
        customerName: values.customerName,
        customerEmail: values.customerEmail,
        shippingAddress,
      }
    });
  };

  if (isCartLoading || !cart) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  const shipping = cart.subtotal > 150 ? 0 : 15;
  const tax = cart.subtotal * 0.08; // Example 8% tax
  const total = cart.subtotal + shipping + tax;

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Left Column - Form */}
      <div className="w-full md:w-[55%] lg:w-[60%] flex flex-col bg-background relative z-10 px-4 sm:px-8 lg:px-16 xl:px-24 pt-8 pb-16 order-2 md:order-1 border-r border-border">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <button onClick={() => window.history.back()} className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-xl tracking-tight">AURA</span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="text-primary font-medium">Information</span>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span>Shipping</span>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span>Payment</span>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 flex-1">
            
            {/* Contact Info */}
            <section>
              <h2 className="text-xl font-bold mb-4">Contact Information</h2>
              <FormField
                control={form.control}
                name="customerEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Email address" className="h-12" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Shipping Info */}
            <section>
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Full name" className="h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="addressLine1"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Address" className="h-12" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormControl>
                          <Input placeholder="City" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormControl>
                          <Input placeholder="State" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="zip"
                    render={({ field }) => (
                      <FormItem className="col-span-1">
                        <FormControl>
                          <Input placeholder="ZIP code" className="h-12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </section>

            {/* Payment (Mock) */}
            <section>
              <h2 className="text-xl font-bold mb-4">Payment</h2>
              <p className="text-sm text-muted-foreground mb-4">All transactions are secure and encrypted.</p>
              <div className="bg-muted/50 border border-border rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-3">
                <Lock className="w-8 h-8 text-muted-foreground" />
                <div>
                  <p className="font-medium">Test Mode</p>
                  <p className="text-sm text-muted-foreground">No actual payment is required to place this order.</p>
                </div>
              </div>
            </section>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-6 justify-between border-t border-border">
              <button 
                type="button" 
                onClick={() => setLocation('/cart')}
                className="text-sm text-primary hover:underline"
              >
                Return to cart
              </button>
              <Button type="submit" size="lg" className="w-full sm:w-auto h-14 px-8 text-base shadow-lg" disabled={isPending}>
                {isPending ? "Processing..." : "Place Order"}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {/* Right Column - Order Summary */}
      <div className="w-full md:w-[45%] lg:w-[40%] bg-muted/20 order-1 md:order-2 px-4 sm:px-8 lg:px-12 xl:px-16 py-8 md:py-16 md:sticky md:top-0 md:h-screen md:overflow-y-auto hidden md:block border-b md:border-b-0 border-border">
        <div className="flex flex-col gap-6">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-4 items-center">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-background border border-border">
                  <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                </div>
                <span className="absolute -top-2 -right-2 bg-foreground text-background text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.product.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.product.category}</p>
              </div>
              <p className="font-medium text-sm shrink-0">${(item.product.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}

          <div className="border-t border-border pt-6 mt-2 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-medium">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Taxes</span>
              <span className="font-medium">${tax.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-border pt-6 flex justify-between items-end">
            <span className="text-lg font-bold">Total</span>
            <div className="text-right">
              <span className="text-xs text-muted-foreground mr-2">USD</span>
              <span className="text-3xl font-display font-bold text-foreground">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
