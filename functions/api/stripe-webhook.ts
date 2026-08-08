// Handles Stripe webhook events for the Pro subscription. Point Stripe's
// webhook (Dashboard -> Developers -> Webhooks) at
// https://yourdomain.com/api/stripe-webhook and select at minimum:
//   checkout.session.completed
//   customer.subscription.deleted
//
// Requires:
//   STRIPE_WEBHOOK_SECRET     - whsec_... from the Stripe webhook settings
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY - service role key (bypasses RLS to update plan)
interface Env {
  STRIPE_WEBHOOK_SECRET: string
  SUPABASE_URL: string
  SUPABASE_SERVICE_ROLE_KEY: string
}

async function verifyStripeSignature(payload: string, header: string, secret: string): Promise<boolean> {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]))
  const timestamp = parts['t']
  const signature = parts['v1']
  if (!timestamp || !signature) return false

  const signedPayload = `${timestamp}.${payload}`
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedPayload))
  const expected = [...new Uint8Array(sigBuffer)].map((b) => b.toString(16).padStart(2, '0')).join('')

  // Constant-time-ish comparison
  if (expected.length !== signature.length) return false
  let mismatch = 0
  for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
  return mismatch === 0
}

async function setPlan(env: Env, userId: string, plan: 'free' | 'pro') {
  await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
    method: 'PATCH',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ plan }),
  })
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context
  const signatureHeader = request.headers.get('stripe-signature')
  const payload = await request.text()

  if (!signatureHeader || !env.STRIPE_WEBHOOK_SECRET) {
    return new Response('Missing signature or webhook secret not configured', { status: 400 })
  }

  const valid = await verifyStripeSignature(payload, signatureHeader, env.STRIPE_WEBHOOK_SECRET)
  if (!valid) {
    return new Response('Invalid signature', { status: 400 })
  }

  const event = JSON.parse(payload) as { type: string; data: { object: Record<string, unknown> } }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as { client_reference_id?: string; metadata?: Record<string, string> }
      const userId = session.client_reference_id || session.metadata?.supabase_user_id
      if (userId) await setPlan(env, userId, 'pro')
      break
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as { metadata?: Record<string, string> }
      const userId = sub.metadata?.supabase_user_id
      if (userId) await setPlan(env, userId, 'free')
      break
    }
    default:
      break
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 })
}
