/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  Video, 
  MoreVertical, 
  Send, 
  Paperclip, 
  Smile, 
  ArrowLeft,
  Check,
  CheckCheck,
  Camera,
  Mic
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot' | 'system';
  timestamp: string;
  type?: 'text' | 'image' | 'divider';
  imageUrl?: string;
  customTimestamp?: string;
}

const CHAT_SEQUENCE: Omit<Message, 'id' | 'timestamp'>[] = [
  // Scenario 1: Siti Rahma (Doesn't have NIB, creates one)
  { type: 'divider', text: 'Skenario 1: Belum Punya NIB', sender: 'system' },
  { sender: 'user', text: 'Permisi Saya mau daftar sertifikasi halal', type: 'text', customTimestamp: '08.45' },
  { sender: 'bot', text: 'Assalamualaikum warahmatullahi wabarakatuh, Bu.\n\nSelamat datang di layanan sertifikasi halal resmi BPJPH dan MUI. Saya siap bantu ibu urus semua dokumennya langsung dari WhatsApp ini — dari awal sampai sertifikat halal jadi.', type: 'text', customTimestamp: '08.45' },
  { sender: 'bot', text: 'Sebelum kita mulai, ibu sudah punya NIB (Nomor Induk Berusaha) belum?', type: 'text', customTimestamp: '08.46' },
  { sender: 'user', text: 'belum punya', type: 'text', customTimestamp: '08.46' },
  { sender: 'bot', text: 'Tidak apa-apa Bu, nanti kita buat dulu bersama-sama.\n\nNIB itu semacam KTP resminya usaha ibu — gratis dari pemerintah dan biasanya selesai dalam satu jam. Setelah NIB jadi, kita langsung lanjut daftar sertifikasi halalnya.', type: 'text', customTimestamp: '08.47' },
  { sender: 'bot', text: 'Kita mulai ya, Bu. Tolong kirimkan foto KTP ibu ke sini.', type: 'text', customTimestamp: '08.47' },
  { sender: 'user', text: 'ini ktp saya', type: 'image', imageUrl: 'https://picsum.photos/seed/ktp/400/250', customTimestamp: '08.48' },
  { sender: 'bot', text: 'Foto sudah saya terima, saya baca dulu sebentar ya Bu...', type: 'text', customTimestamp: '08.48' },
  { sender: 'bot', text: 'Alhamdulillah, data KTP ibu sudah terbaca dengan jelas:\n\nNama: Siti Rahma\nNIK: 3273xxxxxxxxxxxx\nAlamat: Jl. Melati No.12, Kel. Cigadung, Kec. Cibeunying, Bandung', type: 'text', customTimestamp: '08.49' },
  { sender: 'bot', text: 'Sudah betul semua Bu?', type: 'text', customTimestamp: '08.49' },
  { sender: 'user', text: 'iya betul', type: 'text', customTimestamp: '08.50' },
  { sender: 'bot', text: 'Baik, saya catat ya Bu Siti. Sekarang, boleh minta alamat email ibu yang aktif? Nanti dipakai untuk bikin akun pendaftaran.', type: 'text', customTimestamp: '08.50' },
  { sender: 'user', text: 'sitirahma@gmail.com', type: 'text', customTimestamp: '08.51' },
  { sender: 'bot', text: 'Terima kasih. Usaha ibu namanya apa?', type: 'text', customTimestamp: '08.51' },
  { sender: 'user', text: 'kue brownies bu siti', type: 'text', customTimestamp: '08.52' },
  { sender: 'bot', text: 'Ibu jualan apa saja? Ceritain santai saja ya, tidak perlu formal.', type: 'text', customTimestamp: '08.52' },
  { sender: 'user', text: 'bikin kue brownies sama kue kering, dijual dari rumah dan di instagram', type: 'text', customTimestamp: '08.53' },
  { sender: 'bot', text: 'Dalam sebulan kira-kira omzetnya berapa Bu? Pilih angka yang paling mendekati:\n\n1. Kurang dari 1 juta\n2. 1–5 juta\n3. 5–25 juta\n4. Lebih dari 25 juta', type: 'text', customTimestamp: '08.53' },
  { sender: 'user', text: '2', type: 'text', customTimestamp: '08.54' },
  { sender: 'bot', text: 'Sempurna Bu, semua data sudah lengkap. Saya proses pendaftaran NIB-nya sekarang, mohon tunggu sebentar...', type: 'text', customTimestamp: '08.54' },
  { sender: 'bot', text: 'Bu Siti, sebentar lagi ada kode 6 angka masuk ke HP ibu lewat SMS. Tolong kirimkan kode itu ke sini ya — seperti biasa kalau daftar aplikasi online.', type: 'text', customTimestamp: '08.55' },
  { sender: 'user', text: '482917', type: 'text', customTimestamp: '08.56' },
  { sender: 'bot', text: 'Nomor NIB: 1234567890123\nNama usaha: Kue Brownies Bu Siti\nTanggal terbit: 5 April 2025\n\nDokumen NIB sudah tersimpan otomatis di sistem pemerintah ya Bu.', type: 'text', customTimestamp: '08.57' },
  { sender: 'bot', text: 'Mau langsung lanjut daftar sertifikasi halalnya sekarang, atau istirahat dulu? Kalau nanti, saya akan ingatkan ibu besok.', type: 'text', customTimestamp: '08.57' },
  { sender: 'user', text: 'lanjut aja sekarang', type: 'text', customTimestamp: '08.58' },
  { sender: 'bot', text: 'Baik Bu, kita lanjut! Tolong foto semua kemasan bahan yang ibu pakai ya — tepung, gula, minyak, mentega, coklat, semua. Tidak perlu satu per satu, bisa kirim beberapa foto sekaligus.', type: 'text', customTimestamp: '09.15' },
  { sender: 'user', text: 'ini bahan bahan saya', type: 'image', imageUrl: 'https://picsum.photos/seed/bahan1/400/300', customTimestamp: '09.17' },
  { sender: 'bot', text: 'Foto sudah saya terima, saya periksa satu per satu ya Bu...', type: 'text', customTimestamp: '09.17' },
  { sender: 'bot', text: 'Ini hasil pemeriksaan saya Bu:\n\nTepung Terigu Bogasari — Halal MUI\nGula Pasir Gulaku — Halal MUI\nCokelat Bubuk Van Houten — Halal MUI\nTelur — bahan alami, aman\nGelatin Swann — belum ada sertifikat halal Indonesia\n\nAda satu bahan yang perlu kita selesaikan dulu Bu.', type: 'text', customTimestamp: '09.18' },
  { sender: 'user', text: 'hah, gelatin itu kenapa? saya kira aman', type: 'text', customTimestamp: '09.19' },
  { sender: 'bot', text: 'Saya jelaskan ya Bu. Gelatin itu bisa berasal dari sapi, ikan, atau babi. Kalau dari sapi atau ikan — halal. Kalau dari babi — haram.\n\nGelatin Swann belum terdaftar sertifikat halalnya di Indonesia, jadi kita belum bisa pastikan asalnya dari mana.\nBisa ibu cek di dus kemasannya, ada tulisan "Beef", "Fish", atau "Pork"?', type: 'text', customTimestamp: '09.19' },
  { sender: 'user', text: 'ada tulisan pork gelatin', type: 'text', customTimestamp: '09.21' },
  { sender: 'bot', text: 'Bahan ini tidak bisa digunakan Bu. Pork artinya babi, hukumnya haram.\n\nTapi jangan khawatir, ada bahan pengganti yang fungsinya sama, mudah dicari, and sudah jelas halal:\n\n1. Nutrijell — Halal MUI, ada di Indomaret dan Alfamart\n2. Agar-agar Swallow Globe — Halal MUI, fungsi sama persis\n3. Gelatin Sapi Cap Bangau — khusus halal, tersedia di toko bahan kue\n\nKalau ibu ganti salah satu dari ini, produk ibu bisa lanjut didaftarkan. Mau pilih yang mana Bu?', type: 'text', customTimestamp: '09.22' },
  { sender: 'user', text: 'saya ganti nutrijell aja, gampang dicarinya', type: 'text', customTimestamp: '09.23' },
  { sender: 'bot', text: 'Baik Bu, saya catat — gelatin diganti Nutrijell.\n\nSemua bahan sekarang sudah aman dan halal!\n\nSelanjutnya saya mau tanya sedikit soal cara ibu membuat produknya ya.', type: 'text', customTimestamp: '09.23' },
  { sender: 'bot', text: 'Ibu membuat produknya di dapur rumah sendiri?', type: 'text', customTimestamp: '09.23' },
  { sender: 'user', text: 'iya di dapur rumah sendiri', type: 'text', customTimestamp: '09.24' },
  { sender: 'bot', text: 'Alat masaknya — khusus untuk buat kue ini, atau dipakai bergantian untuk masak lain juga?', type: 'text', customTimestamp: '09.24' },
  { sender: 'user', text: 'dipakai untuk masak lain juga tapi selalu dicuci bersih dulu', type: 'text', customTimestamp: '09.25' },
  { sender: 'bot', text: 'Baik Bu, sudah saya catat semua. Boleh ceritain singkat cara bikin brownies-nya? Tidak perlu detail, urutan besarnya saja.', type: 'text', customTimestamp: '09.25' },
  { sender: 'user', text: 'campurkan telur sama gula, masukkan tepung sama coklat, aduk rata, terus oven 30 menit', type: 'text', customTimestamp: '09.27' },
  { sender: 'bot', text: 'Sempurna Bu, sudah cukup. Semua data produksi sudah lengkap. Kita lanjut ke tahap konfirmasi ya.', type: 'text', customTimestamp: '09.27' },
  { sender: 'bot', text: 'Bu Siti, sebelum saya kirimkan ke sistem BPJPH, izin saya bacakan dulu ringkasan datanya ya:\n\nNama: Siti Rahma\nNIB: 1234567890123\nNama usaha: Kue Brownies Bu Siti\nProduk: Brownies Coklat, Kue Nastar\nBahan: Tepung Bogasari, Gula Gulaku, Nutrijell, Coklat Van Houten, Mentega Orchid, Telur\nProses: Dibuat di dapur rumah pribadi, alat dicuci bersih sebelum digunakan\nSkema: Self Declare — Gratis (Program SEHATI 2025)\n\nSemua sudah betul Bu?', type: 'text', customTimestamp: '10.45' },
  { sender: 'user', text: 'sudah betul semua', type: 'text', customTimestamp: '10.46' },
  { sender: 'bot', text: 'Baik Bu, saya kirimkan sekarang...', type: 'text', customTimestamp: '10.46' },
  { sender: 'bot', text: 'Permohonan berhasil dikirimkan ke BPJPH!\n\nNomor permohonan: SP-2025-0847291\nSkema: Self Declare (Gratis)\nP3H pendamping: Ibu Dewi Susanti\nWilayah: Bandung Tengah\nEstimasi kunjungan: 3–5 hari kerja', type: 'text', customTimestamp: '10.47' },
  { sender: 'bot', text: 'Bu Dewi dari BPJPH akan menghubungi ibu langsung untuk mengatur jadwal kunjungan ke tempat produksi. Ibu cukup siapkan bahan-bahan yang sudah kita catat tadi ya.', type: 'text', customTimestamp: '10.47' },
  { sender: 'bot', text: 'Saya akan kirimkan pengingat kalau ada kabar baru dari BPJPH.', type: 'text', customTimestamp: '10.47' },
  { sender: 'user', text: 'makasih banyak ya, gampang banget ternyata prosesnya', type: 'text', customTimestamp: '10.48' },
  { sender: 'bot', text: 'Sama-sama Bu Siti, semoga usahanya semakin berkah dan produknya makin laris ya.\n\nKalau ada pertanyaan atau butuh bantuan lagi, ibu bisa chat ke sini kapan saja.', type: 'text', customTimestamp: '10.48' },
  { type: 'divider', text: '— 4 hari kemudian —', sender: 'system' },
  { sender: 'bot', text: 'Bu Siti, ada kabar dari BPJPH! Bu Dewi dijadwalkan kunjungan ke rumah ibu besok, Kamis 10 April 2025 pukul 10.00 pagi.\n\nTidak perlu nervous Bu, kunjungannya santai saja. Cukup siapkan bahan-bahan tadi dan pastikan dapur bersih. Bu Dewi orangnya ramah kok.', type: 'text', customTimestamp: 'Rabu 07.00' },
  { sender: 'user', text: 'oke siap, terima kasih ya', type: 'text', customTimestamp: 'Rabu 07.15' },
  { sender: 'bot', text: 'Sama-sama Bu, semoga lancar kunjungannya. Insya Allah sertifikat halalnya segera terbit.', type: 'text', customTimestamp: 'Rabu 07.16' },

  // Scenario 2: Hj. Romlah (Already has NIB)
  { type: 'divider', text: 'Skenario 2: Sudah Punya NIB', sender: 'system' },
  { sender: 'bot', text: 'Assalamualaikum Bu, selamat datang di layanan sertifikasi halal BPJPH dan MUI.\n\nIbu sudah punya NIB (Nomor Induk Berusaha) belum?', type: 'text', customTimestamp: '09.00' },
  { sender: 'user', text: 'sudah punya', type: 'text', customTimestamp: '09.00' },
  { sender: 'bot', text: 'Alhamdulillah, proses ibu jadi lebih cepat. Boleh sebutkan nomor NIB-nya, Bu? Biasanya 13 angka.', type: 'text', customTimestamp: '09.01' },
  { sender: 'user', text: '1234567890123', type: 'text', customTimestamp: '09.01' },
  { sender: 'bot', text: 'Saya cek sebentar ya Bu...', type: 'text', customTimestamp: '09.02' },
  { sender: 'bot', text: 'Nama usaha: Katering Hj. Romlah\nPemilik: Romlah binti Karso\n\nIni usaha ibu ya?', type: 'text', customTimestamp: '09.02' },
  { sender: 'user', text: 'iya betul itu saya', type: 'text', customTimestamp: '09.03' },
  { sender: 'bot', text: 'Baik Bu Romlah! Langsung kita mulai pendaftaran sertifikasi halalnya.\n\nProduk apa saja yang mau ibu daftarkan? Sebutkan satu per satu boleh.', type: 'text', customTimestamp: '09.03' },
  { sender: 'user', text: 'rendang, opor ayam, sama nasi kuning', type: 'text', customTimestamp: '09.04' },
  { sender: 'bot', text: 'Saya catat 3 produk ya Bu:\n1. Rendang\n2. Opor Ayam\n3. Nasi Kuning\n\nProduk-produk ini dijual dalam kemasan berlabel, atau langsung tanpa kemasan?', type: 'text', customTimestamp: '09.04' },
  { sender: 'user', text: 'pakai wadah plastik tapi tidak ada label tercetak', type: 'text', customTimestamp: '09.05' },
  { sender: 'bot', text: 'Tidak apa-apa Bu, produk seperti itu tetap bisa didaftarkan. Sekarang tolong foto semua bahan yang ibu pakai ya — santan, bumbu, minyak, kecap, semuanya. Boleh beberapa foto sekaligus.', type: 'text', customTimestamp: '09.05' },

  // Scenario 3: Nurhayati (Doesn't know what NIB is)
  { type: 'divider', text: 'Skenario 3: Edukasi NIB', sender: 'system' },
  { sender: 'bot', text: 'Assalamualaikum Bu, selamat datang di layanan sertifikasi halal resmi BPJPH dan MUI.\n\nIbu sudah punya NIB belum?', type: 'text', customTimestamp: '10.00' },
  { sender: 'user', text: 'emang NIB itu apa ya?', type: 'text', customTimestamp: '10.01' },
  { sender: 'bot', text: 'Saya jelaskan sebentar ya Bu.\n\nNIB itu seperti KTP resminya usaha ibu — surat izin dari pemerintah yang menyatakan usaha ibu legal. Gratis and biasanya selesai dalam satu jam.\n\nSertifikat Halal itu logo halal di produk ibu — bukti bahwa produk ibu sudah dicek dan dijamin halal oleh BPJPH dan MUI.\n\nUntuk bisa daftar sertifikat halal, NIB harus ada dulu Bu. Seperti syarat wajibnya.', type: 'text', customTimestamp: '10.01' },
  { sender: 'user', text: 'oh gitu, berarti saya perlu dua duanya dong', type: 'text', customTimestamp: '10.02' },
  { sender: 'bot', text: 'Betul Bu! Urutannya begini:\n\n1. Buat NIB dulu — sekitar 30–60 menit, saya bantu penuh\n2. Langsung lanjut daftar sertifikat halal\n\nSemuanya ibu cukup chat di sini saja, tidak perlu buka website apapun. Mau mulai sekarang?', type: 'text', customTimestamp: '10.02' },
  { sender: 'user', text: 'mau, tapi saya gaptek loh, bisa kan?', type: 'text', customTimestamp: '10.03' },
  { sender: 'bot', text: 'Bisa banget Bu, tenang saja! Ibu cukup balas pesan dan kirim foto — persis seperti WhatsApp biasa. Semua yang teknis saya yang urus.', type: 'text', customTimestamp: '10.03' },
  { sender: 'bot', text: 'Kita mulai ya. Tolong kirimkan foto KTP ibu ke sini.', type: 'text', customTimestamp: '10.03' },
  { sender: 'user', text: 'sebentar ya saya ambil ktp dulu', type: 'text', customTimestamp: '10.04' },
  { sender: 'bot', text: 'Iya Bu, tidak perlu buru-buru. Saya tunggu di sini.', type: 'text', customTimestamp: '10.04' },
  { sender: 'user', text: 'IMG_20250401.jpg', type: 'image', imageUrl: 'https://picsum.photos/seed/ktp2/400/250', customTimestamp: '10.08' },
  { sender: 'bot', text: 'Foto diterima, saya baca dulu sebentar ya Bu...', type: 'text', customTimestamp: '10.08' },
  { sender: 'bot', text: 'Alhamdulillah terbaca dengan baik. Data KTP ibu:\n\nNama: Nurhayati\nNIK: 3471xxxxxxxxxxxx\nAlamat: Jl. Flamboyan No.3, Kel. Condongcatur, Sleman, DI Yogyakarta\n\nSudah betul Bu?', type: 'text', customTimestamp: '10.09' },

  // Scenario 4: Pemeriksaan Bahan & Mitigasi Risiko
  { type: 'divider', text: 'Skenario 4: Pemeriksaan Bahan & Mitigasi', sender: 'system' },
  { sender: 'bot', text: 'Sekarang tolong foto semua kemasan bahan yang ibu pakai ya — tepung, gula, minyak, mentega, coklat, semua. Tidak perlu satu per satu, bisa kirim beberapa foto sekaligus.', type: 'text', customTimestamp: '09.15' },
  { sender: 'user', text: 'bahan1.jpg', type: 'image', imageUrl: 'https://picsum.photos/seed/bahan1/400/300', customTimestamp: '09.17' },
  { sender: 'user', text: 'bahan2.jpg', type: 'image', imageUrl: 'https://picsum.photos/seed/bahan2/400/300', customTimestamp: '09.17' },
  { sender: 'user', text: 'bahan3.jpg', type: 'image', imageUrl: 'https://picsum.photos/seed/bahan3/400/300', customTimestamp: '09.17' },
  { sender: 'user', text: 'ini bahan bahan saya', type: 'text', customTimestamp: '09.17' },
  { sender: 'bot', text: 'Foto sudah saya terima, saya periksa satu per satu ya Bu...', type: 'text', customTimestamp: '09.17' },
  { sender: 'bot', text: 'Ini hasil pemeriksaan saya Bu:\n\nTepung Terigu Bogasari — Halal MUI\nGula Pasir Gulaku — Halal MUI\nCokelat Bubuk Van Houten — Halal MUI\nTelur — bahan alami, aman\nGelatin Swann — belum ada sertifikat halal Indonesia\n\nAda satu bahan yang perlu kita selesaikan dulu Bu.', type: 'text', customTimestamp: '09.18' },
  { sender: 'user', text: 'hah, gelatin itu kenapa? saya kira aman', type: 'text', customTimestamp: '09.19' },
  { sender: 'bot', text: 'Saya jelaskan ya Bu. Gelatin itu bisa berasal dari sapi, ikan, atau babi. Kalau dari sapi atau ikan — halal. Kalau dari babi — haram.\n\nGelatin Swann belum terdaftar sertifikat halalnya di Indonesia, jadi kita belum bisa pastikan asalnya dari mana.\nBisa ibu cek di dus kemasannya, ada tulisan "Beef", "Fish", atau "Pork"?', type: 'text', customTimestamp: '09.19' },
  { sender: 'user', text: 'ada tulisan pork gelatin', type: 'text', customTimestamp: '09.21' },
  { sender: 'bot', text: 'Bahan ini tidak bisa digunakan Bu. Pork artinya babi, hukumnya haram.\n\nTapi jangan khawatir, ada bahan pengganti yang fungsinya sama, mudah dicari, dan sudah jelas halal:\n\n1. Nutrijell — Halal MUI, ada di Indomaret dan Alfamart\n2. Agar-agar Swallow Globe — Halal MUI, fungsi sama persis\n3. Gelatin Sapi Cap Bangau — khusus halal, tersedia di toko bahan kue\n\nKalau ibu ganti salah satu dari ini, produk ibu bisa lanjut didaftarkan. Mau pilih yang mana Bu?', type: 'text', customTimestamp: '09.22' },
  { sender: 'user', text: 'saya ganti nutrijell aja, gampang dicarinya', type: 'text', customTimestamp: '09.23' },
  { sender: 'bot', text: 'Baik Bu, saya catat — gelatin diganti Nutrijell.\n\nSemua bahan sekarang sudah aman dan halal!\n\nSelanjutnya saya mau tanya sedikit soal cara ibu membuat produknya ya.', type: 'text', customTimestamp: '09.23' },
  { sender: 'bot', text: 'Ibu membuat produknya di dapur rumah sendiri?', type: 'text', customTimestamp: '09.23' },
  { sender: 'user', text: 'iya di dapur rumah sendiri', type: 'text', customTimestamp: '09.24' },
  { sender: 'bot', text: 'Alat masaknya — khusus untuk buat kue ini, atau dipakai bergantian untuk masak lain juga?', type: 'text', customTimestamp: '09.24' },
  { sender: 'user', text: 'dipakai untuk masak lain juga tapi selalu dicuci bersih dulu', type: 'text', customTimestamp: '09.25' },
  { sender: 'bot', text: 'Baik Bu, sudah saya catat semua. Boleh ceritain singkat cara bikin brownies-nya? Tidak perlu detail, urutan besarnya saja.', type: 'text', customTimestamp: '09.25' },
  { sender: 'user', text: 'campurkan telur sama gula, masukkan tepung sama coklat, aduk rata, terus oven 30 menit', type: 'text', customTimestamp: '09.27' },
  { sender: 'bot', text: 'Sempurna Bu, sudah cukup. Semua data produksi sudah lengkap. Kita lanjut ke tahap konfirmasi ya.', type: 'text', customTimestamp: '09.27' },

  // Scenario 5: Konfirmasi & Pengajuan
  { type: 'divider', text: 'Skenario 5: Konfirmasi & Pengajuan', sender: 'system' },
  { sender: 'bot', text: 'Bu Siti, sebelum saya kirimkan ke sistem BPJPH, izin saya bacakan dulu ringkasan datanya ya:\n\nNama: Siti Rahma\nNIB: 1234567890123\nNama usaha: Kue Brownies Bu Siti\nProduk: Brownies Coklat, Kue Nastar\nBahan: Tepung Bogasari, Gula Gulaku, Nutrijell, Coklat Van Houten, Mentega Orchid, Telur\nProses: Dibuat di dapur rumah pribadi, alat dicuci bersih sebelum digunakan\nSkema: Self Declare — Gratis (Program SEHATI 2025)\n\nSemua sudah betul Bu?', type: 'text', customTimestamp: '10.45' },
  { sender: 'user', text: 'sudah betul semua', type: 'text', customTimestamp: '10.46' },
  { sender: 'bot', text: 'Baik Bu, saya kirimkan sekarang...', type: 'text', customTimestamp: '10.46' },
  { sender: 'bot', text: 'Permohonan berhasil dikirimkan ke BPJPH!\n\nNomor permohonan: SP-2025-0847291\nSkema: Self Declare (Gratis)\nP3H pendamping: Ibu Dewi Susanti\nWilayah: Bandung Tengah\nEstimasi kunjungan: 3–5 hari kerja', type: 'text', customTimestamp: '10.47' },
  { sender: 'bot', text: 'Bu Dewi dari BPJPH akan menghubungi ibu langsung untuk mengatur jadwal kunjungan ke tempat produksi. Ibu cukup siapkan bahan-bahan yang sudah kita catat tadi ya.', type: 'text', customTimestamp: '10.47' },
  { sender: 'bot', text: 'Saya akan kirimkan pengingat kalau ada kabar baru dari BPJPH.', type: 'text', customTimestamp: '10.47' },
  { sender: 'user', text: 'makasih banyak ya, gampang banget ternyata prosesnya', type: 'text', customTimestamp: '10.48' },
  { sender: 'bot', text: 'Sama-sama Bu Siti, semoga usahanya semakin berkah dan produknya makin laris ya.\n\nKalau ada pertanyaan atau butuh bantuan lagi, ibu bisa chat ke sini kapan saja.', type: 'text', customTimestamp: '10.48' },
  { type: 'divider', text: '— 4 hari kemudian —', sender: 'system' },
  { sender: 'bot', text: 'Bu Siti, ada kabar dari BPJPH! Bu Dewi dijadwalkan kunjungan ke rumah ibu besok, Kamis 10 April 2025 pukul 10.00 pagi.\n\nTidak perlu nervous Bu, kunjungannya santai saja. Cukup siapkan bahan-bahan tadi dan pastikan dapur bersih. Bu Dewi orangnya ramah kok.', type: 'text', customTimestamp: 'Rabu 07.00' },
  { sender: 'user', text: 'oke siap, terima kasih ya', type: 'text', customTimestamp: 'Rabu 07.15' },
  { sender: 'bot', text: 'Sama-sama Bu, semoga lancar kunjungannya. Insya Allah sertifikat halalnya segera terbit.', type: 'text', customTimestamp: 'Rabu 07.16' },
];

