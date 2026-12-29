function runS(n,m){
  var t=document.getElementById('toast');
  t.textContent=m;
  t.classList.add('show');
  setTimeout(function(){t.classList.remove('show')},2500);
  location.href='shortcuts://run-shortcut?name='+encodeURIComponent(n);
}

function applyData(queryStr){
  if(!queryStr)return;
  var q=queryStr.indexOf('?')!==-1?queryStr.split('?')[1]:queryStr;
  var p=new URLSearchParams(q);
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
  if(g('volt')){
    var vNum=parseFloat(g('volt').replace(',','.'));
    document.getElementById('valVolt').textContent=(!isNaN(vNum)?vNum.toFixed(1):g('volt'))+' В';
  }
  if(g('gsm'))document.getElementById('valGsm').textContent=g('gsm').replace('%25','%');
  if(g('sim'))document.getElementById('valSim').textContent=g('sim')+' ₽';

  var isRunning=isTrue(g('run'))||isTrue(g('ign'));
  var tSec=parseInt(g('timer'),10);
  var tStr=(!isNaN(tSec)&&tSec>0)?' ('+Math.ceil(tSec/60)+' мин)':'';

  var s1=isFalse(g('arm'))?'Снято с охраны':'На охране';
  var s2=isRunning?('ДВС запущен'+tStr):'ДВС выкл';
  document.getElementById('guardStatus').textContent=g('status')?g('status'):(s1+' • '+s2);

  var pRing=document.getElementById('podiumRing');
  var sRing=document.getElementById('sRing');
  var sTxt=document.getElementById('sTxt');
  if(isRunning){
    pRing.classList.add('running');
    sRing.classList.add('running');
    sTxt.textContent='ON';
  }else{
    pRing.classList.remove('running');
    sRing.classList.remove('running');
    sTxt.textContent='START';
  }

  document.getElementById('zD').classList.toggle('on',isTrue(g('door')));
  document.getElementById('zH').classList.toggle('on',isTrue(g('hood')));
  document.getElementById('zT').classList.toggle('on',isTrue(g('trunk')));
  document.getElementById('badgeBox').classList.toggle('warn',isTrue(g('door'))||isTrue(g('hood'))||isTrue(g('trunk')));

  if(isFalse(g('arm'))){
    document.getElementById('bArm').classList.remove('active');
    document.getElementById('bDis').classList.add('active');
  }else{
    document.getElementById('bArm').classList.add('active');
    document.getElementById('bDis').classList.remove('active');
  }
}

applyData(location.search);

function checkClipboard(){
  if(navigator.clipboard&&navigator.clipboard.readText){
    navigator.clipboard.readText().then(function(txt){
      if(txt&&txt.indexOf('PEUGEOT_2008')!==-1){
        applyData(txt);
      }
    }).catch(function(){});
  }
}

window.addEventListener('focus',checkClipboard);
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkClipboard()});
