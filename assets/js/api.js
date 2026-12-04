/* =====================================================================
   API client - komunikasi asynchronous (AJAX / Fetch) dengan format JSON
   ===================================================================== */
const API = (function () {
  const BASE = 'api/index.php';

  async function request(action, options = {}) {
    const { method = 'GET', entity, params, body } = options;

    const url = new URL(BASE, window.location.href);
    url.searchParams.set('action', action);
    if (entity) url.searchParams.set('entity', entity);
    if (params) {
      Object.keys(params).forEach(function (key) {
        const val = params[key];
        if (val !== undefined && val !== null && val !== '') {
          url.searchParams.set(key, val);
        }
      });
    }

    const opts = {
      method: method,
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' }
    };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(url.toString(), opts);
    } catch (e) {
      throw { status: 0, message: 'Tidak dapat terhubung ke server. Pastikan PHP server sedang berjalan.' };
    }

    let data;
    try {
      data = await response.json();
    } catch (e) {
      throw { status: response.status, message: 'Respons server tidak valid (bukan JSON).' };
    }

    if (!response.ok) {
      const err = new Error(data.message || 'Terjadi kesalahan pada server.');
      err.status = response.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  return {
    get: function (action, params) { return request(action, { params: params }); },
    post: function (action, body, params) { return request(action, { method: 'POST', body: body, params: params }); },
    list: function (entity) { return request('list', { entity: entity }); },
    save: function (entity, body) { return request('save', { method: 'POST', entity: entity, body: body }); },
    remove: function (entity, id) { return request('delete', { method: 'POST', entity: entity, body: { id: id } }); },
    me: function () { return request('me'); },
    login: function (username, password) { return request('login', { method: 'POST', body: { username: username, password: password } }); },
    logout: function () { return request('logout'); }
  };
})();
