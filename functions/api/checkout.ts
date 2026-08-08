// Starts a Stripe Checkout session for the Pro plan. Called by
// src/lib/checkout.ts (POST /api/checkout with { userId, email }).
//
// Requires these Cloudflare Pages environment variables:
//   STRIPE_SECRET_KEY   - sk_live_... / sk_test_...
//   STRIPE_PRO_PRICE_ID - price_... for the $6/mo Pro plan (Stripe dashboard -> Products)
//   PUBLIC_SITE_URL     - e.g. https://yourpage.lol (used for success/cancel redirect)
interface Env {
  STRIPE_SECRET_KEY: string
  STRIPE_PRO_PRICE_ID: string
  PUBLIC_SITE_URL?: string
}

interface CheckoutBody {
  userId: string
  email: string | null
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context

  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_PRO_PRICE_ID) {
    return new Response(
      JSON.stringify({ error: 'Checkout is not configured. Set STRIPE_SECRET_KEY and STRIPE_PRO_PRICE_ID.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }

  let body: CheckoutBody
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 })
  }

  const { userId, email } = body
  if (!userId) {
    return new Response(JSON.stringify({ error: 'userId is required' }), { status: 400 })
  }

  const siteUrl = env.PUBLIC_SITE_URL || new URL(request.url).origin

  const params = new URLSearchParams()
  params.set('mode', 'subscription')
  params.set('line_items[0][price]', env.STRIPE_PRO_PRICE_ID)
  params.set('line_items[0][quantity]', '1')
  params.set('success_url', `${siteUrl}/dashboard/billing?upgraded=1`)
  params.set('cancel_url', `${siteUrl}/pricing`)
  // Carry the Supabase user id through to the webhook so we know whose
  // profile to flip to 'pro' once payment succeeds.
  params.set('client_reference_id', userId)
  params.set('metadata[supabase_user_id]', userId)
  params.set('subscription_data[metadata][supabase_user_id]', userId)
  if (email) params.set('customer_email', email)

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  })

  if (!res.ok) {
    const errBody = await res.text()
    console.error('Stripe checkout session creation failed', errBody)
    return new Response(JSON.stringify({ error: 'Failed to create checkout session' }), { status: 502 })
  }

  const session = (await res.json()) as { url: string }
  return new Response(JSON.stringify({ checkoutUrl: session.url }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
