var CACHE_KEY = "peugeot2008_state_pwa_v1";
var lastLat = 52.0336;
var lastLon = 113.5010;
var lastAcc = 350;
var map = null;
var marker = null;
var circle = null;
var leafletLoading = false;

function showToast(m) {
  var t = document.getElementById("toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function() {
    t.classList.remove("show");
  }, 2600);
}

function calcDistance(lat1, lon1, lat2, lon2) {
  var R = 6371;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  var d = R * c;
  if (d < 1) return Math.round(d * 1000) + " м";
  return Math.round(d).toLocaleString("ru-RU") + " км";
}

function updateDistanceLabel() {
  var info = document.getElementById("mapCoordsTxt");
  if (!info) return;
  var baseTxt = "Зона GSM ±" + lastAcc + " м";
  info.textContent = baseTxt;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function(pos) {
      var dist = calcDistance(pos.coords.latitude, pos.coords.longitude, lastLat, lastLon);
      info.textContent = "До авто: " + dist + " • " + baseTxt;
    }, function() {}, { timeout: 4000, maximumAge: 60000 });
  }
}

function loadLeaflet(cb) {
  if (window.L) { if (cb) cb(); return; }
  if (leafletLoading) return;
  leafletLoading = true;

  var base = ["https:/", "unpkg.com", "leaflet@1.9.4", "dist"].join("/");
  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = base + "/leaflet.css";
  document.head.appendChild(css);

  var js = document.createElement("script");
  js.src = base + "/leaflet.js";
  js.onload = function() { leafletLoading = false; if (cb) cb(); };
  document.body.appendChild(js);
}

function toggleMap() {
  var drawer = document.getElementById("mapDrawer");
  if (!drawer) return;
  drawer.classList.toggle("open");
  if (drawer.classList.contains("open")) {
    updateDistanceLabel();
    loadLeaflet(function() { setTimeout(renderMap, 120); });
  }
}

function renderMap() {
  if (!window.L) return;
  var pos = new L.LatLng(lastLat, lastLon);
  var tileUrl = ["https:/", "{s}.tile.openstreetmap.org", "{z}", "{x}", "{y}.png"].join("/");

  if (!map) {
    map = L.map("carMap", { zoomControl: false, attributionControl: false }).setView(pos, 15);
    L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);

    var pin = L.divIcon({
      className: "car-pin",
      html: '<div style="width:16px;height:16px;background:#ff6a00;border:2.5px solid #fff;border-radius:50%;box-shadow:0 0 18px #ff6a00;"></div>',
      iconSize: new L.Point(16, 16),
      iconAnchor: new L.Point(8, 8)
    });

    marker = L.marker(pos, { icon: pin }).addTo(map);
    circle = L.circle(pos, {
      color: "#ff6a00",
      fillColor: "#ff6a00",
      fillOpacity: 0.16,
      weight: 1.5,
      radius: lastAcc
    }).addTo(map);
  } else {
    map.invalidateSize();
    map.setView(pos, 15);
    marker.setLatLng(pos);
    circle.setLatLng(pos);
    circle.setRadius(lastAcc);
  }
  updateDistanceLabel();
}

function runS(shortcutName, m) {
  if (m) showToast(m);
  var baseHref = window.location.href.split("?")[0].split("#")[0];
  var url = "shortcuts://x-callback-url/run-shortcut?name=" +
            encodeURIComponent(shortcutName) +
            "&x-success=" + encodeURIComponent(baseHref);
  window.location.href = url;
}

