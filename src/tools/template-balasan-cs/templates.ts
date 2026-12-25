// Starter replies for customer service, in our own words. {nama}-style
// placeholders are filled in before copying; anything in braces counts.

export interface Reply {
  id: string
  title: string
  category: string
  /** Typed after "/" to find it fast, e.g. "resi". */
  key: string
  body: string
}

/** Placeholders in order of first appearance, e.g. ["nama", "no_pesanan"]. */
export function variables(body: string): string[] {
  const out: string[] = []
  for (const m of body.matchAll(/\{([\p{L}\d_ -]{1,30})\}/gu)) {
    const v = m[1].trim()
    if (v && !out.includes(v)) out.push(v)
  }
  return out
}

export function fill(body: string, values: Record<string, string>) {
  return body.replace(/\{([\p{L}\d_ -]{1,30})\}/gu, (all, k: string) => values[k.trim()]?.trim() || all)
}

const R = (id: string, category: string, key: string, title: string, body: string): Reply => ({ id, category, key, title, body })

export const STARTER_ID: Reply[] = [
  R('s1', 'Sapaan', 'halo', 'Sapaan pembuka', 'Halo Kak {nama}, terima kasih sudah menghubungi {toko}. Saya {admin}, ada yang bisa saya bantu?'),
  R('s2', 'Sapaan', 'tunggu', 'Mohon ditunggu', 'Baik Kak {nama}, mohon ditunggu sebentar ya, saya cek dulu datanya.'),
  R('s3', 'Pesanan', 'konfirmasi', 'Konfirmasi pesanan', 'Halo Kak {nama}, pesanan {no_pesanan} sudah kami terima dengan total {total}. Silakan lakukan pembayaran sebelum {batas_bayar} ya. Terima kasih!'),
  R('s4', 'Pesanan', 'bayar', 'Pembayaran diterima', 'Terima kasih Kak {nama}, pembayaran untuk pesanan {no_pesanan} sudah kami terima. Pesanan segera kami proses.'),
  R('s5', 'Pengiriman', 'resi', 'Nomor resi', 'Halo Kak {nama}, pesanan {no_pesanan} sudah dikirim lewat {kurir} dengan nomor resi {resi}. Perkiraan tiba {estimasi}. Terima kasih sudah berbelanja!'),
  R('s6', 'Pengiriman', 'telat', 'Paket terlambat', 'Mohon maaf atas keterlambatannya Kak {nama}. Kami sudah menghubungi {kurir} untuk resi {resi} dan akan mengabari Kakak paling lambat {waktu}.'),
  R('s7', 'Produk', 'stok', 'Stok habis', 'Mohon maaf Kak {nama}, {produk} sedang kosong. Perkiraan tersedia lagi {tanggal}. Mau kami kabari saat stok masuk, atau Kakak tertarik dengan {alternatif}?'),
  R('s8', 'Komplain', 'maaf', 'Permintaan maaf & tindak lanjut', 'Kak {nama}, mohon maaf atas ketidaknyamanannya. Boleh kirimkan foto/video {masalah} dan nomor pesanan? Kami bantu selesaikan secepatnya.'),
  R('s9', 'Komplain', 'refund', 'Pengembalian dana', 'Halo Kak {nama}, pengembalian dana sebesar {jumlah} untuk pesanan {no_pesanan} sudah kami proses ke {rekening}. Dana biasanya masuk dalam {lama}.'),
  R('s10', 'Komplain', 'tukar', 'Penukaran barang', 'Baik Kak {nama}, penukaran disetujui. Silakan kirim barang ke {alamat} dengan menyertakan nomor pesanan {no_pesanan}. Ongkir kirim balik kami tanggung.'),
  R('s11', 'Penutup', 'followup', 'Follow-up', 'Halo Kak {nama}, apakah pesanan {no_pesanan} sudah diterima dengan baik? Kalau ada kendala, kabari kami ya.'),
  R('s12', 'Penutup', 'makasih', 'Terima kasih & ulasan', 'Terima kasih banyak Kak {nama}! Kalau berkenan, bantu kami dengan memberi ulasan ya. Sampai jumpa di pesanan berikutnya.'),
  R('s13', 'Info', 'jam', 'Di luar jam kerja', 'Terima kasih sudah menghubungi {toko}. Jam layanan kami {jam_kerja}. Pesan Kakak akan kami balas secepatnya di jam kerja.'),
]

export const STARTER_EN: Reply[] = [
  R('s1', 'Greeting', 'hi', 'Opening', 'Hi {name}, thanks for reaching out to {shop}. This is {agent}, how can I help?'),
  R('s2', 'Greeting', 'wait', 'Please hold', 'Thanks {name}, please give me a moment while I check.'),
  R('s3', 'Orders', 'confirm', 'Order confirmation', 'Hi {name}, we have received order {order_no} totalling {total}. Please complete payment before {pay_by}. Thank you!'),
  R('s4', 'Orders', 'paid', 'Payment received', 'Thank you {name}, payment for order {order_no} has arrived. We are preparing it now.'),
  R('s5', 'Shipping', 'tracking', 'Tracking number', 'Hi {name}, order {order_no} has shipped with {courier}, tracking number {tracking}. Expected arrival: {eta}. Thanks for shopping with us!'),
  R('s6', 'Shipping', 'late', 'Late parcel', 'Sorry for the delay, {name}. We have contacted {courier} about {tracking} and will update you by {time}.'),
  R('s7', 'Products', 'stock', 'Out of stock', 'Sorry {name}, {product} is out of stock until about {date}. Shall we let you know when it is back, or would {alternative} work?'),
  R('s8', 'Complaints', 'sorry', 'Apology & next step', 'Sorry for the trouble, {name}. Could you send a photo or video of {issue} and your order number? We will sort it out quickly.'),
  R('s9', 'Complaints', 'refund', 'Refund', 'Hi {name}, your refund of {amount} for order {order_no} has been sent to {account}. It usually arrives within {days}.'),
  R('s10', 'Complaints', 'exchange', 'Exchange', 'Exchange approved, {name}. Please send the item to {address} with order number {order_no}. We cover the return postage.'),
  R('s11', 'Closing', 'followup', 'Follow-up', 'Hi {name}, did order {order_no} arrive safely? Let us know if anything is wrong.'),
  R('s12', 'Closing', 'thanks', 'Thanks & review', 'Thank you so much, {name}! If you have a moment, a review would help us a lot. See you next time.'),
  R('s13', 'Info', 'hours', 'Out of hours', 'Thanks for contacting {shop}. Our hours are {hours}. We will reply as soon as we are back.'),
]
