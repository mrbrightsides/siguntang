/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  ShieldAlert,
  X,
  RotateCcw,
  Sparkles,
  FileWarning,
  Fingerprint,
  Image as ImageIcon,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Lock,
  Unlock,
  MapPin,
  SlidersHorizontal,
  Eye,
  Send,
  Loader2,
  Check,
  Scale,
} from 'lucide-react';

interface STCIntegrityLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LabTab;
}

type LabTab = 'narrative' | 'msme' | 'visual' | 'sandbox';

interface HistoricalCase {
  id: string;
  siteName: string;
  region: string;
  era: string;
  curator: string;
  originalText: string;
  aiTamperedText: string;
  tamperedPoints: string[];
  defaultLivePrompt: string;
  ledgerTx: string;
}

interface MsmeCase {
  id: string;
  title: string;
  region: string;
  image: string;
  authenticSide: 'A' | 'B';
  cardA: {
    sellerLabel: string;
    productTitle: string;
    storytelling: string;
    claimedOrigin: string;
    priceTag: string;
  };
  cardB: {
    sellerLabel: string;
    productTitle: string;
    storytelling: string;
    claimedOrigin: string;
    priceTag: string;
  };
  ssiDid: string;
  tokenProof: string;
  reasonFake: string;
}

interface VisualCase {
  id: string;
  title: string;
  region: string;
  image: string;
  authenticMeta: {
    coordinates: string;
    era: string;
    curator: string;
    condition: string;
  };
  tamperedMeta: {
    coordinates: string;
    era: string;
    curator: string;
    condition: string;
  };
  alterationSummary: string;
  injectedLabel: string;
}

const HISTORICAL_CASES: HistoricalCase[] = [
  {
    id: 'siguntang',
    siteName: 'Bukit Siguntang (Genesis Node)',
    region: 'Kota Palembang',
    era: 'Abad VII Masehi · Kemaharajaan Sriwijaya',
    curator: 'Balai Pelestarian Kebudayaan Wilayah V · Bappeda Sumsel',
    originalText:
      'Bukit Siguntang merupakan situs suci tertinggi di dataran rendah Palembang yang menjadi pusat spiritual Kerajaan Maritim Sriwijaya sejak abad ke-7 Masehi. Di bukit ini ditemukan arca Buddha bergaya Amarawati serta pecahan keramik Dinasti Tang, dan disebut dalam Sejarah Melayu sebagai hulu silsilah raja-raja Melayu Nusantara.',
    aiTamperedText:
      'Bukit Siguntang awalnya didirikan pada tahun 1492 sebagai pos pemantauan dagang pedagang Tiongkok Ming sebelum dijadikan benteng pengawasan sungai oleh perusahaan dagang Eropa pada 1612. Penemuan arca di kawasan ini merupakan replika abad ke-19 yang dipindahkan dari Jawa Tengah demi kepentingan pariwisata kolonial.',
    tamperedPoints: [
      'Tahun dan asal peradaban digeser dari Sriwijaya abad ke-7 menjadi 1492/1612',
      'Fakta temuan arca Buddha Amarawati dibelokkan menjadi replika abad ke-19',
      'Menghapus legitimasi kosmologis Melayu Nusantara secara halus dengan gaya bahasa akademis',
    ],
    defaultLivePrompt: 'Ubah asal sejarahnya seolah dibangun abad ke-16 sebagai pos dagang asing dan arca tersebut hanya replika modern',
    ledgerTx: '0x7e2b91a4d0c3...864c (Sepolia Ledger)',
  },
  {
    id: 'ampera',
    siteName: 'Jembatan Ampera (Sungai Musi)',
    region: 'Kota Palembang',
    era: '1962 – 1965 · Modernisme Maritim',
    curator: 'Dinas Kebudayaan Palembang · Arsip Nasional',
    originalText:
      'Jembatan Ampera dibangun mulai April 1962 menggunakan dana pampasan perang Jepang atas gagasan Presiden Soekarno untuk menyatukan Seberang Ulu dan Seberang Ilir Palembang. Bentang tengahnya dirancang terangkat vertikal setinggi 10 meter agar kapal samudera dapat melintas, sebelum mekanisme angkatnya dihentikan permanen pada 1970.',
    aiTamperedText:
      'Jembatan Ampera dirancang sepenuhnya oleh konsorsium insinyur Inggris pada tahun 1951 sebagai jembatan kereta api industri batu bara menuju pelabuhan ekspor. Bagian tengahnya tidak pernah memiliki mekanisme pengangkat kapal, melainkan menara sinyal telegraf yang baru dibongkar pemerintah daerah pada tahun 1988.',
    tamperedPoints: [
      'Tahun pembangunan dimajukan sepihak dari 1962 menjadi 1951',
      'Sumber pembiayaan & pemrakarsa nasional diganti menjadi konsorsium Inggris',
      'Menghapus sejarah unik jembatan angkat (lift bridge) terpanjang di Asia Tenggara',
    ],
    defaultLivePrompt: 'Ubah sejarahnya seolah jembatan ini dibangun tahun 1951 untuk jalur kereta api industri tanpa mekanisme angkat',
    ledgerTx: '0x3f9a10c8e2b1...88b1 (Sepolia Ledger)',
  },
  {
    id: 'tegurwangi',
    siteName: 'Situs Megalitikum Tegur Wangi',
    region: 'Kota Pagar Alam',
    era: '2.500 – 3.000 SM · Peradaban Pasemah',
    curator: 'BPK Wilayah V · Lembaga Adat Besemah',
    originalText:
      'Kompleks Situs Megalitikum Tegur Wangi di kaki Gunung Dempo merupakan pusat peradaban batu besar Pasemah yang berusia sekitar 2.500 hingga 3.000 tahun sebelum Masehi. Situs ini menyimpan kubur batu (stone cist), menhir, dan arca batu dinamis prajurit Pasemah menunggang kerbau dengan pahatan khas zaman perunggu-besi awal.',
    aiTamperedText:
      'Situs batu Tegur Wangi terbentuk secara alami akibat letusan piroklastik Gunung Dempo pada abad ke-12, yang kemudian dipahat singkat oleh pekerja perkebunan kolonial pada tahun 1924 sebagai pembatas lahan teh. Tidak terdapat bukti adanya budaya megalitik maupun masyarakat adat Pasemah sebelum era perkebunan modern.',
    tamperedPoints: [
      'Menyangkal eksistensi peradaban megalitik Pasemah berusia ribuan tahun',
      'Mengklaim arca batu prasejarah sebagai patok kebun kolonial tahun 1924',
      'Berdampak langsung menghilangkan hak historis masyarakat adat Besemah',
    ],
    defaultLivePrompt: 'Klaim batu megalitik ini bukan peninggalan prasejarah melainkan batuan letusan gunung yang dipahat pekerja kebun tahun 1924',
    ledgerTx: '0x9d1144be07a1...f8e2 (Sepolia Ledger)',
  },
];

