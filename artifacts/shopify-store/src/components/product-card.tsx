import { Link } from "wouter";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] mb-4 overflow-hidden rounded-xl bg-muted/30">
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        {product.compareAtPrice && (
          <div className="absolute top-3 left-3 bg-white text-primary px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded">
            Sale
          </div>
        )}
        {product.inventory === 0 && (
          <div className="absolute top-3 right-3 bg-black/80 text-white px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded backdrop-blur-sm">
            Sold Out
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-base text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-semibold text-primary">${product.price.toFixed(2)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
