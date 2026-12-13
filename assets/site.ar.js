(function(){
  var t=document.querySelector('.menu-toggle'),n=document.getElementById('mainnav');
  if(t&&n){t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});}
  // שליחת טופס פנייה דרך FormSubmit. הודעת הצלחה מוצגת רק אם השרת אישר את הקבלה.
  var FS_URL='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  function leadForm(f,showOk){
    var err=f.querySelector('.form-err');
    f.addEventListener('submit',function(e){e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var fi=f.querySelector('input[type="file"]'),fe=f.querySelector('.file-err');if(fe){fe.hidden=true;fe.textContent='';}
      if(fi&&fi.files&&fi.files.length){var tot=0,q;for(q=0;q<fi.files.length;q++){tot+=fi.files[q].size;}
        if(tot>10*1024*1024){if(fe){fe.textContent='الملفات كبيرة جدًا ('+(tot/1048576).toFixed(1)+'MB). الحد الأقصى هو 10MB في المجموع. يمكن تصغير الملفات أو لصق رابط إلى محرك أقراص شبكي في الحقل أدناه.';fe.hidden=false;fe.focus();}return;}
        var nx=f.querySelector('[name="_next"]');if(nx){nx.value=new URL('thank-you.html',location.href).href;}
        var sb=f.querySelector('button[type="submit"]');if(sb){sb.disabled=true;sb.setAttribute('aria-busy','true');}
        f.submit();return;}
      var data={};new FormData(f).forEach(function(v,k){if(k!=='_honey'&&v!==''&&typeof v==='string'){data[k]=v;}});
      var sj=f.querySelector('[name="_subject"]');data._subject=sj?sj.value:'عميل محتمل جديد – إشعاع مهني';data._cc='info@razore.co.il';data._template='table';data._captcha='false';data._honey='';data['صفحة']=location.href;
      var b=f.querySelector('button[type="submit"]');if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
      if(err){err.hidden=true;}
      fetch(FS_URL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error(j.message||'rejected');}if(b){b.removeAttribute('aria-busy');}showOk(f);})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}if(err){err.hidden=false;err.focus();}});
    });
  }
  document.querySelectorAll('form[data-lead]').forEach(function(f){leadForm(f,function(f){
    var s=f.querySelector('.success');if(s){s.classList.add('show');s.focus();}
    f.querySelectorAll('input,select,textarea,button').forEach(function(el){el.disabled=true;});});});
})();

