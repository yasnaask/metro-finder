// اینجا همه منطق سمت کلاینته
// نقشه رو می‌سازیم، ایستگاه‌ها رو لود می‌کنیم، مسیر رو نشون می‌دیم

const state = {
  stations: [],    // همه ایستگاه‌ها
  routeLayer: null, // لایه مسیر روی نقشه
  markers: [],     // مارکرهای روی نقشه
};

// ─── ساخت نقشه ───────────────────────────────────────────
const map = L.map('map', {
  center: [35.6892, 51.3890], // مرکز تهران
  zoom: 12,
  zoomControl: false,
});

L.control.zoom({ position: 'bottomleft' }).addTo(map);

// تایل رایگان OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap',
  maxZoom: 18,
}).addTo(map);


// ─── لود ایستگاه‌ها از API ──────────────────────────────
async function loadStations() {
  try {
    const res = await fetch('/api/stations');
    state.stations = await res.json();
    populateSelects();
    drawStationsOnMap();
  } catch (e) {
    console.error('خطا در لود ایستگاه‌ها:', e);
  }
}

function populateSelects() {
  const fromSel = document.getElementById('sel-from');
  const toSel = document.getElementById('sel-to');

  const makeOptions = (sel, defaultFa) => {
    sel.innerHTML = `<option value="">${defaultFa}</option>`;
    state.stations.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.fa;
      sel.appendChild(opt);
    });
  };

  makeOptions(fromSel, 'انتخاب ایستگاه مبدا...');
  makeOptions(toSel, 'انتخاب ایستگاه مقصد...');
}

function drawStationsOnMap() {
  // نقاط کوچیک برای همه ایستگاه‌ها
  state.stations.forEach(s => {
    const color = s.colors[0] || '#888';
    const marker = L.circleMarker([s.lat, s.lon], {
      radius: 4,
      fillColor: color,
      color: '#fff',
      weight: 1,
      fillOpacity: 0.9,
    }).addTo(map);

    marker.bindTooltip(s.fa, { direction: 'top', className: 'station-tooltip' });
  });
}


// ─── مسیریابی ────────────────────────────────────────────
document.getElementById('btn-find').addEventListener('click', async () => {
  const from = document.getElementById('sel-from').value;
  const to = document.getElementById('sel-to').value;

  hideError();
  hideResult();

  if (!from || !to) {
    showError('مبدا و مقصد رو انتخاب کن');
    return;
  }
  if (from === to) {
    showError('مبدا و مقصد نباید یکی باشن!');
    return;
  }

  try {
    const res = await fetch(`/api/route?from=${from}&to=${to}`);
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'خطای ناشناخته');
      return;
    }

    showResult(data);
    drawRoute(data.path);

  } catch (e) {
    showError('اتصال به سرور قطعه. مطمئن شو Flask داره اجرا می‌شه.');
  }
});


// ─── نمایش نتیجه ─────────────────────────────────────────
function showResult(data) {
  const card = document.getElementById('result-card');
  const statsRow = document.getElementById('stats-row');
  const stepsList = document.getElementById('steps-list');

  // آمار کلی
  statsRow.innerHTML = `
    <div class="stat-box">
      <div class="stat-val">${data.total_stations}</div>
      <div class="stat-key">ایستگاه</div>
    </div>
    <div class="stat-box">
      <div class="stat-val">${data.transfers}</div>
      <div class="stat-key">تعویض خط</div>
    </div>
    <div class="stat-box">
      <div class="stat-val">~${data.est_minutes}</div>
      <div class="stat-key">دقیقه</div>
    </div>
  `;

  // لیست ایستگاه‌ها
  stepsList.innerHTML = '';
  data.path.forEach((step, i) => {
    const isLast = i === data.path.length - 1;
    const color = step.colors[0] || '#888888';

    const linesBadges = step.lines.map(l =>
      `<span class="line-badge" style="background:${color}22;color:${color}">خط ${l}</span>`
    ).join('');

    const transferBadge = step.transfer
      ? `<span class="transfer-badge">تعویض خط</span>`
      : '';

    // آیکون‌های امکانات
    const amenities = [
      step.amenities.atm ? '🏧' : '',
      step.amenities.wifi ? '📶' : '',
      step.amenities.wc ? '🚻' : '',
      step.amenities.elevator ? '🛗' : '',
    ].filter(Boolean).join(' ');

    stepsList.innerHTML += `
      <div class="step">
        <div class="step-dot-wrap">
          <div class="step-dot" style="background:${color}"></div>
          ${!isLast ? '<div class="step-line-connector"></div>' : ''}
        </div>
        <div class="step-info">
          <div class="step-name">${step.fa}</div>
          <div class="step-meta">
            ${linesBadges}
            ${transferBadge}
            ${amenities ? `<span style="font-size:12px;opacity:0.7">${amenities}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  });

  card.classList.remove('hidden');
}