export default function App() {
  const [view, setView] = useState<'landing' | 'chat'>('landing');

  if (view === 'landing') {
    return <LandingPage onStartChat={() => setView('chat')} />;
  }

  return <WhatsAppClone onBack={() => setView('landing')} />;
}

function LandingPage({ onStartChat }: { onStartChat: () => void }) {
  return (
    <div className="min-h-screen bg-md-surface font-sans text-md-on-surface selection:bg-md-secondary-container selection:text-md-on-secondary-container">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-md-outline/10 bg-md-surface/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-md-primary text-white shadow-md overflow-hidden">
              <img 
                src="https://raw.githubusercontent.com/Haliq-AI/assets/main/logo-haliq.png" 
                alt="HALIQ Logo" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "https://api.dicebear.com/7.x/initials/svg?seed=HALIQ&backgroundColor=6750A4";
                }}
              />
            </div>
            <span className="text-2xl font-bold tracking-tight text-md-on-surface">
              HALIQ<span className="text-md-primary">.</span>
            </span>
          </div>
          <div className="hidden md:block">
            <div className="flex items-center gap-8 text-sm font-medium text-md-on-surface-variant">
              <a href="#features" className="hover:text-md-primary transition-colors duration-200">Fitur</a>
              <a href="#how-it-works" className="hover:text-md-primary transition-colors duration-200">Cara Kerja</a>
              <a href="#impact" className="hover:text-md-primary transition-colors duration-200">Dampak</a>
              <button 
                onClick={onStartChat}
                className="rounded-full bg-md-primary px-8 py-2.5 text-sm font-medium text-white shadow-sm hover:shadow-md hover:bg-md-primary/90 transition-all duration-300 ease-md-standard active:scale-95"
              >
                Coba Prototype
              </button>
            </div>
          </div>
          <button className="md:hidden text-md-on-surface-variant p-2 rounded-full hover:bg-md-on-surface/5 transition-colors">
            <MoreVertical className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-32 lg:pb-40">
        {/* Organic Blur Shapes */}
        <div className="absolute top-0 left-1/2 -z-10 h-[800px] w-[800px] -translate-x-1/2 rounded-full bg-md-primary/10 blur-[120px]" />
        <div className="absolute -top-40 -right-40 -z-10 h-[600px] w-[600px] rounded-full bg-md-secondary-container/30 blur-[100px]" />
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.2, 0, 0, 1] }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-md-secondary-container px-4 py-1.5 text-sm font-medium text-md-on-secondary-container">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-md-primary opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-md-primary"></span>
                </span>
                Your Halal Intelligence
              </div>
              <h1 className="mt-8 text-5xl font-bold tracking-tight text-md-on-surface sm:text-7xl leading-[1.1]">
                Percepat Sertifikasi <br />
                <span className="text-md-primary">Halal UMKM</span> dengan AI
              </h1>
              <p className="mt-8 text-xl leading-relaxed text-md-on-surface-variant max-w-xl">
                HALIQ adalah asisten cerdas berbasis AI yang mengotomasi mitigasi risiko keharaman. 
                Dari pendaftaran NIB hingga deteksi bahan syubhat via OCR, kami memastikan produk Anda <span className="text-md-on-surface font-medium underline decoration-md-primary/30 decoration-2 underline-offset-4">Audit-Ready</span>.
              </p>
              <div className="mt-12 flex flex-wrap gap-4">
                <button 
                  onClick={onStartChat}
                  className="group flex items-center gap-3 rounded-full bg-md-primary px-10 py-5 text-lg font-bold text-white shadow-lg shadow-md-primary/20 hover:bg-md-primary/90 hover:shadow-xl transition-all duration-300 ease-md-standard active:scale-95"
                >
                  Mulai Chat Sekarang
                  <ArrowLeft className="h-6 w-6 rotate-180 transition-transform group-hover:translate-x-1" />
                </button>
                <button className="flex items-center gap-2 rounded-full bg-white px-10 py-5 text-lg font-bold text-md-on-surface ring-1 ring-md-outline/20 hover:bg-md-surface-container transition-all duration-300 active:scale-95">
                  Pelajari Lebih Lanjut
                </button>
              </div>
              <div className="mt-12 flex items-center gap-6 text-sm text-md-on-surface-variant">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <img 
                      key={i}
                      className="h-10 w-10 rounded-full border-2 border-md-surface bg-md-surface-container-low" 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} 
                      alt="User"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>
                <p className="font-medium">Dipercaya oleh <span className="text-md-on-surface font-bold">500+ UMKM</span> di seluruh Indonesia</p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, ease: [0.2, 0, 0, 1], delay: 0.2 }}
              className="relative"
            >
              {/* Phone Mockup with MD3 Styling */}
              <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-[3.5rem] border-[12px] border-md-on-surface bg-md-on-surface shadow-2xl">
                <div className="aspect-[9/19.5] bg-md-surface-container overflow-hidden relative">
                  {/* Mock WhatsApp UI with MD3 Colors */}
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }} />
                  <div className="h-full flex flex-col pt-10">
                    <div className="bg-md-primary p-4 flex items-center gap-3 text-white">
                      <div className="h-10 w-10 rounded-full bg-white/20" />
                      <div className="flex-1">
                        <div className="h-3.5 w-32 bg-white/40 rounded-full" />
                        <div className="mt-1.5 h-2.5 w-16 bg-white/20 rounded-full" />
                      </div>
                    </div>
                    <div className="flex-1 p-5 space-y-5">
                      <div className="bg-white p-4 rounded-3xl rounded-tl-none shadow-sm max-w-[85%]">
                        <div className="h-2.5 w-full bg-md-surface-container-low rounded-full" />
                        <div className="mt-2.5 h-2.5 w-2/3 bg-md-surface-container-low rounded-full" />
                      </div>
                      <div className="bg-md-secondary-container p-4 rounded-3xl rounded-tr-none shadow-sm max-w-[85%] ml-auto">
                        <div className="h-2.5 w-full bg-md-primary/20 rounded-full" />
                      </div>
                      <div className="bg-white p-4 rounded-3xl rounded-tl-none shadow-sm max-w-[85%]">
                        <div className="h-36 w-full bg-md-surface-container-low rounded-2xl mb-3 flex items-center justify-center">
                          <Camera className="h-10 w-10 text-md-outline/30" />
                        </div>
                        <div className="h-2.5 w-full bg-md-surface-container-low rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating MD3 Badges */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-8 top-1/4 rounded-3xl bg-white p-5 shadow-xl ring-1 ring-md-outline/10"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-md-primary/10 p-3 text-md-primary">
                    <Camera className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-md-on-surface">OCR Detection</p>
                    <p className="text-xs text-md-on-surface-variant">Scan bahan otomatis</p>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute -left-12 bottom-1/4 rounded-3xl bg-white p-5 shadow-xl ring-1 ring-md-outline/10"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
                    <Mic className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-md-on-surface">Human Pacing</p>
                    <p className="text-xs text-md-on-surface-variant">Interaksi natural</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-md-surface-container py-32 rounded-[4rem] mx-4 sm:mx-6 lg:mx-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-lg font-bold uppercase tracking-widest text-md-primary">Fitur Unggulan</h2>
            <p className="mt-4 text-4xl font-bold tracking-tight text-md-on-surface sm:text-5xl">
              Solusi Regtech Cerdas untuk UMKM
            </p>
            <p className="mt-6 text-lg text-md-on-surface-variant">
              Kami menggabungkan kecerdasan buatan dengan kepatuhan syariah untuk memberikan pengalaman sertifikasi terbaik.
            </p>
          </div>
          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Otomasi Mitigasi Risiko",
                desc: "Deteksi otomatis 'Titik Kritis Halal' untuk mencegah penggunaan bahan syubhat.",
                icon: <CheckCheck className="h-7 w-7" />,
                color: "bg-md-primary/10 text-md-primary"
              },
              {
                title: "Akselerasi Legalitas",
                desc: "Percepat perolehan NIB dan Sertifikat Halal melalui satu antarmuka chat.",
                icon: <Phone className="h-7 w-7" />,
                color: "bg-blue-100 text-blue-600"
              },
              {
                title: "Smart Substitution",
                desc: "Rekomendasi bahan pengganti halal jika bahan awal terdeteksi berisiko.",
                icon: <Smile className="h-7 w-7" />,
                color: "bg-amber-100 text-amber-600"
              },
              {
                title: "Audit-Ready Docs",
                desc: "Menghasilkan dokumen kepatuhan yang siap dikirim langsung ke SIHALAL API.",
                icon: <Paperclip className="h-7 w-7" />,
                color: "bg-md-tertiary/10 text-md-tertiary"
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group rounded-[2rem] bg-md-surface p-10 shadow-sm ring-1 ring-md-outline/5 transition-all duration-300 hover:shadow-xl"
              >
                <div className={`inline-flex rounded-2xl p-4 transition-transform duration-300 group-hover:scale-110 ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="mt-8 text-2xl font-bold text-md-on-surface">{feature.title}</h3>
                <p className="mt-4 text-md-on-surface-variant leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center max-w-3xl mx-auto">
            <h2 className="text-lg font-bold uppercase tracking-widest text-md-primary">Alur Kerja</h2>
            <p className="mt-4 text-4xl font-bold tracking-tight text-md-on-surface sm:text-5xl">
              Sederhana, Cepat, & Terpercaya
            </p>
          </div>
          <div className="mt-24">
            <div className="grid gap-16 lg:grid-cols-3">
              {[
                { step: "01", title: "Input Foto", desc: "Foto label komposisi bahan atau KTP Anda melalui WhatsApp." },
                { step: "02", title: "Proses AI", desc: "OCR mengekstrak data dan mesin risiko mendeteksi titik kritis secara real-time." },
                { step: "03", title: "Output Audit", desc: "Sistem menghasilkan dokumen pendaftaran yang siap dikirim ke regulator." }
              ].map((item, i) => (
                <div key={i} className="group relative">
                  <div className="text-8xl font-black text-md-surface-container absolute -top-12 -left-6 select-none transition-colors duration-300 group-hover:text-md-primary/10">
                    {item.step}
                  </div>
                  <div className="relative z-10 pl-4">
                    <h3 className="text-2xl font-bold text-md-on-surface">{item.title}</h3>
                    <p className="mt-4 text-lg text-md-on-surface-variant leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" className="mx-4 sm:mx-6 lg:mx-8 mb-24">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[4rem] bg-md-primary px-8 py-24 text-white relative">
          {/* Atmospheric Blur Shapes */}
          <div className="absolute top-0 right-0 h-[500px] w-[500px] rounded-full bg-white/10 blur-[80px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-md-tertiary/20 blur-[60px] translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10 grid gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl leading-tight">Dampak Nyata bagi Ekosistem Halal</h2>
              <p className="mt-8 text-xl text-white/80 leading-relaxed">
                Kami membantu meningkatkan penyerapan kuota sertifikasi nasional dengan menekan tingkat kesalahan input data secara real-time.
              </p>
              <dl className="mt-12 grid grid-cols-2 gap-10">
                {[
                  { val: "50%", label: "Efisiensi waktu penyiapan dokumen" },
                  { val: "30%", label: "Penurunan kesalahan administratif" },
                  { val: "3.5jt", label: "Target sertifikat per tahun" },
                  { val: "100%", label: "Digitalisasi proses hulu ke hilir" }
                ].map((stat, i) => (
                  <div key={i}>
                    <dt className="text-5xl font-black text-white">{stat.val}</dt>
                    <dd className="mt-3 text-sm font-medium text-white/70 uppercase tracking-widest">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-[2.5rem] bg-white/10 p-10 backdrop-blur-md ring-1 ring-white/20 shadow-2xl">
              <blockquote className="text-2xl font-medium italic text-white leading-relaxed">
                "HALIQ mengubah proses sertifikasi yang tadinya reaktif menjadi proaktif. UMKM kini memiliki kepastian kelolosan sebelum mendaftar."
              </blockquote>
              <div className="mt-10 flex items-center gap-5">
                <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center font-bold text-xl">BI</div>
                <div>
                  <p className="text-lg font-bold">Analisis Sistem</p>
                  <p className="text-white/60">Halal Value Chain Support</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="relative overflow-hidden rounded-[4rem] bg-md-surface-container px-8 py-24 shadow-sm ring-1 ring-md-outline/5"
          >
            <div className="absolute top-0 left-0 h-full w-full opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #6750A4 1px, transparent 0)', backgroundSize: '32px 32px' }} />
            <h2 className="relative text-4xl font-bold tracking-tight text-md-on-surface sm:text-6xl">
              Siap Menjadi UMKM <br />
              <span className="text-md-primary">Halal Terpercaya?</span>
            </h2>
            <p className="relative mx-auto mt-8 max-w-2xl text-xl text-md-on-surface-variant leading-relaxed">
              Bergabunglah dengan ribuan pengusaha lainnya yang telah mempermudah proses sertifikasi mereka dengan HALIQ.
            </p>
            <div className="relative mt-12 flex justify-center">
              <button 
                onClick={onStartChat}
                className="rounded-full bg-md-primary px-12 py-6 text-2xl font-bold text-white shadow-xl shadow-md-primary/20 hover:bg-md-primary/90 hover:shadow-2xl transition-all duration-300 ease-md-standard active:scale-95"
              >
                Coba Prototype Sekarang
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-md-outline/10 py-20 bg-md-surface-container-low">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-md-primary text-white overflow-hidden shadow-sm">
              <img 
                src="https://raw.githubusercontent.com/Haliq-AI/assets/main/logo-haliq.png" 
                alt="HALIQ Logo" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "https://api.dicebear.com/7.x/initials/svg?seed=HALIQ&backgroundColor=6750A4";
                }}
              />
            </div>
            <span className="text-2xl font-bold tracking-tight text-md-on-surface">
              HALIQ<span className="text-md-primary">.</span>
            </span>
          </div>
          <div className="flex justify-center gap-8 text-sm font-medium text-md-on-surface-variant mb-10">
            <a href="#" className="hover:text-md-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-md-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-md-primary transition-colors">Contact Us</a>
          </div>
          <p className="text-sm text-md-on-surface-variant/60">
            &copy; 2025 HALIQ: Your Halal Intelligence. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function WhatsAppClone({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentIndex < CHAT_SEQUENCE.length) {
      const nextMsg = CHAT_SEQUENCE[currentIndex];
      
      const delay = nextMsg.type === 'divider' ? 500 : (nextMsg.sender === 'bot' ? 1500 : 1000);

      if (nextMsg.sender === 'bot') {
        setIsTyping(true);
      }

      const timer = setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [
          ...prev, 
          { 
            ...nextMsg, 
            id: Date.now(), 
            timestamp: nextMsg.customTimestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
          }
        ]);
        setCurrentIndex(prev => prev + 1);
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [currentIndex]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col h-screen bg-[#efeae2] font-sans text-[#111b21]">
      {/* Header */}
      <header className="bg-[#008069] px-4 py-4 flex items-center justify-between shadow-sm z-10 text-white">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 rounded-full hover:bg-white/10 transition-colors active:scale-90"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div className="relative">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=HalalCert" 
              alt="Profile" 
              className="w-12 h-12 rounded-full bg-white/20 p-0.5 border border-white/20"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25d366] border-2 border-[#008069] rounded-full" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Layanan Sertifikasi Halal</h1>
            <p className="text-xs font-medium text-white/80">Online • HALIQ AI</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2.5 rounded-full hover:bg-white/10 text-white transition-colors">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-full hover:bg-white/10 text-white transition-colors">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-full hover:bg-white/10 text-white transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-3 scroll-smooth"
        style={{ 
          backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
          backgroundBlendMode: 'overlay',
          backgroundColor: '#efeae2'
        }}
      >
        <div className="flex justify-center mb-8">
          <span className="bg-[#d1d7db]/80 text-[11px] px-4 py-1.5 rounded-full shadow-sm uppercase font-bold tracking-wider text-[#54656f]">
            Hari Ini
          </span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg, index) => {
            if (msg.type === 'divider') {
              return (
                <div key={msg.id} className="flex justify-center my-10">
                  <span className="bg-[#f0f2f5] border border-[#d1d7db] text-[12px] px-6 py-2 rounded-full shadow-sm font-bold text-[#54656f]">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isFirstInGroup = index === 0 || messages[index - 1].sender !== msg.sender || messages[index - 1].type === 'divider';
            
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} ${isFirstInGroup ? 'mt-6' : 'mt-1'}`}
              >
                <div 
                  className={`max-w-[85%] px-4 pt-3 pb-2 shadow-sm relative transition-all duration-300 ${
                    msg.sender === 'user' 
                      ? `bg-[#dcf8c6] text-[#111b21] rounded-[1.5rem] ${isFirstInGroup ? 'rounded-tr-none' : ''}` 
                      : `bg-white text-[#111b21] rounded-[1.5rem] ${isFirstInGroup ? 'rounded-tl-none' : ''} border border-black/5`
                  }`}
                >
                  {msg.type === 'image' && (
                    <div className="mb-3 mt-1">
                      <img 
                        src={msg.imageUrl} 
                        alt="Attachment" 
                        className="rounded-2xl w-full max-w-xs border border-black/5 shadow-sm"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <p className="text-[15px] whitespace-pre-wrap leading-relaxed break-words pb-4 font-medium">
                      {msg.text}
                    </p>
                    
                    <div className="absolute bottom-0 right-0 flex items-center gap-1.5 select-none pb-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-tighter text-[#667781]">
                        {msg.timestamp}
                      </span>
                      {msg.sender === 'user' && (
                        <CheckCheck className="w-4 h-4 text-[#53bdeb]" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-start mt-4"
          >
            <div className="bg-white px-5 py-4 rounded-[1.5rem] rounded-tl-none shadow-sm border border-black/5">
              <div className="flex gap-1.5 items-center">
                <div className="w-2 h-2 bg-[#667781] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-[#667781] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-[#667781] rounded-full animate-bounce"></div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Input Area */}
      <footer className="bg-[#f0f2f5] px-4 py-4 flex items-center gap-3 border-t border-black/5">
        <div className="flex gap-1">
          <button className="p-2 rounded-full hover:bg-black/5 text-[#54656f] transition-colors">
            <Smile className="w-6 h-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-black/5 text-[#54656f] transition-colors">
            <Paperclip className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 bg-white rounded-full px-5 py-3 flex items-center shadow-inner border border-black/5">
          <input 
            type="text" 
            placeholder="Ketik pesan..." 
            className="flex-1 outline-none text-[15px] bg-transparent text-[#111b21] placeholder:text-[#667781]/50 font-medium"
            readOnly
          />
          <button className="p-1 rounded-full hover:bg-black/5 text-[#54656f] transition-colors">
            <Camera className="w-5 h-5" />
          </button>
        </div>
        <button className="bg-[#00a884] p-4 rounded-full cursor-pointer shadow-lg shadow-black/10 hover:bg-[#008f6f] transition-all active:scale-90">
          {currentIndex < CHAT_SEQUENCE.length ? (
            <Send className="w-6 h-6 text-white" />
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </button>
      </footer>
    </div>
  );
}
