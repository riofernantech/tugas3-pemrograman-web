/**
 * js/components/stock-table.js
 * <ba-stock-table :items="state.stok" :upbjj-list="..." :kategori-list="..."
 *    @add-item="..." @update-item="..." @delete-item="..."></ba-stock-table>
 *
 * Fitur:
 * - Filter UT-Daerah (dependent -> Kategori MK)
 * - Filter "perlu reorder" (qty < safety atau qty = 0)
 * - Sort berdasarkan judul / qty / harga (computed, auto-cached)
 * - Tambah data baru (form ringkas, Enter untuk simpan, validasi sederhana)
 * - Edit inline per baris (Enter untuk simpan)
 * - Hapus data dengan konfirmasi via <app-modal>
 * - Status stok via <status-badge> (tooltip catatanHTML saat hover)
 */
Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: { type: Array, required: true },
    upbjjList: { type: Array, default: () => [] },
    kategoriList: { type: Array, default: () => [] }
  },
  data() {
    return {
      // Filter state
      filterUpbjj: '',
      filterKategori: '',
      filterReorder: false,

      // Sort state
      sortBy: '',
      sortAsc: true,

      // Inline edit state
      editingKode: null,
      editForm: {},
      editErrors: {},

      // Add new item form
      newForm: this.emptyForm(),
      newErrors: {},

      successMsg: ''
    };
  },
  computed: {
    // Dependent options: kategori yang tersedia hanya muncul setelah UT-Daerah dipilih
    kategoriTersedia() {
      if (!this.filterUpbjj) return [];
      const set = new Set(
        this.items.filter(s => s.upbjj === this.filterUpbjj).map(s => s.kategori)
      );
      return [...set];
    },

    // Computed property -> hasil otomatis di-cache Vue, tidak perlu recompute manual
    // sampai salah satu dependency (items/filter/sort) berubah.
    filteredSorted() {
      let list = this.items.slice();

      if (this.filterUpbjj) list = list.filter(s => s.upbjj === this.filterUpbjj);
      if (this.filterKategori) list = list.filter(s => s.kategori === this.filterKategori);
      if (this.filterReorder) list = list.filter(s => s.qty < s.safety || s.qty === 0);

      if (this.sortBy) {
        const key = this.sortBy;
        const asc = this.sortAsc;
        list.sort((a, b) => {
          let va = a[key], vb = b[key];
          if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
          if (va < vb) return asc ? -1 : 1;
          if (va > vb) return asc ? 1 : -1;
          return 0;
        });
      }
      return list;
    },

    reorderCount() {
      return this.items.filter(s => s.qty < s.safety || s.qty === 0).length;
    },
    amanCount() {
      return this.items.filter(s => s.qty >= s.safety && s.qty > 0).length;
    }
  },

  watch: {
    // Watcher 1: reset filter kategori setiap kali UT-Daerah berubah (dependent options)
    filterUpbjj(val) {
      this.filterKategori = '';
      if (!val) this.filterReorder = false;
    },

    // Watcher 2: tampilkan pesan singkat ketika jumlah item "perlu reorder" berubah
    reorderCount(val, oldVal) {
      if (val > oldVal && val > 0) {
        this.successMsg = `⚠ Ada ${val} bahan ajar yang perlu di-reorder.`;
        setTimeout(() => { this.successMsg = ''; }, 3000);
      }
    }
  },

  methods: {
    emptyForm() {
      return { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: '', qty: '', safety: '', catatanHTML: '' };
    },

    setSort(field) {
      if (this.sortBy === field) {
        this.sortAsc = !this.sortAsc;
      } else {
        this.sortBy = field;
        this.sortAsc = true;
      }
    },
    sortIcon(field) {
      if (this.sortBy !== field) return '↕';
      return this.sortAsc ? '↑' : '↓';
    },
    resetFilter() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
      this.sortBy = '';
      this.sortAsc = true;
    },

    // ── Validasi sederhana (digunakan utk form tambah & edit) ──
    validate(form) {
      const e = {};
      if (!form.judul || !String(form.judul).trim()) e.judul = 'Judul wajib diisi';
      if (!form.kategori) e.kategori = 'Pilih kategori';
      if (!form.upbjj) e.upbjj = 'Pilih UT-Daerah';
      if (!form.lokasiRak || !String(form.lokasiRak).trim()) e.lokasiRak = 'Lokasi rak wajib diisi';
      if (form.harga === '' || isNaN(form.harga) || Number(form.harga) < 0) e.harga = 'Harga harus angka ≥ 0';
      if (form.qty === '' || isNaN(form.qty) || Number(form.qty) < 0) e.qty = 'Qty harus angka ≥ 0';
      if (form.safety === '' || isNaN(form.safety) || Number(form.safety) < 0) e.safety = 'Safety harus angka ≥ 0';
      return e;
    },

    // ── Tambah data baru ──
    submitNew() {
      if (!this.newForm.kode || !String(this.newForm.kode).trim()) {
        this.newErrors = { ...this.validate(this.newForm), kode: 'Kode wajib diisi' };
        return;
      }
      if (this.items.some(s => s.kode.toUpperCase() === this.newForm.kode.trim().toUpperCase())) {
        this.newErrors = { ...this.validate(this.newForm), kode: 'Kode sudah digunakan' };
        return;
      }
      const errs = this.validate(this.newForm);
      this.newErrors = errs;
      if (Object.keys(errs).length > 0) return;

      const newItem = {
        kode: this.newForm.kode.trim().toUpperCase(),
        judul: this.newForm.judul.trim(),
        kategori: this.newForm.kategori,
        upbjj: this.newForm.upbjj,
        lokasiRak: this.newForm.lokasiRak.trim().toUpperCase(),
        harga: Number(this.newForm.harga),
        qty: Number(this.newForm.qty),
        safety: Number(this.newForm.safety),
        catatanHTML: this.newForm.catatanHTML || ''
      };
      this.$emit('add-item', newItem);
      this.newForm = this.emptyForm();
      this.newErrors = {};
      this.successMsg = `✓ Bahan ajar "${newItem.judul}" berhasil ditambahkan.`;
      setTimeout(() => { this.successMsg = ''; }, 3000);
    },

    // ── Edit inline ──
    startEdit(item) {
      this.editingKode = item.kode;
      this.editForm = Object.assign({}, item);
      this.editErrors = {};
    },
    cancelEdit() {
      this.editingKode = null;
      this.editForm = {};
      this.editErrors = {};
    },
    submitEdit() {
      const errs = this.validate(this.editForm);
      this.editErrors = errs;
      if (Object.keys(errs).length > 0) return;

      const updated = {
        kode: this.editForm.kode,
        judul: this.editForm.judul.trim(),
        kategori: this.editForm.kategori,
        upbjj: this.editForm.upbjj,
        lokasiRak: this.editForm.lokasiRak.trim().toUpperCase(),
        harga: Number(this.editForm.harga),
        qty: Number(this.editForm.qty),
        safety: Number(this.editForm.safety),
        catatanHTML: this.editForm.catatanHTML || ''
      };
      this.$emit('update-item', updated);
      this.successMsg = `✓ Data "${updated.judul}" berhasil diperbarui.`;
      setTimeout(() => { this.successMsg = ''; }, 3000);
      this.cancelEdit();
    },

    // ── Hapus (dengan konfirmasi via app-modal) ──
    askDelete(item) {
      this.$refs.confirmModal.open({
        title: 'Hapus Bahan Ajar?',
        message: `Yakin ingin menghapus "${item.judul}" (${item.kode})? Tindakan ini tidak dapat dibatalkan.`,
        confirmText: 'Ya, Hapus',
        variant: 'danger',
        onConfirm: () => {
          this.$emit('delete-item', item.kode);
          this.successMsg = `🗑 "${item.judul}" telah dihapus.`;
          setTimeout(() => { this.successMsg = ''; }, 3000);
        }
      });
    }
  }
});
