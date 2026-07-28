/**
 * Kicks off a Whop checkout session for the Pro plan via the Cloudflare
 * Pages Function at /api/checkout (see functions/api/checkout.ts), then
 * redirects the browser to the hosted Whop checkout page.
 */
export async function startWhopCheckout(userId: string, email: string | null): Promise<void> {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, email }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to start checkout')
  }

  const { checkoutUrl } = (await res.json()) as { checkoutUrl: string }
  if (!checkoutUrl) throw new Error('No checkout URL returned')

  window.location.href = checkoutUrl
}
