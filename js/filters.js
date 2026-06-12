/**
 * js/filters.js
 * Mendaftarkan filter global Vue untuk formatting teks.
 * (Indikator Capaian 7: penerapan filter untuk formatting data teks)
 */

// 1. Filter mata uang Rupiah -> "Rp 65.000"
Vue.filter('rupiah', function (value) {
  const num = Number(value) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
});

// 2. Filter satuan -> "28 buah"
Vue.filter('satuan', function (value, unit) {
  unit = unit || 'buah';
  return `${value} ${unit}`;
});

// 3. Filter tanggal Indonesia -> "25 Agustus 2025"
Vue.filter('tanggalID', function (value) {
  if (!value) return '-';
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  const bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
});

// 4. Filter judul: huruf kapital di setiap awal kata -> "pengantar manajemen" => "Pengantar Manajemen"
Vue.filter('titleCase', function (value) {
  if (!value) return '';
  return String(value).replace(/\b\w/g, c => c.toUpperCase());
});
