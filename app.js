var API_URL = "https://" + "functions.yandexcloud.net/d4eu55uoe9jh2mktrvt3";

function showToast(m) {
  var t = document.getElementById('toast');
  t.textContent = m;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 3000);
}

function runS(n, m) {
  var map = {
    'StarLine_Status': 'status',
    'StarLine_Start': 'start',
    'StarLine_Stop': 'stop',
    'StarLine_Arm': 'arm',
    'StarLine_Disarm': 'disarm'
  };
  var act = map[n] || 'status';
  showToast(m);
  fetch(API_URL + '?action=' + act)
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (!d.error) {
        updateUI(d);
        showToast('Готово');
      } else {
        showToast('Ошибка: ' + d.error);
      }
    })
    .catch(function() { showToast('Ошибка сети'); });
}

function updateUI(d) {
  function isTrue(v) { return v == 1 || v === true || v == 'true'; }
  function isFalse(v) { return v == 0 || v === false || v == 'false'; }

  if (d.engine !== undefined) document.getElementById('valEngine').innerHTML = d.engine + ' <small>°C</small>';
  if (d.cabin !== undefined) document.getElementById('valCabin').innerHTML = d.cabin + ' <small>°C</small>';
  if (d.odo !== undefined) document.getElementById('valOdo').textContent = d.odo;
  if (d.fuel !== undefined) {
    document.getElementById('valFuel').innerHTML = d.fuel + ' <small>%</small>';
    document.getElementById('fuelBar').style.width = d.fuel + '%';
  }
  if (d.volt !== undefined) {
    var vNum = parseFloat(String(d.volt).replace(',', '.'));
    document.getElementById('valVolt').textContent = (!isNaN(vNum) ? vNum.toFixed(1) : d.volt) + ' В';
  }
  if (d.gsm !== undefined) document.getElementById('valGsm').textContent = d.gsm + '%';
  if (d.sim !== undefined) document.getElementById('valSim').textContent = d.sim + ' ₽';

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

window.addEventListener('load', function() { runS('StarLine_Status', 'Обновление...'); });
