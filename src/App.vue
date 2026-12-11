<template>
  <ion-app>
    <ion-page class="management-page" :style="customBgStyle">
      <!-- Navbar Header -->
      <ion-header class="ion-no-border navbar-custom">
        <ion-toolbar class="transparent-toolbar">
          <ion-title class="app-title">
            <ion-icon :icon="sparklesOutline" class="title-icon" />
            <span>Management<span class="highlight">Task</span></span>
          </ion-title>

          <ion-buttons slot="end">
            <ion-button class="icon-btn" @click="bukaSettings(true)">
              <ion-icon slot="icon-only" :icon="colorPaletteOutline" />
            </ion-button>
            <ion-button class="icon-btn" @click="bukaLogin(true)">
              <ion-icon slot="icon-only" :icon="personCircleOutline" />
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content :fullscreen="true" class="main-content">
        <!-- User Greeting -->
        <div class="user-greeting">
          <p class="greet-sub">Halo, {{ user.nama || 'Mahasiswa' }} 👋</p>
          <p class="greet-desc">Kelola &amp; selesaikan tugas dengan analisis AI.</p>
        </div>

        <!-- Hero Header & Progres -->
        <div class="hero-section">
          <div class="summary-card">
            <div class="summary-top">
              <div>
                <p class="summary-subtitle">Dashboard Tugas</p>
                <h2 class="summary-title">{{ tugasSelesai }} dari {{ totalTugas }} Selesai</h2>
              </div>
              <div class="percent-circle">
                <span class="percent-text">{{ persenProgres }}%</span>
              </div>
            </div>

            <div class="progress-bar-container">
              <div class="progress-bar-fill" :style="{ width: persenProgres + '%' }"></div>
            </div>

            <div class="stats-grid">
              <div class="stat-pill">
                <ion-icon :icon="layersOutline" class="stat-icon icon-yellow" />
                <div class="stat-info">
                  <span class="stat-num">{{ totalTugas }}</span>
                  <span class="stat-lbl">Total</span>
                </div>
              </div>
              <div class="stat-pill">
                <ion-icon :icon="timeOutline" class="stat-icon icon-white" />
                <div class="stat-info">
                  <span class="stat-num">{{ totalTugas - tugasSelesai }}</span>
                  <span class="stat-lbl">Belum</span>
                </div>
              </div>
              <div class="stat-pill">
                <ion-icon :icon="checkmarkDoneCircleOutline" class="stat-icon icon-green" />
                <div class="stat-info">
                  <span class="stat-num">{{ tugasSelesai }}</span>
                  <span class="stat-lbl">Selesai</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Segment Filter -->
        <div class="filter-wrapper">
          <ion-segment v-model="filterAktif" class="custom-segment" mode="ios">
            <ion-segment-button value="semua">
              <ion-label>Semua ({{ totalTugas }})</ion-label>
            </ion-segment-button>
            <ion-segment-button value="belum">
              <ion-label>Belum</ion-label>
            </ion-segment-button>
            <ion-segment-button value="selesai">
              <ion-label>Selesai</ion-label>
            </ion-segment-button>
          </ion-segment>
        </div>

        <!-- Task List -->
        <div v-if="tugasTersaring.length > 0" class="task-list">
          <div
            v-for="item in tugasTersaring"
            :key="item.id"
            class="task-card"
            :class="{ 'is-completed': item.selesai, ['priority-' + item.prioritas.toLowerCase()]: true }"
          >
            <div class="task-checkbox-wrapper">
              <ion-checkbox
                :checked="item.selesai"
                class="custom-checkbox"
                @ionChange="setSelesai(item.id, $event.detail.checked)"
              />
            </div>

            <div class="task-body">
              <div class="task-header">
                <span class="matkul-badge">
                  <ion-icon :icon="bookOutline" />
                  {{ item.matkul }}
                </span>
                <span class="priority-badge" :class="kelasPrioritas(item.prioritas)">
                  <ion-icon :icon="flagOutline" />
                  {{ item.prioritas }}
                </span>
                <span v-if="item.sumberAi" class="ai-source-badge">
                  <ion-icon :icon="hardwareChipOutline" />
                  {{ item.sumberAi }}
                </span>
              </div>

              <h3 class="task-title">{{ item.judul }}</h3>

              <!-- AI Advice Box -->
              <div v-if="item.saran" class="ai-saran-box">
                <ion-icon :icon="bulbOutline" class="saran-icon" />
                <p class="saran-text">{{ item.saran }}</p>
              </div>

              <!-- Subtask Checklist -->
              <div v-if="item.subtugas && item.subtugas.length > 0" class="subtask-wrapper">
                <p class="subtask-title">Subtugas ({{ hitungSubselesai(item) }}/{{ item.subtugas.length }}):</p>
                <div
                  v-for="(sub, idx) in item.subtugas"
                  :key="idx"
                  class="subtask-item"
                  @click="toggleSubtugas(item.id, idx)"
                >
                  <ion-icon :icon="sub.selesai ? checkmarkCircle : ellipseOutline" class="sub-check-icon" />
                  <span :class="{ 'sub-done': sub.selesai }">{{ sub.teks }}</span>
                </div>
              </div>

              <div class="task-footer">
                <div class="date-chip">
                  <ion-icon :icon="calendarOutline" />
                  <span>{{ formatTanggal(item.deadline) }}</span>
                </div>

                <ion-button fill="clear" class="delete-btn" @click="konfirmasiHapus(item)">
                  <ion-icon slot="icon-only" :icon="trashOutline" />
                </ion-button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="empty-state">
          <div class="empty-icon-glow">
            <ion-icon :icon="checkmarkCircleOutline" />
          </div>
          <h3>Belum Ada Tugas</h3>
          <p>Tekan tombol <strong>+</strong> di bawah untuk menambah tugas baru.</p>
        </div>

        <!-- Tombol FAB -->
        <ion-fab slot="fixed" vertical="bottom" horizontal="end" class="custom-fab">
          <ion-fab-button class="glow-fab" @click="bukaModal(true)">
            <ion-icon :icon="add" />
          </ion-fab-button>
        </ion-fab>

        <!-- Modal Custom Background -->
        <ion-modal :is-open="settingsTerbuka" class="custom-modal" @didDismiss="bukaSettings(false)">
          <ion-header class="ion-no-border">
            <ion-toolbar class="modal-toolbar">
              <ion-title>Tampilan &amp; Background</ion-title>
              <ion-buttons slot="end">
                <ion-button color="light" @click="bukaSettings(false)">Tutup</ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="modal-content ion-padding">
            <div class="bg-settings-container">
              <label class="input-label">Pilih Preset Tema</label>
              <div class="bg-grid">
                <div
                  v-for="bg in listBgPreset"
                  :key="bg.id"
                  class="bg-option"
                  :class="{ active: currentBg.id === bg.id }"
                  :style="{ background: bg.previewStyle }"
                  @click="pilihBg(bg)"
                >
                  <span>{{ bg.nama }}</span>
                </div>
              </div>

              <!-- Upload Galeri Lokal HP -->
              <div class="custom-photo-section ion-margin-top">
                <label class="input-label">Foto dari Galeri / Penyimpanan HP</label>

                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  style="display: none"
                  @change="handleFileUpload"
                />

                <ion-button
                  expand="block"
                  fill="outline"
                  class="upload-btn"
                  @click="bukaGaleri"
                >
                  <ion-icon slot="start" :icon="imageOutline" />
                  Pilih Foto dari Galeri HP
                </ion-button>

                <div v-if="customImgUrl" class="preview-box">
                  <img :src="customImgUrl" alt="Preview Background" class="preview-img" />
                  <div class="preview-actions">
                    <span class="preview-label">Foto Terpasang</span>
                    <ion-button size="small" color="danger" fill="clear" @click="hapusFotoCustom">
                      Hapus Foto
                    </ion-button>
                  </div>
                </div>
              </div>
            </div>
          </ion-content>
        </ion-modal>

        <!-- Modal Profil User -->
        <ion-modal :is-open="loginTerbuka" class="custom-modal" @didDismiss="bukaLogin(false)">
          <ion-header class="ion-no-border">
            <ion-toolbar class="modal-toolbar">
              <ion-title>Profil Pengguna</ion-title>
              <ion-buttons slot="end">
                <ion-button color="light" @click="bukaLogin(false)">Tutup</ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="modal-content ion-padding">
            <div class="form-container">
              <div class="input-group">
                <label class="input-label">Nama Panggilan</label>
                <div class="input-box">
                  <ion-input v-model="userForm.nama" placeholder="Contoh: Budi" class="custom-input" />
                </div>
              </div>
              <div class="input-group">
                <label class="input-label">NIM / Kampus</label>
                <div class="input-box">
                  <ion-input v-model="userForm.nim" placeholder="Contoh: 2104001" class="custom-input" />
                </div>
              </div>
              <ion-button expand="block" class="submit-btn" @click="simpanProfil">Simpan Profil</ion-button>
            </div>
          </ion-content>
        </ion-modal>

        <!-- Modal Tambah Tugas (dengan Analisis AI) -->
        <ion-modal :is-open="modalTerbuka" class="custom-modal" @didDismiss="bukaModal(false)">
          <ion-header class="ion-no-border">
            <ion-toolbar class="modal-toolbar">
              <ion-title>Tambah Tugas</ion-title>
              <ion-buttons slot="end">
                <ion-button color="light" @click="bukaModal(false)">Batal</ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="modal-content ion-padding">
            <form @submit.prevent="simpanTugas" class="form-container">
              <div class="input-group">
                <label class="input-label">Judul Tugas</label>
                <div class="input-box">
                  <ion-input
                    v-model="form.judul"
                    placeholder="Contoh: Makalah Pancasila"
                    class="custom-input"
                    required
                  />
                </div>
              </div>

              <div class="input-group">
                <label class="input-label">Mata Kuliah</label>
                <div class="input-box">
                  <ion-input
                    v-model="form.matkul"
                    placeholder="Contoh: Kewarganegaraan"
                    class="custom-input"
                    required
                  />
                </div>
              </div>

              <div class="input-group">
                <label class="input-label">Deadline</label>
                <div class="input-box">
                  <ion-input
                    v-model="form.deadline"
                    type="date"
                    class="custom-input"
                    required
                  />
                </div>
              </div>

              <!-- Tombol Auto AI -->
              <ion-button
                type="button"
                expand="block"
                fill="outline"
                class="ai-btn"
                :disabled="loadingAi"
                @click="jalankanAnalisisAi"
              >
                <ion-icon slot="start" :icon="sparklesOutline" />
                {{ loadingAi ? 'Menganalisis dengan AI...' : 'Analisis Tugas dengan AI' }}
              </ion-button>

              <!-- Preview Hasil AI -->
              <div v-if="hasilAi" class="ai-preview-card">
                <p class="preview-title">
                  <ion-icon :icon="hardwareChipOutline" /> Hasil {{ hasilAi.sumber }}
                </p>
                <p class="preview-saran">💡 {{ hasilAi.saran }}</p>
                <div class="preview-sub-list">
                  <span v-for="(s, i) in hasilAi.subtugas" :key="i" class="sub-chip">
                    • {{ s }}
                  </span>
                </div>
              </div>

              <div class="input-group">
                <label class="input-label">Prioritas</label>
                <div class="priority-selector">
                  <button
                    type="button"
                    v-for="opt in ['Rendah', 'Sedang', 'Tinggi']"
                    :key="opt"
                    class="priority-opt-btn"
                    :class="[
                      'opt-' + opt.toLowerCase(),
                      { active: form.prioritas === opt }
                    ]"
                    @click="form.prioritas = opt as Prioritas"
                  >
                    <ion-icon :icon="flagOutline" />
                    {{ opt }}
                  </button>
                </div>
              </div>

              <ion-button expand="block" type="submit" class="submit-btn">
                Simpan Tugas
              </ion-button>
            </form>
          </ion-content>
        </ion-modal>
      </ion-content>
    </ion-page>
  </ion-app>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import {
  IonApp, IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonSegment, IonSegmentButton, IonLabel, IonCheckbox,
  IonButton, IonIcon, IonFab, IonFabButton, IonModal,
  IonButtons, IonInput, alertController
} from '@ionic/vue';
import {
  add, trashOutline, calendarOutline, bookOutline,
  checkmarkCircleOutline, sparklesOutline, timeOutline,
  flagOutline, layersOutline, checkmarkDoneCircleOutline,
  colorPaletteOutline, personCircleOutline, bulbOutline,
  checkmarkCircle, ellipseOutline, hardwareChipOutline,
  imageOutline
} from 'ionicons/icons';
import { analisisTugasDenganAI, type HasilAnalisisAI } from './Services/aihelper';

