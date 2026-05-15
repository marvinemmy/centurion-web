import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const STRIPE_KEY = Deno.env.get("STRIPE_RESTRICTED_KEY")!;

async function stripePost(endpoint: string, data: Record<string, string>) {
  const body = new URLSearchParams(data);
  const res = await fetch(`https://api.stripe.com/v1/${endpoint}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${STRIPE_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: body.toString()
  });
  return res.json();
}

serve(async () => {
  const products = [
    { name: "Accelerator Starter", price: "9700", desc: "100 modules business essentiels" },
    { name: "Accelerator Pro", price: "29700", desc: "500 modules + certifications" },
    { name: "Accelerator Elite", price: "99700", desc: "980+ modules acces lifetime" }
  ];

  const results = [];

  for (const p of products) {
    const product = await stripePost("products", {
      name: p.name,
      description: p.desc
    });

    const price = await stripePost("prices", {
      product: product.id,
      unit_amount: p.price,
      currency: "usd"
    });

    const link = await stripePost("payment_links", {
      "line_items[0][price]": price.id,
      "line_items[0][quantity]": "1"
    });

    results.push({
      product: p.name,
      payment_link: link.url
    });
  }

  return new Response(JSON.stringify({ success: true, links: results }), {
    headers: { "Content-Type": "application/json" }
  });
});
