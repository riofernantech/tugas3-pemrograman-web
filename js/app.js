/**
 * js/app.js
 * Root Vue instance — mount #app.
 * Mengatur state global, tab navigasi, dan handler perubahan data
 * yang dikirim (emit) dari komponen anak.
 */
new Vue({
  el: '#app',

  data: {
    tab: 'stok', // 'stok' | 'tracking' | 'order'
    loading: true,
    loadError: '',
    state: {
      upbjjList: [],
      kategoriList: [],
      pengirimanList: [],
      paket: [],
      stok: [],
      tracking: {}
    }
  },

  created() {
    Api.getData()
      .then(data => {
        this.state = data;
      })
      .catch(err => {
        this.loadError = 'Gagal memuat data: ' + err.message;
      })
      .finally(() => {
        this.loading = false;
      });
  },

  methods: {
    setTab(name) {
      this.tab = name;
    },

    // Handler dari <ba-stock-table>
    handleAddItem(item) {
      this.state.stok.push(item);
    },
    handleUpdateItem(updated) {
      const idx = this.state.stok.findIndex(s => s.kode === updated.kode);
      if (idx !== -1) Vue.set(this.state.stok, idx, updated);
    },
    handleDeleteItem(kode) {
      const idx = this.state.stok.findIndex(s => s.kode === kode);
      if (idx !== -1) this.state.stok.splice(idx, 1);
    },

    // Handler dari <do-tracking>
    handleAddProgress(payload) {
      const entry = this.state.tracking[payload.nomorDO];
      if (!entry) return;
      entry.perjalanan.push({ waktu: payload.waktu, keterangan: payload.keterangan });
      if (entry.status === 'Pending') entry.status = 'Dalam Perjalanan';
    },

    // Handler dari <order-form>
    handleNewDO(newDO) {
      const nomorDO = newDO.nomorDO;
      const rest = Object.assign({}, newDO);
      delete rest.nomorDO;
      Vue.set(this.state.tracking, nomorDO, rest);
      this.tab = 'tracking';
    }
  }
});
