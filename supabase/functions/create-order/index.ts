import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 100_000) return json({ error: "Order request is too large." }, 413);
    const body = await req.json();
    if (cleanText(body.website, 200)) return json({ error: "Unable to submit this order." }, 400);
    const customer = {
      name: cleanText(body.customer?.name, 120),
      email: cleanText(body.customer?.email, 254),
      phone: cleanText(body.customer?.phone, 30),
      address: cleanText(body.customer?.address, 500),
    };
    if (customer.name.length < 2 || customer.phone.length < 7 || customer.address.length < 5) {
      return json({ error: "Please provide your name, phone number and delivery address." }, 400);
    }
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      return json({ error: "Please enter a valid email address." }, 400);
    }
    const incoming = Array.isArray(body.items) ? body.items : [];
    if (incoming.length < 1 || incoming.length > 20) return json({ error: "An order must contain between 1 and 20 items." }, 400);
    const rawIds = incoming.map((item: any) => cleanText(item.product_id, 100));
    const ids = [...new Set(rawIds.filter(Boolean))];
    if (!ids.length || ids.length !== rawIds.length) return json({ error: "One or more products are missing." }, 400);

    const secretMap = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const serviceKey = secretMap.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (!supabaseUrl || !serviceKey) {
      console.error("Missing Supabase server secret configuration.");
      return json({ error: "Order service is not configured. Please contact JM980." }, 500);
    }
    const admin = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: products, error: productError } = await admin.from("store_products")
      .select("id,name,team,price,image,back_image,back_image_verified,sizes,customization_price,league_badge_price,season,kit_type")
      .in("id", ids).eq("active", true);
    if (productError) throw productError;
    const byId = new Map((products || []).map((product: any) => [product.id, product]));
    if (byId.size !== ids.length) return json({ error: "A selected jersey is no longer available. Please refresh your bag." }, 409);

    let subtotal = 0;
    const savedItems = [];
    for (const item of incoming) {
      const product = byId.get(cleanText(item.product_id, 100)) as any;
      const quantity = Number(item.quantity);
      const size = cleanText(item.size, 20);
      const version = item.version === "Player Version" ? "Player Version" : "Fans Version";
      const customize = item.customize === true;
      const leagueBadges = Number(item.league_badges || 0);
      const deliveryLocation = cleanText(item.delivery_location, 180);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return json({ error: "Please check the quantity for each jersey (maximum 10 per item)." }, 400);
      if (!size || (Array.isArray(product.sizes) && product.sizes.length && !product.sizes.includes(size))) return json({ error: "A selected shirt size is no longer available. Please refresh your bag." }, 409);
      if (!Number.isInteger(leagueBadges) || leagueBadges < 0 || leagueBadges > 2) return json({ error: "Please choose zero, one or two league badges." }, 400);
      const customName = cleanText(item.custom_name, 12).toUpperCase().replace(/[^A-Z0-9 ._-]/g, "");
      const customNumber = cleanText(item.custom_number, 2).replace(/\D/g, "");
      const customFont = cleanText(item.custom_font, 40) || "Arial Black";
      if (customize && (!product.back_image || product.back_image_verified !== true || !customName || !customNumber)) {
        return json({ error: "This jersey's rear photo must be verified before customization can be ordered." }, 409);
      }
      if (!deliveryLocation) return json({ error: "Please add a delivery location for every jersey." }, 400);
      const unitPrice = Number(product.price) + (customize ? Number(product.customization_price || 0) : 0) + (leagueBadges * Number(product.league_badge_price || 0));
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;
      let customPreviewUrl: string | null = null;
      const candidatePreview = cleanText(item.custom_preview_url, 2000);
      if (customize && candidatePreview) {
        try {
          const preview = new URL(candidatePreview);
          const projectHost = new URL(supabaseUrl).host;
          if (preview.host === projectHost && preview.pathname.includes("/storage/v1/object/public/jm980-order-previews/order-previews/")) customPreviewUrl = candidatePreview;
        } catch { /* Ignore malformed preview URLs. */ }
      }
      savedItems.push({
        product_id: product.id, product_name: product.name, team: product.team, season: product.season, kit_type: product.kit_type,
        product_image: product.image, back_image: product.back_image, size, quantity, version, customize,
        custom_name: customize ? customName : null, custom_number: customize ? customNumber : null,
        custom_font: customize ? customFont : null, custom_preview_url: customPreviewUrl,
        league_badges: leagueBadges, delivery_location: deliveryLocation, unit_price: unitPrice, line_total: lineTotal,
      });
    }
    subtotal = Math.round(subtotal * 100) / 100;
    const { data: order, error: insertError } = await admin.from("orders").insert({
      customer_name: customer.name, customer_email: customer.email || null, customer_phone: customer.phone,
      delivery_address: customer.address, subtotal, delivery_fee: 0, total: subtotal, items: savedItems,
      status: "new", payment_status: "unpaid",
    }).select("id,order_number,total,created_at").single();
    if (insertError) throw insertError;
    return json({ order });
  } catch (error) {
    console.error("JM980 order submission failed:", error);
    return json({ error: "We could not save this order. Please try again or contact JM980." }, 500);
  }
});
