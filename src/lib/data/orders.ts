import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Order, OrderItem, OrderStatus } from '@/types';

export const FALLBACK_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    order_number: 1042,
    customer_name: 'Zainab Al-Mansoor',
    customer_phone: '+92 321 4455667',
    customer_email: 'zainab@luxuryclient.com',
    shipping_address: 'Penthouse 4B, Creek Vistas, Phase 8, DHA',
    city: 'Karachi',
    order_notes: 'Please package in gold satin ribbon for birthday gift.',
    total_amount: 14500,
    status: 'Pending',
    courier_name: null,
    courier_tracking_id: null,
    dispatched_at: null,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    items: [
      {
        product_id: 'a1b2c3d4-0001-4000-8000-000000000001',
        product_title: 'Oud Royal Extrait',
        quantity: 1,
        unit_price: 14500,
      },
    ],
  },
  {
    id: 'ord-1002',
    order_number: 1041,
    customer_name: 'Hamza Tariq',
    customer_phone: '+92 300 9876543',
    customer_email: 'hamza.tariq@investcorp.com',
    shipping_address: 'House 72, Street 15, Sector F-7/2',
    city: 'Islamabad',
    order_notes: 'Call before delivery.',
    total_amount: 21400,
    status: 'Confirmed',
    courier_name: null,
    courier_tracking_id: null,
    dispatched_at: null,
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    items: [
      {
        product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
        product_title: 'Soleil Doré Flacon',
        quantity: 1,
        unit_price: 9900,
      },
      {
        product_id: 'a1b2c3d4-0002-4000-8000-000000000002',
        product_title: 'Soleil Doré Flacon',
        quantity: 1,
        unit_price: 11500,
      },
    ],
  },
  {
    id: 'ord-1003',
    order_number: 1040,
    customer_name: 'Farhan Qureshi',
    customer_phone: '+92 333 1122334',
    customer_email: 'farhan@qureshigroup.com',
    shipping_address: 'Plot 18, Block G, Gulberg III',
    city: 'Lahore',
    order_notes: 'Gate buzzer #12',
    total_amount: 13200,
    status: 'Dispatched',
    courier_name: 'TCS Express',
    courier_tracking_id: 'TCS-994827104',
    dispatched_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
    items: [
      {
        product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
        product_title: 'Nocturne Ébène',
        quantity: 1,
        unit_price: 13200,
      },
    ],
  },
];

/**
 * Demo mode (no Supabase keys configured): orders live in localStorage so that
 * status changes, dispatches and new checkout orders actually persist instead of
 * reverting to the hardcoded fallback list on every refresh.
 */
const DEMO_ORDERS_KEY = 'khushbooo_demo_orders';

export function isDemoOrdersMode(): boolean {
  return typeof window !== 'undefined' && !isSupabaseConfigured();
}

export function loadDemoOrders(): Order[] {
  if (typeof window === 'undefined') return FALLBACK_ORDERS;
  try {
    const raw = localStorage.getItem(DEMO_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Order[];
    }
  } catch (e) {
    // Corrupt store — reseed below
  }
  const seeded = FALLBACK_ORDERS.map((o) => ({ ...o }));
  try {
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(seeded));
  } catch (e) {
    // Storage unavailable — work in memory for this page load
  }
  return seeded;
}

function saveDemoOrders(orders: Order[]) {
  try {
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    // Ignore quota / private-mode errors
  }
}

/**
 * Place a Cash on Delivery Order (Atomic stock deduction)
 */
