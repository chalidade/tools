# Indonesia Halal Certificate & UMKM Finder (BPJPH)

Check and export products from **Indonesia's official halal registry**, run by BPJPH (Badan Penyelenggara Jaminan Produk Halal) at [bpjph.halal.go.id](https://bpjph.halal.go.id/cari/sertifikat). Search by **product name, company or certificate number** and get clean JSON, CSV or Excel.

Made for importers, distributors, retailers and marketplaces verifying suppliers, F&B brands watching competitors, and researchers following Indonesia's halal certification (mandatory for most food and drink since October 2024).

## What you get

- **Three ways to search**: product name (`kopi susu`), company (`PT Contoh Pangan`) or certificate number (`ID32110020463611024`)
- **Bulk**: one search per line, as many lines as you like
- **Two outputs**: one row per product, or one row per business (UMKM list) with all its brands, products, certificates and locations
- **Filters**: business scale (mikro, kecil, menengah, besar) and province
- **Per product**: certificate number, issue date (as printed and as ISO `YYYY-MM-DD`), product name, brand, company, NIB (when published), business scale (mikro/kecil/menengah/besar, plus the raw code), service and product type codes
- **Factories and outlets** listed on the certificate: name, address, province (name + BPS code), regency/city BPS code, postal code
- **Caps** in total and per search, so a broad word doesn't run away

## Find UMKM suppliers

The halal registry is also Indonesia's biggest public list of food & drink **UMKM** (micro, small and medium businesses). Search by product words, keep only the scale and provinces you want, and get **one row per business**:

```json
{
  "searches": ["keripik", "sambal", "kopi bubuk"],
  "output": "businesses",
  "skalaUsaha": ["mikro", "kecil"],
  "provinces": ["Jawa Barat", "DI Yogyakarta"],
  "maxItems": 100
}
```

```json
{
  "pelakuUsaha": "CONTOH SNACK BAROKAH",
  "nib": "1234567890123",
  "skalaUsaha": "mikro",
  "provinsi": ["Jawa Barat"],
  "kodeKabKota": ["3273"],
  "kabKota": [],
  "merek": ["KERIPIK BAROKAH"],
  "jumlahProduk": 3,
  "produk": ["Keripik Singkong Balado", "Keripik Singkong Original", "Keripik Pisang"],
  "sertifikat": [{ "noSertifikat": "ID32110000000000000", "tanggalTerbit": "2025-03-14" }],
  "lokasi": [{ "nama": "…", "alamat": "…", "provinsi": "Jawa Barat", "kodeKabKota": "3273", "kabKota": null, "kodePos": "40123", "jenisFasilitas": "pabrik" }],
  "ditemukanLewat": ["keripik"]
}
```

The registry publishes the scale as a code (JU.1 = besar, JU.3 = kecil, JU.4 = mikro; JU.2 = menengah); labels are ours, read from known companies. The scale is the applicant's, so a hotel or hospital kitchen can also be listed as mikro. Only business data the registry publishes is returned: no phone numbers, emails or owner contact details. Scale and province filters run on our side, so a filtered search reads more pages than it returns rows (capped by **Max pages per search**); rare combinations need more pages or a narrower word. Regencies come as a BPS code (`kodeKabKota`, micro businesses) or a name (`kabKota`, big firms), as the registry stores them.

## Input

```json
{
  "searches": ["kopi susu", "keripik singkong"],
  "searchBy": "produk",
  "maxItems": 200
}
```

## Output

One dataset row per certified product:

```json
{
  "search": "bakmi apin",
  "searchBy": "produk",
  "noSertifikat": "ID32110020463611024",
  "tanggalTerbit": "23 October 2024",
  "tanggalTerbitIso": "2024-10-23",
  "namaProduk": "Yamin Asin/Manis Bakmi Apin",
  "merek": "BAKMI APIN",
  "pelakuUsaha": "SOEPANDHY PITRAJAYA",
  "nib": null,
  "skalaUsaha": "mikro",
  "kodeSkalaUsaha": "JU.4",
  "kategori": "makanan & minuman",
  "jenisLayanan": "A0000",
  "jenisProduk": "A0016",
  "provinsi": "Jawa Barat",
  "pabrik": [
    { "nama": "BAKMI APIN", "alamat": "JALAN SUKAJADI 170", "kodeKabKota": "3273", "kabKota": null, "kodeProvinsi": "32", "provinsi": "Jawa Barat", "kodePos": "40161", "negara": "Indonesia", "jenisFasilitas": "pabrik" }
  ],
  "scrapedAt": "2026-11-28T11:00:00.000Z"
}
```

To list every product on one certificate, search by certificate number, or group rows by `noSertifikat`.

## Pricing

Pay per product saved, or per business in businesses mode. Failed searches are free. The run stops cleanly at your **Max cost per run**.

## Good to know

- Data is what BPJPH publishes in its public search. The registry shows no expiry date, so neither does this Actor.
- The site returns 10 products per page, so 1,000 products is about 100 page loads (a few minutes).
- An empty search would return the whole registry (13+ million products), so at least one search term is required.

## Call it from your code

```bash
curl -X POST "https://api.apify.com/v2/acts/toowl~halal-certificate-checker/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"searches":["ID32110020463611024"],"searchBy":"sertifikat"}'
```

The same call works from Python (`apify-client`), JavaScript, Make, Zapier and n8n.

## Use it from AI agents (MCP)

```
https://mcp.apify.com/?actors=toowl/halal-certificate-checker
```

Questions or a search that fails? Open an issue on the Actor's **Issues** tab.