// ─── رسم مسیر روی نقشه ───────────────────────────────────
function drawRoute(path) {
  // مسیر قبلی رو پاک کن
  if (state.routeLayer) {
    map.removeLayer(state.routeLayer);
  }

  const coords = path.map(s => [s.lat, s.lon]);

  // خط مسیر
  state.routeLayer = L.layerGroup().addTo(map);

  // بین هر دو ایستگاه متوالی یه خط با رنگ خط مترو می‌کشیم
  for (let i = 0; i < path.length - 1; i++) {
    const color = path[i].colors[0] || '#e74c3c';
    L.polyline(
      [[path[i].lat, path[i].lon], [path[i+1].lat, path[i+1].lon]],
      { color, weight: 4, opacity: 0.9 }
    ).addTo(state.routeLayer);
  }

  // مارکر مبدا
  L.circleMarker([path[0].lat, path[0].lon], {
    radius: 9, fillColor: '#27ae60', color: '#fff', weight: 2, fillOpacity: 1
  }).addTo(state.routeLayer).bindPopup(`<b>مبدا:</b> ${path[0].fa}`);

  // مارکر مقصد
  const last = path[path.length - 1];
  L.circleMarker([last.lat, last.lon], {
    radius: 9, fillColor: '#e74c3c', color: '#fff', weight: 2, fillOpacity: 1
  }).addTo(state.routeLayer).bindPopup(`<b>مقصد:</b> ${last.fa}`);

  // زوم روی مسیر
  map.fitBounds(L.latLngBounds(coords).pad(0.15));
}


// ─── موقعیت کاربر ────────────────────────────────────────
document.getElementById('btn-locate').addEventListener('click', () => {
  if (!navigator.geolocation) {
    showError('مرورگرت GPS نداره یا اجازه نداده');
    return;
  }

  const btn = document.getElementById('btn-locate');
  btn.textContent = 'در حال پیدا کردن موقعیت...';
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;

    try {
      const res = await fetch(`/api/nearest?lat=${latitude}&lon=${longitude}`);
      const data = await res.json();

      document.getElementById('sel-from').value = data.id;

      // نشون بده روی نقشه
      map.setView([data.lat, data.lon], 14);
      L.circleMarker([data.lat, data.lon], {
        radius: 10, fillColor: '#3d8ef0', color: '#fff', weight: 2, fillOpacity: 0.9
      }).addTo(map).bindPopup(`نزدیک‌ترین: ${data.fa}`).openPopup();

    } catch (e) {
      showError('خطا در پیدا کردن نزدیک‌ترین ایستگاه');
    }

    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg> استفاده از موقعیت من برای مبدا`;
    btn.disabled = false;

  }, () => {
    showError('دسترسی به موقعیت رد شد');
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg> استفاده از موقعیت من برای مبدا`;
    btn.disabled = false;
  });
});


// ─── جابجایی مبدا و مقصد ─────────────────────────────────
document.getElementById('btn-swap').addEventListener('click', () => {
  const from = document.getElementById('sel-from');
  const to = document.getElementById('sel-to');
  [from.value, to.value] = [to.value, from.value];
});


// ─── توابع کمکی ──────────────────────────────────────────
function showError(msg) {
  const box = document.getElementById('error-box');
  box.textContent = '⚠️ ' + msg;
  box.classList.remove('hidden');
}

function hideError() {
  document.getElementById('error-box').classList.add('hidden');
}

function hideResult() {
  document.getElementById('result-card').classList.add('hidden');
}


// ─── شروع ────────────────────────────────────────────────
loadStations();