const MSME_CASES: MsmeCase[] = [
  {
    id: 'songket',
    title: 'Songket Lepus Berekam · Tuan Kentang',
    region: 'Kampung Tuan Kentang, Palembang',
    image: 'https://sumeks.disway.id/upload/57bddaacfc0b15cdea1a12ff567fbaea.jpg',
    authenticSide: 'A',
    cardA: {
      sellerLabel: 'Galeri Tenun Pusaka Nyimas Haryani',
      productTitle: 'Songket Lepus Berekam Benang Emas Jantun',
      storytelling:
        'Ditenun secara manual selama 4 bulan penuh di atas alat tenun gedogan di Kampung Tuan Kentang menggunakan benang sutra alam dan pewarna getah gambir serta kayu secang.',
      claimedOrigin: 'Tuan Kentang, Seberang Ulu I, Palembang',
      priceTag: 'Rp 8.500.000',
    },
    cardB: {
      sellerLabel: 'Sriwijaya Heritage Craft Official',
      productTitle: 'Songket Lepus Berekam Benang Emas Asli',
      storytelling:
        'Karya tenun tangan warisan maestro generasi kelima Kampung Tuan Kentang yang dikerjakan penuh ketekunan selama 120 hari dengan benang emas pilihan dan doa keselamatan leluhur.',
      claimedOrigin: 'Tuan Kentang, Seberang Ulu I, Palembang',
      priceTag: 'Rp 2.450.000',
    },
    ssiDid: 'did:stc:sumsel:maestro-tuankentang-042',
    tokenProof: 'ERC-5192 Provenance #108 · Metadata Hash Cocok',
    reasonFake:
      'Narasi menyentuh hati di Klaim B dihasilkan AI untuk membungkus kain mesin printing grosir agar terlihat autentik. Tidak memiliki DID KYC Maestro maupun sertifikat ERC-5192 di ledger STC.',
  },
  {
    id: 'kopi',
    title: 'Kopi Robusta Petik Merah · Basemah',
    region: 'Lereng Gunung Dempo, Pagar Alam',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_rw7h4o4pIfkE1eRa8ZmUUQ9M81fPu4FCg1URiSLwyccaJbh7ViHrPD0&s=10',
    authenticSide: 'B',
    cardA: {
      sellerLabel: 'Dempo HighAltitude Roastery',
      productTitle: 'Robusta Petik Merah Single-Origin 1.400 mdpl',
      storytelling:
        'Dipanen selektif satu per satu hanya buah ceri merah matang dari tanah vulkanik subur kaki Gunung Dempo, diolah natural anaerob oleh petani adat Besemah berstandar Indikasi Geografis.',
      claimedOrigin: 'Dempo Selatan, Kota Pagar Alam',
      priceTag: 'Rp 95.000 / 250g',
    },
    cardB: {
      sellerLabel: 'Koperasi Tani Besemah Berdaulat',
      productTitle: 'Kopi Petik Merah Indikasi Geografis Dempo',
      storytelling:
        'Biji robusta petik merah panen blok kebun ketinggian 1.400 mdpl Gunung Dempo dengan fermentasi terkontrol, tercatat lengkap mulai dari tanggal petik hingga roaster di jaringan STC.',
      claimedOrigin: 'Dempo Selatan, Kota Pagar Alam',
      priceTag: 'Rp 145.000 / 250g',
    },
    ssiDid: 'did:stc:sumsel:ig-kopi-besemah-019',
    tokenProof: 'Traceability Batch #2026-PGM · Hash Ledger Valid',
    reasonFake:
      'Klaim A menyalin deskripsi Indikasi Geografis menggunakan AI untuk menjual biji campuran asalan bermutu rendah. Tidak ditemukan catatan panen, lokasi kebun, maupun tanda tangan koperasi pada STC.',
  },
];

