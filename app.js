var API_URL = "https://" + "functions.yandexcloud.net/d4eu55uoe9jh2mktrvt3";
var CACHE_KEY = "peugeot2008_state_v6";
var lastLat = 55.8854;
var lastLon = 37.6531;
var lastAcc = 350;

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
    drawRadarMap();
  }
}

function drawRadarMap() {
  var box = document.getElementById('carMap');
  if (!box) return;

  var info = document.getElementById('mapCoordsTxt');
  if (info) {
    info.textContent = lastLat.toFixed(4) + ', ' + lastLon.toFixed(4) + ' • Зона GSM ±' + lastAcc + ' м';
  }

  box.innerHTML =
    '<div style="position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 50%, #1a110a 0%, #07080b 75%);display:flex;align-items:center;justify-content:center;overflow:hidden;">' +
      '<div style="position:absolute;inset:0;background-image:linear-gradient(rgba(255,106,0,0.07) 1px, transparent 1px),linear-gradient(90deg, rgba(255,106,0,0.07) 1px, transparent 1px);background-size:36px 36px;"></div>' +
      '<div style="position:absolute;width:280px;height:280px;border-radius:50%;border:1px dashed rgba(255,106,0,0.25);"></div>' +
      '<div style="position:absolute;width:190px;height:190px;border-radius:50%;background:rgba(255,106,0,0.12);border:1.5px solid rgba(255,106,0,0.55);box-shadow:0 0 35px rgba(255,106,0,0.25);"></div>' +
      '<div style="position:absolute;width:90px;height:90px;border-radius:50%;border:1px solid rgba(255,158,68,0.3);"></div>' +
      '<div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;">' +
        '<div style="width:18px;height:18px;border-radius:50%;background:#ff6a00;border:3px solid #fff;box-shadow:0 0 22px #ff6a00, 0 0 40px #ff6a00;"></div>' +
        '<div style="margin-top:10px;padding:5px 12px;border-radius:12px;background:rgba(10,12,16,0.88);border:1px solid rgba(255,106,0,0.45);font-size:11px;font-weight:600;color:#fff;white-space:nowrap;">PEUGEOT 2008 • ~' + lastAcc + ' м</div>' +
      '</div>' +
      '<div style="position:absolute;bottom:16px;left:16px;right:16px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);font-size:11px;color:#94a3b8;line-height:1.4;">' +
        'Сигнализация работает по каналу <b>GSM (LBS)</b>. Оранжевый круг показывает зону базовой станции сотовой связи.' +
      '</div>' +
    '</div>';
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
    lastLat = parseFloat(d.lon);
    lastLon = parseFloat(d.lat);
    if (d.acc) lastAcc = parseInt(d.acc, 10);
    var drawer = document.getElementById('mapDrawer');
    if (drawer && drawer.classList.contains('open')) drawRadarMap();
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
