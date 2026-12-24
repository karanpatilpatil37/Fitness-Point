/* Hero CTA: "Book Free Trial" / "Book a Free Visit" ko hamesha visit form par le jaayein.
   Agar admin ne galat ya purana hash (jaise #trial) save kiya hai, to ye #visit par bhej dega. */
window.resolveHeroCtaUrl = function(url, label){
  const u = String(url||'').trim();
  const looksBooking = /trial|book|visit|free/i.test(String(label||'')) || /trial|book|visit|free/i.test(u);
  if(!u) return looksBooking ? '#visit' : '#plans';
  /* Label hi booking wala hai (Book Free Trial etc.) to hamesha visit form par bhejein */
  if(/trial|book|free/i.test(String(label||'')) && u.charAt(0)==='#' && u!=='#visit') return '#visit';
  if(u.charAt(0) === '#'){
    const id = u.slice(1);
    const exists = !!document.getElementById(id);
    if(!exists && /trial|book|visit|free/i.test(id)) return '#visit';
    if(!exists) return '#plans';
  }
  return u;
};

/* ===== script.js : moved from index.html inline <script> blocks (same order) ===== */

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function (OneSignal) {
    await OneSignal.init({
      appId: "0d504a1d-161a-4516-bae6-55776adbf323",
      serviceWorkerPath: "/OneSignalSDKWorker.js",
      serviceWorkerParam: { scope: "/" },
      allowLocalhostAsSecureOrigin: false
    });
  });

/* FORCE FITNESS UNISEX GYM | Live Supabase-Synced Website
   All website settings, sections, and enquiries sync directly with Supabase (in-memory only, no browser storage). */