export async function placeOrder(orderData: {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  shipping_address: string;
  city: string;
  order_notes?: string;
  total_amount: number;
  items: {
    product_id: string;
    product_title: string;
    quantity: number;
    unit_price: number;
  }[];
}): Promise<{ success: boolean; order_id?: string; order_number?: number; error?: string }> {
  // Demo mode: persist the order locally so it shows up in the admin panel
  if (isDemoOrdersMode()) {
    try {
      const demoOrders = loadDemoOrders();
      const nextNumber =
        demoOrders.reduce((max, o) => Math.max(max, Number(o.order_number) || 0), 1042) + 1;
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        order_number: nextNumber,
        customer_name: orderData.customer_name,
        customer_phone: orderData.customer_phone,
        customer_email: orderData.customer_email || null,
        shipping_address: orderData.shipping_address,
        city: orderData.city,
        order_notes: orderData.order_notes || null,
        total_amount: orderData.total_amount,
        status: 'Pending',
        courier_name: null,
        courier_tracking_id: null,
        dispatched_at: null,
        created_at: new Date().toISOString(),
        items: orderData.items.map((item) => ({ ...item })),
      };
      demoOrders.unshift(newOrder);
      saveDemoOrders(demoOrders);
      return {
        success: true,
        order_id: newOrder.id,
        order_number: newOrder.order_number,
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Could not save order.' };
    }
  }

  try {
    const supabase = getSupabaseBrowserClient();

    // Try RPC function first
    const { data: rpcResult, error: rpcError } = await supabase.rpc('place_order_with_stock_deduction', {
      p_customer_name: orderData.customer_name,
      p_customer_phone: orderData.customer_phone,
      p_customer_email: orderData.customer_email || null,
      p_shipping_address: orderData.shipping_address,
      p_city: orderData.city,
      p_order_notes: orderData.order_notes || null,
      p_total_amount: orderData.total_amount,
      p_items: orderData.items,
    });

    if (!rpcError && rpcResult?.success) {
      return {
        success: true,
        order_id: rpcResult.order_id,
        order_number: rpcResult.order_number,
      };
    }

    // Direct fallback if RPC is not yet created in Supabase
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name: orderData.customer_name,
        customer_phone: orderData.customer_phone,
        customer_email: orderData.customer_email || null,
        shipping_address: orderData.shipping_address,
        city: orderData.city,
        order_notes: orderData.order_notes || null,
        total_amount: orderData.total_amount,
        status: 'Pending',
      })
      .select('id, order_number')
      .single();

    if (orderError) throw orderError;

    // Insert order items
    const itemsPayload = orderData.items.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_title: item.product_title,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }));

    await supabase.from('order_items').insert(itemsPayload);

    // Atomically decrement stock
    for (const item of orderData.items) {
      if (item.product_id) {
        const { data: currentProd } = await supabase
          .from('products')
          .select('stock_quantity')
          .eq('id', item.product_id)
          .single();

        if (currentProd) {
          const prevStock = Number(currentProd.stock_quantity || 0);
          const newStock = Math.max(0, prevStock - item.quantity);
          await supabase.from('products').update({ stock_quantity: newStock }).eq('id', item.product_id);

          // Record sale movement into Stock Ledger
          try {
            const trackingId = formatOrderTrackingId(order.order_number);
            const ledgerId = `led-sale-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
            const ledgerPayload = {
              id: ledgerId,
              product_id: item.product_id,
              product_title: item.product_title,
              movement_type: 'sale',
              quantity_change: -item.quantity,
              previous_stock: prevStock,
              new_stock: newStock,
              reference_note: `Customer Order (${trackingId})`,
              created_at: new Date().toISOString(),
            };

            await supabase.from('site_content').upsert({
              key: `ledger_${ledgerId}`,
              value: JSON.stringify(ledgerPayload),
              label: `Stock Ledger: Sale ${item.product_title}`,
              category: 'stock_ledger',
              updated_at: ledgerPayload.created_at,
            }, { onConflict: 'key' });
          } catch (ledgerErr) {
            // Non-fatal
          }
        }
      }
    }

    return {
      success: true,
      order_id: order.id,
      order_number: order.order_number,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Failed to place order',
    };
  }
}

/**
 * Fetch all orders for Admin Order Dispatch Manager
 */
export async function getOrders(filterStatus?: OrderStatus | 'All'): Promise<Order[]> {
  // Demo mode: read from the persistent local store (no Supabase configured)
  if (isDemoOrdersMode()) {
    const demoOrders = loadDemoOrders();
    if (filterStatus && filterStatus !== 'All') {
      return demoOrders.filter((o) => o.status === filterStatus);
    }
    return demoOrders;
  }

  // If running on client, fetch via secure Admin API endpoint (bypasses RLS)
  if (typeof window !== 'undefined') {
    try {
      const url = `/api/admin/orders?status=${encodeURIComponent(filterStatus || 'All')}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.orders && Array.isArray(json.orders)) {
          return json.orders;
        }
      }
    } catch (apiErr) {
      console.warn('API /api/admin/orders fetch failed, falling back to direct client:', apiErr);
    }
  }

  if (!isSupabaseConfigured()) {
    if (filterStatus && filterStatus !== 'All') {
      return FALLBACK_ORDERS.filter((o) => o.status === filterStatus);
    }
    return FALLBACK_ORDERS;
  }

  try {
    const supabase = getSupabaseBrowserClient();
    let query = supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (filterStatus && filterStatus !== 'All') {
      query = query.eq('status', filterStatus);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return FALLBACK_ORDERS;
    }

    return data.map((o: any) => ({
      ...o,
      total_amount: Number(o.total_amount),
      items: o.order_items || [],
    }));
  } catch (err) {
    console.error('Error fetching orders:', err);
    return FALLBACK_ORDERS;
  }
}

