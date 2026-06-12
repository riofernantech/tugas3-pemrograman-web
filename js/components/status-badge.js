/**
 * js/components/status-badge.js
 * <status-badge :qty="item.qty" :safety="item.safety" :catatan="item.catatanHTML"></status-badge>
 *
 * Menampilkan status stok (Aman / Menipis / Kosong) berdasarkan perbandingan
 * qty vs safety stock. Saat mouse hover, menampilkan tooltip berisi catatanHTML
 * (di-render sebagai HTML via v-html).
 */
Vue.component('status-badge', {
  template: '#tpl-badge',
  props: {
    qty: { type: Number, required: true },
    safety: { type: Number, required: true },
    catatan: { type: String, default: '' }
  },
  data() {
    return { showTooltip: false };
  },
  computed: {
    status() {
      if (this.qty === 0) return { label: 'Kosong', icon: '✕', cls: 'badge-danger' };
      if (this.qty < this.safety) return { label: 'Menipis', icon: '⚠', cls: 'badge-warning' };
      return { label: 'Aman', icon: '✓', cls: 'badge-success' };
    }
  }
});