type Prioritas = 'Tinggi' | 'Sedang' | 'Rendah';

interface SubTugasItem {
  teks: string;
  selesai: boolean;
}

interface Tugas {
  id: number;
  judul: string;
  matkul: string;
  deadline: string;
  prioritas: Prioritas;
  selesai: boolean;
  saran?: string;
  sumberAi?: string;
  subtugas?: SubTugasItem[];
}

interface BgOption {
  id: string;
  nama: string;
  previewStyle: string;
  style: Record<string, string>;
}

const STORAGE_KEY = 'management_task_data_v1';
const BG_STORAGE_KEY = 'management_task_bg_v1';
const USER_STORAGE_KEY = 'management_task_user_v1';

const daftarTugas = ref<Tugas[]>([]);
const filterAktif = ref<'semua' | 'belum' | 'selesai'>('semua');
const modalTerbuka = ref(false);
const settingsTerbuka = ref(false);
const loginTerbuka = ref(false);
const loadingAi = ref(false);
const hasilAi = ref<HasilAnalisisAI | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);

const user = reactive({ nama: '', nim: '' });
const userForm = reactive({ nama: '', nim: '' });

const listBgPreset: BgOption[] = [
  {
    id: 'yellow-dark',
    nama: 'Gold & Charcoal',
    previewStyle: 'linear-gradient(135deg, #fbbf24, #18181b)',
    style: { '--background': '#09090b', background: 'radial-gradient(circle at top right, #27272a, #09090b)' }
  },
  {
    id: 'amber-glow',
    nama: 'Warm Amber',
    previewStyle: 'linear-gradient(135deg, #f59e0b, #451a03)',
    style: { '--background': '#1c1917', background: 'radial-gradient(circle at top left, #451a03, #0c0a09)' }
  },
  {
    id: 'lemon-contrast',
    nama: 'Lemon White',
    previewStyle: 'linear-gradient(135deg, #fef08a, #0f172a)',
    style: { '--background': '#0f172a', background: 'radial-gradient(circle at top, #1e293b, #0f172a)' }
  },
  {
    id: 'midnight',
    nama: 'Pure Midnight',
    previewStyle: '#09090b',
    style: { '--background': '#000000', background: '#09090b' }
  }
];

