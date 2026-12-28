function runS(n,m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2500);location.href='shortcuts://run-shortcut?name='+encodeURIComponent(n)}
var p=new URLSearchParams(location.search);
function g(k){return p.get(k)}
if(g('engine'))document.getElementById('valEngine').innerHTML=g('engine')+' <small>°C</small>';
if(g('cabin'))document.getElementById('valCabin').innerHTML=g('cabin')+' <small>°C</small>';
if(g('odo'))document.getElementById('valOdo').innerHTML=g('odo')+' <small>км</small>';
if(g('fuel')){document.getElementById('valFuel').innerHTML=g('fuel')+' <small>%</small>';document.getElementById('fuelBar').style.width=g('fuel')+'%'}
if(g('volt'))document.getElementById('valVolt').textContent=g('volt')+' В';
if(g('gsm'))document.getElementById('valGsm').textContent=g('gsm');
if(g('sim'))document.getElementById('valSim').textContent=g('sim')+' ₽';
var s1=g('arm')=='0'?'Снято с охраны':'На охране';
var s2=g('run')=='1'?'ДВС запущен':(g('ign')=='1'?'Зажигание вкл':'ДВС выкл');
document.getElementById('guardStatus').textContent=g('status')?g('status'):(s1+' • '+s2);
if(g('run')=='1'||g('ign')=='1'){document.getElementById('podiumRing').classList.add('running');document.getElementById('sRing').classList.add('running');document.getElementById('sTxt').textContent='ON'}
if(g('door')=='1'){document.getElementById('zD').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(g('hood')=='1'){document.getElementById('zH').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(g('trunk')=='1'){document.getElementById('zT').classList.add('on');document.getElementById('badgeBox').classList.add('warn')}
if(g('arm')=='0'){document.getElementById('bArm').classList.remove('active');document.getElementById('bDis').classList.add('active')}
