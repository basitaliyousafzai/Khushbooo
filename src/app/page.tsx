import { getSiteContentServer } from '@/lib/data/site-content';
import { getProductsServer } from '@/lib/data/products';
import { Storefront } from '@/components/storefront/Storefront';

// Ensure live storefront updates immediately whenever admin changes prices, products, or content
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  // Fetch dynamic content and products from Supabase
  const [content, products] = await Promise.all([
    getSiteContentServer(),
    getProductsServer(),
  ]);

  return (
    <div suppressHydrationWarning className="min-h-screen w-full overflow-x-hidden">
      {/* RoyalScents-template storefront, branded & powered by admin data */}
      <Storefront content={content} products={products} />
    </div>
  );
}