const currentBg = ref<BgOption>(listBgPreset[0]);
const customImgUrl = ref('');

const customBgStyle = computed(() => {
  if (currentBg.value.id === 'custom' && customImgUrl.value) {
    return {
      '--background': '#09090b',
      background: `linear-gradient(rgba(9, 9, 11, 0.85), rgba(9, 9, 11, 0.95)), url('${customImgUrl.value}') center/cover no-repeat fixed`
    };
  }
  return currentBg.value.style;
});

const form = reactive({
  judul: '',
  matkul: '',
  deadline: '',
  prioritas: 'Sedang' as Prioritas
});

onMounted(() => {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  if (tersimpan) {
    try {
      daftarTugas.value = JSON.parse(tersimpan);
    } catch {
      daftarTugas.value = [];
    }
  }

  const savedBg = localStorage.getItem(BG_STORAGE_KEY);
  if (savedBg) {
    try {
      const parsedBg = JSON.parse(savedBg);
      currentBg.value = parsedBg;
      if (parsedBg.customUrl) customImgUrl.value = parsedBg.customUrl;
    } catch {
      /* abaikan JSON rusak */
    }
  }

  const savedUser = localStorage.getItem(USER_STORAGE_KEY);
  if (savedUser) {
    try {
      const parsed = JSON.parse(savedUser);
      user.nama = parsed.nama || '';
      user.nim = parsed.nim || '';
    } catch {
      /* abaikan JSON rusak */
    }
  }
});