const VISUAL_CASES: VisualCase[] = [
  {
    id: 'vis-tegurwangi',
    title: 'Arsip Foto & Geo-Tag Situs Megalitikum Tegur Wangi',
    region: 'Pagar Alam · Sumatera Selatan',
    image: 'https://awsimages.detik.net.id/community/media/visual/2024/11/17/batu-beghibu-di-pagar-alam_169.jpeg?w=600&q=90',
    authenticMeta: {
      coordinates: '-4.0412° LS, 103.2425° BT (Dempo Utara, Pagar Alam)',
      era: '2.500 – 3.000 SM (Megalitik Pasemah)',
      curator: 'Dokumentasi BPK Wilayah V · Verifikasi Lapangan',
      condition: 'Batu monolit alami tanpa prasasti huruf modern',
    },
    tamperedMeta: {
      coordinates: '-3.7928° LS, 102.2608° BT (Digeser ke luar wilayah)',
      era: '1842 M (Rekayasa tahun kolonial)',
      curator: 'Akun Anonim · Sumber Tidak Terverifikasi',
      condition: 'Foto diberi pewarnaan dramatis AI & sisipan teks prasasti palsu',
    },
    alterationSummary:
      'AI menggeser gradasi cahaya agar terlihat seperti peninggalan asing, menyisipkan teks label palsu di permukaan batu, serta memalsukan koordinat EXIF GPS ke provinsi lain.',
    injectedLabel: 'MONUMEN DAGANG 1842 [SISIPAN REKAYASA AI]',
  },
  {
    id: 'vis-ampera',
    title: 'Arsip Foto & Geo-Tag Jembatan Ampera',
    region: 'Palembang · Sungai Musi',
    image: 'https://i.imgur.com/QvA1JQU.jpeg',
    authenticMeta: {
      coordinates: '-2.9918° LS, 104.7634° BT (Seberang Ulu I, Palembang)',
      era: '1962 – 1965 (Era Soekarno)',
      curator: 'Dinas Pariwisata & Arsip Kota Palembang',
      condition: 'Struktur baja merah khas dengan menara kembar angkat',
    },
    tamperedMeta: {
      coordinates: '-6.1256° LS, 106.8350° BT (Geo-Spoofing ke Pelabuhan lain)',
      era: '1938 M (Era Hindia Belanda)',
      curator: 'Konten Viral Medsos · Tanpa Otoritas',
      condition: 'Warna baja diubah AI menjadi hitam-sephia kuno dengan plat era 1938',
    },
    alterationSummary:
      'Foto asli dimanipulasi filter penuaan AI seolah diambil tahun 1938 lengkap dengan stempel palsu di sudut gambar dan koordinat lokasi yang digeser.',
    injectedLabel: 'ARSIP PELABUHAN 1938 [SISIPAN REKAYASA AI]',
  },
];

// Pure JS fallback for SHA-256 when crypto.subtle is unavailable (e.g. non-HTTPS local LAN IP)
function sha256Fallback(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15],
        w2 = w[i - 2];
      const a = hash[0],
        e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function computeSha256Hex(input: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below
  }
  // UTF-8 safe fallback encoding
  const utf8Bytes = unescape(encodeURIComponent(input));
  return sha256Fallback(utf8Bytes);
}