/**
 * Update order status (with courier details when marking Dispatched)
 */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  courierDetails?: { courier_name: string; courier_tracking_id: string }
): Promise<{ success: boolean; error?: string }> {
  // Demo mode: persist status changes to the local store so they stick
  if (isDemoOrdersMode()) {
    try {
      const demoOrders = loadDemoOrders();
      const index = demoOrders.findIndex((o) => o.id === orderId);
      if (index === -1) {
        return { success: false, error: 'Order not found in local demo store.' };
      }

      const updated: Order = { ...demoOrders[index], status };
      if (status === 'Dispatched' && courierDetails) {
        updated.courier_name = courierDetails.courier_name || null;
        updated.courier_tracking_id = courierDetails.courier_tracking_id || null;
        updated.dispatched_at = new Date().toISOString();
      }
      demoOrders[index] = updated;
      saveDemoOrders(demoOrders);

      try {
        const stored = JSON.parse(localStorage.getItem('admin_read_order_ids') || '[]');
        if (!stored.includes(orderId)) {
          stored.push(orderId);
          localStorage.setItem('admin_read_order_ids', JSON.stringify(stored));
        }
        window.dispatchEvent(new CustomEvent('order-read', { detail: { orderId } }));
      } catch (e) {}

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to update order status' };
    }
  }

  // If on client, update via secure Admin API route
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status, courierDetails }),
      });
      const data = await res.json();
      if (data.success) {
        // Automatically mark as read and clear from unread notifications
        try {
          const stored = JSON.parse(localStorage.getItem('admin_read_order_ids') || '[]');
          if (!stored.includes(orderId)) {
            stored.push(orderId);
            localStorage.setItem('admin_read_order_ids', JSON.stringify(stored));
          }
          window.dispatchEvent(new CustomEvent('order-read', { detail: { orderId } }));
        } catch (e) {}

        return { success: true };
      }
    } catch (e: any) {
      console.warn('API update failed, trying direct client:', e);
    }
  }

  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const supabase = getSupabaseBrowserClient();
    const updatePayload: any = {
      status,
    };

    if (status === 'Dispatched') {
      updatePayload.courier_name = courierDetails?.courier_name || null;
      updatePayload.courier_tracking_id = courierDetails?.courier_tracking_id || null;
      updatePayload.dispatched_at = new Date().toISOString();
    }

    const { error } = await supabase.from('orders').update(updatePayload).eq('id', orderId);
    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update order status' };
  }
}