(function(){
  function $(id){return document.getElementById(id);}
  function num(id){var v=parseFloat(String($(id).value).replace(',','.'));return isFinite(v)?v:NaN;}
  function fmt(x){return x>=100?x.toFixed(0):x>=10?x.toFixed(1):x.toFixed(2);}
  // מחשבון ירידת שדה עם המרחק
  var fc=$('calc-decay');
  if(fc){fc.addEventListener('submit',function(e){e.preventDefault();
    var b0=num('cd-b0'),r0=num('cd-r0'),r=num('cd-r'),n=parseFloat($('cd-n').value),out=$('cd-out');
    if(!(b0>0&&r0>0&&r>0)){out.textContent='يُرجى إدخال قيمة المجال ومسافتين أكبر من صفر.';return;}
    var b=b0*Math.pow(r0/r,n),rows='';
    [0.5,1,2,3,4,5,6,8,10].forEach(function(d){if(d>=r0*0.5){rows+='<tr><td>'+d+'</td><td>'+fmt(b0*Math.pow(r0/d,n))+'</td></tr>';}});
    out.innerHTML='<p><strong>التقدير على مسافة '+r+' م: '+fmt(b)+' ميليغاوس</strong> (n='+n+').</p><div class="table-wrap"><table><caption>تقدير وفق النموذج نفسه على مسافات أخرى</caption><thead><tr><th scope="col">المسافة (م)</th><th scope="col">المجال التقديري (mG)</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  });}
  var fi=$('calc-current');
  if(fi){fi.addEventListener('submit',function(e){e.preventDefault();
    var i=num('ci-i'),r=num('ci-r'),out=$('ci-out');
    if(!(i>0&&r>0)){out.textContent='يُرجى إدخال قيمة للتيار والمسافة أكبر من صفر.';return;}
    var ut=0.2*i/r;out.innerHTML='<p><strong>'+fmt(ut)+' ميكروتسلا، أي '+fmt(ut*10)+' ميليغاوس</strong>، لموصل طويل ومستقيم منفرد دون تيار عائد في جواره.</p>';
  });}
  // משך חשיפה
  var ed=$('calc-duration');
  if(ed){ed.addEventListener('submit',function(e){e.preventDefault();
    var t=num('ed-t'),m=num('ed-m'),out=$('ed-out');
    if(!(t>=1&&t<=24)){out.textContent='الصيغة مخصّصة لعدد ساعات يوميًا بين 1 و24. يُرجى إدخال قيمة ضمن هذا النطاق.';return;}
    var lim=72/t+1,txt='<p><strong>القيمة وفق الصيغة لـ '+t+' ساعات في اليوم: '+fmt(lim)+' ميليغاوس</strong>.</p>';
    if(m>0){txt+=m<=lim?'<p>القيمة التي أدخلتموها ('+m+' mG) أقل من القيمة وفق الصيغة.</p>':'<p>القيمة التي أدخلتموها ('+m+' mG) أعلى من القيمة وفق الصيغة. يُنصح بالتحقق من أنها معايَرة على الحمل الأقصى ومن الاستشارة.</p>';}
    out.innerHTML=txt+'<p class="small">الصيغة هي توصية صادرة عن وزارة حماية البيئة (המשרד להגנת הסביבה) وليست مواصفة ملزمة. تصح المقارنة فقط مع قيمة جرى تطبيعها على حمل نموذجي أقصى.</p>';
  });}
  // שאלון: איזה דוח
  var q=$('report-quiz');
  if(q){q.addEventListener('submit',function(e){e.preventDefault();
    var g=function(n){var x=q.querySelector('[name="'+n+'"]:checked');return x?x.value:'';},stage=g('stage'),src=[].slice.call(q.querySelectorAll('[name="src"]:checked')).map(function(x){return x.value;}),use=g('use'),out=$('quiz-out'),rec=[];
    if(!stage){out.innerHTML='<p>يُرجى اختيار مرحلة المشروع.</p>';out.focus();return;}
    var R='';
    if(stage==='plan'){rec.push(['licensing/urban-plan-survey.html','مسح الإشعاع وملحق (נספח) الإشعاع للمخطط الهيكلي (תב״ע)']);}
    if(stage==='permit'){rec.push(['licensing/building-permit-report.html','تقرير إشعاع لرخصة البناء']);if(src.indexOf('trafo')>-1){rec.push(['licensing/shielding-design-stage.html','تخطيط التدريع في مرحلة التصميم']);}}
    if(stage==='form4'){rec.push(['licensing/form-4-measurements.html','قياسات الإشعاع لنموذج 4 (טופס 4)']);}
    if(stage==='existing'){if(use==='school'){rec.push(['measurements/schools-kindergartens.html','قياس في مدرسة أو روضة']);}else if(use==='office'){rec.push(['measurements/offices-workplaces.html','قياس في المكتب ومكان العمل']);}else{rec.push(['measurements/home-apartment.html','قياس في المنزل والشقة']);}}
    if(stage==='buy'){rec.push(['measurements/real-estate-purchase.html','فحص قبل شراء عقار']);}
    if(stage==='dispute'){rec.push(['expert-opinion/courts.html','رأي خبير']);}
    if(src.indexOf('trafo')>-1){rec.push(['measurements/transformer-rooms.html','قياس بالقرب من غرفة محولات']);}
    if(src.indexOf('line')>-1){rec.push(['measurements/power-lines.html','قياس بالقرب من خطوط الجهد']);}
    if(src.indexOf('rf')>-1){rec.push(['measurements/cellular-antennas.html','قياس RF بالقرب من الهوائيات']);}
    if(src.indexOf('rail')>-1){rec.push(['measurements/electric-rail.html','قياس بالقرب من القطار الكهربائي']);}
    if(use==='school'&&stage!=='existing'){rec.push(['articles/schools-elf-procedure.html','إرشادات المدارس']);}
    var seen={};rec=rec.filter(function(x){if(seen[x[0]]){return false;}seen[x[0]]=1;return true;});
    R='<h2 id="quiz-res">التوصية الأولية</h2><p>بحسب الإجابات، هذه هي الصفحات المناسبة للمشروع. ويعتمد القرار النهائي على متطلبات اللجنة وعلى ملف المعلومات.</p><ol>'+rec.map(function(x){return '<li><a href="../'+x[0]+'">'+x[1]+'</a></li>';}).join('')+'</ol><p><a class="btn btn-primary" href="#lead">أرسلوا بياناتكم للفحص</a></p>';
    out.innerHTML=R;out.focus();
  });}
  // צ'קליסט טופס 4: שמירה בדפדפן בלבד
  var cl=$('f4-list');
  if(cl){var K='f4-checklist',st={};try{st=JSON.parse(localStorage.getItem(K)||'{}');}catch(x){}
    var boxes=cl.querySelectorAll('input[type="checkbox"]'),pr=$('f4-progress');
    function upd(){var d=0;boxes.forEach(function(b){if(b.checked){d++;}});if(pr){pr.textContent=d+' من أصل '+boxes.length+' بنود تم تمييزها';}}
    boxes.forEach(function(b){b.checked=!!st[b.id];b.addEventListener('change',function(){st[b.id]=b.checked;try{localStorage.setItem(K,JSON.stringify(st));}catch(x){}upd();});});
    var rs=$('f4-reset');if(rs){rs.addEventListener('click',function(){st={};try{localStorage.removeItem(K);}catch(x){}boxes.forEach(function(b){b.checked=false;});upd();});}
    var pp=$('f4-print');if(pp){pp.addEventListener('click',function(){window.print();});}
    upd();}
})();
