import type { CategoryId, SpendingType, Transaction } from '../types/finance';

interface TemplateTx {
  day: number;
  title: string;
  merchant: string;
  category: CategoryId;
  type: SpendingType;
  amount: number;
  note?: string;
}

// Rich, realistic Indonesian personal spending templates imported from email receipts across 6 months (Juli - Desember 2026).
// Desember 2026 has 60 transactions so 25-per-page pagination spans 3 full pages cleanly.
const DECEMBER_2026_TEMPLATES: TemplateTx[] = [
  { day: 1, title: 'Sewa Apartemen Bulanan', merchant: 'Apartemen Kalibata City', category: 'tempat_tinggal', type: 'kebutuhan', amount: 2450000, note: 'Sewa bulan Desember' },
  { day: 1, title: 'Token Listrik PLN', merchant: 'PLN Mobile', category: 'tagihan', type: 'kebutuhan', amount: 350000 },
  { day: 1, title: 'Kopi Susu Pagi', merchant: 'Kopi Kenangan', category: 'makanan', type: 'keinginan', amount: 28000 },
  { day: 2, title: 'Belanja Sayur & Bahan Pokok', merchant: 'Superindo', category: 'belanja_harian', type: 'kebutuhan', amount: 285000 },
  { day: 2, title: 'Makan Siang Ayam Bakar', merchant: 'Warung Mbak Yanti', category: 'makanan', type: 'kebutuhan', amount: 42000 },
  { day: 2, title: 'Ojek Online ke Kantor', merchant: 'Gojek', category: 'transportasi', type: 'kebutuhan', amount: 24000 },
  { day: 3, title: 'Langganan Internet Rumah', merchant: 'Biznet Home', category: 'tagihan', type: 'kebutuhan', amount: 375000 },
  { day: 3, title: 'Beli Buah & Roti Sarapan', merchant: 'Indomaret', category: 'belanja_harian', type: 'kebutuhan', amount: 64000 },
  { day: 4, title: 'Isi Bensin Pertamax', merchant: 'Pertamina', category: 'transportasi', type: 'kebutuhan', amount: 150000 },
  { day: 4, title: 'Makan Malam Bersama Teman', merchant: 'Sate Khas Senayan', category: 'makanan', type: 'keinginan', amount: 185000 },
  { day: 5, title: 'Langganan Musik Bulanan', merchant: 'Spotify', category: 'hiburan', type: 'keinginan', amount: 54990 },
  { day: 5, title: 'Beli Vitamin & Obat Flu', merchant: 'Apotek K-24', category: 'kesehatan', type: 'kebutuhan', amount: 118000 },
  { day: 6, title: 'Belanja Mingguan Dapur', merchant: 'Superindo', category: 'belanja_harian', type: 'kebutuhan', amount: 312000 },
  { day: 6, title: 'Tiket Bioskop Akhir Pekan', merchant: 'Cinema XXI', category: 'hiburan', type: 'keinginan', amount: 120000 },
  { day: 6, title: 'Popcorn & Minuman', merchant: 'Cinema XXI', category: 'hiburan', type: 'keinginan', amount: 65000 },
  { day: 7, title: 'Sarapan Bubur & Teh Hangat', merchant: 'Kantin Nusantara', category: 'makanan', type: 'kebutuhan', amount: 32000 },
  { day: 7, title: 'Beli Sepatu Lari Diskon', merchant: 'Tokopedia', category: 'hiburan', type: 'belum_ditentukan', amount: 489000, note: 'Olahraga rutin atau promo 12.12?' },
  { day: 8, title: 'Top Up Kartu MRT & TransJakarta', merchant: 'MRT Jakarta', category: 'transportasi', type: 'kebutuhan', amount: 100000 },
  { day: 8, title: 'Makan Siang Nasi Padang', merchant: 'RM Sederhana', category: 'makanan', type: 'kebutuhan', amount: 48000 },
  { day: 9, title: 'Kopi Sore & Croissant', merchant: 'Kopi Kenangan', category: 'makanan', type: 'keinginan', amount: 52000 },
  { day: 9, title: 'Pesan Makan Malam Online', merchant: 'GrabFood', category: 'makanan', type: 'belum_ditentukan', amount: 76000, note: 'Makan malam cepat karena lembur' },
  { day: 10, title: 'Tagihan Air PDAM', merchant: 'PDAM Jaya', category: 'tagihan', type: 'kebutuhan', amount: 95000 },
  { day: 10, title: 'Kursus Online Desain UI', merchant: 'Dicoding', category: 'pendidikan', type: 'kebutuhan', amount: 249000 },
  { day: 11, title: 'Sabun, Deterjen & Tisu', merchant: 'Alfamart', category: 'belanja_harian', type: 'kebutuhan', amount: 89000 },
  { day: 11, title: 'Makan Siang Soto Betawi', merchant: 'Warung Mbak Yanti', category: 'makanan', type: 'kebutuhan', amount: 45000 },
  { day: 12, title: 'Belanja Perlengkapan Kerja', merchant: 'Tokopedia', category: 'hiburan', type: 'belum_ditentukan', amount: 345000, note: 'Lampu meja & stand laptop' },
  { day: 12, title: 'Taksi Online Pulang Lembur', merchant: 'Gojek', category: 'transportasi', type: 'kebutuhan', amount: 58000 },
  { day: 13, title: 'Belanja Buah & Susu', merchant: 'Superindo', category: 'belanja_harian', type: 'kebutuhan', amount: 268000 },
  { day: 13, title: 'Makan Siang Ramen', merchant: 'Marugame Udon', category: 'makanan', type: 'keinginan', amount: 142000 },
  { day: 14, title: 'Beli Buku Keuangan Pribadi', merchant: 'Gramedia', category: 'pendidikan', type: 'belum_ditentukan', amount: 135000, note: 'Pengembangan diri / bacaan santai' },
  { day: 14, title: 'Kopi Susu Gula Aren', merchant: 'Kopi Kenangan', category: 'makanan', type: 'keinginan', amount: 31000 },
  { day: 15, title: 'Iuran BPJS Kesehatan', merchant: 'BPJS Kesehatan', category: 'kesehatan', type: 'kebutuhan', amount: 150000 },
  { day: 15, title: 'Paket Data Seluler', merchant: 'Telkomsel', category: 'tagihan', type: 'kebutuhan', amount: 115000 },
  { day: 15, title: 'Makan Siang Gado-gado', merchant: 'Kantin Nusantara', category: 'makanan', type: 'kebutuhan', amount: 36000 },
  { day: 16, title: 'Isi Bensin Motor & Mobil', merchant: 'Pertamina', category: 'transportasi', type: 'kebutuhan', amount: 175000 },
  { day: 16, title: 'Pesan Martabak Malam', merchant: 'GrabFood', category: 'makanan', type: 'keinginan', amount: 68000 },
  { day: 17, title: 'Laundry Pakaian Mingguan', merchant: 'CleanLab Laundry', category: 'tempat_tinggal', type: 'kebutuhan', amount: 72000 },
  { day: 17, title: 'Camilan & Air Mineral', merchant: 'Indomaret', category: 'belanja_harian', type: 'kebutuhan', amount: 44000 },
  { day: 18, title: 'Pemeriksaan Gigi Rutin', merchant: 'Klinik Medika', category: 'kesehatan', type: 'kebutuhan', amount: 320000 },
  { day: 18, title: 'Ojek Online ke Klinik', merchant: 'Gojek', category: 'transportasi', type: 'kebutuhan', amount: 34000 },
  { day: 19, title: 'Langganan Streaming Film', merchant: 'Netflix', category: 'hiburan', type: 'keinginan', amount: 120000 },
  { day: 19, title: 'Makan Siang Ayam Geprek', merchant: 'GrabFood', category: 'makanan', type: 'kebutuhan', amount: 46000 },
  { day: 20, title: 'Belanja Bulanan Kebutuhan Rumah', merchant: 'Superindo', category: 'belanja_harian', type: 'kebutuhan', amount: 394000 },
  { day: 20, title: 'Nongkrong & Dessert Akhir Pekan', merchant: 'Fore Coffee', category: 'hiburan', type: 'keinginan', amount: 112000 },
  { day: 21, title: 'Beli Kado Natal Keluarga', merchant: 'Tokopedia', category: 'hiburan', type: 'keinginan', amount: 410000 },
  { day: 21, title: 'Makan Malam Bakmi', merchant: 'Bakmi GM', category: 'makanan', type: 'kebutuhan', amount: 64000 },
  { day: 22, title: 'Top Up Saldo Tol E-Money', merchant: 'Bank Mandiri', category: 'transportasi', type: 'kebutuhan', amount: 200000 },
  { day: 22, title: 'Kopi Pagi Sebelum Meeting', merchant: 'Kopi Kenangan', category: 'makanan', type: 'belum_ditentukan', amount: 29000, note: 'Teman kerja atau jajan harian?' },
  { day: 23, title: 'Beli Telur, Beras & Minyak', merchant: 'Alfamart', category: 'belanja_harian', type: 'kebutuhan', amount: 162000 },
  { day: 23, title: 'Pesan Makan Siang Tim', merchant: 'GrabFood', category: 'makanan', type: 'keinginan', amount: 128000 },
  { day: 24, title: 'Potong Rambut Bulanan', merchant: 'Captain Barbershop', category: 'hiburan', type: 'keinginan', amount: 85000 },
  { day: 24, title: 'Beli Kue untuk Acara Keluarga', merchant: 'Harvest Bakery', category: 'makanan', type: 'keinginan', amount: 215000 },
  { day: 25, title: 'Makan Bersama Libur Natal', merchant: 'Sate Khas Senayan', category: 'makanan', type: 'keinginan', amount: 295000 },
  { day: 25, title: 'Taksi Online Kunjungan Keluarga', merchant: 'Gojek', category: 'transportasi', type: 'kebutuhan', amount: 78000 },
  { day: 26, title: 'Belanja Stok Buah & Sayur', merchant: 'Superindo', category: 'belanja_harian', type: 'kebutuhan', amount: 224000 },
  { day: 26, title: 'Kopi Sore Santai', merchant: 'Kopi Kenangan', category: 'makanan', type: 'keinginan', amount: 34000 },
  { day: 26, title: 'Beli Obat Maag & Plester', merchant: 'Apotek K-24', category: 'kesehatan', type: 'kebutuhan', amount: 56000 },
  { day: 27, title: 'Sarapan Nasi Uduk', merchant: 'Warung Mbak Yanti', category: 'makanan', type: 'kebutuhan', amount: 28000 },
  { day: 27, title: 'Beli Galon Air & Keperluan Dapur', merchant: 'Indomaret', category: 'belanja_harian', type: 'kebutuhan', amount: 52000 },
  { day: 27, title: 'Pesan Kopi & Roti Sore', merchant: 'GrabFood', category: 'makanan', type: 'belum_ditentukan', amount: 58000, note: 'Camilan sore sambil kerja' },
];

