/**
 * js/components/order-form.js
 * <order-form :paket="state.paket" :ekspedisi="state.pengirimanList"
 *    :tracking="state.tracking" :stok="state.stok"
 *    @created="handleNewDO"></order-form>
 *
 * Fitur:
 * - Nomor DO tergenerate otomatis (DO<tahun>-<sequence 4 digit>)
 * - Detail isi paket muncul otomatis setelah paket dipilih (watcher)
 * - Tanggal kirim default = hari ini (bisa diubah manual)
 * - Total harga otomatis dari paket.harga, diformat dengan filter `rupiah`
 * - Validasi sederhana, submit dengan tombol ATAU tekan Enter
 */
Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket: { type: Array, default: () => [] },
    ekspedisi: { type: Array, default: () => [] },
    tracking: { type: Object, default: () => ({}) },
    stok: { type: Array, default: () => [] }
  },
  data() {
    return {
      form: {
        nim: '',
        nama: '',
        ekspedisi: '',
        paketKode: '',
        tanggalKirim: this.todayStr()
      },
      errors: {},
      selectedPaket: null,
      successMsg: ''
    };
  },
  computed: {
    // Nomor DO otomatis: DO<tahun berjalan>-XXXX
    nextNomorDO() {
      const year = new Date().getFullYear();
      const prefix = `DO${year}-`;
      const seqNums = Object.keys(this.tracking)
        .filter(k => k.startsWith(prefix))
        .map(k => parseInt(k.split('-')[1], 10))
        .filter(n => !isNaN(n));
      const nextSeq = seqNums.length > 0 ? Math.max(...seqNums) + 1 : 1;
      return `${prefix}${String(nextSeq).padStart(4, '0')}`;
    },

    totalHarga() {
      if (!this.selectedPaket) return 0;
      return this.selectedPaket.harga;
    }
  },
  watch: {
    // Watcher: ketika paket dipilih, tampilkan detail isi paket di bawah <select>
    'form.paketKode'(kode) {
      this.selectedPaket = kode ? this.paket.find(p => p.kode === kode) || null : null;
    },

    // Watcher: jika ekspedisi dipilih namun tanggal kirim belum diisi, isi otomatis hari ini
    'form.ekspedisi'(val) {
      if (val && !this.form.tanggalKirim) {
        this.form.tanggalKirim = this.todayStr();
      }
    }
  },
  methods: {
    todayStr() {
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
    },

    judulByKode(kode) {
      const item = this.stok.find(s => s.kode === kode);
      return item ? item.judul : kode;
    },

    validate() {
      const e = {};
      if (!this.form.nim.trim()) e.nim = 'NIM wajib diisi';
      else if (!/^\d+$/.test(this.form.nim.trim())) e.nim = 'NIM harus berupa angka';

      if (!this.form.nama.trim()) e.nama = 'Nama wajib diisi';
      if (!this.form.ekspedisi) e.ekspedisi = 'Pilih jenis ekspedisi';
      if (!this.form.paketKode) e.paketKode = 'Pilih paket bahan ajar';
      if (!this.form.tanggalKirim) e.tanggalKirim = 'Tanggal kirim wajib diisi';
      return e;
    },

    submit() {
      const errs = this.validate();
      this.errors = errs;
      if (Object.keys(errs).length > 0) return;

      const nomorDO = this.nextNomorDO;
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const waktu = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      this.$emit('created', {
        nomorDO,
        nim: this.form.nim.trim(),
        nama: this.form.nama.trim(),
        status: 'Pending',
        ekspedisi: this.form.ekspedisi,
        tanggalKirim: this.form.tanggalKirim,
        paket: this.form.paketKode,
        total: this.totalHarga,
        perjalanan: [
          { waktu, keterangan: 'Pesanan dibuat — menunggu proses pengiriman' }
        ]
      });

      this.successMsg = `✓ DO ${nomorDO} berhasil dibuat untuk ${this.form.nama}.`;
      this.resetForm();
      setTimeout(() => { this.successMsg = ''; }, 4000);
    },

    resetForm() {
      this.form = { nim: '', nama: '', ekspedisi: '', paketKode: '', tanggalKirim: this.todayStr() };
      this.selectedPaket = null;
      this.errors = {};
    }
  }
});
