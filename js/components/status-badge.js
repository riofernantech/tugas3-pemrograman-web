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
      if (this.qty === 0) return { label: 'Kosong', cls: 'badge-danger' };
      if (this.qty < this.safety) return { label: 'Menipis', cls: 'badge-warning' };
      return { label: 'Aman', cls: 'badge-success' };
    }
  }
});
