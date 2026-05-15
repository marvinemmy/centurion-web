import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { ZipReader, BlobReader, TextWriter } from "https://deno.land/x/zipjs/index.js"

serve(async (req) => {
  const { service, action, params } = await req.json()

  if (service === 'stripe') {
    const stripeKey = (action.includes('create') || action.includes('write'))
      ? Deno.env.get('STRIPE_SECRET_KEY')
      : Deno.env.get('STRIPE_RESTRICTED_KEY')

    if (action === 'create_product') {
      // Étape 1 : créer le produit
      const productBody = new URLSearchParams({
        name: params.name,
        description: params.description || ''
      })
      const productRes = await fetch('https://api.stripe.com/v1/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: productBody.toString()
      })
      const product = await productRes.json()
      if (!product.id) {
        return new Response(JSON.stringify({ success: false, step: 'product', error: product.error }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }

      // Étape 2 : créer le prix
      const priceBody = new URLSearchParams({
        product: product.id,
        unit_amount: String(params.price_cents),
        currency: 'usd'
      })
      const priceRes = await fetch('https://api.stripe.com/v1/prices', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: priceBody.toString()
      })
      const price = await priceRes.json()
      if (!price.id) {
        return new Response(JSON.stringify({ success: false, step: 'price', error: price.error, product_id: product.id }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }

      // Étape 3 : créer le payment link
      const linkBody = new URLSearchParams({
        'line_items[0][price]': price.id,
        'line_items[0][quantity]': '1'
      })
      const linkRes = await fetch('https://api.stripe.com/v1/payment_links', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: linkBody.toString()
      })
      const link = await linkRes.json()
      if (!link.url) {
        return new Response(JSON.stringify({ success: false, step: 'payment_link', error: link.error, product_id: product.id, price_id: price.id }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }

      return new Response(JSON.stringify({
        success: true,
        product_id: product.id,
        price_id: price.id,
        payment_link: link.url
      }), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'list_products') {
      const res = await fetch('https://api.stripe.com/v1/products?limit=20&active=true', {
        headers: { 'Authorization': `Bearer ${stripeKey}` }
      })
      const data = await res.json()
      return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'balance') {
      const res = await fetch('https://api.stripe.com/v1/balance', {
        headers: { 'Authorization': `Bearer ${stripeKey}` }
      })
      const data = await res.json()
      return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' }})
    }
  }

  if (service === 'drive') {
    const driveApiKey = Deno.env.get('GOOGLE_DRIVE_API_KEY')

    if (action === 'download_and_unzip') {
      const fileId = params.file_id as string
      if (!fileId) {
        return new Response(JSON.stringify({ success: false, error: 'file_id requis' }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }

      // 1. Télécharger le ZIP depuis Drive
      const downloadRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${driveApiKey}`
      )
      if (!downloadRes.ok) {
        return new Response(JSON.stringify({ success: false, error: `Drive download failed: ${downloadRes.status}` }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }

      // 2. Décompresser avec zipjs
      const zipBlob = await downloadRes.blob()
      const zipReader = new ZipReader(new BlobReader(zipBlob))
      const entries = await zipReader.getEntries()

      const results: Array<Record<string, unknown>> = []

      for (const entry of entries) {
        if (entry.directory) continue

        const isText = /\.(txt|md|csv|json|xml|html|css|js|ts|py|yaml|yml|toml|ini|log)$/i.test(entry.filename)

        if (isText) {
          // Retourner le contenu texte directement
          const writer = new TextWriter()
          const content = await entry.getData!(writer)
          results.push({ filename: entry.filename, type: 'text', content, size: entry.uncompressedSize })
        } else {
          // Fichier binaire : retourner les métadonnées sans upload
          results.push({ filename: entry.filename, type: 'binary', size: entry.uncompressedSize })
        }
      }

      await zipReader.close()

      return new Response(JSON.stringify({
        success: true,
        file_id: fileId,
        total_entries: entries.length,
        files: results
      }), { headers: { 'Content-Type': 'application/json' }})
    }
  }

  if (service === 'wise') {
    const wiseKey = Deno.env.get('WISE_API_KEY')
    const headers = {
      'Authorization': `Bearer ${wiseKey}`,
      'Content-Type': 'application/json'
    }

    if (action === 'get_balance') {
      // Récupérer le profile ID
      const profileRes = await fetch('https://api.transferwise.com/v1/profiles', { headers })
      const profiles = await profileRes.json()
      if (!Array.isArray(profiles) || profiles.length === 0) {
        return new Response(JSON.stringify({ success: false, error: 'No Wise profiles found', raw: profiles }), {
          status: 400, headers: { 'Content-Type': 'application/json' }
        })
      }
      const profileId = profiles[0]?.id

      // Récupérer les soldes et transferts en parallèle
      const [balanceRes, transferRes] = await Promise.all([
        fetch(`https://api.transferwise.com/v4/profiles/${profileId}/balances?types=STANDARD`, { headers }),
        fetch(`https://api.transferwise.com/v1/transfers?profile=${profileId}&limit=10`, { headers })
      ])
      const balances = await balanceRes.json()
      const transfers = await transferRes.json()

      return new Response(JSON.stringify({
        success: true,
        profile_id: profileId,
        balances,
        recent_transfers: transfers
      }), { headers: { 'Content-Type': 'application/json' }})
    }
  }

  if (service === 'woocommerce') {
    const wcUrl = Deno.env.get('WORDPRESS_URL')
    const wcKey    = Deno.env.get('WC_CONSUMER_KEY')    || Deno.env.get('WP_MARCUS_USER')   || ''
    const wcSecret = Deno.env.get('WC_CONSUMER_SECRET') || Deno.env.get('WP_MARCUS_PASS')   || ''
    if (!wcUrl || !wcKey || !wcSecret) {
      return new Response(JSON.stringify({ success: false, error: 'Secrets manquants: WORDPRESS_URL + (WC_CONSUMER_KEY/WC_CONSUMER_SECRET ou WP_MARCUS_USER/WP_MARCUS_PASS)' }), {
        status: 400, headers: { 'Content-Type': 'application/json' }
      })
    }
    const auth = btoa(`${wcKey}:${wcSecret}`)
    const wcHeaders = { 'Authorization': `Basic ${auth}`, 'Content-Type': 'application/json' }

    if (action === 'list_products') {
      const res = await fetch(`${wcUrl}/wp-json/wc/v3/products?per_page=100&status=publish`, { headers: wcHeaders })
      const products = await res.json()
      return new Response(JSON.stringify({
        success: true,
        count: products.length,
        products: products.map((p: Record<string, unknown>) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          status: p.status,
          url: p.permalink,
          description: p.short_description
        }))
      }), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'get_orders') {
      const limit = (params?.limit as number) || 20
      const res = await fetch(`${wcUrl}/wp-json/wc/v3/orders?per_page=${limit}&orderby=date&order=desc`, { headers: wcHeaders })
      const orders = await res.json()
      return new Response(JSON.stringify({
        success: true,
        count: orders.length,
        orders: orders.map((o: Record<string, unknown>) => ({
          id: o.id,
          status: o.status,
          total: o.total,
          currency: o.currency,
          date: o.date_created,
          customer_email: (o.billing as Record<string, unknown>)?.email
        }))
      }), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'create_product') {
      const res = await fetch(`${wcUrl}/wp-json/wc/v3/products`, {
        method: 'POST',
        headers: wcHeaders,
        body: JSON.stringify({
          name: params.name,
          type: params.type || 'simple',
          regular_price: String(params.price || ''),
          description: params.description || '',
          short_description: params.short_description || '',
          status: params.status || 'publish'
        })
      })
      const product = await res.json()
      return new Response(JSON.stringify({ success: !product.code, product }), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'update_product') {
      const res = await fetch(`${wcUrl}/wp-json/wc/v3/products/${params.id}`, {
        method: 'PUT',
        headers: wcHeaders,
        body: JSON.stringify(params)
      })
      const product = await res.json()
      return new Response(JSON.stringify({ success: !product.code, product }), { headers: { 'Content-Type': 'application/json' }})
    }

    if (action === 'get_revenue') {
      const from = (params?.from as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      const res = await fetch(`${wcUrl}/wp-json/wc/v3/reports/sales?date_min=${from}`, { headers: wcHeaders })
      const data = await res.json()
      return new Response(JSON.stringify({ success: true, data }), { headers: { 'Content-Type': 'application/json' }})
    }
  }

  return new Response(JSON.stringify({ error: 'Unknown service or action' }),
    { status: 400, headers: { 'Content-Type': 'application/json' }})
})