watch(
  daftarTugas,
  (nilaiBaru) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nilaiBaru));
  },
  { deep: true }
);

const totalTugas = computed(() => daftarTugas.value.length);
const tugasSelesai = computed(() => daftarTugas.value.filter(t => t.selesai).length);
const persenProgres = computed(() => {
  if (totalTugas.value === 0) return 0;
  return Math.round((tugasSelesai.value / totalTugas.value) * 100);
});

const bobotPrioritas: Record<Prioritas, number> = { Tinggi: 1, Sedang: 2, Rendah: 3 };

const tugasTersaring = computed(() => {
  const hasilFilter = daftarTugas.value.filter((item) => {
    if (filterAktif.value === 'belum') return !item.selesai;
    if (filterAktif.value === 'selesai') return item.selesai;
    return true;
  });

  return [...hasilFilter].sort((a, b) => {
    if (a.selesai !== b.selesai) return a.selesai ? 1 : -1;
    if (a.deadline !== b.deadline) return a.deadline.localeCompare(b.deadline);
    return bobotPrioritas[a.prioritas] - bobotPrioritas[b.prioritas];
  });
});

const jalankanAnalisisAi = async () => {
  if (!form.judul.trim()) {
    const alert = await alertController.create({
      header: 'Judul Kosong',
      message: 'Isi judul tugas terlebih dahulu sebelum analisis AI.',
      buttons: ['OK']
    });
    await alert.present();
    return;
  }

  loadingAi.value = true;
  try {
    const res = await analisisTugasDenganAI(form.judul, form.matkul, form.deadline);
    hasilAi.value = res;
    form.prioritas = res.prioritas;
  } finally {
    loadingAi.value = false;
  }
};