(() => {
  'use strict';
  const SUPABASE_URL = 'https://ckaqerbugcngpqcoagsv.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_DcPyxS36arl0kpugUNeCYQ_CuacgrTi';
  const WEB_SETTING_ID = 'WSET_00001';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const cloneData = obj => JSON.parse(JSON.stringify(obj));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Photos are embedded (cleaned, de-duplicated and enhanced). Keyed so every section uses the right picture.
  const IMG = {
    couple:'images/couple.jpg',
    gym:'images/gym.jpg',
    gymL:'images/gymL.jpg',
    gymR:'images/gymR.jpg',
    man:'images/man.jpg',
    woman:'images/woman.jpg',
    treadmill:'images/treadmill.jpg',
    yoga:'images/yoga.jpg',
    tape:'images/tape.jpg',
    rope:'images/rope.jpg',
    back:'images/back.jpg',
    t_strength:'images/t_strength.jpg',
    t_cardio:'images/t_cardio.jpg',
    t_guide:'images/t_guide.jpg',
    t_wellness:'images/t_wellness.jpg'
  };
  const IMG_POS = {couple:'center 22%',man:'center 8%',woman:'center 8%',t_strength:'center 18%',t_cardio:'center 18%',t_guide:'center 18%',t_wellness:'center 18%'};
  const CAPTIONS = {gym:'Training floor',couple:'Train together',treadmill:'Cardio zone',yoga:'Core & flexibility',rope:'Functional training',back:'Muscle building',tape:'Fat-loss goals',woman:'Guided training'};
  /* ====== CONFIG — apni real media yahan daalo (khaali chhodo = built-in photos/video) ======
     heroImage / aboutImage : '' ya image URL / path, e.g. 'images/hero.jpg'
     galleryImages          : ['images/g1.jpg','images/g2.jpg', ...]  (position-wise replace hoti hain)
     trainerImages          : ['images/t1.jpg', ...]
     videoSrc / videoPoster : apna MP4 + poster. youtubeId : e.g. 'dQw4w9WgXcQ' (set ho to YouTube player use hoga) */
  const CONFIG = {
    heroImage:'', aboutImage:'', galleryImages:[], trainerImages:[],
    videoSrc:'https://assets.mixkit.co/videos/52109/52109-720.mp4',
    videoPoster:'https://assets.mixkit.co/videos/52109/52109-thumb-720-0.jpg',
    youtubeId:'',
    announcement:'' /* e.g. 'New batch starts Monday — limited seats!' (khaali = bar hidden) */
  };
  const defaultData = {
    brand:'Force Fitness Unisex Gym', tagline:'Train Strong. Live Better. Feel Powerful.',
    intro:'Welcome to Force Fitness Unisex Gym — a motivating fitness space for women and men. Build strength, improve stamina and create healthy habits with a routine that works for you.',
    about:'Force Fitness Unisex Gym is designed around consistent movement, strength development and overall wellness. Whether you are starting your fitness journey or looking to improve your training routine, explore our sample facilities and programs. Speak with the gym team to confirm current equipment, trainer availability and membership details.',
    highlights:['Unisex Workout Space','Strength & Conditioning','Cardio Fitness','Beginner Friendly','Goal-Based Training','Healthy Lifestyle'],
    facilities:[
      {name:'Strength & Weight Training',desc:'Build strength with progressive resistance exercises and a structured workout routine.',icon:'🏋️',image:'gymL'},
      {name:'Cardio Training Zone',desc:'Improve stamina with walking, running and cardio-focused exercise sessions.',icon:'🏃',image:'treadmill'},
      {name:'Free Weights Area',desc:'Practice controlled movements with dumbbells, plates and free-weight exercises.',icon:'💪',image:'man'},
      {name:'Functional Fitness',desc:'Work on balance, coordination, mobility and everyday movement patterns.',icon:'⚡',image:'rope'},
      {name:'Personal Training Guidance',desc:'Ask about exercise form, workout planning and goal-oriented training support.',icon:'🎯',image:'woman'},
      {name:'Unisex Fitness Environment',desc:'A welcoming sample concept for women and men at different fitness levels.',icon:'🤝',image:'couple'}
    ],
    programs:[
      {name:'Weight Training',desc:'A sample resistance-training program focused on major muscle groups.',level:'Beginner to Advanced',image:'gymR'},
      {name:'Fat Loss & Conditioning',desc:'Combine cardio, strength and sustainable activity habits for your goals.',level:'All Levels',image:'tape'},
      {name:'Muscle Building',desc:'Progressive strength sessions with recovery and consistency in mind.',level:'Intermediate',image:'back'},
      {name:'Cardio & Endurance',desc:'Improve workout capacity with gradual cardio and conditioning sessions.',level:'All Levels',image:'treadmill'},
      {name:'Core & Flexibility',desc:'Develop core stability, mobility and movement control.',level:'Beginner Friendly',image:'yoga'},
      {name:'Personal Fitness Plan',desc:'Ask the gym team about a routine matched to your individual goals.',level:'By Consultation',image:'man'}
    ],
    plans:[
      {name:'Monthly Starter',price:'₹999',duration:'1 Month • Sample Price',features:['Gym access as per schedule','Basic workout orientation','Beginner routine guidance','Member support']},
      {name:'Quarterly Fitness',price:'₹2,499',duration:'3 Months • Sample Price',popular:true,features:['Three-month membership concept','Workout routine guidance','Progress review discussion','Great for building consistency']},
      {name:'Annual Strength',price:'₹7,999',duration:'12 Months • Sample Price',features:['Annual membership concept','Long-term fitness planning','Routine review guidance','Best for consistent training']}
    ],
    trainers:[
      {name:'Strength Coach',role:'Strength & Weight Training',initials:'SC',image:'t_strength',bio:'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.'},
      {name:'Cardio Coach',role:'Cardio & Conditioning',initials:'CC',image:'t_cardio',bio:'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.'},
      {name:'Fitness Guide',role:'Beginner Fitness',initials:'FG',image:'t_guide',bio:'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.'},
      {name:'Wellness Coach',role:'Mobility & Core',initials:'WC',image:'t_wellness',bio:'Sample trainer profile. Replace with the actual trainer name, photo and qualifications.'}
    ],
    gallery:['gym','couple','treadmill','yoga','rope','back','tape','woman'],
    rules:[
      'Warm up before starting your workout and cool down after training.',
      'Wipe down benches and equipment after use.',
      'Return dumbbells, plates and accessories to their proper place.',
      'Use equipment responsibly and ask for help if you are unsure.',
      'Wear suitable workout clothing and clean training shoes.',
      'Respect every member and maintain a friendly environment.',
      'Stay hydrated and take appropriate rest breaks.',
      'Stop exercising if you feel unwell, dizzy or experience pain.'
    ],
    hours:[['Monday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Tuesday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Wednesday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Thursday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Friday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Saturday','6:00 AM – 11:00 AM','5:00 PM – 10:00 PM'],['Sunday','Closed','']],
    address:'Shivgiri Chowk, Plot No. 1, Koradi Road, Opp. Hanuman Mandir, Om Nagar, Shambhu Nagar, Nagpur, Maharashtra 440014',phone:'+91 82087 31125',whatsapp:'918208731125',email:'',
    faqs:[
      ['Is Force Fitness Unisex Gym for women and men?','Yes. This demo website presents the gym as a unisex fitness space. Confirm access and available facilities directly with the gym.'],
      ['Are these membership prices final?','No. The prices shown are sample/demo prices only. Replace them with your actual membership fees before publishing.'],
      ['Can beginners join?','The sample programs include beginner-friendly options. Ask the gym team about an appropriate starting routine.'],
      ['Do you provide personal training?','This demo lists personal fitness guidance as a program. Confirm trainer availability and charges with the gym.'],
      ['What should I bring?','Comfortable sportswear, suitable shoes and drinking water are a good starting point. Ask the gym about any additional requirements.'],
      ['How can I book a visit?','Use the enquiry form on this page. Your enquiry is saved securely to our system.']
    ],
    heroBadge:'🔥 Welcome to Force Fitness Unisex Gym',
    heroHeadline:'Train Hard. Stay Strong. Live Better.',
    heroCtaLabel:'Join Now →',
    heroCtaUrl:'#plans',
    latitude:'21.2097',
    longitude:'79.0918',
    googlePlaceId:'ChIJyXVYUR7B1DsRPND1Jk1GP8I',
    googleMapsUrl:'',
    showAnnouncement:false,
    announcementText:'',
    offerBannerText:'',
    sectionAnnouncements:[],
    sectionOffers:[],
    isMaintenance:false,
    gymTimingsText:'6:00 AM – 11:00 AM • 5:00 PM – 10:00 PM',
    sundayHoursText:'Closed'
  };
  let data=cloneData(defaultData);
  let announceDismissed=false;
  let lastBannerMsg='';
  let lastAppliedMapSrc='';
  let lastVideoKey='';
  const photo=(key,alt='Force Fitness gym image',custom='',eager=false)=>{
    const k=IMG[key]?key:'couple', src=(custom&&String(custom).trim())||IMG[k];
    return `<img src="${esc(src)}" data-fb="${k}" alt="${esc(alt)}" style="object-position:${IMG_POS[k]||'center'}" loading="${eager?'eager':'lazy'}" decoding="async">`;
  };
  // If a custom image URL fails, fall back to the built-in photo.
  document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.dataset.fb&&IMG[t.dataset.fb]&&t.src!==IMG[t.dataset.fb]){t.src=IMG[t.dataset.fb];}},true);
  const setText=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
  function setContact(){
    const phone=String(data.phone||'').trim(), wa=String(data.whatsapp||'').replace(/\D/g,''), email=String(data.email||'').trim(), address=String(data.address||'');
    const setLink=(id,href,label)=>{const el=$(id);if(el){el.href=href||'#';if(label)el.textContent=label;el.style.opacity=href?'1':'.65';}};
    if(phone){setLink('#contactPhone','tel:'+phone,phone);setLink('#callBtn','tel:'+phone,'📞 Call Now');setLink('#mobileCall','tel:'+phone,'📞 Call Now');setLink('#footerPhone','tel:'+phone,phone);}else{['#contactPhone','#footerPhone'].forEach(id=>setText(id,'Phone number not added'));['#callBtn','#mobileCall'].forEach(id=>{const e=$(id);e.href='#contact';e.textContent='📞 Contact Gym';});}
    if(wa){const href='https://wa.me/'+wa+'?text='+encodeURIComponent('Hello, I would like to know more about Force Fitness Unisex Gym.');setLink('#contactWhatsapp',href,'Chat on WhatsApp');setLink('#waBtn',href,'💬 WhatsApp');setLink('#mobileWa',href,'💬 WhatsApp');setLink('#footerWa',href,'WhatsApp');setLink('#waFloat',href);}else{setText('#contactWhatsapp','WhatsApp number not added');['#waBtn','#mobileWa','#footerWa','#waFloat'].forEach(id=>{const e=$(id);if(e)e.href='#contact';});}
    if(email){setLink('#contactEmail','mailto:'+email,email);setLink('#footerEmail','mailto:'+email,email);}else{setText('#contactEmail','Email not added');setText('#footerEmail','Email not added');}
    setText('#contactAddress',address);setText('#locationAddress',address);setText('#footerAddressLink',address);
    setText('#locationSub',`Visit ${data.brand||'Force Fitness Unisex Gym'} at ${address||'Nagpur'}.`);
    const map=$('#mapEmbed');
    const lat=String(data.latitude||'21.2097').trim()||'21.2097';
    const lng=String(data.longitude||'79.0918').trim()||'79.0918';
    const placeId=String(data.googlePlaceId||'ChIJyXVYUR7B1DsRPND1Jk1GP8I').trim();
    const customMapsUrl=String(data.googleMapsUrl||'').trim();
    const placeName=(data.brand||'Force Fitness')+', '+address;
    const mapQuery=encodeURIComponent(placeName);
    const coords=encodeURIComponent(lat+','+lng);
    const embedSrc=placeId
      ? `https://maps.google.com/maps?q=place_id:${encodeURIComponent(placeId)}&ll=${coords}&z=17&output=embed`
      : `https://maps.google.com/maps?q=${coords}&z=17&output=embed`;
    if(map&&lastAppliedMapSrc!==embedSrc){
      lastAppliedMapSrc=embedSrc;
      map.innerHTML=`<iframe src="${esc(embedSrc)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${esc(data.brand||'Force Fitness Unisex Gym')} Google Maps place and location" allowfullscreen></iframe>`;
    }
    const directions=$('#directionsBtn');
    if(directions) directions.href=placeId
      ? ('https://www.google.com/maps/dir/?api=1&destination='+mapQuery+'&destination_place_id='+encodeURIComponent(placeId))
      : ('https://www.google.com/maps/dir/?api=1&destination='+coords);
    const photos=$('#googlePhotosBtn');
    if(photos) photos.href=customMapsUrl || (placeId ? ('https://www.google.com/maps/place/?q=place_id:'+encodeURIComponent(placeId)) : ('https://www.google.com/maps/search/?api=1&query='+coords));
  }
  function formatHeadlineHtml(text){
    const raw=String(text||'').trim();
    if(!raw) return 'Train Hard.<br><span class="accent">Stay Strong.</span><br>Live Better.';
    if(raw.includes('\n')){
      const lines=raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
      return lines.map((ln,idx)=>idx===Math.floor(lines.length/2)?`<span class="accent">${esc(ln)}</span>`:esc(ln)).join('<br>');
    }
    const parts=raw.split(/(?<=\.)\s+/).map(s=>s.trim()).filter(Boolean);
    if(parts.length>=2){
      const mid=Math.min(1,parts.length-1);
      return parts.map((p,idx)=>idx===mid?`<span class="accent">${esc(p)}</span>`:esc(p)).join('<br>');
    }
    return esc(raw);
  }
  function galleryMeta(item,i){
    if(item && typeof item==='object'){
      const key=item.key||'gym';
      const cap=item.caption||CAPTIONS[key]||'Gym photo';
      const custom=item.imageUrl||(CONFIG.galleryImages||[])[i]||'';
      return {key,cap,custom};
    }
    const key=String(item||'gym');
    return {key,cap:CAPTIONS[key]||'Gym photo',custom:(CONFIG.galleryImages||[])[i]||''};
  }
  function renderAnnounce(){
    const bar=$('#announce');if(!bar)return;
    const textParts=[];
    const pushUnique=val=>{
      const v=String(val||'').trim();
      if(v && !textParts.includes(v)) textParts.push(v);
    };
    if(data.isMaintenance){
      pushUnique('Maintenance Notice: Website update in progress');
    }
    if(data.showAnnouncement){
      pushUnique(data.announcementText);
      pushUnique(data.offerBannerText);
    }
    (data.sectionAnnouncements||[]).forEach(pushUnique);
    (data.sectionOffers||[]).forEach(pushUnique);
    if(!textParts.length && CONFIG.announcement){
      pushUnique(CONFIG.announcement);
    }
    const bannerMsg=textParts.join(' • ');
    if(bannerMsg!==lastBannerMsg){
      lastBannerMsg=bannerMsg;
      announceDismissed=false;
    }
    if(!bannerMsg || announceDismissed){
      bar.hidden=true;
      return;
    }
    setText('#announceText',bannerMsg);
    bar.hidden=false;
  }
  function render(){
    // SEO title is fixed here so Supabase tagline/brand does not override it.
    document.title='Force Fitness Gym Nagpur | Unisex Gym Koradi Road';
    const bn=$('#brandName');
    if(bn){
      const rawBrand=String(data.brand||'Force Fitness Unisex Gym').trim();
      const shortBrand=rawBrand.replace(/\s+Unisex\s+Gym$/i,'').trim()||rawBrand;
      bn.innerHTML=`${esc(shortBrand)}<small>${/unisex\s+gym/i.test(rawBrand)?'UNISEX GYM':'FITNESS STUDIO'}</small>`;
    }
    setText('#heroBadge',data.heroBadge||'🔥 Welcome to Force Fitness Unisex Gym');
    const hl=$('#heroHeadline'); if(hl) hl.innerHTML=formatHeadlineHtml(data.heroHeadline);
    setText('#heroIntro',data.intro);
    const hCta=$('#heroPrimaryCta');
    if(hCta){
      hCta.textContent=data.heroCtaLabel||'Join Now →';
      hCta.href=window.resolveHeroCtaUrl(data.heroCtaUrl, data.heroCtaLabel);
    }
    setText('#aboutSub',data.tagline||'A motivating unisex workout environment for women and men at different fitness levels.');
    setText('#aboutText',data.about);
    setText('#footerTagline',data.tagline);
    setText('#footerBrand',data.brand);
    setText('#hoursSubtitle',`Monday to Saturday: ${data.gymTimingsText||'6:00 AM – 11:00 AM • 5:00 PM – 10:00 PM'}. Sunday: ${data.sundayHoursText||'Closed'}.`);
    $('#heroMedia').innerHTML=photo('couple','Man and woman training with dumbbells at Force Fitness',CONFIG.heroImage,true);
    $('#aboutMedia').innerHTML=photo('gym','Force Fitness gym floor with racks and benches',CONFIG.aboutImage);
    $('#aboutPills').innerHTML=(data.highlights||[]).map(x=>`<span class="pill">${esc(x)}</span>`).join('');
    $('#facilitiesGrid').innerHTML=data.facilities.map(x=>`<article class="card image-card"><div class="card-photo">${photo(x.image||'gymL',x.name,x.imageUrl||'')}</div><div class="card-copy"><div class="icon">${esc(x.icon||'🏋️')}</div><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p></div></article>`).join('');
    $('#programsGrid').innerHTML=data.programs.map(x=>`<article class="card image-card"><div class="card-photo">${photo(x.image||'gymR',x.name,x.imageUrl||'')}</div><div class="card-copy"><div class="icon">${esc(x.icon||'🎯')}</div><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><p style="margin-top:12px;color:#ff6873;font-weight:700">${esc(x.level)}</p></div></article>`).join('');
    $('#plansGrid').innerHTML=data.plans.map(x=>`<article class="card price-card">${x.popular?`<span class="badge-offer">${esc(x.badgeText||'Popular Plan')}</span>`:''}<div class="icon">${esc(x.icon||'🏆')}</div><h3>${esc(x.name)}</h3><div class="price">${esc(x.price)}</div><div class="duration">${esc(x.duration)}</div>${planPerMonth(x)}<ul>${(x.features||[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul><a href="${esc(x.ctaUrl||'#contact')}" data-plan="${esc(x.name)}" class="btn ${x.popular?'btn-primary':'btn-ghost'}" style="width:100%">${esc(x.ctaLabel||'Enquire Now')}</a></article>`).join('');
    $('#trainersGrid').innerHTML=data.trainers.map((x,i)=>`<article class="card trainer-card"><div class="photo">${photo(x.image||'t_strength','Trainer portrait — '+x.role,x.imageUrl||(CONFIG.trainerImages||[])[i]||'')}</div><div class="body"><h3>${esc(x.name)}</h3><p style="color:#ff6873;font-weight:700;margin:6px 0">${esc(x.role)}</p><p>${esc(x.bio)}</p></div></article>`).join('');
    $('#galleryGrid').innerHTML=data.gallery.map((item,i)=>{const g=galleryMeta(item,i);return `<div class="gallery-item" data-index="${i}" tabindex="0" role="button" aria-label="Open photo: ${esc(g.cap)}">${photo(g.key,g.cap+' — Force Fitness',g.custom)}<span class="gallery-caption">${esc(g.cap)}</span></div>`;}).join('');
    $$('.gallery-item').forEach(el=>{const open=()=>showLightbox(Number(el.dataset.index));el.addEventListener('click',open);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});});
    $('#rulesList').innerHTML=data.rules.map((r,i)=>`<div class="rule"><div class="num">${i+1}</div><p>${esc(r)}</p></div>`).join('');
    $('#hoursCard').innerHTML=data.hours.map(row=>`<div class="hours-row" data-day="${esc(row[0])}"><span class="day">${esc(row[0])}</span><span class="time">${esc(row[1])}${row[2]?`<br>${esc(row[2])}`:''}</span></div>`).join('');
    $('#faqList').innerHTML=data.faqs.map((f,i)=>`<details class="faq-item" ${i===0?'open':''}><summary>${esc(f[0])}</summary><div class="answer">${esc(f[1])}</div></details>`).join('');
    setContact();fillPlans();renderAnnounce();setText('#statTrainers',data.trainers.length);setText('#statPrograms',data.programs.length);setText('#statPlans',data.plans.length);setText('#year',new Date().getFullYear());
  }
  let lbIndex=0;
  function showLightbox(i){const g=data.gallery,n=g.length;if(!n)return;lbIndex=((i%n)+n)%n;const gm=galleryMeta(g[lbIndex],lbIndex);
    $('#lightboxBody').innerHTML=photo(gm.key,gm.cap+' — Force Fitness',gm.custom,true);
    $('#lbCap').innerHTML=`<b>${esc(gm.cap)}</b> · ${lbIndex+1} / ${n}`;
    $('#lightbox').classList.add('open');document.body.style.overflow='hidden';}
  function closeLightbox(){$('#lightbox').classList.remove('open');$('#lightboxBody').innerHTML='';document.body.style.overflow='';}
  const lbStep=d=>{if($('#lightbox').classList.contains('open'))showLightbox(lbIndex+d);};
  $('#lbPrev').addEventListener('click',e=>{e.stopPropagation();lbStep(-1);});$('#lbNext').addEventListener('click',e=>{e.stopPropagation();lbStep(1);});
  document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')lbStep(-1);if(e.key==='ArrowRight')lbStep(1);});
  let tx=null;const lb=$('#lightbox');lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)lbStep(dx<0?1:-1);tx=null;},{passive:true});
  $('#lightboxClose').addEventListener('click',closeLightbox);$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')closeLightbox();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox();});
  let enqBusy = false;
  $('#enquiryForm').addEventListener('submit', async e => {
    e.preventDefault();
    if ($('#enqCompany').value || enqBusy) return;
    const name = $('#enqName').value.trim(), phone = $('#enqPhone').value.trim(),
          message = $('#enqMessage').value.trim(), plan = $('#enqPlan').value,
          msg = $('#formMsg'), btn = e.target.querySelector('button[type="submit"]');
    const valid = /^[+\d()\-\s]{7,20}$/.test(phone) && phone.replace(/\D/g, '').length >= 7;
    $$('.field').forEach(f => f.classList.remove('invalid'));
    let bad = false;
    if (name.length < 2) { $('[data-field="name"]').classList.add('invalid'); bad = true; }
    if (!valid) { $('[data-field="phone"]').classList.add('invalid'); bad = true; }
    if (message.length < 3) { $('[data-field="message"]').classList.add('invalid'); bad = true; }
    if (bad) return;
    if (!window.ffSaveInquiry) {
      msg.className = 'form-msg fail';
      msg.textContent = 'Online enquiry abhi available nahi hai. Please “Send on WhatsApp” use karein.';
      return;
    }
    enqBusy = true; btn.disabled = true; const oldTxt = btn.textContent; btn.textContent = 'Saving…';
    const res = await window.ffSaveInquiry({ name, phone, plan, message });
    enqBusy = false; btn.disabled = false; btn.textContent = oldTxt;
    if (res.ok) {
      msg.className = 'form-msg ok';
      msg.textContent = '✓ Enquiry saved. Our team will contact you soon.';
      e.target.reset();
    } else {
      msg.className = 'form-msg fail';
      msg.textContent = res.message;
    }
  });
  const hamburger=$('#hamburger'),mobileMenu=$('#mobileMenu');hamburger.addEventListener('click',()=>{const open=mobileMenu.classList.toggle('open');hamburger.setAttribute('aria-expanded',String(open));});$$('#mobileMenu a').forEach(a=>a.addEventListener('click',()=>{mobileMenu.classList.remove('open');hamburger.setAttribute('aria-expanded','false');}));
  const toTop=$('#toTop');window.addEventListener('scroll',()=>toTop.classList.toggle('show',window.scrollY>600),{passive:true});toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  // Make the storage mode visible to the tester.
  const note=document.createElement('div');note.className='demo-note';note.textContent='Live Supabase Sync • Member login available';const aboutHead=$('#about .section-head');if(aboutHead)aboutHead.appendChild(note);
  // BMI calculator runs locally and does not save or upload entered measurements.
  const bmiButton=$('#bmiCalculate');
  if(bmiButton){bmiButton.addEventListener('click',()=>{
    const h=Number($('#bmiHeight').value), w=Number($('#bmiWeight').value), out=$('#bmiResult');
    if(!h||!w||h<80||h>250||w<20||w>300){out.textContent='Please enter a valid height (80–250 cm) and weight (20–300 kg).';return;}
    const bmi=w/((h/100)**2);
    const category=bmi<18.5?'Below the usual adult reference range':bmi<25?'Within the usual adult reference range':bmi<30?'Above the usual adult reference range':'High BMI range';
    out.textContent=`Your BMI: ${bmi.toFixed(1)} — ${category}. BMI is a rough screening measure, not a diagnosis.`;
  });}

  // ---------- Plans -> enquiry select ----------
  function fillPlans(){const sel=$('#enqPlan');if(!sel)return;sel.innerHTML='<option value="">Not sure yet</option>'+data.plans.map(p=>`<option value="${esc(p.name)}">${esc(p.name)} (${esc(p.price)})</option>`).join('');}
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-plan]');if(a){const sel=$('#enqPlan');if(sel)sel.value=a.dataset.plan;}});

  // ---------- WhatsApp enquiry (real delivery to the gym) ----------
  $('#enqWa').addEventListener('click',()=>{
    const name=$('#enqName').value.trim(),phone=$('#enqPhone').value.trim(),message=$('#enqMessage').value.trim(),plan=$('#enqPlan').value;
    $$('.field').forEach(f=>f.classList.remove('invalid'));let bad=false;
    if(name.length<2){$('[data-field="name"]').classList.add('invalid');bad=true;}
    if(!(/^[+\d()\-\s]{7,20}$/.test(phone)&&phone.replace(/\D/g,'').length>=7)){$('[data-field="phone"]').classList.add('invalid');bad=true;}
    if(message.length<3){$('[data-field="message"]').classList.add('invalid');bad=true;}
    if(bad)return;
    const wa=String(data.whatsapp||'').replace(/\D/g,'');
    const text=`Hello Force Fitness Unisex Gym,\nName: ${name}\nPhone: ${phone}\n`+(plan?`Interested in: ${plan}\n`:'')+`Message: ${message}`;
    window.open('https://wa.me/'+wa+'?text='+encodeURIComponent(text),'_blank','noopener');
    const msg=$('#formMsg');msg.className='form-msg ok';msg.textContent='✓ WhatsApp opened with your message. Just press send.';
  });
  const waFloat=$('#waFloat');if(waFloat){waFloat.href='https://wa.me/'+String(data.whatsapp||'').replace(/\D/g,'')+'?text='+encodeURIComponent('Hello, I would like to know more about Force Fitness Unisex Gym.');}

  // ---------- Live Open / Closed status (India time) ----------
  const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const toMin=t=>{const m=/(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(t||'');if(!m)return null;let h=+m[1]%12;if(/pm/i.test(m[3]))h+=12;return h*60+ +m[2];};
  const slotsOf=row=>[row[1],row[2]].filter(Boolean).map(t=>{const p=t.split(/[–-]/);return {a:toMin(p[0]),b:toMin(p[1]),from:(p[0]||'').trim(),to:(p[1]||'').trim()};}).filter(x=>x.a!=null&&x.b!=null);
  function istNow(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date());const g=t=>parts.find(p=>p.type===t).value;return {day:g('weekday'),mins:(+g('hour')%24)*60+ +g('minute')};}
  function openStatus(){
    const now=istNow(),rows=Object.fromEntries(data.hours.map(r=>[r[0],r]));
    const today=slotsOf(rows[now.day]||[now.day,'']);
    const cur=today.find(x=>now.mins>=x.a&&now.mins<x.b);
    if(cur)return {open:true,text:`Open now · closes ${cur.to}`,day:now.day};
    const nxt=today.find(x=>x.a>now.mins);
    if(nxt)return {open:false,text:`Closed now · opens ${nxt.from}`,day:now.day};
    const i0=DAYS.indexOf(now.day);
    for(let k=1;k<=7;k++){const d=DAYS[(i0+k)%7],sl=slotsOf(rows[d]||[d,'']);if(sl.length)return {open:false,text:`Closed · opens ${k===1?'tomorrow':d} ${sl[0].from}`,day:now.day};}
    return {open:false,text:'Closed',day:now.day};
  }
  function paintStatus(){
    const st=openStatus();
    ['#openStatus','#openStatus2'].forEach(id=>{const el=$(id);if(!el)return;el.hidden=false;el.className='open-badge '+(st.open?'on':'off');el.innerHTML='<i></i>'+esc(st.text);});
    $$('.hours-row').forEach(r=>r.classList.toggle('today',r.dataset.day===st.day));
  }

  // ---------- Video: lazy load, play button, YouTube option, photo-slideshow fallback ----------
  function initVideo(forceReset){
    const videoKey=[CONFIG.youtubeId||'',CONFIG.videoSrc||'',CONFIG.videoPoster||''].join('|');
    if(!forceReset && lastVideoKey===videoKey) return;
    lastVideoKey=videoKey;
    const stage=$('#videoStage');if(!stage)return;
    stage.classList.remove('fallback','playing');
    if(CONFIG.youtubeId){
      stage.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(CONFIG.youtubeId)}?rel=0" title="Force Fitness video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      const n=$('#videoNote');if(n)n.textContent="Official Force Fitness video.";return;
    }
    stage.innerHTML=`<video id="gymVideo" playsinline loop preload="none" controls aria-label="Gym workout preview video"></video><button class="video-play" id="videoPlay" type="button" aria-label="Play video">▶</button><div class="video-fallback" id="videoFallback" aria-label="Photo slideshow"></div>`;
    const video=$('#gymVideo'),btn=$('#videoPlay'),fb=$('#videoFallback');if(!video||!btn||!fb)return;
    const showFallback=msg=>{if(stage.classList.contains('fallback'))return;stage.classList.add('fallback');
      fb.innerHTML=['couple','gym','treadmill','rope','back'].map((k,i)=>`<img src="${IMG[k]}" alt="" style="animation-delay:${i*4}s">`).join('')+`<span class="fb-msg">${esc(msg||'Video preview unavailable — showing photos')}</span>`;};
    video.poster=CONFIG.videoPoster||IMG.couple;
    const pimg=new Image();pimg.onerror=()=>{video.poster=IMG.couple;};pimg.src=video.poster;
    let loaded=false;const load=()=>{if(loaded)return;loaded=true;if(!CONFIG.videoSrc){showFallback();return;}const src=document.createElement('source');src.src=CONFIG.videoSrc;src.type='video/mp4';
      src.addEventListener('error',()=>showFallback());video.appendChild(src);video.preload='metadata';video.load();};
    if('IntersectionObserver' in window){new IntersectionObserver((en,ob)=>{if(en.some(x=>x.isIntersecting)){load();ob.disconnect();}},{rootMargin:'400px'}).observe(stage);}else load();
    video.addEventListener('error',()=>showFallback());
    btn.addEventListener('click',()=>{load();video.muted=false;const p=video.play();if(p&&p.catch)p.catch(()=>showFallback());});
    video.addEventListener('play',()=>stage.classList.add('playing'));
    video.addEventListener('pause',()=>{if(video.currentTime===0||video.ended)stage.classList.remove('playing');});
    if('IntersectionObserver' in window){new IntersectionObserver(en=>{en.forEach(x=>{if(!x.isIntersecting&&!video.paused)video.pause();});},{threshold:.15}).observe(stage);}
    setTimeout(()=>{if(loaded&&video.readyState===0&&video.networkState===3)showFallback();},9000);
  }
  initVideo(true);

  // ---------- Progress bar + active nav link ----------
  (function initScroll(){
    const bar=$('#progress'),ids=['about','facilities','programs','plans','trainers','gallery','tools','contact'],links=$$('.nav-links a');let tick=false;
    const run=()=>{tick=false;const h=document.documentElement,max=h.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';
      let cur='';ids.forEach(id=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=140)cur=id;});
      links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur));};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(run);}},{passive:true});run();
  })();

  // ---------- Scroll reveal ----------
  function initReveal(){
    const els=$$('.section-head,.card,.gallery-item,.rule,.faq-item,.hours-card,.contact-item,.video-showcase,.bmi-card,.map-embed,form.enquiry,.tool-panel,.visit-card,.tabs');
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const io=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}}),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    els.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)return;el.classList.add('reveal');io.observe(el);});
  }

  // ================= v3: advanced features =================
  const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),2600);}

  // Plan price per month + saving vs monthly plan
  function planPerMonth(x){
    const price=+String(x.price).replace(/[^\d]/g,''),months=parseInt(x.duration)||1;if(!price)return '';
    const per=price/months,base=data.plans.find(p=>(parseInt(p.duration)||1)===1),bp=base?+String(base.price).replace(/[^\d]/g,''):0;
    const save=bp&&months>1?Math.round((1-per/bp)*100):0;
    return `<div class="permonth">≈ ${inr(per)}/month${save>0?`<b>Save ${save}%</b>`:''}</div>`;
  }

  // Announcement bar (live from Supabase web_settings; dismiss state stays in memory only)
  (function(){const bar=$('#announce'),btn=$('#announceClose');if(!bar||!btn)return;
    btn.addEventListener('click',()=>{announceDismissed=true;bar.hidden=true;});})();

  // Tabs
  $$('.tabs [role="tab"]').forEach(t=>t.addEventListener('click',()=>{
    $$('.tabs [role="tab"]').forEach(x=>x.setAttribute('aria-selected',String(x===t)));
    $$('.tool-panel').forEach(p=>p.hidden=p.id!=='tab-'+t.dataset.tab);}));

  // Calorie & macro calculator (Mifflin-St Jeor)
  $('#calGo').addEventListener('click',()=>{
    const sex=$('#calSex').value,age=+$('#calAge').value,h=+$('#calH').value,w=+$('#calW').value,act=+$('#calAct').value,goal=$('#calGoal').value,out=$('#calOut');
    if(!(age>=18&&age<=80)||!(h>=120&&h<=230)||!(w>=30&&w<=250)){out.className='tool-out';out.innerHTML='<p class="tool-err">Please enter valid values: age 18–80, height 120–230 cm, weight 30–250 kg.</p>';return;}
    const bmr=10*w+6.25*h-5*age+(sex==='m'?5:-161),tdee=bmr*act;
    let target=tdee*({lose:.85,maintain:1,gain:1.1}[goal]),note='';
    const floor=sex==='m'?1500:1200;
    if(target<floor){target=floor;note='Your target was raised to a safe minimum. Very low-calorie diets should only be followed under professional supervision.';}
    const protein=Math.round(w*1.8),fat=Math.round(target*.25/9),carbs=Math.max(0,Math.round((target-protein*4-fat*9)/4)),water=(w*.035).toFixed(1);
    const goalTxt={lose:'about 15% below maintenance for gradual fat loss',maintain:'equal to maintenance',gain:'about 10% above maintenance for lean muscle gain'}[goal];
    out.className='tool-out has';
    out.innerHTML=`<div class="res-grid">
      <div class="res"><strong>${inr(bmr).slice(1)}</strong><span>BMR kcal</span></div>
      <div class="res"><strong>${inr(tdee).slice(1)}</strong><span>Maintenance kcal</span></div>
      <div class="res main"><strong>${inr(target).slice(1)}</strong><span>Daily target kcal</span></div>
      <div class="res"><strong>${protein} g</strong><span>Protein</span></div>
      <div class="res"><strong>${carbs} g</strong><span>Carbs</span></div>
      <div class="res"><strong>${fat} g</strong><span>Fat</span></div></div>
      <p>Target is ${goalTxt}. Aim for roughly <b>${water} L</b> of water daily.</p>
      ${note?`<p class="tool-note">${esc(note)}</p>`:''}
      <p class="tool-note">General estimate only, not medical or dietary advice. Check with a doctor or qualified nutritionist if you have a health condition.</p>`;
  });

  // Workout planner
  const EX={
    fullA:['Goblet / Barbell Squat','Dumbbell Bench Press','Seated Cable Row','Dumbbell Shoulder Press','Plank|3 × 30–45 sec'],
    fullB:['Romanian Deadlift','Incline Dumbbell Press','Lat Pulldown','Walking Lunges','Biceps Curl + Triceps Pushdown'],
    upper:['Bench Press','Lat Pulldown','Shoulder Press','Seated Cable Row','Biceps Curl','Triceps Pushdown'],
    lower:['Barbell / Goblet Squat','Romanian Deadlift','Leg Press','Walking Lunges','Calf Raise','Plank|3 × 30–45 sec'],
    push:['Bench Press','Incline Dumbbell Press','Shoulder Press','Lateral Raise','Triceps Pushdown','Chest Fly'],
    pull:['Lat Pulldown','Seated Cable Row','Face Pull','Biceps Curl','Hammer Curl','Back Extension'],
    legs:['Barbell / Goblet Squat','Romanian Deadlift','Leg Press','Leg Curl','Calf Raise','Plank|3 × 30–45 sec'],
    cardio:['Treadmill / Cycle intervals|25–30 min','Plank|3 × 30–45 sec','Leg Raises|3 × 12–15','Russian Twist|3 × 20']
  };
  const SPLIT={
    3:[['Mon','fullA','Full Body A'],['Wed','fullB','Full Body B'],['Fri','fullA','Full Body A']],
    4:[['Mon','upper','Upper Body'],['Tue','lower','Lower Body'],['Thu','upper','Upper Body'],['Fri','lower','Lower Body']],
    5:[['Mon','push','Push'],['Tue','pull','Pull'],['Wed','legs','Legs'],['Fri','upper','Upper Body'],['Sat',null,null]]
  };
  $('#plGo').addEventListener('click',()=>{
    const goal=$('#plGoal').value,lvl=$('#plLevel').value,days=+$('#plDays').value,out=$('#plOut');
    const sets=lvl==='beg'?3:(goal==='muscle'?4:3),reps={fat:'12–15',muscle:'8–12',general:'10–12'}[goal];
    const plan=SPLIT[days].map(([d,key,label])=>{
      if(!key){key=goal==='fat'?'cardio':'lower';label=goal==='fat'?'Cardio + Core':'Lower Body';}
      let list=EX[key].slice(0,key==='cardio'||lvl==='int'?EX[key].length:5);
      if(goal==='fat'&&key!=='cardio')list=list.concat('Finisher: brisk walk / cycle|10–15 min');
      return {d,label,items:list.map(x=>{const[p,fixed]=x.split('|');return fixed?`<b>${esc(p)}</b> — ${esc(fixed)}`:`<b>${esc(p)}</b> — ${sets} × ${reps}`;})};
    });
    const trained=plan.map(p=>p.d),rest=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].filter(d=>!trained.includes(d));
    const gl={fat:'Fat loss',muscle:'Muscle gain',general:'General fitness'}[goal],ll=lvl==='beg'?'Beginner':'Intermediate';
    out.className='tool-out has';
    out.innerHTML=`<p style="margin-bottom:12px"><b>${gl}</b> · ${ll} · ${days} days/week</p>
      <div class="week">${plan.map(p=>`<div class="day-card"><h4><em>${p.d}</em>${esc(p.label)}</h4><ol>${p.items.map(i=>`<li>${i}</li>`).join('')}</ol></div>`).join('')}</div>
      <div class="rest-line">Rest / light walking: ${rest.join(', ')}. Warm up 5–10 min before and stretch after every session. Rest 60–90 seconds between sets.</div>
      <a class="btn btn-wa" id="plWa" href="#" target="_blank" rel="noopener">💬 Ask a trainer about this plan</a>
      <p class="tool-note">Sample plan for healthy adults. Start light, focus on form, and stop if you feel pain or dizziness. Ask a gym trainer to adjust it to your body and goals.</p>`;
    const wa=String(data.whatsapp||'').replace(/\D/g,'');
    $('#plWa').href='https://wa.me/'+wa+'?text='+encodeURIComponent(`Hello Force Fitness, I generated a sample plan on your website: ${gl}, ${ll}, ${days} days/week. Can a trainer help me with it?`);
  });

  // Visit booking (slots follow the gym's opening hours)
  const istDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
  const fmtMin=t=>{const h=Math.floor(t/60),m=t%60;return `${((h+11)%12)+1}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`;};
  const visDate=$('#visDate');visDate.min=istDate();
  function fillSlots(){
    const v=visDate.value,sel=$('#visTime');
    if(!v){sel.innerHTML='<option value="">Pick a date first</option>';return;}
    const [y,m,d]=v.split('-').map(Number),dayName=DAYS[new Date(y,m-1,d).getDay()];
    const row=data.hours.find(r=>r[0]===dayName),sl=row?slotsOf(row):[],now=istNow(),today=v===istDate(),opts=[];
    sl.forEach(z=>{for(let t=z.a;t+30<=z.b;t+=30){if(today&&t<=now.mins+30)continue;opts.push(t);}});
    sel.innerHTML=opts.length?opts.map(t=>`<option value="${fmtMin(t)}">${fmtMin(t)}</option>`).join(''):`<option value="">${sl.length?'No slots left today':'Gym is closed on '+dayName}</option>`;
  }
  visDate.addEventListener('change',fillSlots);
  $('#visitForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name=$('#visName').value.trim(),phone=$('#visPhone').value.trim(),type=$('#visType').value,date=visDate.value,time=$('#visTime').value,msg=$('#visMsg');
    $$('#visitForm .field').forEach(f=>f.classList.remove('invalid'));let bad=false;
    const flag=k=>{$(`[data-vf="${k}"]`).classList.add('invalid');bad=true;};
    if(name.length<2)flag('name');
    if(!(/^[+\d()\-\s]{7,20}$/.test(phone)&&phone.replace(/\D/g,'').length>=7))flag('phone');
    if(!date)flag('date');if(!time)flag('time');
    if(bad)return;
    const [y,m,d]=date.split('-').map(Number),nice=new Date(y,m-1,d).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
    const wa=String(data.whatsapp||'').replace(/\D/g,'');
    const text=`Hello Force Fitness Unisex Gym,\nI would like to book: ${type}\nDate: ${nice}\nTime: ${time}\nName: ${name}\nPhone: ${phone}`;
    const waUrl='https://wa.me/'+wa+'?text='+encodeURIComponent(text);
    const btn=e.target.querySelector('button[type="submit"]');
    btn.disabled=true;
    // Open the WhatsApp tab right away (before the database call) so the browser does not block it
    const waTab=window.open('about:blank','_blank');
    msg.className='form-msg';msg.textContent='Saving your visit request…';
    // Save to the inquiries table (same table as the enquiry form)
    const res = window.ffSaveInquiry
      ? await window.ffSaveInquiry({ name, phone, plan: null, message: `Free visit request: ${type} on ${nice} at ${time}` })
      : { ok:false, message:'Online save abhi available nahi hai.' };
    btn.disabled=false;
    if(waTab){ waTab.location.href=waUrl; }
    if(res.ok){
      msg.className='form-msg ok';
      msg.textContent='✓ Visit request saved. WhatsApp khul gaya hai, message send karke confirm karein.';
      e.target.reset();
    }else{
      msg.className='form-msg fail';
      msg.textContent='WhatsApp '+(waTab?'khul gaya hai':'ke liye popup allow karein')+', lekin request save nahi ho paayi: '+res.message;
    }
    if(!waTab){
      const a=document.createElement('a');a.href=waUrl;a.target='_blank';a.rel='noopener';a.textContent='WhatsApp kholne ke liye yahan tap karein';
      msg.appendChild(document.createElement('br'));msg.appendChild(a);
    }
  });

  // Save contact (vCard) + Share
  $('#saveContact').addEventListener('click',()=>{
    const tel=String(data.phone||'').replace(/\s/g,'');
    const safeBrand=String(data.brand||'Force Fitness Unisex Gym').replace(/[\r\n]+/g,' ');
    const safeAddr=String(data.address||'Nagpur, Maharashtra').replace(/[\r\n]+/g,' ').replace(/,/g,'\\,');
    const vcf=['BEGIN:VCARD','VERSION:3.0','FN:'+safeBrand,'ORG:'+safeBrand,'TEL;TYPE=WORK,VOICE:'+tel,'ADR;TYPE=WORK:;;'+safeAddr+';;;;','END:VCARD'].join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([vcf],{type:'text/vcard'}));a.download='Force-Fitness-Gym.vcf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    toast('Contact file downloaded');
  });
  $('#shareSite').addEventListener('click',async()=>{
    const d={title:'Force Fitness Unisex Gym',text:'Check out Force Fitness Unisex Gym, Nagpur',url:location.href};
    try{if(navigator.share){await navigator.share(d);return;}}catch(e){if(e&&e.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(location.href);toast('Link copied');}catch(e){toast('Copy this page link from the address bar');}
  });

  // Stat counters
  function countUp(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    ['statTrainers','statPrograms','statPlans'].forEach(id=>{const el=$('#'+id),t=+el.textContent;if(!t)return;let n=0;el.textContent='0';const step=()=>{n++;el.textContent=n;if(n<t)setTimeout(step,140);};setTimeout(step,250);});
  }
  function applySupabasePayload(settingsRow, sectionRows){
    if(settingsRow){
      const s=settingsRow;
      if(s.site_title) data.brand=s.site_title;
      if(s.hero_badge!=null && String(s.hero_badge).trim()) data.heroBadge=s.hero_badge;
      if(s.hero_headline!=null && String(s.hero_headline).trim()) data.heroHeadline=s.hero_headline;
      if(s.tagline!=null && String(s.tagline).trim()) data.tagline=s.tagline;
      if(s.hero_intro!=null && String(s.hero_intro).trim()) data.intro=s.hero_intro;
      if(s.about_text!=null && String(s.about_text).trim()) data.about=s.about_text;
      if(s.about_highlights!=null && String(s.about_highlights).trim()){
        const hl=String(s.about_highlights).split(/[,|\r\n]+/).map(x=>x.trim()).filter(Boolean);
        if(hl.length) data.highlights=hl;
      }
      if(s.hero_image_url!=null) CONFIG.heroImage=String(s.hero_image_url).trim();
      if(s.about_image_url!=null) CONFIG.aboutImage=String(s.about_image_url).trim();
      const morn=String(s.morning_hours||'').trim()||'6:00 AM – 11:00 AM';
      const eve=String(s.evening_hours||'').trim()||'5:00 PM – 10:00 PM';
      const sun=String(s.sunday_hours||'').trim()||'Closed';
      data.gymTimingsText=String(s.gym_timings||'').trim()||(morn+' • '+eve);
      data.sundayHoursText=sun;
      data.hours=[
        ['Monday',morn,eve],['Tuesday',morn,eve],['Wednesday',morn,eve],
        ['Thursday',morn,eve],['Friday',morn,eve],['Saturday',morn,eve],
        ['Sunday',sun,'']
      ];
      if(s.contact_phone!=null) data.phone=String(s.contact_phone).trim();
      if(s.whatsapp_number!=null) data.whatsapp=String(s.whatsapp_number).replace(/\D/g,'');
      if(s.contact_email!=null) data.email=String(s.contact_email).trim();
      if(s.address!=null && String(s.address).trim()) data.address=String(s.address).trim();
      if(s.latitude!=null && String(s.latitude).trim()) data.latitude=String(s.latitude).trim();
      if(s.longitude!=null && String(s.longitude).trim()) data.longitude=String(s.longitude).trim();
      if(s.google_place_id!=null) data.googlePlaceId=String(s.google_place_id).trim();
      if(s.google_maps_url!=null) data.googleMapsUrl=String(s.google_maps_url).trim();
      if(s.youtube_id!=null) CONFIG.youtubeId=String(s.youtube_id).trim();
      if(s.video_src!=null && String(s.video_src).trim()) CONFIG.videoSrc=String(s.video_src).trim();
      if(s.video_poster!=null && String(s.video_poster).trim()) CONFIG.videoPoster=String(s.video_poster).trim();
      data.showAnnouncement=!!s.show_announcement;
      data.announcementText=String(s.announcement_text||'').trim();
      data.offerBannerText=String(s.offer_banner_text||'').trim();
      data.isMaintenance=!!s.is_maintenance;
      if(!window.__ffUserToggledTheme && window.__ffApplyTheme && (s.default_theme==='light'||s.default_theme==='dark')){
        window.__ffApplyTheme(s.default_theme,true);
      }
      if(!window.__ffUserToggledLang && window.__ffApplyLang && (s.default_language==='hi'||s.default_language==='en')){
        window.__ffApplyLang(s.default_language,true);
      }
    }
    data.sectionAnnouncements=[];
    data.sectionOffers=[];
    data.heroCtaLabel=defaultData.heroCtaLabel;
    data.heroCtaUrl=defaultData.heroCtaUrl;
    if(Array.isArray(sectionRows)){
      const byType={};
      sectionRows.forEach(r=>{
        if(r.is_active===false) return;
        const t=String(r.section_type||'').toLowerCase().trim();
        if(!byType[t]) byType[t]=[];
        byType[t].push(r);
      });
      if(byType.hero && byType.hero.length){
        const h=byType.hero[0];
        if(String(h.badge_text||'').trim() && !(settingsRow && String(settingsRow.hero_badge||'').trim())) data.heroBadge=String(h.badge_text).trim();
        if(String(h.title||'').trim() && !(settingsRow && String(settingsRow.hero_headline||'').trim())) data.heroHeadline=String(h.title).trim();
        const heroBody=String(h.body||h.subtitle||'').trim();
        if(heroBody && !(settingsRow && String(settingsRow.hero_intro||'').trim())) data.intro=heroBody;
        if(String(h.image_url||'').trim() && !(settingsRow && String(settingsRow.hero_image_url||'').trim())) CONFIG.heroImage=String(h.image_url).trim();
        if(String(h.cta_label||'').trim()) data.heroCtaLabel=String(h.cta_label).trim();
        if(String(h.cta_url||'').trim()) data.heroCtaUrl=String(h.cta_url).trim();
      }
      if(byType.announcement && byType.announcement.length){
        data.sectionAnnouncements=byType.announcement.map(r=>
          [r.badge_text,r.title,r.subtitle,r.body].map(v=>String(v||'').trim()).filter(Boolean).join(' — ')
        ).filter(Boolean);
      }
      if(byType.offer && byType.offer.length){
        data.sectionOffers=byType.offer.map(r=>
          [r.badge_text,r.title,r.subtitle,r.price_text].map(v=>String(v||'').trim()).filter(Boolean).join(' — ')
        ).filter(Boolean);
      }
      if(byType.facility && byType.facility.length){
        data.facilities=byType.facility.map(r=>({
          name:r.title||'Facility',
          desc:r.body||r.subtitle||'',
          icon:r.icon_text||'🏋️',
          image:'gymL',
          imageUrl:String(r.image_url||'').trim()
        }));
      }else{
        data.facilities=cloneData(defaultData.facilities);
      }
      if(byType.program && byType.program.length){
        data.programs=byType.program.map(r=>({
          name:r.title||'Program',
          desc:r.body||r.subtitle||'',
          level:r.duration_text||r.subtitle||'All Levels',
          icon:r.icon_text||'🎯',
          image:'gymR',
          imageUrl:String(r.image_url||'').trim()
        }));
      }else{
        data.programs=cloneData(defaultData.programs);
      }
      if(byType.plan && byType.plan.length){
        data.plans=byType.plan.map(r=>{
          const feats=String(r.body||'').split(/\||\r?\n/).map(x=>x.trim()).filter(Boolean);
          return {
            name:r.title||'Plan',
            price:r.price_text||r.subtitle||'₹999',
            duration:r.duration_text||'1 Month',
            popular:!!String(r.badge_text||'').trim(),
            badgeText:String(r.badge_text||'').trim()||'Popular Plan',
            icon:r.icon_text||'🏆',
            ctaLabel:r.cta_label||'Enquire Now',
            ctaUrl:r.cta_url||'#contact',
            features:feats.length?feats:['Gym floor access','Trainer support']
          };
        });
      }else{
        data.plans=cloneData(defaultData.plans);
      }
      if(byType.trainer && byType.trainer.length){
        const fallbackKeys=['t_strength','t_cardio','t_guide','t_wellness'];
        data.trainers=byType.trainer.map((r,i)=>({
          name:r.title||'Trainer',
          role:r.duration_text||r.subtitle||'Fitness Coach',
          initials:r.icon_text||String(r.title||'FF').slice(0,2).toUpperCase(),
          image:fallbackKeys[i%fallbackKeys.length],
          imageUrl:String(r.image_url||'').trim(),
          bio:r.body||''
        }));
      }else{
        data.trainers=cloneData(defaultData.trainers);
      }
      if(byType.gallery && byType.gallery.length){
        data.gallery=byType.gallery.map(r=>({
          key:'gym',
          caption:r.title||r.subtitle||'Gym photo',
          imageUrl:String(r.image_url||'').trim()
        }));
      }else{
        data.gallery=cloneData(defaultData.gallery);
      }
      if(byType.rule && byType.rule.length){
        data.rules=byType.rule.map(r=>{
          const t=String(r.title||'').trim(), b=String(r.body||'').trim();
          return (t && b && t!==b)?(t+': '+b):(b||t);
        }).filter(Boolean);
      }else{
        data.rules=cloneData(defaultData.rules);
      }
      if(byType.faq && byType.faq.length){
        data.faqs=byType.faq.map(r=>[r.title||'Question', r.body||r.subtitle||'']);
      }else{
        data.faqs=cloneData(defaultData.faqs);
      }
    }
    render();
    initVideo(false);
    paintStatus();
    fillSlots();
    if(window.__ffReapplyLangIfNeeded) window.__ffReapplyLangIfNeeded();
  }
  async function syncWebFromSupabase(){
    try{
      const headers={'apikey':SUPABASE_ANON_KEY,'Authorization':'Bearer '+SUPABASE_ANON_KEY,'Accept':'application/json'};
      const [wsRes,secRes]=await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/web_settings?id=eq.${WEB_SETTING_ID}&select=*&limit=1`,{headers,cache:'no-store'}),
        fetch(`${SUPABASE_URL}/rest/v1/web_sections?is_active=eq.true&select=*&order=sort_order.asc,updated_at.desc`,{headers,cache:'no-store'})
      ]);
      let settingsRow=null;
      if(wsRes.ok){
        const arr=await wsRes.json();
        settingsRow=Array.isArray(arr)&&arr.length?arr[0]:null;
      }
      if(!settingsRow){
        const anyWs=await fetch(`${SUPABASE_URL}/rest/v1/web_settings?select=*&limit=1`,{headers,cache:'no-store'});
        if(anyWs.ok){const arr2=await anyWs.json();if(Array.isArray(arr2)&&arr2.length) settingsRow=arr2[0];}
      }
      let sectionRows=[];
      if(secRes.ok){
        const arr=await secRes.json();
        if(Array.isArray(arr)) sectionRows=arr;
      }
      if(settingsRow || sectionRows.length){
        applySupabasePayload(settingsRow, sectionRows);
      }
    }catch(err){
      console.warn('Supabase live web sync skipped:', err&&err.message||err);
    }
  }
  render();paintStatus();setInterval(paintStatus,60000);initReveal();fillSlots();countUp();
  syncWebFromSupabase();
  window.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible') syncWebFromSupabase();});
  window.ffReloadWebContent=syncWebFromSupabase;
  window.ForceFitnessDemo={getData:()=>cloneData(data),reload:syncWebFromSupabase};
})();

    // ===================== Interactive Lamp Login (v2) =====================
    (function initLampLogin() {
        const page = document.getElementById('loginPage');
        if (!page) return;
        const $ = (id) => document.getElementById(id);
        const lamp = $('lamp'), rig = $('rig'), lampBtn = $('lampBtn'), pull = $('pull'), beam = $('beam'), dust = $('dust'),
              box = $('loginBox'), user = $('username'), pass = $('password'), eye = $('togglePassword');
        if (!lamp || !lampBtn || !box) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isHidden = () => page.classList.contains('d-none');
        let on = false, audioCtx = null, hum = null, dustColor = '#ffe7a3', raf = null, parts = [];
        const memLampPrefs = Object.create(null);
        const store = {
            get(k) { return Object.prototype.hasOwnProperty.call(memLampPrefs, k) ? memLampPrefs[k] : null; },
            set(k, v) { memLampPrefs[k] = String(v); }
        };

        /* ---------- Sound (Web Audio oscillator) ---------- */
        function ctx() {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            return audioCtx;
        }
        function tone(o) {
            try {
                const c = ctx(), t = c.currentTime + (o.start || 0), d = o.dur || 0.12, f = o.freq;
                const osc = c.createOscillator(), g = c.createGain();
                osc.type = o.type || 'sine';
                osc.frequency.setValueAtTime(f, t);
                osc.frequency.exponentialRampToValueAtTime(o.end || f, t + d);
                g.gain.setValueAtTime(o.vol || 0.1, t);
                g.gain.exponentialRampToValueAtTime(0.0001, t + d);
                osc.connect(g); g.connect(c.destination);
                osc.start(t); osc.stop(t + d + 0.02);
            } catch (_) {}
        }
        function playLamp(isOn) {
            tone({ freq: 180, end: 90, type: 'square', dur: 0.05, vol: 0.06 });
            if (isOn) {
                tone({ freq: 700, end: 1100, start: 0.04, dur: 0.18 });
                tone({ freq: 1400, end: 1800, type: 'triangle', start: 0.06, dur: 0.1, vol: 0.04 });
            } else tone({ freq: 600, end: 220, start: 0.04, dur: 0.18, vol: 0.09 });
        }
        function startHum() {
            if (hum) return;
            try {
                const c = ctx(), o = c.createOscillator(), g = c.createGain();
                o.type = 'sine'; o.frequency.value = 100;
                g.gain.setValueAtTime(0.0001, c.currentTime);
                g.gain.exponentialRampToValueAtTime(0.012, c.currentTime + 0.6);
                o.connect(g); g.connect(c.destination); o.start();
                hum = { o, g };
            } catch (_) {}
        }
        function stopHum() {
            if (!hum) return;
            const h = hum; hum = null;
            try { h.g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2); h.o.stop(audioCtx.currentTime + 0.25); } catch (_) {}
        }

        /* ---------- Dust particles in beam ---------- */
        const dctx = dust ? dust.getContext('2d') : null;
        function sizeDust() {
            dust.width = beam.offsetWidth; dust.height = beam.offsetHeight;
            parts = Array.from({ length: 50 }, () => ({
                x: Math.random() * dust.width, y: Math.random() * dust.height, r: .6 + Math.random() * 1.4,
                vx: (Math.random() - .5) * .15, vy: .05 + Math.random() * .2, a: .2 + Math.random() * .6
            }));
        }
        function drawDust() {
            dctx.clearRect(0, 0, dust.width, dust.height);
            for (const p of parts) {
                p.x += p.vx; p.y += p.vy;
                if (p.y > dust.height) p.y = 0;
                if (p.x < 0) p.x = dust.width; else if (p.x > dust.width) p.x = 0;
                dctx.globalAlpha = p.a; dctx.fillStyle = dustColor;
                dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill();
            }
            dctx.globalAlpha = 1;
            raf = requestAnimationFrame(drawDust);
        }
        function setDust(run) {
            if (!dctx) return;
            cancelAnimationFrame(raf); raf = null;
            if (run && !reduce) { sizeDust(); drawDust(); }
        }

        /* ---------- Light colours: cord kheenchne par agla colour ---------- */
        const THEMES = [
            { n: 'Gold',      g: '#ffd36b', d: '#ffb830', s: '#ffe7a3', c: '#fffbe8' },
            { n: 'Ice Blue',  g: '#6be0ff', d: '#26aae6', s: '#afe9ff', c: '#effcff' },
            { n: 'Rose Pink', g: '#ff78c8', d: '#e83c96', s: '#ffb9e1', c: '#fff0f8' },
            { n: 'Emerald',   g: '#6ef0aa', d: '#1ebe6e', s: '#b4fad2', c: '#effff6' },
            { n: 'Violet',    g: '#af8cff', d: '#7850e6', s: '#d2beff', c: '#f6f0ff' },
            { n: 'Coral',     g: '#ff8c64', d: '#f05a3c', s: '#ffc3aa', c: '#fff2ec' },
            { n: 'Sky Blue',  g: '#6ea0ff', d: '#326ef0', s: '#afc8ff', c: '#eef3ff' },
            { n: 'Lime',      g: '#c8f061', d: '#8cc820', s: '#e3f8a5', c: '#fbffec' }
        ];
        let themeIdx = parseInt(store.get('fp_lamp_theme'), 10);
        if (!(themeIdx >= 0 && themeIdx < THEMES.length)) themeIdx = 0;
        function applyTheme(i) {
            const t = THEMES[i], st = page.style;
            st.setProperty('--glow', t.g); st.setProperty('--glow-deep', t.d);
            st.setProperty('--glow-soft', t.s); st.setProperty('--glow-core', t.c);
            dustColor = t.s;
        }
        applyTheme(themeIdx);

        /* ---------- Screen fit (no scroll, keyboard ke saath bhi) ---------- */
        function positionLight() {
            if (isHidden()) return;
            const r = lampBtn.getBoundingClientRect(), b = box.getBoundingClientRect();
            page.style.setProperty('--lamp-x', (r.left + r.width / 2) + 'px');
            // Beam: portrait/mobile me lamp form ke upar hai, to beam bulb se Welcome heading tak jati hai.
            // Desktop/landscape me lamp form ke side me hai, wahan beam pehle ki tarah neeche rehti hai.
            const stacked = window.matchMedia('(max-width: 768px)').matches && !page.classList.contains('lp-land');
            const ps = page.style;
            if (stacked) {
                const z = parseFloat(getComputedStyle(lamp).zoom) || 1;
                const title = page.querySelector('.lp-view:not([hidden]) .lp-title') || box;
                const t = title.getBoundingClientRect();
                const ox = r.left + r.width / 2, oy = r.top + 118 * z;
                const dx = t.left + t.width / 2 - ox, dy = Math.max(40, t.top + t.height / 2 - oy);
                const dist = Math.hypot(dx, dy);
                ps.setProperty('--beam-len', ((dist + 40) / z) + 'px');
                ps.setProperty('--beam-w', (Math.max(240, dist * 0.95) / z) + 'px');
                ps.setProperty('--beam-rot', (Math.atan2(-dx, dy) * 180 / Math.PI) + 'deg');
            } else {
                const land = page.classList.contains('lp-land');
                ps.setProperty('--beam-len', land ? '160px' : '62vh');
                ps.setProperty('--beam-w', land ? '240px' : '340px');
                ps.setProperty('--beam-rot', '0deg');
            }
            box.style.setProperty('--lx', (r.left + r.width / 2 - b.left) + 'px');
            box.style.setProperty('--ly', (r.top + 40 - b.top) + 'px');
        }
        function fit() {
            if (isHidden()) return;
            const vv = window.visualViewport, H = vv ? vv.height : innerHeight, W = vv ? vv.width : innerWidth;
            page.style.setProperty('--vh', (H / 100) + 'px');
            page.classList.toggle('lp-sm', H < 760);
            page.classList.toggle('lp-xs', H < 640);
            page.classList.toggle('lp-xxs', H < 540);
            page.classList.toggle('lp-land', W > H && H < 520 && W <= 950);
            page.classList.toggle('lp-tiny', H < 360);
            requestAnimationFrame(() => { positionLight(); if (on) setDust(true); });
        }
        window.addEventListener('resize', fit);
        window.addEventListener('orientationchange', fit);
        if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
        document.addEventListener('focusin', (e) => { if (page.contains(e.target)) setTimeout(() => { window.scrollTo(0, 0); page.scrollTop = 0; }, 60); });
        const fineFocus = (el) => { if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) el.focus({ preventScroll: true }); };

        /* ---------- Lamp ON/OFF ---------- */
        function toggleLamp(fromPull) {
            if (fromPull === true) {
                themeIdx = (themeIdx + 1) % THEMES.length;
                store.set('fp_lamp_theme', String(themeIdx));
                applyTheme(themeIdx);
            }
            on = !on;
            positionLight();
            page.classList.toggle('lamp-on', on);
            lampBtn.setAttribute('aria-pressed', on);
            lampBtn.setAttribute('aria-label', on ? 'Lamp OFF karein' : 'Lamp ON karein');
            lamp.classList.remove('swing'); rig.classList.remove('flicker'); void lamp.offsetWidth;
            lamp.classList.add('swing'); if (on) rig.classList.add('flicker');
            playLamp(on); setDust(on);
            if (on) { startHum(); setTimeout(() => fineFocus(user.value ? pass : user), 800); }
            else { stopHum(); if (document.activeElement && page.contains(document.activeElement)) document.activeElement.blur(); }
        }
        lampBtn.addEventListener('click', () => toggleLamp(false));
        document.addEventListener('keydown', (e) => {
            if (isHidden()) return;
            const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
            if ((e.key === 'l' || e.key === 'L') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) toggleLamp(false);
        });

        /* Pull cord: neeche kheenchne par lamp toggle + colour change */
        let dragging = false, startY = 0, pulled = 0;
        pull.addEventListener('pointerdown', (e) => {
            dragging = true; startY = e.clientY; pulled = 0; pull.classList.remove('release');
            try { pull.setPointerCapture(e.pointerId); } catch (_) {}
        });
        pull.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const z = parseFloat(getComputedStyle(lamp).zoom) || 1;
            pulled = Math.max(0, Math.min(70, (e.clientY - startY) / z));
            pull.style.setProperty('--pull', pulled + 'px');
        });
        pull.addEventListener('pointerup', () => {
            if (!dragging) return; dragging = false;
            pull.classList.add('release'); pull.style.setProperty('--pull', '0px');
            if (pulled > 30 || pulled < 4) toggleLamp(true);
        });
        pull.addEventListener('pointercancel', () => { dragging = false; pull.style.setProperty('--pull', '0px'); });

        /* ---------- Show / Hide password ---------- */
        const eyeOpen = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
        const eyeOff = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
        eye.innerHTML = eyeOpen;
        eye.addEventListener('click', () => {
            const show = pass.type === 'password';
            pass.type = show ? 'text' : 'password';
            eye.innerHTML = show ? eyeOff : eyeOpen;
            eye.setAttribute('aria-label', show ? 'Password chhupayein' : 'Password dikhayein');
            tone({ freq: show ? 900 : 650, dur: 0.05, vol: 0.05 });
        });

        /* ---------- Field validation (sirf "required": asli check login() karta hai) ---------- */
        function mark(fieldId, input, errId, msg) {
            const f = $(fieldId);
            f.classList.toggle('invalid', !!msg);
            f.classList.toggle('valid', !msg && input.value !== '');
            input.setAttribute('aria-invalid', !!msg);
            $(errId).textContent = msg || '';
        }
        const needUser = () => (user.value.trim() ? '' : 'Username zaroori hai.');
        const needPass = () => (pass.value ? '' : 'Password zaroori hai.');
        [[user, 'fUser', 'userErr', needUser], [pass, 'fPass', 'passErr', needPass]].forEach(([el, f, er, rule]) => {
            let touched = false;
            el.addEventListener('blur', () => { if (el.value || touched) { touched = true; mark(f, el, er, rule()); } });
            el.addEventListener('input', () => { if (touched) mark(f, el, er, rule()); });
        });
        ['keydown', 'keyup'].forEach((ev) => pass.addEventListener(ev, (e) => {
            $('lpCaps').hidden = !(e.getModifierState && e.getModifierState('CapsLock'));
        }));
        pass.addEventListener('blur', () => { $('lpCaps').hidden = true; });

        /* ---------- Forgot password view ---------- */
        function showView(name) {
            $('lpLoginView').hidden = name !== 'login';
            $('lpResetView').hidden = name !== 'reset';
            $('lpNewPassView').hidden = name !== 'newpass';
            requestAnimationFrame(() => { positionLight(); if (on) setDust(true); });
        }
        $('lpForgot').addEventListener('click', () => { showView('reset'); tone({ freq: 520, type: 'triangle', dur: 0.08, vol: 0.06 }); });
        $('lpBack').addEventListener('click', () => showView('login'));
        window.lampShowView = showView;

        /* ---------- login() se feedback ---------- */
        let fails = 0, lockUntil = 0, lockTimer = null;
        window.lampLoginLocked = () => Date.now() < lockUntil;
        function startLock(sec) {
            lockUntil = Date.now() + sec * 1000;
            const btn = $('loginBtn'), st = $('loginStatus');
            btn.disabled = true;
            clearInterval(lockTimer);
            const tick = () => {
                const left = Math.ceil((lockUntil - Date.now()) / 1000);
                if (left <= 0) {
                    clearInterval(lockTimer); btn.disabled = false; fails = 0;
                    st.textContent = 'Ab dobara try kar sakte hain.'; st.className = 'lp-status';
                } else { st.textContent = 'Bahut zyada galat attempts. ' + left + 's baad try karein.'; st.className = 'lp-status err'; }
            };
            tick(); lockTimer = setInterval(tick, 1000);
        }
        window.lampLoginFeedback = function (ok, why) {
            if (ok) { fails = 0; tone({ freq: 660, dur: 0.1, vol: 0.08 }); tone({ freq: 990, start: 0.1, dur: 0.18, vol: 0.08 }); return; }
            tone({ freq: 220, end: 160, type: 'sawtooth', dur: 0.2, vol: 0.06 });
            if (why !== 'empty' && ++fails >= 5) startLock(30);
            if (why === 'empty') {
                mark('fUser', user, 'userErr', needUser());
                mark('fPass', pass, 'passErr', needPass());
                (user.value.trim() ? pass : user).focus({ preventScroll: true });
            }
        };

        /* ---------- Login page chhupe (login / logout) to lamp reset ---------- */
        function resetLamp() {
            on = false;
            page.classList.remove('lamp-on'); lamp.classList.remove('swing'); rig.classList.remove('flicker');
            lampBtn.setAttribute('aria-pressed', 'false'); lampBtn.setAttribute('aria-label', 'Lamp ON karein');
            stopHum(); setDust(false);
            const remChk = $('rememberMe');
            if (!remChk || !remChk.checked) pass.value = '';
            pass.type = 'password'; eye.innerHTML = eyeOpen;
            ['fUser', 'fPass'].forEach((id) => $(id).classList.remove('invalid', 'valid'));
            $('userErr').textContent = ''; $('passErr').textContent = ''; $('lpCaps').hidden = true;
            const st = $('loginStatus'); if (st) { st.textContent = ''; st.className = 'lp-status'; }
            showView('login');
        }
        let wasHidden = isHidden();
        new MutationObserver(() => {
            const h = isHidden();
            if (h === wasHidden) return;
            wasHidden = h;
            if (h) resetLamp();
            else {
                fit();
                if (typeof restoreRememberedLogin === 'function') restoreRememberedLogin();
            }
        }).observe(page, { attributes: true, attributeFilter: ['class'] });

        fit();
        window.addEventListener('load', fit);
    })();

(() => {
  'use strict';
  /* ===== CONFIG: paste ONLY your EXISTING Supabase project URL and anon/public key.
     Never paste the service_role key. Table and column names must match your real schema. ===== */
  const FF_CONFIG = {
    SUPABASE_URL: 'https://ckaqerbugcngpqcoagsv.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_DcPyxS36arl0kpugUNeCYQ_CuacgrTi',
    SITE_URL: 'https://karanpatilpatil37.github.io/Fitness-Point/',
    tables: { inquiries: 'inquiries', members: 'members', payments: 'payments', attendance: 'attendance' },
    inquiryColumns: { name: 'full_name', phone: 'mobile', plan: 'interested_plan', message: 'message', status: 'status' },
    memberColumns: { authUserId: 'auth_user_id', name: 'name', mobile: 'phone', email: 'email', memberCode: 'id',
                     joinDate: 'join_date', plan: 'plan', paid: 'paid_total', balance: 'balance',
                     startDate: 'plan_start_date', endDate: 'plan_end_date', status: 'status', photo: 'photo_url' },
    relatedColumn: 'member_id',
    paymentColumns: { date: 'pay_date', amount: 'amount', method: 'method', receipt: 'receipt_no' },
    attendanceColumns: { date: 'att_date', present: 'status' }
  };

  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SETUP_MSG = 'Online login abhi configure nahi hai. Please reception se contact karein.';
  const NOT_ACTIVE = 'Your membership account is not activated yet. Please contact Force Fitness Point reception.';
  const BAD_LOGIN = 'Email ya password galat hai.';
  const NET_MSG = 'Network issue. Internet check karke dobara try karein.';
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  // In-memory auth storage adapter (keeps Member Login & Dashboard working with empty browser storage)
  const memAuthMap = new Map();
  const memAuthStorage = {
    getItem(k) { return memAuthMap.has(k) ? memAuthMap.get(k) : null; },
    setItem(k, v) { memAuthMap.set(k, String(v)); },
    removeItem(k) { memAuthMap.delete(k); }
  };

  const configured = !/^PASTE_/.test(FF_CONFIG.SUPABASE_URL) && !/^PASTE_/.test(FF_CONFIG.SUPABASE_ANON_KEY) && !!window.supabase;
  const sb = configured ? window.supabase.createClient(FF_CONFIG.SUPABASE_URL, FF_CONFIG.SUPABASE_ANON_KEY,
    { auth: { persistSession: true, storage: memAuthStorage, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  window.ffSupabase = sb;

  /* ---------- Enquiry save: insert only (public visitors cannot read/update/delete) ---------- */
  window.ffSaveInquiry = async ({ name, phone, plan, message }) => {
    if (!sb) return { ok: false, message: SETUP_MSG };
    const c = FF_CONFIG.inquiryColumns;
    const row = { [c.name]: name, [c.phone]: phone, [c.plan]: plan || null, [c.message]: message, [c.status]: 'New', inquiry_source: 'Website' };
    try {
      const { error } = await sb.from(FF_CONFIG.tables.inquiries).insert(row);
      if (error) { console.warn('Inquiry save failed:', error.message); return { ok: false, message: 'Enquiry save nahi ho paayi. Please thodi der baad try karein ya WhatsApp use karein.' }; }
      return { ok: true };
    } catch (_) { return { ok: false, message: 'Network issue. Enquiry save nahi ho paayi, WhatsApp use karein.' }; }
  };

  /* ---------- Lamp page helpers ---------- */
  const page = $('#loginPage'), dash = $('#ffDashOverlay'), status = $('#loginStatus');
  const setStatus = (t, type) => { status.textContent = t || ''; status.className = 'lp-status' + (type ? ' ' + type : ''); };
  const lockedNow = () => !!(window.lampLoginLocked && window.lampLoginLocked());
  const feedback = (ok, why) => { if (window.lampLoginFeedback) window.lampLoginFeedback(ok, why); };
  const setBusy = on => { const b = $('#loginBtn'); b.disabled = on || lockedNow(); $('#btnText').textContent = on ? 'Signing in…' : 'Sign In'; };
  const closeMobileMenu = () => { const m = $('#mobileMenu'), h = $('#hamburger'); if (m) m.classList.remove('open'); if (h) h.setAttribute('aria-expanded', 'false'); };

  // Logo: reuse the brand image already embedded in this page
  const brand = $('#brandLogo'), logoImg = $('#loginLogoImg');
  if (brand && logoImg) logoImg.src = brand.src;

  // Keep login selectors intact without persisting email in browser storage
  window.restoreRememberedLogin = function () {};
  function rememberEmail() {}

  function openLoginPage(msg) {
    page.classList.remove('d-none');
    if (window.lampShowView) window.lampShowView('login');
    if (!sb) msg = SETUP_MSG;
    if (msg) {
      if (!page.classList.contains('lamp-on')) $('#lampBtn').click();
      setStatus(msg, 'err');
    }
  }
  function closeLoginPage() { page.classList.add('d-none'); }
  $('#lpClose').addEventListener('click', closeLoginPage);

  function updateMemberButtons(loggedIn) {
    ['memberLoginBtn', 'memberLoginBtnMobile'].forEach(id => {
      const b = document.getElementById(id); if (b) b.textContent = loggedIn ? 'My Dashboard' : 'Member Login';
    });
  }

  /* ---------- Member verification: the Supabase user must map to an ACTIVE member row ---------- */
  async function fetchMember(userId) {
    const { data, error } = await sb.from(FF_CONFIG.tables.members).select('*')
      .eq(FF_CONFIG.memberColumns.authUserId, userId).maybeSingle();
    if (error) throw error;
    return data;
  }
  const isActive = m => !!m && String(m[FF_CONFIG.memberColumns.status] || '').toLowerCase() === 'active';

  async function loadRows(table, memberId, limit) {
    try {
      const { data, error } = await sb.from(table).select('*').eq(FF_CONFIG.relatedColumn, memberId).limit(limit);
      if (error) throw error;
      return { rows: data || [], error: null };
    } catch (err) { console.warn('Load failed for', table, err.message); return { rows: [], error: err }; }
  }

  async function renderDashboard(member) {
    const c = FF_CONFIG.memberColumns, pc = FF_CONFIG.paymentColumns, ac = FF_CONFIG.attendanceColumns;
    const v = k => member[k] ?? null;
    const fmtDate = x => { if (!x) return '—'; const d = new Date(x); return isNaN(d) ? esc(x) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); };
    const money = x => (x == null || x === '') ? '—' : '₹' + esc(x);
    const kv = (label, value) => `<div class="ff-kv"><span>${esc(label)}</span><span>${value}</span></div>`;
    const card = (title, inner) => `<div class="ff-card-sm"><h4>${esc(title)}</h4>${inner}</div>`;
    const empty = txt => `<p class="ff-empty">${esc(txt)}</p>`;

    $('#ffDashName').textContent = v(c.name) || 'Member';

    const photoUrl = v(c.photo);
    const avatar = (photoUrl && /^https:\/\//.test(photoUrl))
      ? `<img class="ff-avatar" src="${esc(photoUrl)}" alt="" onerror="this.style.display='none'">`
      : `<div class="ff-avatar" aria-hidden="true">👤</div>`;
    const profile = card('Member Profile', avatar +
      kv('Name', esc(v(c.name) || '—')) + kv('Mobile', esc(v(c.mobile) || '—')) + kv('Email', esc(v(c.email) || '—')) +
      kv('Member ID', esc(v(c.memberCode) || '—')) + kv('Joining Date', fmtDate(v(c.joinDate))) + kv('Status', esc(v(c.status) || '—')));

    const end = v(c.endDate) ? new Date(v(c.endDate)) : null;
    const remaining = end && !isNaN(end) ? Math.ceil((end - Date.now()) / 86400000) : null;
    const membership = card('Membership Details',
      kv('Plan', esc(v(c.plan) || '—')) + kv('Paid', money(v(c.paid))) + kv('Balance', money(v(c.balance))) + kv('Start Date', fmtDate(v(c.startDate))) +
      kv('Expiry Date', fmtDate(v(c.endDate))) +
      kv('Remaining Days', remaining == null ? '—' : (remaining < 0 ? 'Expired' : remaining + ' days')) +
      kv('Status', remaining == null ? '—' : (remaining < 0 ? 'Expired' : 'Active')));

    const att = await loadRows(FF_CONFIG.tables.attendance, member.id, 500);
    let attCard;
    if (att.error) attCard = card('Attendance', empty('Attendance abhi load nahi ho paayi.'));
    else if (!att.rows.length) attCard = card('Attendance', empty('No records available.'));
    else {
      const total = att.rows.length, present = att.rows.filter(r => String(r[ac.present] || '').toLowerCase() === 'present').length;
      attCard = card('Attendance', kv('Total Days', total) + kv('Present', present) + kv('Absent', total - present) +
        kv('Attendance %', Math.round(present / total * 100) + '%'));
    }

    const pay = await loadRows(FF_CONFIG.tables.payments, member.id, 50);
    let payCard;
    if (pay.error) payCard = card('Payments', empty('Payment records abhi load nahi ho paaye.'));
    else if (!pay.rows.length) payCard = card('Payments', empty('No records available.'));
    else {
      const paid = pay.rows.reduce((sum, r) => sum + (Number(r[pc.amount]) || 0), 0);
      const rowsHtml = pay.rows.map(r => `<tr><td>${fmtDate(r[pc.date])}</td><td>${money(r[pc.amount])}</td><td>${esc(r[pc.method] || '—')}</td><td>${esc(r[pc.receipt] || '—')}</td></tr>`).join('');
      payCard = card('Payments', kv('Total Paid', '₹' + esc(paid)) +
        `<div style="overflow-x:auto;margin-top:8px"><table class="ff-table"><thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Receipt</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>`);
    }

    $('#ffDashBody').innerHTML = profile + membership + attCard + payCard;
  }

  async function openMemberDashboard(user) {
    /* First-time login: admin ne default password diya hai, member ko pehle naya password set karna hoga */
    if (user && user.user_metadata && user.user_metadata.must_change_password === true) {
      window.ffForcedChange = true;
      window.ffOtpMode = false;
      openLoginPage();
      if (window.lampShowView) window.lampShowView('newpass');
      const fm = $('#lpNewMsg');
      if (fm) { fm.textContent = 'Pehli baar login hai. Dashboard kholne ke liye naya password set karein.'; fm.className = 'lp-status ok'; }
      return false;
    }
    const member = await fetchMember(user.id);
    if (!isActive(member)) {
      await sb.auth.signOut();
      openLoginPage(NOT_ACTIVE);
      return false;
    }
    closeLoginPage();
    window.ffPushLogin && window.ffPushLogin(member.id);
    $('#ffDashBody').innerHTML = '<p class="ff-empty">Loading your details…</p>';
    dash.classList.add('open');
    updateMemberButtons(true);
    await renderDashboard(member);
    return true;
  }

  async function onMemberButton() {
    closeMobileMenu();
    if (!sb) { openLoginPage(SETUP_MSG); return; }
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session) await openMemberDashboard(session.user);
      else openLoginPage();
    } catch (_) { openLoginPage(NET_MSG); }
  }
  $('#memberLoginBtn').addEventListener('click', onMemberButton);
  $('#memberLoginBtnMobile').addEventListener('click', onMemberButton);

  /* ---------- Login (lamp feedback hooks: lockout after 5 wrong tries, empty-field shake) ---------- */
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (lockedNow()) return;
    const raw = $('#username').value.trim(), password = $('#password').value;
    if (!raw || !password) { setStatus('Email ya mobile number aur password dono enter karein.', 'err'); feedback(false, 'empty'); return; }
    if (!sb) { setStatus(SETUP_MSG, 'err'); feedback(false); return; }
    setStatus(''); setBusy(true);
    try {
      let email = null;
      if (raw.includes('@')) {
        email = raw;
      } else {
        const digits = raw.replace(/\D/g, '');
        if (digits.length < 10) { setStatus('Valid email ya 10 digit mobile number enter karein.', 'err'); feedback(false, 'empty'); return; }
        const { data: found, error: lookupErr } = await sb.rpc('ff_login_email_for_phone', { p_phone: digits.slice(-10) });
        if (lookupErr) throw lookupErr;
        email = found || null;
      }
      if (!email) { setStatus(BAD_LOGIN, 'err'); feedback(false); return; }
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { setStatus(BAD_LOGIN, 'err'); feedback(false); return; }
      feedback(true);
      rememberEmail(raw);
      $('#password').value = '';
      await openMemberDashboard(data.user);
    } catch (_) {
      setStatus(NET_MSG, 'err'); feedback(false);
    } finally {
      setBusy(false);
    }
  });

  /* ---------- Forgot password: same message whether or not the email is registered ---------- */
  $('#lpForgot').addEventListener('click', () => { if (window.lampShowView) window.lampShowView('reset'); });
  $('#lpSendReset').addEventListener('click', async () => {
    const raw = $('#lpResetEmail').value.trim(), m = $('#lpResetMsg');
    const showErr = t => { m.textContent = t; m.className = 'lp-status err'; };
    if (!raw) return showErr('Registered email ya mobile number likhein.');
    let email = null;
    try {
      if (raw.includes('@')) {
        if (!validEmail(raw)) return showErr('Valid email likhein.');
        email = raw;
      } else {
        const digits = raw.replace(/\D/g, '');
        if (digits.length < 10) return showErr('Valid email ya 10 digit mobile number likhein.');
        if (sb) {
          const { data: found } = await sb.rpc('ff_login_email_for_phone', { p_phone: digits.slice(-10) });
          email = found || null;
        }
      }
      if (email && sb) await sb.auth.resetPasswordForEmail(email, { redirectTo: FF_CONFIG.SITE_URL });
    } catch (_) {}
    // Same answer whether or not the account exists
    window.ffOtpMode = true;
    window.ffOtpEmail = email;
    if (window.lampShowView) window.lampShowView('newpass');
    $('#lpOtpWrap').hidden = false;
    $('#lpNewMsg').textContent = 'Agar ye account registered hai, to uske email par 6 digit OTP bheja gaya hai. OTP aur naya password daalein.';
    $('#lpNewMsg').className = 'lp-status ok';
  });

  /* ---------- Recovery link: set a new password ---------- */
  $('#lpSetPass').addEventListener('click', async () => {
    const p1 = $('#npass1').value, p2 = $('#npass2').value, m = $('#lpNewMsg');
    const fail = t => { m.textContent = t; m.className = 'lp-status err'; };
    if (p1.length < 8) return fail('Password kam se kam 8 characters ka hona chahiye.');
    if (p1 !== p2) return fail('Dono passwords match nahi kar rahe.');
    if (!sb) return fail(SETUP_MSG);
    if (window.ffOtpMode) {
      const otp = ($('#lpOtp').value || '').trim();
      if (!/^\d{6}$/.test(otp)) return fail('6 digit OTP daalein.');
      if (!window.ffOtpEmail) return fail('OTP galat hai ya expire ho gaya. Dobara request karein.');
      try {
        const { error: vErr } = await sb.auth.verifyOtp({ email: window.ffOtpEmail, token: otp, type: 'recovery' });
        if (vErr) return fail('OTP galat hai ya expire ho gaya. Dobara request karein.');
      } catch (_) { return fail(NET_MSG); }
    }
    try {
      const { data: upd, error } = await sb.auth.updateUser({ password: p1, data: { must_change_password: false } });
      if (error) return fail('Password update nahi ho paaya. Reset link dobara request karein.');
      if (window.ffForcedChange) {
        window.ffForcedChange = false;
        $('#npass1').value = ''; $('#npass2').value = '';
        $('#lpNewMsg').textContent = ''; 
        await openMemberDashboard(upd.user);
        return;
      }
      await sb.auth.signOut();
      $('#npass1').value = ''; $('#npass2').value = '';
      window.ffOtpMode = false; window.ffOtpEmail = null;
      $('#lpOtp').value = ''; $('#lpOtpWrap').hidden = true;
      if (window.lampShowView) window.lampShowView('login');
      setStatus('Password updated. Please login with your new password.', 'ok');
    } catch (_) { fail(NET_MSG); }
  });

  /* ---------- Logout / dashboard close ---------- */
  $('#ffLogout').addEventListener('click', async () => {
    try { if (sb) await sb.auth.signOut(); } catch (_) {}
    window.ffPushLogout && window.ffPushLogout();
    dash.classList.remove('open');
    $('#ffDashBody').innerHTML = '';
    updateMemberButtons(false);
  });
  $('#ffDashClose').addEventListener('click', () => dash.classList.remove('open'));
  dash.addEventListener('click', e => { if (e.target === dash) dash.classList.remove('open'); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!page.classList.contains('d-none')) closeLoginPage();
    dash.classList.remove('open');
  });

  /* ---------- Web Push identity: external ID = members.id ---------- */
  window.ffPushLogin = function (memberId) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(function (OneSignal) { return OneSignal.login(String(memberId)); });
  };
  window.ffPushLogout = function () {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(function (OneSignal) { return OneSignal.logout(); });
  };

  /* ---------- Startup ---------- */
  window.restoreRememberedLogin();
  if (sb) {
    sb.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') {
        openLoginPage();
        if (window.lampShowView) window.lampShowView('newpass');
        $('#lpNewMsg').textContent = 'Naya password set karein.'; $('#lpNewMsg').className = 'lp-status ok';
      }
      if (event === 'SIGNED_OUT') updateMemberButtons(false);
    });
    sb.auth.getSession().then(({ data: { session } }) => updateMemberButtons(!!session)).catch(() => {});
    try {
      sb.channel('ff-web-live-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'web_settings' }, () => { window.ffReloadWebContent && window.ffReloadWebContent(); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'web_sections' }, () => { window.ffReloadWebContent && window.ffReloadWebContent(); })
        .subscribe();
    } catch (_) {}
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const HI = {
    'Enquire':'पूछताछ','About':'हमारे बारे में','Facilities':'सुविधाएं','Programs':'प्रोग्राम','Plans':'प्लान',
    'Trainers':'ट्रेनर','Gallery':'गैलरी','Tools':'टूल्स','Contact':'संपर्क','Member Login':'मेंबर लॉगिन',
    'Join Now':'अभी जुड़ें','Membership Plans':'मेंबरशिप प्लान','Smart Tools':'स्मार्ट टूल्स','Book a Visit':'विज़िट बुक करें',
    'Timings':'समय','Location':'लोकेशन','FAQ':'सामान्य प्रश्न',
    '🔥 Welcome to Force Fitness Unisex Gym':'🔥 Force Fitness Unisex Gym में आपका स्वागत है',
    'Train Hard.':'कड़ी मेहनत करें।','Stay Strong.':'मज़बूत रहें।','Live Better.':'बेहतर जिएं।',
    'Join Now →':'अभी जुड़ें →','▶ Watch Video':'▶ वीडियो देखें','Dedication':'समर्पण','About Us':'हमारे बारे में',
    'More Than a Gym. A Lifestyle.':'सिर्फ़ जिम नहीं, एक जीवनशैली।','Everything You Need to Succeed':'सफलता के लिए सब कुछ',
    'Why Train With Us':'हमारे साथ क्यों ट्रेन करें','Benefits of Fitness':'फिटनेस के फायदे',
    'Strength & Fitness':'ताकत और फिटनेस','Cardiovascular Health':'हृदय स्वास्थ्य','Flexibility & Mobility':'लचीलापन और गतिशीलता',
    'General Wellness':'सामान्य स्वास्थ्य','Healthy Lifestyle':'स्वस्थ जीवनशैली','Goal-Oriented':'लक्ष्य-आधारित',
    'Training Programs':'ट्रेनिंग प्रोग्राम','Programs Built Around You':'आपके लिए बने प्रोग्राम',
    'Flexible Membership Plans':'लचीले मेंबरशिप प्लान','Inside Force Fitness':'Force Fitness के अंदर','Watch the Workout':'वर्कआउट देखें',
    'Our Team':'हमारी टीम','Meet Our Trainers':'हमारे ट्रेनर से मिलें','Gym Rules':'जिम के नियम',
    'Fitness Tool':'फिटनेस टूल','Quick BMI Calculator':'BMI कैलकुलेटर','Height (cm)':'लंबाई (cm)','Weight (kg)':'वज़न (kg)',
    'Calculate BMI':'BMI निकालें','Plan Your Fitness Journey':'अपनी फिटनेस यात्रा की योजना बनाएं','Calculate':'निकालें',
    'Visit Us':'हमसे मिलें','Book a Free Visit':'फ्री विज़िट बुक करें','Your Name':'आपका नाम','Phone Number':'फ़ोन नंबर',
    'Date':'तारीख','Time slot':'समय','Gym tour':'जिम टूर','Free trial session':'फ्री ट्रायल सेशन',
    'Personal training consultation':'पर्सनल ट्रेनिंग परामर्श','Gym Opening Hours':'जिम का समय','Find Us':'हमें खोजें',
    'Our Location':'हमारा पता','Address':'पता','Get Directions':'दिशा देखें','Contact Us':'हमसे संपर्क करें',
    'Get in Touch':'संपर्क में रहें','Call Us':'कॉल करें','WhatsApp':'व्हाट्सऐप','Email':'ईमेल','📞 Call Now':'📞 अभी कॉल करें',
    '💬 WhatsApp':'💬 व्हाट्सऐप','📇 Save Contact':'📇 कॉन्टैक्ट सेव करें','🔗 Share':'🔗 शेयर करें','Interested In':'किसमें रुचि है',
    'Message':'संदेश','Save Enquiry':'पूछताछ सेव करें','Frequently Asked Questions':'अक्सर पूछे जाने वाले प्रश्न',
    'Quick answers to common questions.':'आम सवालों के जल्दी जवाब।','Quick Links':'त्वरित लिंक','Phone':'फ़ोन',
    'Force Fitness Unisex Gym. All rights reserved.':'Force Fitness Unisex Gym. सर्वाधिकार सुरक्षित।',
    '💬 Chat on WhatsApp':'💬 व्हाट्सऐप पर चैट करें','💬 Request Visit on WhatsApp':'💬 व्हाट्सऐप पर विज़िट का अनुरोध करें',
    'Male':'पुरुष','Female':'महिला','Beginner':'शुरुआती','Intermediate':'मध्यम','Fat loss':'वज़न घटाना',
    'Maintain weight':'वज़न बनाए रखें','Muscle gain':'मांसपेशियां बढ़ाना','Not sure yet':'अभी तय नहीं',
    'Train Strong. Live Better. Feel Powerful.':'मज़बूत बनें। बेहतर जिएं। ताक़तवर महसूस करें।',
    'Welcome to Force Fitness Unisex Gym — a motivating fitness space for women and men. Build strength, improve stamina and create healthy habits with a routine that works for you.':'Force Fitness Unisex Gym में आपका स्वागत है — महिलाओं और पुरुषों के लिए प्रेरणादायक फिटनेस स्थान। ताकत बढ़ाएं, स्टैमिना सुधारें और अपनी दिनचर्या के साथ स्वस्थ आदतें बनाएं।',
    'Banner image loading…':'बैनर इमेज लोड हो रही है…','Gym photo loading…':'जिम की फोटो लोड हो रही है…',
    'Loading gym introduction…':'जिम का परिचय लोड हो रहा है…','Loading address…':'पता लोड हो रहा है…','Loading map…':'मैप लोड हो रहा है…',
    'Consistent training supports strength, mobility, energy, and overall well-being.':'नियमित ट्रेनिंग ताकत, लचीलापन, ऊर्जा और समग्र स्वास्थ्य में मदद करती है।',
    'Regular cardio supports heart health, stamina, and daily energy levels.':'नियमित कार्डियो हृदय स्वास्थ्य, स्टैमिना और दैनिक ऊर्जा बढ़ाता है।',
    'Mobility-focused training improves movement quality and reduces stiffness.':'गतिशीलता पर केंद्रित ट्रेनिंग हरकत की गुणवत्ता सुधारती है और जकड़न कम करती है।',
    'Exercise supports mood, sleep quality, and a balanced lifestyle.':'व्यायाम मूड, नींद की गुणवत्ता और संतुलित जीवनशैली में मदद करता है।',
    'Combine training with good nutrition and rest for sustainable habits.':'टिकाऊ आदतों के लिए ट्रेनिंग के साथ अच्छा पोषण और आराम अपनाएं।',
    'Structured programs help you stay consistent and track progress.':'व्यवस्थित प्रोग्राम आपको नियमित रहने और प्रगति जांचने में मदद करते हैं।',
    'Choose a program that matches your goals and fitness level.':'ऐसा प्रोग्राम चुनें जो आपके लक्ष्य और फिटनेस स्तर से मेल खाए।',
    'Meet the team and ask about current trainer availability and guidance.':'टीम से मिलें और ट्रेनर की उपलब्धता व मार्गदर्शन के बारे में पूछें।',
    'Help us keep the gym safe, clean, and enjoyable for everyone.':'जिम को सबके लिए सुरक्षित, साफ़ और आनंददायक बनाए रखने में हमारी मदद करें।',
    'Your BMI result will appear here.':'आपका BMI परिणाम यहां दिखेगा।','Your daily calories and macros will appear here.':'आपकी दैनिक कैलोरी और मैक्रो यहां दिखेंगे।',
    'Your sample weekly plan will appear here.':'आपका साप्ताहिक नमूना प्लान यहां दिखेगा।',
    'Sex':'लिंग','Age (18–80)':'आयु (18–80)','Activity level':'गतिविधि स्तर','Mostly sitting':'ज़्यादातर बैठे रहना',
    'Light (1–3 workouts/week)':'हल्का (हफ्ते में 1–3 वर्कआउट)','Moderate (3–5 workouts/week)':'मध्यम (हफ्ते में 3–5 वर्कआउट)',
    'Very active (6+ workouts/week)':'बहुत सक्रिय (हफ्ते में 6+ वर्कआउट)','Goal':'लक्ष्य','General fitness':'सामान्य फिटनेस',
    'Experience':'अनुभव','Days per week':'हफ्ते में दिन','3 days':'3 दिन','4 days':'4 दिन','5 days':'5 दिन',
    'Please enter your name.':'कृपया अपना नाम लिखें।','Please enter a valid phone number.':'कृपया सही फ़ोन नंबर लिखें।',
    'Please choose a date.':'कृपया तारीख चुनें।','Pick a date first':'पहले तारीख चुनें','Please choose a time slot.':'कृपया समय स्लॉट चुनें।',
    'Monday to Saturday: 6:00–11:00 AM and 5:00–10:00 PM. Sunday: Closed.':'सोमवार से शनिवार: सुबह 6:00–11:00 और शाम 5:00–10:00। रविवार: बंद।',
    'Google Photos & Reviews':'Google फोटो और समीक्षाएं','Have a question? Reach out to us — we\'ll be happy to help.':'कोई सवाल है? हमसे संपर्क करें — हमें मदद करने में खुशी होगी।',
    'WhatsApp not published':'व्हाट्सऐप नंबर प्रकाशित नहीं','Email not published':'ईमेल प्रकाशित नहीं','Address not published':'पता प्रकाशित नहीं',
    'Phone number not published':'फ़ोन नंबर प्रकाशित नहीं','💬 Send on WhatsApp':'💬 व्हाट्सऐप पर भेजें',
    'Beginner to Advanced':'शुरुआती से उन्नत','Save 17%':'17% बचाएं','≈ ₹999/month':'≈ ₹999/महीना','Popular Demo Plan':'लोकप्रिय डेमो प्लान',
    'Enquire Now':'अभी पूछें','Unisex Workout Space':'यूनिसेक्स वर्कआउट स्पेस','Training floor':'ट्रेनिंग फ्लोर',
    'Sunday':'रविवार','Monday':'सोमवार','Tuesday':'मंगलवार','Wednesday':'बुधवार','Thursday':'गुरुवार','Friday':'शुक्रवार','Saturday':'शनिवार',
    'Open now':'अभी खुला है','Closed now':'अभी बंद है',
    "A motivating unisex workout environment for women and men at different fitness levels.":"विभिन्न फिटनेस स्तरों पर महिलाओं और पुरुषों के लिए एक प्रेरणादायक यूनिसेक्स वर्कआउट वातावरण।",
    "Online enquiries • Member login available":"ऑनलाइन पूछताछ • मेंबर लॉगिन उपलब्ध है",
    "Strength & Conditioning":"ताकत और कंडीशनिंग",
    "Cardio Fitness":"कार्डियो फिटनेस",
    "Beginner Friendly":"शुरुआती के लिए अनुकूल",
    "Goal-Based Training":"लक्ष्य-आधारित ट्रेनिंग",
    "Explore strength, cardio, and functional fitness options. Ask the gym team to confirm currently available facilities.":"ताकत, कार्डियो और फंक्शनल फिटनेस के विकल्प जानें। उपलब्ध सुविधाओं की पुष्टि के लिए जिम टीम से पूछें।",
    "Strength & Weight Training":"ताकत और वेट ट्रेनिंग",
    "Build strength with progressive resistance exercises and a structured workout routine.":"प्रगतिशील प्रतिरोध व्यायाम और व्यवस्थित वर्कआउट रूटीन के साथ ताकत बनाएं।",
    "Cardio Training Zone":"कार्डियो ट्रेनिंग ज़ोन",
    "Improve stamina with walking, running and cardio-focused exercise sessions.":"चलने, दौड़ने और कार्डियो-केंद्रित व्यायाम सत्रों से स्टैमिना बढ़ाएं।",
    "Free Weights Area":"फ्री वेट एरिया",
    "Practice controlled movements with dumbbells, plates and free-weight exercises.":"डंबल, प्लेट और फ्री-वेट व्यायाम के साथ नियंत्रित हरकतों का अभ्यास करें।",
    "Functional Fitness":"फंक्शनल फिटनेस",
    "Work on balance, coordination, mobility and everyday movement patterns.":"संतुलन, तालमेल, गतिशीलता और रोज़मर्रा की हरकतों पर काम करें।",
    "Personal Training Guidance":"पर्सनल ट्रेनिंग मार्गदर्शन",
    "Ask about exercise form, workout planning and goal-oriented training support.":"व्यायाम के फॉर्म, वर्कआउट प्लानिंग और लक्ष्य-आधारित ट्रेनिंग सहायता के बारे में पूछें।",
    "Unisex Fitness Environment":"यूनिसेक्स फिटनेस वातावरण",
    "A welcoming sample concept for women and men at different fitness levels.":"विभिन्न फिटनेस स्तरों पर महिलाओं और पुरुषों के लिए एक स्वागत-योग्य नमूना कॉन्सेप्ट।",
    "Resistance and functional training help build strength and muscular endurance over time.":"प्रतिरोध और फंक्शनल ट्रेनिंग समय के साथ ताकत और मांसपेशी सहनशक्ति बढ़ाने में मदद करती है।",
    "Note: Fitness results vary by individual. Consult a qualified professional before starting any new training or nutrition program.":"नोट: फिटनेस के परिणाम हर व्यक्ति में अलग होते हैं। कोई भी नया ट्रेनिंग या पोषण प्रोग्राम शुरू करने से पहले किसी योग्य विशेषज्ञ से सलाह लें।",
    "Weight Training":"वेट ट्रेनिंग",
    "A sample resistance-training program focused on major muscle groups.":"मुख्य मांसपेशी समूहों पर केंद्रित एक नमूना प्रतिरोध-ट्रेनिंग प्रोग्राम।",
    "Fat Loss & Conditioning":"फैट लॉस और कंडीशनिंग",
    "Combine cardio, strength and sustainable activity habits for your goals.":"अपने लक्ष्यों के लिए कार्डियो, ताकत और टिकाऊ गतिविधि की आदतों को जोड़ें।",
    "All Levels":"सभी स्तर",
    "Muscle Building":"मांसपेशी निर्माण",
    "Progressive strength sessions with recovery and consistency in mind.":"रिकवरी और नियमितता पर ध्यान देते हुए प्रगतिशील ताकत सत्र।",
    "Cardio & Endurance":"कार्डियो और एंड्योरेंस",
    "Improve workout capacity with gradual cardio and conditioning sessions.":"धीरे-धीरे कार्डियो और कंडीशनिंग सत्रों से वर्कआउट क्षमता बढ़ाएं।",
    "Core & Flexibility":"कोर और लचीलापन",
    "Develop core stability, mobility and movement control.":"कोर स्थिरता, गतिशीलता और हरकत पर नियंत्रण विकसित करें।",
    "Personal Fitness Plan":"पर्सनल फिटनेस प्लान",
    "Ask the gym team about a routine matched to your individual goals.":"अपने व्यक्तिगत लक्ष्यों के अनुरूप रूटीन के लिए जिम टीम से पूछें।",
    "By Consultation":"परामर्श से",
    "Sample demo membership fees are shown below for website testing. Confirm and replace all prices before publishing.":"वेबसाइट टेस्टिंग के लिए नीचे नमूना/डेमो मेंबरशिप फीस दिखाई गई हैं। प्रकाशित करने से पहले सभी कीमतों की पुष्टि करें और बदलें।",
    "Monthly Starter":"मंथली स्टार्टर",
    "1 Month • Sample Price":"1 महीना • नमूना कीमत",
    "Gym access as per schedule":"शेड्यूल के अनुसार जिम एक्सेस",
    "Basic workout orientation":"बेसिक वर्कआउट ओरिएंटेशन",
    "Beginner routine guidance":"शुरुआती रूटीन मार्गदर्शन",
    "Member support":"मेंबर सपोर्ट",
    "Quarterly Fitness":"क्वार्टरली फिटनेस",
    "3 Months • Sample Price":"3 महीने • नमूना कीमत",
    "≈ ₹833/month":"≈ ₹833/महीना",
    "Three-month membership concept":"तीन महीने की मेंबरशिप अवधारणा",
    "Workout routine guidance":"वर्कआउट रूटीन मार्गदर्शन",
    "Progress review discussion":"प्रगति समीक्षा चर्चा",
    "Great for building consistency":"नियमितता बनाने के लिए बढ़िया",
    "Annual Strength":"वार्षिक ताकत",
    "12 Months • Sample Price":"12 महीने • नमूना कीमत",
    "≈ ₹667/month":"≈ ₹667/महीना",
    "Save 33%":"33% बचाएं",
    "Annual membership concept":"वार्षिक मेंबरशिप अवधारणा",
    "Long-term fitness planning":"लंबे समय की फिटनेस प्लानिंग",
    "Routine review guidance":"रूटीन समीक्षा मार्गदर्शन",
    "Best for consistent training":"नियमित ट्रेनिंग के लिए सर्वोत्तम",
    "Strength Coach":"स्ट्रेंथ कोच",
    "Sample trainer profile. Replace with the actual trainer name, photo and qualifications.":"नमूना ट्रेनर प्रोफाइल। असली ट्रेनर का नाम, फोटो और योग्यता डालें।",
    "Cardio Coach":"कार्डियो कोच",
    "Cardio & Conditioning":"कार्डियो और कंडीशनिंग",
    "Fitness Guide":"फिटनेस गाइड",
    "Beginner Fitness":"शुरुआती फिटनेस",
    "Wellness Coach":"वेलनेस कोच",
    "Mobility & Core":"गतिशीलता और कोर",
    "Illustrative sample gym visuals are embedded in this demo. Replace them with actual gym photos before publishing.":"इस डेमो में उदाहरण के तौर पर जिम की विज़ुअल्स हैं। प्रकाशित करने से पहले असली जिम की फोटो लगाएं।",
    "Train together":"साथ मिलकर ट्रेन करें",
    "Cardio zone":"कार्डियो ज़ोन",
    "Core & flexibility":"कोर और लचीलापन",
    "Functional training":"फंक्शनल ट्रेनिंग",
    "Muscle building":"मांसपेशी निर्माण",
    "Fat-loss goals":"फैट-लॉस लक्ष्य",
    "Guided training":"मार्गदर्शित ट्रेनिंग",
    "Rules & Guidelines":"नियम और दिशा-निर्देश",
    "Warm up before starting your workout and cool down after training.":"वर्कआउट शुरू करने से पहले वार्म-अप करें और ट्रेनिंग के बाद कूल-डाउन करें।",
    "Wipe down benches and equipment after use.":"इस्तेमाल के बाद बेंच और उपकरण पोंछें।",
    "Return dumbbells, plates and accessories to their proper place.":"डंबल, प्लेट और अन्य सामान को उनकी सही जगह पर रखें।",
    "Use equipment responsibly and ask for help if you are unsure.":"उपकरणों का ज़िम्मेदारी से उपयोग करें, और संदेह होने पर मदद लें।",
    "Wear suitable workout clothing and clean training shoes.":"उचित वर्कआउट कपड़े और साफ़ ट्रेनिंग जूते पहनें।",
    "Respect every member and maintain a friendly environment.":"हर मेंबर का सम्मान करें और दोस्ताना माहौल बनाए रखें।",
    "Stay hydrated and take appropriate rest breaks.":"पानी पीते रहें और उचित आराम लें।",
    "Stop exercising if you feel unwell, dizzy or experience pain.":"अगर आपको बीमार, चक्कर या दर्द महसूस हो तो व्यायाम रोक दें।",
    "Enter your height and weight to get a general BMI estimate. This is informational, not a medical diagnosis.":"सामान्य BMI अनुमान के लिए अपनी लंबाई और वज़न डालें। यह केवल जानकारी के लिए है, चिकित्सकीय निदान नहीं।",
    "Free calorie & macro calculator and a sample weekly workout plan. These are general estimates — your trainer can fine-tune them for you.":"फ्री कैलोरी और मैक्रो कैलकुलेटर तथा नमूना साप्ताहिक वर्कआउट प्लान। ये सामान्य अनुमान हैं — आपका ट्रेनर इन्हें आपके लिए बेहतर कर सकता है।",
    "🔥 Calorie & Macros":"🔥 कैलोरी और मैक्रो",
    "🗓️ Workout Planner":"🗓️ वर्कआउट प्लानर",
    "Generate My Plan":"मेरा प्लान बनाएं",
    "I would like":"मैं चाहूंगा/चाहूंगी",
    "Closed":"बंद",
    "Monthly Starter (₹999)":"मंथली स्टार्टर (₹999)",
    "Quarterly Fitness (₹2,499)":"क्वार्टरली फिटनेस (₹2,499)",
    "Annual Strength (₹7,999)":"वार्षिक ताकत (₹7,999)",
    "Please enter your message.":"कृपया अपना संदेश लिखें।",
    "Yes. This demo website presents the gym as a unisex fitness space. Confirm access and available facilities directly with the gym.":"हां। यह डेमो वेबसाइट जिम को एक यूनिसेक्स फिटनेस स्पेस के रूप में दिखाती है। एक्सेस और उपलब्ध सुविधाओं की पुष्टि सीधे जिम से करें।",
    "Are these membership prices final?":"क्या ये मेंबरशिप कीमतें अंतिम हैं?",
    "No. The prices shown are sample/demo prices only. Replace them with your actual membership fees before publishing.":"नहीं। दिखाई गई कीमतें केवल नमूना/डेमो कीमतें हैं। प्रकाशित करने से पहले इन्हें अपनी असली फीस से बदलें।",
    "Can beginners join?":"क्या शुरुआती लोग जुड़ सकते हैं?",
    "The sample programs include beginner-friendly options. Ask the gym team about an appropriate starting routine.":"नमूना प्रोग्राम में शुरुआती-अनुकूल विकल्प शामिल हैं। सही शुरुआती रूटीन के लिए जिम टीम से पूछें।",
    "Do you provide personal training?":"क्या आप पर्सनल ट्रेनिंग देते हैं?",
    "This demo lists personal fitness guidance as a program. Confirm trainer availability and charges with the gym.":"यह डेमो पर्सनल फिटनेस मार्गदर्शन को एक प्रोग्राम के रूप में दिखाता है। ट्रेनर की उपलब्धता और शुल्क जिम से पक्का करें।",
    "What should I bring?":"मुझे क्या लाना चाहिए?",
    "Comfortable sportswear, suitable shoes and drinking water are a good starting point. Ask the gym about any additional requirements.":"आरामदायक स्पोर्ट्सवियर, अच्छे जूते और पीने का पानी एक अच्छी शुरुआत है। किसी अतिरिक्त ज़रूरत के बारे में जिम से पूछें।",
    "How can I book a visit?":"विज़िट कैसे बुक करें?",
    "Use the enquiry form on this page. Your enquiry is saved securely to our system.":"इस पेज पर पूछताछ फॉर्म का उपयोग करें। आपकी पूछताछ सुरक्षित रूप से हमारे सिस्टम में सेव हो जाएगी।",
    "“Send on WhatsApp” opens WhatsApp with your message ready for the gym. “Save Enquiry” sends your details securely to the gym.":"“व्हाट्सऐप पर भेजें” दबाने पर आपका संदेश तैयार होकर व्हाट्सऐप में खुलेगा। “पूछताछ सेव करें” आपकी जानकारी सुरक्षित रूप से जिम को भेजता है।",
    "Pick a day and time inside the gym's opening hours. Your request opens in WhatsApp so the gym team can confirm it with you.":"जिम के खुलने के समय के भीतर कोई दिन और समय चुनें। आपका अनुरोध व्हाट्सऐप में खुलेगा ताकि जिम टीम आपसे उसकी पुष्टि कर सके।",
    "Tap play to watch the workout preview right here on the page. Official Force Fitness footage can be added in one line (see the CONFIG block in the script).":"इसी पेज पर वर्कआउट की झलक देखने के लिए प्ले दबाएं। आधिकारिक Force Fitness वीडियो जल्द जोड़ा जाएगा।",
    "FORCE FITNESS POINT – Train Hard. Stay Strong. Live Healthy!":"FORCE FITNESS POINT – कड़ी मेहनत करें। मज़बूत रहें। स्वस्थ जिएं!",
    "FORCE FITNESS POINT · Your Goal. Your Dedication. Our Guidance. Train Hard. Stay Strong. Live Healthy!":"FORCE FITNESS POINT · आपका लक्ष्य। आपका समर्पण। हमारा मार्गदर्शन। कड़ी मेहनत करें। मज़बूत रहें। स्वस्थ जिएं!",
    "Strength & Functional Zone":"ताकत और फंक्शनल ज़ोन",
    "Dedicated Olympic lifting platforms, turf sled track, and air-conditioned cardio studio.":"समर्पित ओलंपिक लिफ्टिंग प्लेटफॉर्म, टर्फ स्लेड ट्रैक और एयर-कंडीशन्ड कार्डियो स्टूडियो।",
    "A welcoming unisex fitness space for women and men — modern equipment, certified trainers, and flexible morning & evening batches in Nagpur.":"महिलाओं और पुरुषों के लिए एक स्वागतयोग्य यूनिसेक्स फिटनेस स्पेस — आधुनिक उपकरण, प्रमाणित ट्रेनर, और नागपुर में लचीले सुबह व शाम के बैच।",
  };
  const HI_PATTERNS = [
    [/^Closed\s*·?\s*opens tomorrow\s*(.*)$/i, 'बंद है · कल $1 पर खुलेगा'],
    [/^Closed now\s*·?\s*opens\s*(.*)$/i, 'अभी बंद है · $1 पर खुलेगा'],
    [/^Open now\s*·?\s*closes\s*(.*)$/i, 'अभी खुला है · $1 पर बंद होगा'],
    [/^Monday to Saturday:\s*(.+?)\.\s*Sunday:\s*(.+?)\.?$/i, (m, a, b) => `सोमवार से शनिवार: ${hiTime(a)}। रविवार: ${hiTime(b)}।`]
  ];
  function hiTime(t) { return String(t).replace(/Closed/gi, 'बंद').replace(/\bAM\b/gi, 'सुबह').replace(/\bPM\b/gi, 'शाम'); }
  const root = document.documentElement;
  const saved = new WeakMap();
  const skipIn = '#loginPage,script,style,#visMsg,#formMsg,#ntfCompose,#ntfDetail';

  function translate(text, lang) {
    if (lang !== 'hi') return text;
    if (HI[text]) return HI[text];
    for (const [re, rep] of HI_PATTERNS) { if (re.test(text)) return text.replace(re, rep); }
    return text;
  }
  function applyLang(lang) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) { const p = n.parentElement; return (!p || p.closest(skipIn)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(node => {
      if (!saved.has(node)) saved.set(node, node.nodeValue);
      const original = saved.get(node);
      const key = original.trim();
      if (!key) return;
      const lead = original.match(/^\s*/)[0], trail = original.match(/\s*$/)[0];
      node.nodeValue = lang === 'hi' ? lead + translate(key, 'hi') + trail : original;
    });
    root.setAttribute('lang', lang === 'hi' ? 'hi' : 'en');
    document.getElementById('langFloat').textContent = lang === 'hi' ? 'English' : 'हिन्दी';
    fixContrast();
  }

  // ---- Day / Night ----
  function applyTheme(t) {
    const light = t === 'light';
    root.setAttribute('data-theme', light ? 'light' : 'dark');
    const btn = document.getElementById('themeBtn');
    btn.setAttribute('aria-checked', String(light));
    btn.textContent = light ? '🌙 Night mode' : '☀️ Day mode';
    fixContrast();
  }
  window.__ffApplyTheme = (t) => applyTheme(t === 'light' ? 'light' : 'dark');
  window.__ffApplyLang = (l) => applyLang(l === 'hi' ? 'hi' : 'en');
  window.__ffReapplyLangIfNeeded = () => { if (root.getAttribute('lang') === 'hi') applyLang('hi'); };
  document.getElementById('themeBtn').addEventListener('click', () => {
    window.__ffUserToggledTheme = true;
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });
  document.getElementById('langFloat').addEventListener('click', () => {
    window.__ffUserToggledLang = true;
    applyLang(root.getAttribute('lang') === 'hi' ? 'en' : 'hi');
  });

  // ---- Day-mode contrast guard: fixes only text that is hard to read on its background ----
  const fixed = new Map();
  function parseC(c) { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }
  function lumC(r, g, b) { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
  function effBg(el) {
    let e = el;
    while (e && e !== root) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;   // photo / gradient buttons: leave alone
      const c = parseC(cs.backgroundColor);
      if (c && c[3] > 0.6) return c;
      e = e.parentElement;
    }
    return [255, 255, 255, 1];
  }
  function restoreFix() {
    fixed.forEach((orig, el) => { if (orig) el.style.color = orig; else el.style.removeProperty('color'); });
    fixed.clear();
  }
  function fixContrast() {
    restoreFix();
    if (root.getAttribute('data-theme') !== 'light') return;
    document.querySelectorAll('body *').forEach(el => {
      if (el.closest('#home,#loginPage,script,style,svg,.btn,.btn-primary,.btn-ghost,.lang-float,.theme-float')) return;
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1);
      if (!own) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const fg = parseC(cs.color); if (!fg) return;
      const bg = effBg(el); if (!bg) return;
      const L1 = lumC(fg[0], fg[1], fg[2]), L2 = lumC(bg[0], bg[1], bg[2]);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      if (ratio >= 3) return;
      let next;
      if (L2 > 0.5) next = L1 > 0.35 ? '#111827' : '#b91c1c';   // light background: dark text / deep accent
      else next = '#f5f5f5';                                       // dark background: light text
      fixed.set(el, el.style.color || '');
      el.style.setProperty('color', next, 'important');
    });
  }
  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (root.getAttribute('data-theme') === 'light') fixContrast(); }, 200);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  // ---- initialize UI preferences in-memory; Supabase web_settings overrides via __ffApplyTheme / __ffApplyLang ----
  applyTheme('dark');
  applyLang('en');
});

