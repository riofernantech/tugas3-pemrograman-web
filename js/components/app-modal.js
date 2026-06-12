/**
 * js/components/app-modal.js
 * <app-modal ref="modal"></app-modal>
 *
 * Modal konfirmasi generic. Dipanggil secara imperatif dari komponen lain:
 *   this.$refs.modal.open({
 *     title: 'Hapus Data?',
 *     message: 'Yakin ingin menghapus...',
 *     confirmText: 'Hapus',
 *     onConfirm: () => { ... }
 *   });
 */
Vue.component('app-modal', {
  template: '#tpl-modal',
  data() {
    return {
      visible: false,
      title: '',
      message: '',
      confirmText: 'Ya, Lanjutkan',
      cancelText: 'Batal',
      variant: 'danger', // danger | primary
      onConfirmCb: null
    };
  },
  methods: {
    open(opts) {
      this.title = opts.title || 'Konfirmasi';
      this.message = opts.message || 'Apakah Anda yakin?';
      this.confirmText = opts.confirmText || 'Ya, Lanjutkan';
      this.cancelText = opts.cancelText || 'Batal';
      this.variant = opts.variant || 'danger';
      this.onConfirmCb = opts.onConfirm || null;
      this.visible = true;
    },
    close() {
      this.visible = false;
      this.onConfirmCb = null;
    },
    confirm() {
      if (typeof this.onConfirmCb === 'function') this.onConfirmCb();
      this.close();
    }
  }
});