const bukaModal = (status: boolean) => {
  modalTerbuka.value = status;
  if (!status) {
    form.judul = '';
    form.matkul = '';
    form.deadline = '';
    form.prioritas = 'Sedang';
    hasilAi.value = null;
  }
};

const bukaSettings = (status: boolean) => {
  settingsTerbuka.value = status;
};

const bukaLogin = (status: boolean) => {
  loginTerbuka.value = status;
  if (status) {
    userForm.nama = user.nama;
    userForm.nim = user.nim;
  }
};

const pilihBg = (bg: BgOption) => {
  currentBg.value = bg;
  localStorage.setItem(BG_STORAGE_KEY, JSON.stringify(bg));
};

const bukaGaleri = () => {
  fileInputRef.value?.click();
};

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (event) => {
    const base64Img = event.target?.result as string;
    const customBgObj: BgOption = {
      id: 'custom',
      nama: 'Foto Galeri',
      previewStyle: '#18181b',
      style: {}
    };

    try {
      localStorage.setItem(
        BG_STORAGE_KEY,
        JSON.stringify({ ...customBgObj, customUrl: base64Img })
      );
      customImgUrl.value = base64Img;
      currentBg.value = customBgObj;
    } catch {
      const alert = await alertController.create({
        header: 'Ukuran Foto Terlalu Besar',
        message: 'Pilih foto dengan ukuran di bawah 2 MB agar tersimpan di memori aplikasi.',
        buttons: ['OK']
      });
      await alert.present();
    }
  };
  reader.readAsDataURL(file);
};

