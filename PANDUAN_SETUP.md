# Panduan Setup API Key — Rantai Ajar

Karena aplikasi ini akan dibagikan ke guru lain, API key **tidak boleh** ditaruh
langsung di file HTML (siapapun bisa membukanya lewat "View Page Source" atau
tab Network di browser dan mengambil key Anda). Solusinya: key disimpan di
server kecil gratis (Cloudflare Worker) yang bertindak sebagai perantara.

Alur akhirnya:

```
Guru buka rantai-ajar_FINAL.html
        │
        ▼
   Worker proxy (menyimpan API key secara rahasia)
        │
        ▼
   Anthropic API
```

## Langkah 1 — Buat akun Cloudflare (gratis)
1. Buka https://dash.cloudflare.com/sign-up dan daftar (gratis, tidak perlu kartu kredit untuk Workers).
2. Setelah login, di sidebar kiri pilih **Workers & Pages**.

## Langkah 2 — Buat Worker baru
1. Klik **Create Application** → **Create Worker**.
2. Beri nama, misalnya `rantai-ajar-proxy`.
3. Klik **Deploy** (akan membuat worker kosong dulu, nanti kita isi kodenya).
4. Klik **Edit code** (atau **Quick Edit**).
5. Hapus semua kode contoh yang ada, lalu salin-tempel seluruh isi file
   `worker.js` yang sudah saya buatkan ke sana.
6. Klik **Save and Deploy**.
7. Catat URL Worker Anda, bentuknya seperti:
   `https://rantai-ajar-proxy.NAMA-ANDA.workers.dev`

## Langkah 3 — Simpan API key sebagai "Secret" (bukan ditulis di kode)
1. Di halaman Worker Anda, buka tab **Settings** → **Variables and Secrets**.
2. Klik **Add** (pastikan pilih tipe **Secret**, bukan **Plaintext**).
3. Name: `ANTHROPIC_API_KEY`
4. Value: tempel API key Anda dari console.anthropic.com
5. Klik **Save and deploy**.

   ⚠️ Karena API key yang sempat Anda kirim di chat sebelumnya sudah pernah
   terekam di percakapan, sebaiknya buat key **baru** dulu di
   https://console.anthropic.com → **API Keys** → **Create Key**, lalu revoke
   (hapus) yang lama. Pakai key yang baru di sini.

## Langkah 4 — Sambungkan HTML ke Worker
1. Buka file `rantai-ajar_FINAL.html`.
2. Cari baris:
   ```js
   const PROXY_URL = "https://GANTI-DENGAN-URL-WORKER-ANDA.workers.dev";
   ```
3. Ganti dengan URL Worker Anda dari Langkah 2 (poin 7).
4. Simpan file.

## Langkah 5 — Uji coba
1. Buka file HTML tersebut di browser (double-click, atau upload ke hosting
   statis seperti GitHub Pages / Netlify jika mau dibagikan online).
2. Coba buat salah satu dokumen (misalnya Program Tahunan).
3. Kalau muncul error, cek:
   - Apakah URL Worker di HTML sudah benar (tanpa salah ketik)?
   - Apakah Secret `ANTHROPIC_API_KEY` sudah tersimpan di Worker?
   - Buka DevTools browser (F12) → tab **Console** / **Network** untuk lihat
     pesan error detailnya.

## (Opsional) Membatasi siapa yang boleh memakai Worker Anda
Karena Worker ini menggunakan API key milik Anda, semua pemakaian (dan
biayanya) akan tercatat di akun Anthropic Anda. Kalau Anda hosting HTML-nya di
domain tetap (misal `https://nama-anda.github.io`), buka `worker.js` dan ganti
baris ini di fungsi `corsHeaders()`:

```js
"Access-Control-Allow-Origin": "*",
```

menjadi:

```js
"Access-Control-Allow-Origin": "https://nama-anda.github.io",
```

Ini membuat Worker hanya mau menjawab permintaan dari domain HTML Anda,
bukan dari sembarang situs lain yang mencoba "membajak" Worker Anda.

## Ringkasan biaya
- Cloudflare Workers: gratis hingga 100.000 permintaan/hari — lebih dari cukup
  untuk penggunaan guru-guru di satu sekolah.
- Biaya yang dikenakan hanya dari pemakaian Anthropic API sesuai model yang
  dipakai (`claude-sonnet-4-6`), ditagih ke akun Anthropic Anda seperti biasa.
