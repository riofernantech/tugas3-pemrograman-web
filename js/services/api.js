const Api = {
  async getData() {
    try {
      const res = await fetch('data/dataBahanAjar.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (err) {
      console.warn('[Api] Gagal fetch dataBahanAjar.json, menggunakan data fallback. Detail:', err.message);
      return JSON.parse(JSON.stringify("No data"));
    }
  }
};