function parseCallbackData() {
  var params = new URLSearchParams(window.location.search);
  var keys = ["engine", "cabin", "volt", "gsm", "sim", "odo", "fuel", "arm", "run", "ign", "door", "hood", "trunk", "timer", "lat", "lon", "acc"];
  var d = {};
  var hasAny = false;

  try {
    var old = localStorage.getItem(CACHE_KEY);
    if (old) d = JSON.parse(old);
  } catch (e) {}

  // 1. Проверяем результат от «Остановить и вывести результат» (?result=...)
  var resRaw = params.get("result");
  if (resRaw) {
    try {
      var parsedJson = JSON.parse(resRaw);
      Object.keys(parsedJson).forEach(function(k) {
        if (parsedJson[k] !== null && parsedJson[k] !== "") {
          d[k] = String(parsedJson[k]).replace("%", "").trim();
          hasAny = true;
        }
      });
    } catch (e) {
      // Если передана строка вида engine=18&cabin=20...
      var subParams = new URLSearchParams(resRaw.replace(/^\?/, ""));
      keys.forEach(function(k) {
        var val = subParams.get(k);
        if (val !== null && val !== "" && val !== "%") {
          d[k] = val.replace("%", "").trim();
          hasAny = true;
        }
      });
    }
  }

  // 2. Проверяем прямые параметры URL (?engine=18...)
  keys.forEach(function(k) {
    var val = params.get(k);
    if (val !== null && val !== "" && val !== "%") {
      d[k] = val.replace("%", "").trim();
      hasAny = true;
    }
  });

  if (hasAny) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {}
    updateUI(d);
    showToast("Данные обновлены");
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

function updateUI(d) {
  function isTrue(v) { return v == 1 || v === true || v == "true"; }
  function isFalse(v) { return v == 0 || v === false || v == "false"; }

  if (d.engine !== undefined && d.engine !== null) document.getElementById("valEngine").innerHTML = d.engine + " <small>°C</small>";
  if (d.cabin !== undefined && d.cabin !== null) document.getElementById("valCabin").innerHTML = d.cabin + " <small>°C</small>";
  if (d.odo !== undefined && d.odo !== null) document.getElementById("valOdo").textContent = Number(d.odo).toLocaleString("ru-RU");
  if (d.fuel !== undefined && d.fuel !== null) {
    document.getElementById("valFuel").innerHTML = d.fuel + " <small>%</small>";
    document.getElementById("fuelBar").style.width = d.fuel + "%";
  }
  if (d.volt !== undefined && d.volt !== null) {
    var vNum = parseFloat(String(d.volt).replace(",", "."));
    document.getElementById("valVolt").textContent = (!isNaN(vNum) ? vNum.toFixed(1) : d.volt) + " В";
  }
  if (d.gsm !== undefined && d.gsm !== null) document.getElementById("valGsm").textContent = d.gsm + "%";
  if (d.sim !== undefined && d.sim !== null) document.getElementById("valSim").textContent = d.sim + " ₽";

  if (d.lat && d.lon) {
    var latVal = parseFloat(d.lat);
    var lonVal = parseFloat(d.lon);
    if (latVal > 40 && latVal < 82) {
      lastLat = latVal;
      lastLon = lonVal;
    } else {
      lastLat = lonVal;
      lastLon = latVal;
    }
    if (d.acc) lastAcc = parseInt(d.acc, 10);
    var drawer = document.getElementById("mapDrawer");
    if (drawer && drawer.classList.contains("open")) renderMap();
  }

  var isRunning = isTrue(d.run) || isTrue(d.ign);
  var tSec = parseInt(d.timer, 10);
  var tStr = (!isNaN(tSec) && tSec > 0) ? " (" + Math.ceil(tSec / 60) + " мин)" : "";

  var s1 = isFalse(d.arm) ? "Снято с охраны" : "На охране";
  var s2 = isRunning ? ("ДВС запущен" + tStr) : "ДВС выкл";
  document.getElementById("guardStatus").textContent = s1 + " • " + s2;

  var pRing = document.getElementById("podiumRing");
  var sRing = document.getElementById("sRing");
  var sTxt = document.getElementById("sTxt");
  if (isRunning) {
    pRing.classList.add("running");
    sRing.classList.add("running");
    sTxt.textContent = "ON";
  } else {
    pRing.classList.remove("running");
    sRing.classList.remove("running");
    sTxt.textContent = "START";
  }

  document.getElementById("zD").classList.toggle("on", isTrue(d.door));
  document.getElementById("zH").classList.toggle("on", isTrue(d.hood));
  document.getElementById("zT").classList.toggle("on", isTrue(d.trunk));
  document.getElementById("badgeBox").classList.toggle("warn", isTrue(d.door) || isTrue(d.hood) || isTrue(d.trunk));

  if (isFalse(d.arm)) {
    document.getElementById("bArm").classList.remove("active");
    document.getElementById("bDis").classList.add("active");
  } else {
    document.getElementById("bArm").classList.add("active");
    document.getElementById("bDis").classList.remove("active");
  }
}

window.addEventListener("load", function() {
  try {
    var saved = localStorage.getItem(CACHE_KEY);
    if (saved) updateUI(JSON.parse(saved));
  } catch (e) {}
  parseCallbackData();
  setTimeout(function() { loadLeaflet(); }, 1500);
});
