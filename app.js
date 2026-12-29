function runS(n,m){
  var t=document.getElementById('toast');
  t.textContent=m;
  t.classList.add('show');
  setTimeout(function(){t.classList.remove('show')},2500);
  location.href='shortcuts://run-shortcut?name='+encodeURIComponent(n);
}

var p=new URLSearchParams(location.search);
function g(k){return p.get(k)}
function isTrue(v){return v=='1'||v=='true'||v=='True'||v=='Да'}
function isFalse(v){return v=='0'||v=='false'||v=='False'||v=='Нет'}

if(g('engine'))document.getElementById('valEngine').innerHTML=g('engine')+' <small>°C</small>';
if(g('cabin'))document.getElementById('valCabin').innerHTML=g('cabin')+' <small>°C</small>';
if(g('odo'))document.getElementById('valOdo').innerHTML=g('odo')+' <small>км</small>';
if(g('fuel')){
  document.getElementById('valFuel').innerHTML=g('fuel')+' <small>%</small>';
  document.getElementById('fuelBar').style.width=g('fuel')+'%';
}
if(g('volt'))document.getElementById('valVolt').textContent=g('volt')+' В';
if(g('gsm'))document.getElementById('valGsm').textContent=g('gsm');
if(g('sim'))document.getElementById('valSim').textContent=g('sim')+' ₽';

var isRunning=isTrue(g('run'))||isTrue(g('ign'));
var tSec=parseInt(g('timer'),10);
var tStr=(!isNaN(tSec)&&tSec>0)?' ('+Math.ceil(tSec/60)+' мин)':'';

var s1=isFalse(g('arm'))?'Снято с охраны':'На охране';
var s2=isRunning?('ДВС запущен'+tStr):'ДВС выкл';
document.getElementById('guardStatus').textContent=g('status')?g('status'):(s1+' • '+s2);

if(isRunning){
  document.getElementById('podiumRing').classList.add('running');
  document.getElementById('sRing').classList.add('running');
  document.getElementById('sTxt').textContent='ON';
}
if(isTrue(g('door'))){document.getElementById('zD').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(isTrue(g('hood'))){document.getElementById('zH').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(isTrue(g('trunk'))){document.getElementById('zT').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(isFalse(g('arm'))){document.getElementById('bArm').classList.remove('active');document.getElementById('bDis').classList.add('active')}
