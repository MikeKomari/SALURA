import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  CalendarClock,
  CircleCheck,
  ClipboardCheck,
  FileSpreadsheet,
  FlaskConical,
  Image,
  LogIn,
  MessagesSquare,
  Mic,
  ReceiptText,
  ShieldCheck,
  TriangleAlert,
  Truck,
  Warehouse,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Logo } from '../components/brand/logo.tsx';
import { Icon } from '../components/ui/icon.tsx';
import { pageGroup, press } from '../lib/motion.ts';

/*
 * Public landing page. Signed-out visitors see it at "/" (see AuthProvider); signed-in users can open it at
 * "/tentang". Every claim here comes from README.md or the seed data; keep it that way when editing.
 */

const PROBLEMS = [
  { pain: 'Pesanan datang sebagai teks singkatan, pesan suara, dan foto', who: 'Admin penjualan', now: 'Diketik ulang satu per satu' },
  { pain: 'Stok habis atau kredit lewat limit baru ketahuan setelah pesanan diterima', who: 'Pemilik, keuangan', now: 'Telepon dan tawar ulang' },
  { pain: 'Surat jalan dan nota tidak sama dengan pesanan', who: 'Gudang, keuangan', now: 'Dibandingkan manual, berujung selisih' },
  { pain: 'Tagihan telat ditagih tidak konsisten, transfer dicocokkan manual', who: 'Pemilik, keuangan', now: 'Chat satu per satu, gulir mutasi bank' },
];

const STEPS = [
  { title: 'Pesan masuk', text: 'Teks, pesan suara, atau foto daftar belanja tulisan tangan, dari WhatsApp atau web chat.' },
  {
    title: 'Agen membaca dan mencocokkan',
    text: 'Suara ditranskripsi, foto dibaca, dan setiap nama barang dicocokkan ke katalog. Kalau ragu, agen bertanya satu pertanyaan singkat.',
  },
  {
    title: 'Aturan bisnis mengecek',
    text: 'Harga selalu dari daftar harga. Stok dicek dan dipesan saat konfirmasi. Limit kredit dan tagihan lewat jatuh tempo ikut diperiksa.',
  },
  {
    title: 'Pelanggan setuju, pesanan jalan',
    text: 'Ringkasan dikirim dan pelanggan membalas YA. Pesanan besar atau lewat limit masuk antrean persetujuan pemilik.',
  },
];

interface Feature {
  icon: LucideIcon;
  screen: string;
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    icon: ClipboardCheck,
    screen: 'Persetujuan',
    title: 'Yang berisiko menunggu Anda',
    text: 'Pesanan besar, kredit lewat limit, pembayaran, pengingat, dan koreksi tagihan tampil bersama alasannya. Setujui, ubah, atau tolak; pelanggan diberi tahu otomatis.',
  },
  {
    icon: Warehouse,
    screen: 'Gudang',
    title: 'Daftar ambil barang siap cetak',
    text: 'Pesanan yang sudah dikonfirmasi disusun per hari kirim dan area, mengikuti batas pesan pukul 15.00 WIB.',
  },
  {
    icon: Truck,
    screen: 'Pengiriman',
    title: 'Surat jalan dicek dengan pesanan',
    text: 'Foto surat jalan atau nota dibandingkan dengan pesanan dan tagihan. Selisih menjadi pertanyaan ke gudang dan usulan koreksi tagihan.',
  },
  {
    icon: ReceiptText,
    screen: 'Penagihan',
    title: 'Tagihan dan mutasi bank',
    text: "Pengingat dengan nada yang Anda pilih. Mutasi KlikBCA, Livin' Mandiri, atau BRI dicocokkan dengan tagihan terbuka; tidak ada yang berubah sebelum Anda konfirmasi.",
  },
  {
    icon: CalendarClock,
    screen: 'Ringkasan',
    title: 'Tawaran pesan ulang tiap pagi',
    text: 'Pelanggan yang biasanya sudah memesan ditawari pesanan biasanya pukul 08.00 WIB, dengan harga dan stok terbaru.',
  },
  {
    icon: FileSpreadsheet,
    screen: 'Impor data',
    title: 'Pakai katalog Anda sendiri',
    text: 'Produk, satuan, harga, stok, dan pelanggan dari file CSV atau tautan Google Sheets, dicek baris per baris sebelum disimpan.',
  },
];

