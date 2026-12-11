export interface HasilAnalisisAI {
  prioritas: 'Tinggi' | 'Sedang' | 'Rendah';
  subtugas: string[];
  saran: string;
  sumber: 'Gemini AI' | 'Offline Smart Engine';
}

// Ganti dengan API Key dari Google AI Studio (awalan AIzaSy...) jika ingin mode online
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export async function analisisTugasDenganAI(
  judul: string,
  matkul: string,
  deadline: string
): Promise<HasilAnalisisAI> {
  if (GEMINI_API_KEY && GEMINI_API_KEY && navigator.onLine) {
    try {
      const prompt = `
        Kamu adalah asisten akademik mahasiswa. Analisis tugas kuliah berikut:
        - Judul Tugas: "${judul}"
        - Mata Kuliah: "${matkul}"
        - Deadline: "${deadline || 'Belum ditentukan'}"

        Balas HANYA dengan JSON valid tanpa markdown dengan struktur persis seperti ini:
        {
          "prioritas": "Tinggi" | "Sedang" | "Rendah",
          "subtugas": ["langkah 1", "langkah 2", "langkah 3"],
          "saran": "1 kalimat singkat tips pengerjaan"
        }
      `;

      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const teksJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const parsed = JSON.parse(teksJson);

        return {
          prioritas: parsed.prioritas || 'Sedang',
          subtugas: parsed.subtugas || [],
          saran: parsed.saran || 'Kerjakan bertahap dari bagian termudah.',
          sumber: 'Gemini AI'
        };
      }
    } catch (error) {
      console.warn('Gagal menghubungi Gemini API, beralih ke mode offline:', error);
    }
  }

  return analisisOfflineFallback(judul, deadline);
}

function analisisOfflineFallback(judul: string, deadline: string): HasilAnalisisAI {
  const teks = judul.toLowerCase();
  let skor = 0;

  if (/uas|uts|skripsi|sidang|final|proyek|project/.test(teks)) skor += 3;
  else if (/makalah|laporan|presentasi|ppt|praktikum|coding|aplikasi/.test(teks)) skor += 2;
  else skor += 1;

  if (deadline) {
    const selisihHari = Math.ceil(
      (new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (selisihHari <= 2) skor += 3;
    else if (selisihHari <= 5) skor += 2;
  }

  const prioritas: 'Tinggi' | 'Sedang' | 'Rendah' =
    skor >= 4 ? 'Tinggi' : skor >= 2 ? 'Sedang' : 'Rendah';

  let subtugas = [
    `Pahami instruksi & format pengumpulan "${judul}"`,
    'Kumpulkan referensi materi atau sumber pendukung',
    'Susun draf utama dan lakukan pengecekan ulang'
  ];

  if (/makalah|laporan/.test(teks)) {
    subtugas = [
      'Buat kerangka Bab 1 - Bab 3 dan cari jurnal referensi',
      'Tulis isi pembahasan dan lengkapi kutipan/daftar pustaka',
      'Rapikan margin, daftar isi, dan export ke format PDF'
    ];
  } else if (/coding|program|aplikasi|web|apk/.test(teks)) {
    subtugas = [
      'Rancang struktur data dan alur fitur utama',
      'Implementasi kode program dan uji coba tiap fungsi',
      'Perbaiki bug dan siapkan dokumentasi/screenshot hasil'
    ];
  }

  return {
    prioritas,
    subtugas,
    saran: 'Cicil 30 menit hari ini agar tidak menumpuk menjelang deadline.',
    sumber: 'Offline Smart Engine'
  };
}