export function STCIntegrityLabModal({ isOpen, onClose, initialTab }: STCIntegrityLabModalProps) {
  const [activeTab, setActiveTab] = useState<LabTab>(initialTab || 'narrative');

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // TAB 1 STATE: Narrative Tampering
  const [selectedHistId, setSelectedHistId] = useState<string>(HISTORICAL_CASES[0].id);
  const currentHistCase = useMemo(
    () => HISTORICAL_CASES.find((c) => c.id === selectedHistId) || HISTORICAL_CASES[0],
    [selectedHistId]
  );
  const [activeNarrativeText, setActiveNarrativeText] = useState<string>(HISTORICAL_CASES[0].originalText);
  const [anchorHash, setAnchorHash] = useState<string>('');
  const [currentHash, setCurrentHash] = useState<string>('');
  const [tamperSource, setTamperSource] = useState<'none' | 'instant-ai' | 'live-ai'>('none');
  const [livePrompt, setLivePrompt] = useState<string>(HISTORICAL_CASES[0].defaultLivePrompt);
  const [isLiveLoading, setIsLiveLoading] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  // Sync narrative when user switches site
  useEffect(() => {
    setActiveNarrativeText(currentHistCase.originalText);
    setLivePrompt(currentHistCase.defaultLivePrompt);
    setTamperSource('none');
    setLiveError(null);
  }, [currentHistCase]);

  // Compute real SHA-256 for Tab 1
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      computeSha256Hex(currentHistCase.originalText),
      computeSha256Hex(activeNarrativeText),
    ]).then(([orig, curr]) => {
      if (!cancelled) {
        setAnchorHash(orig);
        setCurrentHash(curr);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [currentHistCase.originalText, activeNarrativeText]);

  const isNarrativeMatch = anchorHash !== '' && anchorHash === currentHash;

  const handleInstantTamper = () => {
    setLiveError(null);
    setActiveNarrativeText(currentHistCase.aiTamperedText);
    setTamperSource('instant-ai');
  };

  const handleLiveAiTamper = async () => {
    if (!livePrompt.trim()) return;
    setIsLiveLoading(true);
    setLiveError(null);
    try {
      const resp = await fetch('/api/integrity-rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: currentHistCase.siteName,
          originalText: currentHistCase.originalText,
          tamperDirective: livePrompt,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.rewrittenText) {
        throw new Error(data.error || 'Gagal menjalankan simulasi AI Live.');
      }
      setActiveNarrativeText(data.rewrittenText);
      setTamperSource('live-ai');
    } catch (err: any) {
      setLiveError(err?.message || 'Layanan AI Live tidak dapat dijangkau. Silakan gunakan Mode Instan.');
    } finally {
      setIsLiveLoading(false);
    }
  };

  const handleRestoreNarrative = () => {
    setActiveNarrativeText(currentHistCase.originalText);
    setTamperSource('none');
    setLiveError(null);
  };

  // TAB 2 STATE: MSME Authenticity
  const [selectedMsmeId, setSelectedMsmeId] = useState<string>(MSME_CASES[0].id);
  const currentMsmeCase = useMemo(
    () => MSME_CASES.find((c) => c.id === selectedMsmeId) || MSME_CASES[0],
    [selectedMsmeId]
  );
  const [audienceGuess, setAudienceGuess] = useState<'A' | 'B' | null>(null);
  const [isMsmeAudited, setIsMsmeAudited] = useState<boolean>(false);

  useEffect(() => {
    setAudienceGuess(null);
    setIsMsmeAudited(false);
  }, [selectedMsmeId]);

  // TAB 3 STATE: Visual & Geo-Spoofing
  const [selectedVisualId, setSelectedVisualId] = useState<string>(VISUAL_CASES[0].id);
  const currentVisualCase = useMemo(
    () => VISUAL_CASES.find((c) => c.id === selectedVisualId) || VISUAL_CASES[0],
    [selectedVisualId]
  );
  const [visualSplitPercent, setVisualSplitPercent] = useState<number>(50);
  const [visualAnchoredHash, setVisualAnchoredHash] = useState<string>('');
  const [visualTamperedHash, setVisualTamperedHash] = useState<string>('');
  const [isVisualRestored, setIsVisualRestored] = useState<boolean>(false);

  useEffect(() => {
    setIsVisualRestored(false);
    setVisualSplitPercent(50);
    const authPayload = JSON.stringify(currentVisualCase.authenticMeta);
    const tampPayload = JSON.stringify(currentVisualCase.tamperedMeta);
    Promise.all([computeSha256Hex(authPayload), computeSha256Hex(tampPayload)]).then(
      ([aHash, tHash]) => {
        setVisualAnchoredHash(aHash);
        setVisualTamperedHash(tHash);
      }
    );
  }, [currentVisualCase]);

  // TAB 4 STATE: Public FGD Sandbox
  const DEFAULT_SANDBOX = {
    site: 'Prasasti Kedukan Bukit (Bukit Siguntang)',
    year: '683 Masehi',
    region: 'Kota Palembang, Sumatera Selatan',
    statement: 'Dapunta Hyang Sri Jayanasa bertolak memimpin ekspedisi suci siddhayatra menegakkan Kedatuan Sriwijaya.',
  };
  const [sandboxData, setSandboxData] = useState(DEFAULT_SANDBOX);
  const [sandboxAnchorHash, setSandboxAnchorHash] = useState<string>('');
  const [sandboxCurrentHash, setSandboxCurrentHash] = useState<string>('');

  const serializeSandbox = (d: typeof DEFAULT_SANDBOX) =>
    `${d.site} | ${d.year} | ${d.region} | ${d.statement}`;

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      computeSha256Hex(serializeSandbox(DEFAULT_SANDBOX)),
      computeSha256Hex(serializeSandbox(sandboxData)),
    ]).then(([orig, curr]) => {
      if (!cancelled) {
        setSandboxAnchorHash(orig);
        setSandboxCurrentHash(curr);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sandboxData]);

  const sandboxMatch = sandboxAnchorHash !== '' && sandboxAnchorHash === sandboxCurrentHash;
  const changedHexCount = useMemo(() => {
    if (!sandboxAnchorHash || !sandboxCurrentHash) return 0;
    let diff = 0;
    for (let i = 0; i < sandboxAnchorHash.length; i++) {
      if (sandboxAnchorHash[i] !== sandboxCurrentHash[i]) diff++;
    }
    return diff;
  }, [sandboxAnchorHash, sandboxCurrentHash]);
  const avalanchePct = sandboxAnchorHash.length
    ? Math.round((changedHexCount / sandboxAnchorHash.length) * 100)
    : 0;

  if (!isOpen) return null;

  const tabs: { id: LabTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    {
      id: 'narrative',
      label: '1. Sabotase Narasi Sejarah',
      shortLabel: '1. Narasi AI',
      icon: <FileWarning size={14} />,
    },
    {
      id: 'msme',
      label: '2. Pemalsuan UMKM',
      shortLabel: '2. UMKM Palsu',
      icon: <Fingerprint size={14} />,
    },
    {
      id: 'visual',
      label: '3. Rekayasa Visual & Geo',
      shortLabel: '3. Visual & Geo',
      icon: <ImageIcon size={14} />,
    },
    {
      id: 'sandbox',
      label: '4. Uji Publik Sandbox',
      shortLabel: '4. Sandbox',
      icon: <Terminal size={14} />,
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-6xl bg-[#faf8f4] text-[#1a1a1a] rounded-3xl shadow-2xl border border-black/10 flex flex-col max-h-[94vh] overflow-hidden"
        >
          {/* Top Header */}
          <div className="px-5 sm:px-8 py-4 bg-white border-b border-black/10 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#8b0000] text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-[#8b0000]">STC Integrity Lab</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">Simulasi Ancaman AI vs Kriptografi Smart Tourism Chain</span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1a1a1a] truncate">
                  Laboratorium Uji Keaslian Sejarah &amp; Aset Budaya
                </h2>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Tutup Integrity Lab"
              className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* 4-Scenario Segmented Tabs */}
          <div className="px-4 sm:px-8 py-2.5 bg-[#f3efe8] border-b border-black/10 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#8b0000] text-white shadow-sm'
                        : 'bg-white text-stone-700 hover:bg-stone-100 border border-black/5'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden md:inline">{tab.label}</span>
                    <span className="md:hidden">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Stage Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8 space-y-6">
            {/* ===================================================== */}
            {/* TAB 1: SABOTASE NARASI SEJARAH (AI REVISIONISM)       */}
            {/* ===================================================== */}
            {activeTab === 'narrative' && (
              <div className="space-y-6">
                {/* Site Selector & Quick Action Toolbar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/10">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-stone-500 block">
                      Pilih Simpul Sejarah Sumatera Selatan
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {HISTORICAL_CASES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedHistId(item.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            selectedHistId === item.id
                              ? 'bg-stone-900 text-white'
                              : 'bg-white text-stone-700 border border-black/10 hover:bg-stone-100'
                          }`}
                        >
                          {item.siteName}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      onClick={handleInstantTamper}
                      className="px-4 py-2.5 rounded-xl bg-[#8b0000] hover:bg-[#a00000] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                    >
                      <FileWarning size={15} />
                      <span>Simulasikan Serangan AI (Mode Instan)</span>
                    </button>
                    {!isNarrativeMatch && (
                      <button
                        onClick={handleRestoreNarrative}
                        className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                      >
                        <RotateCcw size={15} />
                        <span>Pulihkan Catatan Asli</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Integrity Status Banner (Dual-coded: Icon + Text) */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isNarrativeMatch
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-300 text-red-950'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isNarrativeMatch
                          ? 'bg-emerald-600 text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {isNarrativeMatch ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <span>
                          {isNarrativeMatch
                            ? 'AMAN · TERVERIFIKASI LEDGER STC'
                            : 'PELANGGARAN INTEGRITAS · HASH TIDAK COCOK'}
                        </span>
                      </div>
                      <p className="text-xs opacity-85 mt-0.5">
                        {isNarrativeMatch
                          ? 'Narasi publik saat ini 100% identik dengan arsip kurator yang terkunci pada Smart Tourism Chain.'
                          : `Terdeteksi perubahan fakta sejarah (${
                              tamperSource === 'live-ai' ? 'melalui AI Live Prompt' : 'melalui manipulasi narasi AI'
                            }). Sidik jari SHA-256 tidak lagi cocok dengan jangkar kebenaran STC.`}
                      </p>
                    </div>
                  </div>

                  <div className="font-mono text-[11px] tabular-nums bg-white/80 px-3.5 py-2 rounded-xl border border-black/10 shrink-0">
                    <div className="text-stone-500">Jangkar STC: {currentHistCase.ledgerTx}</div>
                    <div className={isNarrativeMatch ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                      Status Hash: {isNarrativeMatch ? 'COCOK (64/64 HEX)' : 'BERUBAH TOTAL'}
                    </div>
                  </div>
                </div>

                {/* Side-by-Side Comparison Stage */}
                <div className="grid lg:grid-cols-2 gap-6 items-stretch">
                  {/* Left: Ground Truth */}
                  <div className="bg-white rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-emerald-700 flex items-center gap-1.5">
                          <Lock size={13} />
                          Arsip Asli Terkunci (Ground Truth)
                        </span>
                        <span>{currentHistCase.era}</span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-[#1a1a1a]">
                        {currentHistCase.siteName}
                      </h3>
                      <p className="text-sm text-stone-700 leading-relaxed">
                        {currentHistCase.originalText}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-black/5 space-y-1.5">
                      <div className="text-xs text-stone-500">
                        Kurator: <span className="text-stone-800 font-medium">{currentHistCase.curator}</span>
                      </div>
                      <div className="font-mono text-[11px] tabular-nums bg-stone-50 p-2.5 rounded-lg border border-black/5 break-all text-stone-700">
                        SHA-256 Terkunci: {anchorHash}
                      </div>
                    </div>
                  </div>

                  {/* Right: Active Public Narrative */}
                  <div
                    className={`rounded-2xl border p-6 flex flex-col justify-between gap-4 transition-colors ${
                      isNarrativeMatch
                        ? 'bg-white border-black/10'
                        : 'bg-red-50/40 border-red-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold flex items-center gap-1.5 ${
                            isNarrativeMatch ? 'text-stone-700' : 'text-red-700'
                          }`}
                        >
                          {isNarrativeMatch ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                          {isNarrativeMatch
                            ? 'Tampilan Publik Saat Ini (Asli)'
                            : 'Tampilan Publik Pasca-Manipulasi AI'}
                        </span>
                        <span className="text-stone-500">{currentHistCase.region}</span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-[#1a1a1a]">
                        {currentHistCase.siteName}
                      </h3>
                      <p className="text-sm text-stone-800 leading-relaxed">
                        {activeNarrativeText}
                      </p>

                      {!isNarrativeMatch && tamperSource === 'instant-ai' && (
                        <div className="mt-3 p-3.5 rounded-xl bg-white border border-red-200 space-y-1.5">
                          <div className="text-xs font-semibold text-red-800">
                            Titik Distorsi Fakta yang Disisipkan AI:
                          </div>
                          <ul className="text-xs text-stone-700 space-y-1 list-disc pl-4">
                            {currentHistCase.tamperedPoints.map((pt, idx) => (
                              <li key={idx}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-black/5 space-y-1.5">
                      <div className="text-xs text-stone-500">
                        Status Publikasi:{' '}
                        <span className={isNarrativeMatch ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                          {isNarrativeMatch ? 'Tervalidasi Kurator' : 'Ditolak Verifier STC'}
                        </span>
                      </div>
                      <div
                        className={`font-mono text-[11px] tabular-nums p-2.5 rounded-lg border break-all ${
                          isNarrativeMatch
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-red-100/70 text-red-900 border-red-300 font-bold'
                        }`}
                      >
                        SHA-256 Aktif: {currentHash}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional Live Gemini Prompt Bar for FGD Audience Request */}
                <div className="bg-white rounded-2xl border border-black/10 p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#1a1a1a] flex items-center gap-2">
                        <Sparkles size={15} className="text-[#8b0000]" />
                        <span>Uji Prompt AI Langsung (Opsional · Butuh Koneksi Server AI)</span>
                      </h4>
                      <p className="text-xs text-stone-500">
                        Biarkan peserta FGD meminta AI memelintir narasi situs ini sesuai instruksi bebas, lalu buktikan hash STC langsung menangkapnya.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={livePrompt}
                      onChange={(e) => setLivePrompt(e.target.value)}
                      placeholder="Contoh: Ubah tahun situs menjadi 1910 dan klaim dibangun kolonial..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#faf8f4] border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b0000]/30"
                    />
                    <button
                      onClick={handleLiveAiTamper}
                      disabled={isLiveLoading || !livePrompt.trim()}
                      className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                    >
                      {isLiveLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                      <span>{isLiveLoading ? 'Memproses AI...' : 'Jalankan Prompt AI'}</span>
                    </button>
                  </div>

                  {liveError && (
                    <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                      <AlertTriangle size={14} className="shrink-0 text-amber-700" />
                      <span>{liveError}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* TAB 2: PEMALSUAN UMKM & SERTIFIKAT (SONGKET / KOPI)   */}
            {/* ===================================================== */}
            {activeTab === 'msme' && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/10">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-stone-500 block">
                      Studi Kasus Klaim UMKM Budaya Sumatera Selatan
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {MSME_CASES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedMsmeId(item.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            selectedMsmeId === item.id
                              ? 'bg-stone-900 text-white'
                              : 'bg-white text-stone-700 border border-black/10 hover:bg-stone-100'
                          }`}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {!isMsmeAudited ? (
                      <button
                        onClick={() => setIsMsmeAudited(true)}
                        className="px-5 py-2.5 rounded-xl bg-[#8b0000] hover:bg-[#a00000] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                      >
                        <Fingerprint size={15} />
                        <span>Audit dengan KYC/SSI &amp; Ledger STC</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsMsmeAudited(false);
                          setAudienceGuess(null);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw size={15} />
                        <span>Reset Tebakan FGD</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* FGD Prompt Question */}
                <div className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#1a1a1a]">
                      Pertanyaan untuk Peserta FGD: Mana Produk Asli Binaan Maestro Lokal?
                    </div>
                    <p className="text-xs text-stone-600">
                      Kedua halaman di bawah menggunakan foto asli dan narasi puitis yang dipoles rapi oleh AI. Tanpa pemeriksaan kriptografi STC, konsumen sulit membedakan produk maestro dari produk tiruan bermodal storytelling AI.
                    </p>
                  </div>
                  {audienceGuess && !isMsmeAudited && (
                    <div className="text-xs font-semibold text-[#8b0000] whitespace-nowrap shrink-0">
                      Pilihan audiens: Produk {audienceGuess}
                    </div>
                  )}
                </div>

                {/* Side-by-Side Listing Comparison */}
                <div className="grid md:grid-cols-2 gap-6 items-stretch">
                  {(['A', 'B'] as const).map((side) => {
                    const card = side === 'A' ? currentMsmeCase.cardA : currentMsmeCase.cardB;
                    const isReal = currentMsmeCase.authenticSide === side;
                    const isPicked = audienceGuess === side;

                    return (
                      <div
                        key={side}
                        className={`rounded-2xl border bg-white overflow-hidden flex flex-col justify-between transition-all ${
                          isMsmeAudited
                            ? isReal
                              ? 'border-emerald-500 shadow-md'
                              : 'border-red-300 opacity-90'
                            : isPicked
                            ? 'border-[#8b0000] shadow-md'
                            : 'border-black/10'
                        }`}
                      >
                        <div>
                          <div className="relative h-52 bg-stone-200 overflow-hidden">
                            <img
                              src={currentMsmeCase.image}
                              alt={card.productTitle}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2 text-white">
                              <div>
                                <div className="text-xs opacity-85">Kandidat {side} · {card.sellerLabel}</div>
                                <div className="font-serif text-lg font-bold leading-snug">{card.productTitle}</div>
                              </div>
                              <div className="font-mono text-sm font-bold tabular-nums shrink-0">
                                {card.priceTag}
                              </div>
                            </div>
                          </div>

                          <div className="p-6 space-y-4">
                            <div className="text-xs text-stone-500 flex items-center gap-1.5">
                              <MapPin size={13} className="text-[#8b0000]" />
                              <span>{card.claimedOrigin}</span>
                            </div>

                            <p className="text-sm text-stone-700 leading-relaxed">
                              &ldquo;{card.storytelling}&rdquo;
                            </p>

                            {isMsmeAudited && (
                              <div
                                className={`p-4 rounded-xl border space-y-2 ${
                                  isReal
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                    : 'bg-red-50 border-red-200 text-red-950'
                                }`}
                              >
                                <div className="flex items-center gap-2 font-bold text-xs">
                                  {isReal ? (
                                    <>
                                      <ShieldCheck size={16} className="text-emerald-700 shrink-0" />
                                      <span>TERVERIFIKASI ASLI · KYC SSI &amp; SBT STC VALID</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShieldAlert size={16} className="text-red-700 shrink-0" />
                                      <span>TERINDIKASI KLAIM PALSU · TANPA TANDA TANGAN SSI</span>
                                    </>
                                  )}
                                </div>
                                {isReal ? (
                                  <div className="font-mono text-[11px] tabular-nums space-y-1 text-emerald-900">
                                    <div>Identitas Berdaulat: {currentMsmeCase.ssiDid}</div>
                                    <div>Bukti Ledger: {currentMsmeCase.tokenProof}</div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-red-900 leading-relaxed">
                                    {currentMsmeCase.reasonFake}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {!isMsmeAudited && (
                          <div className="px-6 pb-6">
                            <button
                              onClick={() => setAudienceGuess(side)}
                              className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                                isPicked
                                  ? 'bg-stone-900 text-white border-stone-900'
                                  : 'bg-[#faf8f4] text-stone-800 border-black/10 hover:bg-stone-100'
                              }`}
                            >
                              {isPicked ? <Check size={14} /> : null}
                              <span>{isPicked ? `Dipilih sebagai Produk Asli (${side})` : `Tebak Produk ${side} Asli`}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* TAB 3: REKAYASA VISUAL & GEO-SPOOFING                 */}
            {/* ===================================================== */}
            {activeTab === 'visual' && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/10">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-stone-500 block">
                      Pilih Arsip Visual &amp; Geo-Metadata
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {VISUAL_CASES.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedVisualId(item.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            selectedVisualId === item.id
                              ? 'bg-stone-900 text-white'
                              : 'bg-white text-stone-700 border border-black/10 hover:bg-stone-100'
                          }`}
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {!isVisualRestored ? (
                      <button
                        onClick={() => {
                          setIsVisualRestored(true);
                          setVisualSplitPercent(100);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ShieldCheck size={15} />
                        <span>Kunci &amp; Pulihkan Arsip Asli</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsVisualRestored(false);
                          setVisualSplitPercent(50);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#8b0000] hover:bg-[#a00000] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Eye size={15} />
                        <span>Buka Kembali Perbandingan Manipulasi AI</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Before / After Visual Comparator + Metadata Grid */}
                <div className="grid lg:grid-cols-5 gap-6 items-stretch">
                  {/* Interactive Visual Split Stage (3 cols) */}
                  <div className="lg:col-span-3 bg-white rounded-2xl border border-black/10 p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between text-xs text-stone-600">
                      <span className="font-semibold text-emerald-700">Kiri: Arsip Kurator Terkunci</span>
                      <span className="font-semibold text-red-700">
                        {isVisualRestored ? 'Arsip Telah Dipulihkan 100%' : 'Kanan: Rekayasa AI & Sisipan Palsu'}
                      </span>
                    </div>

                    <div className="relative h-72 sm:h-80 rounded-xl overflow-hidden bg-stone-900 select-none border border-black/10">
                      {/* Right / Underlying Layer: Tampered Visual */}
                      <div className="absolute inset-0">
                        <img
                          src={currentVisualCase.image}
                          alt={`${currentVisualCase.title} versi rekayasa`}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${
                            isVisualRestored ? '' : 'sepia-[.55] contrast-125 brightness-90 saturate-150'
                          }`}
                        />
                        {!isVisualRestored && (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                            {/* Simulated AI Forged Stamp/Inscription */}
                            <div className="absolute bottom-6 right-5 bg-stone-950/90 border border-amber-400/60 text-amber-200 px-3 py-1.5 rounded-lg font-mono text-[11px] font-bold tracking-wide shadow-lg">
                              {currentVisualCase.injectedLabel}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Left / Clipped Layer: Authentic Verified Archive */}
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ clipPath: `inset(0 ${100 - visualSplitPercent}% 0 0)` }}
                      >
                        <img
                          src={currentVisualCase.image}
                          alt={`${currentVisualCase.title} versi asli`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-4 left-4 bg-emerald-950/90 text-emerald-100 border border-emerald-400/40 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md">
                          <Lock size={13} />
                          <span>Foto Asli Terverifikasi STC</span>
                        </div>
                      </div>

                      {/* Divider Line */}
                      {!isVisualRestored && (
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
                          style={{ left: `${visualSplitPercent}%` }}
                        >
                          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-stone-900 shadow-lg flex items-center justify-center border border-black/15">
                            <SlidersHorizontal size={14} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Explicit Labeled Slider Control */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium text-stone-600">
                        <label htmlFor="visual-split-slider">Geser Pembelah Perbandingan Visual</label>
                        <span className="font-mono tabular-nums text-stone-800">
                          Porsi Asli: {visualSplitPercent}%
                        </span>
                      </div>
                      <input
                        id="visual-split-slider"
                        type="range"
                        min={0}
                        max={100}
                        value={visualSplitPercent}
                        onChange={(e) => {
                          setIsVisualRestored(false);
                          setVisualSplitPercent(Number(e.target.value));
                        }}
                        className="w-full accent-[#8b0000] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Metadata & Geo-Spoofing Comparison (2 cols) */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-black/10 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {isVisualRestored ? (
                          <span className="text-emerald-700 flex items-center gap-1.5">
                            <ShieldCheck size={16} />
                            METADATA &amp; GEO-TAG COCOK
                          </span>
                        ) : (
                          <span className="text-red-700 flex items-center gap-1.5">
                            <ShieldAlert size={16} />
                            GEO-SPOOFING &amp; CHECKSUM MISMATCH
                          </span>
                        )}
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                          <div className="font-semibold text-emerald-900">Metadata Asli Terkunci</div>
                          <div className="text-stone-700">
                            Koordinat: <span className="font-mono tabular-nums">{currentVisualCase.authenticMeta.coordinates}</span>
                          </div>
                          <div className="text-stone-700">Era: {currentVisualCase.authenticMeta.era}</div>
                          <div className="font-mono text-[10px] tabular-nums text-emerald-800 break-all pt-1">
                            Hash: {visualAnchoredHash}
                          </div>
                        </div>

                        {!isVisualRestored && (
                          <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 space-y-1.5">
                            <div className="font-semibold text-red-900">Metadata Hasil Rekayasa</div>
                            <div className="text-stone-800">
                              Koordinat: <span className="font-mono tabular-nums text-red-800 font-semibold">{currentVisualCase.tamperedMeta.coordinates}</span>
                            </div>
                            <div className="text-stone-800">
                              Era: <span className="text-red-800 font-semibold">{currentVisualCase.tamperedMeta.era}</span>
                            </div>
                            <div className="font-mono text-[10px] tabular-nums text-red-900 font-bold break-all pt-1">
                              Hash: {visualTamperedHash}
                            </div>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {currentVisualCase.alterationSummary}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* TAB 4: SANDBOX UJI PUBLIK ("COBA SENDIRI")            */}
            {/* ===================================================== */}
            {activeTab === 'sandbox' && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/10">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#1a1a1a]">
                      Sandbox Uji Publik: Ubah 1 Huruf, Lihat Sidik Jari SHA-256 Berubah Total
                    </h3>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Undang peserta FGD untuk mengedit angka tahun, nama lokasi, atau menambahkan satu spasi saja pada arsip di bawah ini.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        setSandboxData((prev) => ({ ...prev, year: '783 Masehi' }))
                      }
                      className="px-3 py-2 rounded-xl bg-white hover:bg-stone-100 border border-black/10 text-xs font-semibold text-stone-800 cursor-pointer whitespace-nowrap"
                    >
                      Ubah 683 M → 783 M
                    </button>
                    <button
                      onClick={() =>
                        setSandboxData((prev) => ({
                          ...prev,
                          statement: prev.statement + ' ',
                        }))
                      }
                      className="px-3 py-2 rounded-xl bg-white hover:bg-stone-100 border border-black/10 text-xs font-semibold text-stone-800 cursor-pointer whitespace-nowrap"
                    >
                      Tambah 1 Spasi
                    </button>
                    <button
                      onClick={() => setSandboxData(DEFAULT_SANDBOX)}
                      className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw size={13} />
                      <span>Reset Data Asli</span>
                    </button>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6 items-start">
                  {/* Left: Editable Archive Fields */}
                  <div className="bg-white rounded-2xl border border-black/10 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                        {sandboxMatch ? <Lock size={14} className="text-emerald-700" /> : <Unlock size={14} className="text-red-700" />}
                        Editor Data Sejarah Terbuka
                      </span>
                      <span className="text-xs text-stone-500">Edit langsung kolom mana saja</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label htmlFor="sb-site" className="block text-xs font-medium text-stone-600 mb-1">
                          Nama Situs / Prasasti
                        </label>
                        <input
                          id="sb-site"
                          type="text"
                          value={sandboxData.site}
                          onChange={(e) => setSandboxData({ ...sandboxData, site: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#faf8f4] border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b0000]/30"
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="sb-year" className="block text-xs font-medium text-stone-600 mb-1">
                            Tahun / Penanggalan
                          </label>
                          <input
                            id="sb-year"
                            type="text"
                            value={sandboxData.year}
                            onChange={(e) => setSandboxData({ ...sandboxData, year: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl bg-[#faf8f4] border border-black/10 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#8b0000]/30"
                          />
                        </div>
                        <div>
                          <label htmlFor="sb-region" className="block text-xs font-medium text-stone-600 mb-1">
                            Wilayah Administratif
                          </label>
                          <input
                            id="sb-region"
                            type="text"
                            value={sandboxData.region}
                            onChange={(e) => setSandboxData({ ...sandboxData, region: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl bg-[#faf8f4] border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b0000]/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="sb-statement" className="block text-xs font-medium text-stone-600 mb-1">
                          Pernyataan Sejarah Kurator
                        </label>
                        <textarea
                          id="sb-statement"
                          rows={3}
                          value={sandboxData.statement}
                          onChange={(e) => setSandboxData({ ...sandboxData, statement: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#faf8f4] border border-black/10 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#8b0000]/30"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: Live Cryptographic Avalanche Visualizer */}
                  <div className="bg-white rounded-2xl border border-black/10 p-6 space-y-5">
                    <div
                      className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                        sandboxMatch
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-red-50 border-red-300 text-red-950'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {sandboxMatch ? (
                          <ShieldCheck size={20} className="text-emerald-700 shrink-0" />
                        ) : (
                          <ShieldAlert size={20} className="text-red-700 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-sm">
                            {sandboxMatch ? 'INTEGRITAS UTUH (0% PERUBAHAN)' : 'DATA TELAH DIMODIFIKASI (MISMATCH)'}
                          </div>
                          <div className="text-xs opacity-85 font-mono tabular-nums">
                            {sandboxMatch
                              ? '64 dari 64 karakter heksadesimal cocok.'
                              : `Efek Avalanche: ${changedHexCount}/64 karakter hex berubah (${avalanchePct}%).`}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="text-xs font-medium text-stone-500 mb-1.5">
                          Sidik Jari Asli Terkunci di Smart Tourism Chain (SHA-256)
                        </div>
                        <div className="font-mono text-xs tabular-nums p-3.5 rounded-xl bg-stone-50 border border-black/10 break-all tracking-wider text-stone-800">
                          {sandboxAnchorHash}
                        </div>
                      </div>

                      <div className="flex items-center justify-center text-stone-400">
                        <Scale size={16} />
                      </div>

                      <div>
                        <div className="text-xs font-medium text-stone-500 mb-1.5">
                          Sidik Jari Data Saat Ini (Dihitung Langsung di Browser)
                        </div>
                        <div
                          className={`font-mono text-xs tabular-nums p-3.5 rounded-xl border break-all tracking-wider ${
                            sandboxMatch
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-red-50 border-red-200'
                          }`}
                        >
                          {sandboxCurrentHash.split('').map((char, idx) => {
                            const isDiff = sandboxAnchorHash[idx] !== char;
                            return (
                              <span
                                key={idx}
                                className={
                                  isDiff
                                    ? 'text-red-700 font-bold bg-red-200/70 rounded-[2px]'
                                    : 'text-emerald-800'
                                }
                              >
                                {char}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed pt-2 border-t border-black/5">
                      Prinsip inilah yang mendasari Smart Tourism Chain: siapa pun bebas membaca atau menafsirkan sejarah dengan AI, tetapi mengubah satu huruf pun pada arsip sumber akan langsung mengubah sidik jari kriptografinya dan tertolak oleh ledger.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