const GUARDS = [
  { title: 'Angka tidak dikarang', text: 'Setiap nominal di balasan harus cocok dengan hasil alat. Kalau tidak, balasan ditahan dan ditulis ulang.' },
  { title: 'Konfirmasi butuh persetujuan pelanggan', text: 'Pesanan dikonfirmasi hanya setelah pelanggan membalas ringkasan versi terbaru.' },
  { title: 'Uang tidak berpindah atas kata agen', text: 'Bukti transfer hanya menjadi usulan sampai pemilik mengecek bank.' },
  { title: 'Buntu, dialihkan ke admin', text: 'Alat gagal dua kali atau waktu habis: percakapan diserahkan ke manusia, pelanggan tetap dibalas sopan.' },
];

const POLICY = [
  { action: 'Konfirmasi pesanan', mode: 'Otomatis' },
  { action: 'Pesanan lewat limit kredit', mode: 'Perlu persetujuan' },
  { action: 'Kirim pengingat tagihan', mode: 'Perlu persetujuan' },
  { action: 'Tawarkan pesan ulang', mode: 'Sarankan saja' },
];

const MODES = ['Sarankan saja', 'Otomatis', 'Perlu persetujuan'];

export function LandingPage({ onSignIn }: { onSignIn?: () => void }) {
  useEffect(() => {
    document.title = 'SALURA · Agen pesanan WhatsApp untuk distributor FMCG';
  }, []);

  // Signed out: the button opens the login form. Signed in (at /tentang): it goes back to the console.
  const cta = onSignIn ? { label: 'Masuk ke konsol', short: 'Masuk' } : { label: 'Buka konsol', short: 'Buka konsol' };

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <a href="/" className="flex items-center gap-3 rounded-inner" aria-label="SALURA, beranda">
          <Logo />
          <span className="text-h2 font-semibold">SALURA</span>
        </a>
        <nav aria-label="Bagian halaman" className="hidden items-center gap-1 md:flex">
          {[
            ['#cara-kerja', 'Cara kerja'],
            ['#fitur', 'Fitur'],
            ['#kendali', 'Kendali pemilik'],
          ].map(([href, label]) => (
            <a key={href} href={href} className="rounded-pill px-4 py-2.5 text-label text-ink-2 transition-colors duration-150 hover:bg-surface-muted hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <CtaButton onSignIn={onSignIn} size="sm">
          {cta.short}
        </CtaButton>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pt-8 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-14 lg:pb-24">
          <motion.div variants={pageGroup} initial="hidden" animate="show" custom={0}>
            <p className="text-label font-semibold text-primary">Agen pesanan untuk distributor FMCG</p>
            <h1 className="mt-4 text-[40px] leading-[46px] font-semibold tracking-[-0.02em] sm:text-[52px] sm:leading-[58px]">
              Pesanan WhatsApp dari warung, langsung jadi pesanan yang sudah dicek
            </h1>
            <p className="mt-5 max-w-[560px] text-[18px] leading-[28px] text-ink-2">
              Warung tetap memesan lewat chat seperti biasa. SALURA membaca pesannya, mencocokkan barang ke katalog, mengecek stok dan limit kredit, lalu menyusun
              pesanan untuk dikonfirmasi. Yang berisiko menunggu keputusan pemilik.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <CtaButton onSignIn={onSignIn}>{cta.label}</CtaButton>
              <a
                href="#cara-kerja"
                className="inline-flex h-11 items-center rounded-pill border border-primary bg-surface px-5 text-label font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
              >
                Lihat cara kerja
              </a>
            </div>
            <p className="mt-6 text-small text-ink-3">Demo memakai data contoh CV Sumber Rejeki, distributor fiktif di Bekasi.</p>
          </motion.div>

          <motion.div variants={pageGroup} initial="hidden" animate="show" custom={1}>
            <ChatPreview />
          </motion.div>
        </section>

        {/* Problem */}
        <section aria-labelledby="masalah" className="bg-canvas">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <h2 id="masalah" className="text-h1 font-semibold">
                  Di banyak distributor, pesanan masih diketik ulang
                </h2>
                <p className="mt-4 text-body text-ink-2">
                  Warung dan toko memesan lewat WhatsApp. Admin mengetik ulang setiap pesan, mengecek stok dan kredit dengan tangan, lalu menagih pembayaran satu chat
                  demi satu chat. SALURA tidak mengganti saluran itu; ia mengerjakan pekerjaan di belakangnya.
                </p>
                <dl className="mt-8 grid grid-cols-2 gap-3">
                  <Stat value="67%" label="penjualan FMCG Indonesia lewat toko tradisional" source="Kantar, kuartal 1 2025" />
                  <Stat value="74%" label="lebih suka WhatsApp untuk pesan dari perusahaan" source="MEF 2026" />
                </dl>
              </div>
              <div className="rounded-card bg-surface p-2 sm:p-4">
                <table className="w-full border-separate border-spacing-y-1 text-left">
                  <caption className="sr-only">Masalah yang diselesaikan SALURA</caption>
                  <thead>
                    <tr className="text-small text-ink-3">
                      <th scope="col" className="px-3 pb-2 font-medium">
                        Masalah
                      </th>
                      <th scope="col" className="hidden px-3 pb-2 font-medium sm:table-cell">
                        Yang merasakan
                      </th>
                      <th scope="col" className="px-3 pb-2 font-medium">
                        Cara sekarang
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {PROBLEMS.map((p) => (
                      <tr key={p.pain} className="align-top">
                        <td className="rounded-l-inner bg-canvas px-3 py-3 text-body font-medium sm:w-[48%]">{p.pain}</td>
                        <td className="hidden bg-canvas px-3 py-3 text-small text-ink-2 sm:table-cell">{p.who}</td>
                        <td className="rounded-r-inner bg-canvas px-3 py-3 text-small text-ink-2">{p.now}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="cara-kerja" aria-labelledby="cara-kerja-judul" className="mx-auto max-w-[1200px] scroll-mt-6 px-4 py-16 sm:px-8 lg:py-20">
          <h2 id="cara-kerja-judul" className="max-w-[640px] text-h1 font-semibold">
            Cara kerja: dari chat sampai pesanan terkonfirmasi
          </h2>
          <p className="mt-3 max-w-[640px] text-body text-ink-2">
            Model bahasa memilih langkah, tetapi setiap langkah melewati alat yang diperiksa aturan bisnis distributor. Setiap pemanggilan alat tercatat di jejak agen.
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-card bg-canvas p-6">
                <span className="tabular grid size-9 place-items-center rounded-full bg-primary text-label font-semibold text-white">{i + 1}</span>
                <h3 className="mt-5 text-h3 font-semibold">{s.title}</h3>
                <p className="mt-2 text-body text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card bg-primary-soft px-6 py-5">
            <span className="text-label font-semibold text-primary">Bisa dikirim sebagai</span>
            <Inline icon={MessagesSquare}>teks singkatan seperti “indomi grg 2 dos”</Inline>
            <Inline icon={Mic}>pesan suara</Inline>
            <Inline icon={Image}>foto daftar belanja, bukti transfer, atau surat jalan</Inline>
          </div>
        </section>

        {/* Features */}
        <section id="fitur" aria-labelledby="fitur-judul" className="scroll-mt-6 bg-canvas">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-[640px]">
                <h2 id="fitur-judul" className="text-h1 font-semibold">
                  Dari pesanan sampai uang masuk
                </h2>
                <p className="mt-3 text-body text-ink-2">
                  Satu agen untuk meja pesanan, gudang, pengiriman, dan penagihan. Semua terlihat di konsol operasional berbahasa Indonesia.
                </p>
              </div>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <article className="flex flex-col justify-between rounded-card bg-surface p-6 lg:row-span-3">
                <div>
                  <ScreenTag icon={MessagesSquare}>Percakapan</ScreenTag>
                  <h3 className="mt-4 text-h2 font-semibold">Pesanan dan pertanyaan dijawab di chat</h3>
                  <p className="mt-2 text-body text-ink-2">
                    “Kirim yang biasa ya” diambil dari riwayat pesanan pelanggan. Barang yang habis diganti hanya dengan pengganti yang disetujui distributor, dan
                    hanya kalau pelanggan setuju. Pertanyaan seperti jadwal kirim dijawab dari dokumen kebijakan distributor, lengkap dengan rujukannya.
                  </p>
                </div>
                <ul className="mt-6 flex flex-col gap-2">
                  {['kirim yang biasa ya', 'minyak 2 liter 1 dus', 'kalau ke cikarang dikirimnya hari apa?'].map((m) => (
                    <li key={m} className="w-fit max-w-full rounded-inner rounded-bl-[4px] bg-primary-soft px-3 py-2 text-body">
                      {m}
                    </li>
                  ))}
                </ul>
              </article>
              {FEATURES.map((f) => (
                <article key={f.screen} className="rounded-card bg-surface p-6">
                  <ScreenTag icon={f.icon}>{f.screen}</ScreenTag>
                  <h3 className="mt-4 text-h3 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-body text-ink-2">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Owner control */}
        <section id="kendali" aria-labelledby="kendali-judul" className="mx-auto max-w-[1200px] scroll-mt-6 px-4 py-16 sm:px-8 lg:py-20">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-card p-6 text-white sm:p-10" style={{ background: 'var(--gradient-feature)' }}>
              <h2 id="kendali-judul" className="text-h1 font-semibold">
                Agen yang bekerja, pemilik yang memutuskan
              </h2>
              <p className="mt-3 max-w-[520px] text-body text-primary-on-strong">
                Aturan penting tidak diserahkan ke model. Aturan itu ditulis di kode dan dicek setiap kali agen bertindak.
              </p>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                {GUARDS.map((g) => (
                  <li key={g.title} className="flex gap-3">
                    <Icon icon={ShieldCheck} size={20} className="mt-0.5 shrink-0 text-primary-on-strong" />
                    <div>
                      <p className="text-h3 font-semibold">{g.title}</p>
                      <p className="mt-1 text-small text-primary-on-strong">{g.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-card bg-canvas p-6">
                <h3 className="text-h2 font-semibold">Atur sendiri seberapa mandiri agennya</h3>
                <p className="mt-1 text-small text-ink-2">Contoh pengaturan di layar Pengaturan. Pesanan di atas nominal tertentu selalu perlu persetujuan.</p>
                <ul className="mt-5 flex flex-col gap-3">
                  {POLICY.map((p) => (
                    <li key={p.action} className="rounded-inner bg-surface p-3">
                      <p className="text-label font-medium">{p.action}</p>
                      <div className="mt-2 grid grid-cols-3 gap-1 rounded-pill bg-surface-muted p-1" aria-label={`${p.action}: ${p.mode}`}>
                        {MODES.map((m) => (
                          <span
                            key={m}
                            aria-hidden="true"
                            className={`truncate rounded-pill px-2 py-1.5 text-center text-meta font-medium ${m === p.mode ? 'bg-primary text-white' : 'text-ink-2'}`}
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex gap-4 rounded-card bg-canvas p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-primary">
                  <Icon icon={FlaskConical} size={20} />
                </span>
                <div>
                  <h3 className="text-h3 font-semibold">Diuji, bukan dikira-kira</h3>
                  <p className="mt-1 text-small text-ink-2">
                    60 kasus uji dalam 14 kategori, masing-masing dijalankan 5 kali. Kelulusan dinilai dari isi database yang ditulis agen, bukan dari bunyi
                    balasannya. Hasilnya ada di layar Evaluasi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Try it */}
        <section aria-labelledby="coba" className="bg-canvas">
          <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:py-20">
            <div>
              <h2 id="coba" className="text-h1 font-semibold">
                Coba sebagai warung dalam dua menit
              </h2>
              <ol className="mt-5 flex flex-col gap-2 text-body text-ink-2">
                <li>1. Masuk dengan akun dari dokumen proposal.</li>
                <li>
                  2. Buka <strong className="font-semibold text-ink">Percakapan</strong> dan pilih <strong className="font-semibold text-ink">Warung Bu Sari</strong>.
                </li>
                <li>
                  3. Ketik <code className="rounded-[6px] bg-surface px-1.5 py-0.5 font-mono text-[15px] text-ink">kirim yang biasa ya</code>, lalu lihat jejak agen
                  di sebelah chat.
                </li>
              </ol>
              <p className="mt-5 max-w-[640px] text-small text-ink-3">
                Akun tamu bisa chat dan melihat semua layar. Pesanan dari akun tamu selalu menunggu admin, dan persetujuannya hanya disimulasikan: tidak ada stok,
                tagihan, atau pesan staf yang berubah.
              </p>
            </div>
            <CtaButton onSignIn={onSignIn}>{cta.label}</CtaButton>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-small text-ink-3 sm:px-8">
        <p>
          <span className="font-semibold text-ink-2">SALURA</span> · Smart Agent for Line-items, Updates, Reminders &amp; Approvals
        </p>
        <p>Dibuat untuk GTNIC 2026, kategori AI Agents. Semua data demo fiktif.</p>
        <p className="w-full">
          Dibuat oleh{' '}
          <a href="https://github.com/MikeKomari" target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
            MikeKomari
          </a>{' '}
          · Kode sumber di{' '}
          <a href="https://github.com/MikeKomari/SALURA" target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

/** The hero illustration: the out-of-stock scenario from the demo script, with its trace. */
function ChatPreview() {
  return (
    <figure className="rounded-frame bg-canvas p-3 sm:p-4" aria-label="Contoh percakapan: barang habis dan tawaran pengganti">
      <div className="rounded-card bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-small font-semibold text-primary">WS</span>
          <div className="min-w-0">
            <p className="text-h3 font-semibold">Warung Bu Sari</p>
            <p className="text-meta text-ink-3">Pelanggan tier C</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-4">
          <Bubble from="in" name="Bu Sari" time="10.15">
            bimoli 2 liter 6 bungkus
          </Bubble>
          <Bubble from="out" name="SALURA" time="10.15">
            Maaf Bu, Bimoli Minyak Goreng 2L sedang habis. Penggantinya yang disetujui distributor: Sunco Minyak Goreng 2L, 6 bungkus. Mau diganti Sunco? Balas YA
            kalau setuju.
          </Bubble>
          <Bubble from="in" name="Bu Sari" time="10.16">
            ya
          </Bubble>
        </div>
      </div>
      <figcaption className="mt-3 rounded-card bg-surface p-4 sm:p-5">
        <p className="text-label font-semibold">Jejak agen</p>
        <ol className="mt-3 flex flex-col gap-2.5">
          <TraceStep icon={Wrench} tone="tool" title="search_catalog" text="“bimoli 2 liter” cocok dengan Bimoli Minyak Goreng 2L Pouch" />
          <TraceStep icon={TriangleAlert} tone="warn" title="draft_order" text="Stok habis. Pengganti disetujui: Sunco 2L, Filma 2L" />
          <TraceStep icon={CircleCheck} tone="ok" title="confirm_order" text="Pelanggan membalas YA. Stok dicek ulang dan dipesan" />
        </ol>
      </figcaption>
    </figure>
  );
}

function Bubble({ from, name, time, children }: { from: 'in' | 'out'; name: string; time: string; children: React.ReactNode }) {
  const inbound = from === 'in';
  return (
    <div className={`flex ${inbound ? 'justify-start' : 'justify-end'}`}>
      <div className={`max-w-[85%] rounded-inner px-3.5 py-2.5 ${inbound ? 'rounded-bl-[4px] bg-primary-soft' : 'rounded-br-[4px] bg-surface-muted'}`}>
        <p className="text-small">
          <span className="font-semibold">{name}</span> <span className="tabular text-meta text-ink-3">{time}</span>
        </p>
        <p className="mt-0.5 text-body">{children}</p>
      </div>
    </div>
  );
}

const TONES = {
  tool: 'bg-info-bg text-info-fg',
  warn: 'bg-warning-bg text-warning-fg',
  ok: 'bg-primary-soft text-primary',
} as const;

function TraceStep({ icon, tone, title, text }: { icon: LucideIcon; tone: keyof typeof TONES; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className={`grid size-7 shrink-0 place-items-center rounded-full ${TONES[tone]}`}>
        <Icon icon={icon} size={16} />
      </span>
      <p className="min-w-0 pt-0.5 text-small text-ink-2">
        <span className="font-mono text-[14px] font-medium text-ink">{title}</span> · {text}
      </p>
    </li>
  );
}

function Stat({ value, label, source }: { value: string; label: string; source: string }) {
  return (
    <div className="rounded-card bg-surface p-5">
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="tabular block text-display font-semibold">{value}</span>
        <span className="mt-2 block text-small text-ink-2">{label}</span>
        <span className="mt-2 block text-meta text-ink-3">{source}</span>
      </dd>
    </div>
  );
}

function ScreenTag({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-label font-medium text-primary">
      <span className="grid size-9 place-items-center rounded-full bg-primary-soft">
        <Icon icon={icon} size={20} />
      </span>
      {children}
    </span>
  );
}

function Inline({ icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-body text-ink">
      <Icon icon={icon} size={20} className="text-primary" />
      {children}
    </span>
  );
}

/** Primary pill. A button when it opens the login form, a link back to the console otherwise. */
function CtaButton({ onSignIn, size = 'md', children }: { onSignIn?: () => void; size?: 'md' | 'sm'; children: React.ReactNode }) {
  const base =
    'group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill bg-primary font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-primary-strong';
  const dims = size === 'md' ? 'h-11 pr-5 pl-3 text-label' : 'h-10 px-4 text-label';
  const icon = (
    <span className={`grid place-items-center transition-transform duration-150 group-hover:translate-x-0.5 ${size === 'md' ? 'size-7 rounded-full bg-white text-primary' : ''}`}>
      <Icon icon={onSignIn ? LogIn : ArrowRight} size={16} weight="semibold" />
    </span>
  );
  if (onSignIn) {
    return (
      <motion.button type="button" onClick={onSignIn} whileTap={{ scale: 0.97 }} transition={press} className={`${base} ${dims}`}>
        {icon}
        {children}
      </motion.button>
    );
  }
  return (
    <motion.a href="/" whileTap={{ scale: 0.97 }} transition={press} className={`${base} ${dims}`}>
      {icon}
      {children}
    </motion.a>
  );
}
