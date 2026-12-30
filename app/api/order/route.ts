import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

// Er is bewust géén POST meer: die maakte zonder betaling of login bestellingen
// aan én mailde de winkel. Bestellen loopt via /checkout, waar Stripe de
// betaling bevestigt voordat de order doorgaat.

/**
 * GET /api/order
 * Get order by ID (query param) - only returns limited public fields
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const orderId = searchParams.get('id');

  if (!orderId) {
    return NextResponse.json(
      { success: false, error: 'Order ID is required' },
      { status: 400 }
    );
  }

  // Validate order ID format to prevent enumeration
  if (!/^WNB-[A-Z0-9]+-[A-Z0-9]+$/i.test(orderId)) {
    return NextResponse.json(
      { success: false, error: 'Invalid order ID format' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('orders')
    .select('id, status, total, pickup_time, created_at, items')
    .eq('id', orderId)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { success: false, error: 'Order not found' },
      { status: 404 }
    );
  }

  // Only return non-sensitive fields (no customer PII)
  return NextResponse.json({
    success: true,
    order: {
      id: data.id,
      status: data.status,
      total: data.total,
      pickup_time: data.pickup_time,
      created_at: data.created_at,
      items: data.items,
    },
  });
}
