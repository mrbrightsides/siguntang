/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  Printer,
  ExternalLink,
  Check,
  ShieldCheck,
  Award,
  Sparkles,
  QrCode,
  Copy,
  Loader2,
} from 'lucide-react';
import QRCode from 'qrcode';

const SIGUNTANG_LOGO_URL =
  '/assets/aistudio/Screenshot_2026-10-22_155014-removebg-preview_74b5b88f.png';

export interface PhysicalCertificateData {
  recipientName: string;
  title: string;
  category: string;
  nodeName?: string;
  oldMalayText?: string;
  pallawaScript?: string;
  indonesianTranslation?: string;
  curseProtectionFormula?: string;
  txHash: string;
  tokenId?: number | string;
  explorerUrl?: string;
  ipfsUri?: string;
  mintDate?: string;
}

interface PhysicalCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: PhysicalCertificateData | null;
}

export function PhysicalCertificateModal({
  isOpen,
  onClose,
  data,
}: PhysicalCertificateModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isGeneratingDownload, setIsGeneratingDownload] = useState(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const certificateRef = useRef<HTMLDivElement>(null);

  const verificationUrl =
    data?.explorerUrl ||
    (data?.txHash
      ? `https://sepolia.etherscan.io/tx/${data.txHash}`
      : 'https://siguntang.vercel.app');

  const displayTokenId = data?.tokenId
    ? `#STC-${String(data.tokenId).padStart(4, '0')}`
    : '#STC-5192-PROV';
  const displayDate =
    data?.mintDate ||
    new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  // Generate high-resolution QR code
  useEffect(() => {
    if (!isOpen || !verificationUrl) return;

    QRCode.toDataURL(verificationUrl, {
      width: 280,
      margin: 1,
      color: {
        dark: '#1a140d',
        light: '#ffffff00',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Gagal generate QR code:', err));
  }, [isOpen, verificationUrl]);

  if (!isOpen || !data) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  function wrapCanvasText(
    context: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
  ): string[] {
    const words = text.trim().split(/\s+/);
    if (words.length === 0) return [''];
    const lines: string[] = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine + ' ' + word;
      if (context.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  function drawRoundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Render dynamic, museum-grade 2400x1680 certificate canvas (shared by PNG download & 1-page A4 PDF Print)
  const renderCertificateToDataUrl = async (): Promise<string> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Gagal menginisialisasi canvas context');

    canvas.width = 2400;
    canvas.height = 1680;

    // Reset letterSpacing defensively so text metrics stay predictable
    if ('letterSpacing' in ctx) {
      (ctx as any).letterSpacing = '0px';
    }

    // 1. Latar Belakang Perkamen Emas Hangat dengan Radial Glow
    const baseGrad = ctx.createLinearGradient(0, 0, 2400, 1680);
    baseGrad.addColorStop(0, '#fdfaf3');
    baseGrad.addColorStop(0.5, '#f6efe2');
    baseGrad.addColorStop(1, '#ede1cd');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 2400, 1680);

    const centerGlow = ctx.createRadialGradient(1200, 780, 80, 1200, 780, 1150);
    centerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    centerGlow.addColorStop(1, 'rgba(197, 155, 39, 0.06)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, 2400, 1680);

    // 2. Watermark Songket Pulir Bintang Geometri Halus
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 132, 36, 0.075)';
    ctx.lineWidth = 1.5;
    const step = 120;
    for (let gx = 120; gx < 2280; gx += step) {
      for (let gy = 120; gy < 1560; gy += step) {
        ctx.beginPath();
        ctx.moveTo(gx, gy - 26);
        ctx.lineTo(gx + 26, gy);
        ctx.lineTo(gx, gy + 26);
        ctx.lineTo(gx - 26, gy);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();

    // Logo Resmi SIGUNTANG sebagai Watermark Latar Belakang (Opacity Rendah agar Tetap Terbaca Jelas)
    try {
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      logoImg.src = SIGUNTANG_LOGO_URL;
      const logoLoaded = await new Promise<boolean>((resolve) => {
        const timer = setTimeout(() => resolve(false), 2500);
        logoImg.onload = () => {
          clearTimeout(timer);
          resolve(logoImg.naturalWidth > 0);
        };
        logoImg.onerror = () => {
          clearTimeout(timer);
          resolve(false);
        };
      });

      if (logoLoaded) {
        const aspect = logoImg.naturalWidth / logoImg.naturalHeight || 1;
        const targetH = 860;
        const targetW = targetH * aspect;
        const drawX = 1200 - targetW / 2;
        const drawY = 850 - targetH / 2;

        ctx.save();
        ctx.globalAlpha = 0.085;
        drawRoundRect(ctx, drawX, drawY, targetW, targetH, Math.min(targetW, targetH) * 0.19);
        ctx.clip();
        ctx.drawImage(logoImg, drawX, drawY, targetW, targetH);
        ctx.restore();
      }
    } catch {
      // Abaikan jika logo gagal dimuat, tetap lanjut dengan motif songket & mandala
    }

    // Subtle Mandala Seal Watermark di sekeliling logo tengah
    ctx.save();
    ctx.translate(1200, 850);
    ctx.strokeStyle = 'rgba(139, 0, 0, 0.045)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 490, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 445, 0, Math.PI * 2);
    ctx.stroke();
    for (let a = 0; a < 16; a++) {
      ctx.rotate(Math.PI / 8);
      ctx.beginPath();
      ctx.moveTo(0, -445);
      ctx.lineTo(18, -490);
      ctx.lineTo(-18, -490);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    // 3. Bingkai Ganda Emas & Merah Keraton
    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 16;
    ctx.strokeRect(56, 56, 2288, 1568);

    const goldStroke = ctx.createLinearGradient(0, 0, 2400, 1680);
    goldStroke.addColorStop(0, '#b8860b');
    goldStroke.addColorStop(0.5, '#eab308');
    goldStroke.addColorStop(1, '#b8860b');
    ctx.strokeStyle = goldStroke;
    ctx.lineWidth = 6;
    ctx.strokeRect(80, 80, 2240, 1520);

    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 2;
    ctx.strokeRect(98, 98, 2204, 1484);

    // Sudut Ornamen Songket Tumpal
    const drawCorner = (cx: number, cy: number, rot: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = '#d4a017';
      ctx.fillStyle = '#8b0000';
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(96, 0);
      ctx.lineTo(96, 26);
      ctx.lineTo(26, 26);
      ctx.lineTo(26, 96);
      ctx.lineTo(0, 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(44, 44, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCorner(98, 98, 0);
    drawCorner(2302, 98, Math.PI / 2);
    drawCorner(2302, 1582, Math.PI);
    drawCorner(98, 1582, -Math.PI / 2);

    // 4. Pill Protocol Crest di Atas
    drawRoundRect(ctx, 880, 130, 640, 44, 22);
    ctx.fillStyle = 'rgba(139, 0, 0, 0.09)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 0, 0, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b0000';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('SMART TOURISM CHAIN PROTOCOL • EIP-5192', 1200, 159);

    // Header Institusi
    ctx.fillStyle = '#8b0000';
    ctx.font = 'bold 34px "Playfair Display", "Georgia", serif';
    ctx.fillText('KONSORSIUM PELESTARIAN CAGAR BUDAYA MARITIM NUSANTARA', 1200, 224);

    ctx.fillStyle = '#5c4838';
    ctx.font = '600 22px "Playfair Display", "Georgia", serif';
    ctx.fillText('RISET DOKTORAL DR. AKHMAD KHUDRI • UNIVERSITAS BINA DARMA', 1200, 262);

    // Garis pemisah emas
    ctx.strokeStyle = '#c59b27';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(640, 290);
    ctx.lineTo(1760, 290);
    ctx.stroke();
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.arc(1200, 290, 7, 0, Math.PI * 2);
    ctx.fill();

    // 5. Judul Piagam (Auto-Wrap & Auto-Fit supaya TIDAK PERNAH terpotong!)
    ctx.fillStyle = '#7a6452';
    ctx.font = 'bold 21px "Inter", sans-serif';
    ctx.fillText('PIAGAM PENGESAHAN RESMI', 1200, 336);

    const rawTitle = data.title.toUpperCase();
    let titleFontSize = 52;
    ctx.font = `bold ${titleFontSize}px "Playfair Display", "Georgia", serif`;
    let titleLines = wrapCanvasText(ctx, rawTitle, 1900);

    // Kecilkan sedikit bila lebih dari 2 baris
    while (titleLines.length > 2 && titleFontSize > 36) {
      titleFontSize -= 4;
      ctx.font = `bold ${titleFontSize}px "Playfair Display", "Georgia", serif`;
      titleLines = wrapCanvasText(ctx, rawTitle, 1900);
    }

    // Pastikan setiap baris tunggal muat di maxWidth
    titleLines.forEach((line) => {
      while (ctx.measureText(line).width > 1940 && titleFontSize > 30) {
        titleFontSize -= 2;
        ctx.font = `bold ${titleFontSize}px "Playfair Display", "Georgia", serif`;
      }
    });

    ctx.fillStyle = '#1c150d';
    let cursorY = 398;
    const titleLineHeight = Math.round(titleFontSize * 1.18);
    titleLines.forEach((line) => {
      ctx.fillText(line, 1200, cursorY);
      cursorY += titleLineHeight;
    });

    // 6. Teks Pengantar & Nama Penerima dengan Highlight Banner
    cursorY += 12;
    ctx.fillStyle = '#6b5744';
    ctx.font = 'italic 27px "Playfair Display", "Georgia", serif';
    ctx.fillText(
      'Dengan memuliakan keluhuran peradaban Sriwijaya dan kesucian air Sungai Musi, disahkan kepada:',
      1200,
      cursorY
    );

    cursorY += 74;
    const recipientText = data.recipientName.toUpperCase();
    let recipientFont = 68;
    ctx.font = `bold ${recipientFont}px "Playfair Display", "Georgia", serif`;
    while (ctx.measureText(recipientText).width > 1860 && recipientFont > 38) {
      recipientFont -= 4;
      ctx.font = `bold ${recipientFont}px "Playfair Display", "Georgia", serif`;
    }

    // Golden highlight glow di belakang nama
    const nameGlow = ctx.createLinearGradient(500, cursorY - 50, 1900, cursorY + 20);
    nameGlow.addColorStop(0, 'rgba(197, 155, 39, 0)');
    nameGlow.addColorStop(0.5, 'rgba(197, 155, 39, 0.14)');
    nameGlow.addColorStop(1, 'rgba(197, 155, 39, 0)');
    ctx.fillStyle = nameGlow;
    ctx.fillRect(500, cursorY - 54, 1400, 74);

    ctx.fillStyle = '#8b0000';
    ctx.fillText(recipientText, 1200, cursorY);

    ctx.strokeStyle = '#c59b27';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(640, cursorY + 22);
    ctx.lineTo(1760, cursorY + 22);
    ctx.stroke();

    // 7. Kartu Provenance Terstruktur di Bagian Tengah (Dinamis Mengisi Ruang Tengah!)
    const cardX = 220;
    const cardY = cursorY + 52;
    const cardW = 1960;
    const footerTopY = 1235;
    const cardH = Math.max(300, footerTopY - cardY - 26);

    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.66)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(197, 155, 39, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Ribbon atas di dalam kartu (3 info utama)
    drawRoundRect(ctx, cardX, cardY, cardW, 66, 28);
    ctx.fillStyle = 'rgba(139, 0, 0, 0.06)';
    ctx.fill();

    const simpulLabel = (data.nodeName || data.title).slice(0, 44);
    const metaChips = [
      `SIMPUL: ${simpulLabel}`,
      `KATEGORI: ${data.category.toUpperCase()}`,
      `TOKEN: ${displayTokenId}`,
    ];
    ctx.font = 'bold 19px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5c3a21';
    ctx.textAlign = 'left';
    ctx.fillText(metaChips[0], cardX + 36, cardY + 41);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b0000';
    ctx.fillText(metaChips[1], 1200, cardY + 41);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#5c3a21';
    ctx.fillText(metaChips[2], cardX + cardW - 36, cardY + 41);

    // Isi narasi dinamis di dalam kartu
    ctx.textAlign = 'center';
    let bodyY = cardY + 114;

    if (data.pallawaScript) {
      ctx.fillStyle = '#92400e';
      ctx.font = '34px "Times New Roman", serif';
      ctx.fillText(data.pallawaScript.slice(0, 56), 1200, bodyY);
      bodyY += 46;
    }

    if (data.oldMalayText) {
      ctx.fillStyle = '#4a3219';
      ctx.font = 'italic 24px "Playfair Display", "Georgia", serif';
      const wrappedMalay = wrapCanvasText(ctx, `"${data.oldMalayText}"`, 1760).slice(0, 2);
      wrappedMalay.forEach((line) => {
        ctx.fillText(line, 1200, bodyY);
        bodyY += 34;
      });
      bodyY += 12;
    }

    const mainNarrative =
      data.indonesianTranslation ||
      `Dengan ini disahkan bahwa pemegang sertifikat telah menuntaskan partisipasi pelestarian budaya pada ${data.nodeName || 'simpul cagar budaya SIGUNTANG'} serta tercatat resmi di ekosistem Smart Tourism Chain (STC). Sertifikat Soulbound EIP-5192 ini melekat permanen pada dompet digital penerima dan terlindungi verifikasi kriptografis.`;

    ctx.fillStyle = '#1c150d';
    ctx.font = '500 26px "Georgia", serif';
    const maxNarrativeWidth = 1780;
    const wrappedMain = wrapCanvasText(ctx, mainNarrative, maxNarrativeWidth);
    const maxBodyY = cardY + cardH - (data.curseProtectionFormula ? 115 : 75);
    for (const line of wrappedMain) {
      if (bodyY > maxBodyY) break;
      ctx.fillText(line, 1200, bodyY);
      bodyY += 36;
    }

    if (data.curseProtectionFormula && bodyY <= cardY + cardH - 70) {
      bodyY += 6;
      ctx.fillStyle = '#8b0000';
      ctx.font = 'italic 22px "Georgia", serif';
      const wrappedCurse = wrapCanvasText(
        ctx,
        `Sumpah Pelindung Sapatha: ${data.curseProtectionFormula}`,
        1760
      ).slice(0, 2);
      wrappedCurse.forEach((line) => {
        if (bodyY <= cardY + cardH - 54) {
          ctx.fillText(line, 1200, bodyY);
          bodyY += 28;
        }
      });
    }

    // Strip Kriptografi On-Chain & IPFS di bagian bawah kartu
    const stripY = cardY + cardH - 48;
    ctx.strokeStyle = 'rgba(197, 155, 39, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 30, stripY - 12);
    ctx.lineTo(cardX + cardW - 30, stripY - 12);
    ctx.stroke();

    const shortTx = data.txHash
      ? `${data.txHash.slice(0, 18)}...${data.txHash.slice(-12)}`
      : 'Sepolia-Verified';
    const shortIpfs = data.ipfsUri
      ? data.ipfsUri.length > 42
        ? `${data.ipfsUri.slice(0, 26)}...${data.ipfsUri.slice(-10)}`
        : data.ipfsUri
      : 'ERC-5192 Non-Transferable';

    ctx.font = '18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6b5744';
    ctx.textAlign = 'left';
    ctx.fillText(`TX HASH: ${shortTx}`, cardX + 36, stripY + 18);
    ctx.textAlign = 'right';
    ctx.fillText(`IPFS / LEDGER: ${shortIpfs}`, cardX + cardW - 36, stripY + 18);

    // 8. Footer: Meterai Wax Seal (Kiri), Tanda Tangan Ganda (Tengah), QR Code (Kanan)
    // Garis pemisah elegan di atas footer
    ctx.strokeStyle = 'rgba(197, 155, 39, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, footerTopY);
    ctx.lineTo(2180, footerTopY);
    ctx.stroke();

    // 8A. Wax Seal Berlapis (Kiri)
    const sealX = 330;
    const sealY = 1395;
    ctx.save();
    ctx.translate(sealX, sealY);
    // Scalloped outer ring
    ctx.fillStyle = '#6f0000';
    for (let i = 0; i < 20; i++) {
      ctx.rotate(Math.PI / 10);
      ctx.beginPath();
      ctx.arc(0, 92, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const sealGrad = ctx.createRadialGradient(sealX - 20, sealY - 20, 10, sealX, sealY, 92);
    sealGrad.addColorStop(0, '#b91c1c');
    sealGrad.addColorStop(1, '#7f0000');
    ctx.beginPath();
    ctx.arc(sealX, sealY, 90, 0, Math.PI * 2);
    ctx.fillStyle = sealGrad;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#d4a017';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sealX, sealY, 74, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fef08a';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('SIGUNTANG', sealX, sealY - 28);
    ctx.font = 'bold 21px "Playfair Display", serif';
    ctx.fillText('STC SEAL', sealX, sealY + 2);
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText('EIP-5192 SBT', sealX, sealY + 28);
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText('VERIFIED', sealX, sealY + 48);

    // Keterangan Meterai di sebelah kanan segel
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8b0000';
    ctx.font = 'bold 24px "Playfair Display", serif';
    ctx.fillText('Meterai STC Abadi', 450, 1365);
    ctx.fillStyle = '#4a3b30';
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillText('EIP-5192 IMMUTABLE LEDGER', 450, 1398);
    ctx.font = '19px "Georgia", serif';
    ctx.fillStyle = '#6b5744';
    ctx.fillText(`Terbit: ${displayDate}`, 450, 1430);
    ctx.fillText('Jaringan: Ethereum Sepolia', 450, 1458);

    // 8B. Blok Tanda Tangan Ganda (Tengah)
    ctx.textAlign = 'center';
    const sig1X = 1040;
    const sig2X = 1520;
    const sigLineY = 1435;

    ctx.font = 'italic 19px "Georgia", serif';
    ctx.fillStyle = '#6b5744';
    ctx.fillText('Kurator Balai Pelestarian Budaya', sig1X, 1335);
    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sig1X - 170, sigLineY);
    ctx.lineTo(sig1X + 170, sigLineY);
    ctx.stroke();
    ctx.font = 'bold 22px "Playfair Display", serif';
    ctx.fillStyle = '#1c150d';
    ctx.fillText('Tetua Adat Musi & Konsorsium', sig1X, sigLineY + 34);
    ctx.font = '17px "Inter", sans-serif';
    ctx.fillStyle = '#6b5744';
    ctx.fillText('Sumatera Selatan Nusantara', sig1X, sigLineY + 62);

    ctx.font = 'italic 19px "Georgia", serif';
    ctx.fillStyle = '#6b5744';
    ctx.fillText('Mengesahkan, Ketua Riset STC Protocol', sig2X, 1335);
    ctx.beginPath();
    ctx.moveTo(sig2X - 180, sigLineY);
    ctx.lineTo(sig2X + 180, sigLineY);
    ctx.stroke();
    ctx.font = 'bold 22px "Playfair Display", serif';
    ctx.fillStyle = '#1c150d';
    ctx.fillText('Dr. Akhmad Khudri', sig2X, sigLineY + 34);
    ctx.font = '17px "Inter", sans-serif';
    ctx.fillStyle = '#6b5744';
    ctx.fillText('Universitas Bina Darma Palembang', sig2X, sigLineY + 62);

    // 8C. QR Code Verifikasi On-Chain (Kanan)
    if (qrDataUrl) {
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      qrImg.src = qrDataUrl;
      await new Promise((resolve) => {
        qrImg.onload = resolve;
        qrImg.onerror = resolve;
      });

      const qrSize = 186;
      const qrx = 1970;
      const qry = 1270;
      drawRoundRect(ctx, qrx - 14, qry - 14, qrSize + 28, qrSize + 28, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#c59b27';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.drawImage(qrImg, qrx, qry, qrSize, qrSize);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8b0000';
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText('PINDAI VERIFIKASI', qrx + qrSize / 2, qry + qrSize + 40);
      ctx.font = '15px "Inter", sans-serif';
      ctx.fillStyle = '#4a3b30';
      ctx.fillText('Sepolia On-Chain Proof', qrx + qrSize / 2, qry + qrSize + 64);
    }

    return canvas.toDataURL('image/png', 1.0);
  };

  // Single-page A4 Landscape Print / Save as PDF via isolated hidden iframe (no 18-page DOM leak!)
  const handlePrint = async () => {
    setIsPreparingPrint(true);
    setActionError(null);
    try {
      const dataUrl = await renderCertificateToDataUrl();
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (!doc) {
        document.body.removeChild(iframe);
        window.print();
        return;
      }

      const safeTitleName = data.recipientName.replace(/[&<>"']/g, (ch) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch)
      );

      doc.open();
      doc.write(`<!DOCTYPE html>
<html>
<head>
  <title>Piagam Resmi STC - ${safeTitleName}</title>
  <style>
    @page { size: A4 landscape; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      background: #fbf7ee;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    img {
      width: 100vw;
      height: 100vh;
      object-fit: contain;
      display: block;
    }
  </style>
</head>
<body>
  <img id="cert-img" src="${dataUrl}" alt="Piagam Resmi STC" />
</body>
</html>`);
      doc.close();

      const img = doc.getElementById('cert-img') as HTMLImageElement | null;
      await new Promise<void>((resolve) => {
        if (!img || img.complete) {
          resolve();
          return;
        }
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });

      const cleanupIframe = () => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      };

      if (iframe.contentWindow) {
        iframe.contentWindow.onafterprint = cleanupIframe;
      }

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(cleanupIframe, 60000);
      }, 150);
    } catch (err) {
      console.error('Gagal menyiapkan cetak PDF 1 halaman:', err);
      setActionError('Gagal menyiapkan pratinjau cetak PDF. Silakan coba unduh PNG HD.');
    } finally {
      setIsPreparingPrint(false);
    }
  };

  // High-Resolution 2400x1680 Canvas PNG Downloader
  const handleDownloadImage = async () => {
    setIsGeneratingDownload(true);
    setActionError(null);
    try {
      const pngUrl = await renderCertificateToDataUrl();
      const downloadLink = document.createElement('a');
      const safeName = data.recipientName.replace(/[^a-zA-Z0-9]/g, '_');
      downloadLink.download = `Piagam-Resmi-STC-${safeName}-${Date.now()}.png`;
      downloadLink.href = pngUrl;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    } catch (err) {
      console.error('Gagal generate gambar piagam:', err);
      setActionError('Gagal mengunduh gambar piagam. Silakan gunakan tombol Cetak / Simpan PDF.');
    } finally {
      setIsGeneratingDownload(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          className="relative w-full max-w-5xl bg-stone-900 border border-amber-600/30 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[96vh] flex flex-col"
        >
          {/* Top Bar Controls */}
          <div className="flex items-center justify-between px-5 py-4 bg-black/60 border-b border-amber-900/40 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
                <Award size={20} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-amber-200">
                  Piagam Fisik Resmi Ber-QR Code
                </h3>
                <p className="text-xs text-stone-400">
                  Bukti Fisik Sertifikat Soulbound Token (ERC-5192) Terverifikasi On-Chain
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                title="Tutup"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Action Header Ribbon */}
          <div className="px-5 py-3 bg-[#8b0000]/25 border-b border-[#8b0000]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-100">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
              <span>
                Token berhasil dicatat secara abadi di smart contract Sepolia. Siap dicetak 1 halaman
                PDF A4 Landscape atau diunduh sebagai PNG HD.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono bg-black/40 px-2.5 py-1 rounded-md text-[11px] text-amber-300 border border-amber-500/20">
                {displayTokenId}
              </span>
            </div>
          </div>

          {/* Scrollable Certificate Sheet Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-950 flex flex-col items-center">
            <div
              ref={certificateRef}
              id="printable-stc-certificate"
              className="w-full max-w-4xl bg-gradient-to-br from-[#fcf8f0] via-[#f7f0e4] to-[#ede3d1] text-[#1c150d] p-6 sm:p-10 rounded-2xl shadow-2xl border-8 border-[#8b0000] relative overflow-hidden transition-all"
              style={{
                boxShadow:
                  '0 25px 50px -12px rgba(0, 0, 0, 0.7), inset 0 0 40px rgba(197, 155, 39, 0.15)',
              }}
            >
              {/* Background Logo Watermark (Low Opacity) */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0"
              >
                <img
                  src={SIGUNTANG_LOGO_URL}
                  alt=""
                  className="w-[290px] sm:w-[410px] h-auto object-contain opacity-[0.085] rounded-[2.25rem]"
                />
              </div>

              {/* Inner Gold Frame */}
              <div className="border-2 border-[#c59b27] p-5 sm:p-8 relative z-10">
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#8b0000]" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#8b0000]" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#8b0000]" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#8b0000]" />

                {/* Header Institusi */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#8b0000]/10 border border-[#8b0000]/20 rounded-full mb-2">
                    <Sparkles size={13} className="text-[#8b0000]" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#8b0000]">
                      Smart Tourism Chain Protocol • EIP-5192
                    </span>
                  </div>
                  <h1 className="font-serif text-lg sm:text-2xl font-bold tracking-widest text-[#8b0000] uppercase">
                    Konsorsium Pelestarian Cagar Budaya Maritim Nusantara
                  </h1>
                  <p className="text-[11px] font-serif uppercase tracking-wider text-[#634e3e]">
                    Riset Disertasi Doktoral Dr. Akhmad Khudri • Universitas Bina Darma
                  </p>
                  <div className="w-48 h-0.5 bg-[#c59b27] mx-auto mt-2" />
                </div>

                {/* Judul Piagam */}
                <div className="text-center mb-6">
                  <p className="text-xs uppercase tracking-widest text-[#7a6452] font-semibold mb-1">
                    Piagam Pengesahan Resmi
                  </p>
                  <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#1c150d] tracking-tight break-words">
                    {data.title}
                  </h2>
                </div>

                {/* Penerima Piagam */}
                <div className="text-center mb-6">
                  <p className="text-xs sm:text-sm font-serif italic text-[#634e3e] mb-2">
                    Dengan memohon keluhuran tanah air dan kesucian air Sungai Musi, disahkan
                    kepada:
                  </p>
                  <div className="inline-block relative">
                    <h3 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#8b0000] tracking-wide px-6 py-1 break-words">
                      {data.recipientName}
                    </h3>
                    <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#c59b27] to-transparent mt-1" />
                  </div>
                </div>

                {/* Konten Aksara Pallawa & Narasi */}
                <div className="space-y-4 mb-8 text-center max-w-2xl mx-auto">
                  {data.pallawaScript && (
                    <div className="p-3 bg-amber-900/5 rounded-xl border border-amber-900/10">
                      <p className="font-serif text-amber-950 text-base sm:text-lg tracking-widest font-medium">
                        {data.pallawaScript}
                      </p>
                    </div>
                  )}

                  {data.oldMalayText && (
                    <p className="font-serif italic text-xs sm:text-sm text-[#422e1b] leading-relaxed">
                      &quot;{data.oldMalayText}&quot;
                    </p>
                  )}

                  <p className="text-xs sm:text-sm text-[#2d2216] leading-relaxed">
                    {data.indonesianTranslation ||
                      'Telah membuktikan komitmen pelestarian budaya dan tercatat sebagai pemegang resmi Soulbound Token (Proof-of-Visit) pada jaringan terdistribusi Smart Tourism Chain (STC).'}
                  </p>

                  {data.curseProtectionFormula && (
                    <p className="text-[11px] font-serif italic text-[#8b0000] border-t border-amber-900/10 pt-2">
                      Sumpah Pelindung Sapatha: {data.curseProtectionFormula}
                    </p>
                  )}
                </div>

                {/* Footer Certificate: Seal, Signatures, and Interactive QR Code */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4 border-t border-[#c59b27]/40">
                  {/* Left: Wax Seal Emboss */}
                  <div className="flex items-center gap-3 justify-center md:justify-start">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#700000] via-[#8b0000] to-[#aa0000] border-4 border-[#c59b27] shadow-lg flex flex-col items-center justify-center text-amber-200 text-center shrink-0">
                      <span className="text-[9px] uppercase font-bold tracking-widest leading-none">
                        STC
                      </span>
                      <ShieldCheck size={22} className="my-0.5 text-amber-300" />
                      <span className="text-[8px] uppercase tracking-tighter leading-none">
                        VERIFIED
                      </span>
                    </div>
                    <div className="text-[11px] text-[#523e2d]">
                      <p className="font-bold text-[#8b0000]">Meterai STC Abadi</p>
                      <p className="font-mono text-[9px]">EIP-5192 IMMUTABLE</p>
                      <p className="text-[10px] text-gray-500">{displayDate}</p>
                    </div>
                  </div>

                  {/* Center: Signatures */}
                  <div className="text-center text-[11px] text-[#422f1f]">
                    <div className="mb-2">
                      <p className="font-serif italic text-gray-500">Mengesahkan,</p>
                      <p className="font-bold text-xs font-serif text-[#1c150d]">
                        Dr. Akhmad Khudri
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Ketua Riset STC • Univ. Bina Darma
                      </p>
                    </div>
                    <p className="font-mono text-[10px] text-[#8b0000] font-semibold">
                      Hash:{' '}
                      {data.txHash
                        ? `${data.txHash.slice(0, 10)}...${data.txHash.slice(-8)}`
                        : 'On-Chain Validated'}
                    </p>
                  </div>

                  {/* Right: Authentic QR Code */}
                  <div className="flex flex-col items-center md:items-end justify-center">
                    <div className="p-2 bg-white rounded-xl shadow-md border-2 border-[#c59b27] inline-block">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="QR Code Verifikasi On-Chain"
                          className="w-24 h-24 object-contain"
                        />
                      ) : (
                        <div className="w-24 h-24 flex items-center justify-center bg-gray-100 text-gray-400">
                          <QrCode size={36} />
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8b0000] mt-1 text-center md:text-right">
                      Pindai untuk Verifikasi
                    </p>
                    <p className="text-[9px] text-[#634e3e] text-center md:text-right">
                      Integritas Anti-Manipulasi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Inline Action Error Banner (replaces window.alert) */}
          {actionError && (
            <div className="px-5 py-2 bg-red-950/80 border-t border-red-700/50 text-xs text-red-200 flex items-center justify-between gap-2 shrink-0">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="text-red-300 hover:text-white text-[11px] font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Bottom Action Buttons Bar */}
          <div className="p-4 bg-stone-900 border-t border-amber-900/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-amber-200 rounded-xl text-xs font-medium border border-stone-700 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              >
                {copiedLink ? (
                  <Check size={14} className="text-emerald-400" />
                ) : (
                  <Copy size={14} />
                )}
                <span>{copiedLink ? 'Link Tersalin!' : 'Salin Link Verifikasi'}</span>
              </button>

              <a
                href={verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-xl text-xs font-medium border border-stone-700 flex items-center gap-2 transition-all whitespace-nowrap"
              >
                <ExternalLink size={14} />
                <span className="hidden sm:inline">Buka On-Chain Explorer</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isPreparingPrint || isGeneratingDownload}
                onClick={handlePrint}
                className="px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-bold border border-amber-500/30 flex items-center gap-2 transition-all cursor-pointer shadow-sm whitespace-nowrap disabled:opacity-50"
              >
                {isPreparingPrint ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Printer size={15} />
                )}
                <span>{isPreparingPrint ? 'Menyiapkan PDF...' : 'Cetak / Simpan PDF (1 Hal)'}</span>
              </button>

              <button
                type="button"
                disabled={isGeneratingDownload || isPreparingPrint}
                onClick={handleDownloadImage}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 text-stone-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {isGeneratingDownload ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Download size={15} />
                )}
                <span>
                  {isGeneratingDownload ? 'Membuat Gambar HD...' : 'Unduh Gambar Piagam (PNG HD)'}
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
