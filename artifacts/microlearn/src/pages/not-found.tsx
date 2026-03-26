import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-6">
      <AlertCircle className="h-24 w-24 text-destructive mb-6" />
      <h1 className="text-4xl font-display font-bold mb-4">404 - Lost in the Matrix</h1>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        The knowledge node you are looking for doesn't exist in our current dimension.
      </p>
      <Link href="/">
        <Button size="lg" className="rounded-full px-8">
          Return to Feed
        </Button>
      </Link>
    </div>
  );
}
