/* =====================================================================
   UI helpers: formatting, toast, modal, confirm, validation
   ===================================================================== */

function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function fmtRupiah(value) {
  const n = Number(value || 0);
  return 'Rp ' + n.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

function fmtNum(value) {
  return Number(value || 0).toLocaleString('id-ID');
}

function fmtDate(value) {
  if (!value) return '-';
  const d = new Date(String(value).replace(' ', 'T'));
  if (isNaN(d.getTime())) return String(value);
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d.getDate().toString().padStart(2, '0') + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

function fmtDateTime(value) {
  if (!value) return '-';
  const d = new Date(String(value).replace(' ', 'T'));
  if (isNaN(d.getTime())) return String(value);
  const jam = d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  return fmtDate(value) + ' ' + jam;
}

function nowLocalInput() {
  const d = new Date();
  const pad = function (x) { return String(x).padStart(2, '0'); };
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
    'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function todayStr() {
  const d = new Date();
  const pad = function (x) { return String(x).padStart(2, '0'); };
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function debounce(fn, delay) {
  let timer;
  return function () {
    const args = arguments;
    const ctx = this;
    clearTimeout(timer);
    timer = setTimeout(function () { fn.apply(ctx, args); }, delay || 300);
  };
}

function statusBadge(status) {
  const map = {
    'Aman': { cls: 'success', icon: 'bi-check-circle' },
    'Menipis': { cls: 'warning', icon: 'bi-exclamation-triangle' },
    'Habis': { cls: 'danger', icon: 'bi-x-circle' }
  };
  const m = map[status] || { cls: 'secondary', icon: 'bi-dash-circle' };
  return '<span class="badge-soft ' + m.cls + '"><i class="bi ' + m.icon + '"></i>' + esc(status) + '</span>';
}

function tipeBadge(tipe) {
  const map = {
    'masuk': { cls: 'success', icon: 'bi-box-arrow-in-down', label: 'Masuk' },
    'keluar': { cls: 'danger', icon: 'bi-box-arrow-up', label: 'Keluar' },
    'penyesuaian': { cls: 'info', icon: 'bi-sliders', label: 'Penyesuaian' }
  };
  const m = map[tipe] || { cls: 'secondary', icon: 'bi-dash', label: tipe };
  return '<span class="badge-soft ' + m.cls + '"><i class="bi ' + m.icon + '"></i>' + m.label + '</span>';
}

function roleBadge(role) {
  const map = { 'Administrator': 'primary', 'Manager': 'info', 'Staff': 'secondary' };
  return '<span class="badge-soft ' + (map[role] || 'secondary') + '">' + esc(role) + '</span>';
}

function statusAktifBadge(status) {
  return status === 'Aktif'
    ? '<span class="badge-soft success"><i class="bi bi-check-circle"></i>Aktif</span>'
    : '<span class="badge-soft secondary"><i class="bi bi-pause-circle"></i>Nonaktif</span>';
}

function pageHeader(title, subtitle, actions) {
  return '' +
    '<div class="page-head">' +
      '<div>' +
        '<h1>' + esc(title) + '</h1>' +
        '<p>' + esc(subtitle) + '</p>' +
      '</div>' +
      (actions ? '<div class="d-flex gap-2 flex-wrap no-print">' + actions + '</div>' : '') +
    '</div>';
}

function loadingHtml(text) {
  return '<div class="loader-wrap"><div class="text-center">' +
    '<div class="spinner-border" role="status"></div>' +
    '<div class="text-muted mt-3 small">' + esc(text || 'Memuat data...') + '</div>' +
    '</div></div>';
}

function emptyState(icon, title, text) {
  return '<div class="empty-state">' +
    '<div class="es-icon"><i class="bi bi-' + icon + '"></i></div>' +
    '<h6>' + esc(title) + '</h6>' +
    '<p>' + esc(text || '') + '</p>' +
    '</div>';
}

function errorHtml(message) {
  return '<div class="card card-elevated"><div class="card-body text-center py-5">' +
    '<div class="es-icon mx-auto mb-3" style="background:#fff1f2;color:#e11d48;width:64px;height:64px;border-radius:18px;display:grid;place-items:center;font-size:1.7rem">' +
    '<i class="bi bi-wifi-off"></i></div>' +
    '<h6 class="fw-bold">Terjadi Kesalahan</h6>' +
    '<p class="text-muted small mb-3">' + esc(message || 'Tidak dapat memuat data.') + '</p>' +
    '<button class="btn btn-primary btn-sm" onclick="location.reload()"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang</button>' +
    '</div></div>';
}

/* ------------------------------- Toast -------------------------------- */
function toast(message, type) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  type = type || 'success';
  const el = document.createElement('div');
  el.className = 'toast align-items-center text-bg-' + type + ' border-0';
  el.setAttribute('role', 'alert');
  el.innerHTML =
    '<div class="d-flex">' +
      '<div class="toast-body fw-semibold">' + esc(message) + '</div>' +
      '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>' +
    '</div>';
  container.appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 3800 });
  el.addEventListener('hidden.bs.toast', function () { el.remove(); });
  t.show();
}

