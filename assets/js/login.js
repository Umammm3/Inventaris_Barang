/* Login page logic */
document.addEventListener('DOMContentLoaded', async function () {
  const form = document.getElementById('loginForm');
  const btn = document.getElementById('loginBtn');
  const errBox = document.getElementById('loginError');
  const pwInput = document.getElementById('password');

  // Jika sudah login, langsung ke aplikasi
  try {
    const me = await API.me();
    if (me.authenticated) {
      window.location.href = 'app.html';
      return;
    }
  } catch (e) { /* server mungkin belum siap */ }

  function showError(message) {
    errBox.innerHTML = '<i class="bi bi-exclamation-circle me-1"></i>' + message;
    errBox.classList.remove('d-none');
  }

  // Toggle tampil/sembunyi password
  document.getElementById('togglePw').addEventListener('click', function () {
    const isPw = pwInput.type === 'password';
    pwInput.type = isPw ? 'text' : 'password';
    this.innerHTML = '<i class="bi bi-eye' + (isPw ? '-slash' : '') + '"></i>';
  });

  // Isi cepat akun demo
  document.querySelectorAll('[data-user]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.getElementById('username').value = this.dataset.user;
      pwInput.value = this.dataset.pass;
      errBox.classList.add('d-none');
    });
  });

  // Proses login via AJAX (fetch) + JSON
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');

    const username = form.username.value.trim();
    const password = form.password.value;

    // Validasi data
    if (username === '') {
      showError('Username wajib diisi.');
      form.username.focus();
      return;
    }
    if (password === '') {
      showError('Password wajib diisi.');
      pwInput.focus();
      return;
    }

    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses...';

    try {
      const res = await API.login(username, password);
      btn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Berhasil, mengalihkan...';
      setTimeout(function () { window.location.href = 'app.html'; }, 500);
      // simpan pesan sambutan
      try { sessionStorage.setItem('loginFlash', res.message); } catch (e) {}
    } catch (err) {
      showError(err.message || 'Login gagal. Periksa kembali data Anda.');
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
});
