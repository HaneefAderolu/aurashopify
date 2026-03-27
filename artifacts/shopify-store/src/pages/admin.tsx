import { useState } from "react";
import { Layout } from "@/components/layout";
import { Plus, Edit, Trash2, PackageSearch, ImageIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useListProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Product } from "@workspace/api-client-react/src/generated/api.schemas";

const CATEGORIES = ["Shirts", "Trousers", "Shoes"];

const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().min(10, "Description is required"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  compareAtPrice: z.coerce.number().nullable().optional(),
  imageUrl: z.string().url("Must be a valid image URL"),
  category: z.string().min(1, "Category is required"),
  inventory: z.coerce.number().min(0, "Inventory cannot be negative"),
  featured: z.boolean().default(false),
});

export default function Admin() {
  const { data: products, isLoading } = useListProducts();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      compareAtPrice: null,
      imageUrl: "",
      category: "",
      inventory: 0,
      featured: false,
    },
  });

  const watchedImageUrl = form.watch("imageUrl");

  const { mutate: createProduct, isPending: isCreating } = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created successfully!" });
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        setIsDialogOpen(false);
        form.reset();
      },
      onError: () => {
        toast({ title: "Failed to create product", variant: "destructive" });
      }
    }
  });

  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product updated successfully!" });
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        setIsDialogOpen(false);
        setEditingProduct(null);
        form.reset();
      },
      onError: () => {
        toast({ title: "Failed to update product", variant: "destructive" });
      }
    }
  });

  const { mutate: deleteProduct } = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product deleted" });
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      }
    }
  });

  const onSubmit = (values: z.infer<typeof productSchema>) => {
    if (editingProduct) {
      updateProduct({ id: editingProduct.id, data: values });
    } else {
      createProduct({ data: values });
    }
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    form.reset({
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      imageUrl: product.imageUrl,
      category: product.category,
      inventory: product.inventory,
      featured: product.featured,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct({ id });
    }
  };

  const counts = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = products?.filter(p => p.category === cat).length ?? 0;
    return acc;
  }, {});

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <PackageSearch className="w-8 h-8 text-primary" />
              Product Manager
            </h1>
            <p className="text-muted-foreground mt-1">Add, edit, and remove products from your store.</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) { setEditingProduct(null); form.reset(); }
          }}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-xl shadow-md">
                <Plus className="w-5 h-5 mr-2" /> Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[640px] max-h-[92vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
              </DialogHeader>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">

                  {/* Image Preview */}
                  <div className="rounded-xl border border-dashed border-border bg-muted/30 overflow-hidden h-48 flex items-center justify-center relative">
                    {watchedImageUrl ? (
                      <img
                        src={watchedImageUrl}
                        alt="Product preview"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="text-center text-muted-foreground">
                        <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                        <p className="text-sm">Image preview appears here</p>
                      </div>
                    )}
                  </div>

                  <FormField control={form.control} name="imageUrl" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://images.unsplash.com/photo-...?w=600&q=80" {...field} />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">Paste any image URL. Use <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="underline text-primary">Unsplash.com</a> for free fashion photos — right-click the image → "Copy image address".</p>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Product Name</FormLabel>
                        <FormControl><Input placeholder="e.g. Classic White Oxford Shirt" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="category" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CATEGORIES.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="inventory" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stock / Inventory</FormLabel>
                        <FormControl><Input type="number" min={0} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price ($)</FormLabel>
                        <FormControl><Input type="number" step="0.01" min={0} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="compareAtPrice" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Original Price ($) <span className="text-muted-foreground font-normal">— optional</span></FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Leave blank if no sale"
                            value={field.value ?? ''}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Description</FormLabel>
                        <FormControl><Textarea rows={4} placeholder="Describe the product materials, fit, and features..." {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="featured" render={({ field }) => (
                      <FormItem className="col-span-2 flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Featured on Home Page</FormLabel>
                          <p className="text-sm text-muted-foreground">Show this product in the featured section on the home page.</p>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={isCreating || isUpdating}>
                      {isCreating || isUpdating ? "Saving..." : editingProduct ? "Save Changes" : "Add Product"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-primary">{products?.length ?? 0}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Products</p>
          </div>
          {CATEGORIES.map(cat => (
            <div key={cat} className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-3xl font-bold">{counts[cat]}</p>
              <p className="text-sm text-muted-foreground mt-1">{cat}</p>
            </div>
          ))}
        </div>

        {/* Product Table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold text-muted-foreground">Product</th>
                  <th className="px-6 py-4 font-semibold text-muted-foreground">Category</th>
                  <th className="px-6 py-4 font-semibold text-muted-foreground">Price</th>
                  <th className="px-6 py-4 font-semibold text-muted-foreground">In Stock</th>
                  <th className="px-6 py-4 font-semibold text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : products?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center text-muted-foreground">
                      No products yet. Hit "Add Product" to get started.
                    </td>
                  </tr>
                ) : (
                  products?.map((product) => (
                    <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg border border-border overflow-hidden bg-muted shrink-0">
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-medium line-clamp-1">{product.name}</p>
                            {product.featured && (
                              <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] bg-primary/10 text-primary font-bold">Featured</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <span className="font-semibold">${product.price.toFixed(2)}</span>
                          {product.compareAtPrice && (
                            <span className="ml-2 text-xs line-through text-muted-foreground">${product.compareAtPrice.toFixed(2)}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${product.inventory > 10 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : product.inventory > 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                          {product.inventory} in stock
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => openEdit(product)}>
                            <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Tip: For product photos, visit <a href="https://unsplash.com/s/photos/fashion" target="_blank" rel="noreferrer" className="underline text-primary">unsplash.com/s/photos/fashion</a>, open any image, right-click → Copy image address, then paste it in the Image URL field above.
        </p>
      </div>
    </Layout>
  );
}
