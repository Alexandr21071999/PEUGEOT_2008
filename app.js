var API_URL = "https://" + "functions.yandexcloud.net/d4eu55uoe9jh2mktrvt3";
var CACHE_KEY = "peugeot2008_state_v2";
var map = null, marker = null, circle = null;
var lastCoords = { lat: 55.8854, lon: 37.6531, acc: 350 };

function showToast(m) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = m;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2500);
}

function toggleMap() {
  var drawer = document.getElementById('mapDrawer');
  if (!drawer) return;
  drawer.classList.toggle('open');
  if (drawer.classList.contains('open')) {
    setTimeout(initOrUpdateMap, 250);
  }
}

function initOrUpdateMap() {
  if (!window.L) {
    document.getElementById('mapCoordsTxt').textContent = 'Карта загружается...';
    return;
  }
  var pos = [lastCoords.lat, lastCoords.lon];
  var tileUrl = 'https://' + '{s}about:sanitized{z}/{x}/{y}{r}.png';

  if (!map) {
    map = L.map('carMap', { zoomControl: false, attributionControl: false }).setView(pos, 15);
    L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);

    var carIcon = L.divIcon({
      className: 'custom-pin',
      html: '<div style="width:16px;height:16px;background:#ff6a00;border:2px solid #fff;border-radius:50%;box-shadow:0 0 16px #ff6a00;"></div>',
      iconSize:,
      iconAnchor: [8, 8]
    });

    marker = L.marker(pos, { icon: carIcon }).addTo(map);
    circle = L.circle(pos, {
      color: '#ff6a00',
      fillColor: '#ff6a00',
      fillOpacity: 0.14,
      weight: 1,
      radius: lastCoords.acc
    }).addTo(map);
  } else {
    map.invalidateSize();
    map.setView(pos, 15);
    marker.setLatLng(pos);
    circle.setLatLng(pos);
    circle.setRadius(lastCoords.acc);
  }
  document.getElementById('mapCoordsTxt').textContent =
    lastCoords.lat.toFixed(4) + ', ' + lastCoords.lon.toFixed(4) + ' (±' + lastCoords.acc + ' м)';
}

function openNavigator() {
  var navUrl = 'https://' + 'yandex.ru/maps/?pt=' + lastCoords.lon + ',' + lastCoords.lat + '&z=16&l=map';
  window.open(navUrl, '_blank');
}

function runS(n, m) {
  var mapAct = {
    'StarLine_Status': 'status',
    'StarLine_Start': 'start',
    'StarLine_Stop': 'stop',
    'StarLine_Arm': 'arm',
    'StarLine_Disarm': 'disarm'
  };
  var act = mapAct[n] || 'status';
  if (m) showToast(m);

  fetch(API_URL + '?action=' + act)
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (!d.error) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {}
        updateUI(d);
        if (m) showToast('Готово');
      } else {
        showToast('Ошибка: ' + d.error);
      }
    })
    .catch(function() { showToast('Ошибка сети'); });
}

function updateUI(d) {
  function isTrue(v) { return v == 1 || v === true || v == 'true'; }
  function isFalse(v) { return v == 0 || v === false || v == 'false'; }

  if (d.engine !== undefined && d.engine !== null) document.getElementById('valEngine').innerHTML = d.engine + ' <small>°C</small>';
  if (d.cabin !== undefined && d.cabin !== null) document.getElementById('valCabin').innerHTML = d.cabin + ' <small>°C</small>';
  if (d.odo !== undefined && d.odo !== null) document.getElementById('valOdo').textContent = d.odo;
  if (d.fuel !== undefined && d.fuel !== null) {
    document.getElementById('valFuel').innerHTML = d.fuel + ' <small>%</small>';
    document.getElementById('fuelBar').style.width = d.fuel + '%';
  }
  if (d.volt !== undefined && d.volt !== null) {
    var vNum = parseFloat(String(d.volt).replace(',', '.'));
    document.getElementById('valVolt').textContent = (!isNaN(vNum) ? vNum.toFixed(1) : d.volt) + ' В';
  }
  if (d.gsm !== undefined && d.gsm !== null) document.getElementById('valGsm').textContent = d.gsm + '%';
  if (d.sim !== undefined && d.sim !== null) document.getElementById('valSim').textContent = d.sim + ' ₽';

  if (d.lat && d.lon) {
    lastCoords.lat = parseFloat(d.lat);
    lastCoords.lon = parseFloat(d.lon);
    if (d.acc) lastCoords.acc = parseInt(d.acc, 10);
    if (document.getElementById('mapDrawer') && document.getElementById('mapDrawer').classList.contains('open')) {
      initOrUpdateMap();
    }
  }

  var isRunning = isTrue(d.run) || isTrue(d.ign);
  var tSec = parseInt(d.timer, 10);
  var tStr = (!isNaN(tSec) && tSec > 0) ? ' (' + Math.ceil(tSec / 60) + ' мин)' : '';

  var s1 = isFalse(d.arm) ? 'Снято с охраны' : 'На охране';
  var s2 = isRunning ? ('ДВС запущен' + tStr) : 'ДВС выкл';
  document.getElementById('guardStatus').textContent = s1 + ' • ' + s2;

  var pRing = document.getElementById('podiumRing');
  var sRing = document.getElementById('sRing');
  var sTxt = document.getElementById('sTxt');
  if (isRunning) {
    pRing.classList.add('running');
    sRing.classList.add('running');
    sTxt.textContent = 'ON';
  } else {
    pRing.classList.remove('running');
    sRing.classList.remove('running');
    sTxt.textContent = 'START';
  }

  document.getElementById('zD').classList.toggle('on', isTrue(d.door));
  document.getElementById('zH').classList.toggle('on', isTrue(d.hood));
  document.getElementById('zT').classList.toggle('on', isTrue(d.trunk));
  document.getElementById('badgeBox').classList.toggle('warn', isTrue(d.door) || isTrue(d.hood) || isTrue(d.trunk));

  if (isFalse(d.arm)) {
    document.getElementById('bArm').classList.remove('active');
    document.getElementById('bDis').classList.add('active');
  } else {
    document.getElementById('bArm').classList.add('active');
    document.getElementById('bDis').classList.remove('active');
  }
}

window.addEventListener('load', function() {
  try {
    var saved = localStorage.getItem(CACHE_KEY);
    if (saved) updateUI(JSON.parse(saved));
  } catch (e) {}
  runS('StarLine_Status', 'Обновление...');
});
