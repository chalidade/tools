# toowl-sync — relay sinkron antar perangkat

Cloudflare Worker + Durable Object (SQLite) yang meneruskan data terenkripsi
antar perangkat untuk tool yang memakai `src/lib/sync` (sekarang: Papan
Tugas). Relay ini **tidak bisa membaca data**: semua record dienkripsi
AES-GCM di browser dengan kunci yang hanya ada di link pasangan
(`…#sync=<kunci>`, bagian `#` tidak pernah dikirim ke server). Yang terlihat
oleh relay per record hanya: id acak (HMAC), cap waktu + id perangkat (untuk
memilih versi terbaru), dan ciphertext.

## Deploy (sekali)

```bash
cd workers/sync
npm install
npx wrangler login          # akun Cloudflare pemilik
npx wrangler deploy
```

Hasilnya alamat `https://toowl-sync.<subdomain>.workers.dev`. Kalau zona
`covatom.com` ada di akun Cloudflare yang sama, buka komentar `routes` di
`wrangler.toml` supaya alamatnya `https://sync.lab.covatom.com`, lalu deploy lagi.

Lalu isi alamat itu di `src/lib/sync/config.ts` (`SYNC_URL`) dan push ke
`main`. Selama `SYNC_URL` kosong, panel sinkron di tool menampilkan
"Segera hadir" dan semuanya tetap jalan offline.

Durable Object berbasis SQLite tersedia di paket Workers Free. Batas
bawaan (ubah di `src/index.ts`): 500 record per push, 512 KB per record,
50.000 record / 100 MB per ruang sinkron; ruang yang tidak berubah selama
365 hari dihapus otomatis.

## Coba di lokal

```bash
npx wrangler dev --port 8787
```

Di browser (halaman situs dari `npm run dev`), jalankan di console:
`localStorage['toowl:sync-url'] = 'http://127.0.0.1:8787'`, lalu muat ulang.

## API

| Method | Path | Isi |
| --- | --- | --- |
| `POST` | `/v1/<space>/push` | `{ items: [{ k, ts, d, c }] }` → `{ seq, accepted }` |
| `GET` | `/v1/<space>/pull?since=N` | `{ items: [{ k, ts, d, c, seq }], seq, more }` |
| `GET` | `/v1/<space>/ws?token=…` | WebSocket, kirim `{"seq":N}` setelah ada push |
| `DELETE` | `/v1/<space>` | hapus seluruh ruang |

Semua butuh `Authorization: Bearer <token>` (token diturunkan dari kunci;
push pertama yang menetapkannya). Satu record hanya diganti kalau
`(ts, d)` yang baru lebih besar — aturan yang sama dengan perangkat.