// Deterministic month variations for Juli - November 2026 so the 6-month bar chart tells a realistic story.
const HISTORICAL_MONTH_CONFIGS: Array<{
  yearMonth: string;
  scale: number;
  maxDay: number;
  skipMod: number;
  extraTx: TemplateTx[];
}> = [
  {
    yearMonth: '2026-07',
    scale: 0.88,
    maxDay: 28,
    skipMod: 5,
    extraTx: [
      { day: 12, title: 'Servis Rutin Kendaraan', merchant: 'Auto2000', category: 'transportasi', type: 'kebutuhan', amount: 540000 },
    ],
  },
  {
    yearMonth: '2026-08',
    scale: 0.94,
    maxDay: 29,
    skipMod: 6,
    extraTx: [
      { day: 17, title: 'Liburan Singkat ke Bandung', merchant: 'Traveloka', category: 'hiburan', type: 'keinginan', amount: 890000 },
    ],
  },
  {
    yearMonth: '2026-09',
    scale: 0.82,
    maxDay: 28,
    skipMod: 4,
    extraTx: [
      { day: 9, title: 'Beli Kursi Kerja Ergonomis', merchant: 'IKEA Indonesia', category: 'tempat_tinggal', type: 'keinginan', amount: 650000 },
    ],
  },
  {
    yearMonth: '2026-10',
    scale: 0.96,
    maxDay: 30,
    skipMod: 7,
    extraTx: [
      { day: 19, title: 'Medical Check Up Tahunan', merchant: 'Prodia Lab', category: 'kesehatan', type: 'kebutuhan', amount: 720000 },
    ],
  },
  {
    yearMonth: '2026-11',
    scale: 0.91,
    maxDay: 29,
    skipMod: 5,
    extraTx: [
      { day: 11, title: 'Belanja Promo 11.11 Rumah Tangga', merchant: 'Tokopedia', category: 'belanja_harian', type: 'kebutuhan', amount: 460000 },
      { day: 22, title: 'Konser Musik Akhir Pekan', merchant: 'Loket.com', category: 'hiburan', type: 'keinginan', amount: 550000 },
    ],
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function roundToThousand(n: number): number {
  return Math.max(10000, Math.round(n / 1000) * 1000);
}

export function buildInitialTransactions(): Transaction[] {
  const result: Transaction[] = [];
  let seq = 1;

  // Historical months (Jul - Nov 2026)
  for (const cfg of HISTORICAL_MONTH_CONFIGS) {
    DECEMBER_2026_TEMPLATES.forEach((tpl, idx) => {
      if (idx % cfg.skipMod === 2) return; // vary transaction counts per month
      const day = Math.min(tpl.day, cfg.maxDay);
      const jitter = ((idx * 17) % 11 - 5) * 0.015; // deterministic +-7.5%
      const scaledAmount =
        tpl.category === 'tempat_tinggal' && tpl.amount > 1000000
          ? tpl.amount
          : roundToThousand(tpl.amount * (cfg.scale + jitter));

      result.push({
        id: `tx-${cfg.yearMonth}-${pad2(seq++)}`,
        date: `${cfg.yearMonth}-${pad2(day)}`,
        title: tpl.title,
        merchant: tpl.merchant,
        category: tpl.category,
        type: tpl.type,
        amount: scaledAmount,
        note: tpl.note,
      });
    });

    for (const extra of cfg.extraTx) {
      result.push({
        id: `tx-${cfg.yearMonth}-${pad2(seq++)}`,
        date: `${cfg.yearMonth}-${pad2(extra.day)}`,
        title: extra.title,
        merchant: extra.merchant,
        category: extra.category,
        type: extra.type,
        amount: extra.amount,
        note: extra.note,
      });
    }
  }

  // Current featured month: Desember 2026 (60 transactions)
  for (const tpl of DECEMBER_2026_TEMPLATES) {
    result.push({
      id: `tx-2026-12-${pad2(seq++)}`,
      date: `2026-12-${pad2(tpl.day)}`,
      title: tpl.title,
      merchant: tpl.merchant,
      category: tpl.category,
      type: tpl.type,
      amount: tpl.amount,
      note: tpl.note,
    });
  }

  return result;
}

// Deterministic realtime sync queue used when user clicks "Update" in the header.
// Each click imports the next realistic email transaction notification for the active month.
export const REALTIME_INCOMING_QUEUE: Array<Omit<Transaction, 'id' | 'date'> & { day: number }> = [
  {
    day: 27,
    title: 'Makan Siang Gado-gado & Es Jeruk',
    merchant: 'Warung Mbak Yanti',
    category: 'makanan',
    type: 'kebutuhan',
    amount: 39000,
    note: 'Diimpor otomatis dari email',
  },
  {
    day: 27,
    title: 'Kopi Susu Oat Milk',
    merchant: 'Fore Coffee',
    category: 'makanan',
    type: 'belum_ditentukan',
    amount: 42000,
    note: 'Diimpor dari email · perlu dipilih jenisnya',
  },
  {
    day: 27,
    title: 'Ojek Online Pulang',
    merchant: 'Gojek',
    category: 'transportasi',
    type: 'kebutuhan',
    amount: 27000,
    note: 'Diimpor otomatis dari email',
  },
  {
    day: 28,
    title: 'Belanja Buah Segar & Susu',
    merchant: 'Superindo',
    category: 'belanja_harian',
    type: 'kebutuhan',
    amount: 148000,
    note: 'Diimpor otomatis dari email',
  },
  {
    day: 28,
    title: 'Beli E-Book Produktivitas',
    merchant: 'Gramedia',
    category: 'pendidikan',
    type: 'kebutuhan',
    amount: 89000,
    note: 'Diimpor otomatis dari email',
  },
];

export const DEFAULT_ACTIVE_MONTH = '2026-12';