/* --------------------------- Confirm dialog --------------------------- */
function confirmDialog(opts) {
  opts = opts || {};
  return new Promise(function (resolve) {
    const el = document.getElementById('confirmModal');
    el.querySelector('.modal-title').textContent = opts.title || 'Konfirmasi';
    el.querySelector('.confirm-message').innerHTML = opts.message || 'Apakah Anda yakin?';
    const ok = el.querySelector('#confirmOk');
    ok.textContent = opts.confirmText || 'Ya, Lanjutkan';
    ok.className = 'btn btn-' + (opts.variant || 'danger');
    const modal = bootstrap.Modal.getOrCreateInstance(el);
    let decided = false;

    function onOk() { decided = true; modal.hide(); resolve(true); }
    function onHidden() {
      ok.removeEventListener('click', onOk);
      el.removeEventListener('hidden.bs.modal', onHidden);
      if (!decided) resolve(false);
    }
    ok.addEventListener('click', onOk);
    el.addEventListener('hidden.bs.modal', onHidden);
    modal.show();
  });
}

/* --------------------------- Dynamic modal ---------------------------- */
function renderErrors(err) {
  let html = '<strong>Gagal menyimpan:</strong><ul class="mb-0 mt-1 ps-3">';
  const errors = err && err.data && err.data.errors;
  if (errors && typeof errors === 'object') {
    Object.keys(errors).forEach(function (k) {
      html += '<li>' + esc(errors[k]) + '</li>';
    });
  } else {
    html += '<li>' + esc((err && err.message) || 'Terjadi kesalahan.') + '</li>';
  }
  return html + '</ul>';
}

function showModal(config) {
  const id = 'dynModal' + Date.now();
  const wrapper = document.createElement('div');
  wrapper.innerHTML =
    '<div class="modal fade" id="' + id + '" tabindex="-1">' +
      '<div class="modal-dialog modal-' + (config.size || 'lg') + ' modal-dialog-centered modal-dialog-scrollable">' +
        '<div class="modal-content" style="border-radius:16px;border:0">' +
          '<div class="modal-header border-0 pb-0">' +
            '<h5 class="modal-title fw-bold">' + esc(config.title) + '</h5>' +
            '<button type="button" class="btn-close" data-bs-dismiss="modal"></button>' +
          '</div>' +
          '<form class="modal-form" novalidate>' +
            '<div class="modal-body">' + config.bodyHtml +
              '<div class="alert alert-danger d-none form-error mt-3 mb-0 small"></div>' +
            '</div>' +
            '<div class="modal-footer border-0 pt-0">' +
              '<button type="button" class="btn btn-light" data-bs-dismiss="modal">Batal</button>' +
              '<button type="submit" class="btn btn-' + (config.submitVariant || 'primary') + '">' +
                esc(config.submitLabel || 'Simpan') +
              '</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(wrapper);
  const el = wrapper.querySelector('.modal');
  const modal = new bootstrap.Modal(el);
  const form = el.querySelector('.modal-form');
  const errBox = el.querySelector('.form-error');
  const submitBtn = el.querySelector('button[type=submit]');

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';
    try {
      await config.onSubmit(form);
      modal.hide();
    } catch (err) {
      errBox.innerHTML = renderErrors(err);
      errBox.classList.remove('d-none');
      errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });

  el.addEventListener('hidden.bs.modal', function () { wrapper.remove(); });
  if (config.onShown) el.addEventListener('shown.bs.modal', function () { config.onShown(el); });
  modal.show();
  return { modal: modal, form: form, el: el };
}

function formValues(form) {
  const data = {};
  const fd = new FormData(form);
  fd.forEach(function (value, key) { data[key] = value; });
  return data;
}

function optionList(items, selectedId, placeholder) {
  let html = placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '';
  (items || []).forEach(function (item) {
    const sel = String(item.id) === String(selectedId) ? ' selected' : '';
    const label = item.kode ? item.kode + ' — ' + item.nama : item.nama;
    html += '<option value="' + esc(item.id) + '"' + sel + '>' + esc(label) + '</option>';
  });
  return html;
}

function optionFilter(items, selectedId, allLabel) {
  let html = '<option value="">' + esc(allLabel) + '</option>';
  (items || []).forEach(function (item) {
    const sel = String(item.id) === String(selectedId) ? ' selected' : '';
    html += '<option value="' + esc(item.id) + '"' + sel + '>' + esc(item.nama) + '</option>';
  });
  return html;
}