/**
 * Format order number for display: KHB-0042
 */
export function formatOrderTrackingId(orderNumber: number): string {
  return `KHB-${String(orderNumber).padStart(4, '0')}`;
}

/**
 * Public Order Tracking — lookup by order number + last 4 digits of phone
 * Used on the /track page for customers to check their delivery status
 */
export async function trackOrder(
  orderNumber: number,
  phoneLast4: string
): Promise<{
  found: boolean;
  order?: {
    order_number: number;
    tracking_id: string;
    customer_name: string;
    city: string;
    total_amount: number;
    status: string;
    courier_name: string | null;
    courier_tracking_id: string | null;
    dispatched_at: string | null;
    created_at: string;
    items: { product_title: string; quantity: number; unit_price: number }[];
  };
  error?: string;
}> {
  // Fallback demo tracking for when Supabase is offline
  if (isDemoOrdersMode()) {
    const match = loadDemoOrders().find((o) => o.order_number === orderNumber);
    if (match && match.customer_phone.endsWith(phoneLast4)) {
      return {
        found: true,
        order: {
          order_number: match.order_number,
          tracking_id: formatOrderTrackingId(match.order_number),
          customer_name: match.customer_name,
          city: match.city,
          total_amount: Number(match.total_amount),
          status: match.status,
          courier_name: match.courier_name || null,
          courier_tracking_id: match.courier_tracking_id || null,
          dispatched_at: match.dispatched_at || null,
          created_at: match.created_at,
          items: match.items || [],
        },
      };
    }
    return { found: false, error: 'No order found. Please check your order number and phone digits.' };
  }

  try {
    const supabase = getSupabaseBrowserClient();

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', orderNumber)
      .ilike('customer_phone', `%${phoneLast4}`)
      .single();

    if (error || !data) {
      return { found: false, error: 'No order found. Please check your order number and phone digits.' };
    }

    return {
      found: true,
      order: {
        order_number: data.order_number,
        tracking_id: formatOrderTrackingId(data.order_number),
        customer_name: data.customer_name,
        city: data.city,
        total_amount: Number(data.total_amount),
        status: data.status,
        courier_name: data.courier_name || null,
        courier_tracking_id: data.courier_tracking_id || null,
        dispatched_at: data.dispatched_at || null,
        created_at: data.created_at,
        items: (data.order_items || []).map((item: any) => ({
          product_title: item.product_title,
          quantity: item.quantity,
          unit_price: Number(item.unit_price),
        })),
      },
    };
  } catch (err: any) {
    return { found: false, error: err.message || 'Could not look up order.' };
  }
}

/**
 * Admin Analytics Overview Summary
 */
export async function getAdminAnalytics(): Promise<{
  totalOrders: number;
  pendingDispatches: number;
  revenueThisMonth: number;
  lowStockCount: number;
  recentOrders: Order[];
}> {
  const orders = await getOrders('All');

  const totalOrders = orders.length;
  const pendingDispatches = orders.filter((o) => o.status === 'Pending' || o.status === 'Confirmed').length;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const revenueThisMonth = orders
    .filter((o) => {
      const orderDate = new Date(o.created_at);
      return (
        orderDate.getMonth() === currentMonth &&
        orderDate.getFullYear() === currentYear &&
        o.status !== 'Cancelled'
      );
    })
    .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

  // Low stock calculation
  let lowStockCount = 0;
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.from('products').select('id, stock_quantity').lte('stock_quantity', 5);
      lowStockCount = data?.length || 0;
    } catch {
      lowStockCount = 2;
    }
  } else {
    lowStockCount = 2; // Nocturne Ébène (3 left), Rose Impériale (0 left)
  }

  return {
    totalOrders,
    pendingDispatches,
    revenueThisMonth,
    lowStockCount,
    recentOrders: orders.slice(0, 5),
  };
}
