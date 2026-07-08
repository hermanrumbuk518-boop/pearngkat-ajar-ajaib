/**
 * RANTAI AJAR — Proxy aman ke Anthropic API
 * ------------------------------------------------
 * Worker ini berjalan di server Cloudflare (gratis), BUKAN di browser.
 * API key Anthropic disimpan di sini sebagai "Secret" (terenkripsi),
 * jadi tidak pernah terlihat oleh pengguna aplikasi (guru-guru lain).
 *
 * Alur:
 *   Browser guru  --->  Worker ini (tanpa API key)  --->  Anthropic API (pakai API key)
 *
 * Cara pasang: lihat file PANDUAN_SETUP.md
 */

export default {
  async fetch(request, env) {
    // Izinkan preflight CORS (dibutuhkan browser sebelum kirim POST)
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    // (Opsional tapi disarankan) batasi asal permintaan hanya dari domain Anda sendiri.
    // Ganti ALLOWED_ORIGIN di bagian bawah file ini sesuai domain tempat HTML di-hosting.

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return jsonResponse({ error: "Body request bukan JSON valid" }, 400);
    }

    // Teruskan permintaan ke Anthropic, key diambil dari Secret (env.ANTHROPIC_API_KEY)
    try {
      const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY, // <-- disimpan aman sebagai Secret, bukan hard-coded
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(body),
      });

      const data = await anthropicRes.text(); // teruskan apa adanya (sudah JSON dari Anthropic)
      return new Response(data, {
        status: anthropicRes.status,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    } catch (e) {
      return jsonResponse({ error: "Gagal menghubungi Anthropic API: " + e.message }, 502);
    }
  },
};

function corsHeaders() {
  return {
    // Untuk keamanan lebih ketat, ganti "*" dengan domain HTML Anda,
    // misal: "https://nama-anda.github.io"
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}
