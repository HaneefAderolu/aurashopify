import { useRoute, Link } from "wouter";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useGetOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order/:id");
  const orderId = Number(params?.id);

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !!orderId }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-2xl font-bold mb-2">Order not found</h1>
          <p className="text-muted-foreground mb-6">We couldn't find the order you're looking for.</p>
          <Link href="/">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="flex flex-col items-center text-center mb-12">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-display font-bold mb-3">Thank you for your order!</h1>
          <p className="text-lg text-muted-foreground max-w-lg">
            We've received your order and will email you a confirmation with tracking details soon.
          </p>
        </div>

        <div className="bg-muted/30 rounded-3xl border border-border overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-border bg-background">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Order Number</p>
                <p className="font-semibold">#{order.id.toString().padStart(6, '0')}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Date</p>
                <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Total</p>
                <p className="font-semibold">${order.total.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">Status</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="font-bold text-lg mb-6">Order Details</h3>
            <div className="space-y-6">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-background border border-border shrink-0">
                    <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base line-clamp-1">{item.productName}</p>
                    <p className="text-sm text-muted-foreground mt-1">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium shrink-0">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-sm mb-2">Shipping Address</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                    {order.customerName}
                    <br />
                    {order.shippingAddress}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-2">Contact Information</h4>
                  <p className="text-sm text-muted-foreground">
                    {order.customerEmail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/shop">
            <Button size="lg" className="rounded-full px-8">
              Continue Shopping <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
