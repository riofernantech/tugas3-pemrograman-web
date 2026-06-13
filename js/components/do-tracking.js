Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    tracking: { type: Object, required: true },
    stok: { type: Array, default: () => [] }
  },
  data() {
    return {
      searchQuery: '',
      activeNomor: null,
      notFound: false,
      progressText: ''
    };
  },
  computed: {
    trackingList() {
      return Object.keys(this.tracking)
        .sort((a, b) => b.localeCompare(a))
        .map(nomorDO => ({ nomorDO, ...this.tracking[nomorDO] }));
    },
    activeDO() {
      if (!this.activeNomor) return null;
      const d = this.tracking[this.activeNomor];
      return d ? { nomorDO: this.activeNomor, ...d } : null;
    }
  },
  methods: {
    judulByKode(kode) {
      const item = this.stok.find(s => s.kode === kode);
      return item ? item.judul : kode;
    },

    statusBadgeClass(status) {
      const map = {
        'Terkirim': 'badge-success',
        'Dalam Perjalanan': 'badge-warning',
        'Pending': 'badge-blue',
        'Gagal': 'badge-danger'
      };
      return map[status] || 'badge-gray';
    },

    search() {
      const q = this.searchQuery.trim();
      this.notFound = false;
      this.activeNomor = null;
      if (!q) return;

      const directKey = Object.keys(this.tracking).find(
        k => k.toLowerCase() === q.toLowerCase()
      );
      if (directKey) {
        this.activeNomor = directKey;
        return;
      }

      const byNim = Object.keys(this.tracking).find(
        k => this.tracking[k].nim === q
      );
      if (byNim) {
        this.activeNomor = byNim;
        return;
      }

      this.notFound = true;
    },

    resetSearch() {
      this.searchQuery = '';
      this.activeNomor = null;
      this.notFound = false;
    },

    viewDO(nomorDO) {
      this.activeNomor = nomorDO;
      this.notFound = false;
      this.searchQuery = nomorDO;
    },

    addProgress() {
      const text = this.progressText.trim();
      if (!text || !this.activeNomor) return;

      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const waktu = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      this.$emit('add-progress', {
        nomorDO: this.activeNomor,
        waktu,
        keterangan: text
      });
      this.progressText = '';
    }
  }
});