const hapusFotoCustom = () => {
  customImgUrl.value = '';
  pilihBg(listBgPreset[0]);
};

const simpanProfil = () => {
  user.nama = userForm.nama;
  user.nim = userForm.nim;
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  bukaLogin(false);
};

const simpanTugas = async () => {
  if (!form.judul.trim() || !form.matkul.trim() || !form.deadline) {
    const alert = await alertController.create({
      header: 'Data Belum Lengkap',
      message: 'Judul tugas, mata kuliah, dan deadline wajib diisi.',
      buttons: ['OK']
    });
    await alert.present();
    return;
  }

  const subtugasList: SubTugasItem[] = hasilAi.value?.subtugas
    ? hasilAi.value.subtugas.map(s => ({ teks: s, selesai: false }))
    : [];

  daftarTugas.value.push({
    id: Date.now(),
    judul: form.judul.trim(),
    matkul: form.matkul.trim(),
    deadline: form.deadline,
    prioritas: form.prioritas,
    selesai: false,
    saran: hasilAi.value?.saran,
    sumberAi: hasilAi.value?.sumber,
    subtugas: subtugasList
  });

  bukaModal(false);
};

const setSelesai = (id: number, status: boolean) => {
  const target = daftarTugas.value.find(t => t.id === id);
  if (target && target.selesai !== status) {
    target.selesai = status;
  }
};

const toggleSubtugas = (taskId: number, subIdx: number) => {
  const target = daftarTugas.value.find(t => t.id === taskId);
  if (target && target.subtugas && target.subtugas[subIdx]) {
    target.subtugas[subIdx].selesai = !target.subtugas[subIdx].selesai;
  }
};

const hitungSubselesai = (item: Tugas) => {
  if (!item.subtugas) return 0;
  return item.subtugas.filter(s => s.selesai).length;
};

const konfirmasiHapus = async (item: Tugas) => {
  const alert = await alertController.create({
    header: 'Hapus Tugas?',
    message: `Tugas "${item.judul}" akan dihapus permanen.`,
    buttons: [
      { text: 'Batal', role: 'cancel' },
      {
        text: 'Hapus',
        role: 'destructive',
        handler: () => {
          daftarTugas.value = daftarTugas.value.filter(t => t.id !== item.id);
        }
      }
    ]
  });
  await alert.present();
};

const kelasPrioritas = (prioritas: Prioritas) => {
  if (prioritas === 'Tinggi') return 'badge-high';
  if (prioritas === 'Sedang') return 'badge-med';
  return 'badge-low';
};

const formatTanggal = (isoDate: string) => {
  if (!isoDate) return '-';
  const tanggal = new Date(isoDate + 'T00:00:00');
  return tanggal.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};
</script>

<style scoped>
/* Base Setup Yellow & White Theme */
.management-page {
  --background: #09090b;
  color: #ffffff;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  transition: background 0.3s ease;
}

.transparent-toolbar {
  --background: transparent;
  --border-width: 0;
  padding: 8px 12px 0 12px;
}

.app-title {
  font-weight: 800;
  font-size: 20px;
  color: #ffffff;
  display: flex;
  align-items: center;
}

.title-icon {
  color: #fbbf24;
  margin-right: 6px;
  font-size: 22px;
}

