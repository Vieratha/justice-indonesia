// One location source for the Character Creator: 38 provinces, each with its kota (autonomous cities) and,
// where the province has no kota, its capital. Kabupaten are not listed; the city fields accept free text for them.
// shortcut: cities only, no kabupaten list; add a full regency dataset if the GDD needs it.

export const LOCATIONS = {
  Aceh: ['Banda Aceh', 'Sabang', 'Langsa', 'Lhokseumawe', 'Subulussalam'],
  'Sumatera Utara': ['Medan', 'Binjai', 'Tebing Tinggi', 'Pematangsiantar', 'Tanjungbalai', 'Sibolga', 'Padangsidimpuan', 'Gunungsitoli'],
  'Sumatera Barat': ['Padang', 'Bukittinggi', 'Padang Panjang', 'Payakumbuh', 'Sawahlunto', 'Solok', 'Pariaman'],
  Riau: ['Pekanbaru', 'Dumai'],
  'Kepulauan Riau': ['Batam', 'Tanjungpinang'],
  Jambi: ['Jambi', 'Sungai Penuh'],
  'Sumatera Selatan': ['Palembang', 'Prabumulih', 'Pagar Alam', 'Lubuklinggau'],
  'Kepulauan Bangka Belitung': ['Pangkalpinang'],
  Bengkulu: ['Bengkulu'],
  Lampung: ['Bandar Lampung', 'Metro'],
  Jakarta: ['Jakarta Pusat', 'Jakarta Utara', 'Jakarta Barat', 'Jakarta Selatan', 'Jakarta Timur'],
  'Jawa Barat': ['Bandung', 'Bekasi', 'Bogor', 'Cimahi', 'Cirebon', 'Depok', 'Sukabumi', 'Tasikmalaya', 'Banjar'],
  Banten: ['Serang', 'Cilegon', 'Tangerang', 'Tangerang Selatan'],
  'Jawa Tengah': ['Semarang', 'Surakarta', 'Magelang', 'Salatiga', 'Pekalongan', 'Tegal'],
  'DI Yogyakarta': ['Yogyakarta'],
  'Jawa Timur': ['Surabaya', 'Malang', 'Batu', 'Blitar', 'Kediri', 'Madiun', 'Mojokerto', 'Pasuruan', 'Probolinggo'],
  Bali: ['Denpasar'],
  'Nusa Tenggara Barat': ['Mataram', 'Bima'],
  'Nusa Tenggara Timur': ['Kupang'],
  'Kalimantan Barat': ['Pontianak', 'Singkawang'],
  'Kalimantan Tengah': ['Palangka Raya'],
  'Kalimantan Selatan': ['Banjarmasin', 'Banjarbaru'],
  'Kalimantan Timur': ['Samarinda', 'Balikpapan', 'Bontang'],
  'Kalimantan Utara': ['Tarakan', 'Tanjung Selor'],
  'Sulawesi Utara': ['Manado', 'Bitung', 'Tomohon', 'Kotamobagu'],
  Gorontalo: ['Gorontalo'],
  'Sulawesi Tengah': ['Palu'],
  'Sulawesi Barat': ['Mamuju'],
  'Sulawesi Selatan': ['Makassar', 'Parepare', 'Palopo'],
  'Sulawesi Tenggara': ['Kendari', 'Baubau'],
  Maluku: ['Ambon', 'Tual'],
  'Maluku Utara': ['Ternate', 'Tidore Kepulauan', 'Sofifi'],
  Papua: ['Jayapura'],
  'Papua Barat': ['Manokwari'],
  'Papua Barat Daya': ['Sorong'],
  'Papua Selatan': ['Merauke'],
  'Papua Tengah': ['Nabire'],
  'Papua Pegunungan': ['Wamena'],
} as const satisfies Record<string, readonly string[]>

export type Province = keyof typeof LOCATIONS
export const PROVINCES = Object.keys(LOCATIONS) as Province[]
export const isProvince = (v: unknown): v is Province => typeof v === 'string' && Object.hasOwn(LOCATIONS, v)

/** The game's fictional city; offered for domicile only. */
export const GAME_CITY = 'Kota Adikara'

/** Cities of one province first, then every other city, de-duplicated (e.g. "Jambi" is both a province and a city). */
export function citiesFor(province: string): string[] {
  const own: readonly string[] = isProvince(province) ? LOCATIONS[province] : []
  return [...new Set([...own, ...Object.values(LOCATIONS).flat()])]
}
