import { useState } from "react";
import { useSearch } from "wouter";
import { Filter, SlidersHorizontal } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Shop() {
  const [searchParams] = useSearch();
  const initialCategory = new URLSearchParams(searchParams).get('category') || undefined;
  
  const [category, setCategory] = useState<string | undefined>(initialCategory);
  const [sort, setSort] = useState<string>('newest');
  const [search, setSearch] = useState<string>('');

  const { data: products, isLoading: isLoadingProducts } = useListProducts({
    category,
    search: search || undefined,
    sort: sort as any
  });

  const { data: categories } = useListCategories();

  const SidebarContent = () => (
    <div className="space-y-8">
      <div>
        <h3 className="font-semibold mb-4">Categories</h3>
        <div className="space-y-2">
          <button 
            onClick={() => setCategory(undefined)}
            className={`block w-full text-left text-sm ${!category ? 'font-medium text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            All Products
          </button>
          {categories?.map((cat) => (
            <button 
              key={cat.id}
              onClick={() => setCategory(cat.slug)}
              className={`block w-full text-left text-sm ${category === cat.slug ? 'font-medium text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {cat.name} <span className="text-muted-foreground/60 ml-1">({cat.productCount})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
          
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="sticky top-24">
              <SidebarContent />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-display font-bold">
                  {category ? categories?.find(c => c.slug === category)?.name || 'Products' : 'All Products'}
                </h1>
                <p className="text-muted-foreground mt-1">
                  {products?.length || 0} items
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* Mobile Filter */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="md:hidden w-full sm:w-auto">
                      <Filter className="w-4 h-4 mr-2" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader className="mb-6">
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <SidebarContent />
                  </SheetContent>
                </Sheet>

                <div className="relative flex-1 sm:w-64">
                  <Input 
                    placeholder="Search products..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-4 pr-10"
                  />
                  <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>

                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-[140px] hidden sm:flex">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="popular">Popular</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-muted rounded-xl aspect-[4/5] mb-4"></div>
                    <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            ) : products?.length === 0 ? (
              <div className="py-20 text-center bg-muted/20 rounded-2xl border border-dashed border-border">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <SearchIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-medium mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6">We couldn't find anything matching your current filters.</p>
                <Button onClick={() => { setCategory(undefined); setSearch(''); }}>
                  Clear all filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {products?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}