.highlight {
  background: linear-gradient(135deg, #fbbf24, #ffffff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.icon-btn {
  --color: #fbbf24;
  font-size: 22px;
}

.main-content {
  --background: transparent;
  --padding-start: 16px;
  --padding-end: 16px;
  --padding-bottom: 90px;
}

.user-greeting {
  margin-top: 4px;
  margin-bottom: 12px;
}

.greet-sub {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
}

.greet-desc {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: #d4d4d8;
}

/* Hero Summary Card */
.hero-section {
  margin-bottom: 20px;
}

.summary-card {
  background: linear-gradient(135deg, #18181b 0%, #27272a 100%);
  backdrop-filter: blur(12px);
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 16px 32px -8px rgba(251, 191, 36, 0.2);
  border: 1px solid rgba(251, 191, 36, 0.3);
  position: relative;
  overflow: hidden;
}

.summary-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.summary-subtitle {
  margin: 0;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #fbbf24;
  font-weight: 700;
}

.summary-title {
  margin: 4px 0 0 0;
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
}

.percent-circle {
  background: #fbbf24;
  padding: 6px 14px;
  border-radius: 99px;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
}

.percent-text {
  font-weight: 800;
  font-size: 15px;
  color: #000000;
}

.progress-bar-container {
  height: 8px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 99px;
  overflow: hidden;
  margin-bottom: 16px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #fef08a, #fbbf24, #f59e0b);
  border-radius: 99px;
  transition: width 0.4s ease;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat-pill {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
  border-radius: 14px;
  padding: 8px 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-icon {
  font-size: 18px;
}

.icon-yellow {
  color: #fbbf24;
}

.icon-white {
  color: #ffffff;
}

.icon-green {
  color: #4ade80;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-num {
  font-weight: 700;
  font-size: 13px;
  color: #ffffff;
}

.stat-lbl {
  font-size: 10px;
  color: #a1a1aa;
}

/* Filter Segment */
.filter-wrapper {
  margin-bottom: 16px;
}

.custom-segment {
  --background: rgba(24, 24, 27, 0.8);
  backdrop-filter: blur(8px);
  border-radius: 14px;
  padding: 4px;
  border: 1px solid rgba(251, 191, 36, 0.2);
}

ion-segment-button {
  --color: #a1a1aa;
  --color-checked: #000000;
  --indicator-color: #fbbf24;
  --border-radius: 10px;
  font-weight: 700;
  font-size: 12px;
  min-height: 36px;
}

/* Task List */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card {
  background: rgba(24, 24, 27, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.25s ease;
}

.task-card.priority-tinggi {
  border-left: 4px solid #ef4444;
}

.task-card.priority-sedang {
  border-left: 4px solid #fbbf24;
}

.task-card.priority-rendah {
  border-left: 4px solid #10b981;
}

.task-card.is-completed {
  opacity: 0.5;
}

.task-card.is-completed .task-title {
  text-decoration: line-through;
  color: #a1a1aa;
}

.custom-checkbox {
  --size: 20px;
  --checkbox-background: #09090b;
  --border-color: #52525b;
  --border-radius: 6px;
  --color-checked: #000000;
  --background-checked: #fbbf24;
}

.task-body {
  flex: 1;
}

.task-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.matkul-badge {
  font-size: 11px;
  font-weight: 600;
  background: rgba(251, 191, 36, 0.15);
  color: #fef08a;
  padding: 3px 8px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.priority-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.badge-high {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

.badge-med {
  background: rgba(251, 191, 36, 0.2);
  color: #fef08a;
}

.badge-low {
  background: rgba(16, 185, 129, 0.2);
  color: #6ee7b7;
}

.ai-source-badge {
  font-size: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 3px 6px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.task-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}

/* AI Box & Subtasks */
.ai-saran-box {
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.3);
  border-radius: 10px;
  padding: 8px 10px;
  margin-bottom: 10px;
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.saran-icon {
  color: #fbbf24;
  font-size: 16px;
  margin-top: 2px;
  flex-shrink: 0;
}

.saran-text {
  margin: 0;
  font-size: 11px;
  color: #fef08a;
  line-height: 1.3;
}

.subtask-wrapper {
  background: rgba(0, 0, 0, 0.3);
  padding: 8px 10px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.subtask-title {
  margin: 0 0 6px 0;
  font-size: 11px;
  font-weight: 700;
  color: #d4d4d8;
}

.subtask-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 12px;
  color: #e4e4e7;
  cursor: pointer;
}

.sub-check-icon {
  color: #fbbf24;
  font-size: 16px;
  flex-shrink: 0;
}

.sub-done {
  text-decoration: line-through;
  color: #71717a;
}

.task-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.date-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #a1a1aa;
}

.delete-btn {
  --color: #f87171;
  margin: 0;
  height: 28px;
}

/* Empty State & FAB */
.empty-state {
  text-align: center;
  padding: 48px 20px;
  color: #a1a1aa;
}

.empty-icon-glow {
  font-size: 56px;
  color: #fbbf24;
  margin-bottom: 8px;
}

.empty-state h3 {
  margin: 0 0 6px 0;
  color: #ffffff;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  font-size: 13px;
}

.glow-fab {
  --background: #fbbf24;
  --color: #000000;
  --box-shadow: 0 8px 24px rgba(251, 191, 36, 0.45);
}

/* Modals & Forms */
.modal-toolbar {
  --background: #18181b;
  --color: #ffffff;
}

.modal-content {
  --background: #09090b;
  color: #ffffff;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: 12px;
  font-weight: 700;
  color: #fbbf24;
}

.input-box {
  background: #18181b;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 2px 12px;
}

.custom-input {
  --color: #ffffff;
  --placeholder-color: #71717a;
  font-size: 14px;
}

/* AI Button & Preview */
.ai-btn {
  --border-color: #fbbf24;
  --color: #fbbf24;
  --border-radius: 12px;
  font-weight: 700;
  margin: 4px 0;
}

.ai-preview-card {
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.35);
  border-radius: 14px;
  padding: 12px;
}

.preview-title {
  margin: 0 0 6px 0;
  font-size: 12px;
  font-weight: 700;
  color: #fbbf24;
  display: flex;
  align-items: center;
  gap: 5px;
}

.preview-saran {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #fef08a;
}

.preview-sub-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sub-chip {
  font-size: 11px;
  color: #e4e4e7;
}

/* Priority Selector */
.priority-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.priority-opt-btn {
  background: #18181b;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #a1a1aa;
  border-radius: 10px;
  padding: 10px 8px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}

.priority-opt-btn.opt-rendah.active {
  background: rgba(16, 185, 129, 0.2);
  border-color: #10b981;
  color: #6ee7b7;
}

.priority-opt-btn.opt-sedang.active {
  background: rgba(251, 191, 36, 0.2);
  border-color: #fbbf24;
  color: #fef08a;
}

.priority-opt-btn.opt-tinggi.active {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
  color: #fca5a5;
}

.submit-btn {
  --background: #fbbf24;
  --color: #000000;
  --border-radius: 12px;
  font-weight: 800;
  margin-top: 8px;
}

/* Background Settings */
.bg-settings-container {
  display: flex;
  flex-direction: column;
}

.bg-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 8px;
}

.bg-option {
  height: 70px;
  border-radius: 14px;
  padding: 10px;
  display: flex;
  align-items: flex-end;
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  border: 2px solid transparent;
  cursor: pointer;
}

.bg-option.active {
  border-color: #fbbf24;
}

.custom-photo-section {
  margin-top: 16px;
}

.upload-btn {
  --border-color: #fbbf24;
  --color: #fbbf24;
  margin-top: 8px;
}

.preview-box {
  margin-top: 12px;
  background: #18181b;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.preview-img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  display: block;
}

.preview-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
}

.preview-label {
  font-size: 12px;
  color: #a1a1aa;
}
</style>