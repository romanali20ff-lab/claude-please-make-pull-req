interface Env {
  SUPABASE_URL: string
  SUPABASE_SERVICE_ROLE_KEY: string
  CLOUDFLARE_API_TOKEN?: string
  CLOUDFLARE_ZONE_ID?: string
}

interface VerifyBody {
  domain: string
  profileId: string
}

export async function onRequest(context: { request: Request; env: Env }) {
  const { request, env } = context

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  try {
    const body: VerifyBody = await request.json()
    const { domain, profileId } = body

    if (!domain || !profileId) {
      return new Response(JSON.stringify({ error: 'domain and profileId required' }), { status: 400 })
    }

    const cleanDomain = domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')

    // Check DNS: look for a CNAME record pointing to yourpage.lol
    let dnsMatch = false
    try {
      const dnsRes = await fetch(`https://dns.google/resolve?name=${cleanDomain}&type=CNAME`)
      const dnsData = await dnsRes.json()
      if (dnsData.Answer) {
        dnsMatch = dnsData.Answer.some(
          (a: any) => a.type === 5 && a.data.toLowerCase().includes('yourpage.lol')
        )
      }
    } catch {
      // DNS lookup failed, try alternative method
    }

    // Also check TXT record for verification token
    let txtMatch = false
    try {
      const txtRes = await fetch(`https://dns.google/resolve?name=${cleanDomain}&type=TXT`)
      const txtData = await txtRes.json()
      if (txtData.Answer) {
        txtMatch = txtData.Answer.some(
          (a: any) => a.data.toLowerCase().includes(`yourpage-verify=${profileId}`)
        )
      }
    } catch {
      // ignore
    }

    const verified = dnsMatch || txtMatch

    // Update profile in Supabase if verified
    if (verified) {
      const supabaseRes = await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${profileId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': env.SUPABASE_SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({
          custom_domain: cleanDomain,
          custom_domain_verified: true,
        }),
      })

      if (!supabaseRes.ok) {
        return new Response(JSON.stringify({ error: 'Failed to update profile' }), { status: 500 })
      }
    }

    return new Response(
      JSON.stringify({
        verified,
        dnsMatch,
        txtMatch,
        domain: cleanDomain,
        instructions: dnsMatch
          ? undefined
          : 'Add a CNAME record pointing your domain to yourpage.lol, or add a TXT record: yourpage-verify=' + profileId,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal error' }), { status: 500 })
  }
}
