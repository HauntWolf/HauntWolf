const boot=document.getElementById('boot'),bootSkip=document.getElementById('bootSkip');
    const bootStage=document.getElementById('bootStage'),bootPercent=document.getElementById('bootPercent');
    const bootAssetProgress=document.getElementById('bootAssetProgress'),bootAssetTrack=document.getElementById('bootAssetTrack'),bootAssetNotice=document.getElementById('bootAssetNotice');
    const bootReducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bootSectors=[
      {id:'roster',name:'PERSONNEL',title:'PERSONNEL // ACTIVE ROSTER',brief:'Lima operator aktif. Pilih kartu personel untuk membuka profil, spesialisasi, dan data callsign.'},
      {id:'intel',name:'INTELLIGENCE',title:'FIVE SEPARATE CAMPAIGNS',brief:'Pilih satu dari lima arsip cerita. Peta hanya menampilkan node kampanye aktif, dengan mode 2D/3D, geser, zoom, dan tabel bab di sampingnya.'},
      {id:'surveillance',name:'SURVEILLANCE',title:'SURVEILLANCE // SENSOR FEEDS',brief:'Tiga panel visualisasi ISR simulasi. Semua feed dan koordinat adalah elemen fiksi, bukan data sensor aktual.'},
      {id:'mission',name:'MISSION LOG',title:'MISSION LOG // FIVE ARCHIVES',brief:'Pilih kampanye untuk melihat tabel misinya, buka tiap bab, dan lanjutkan kronologi tanpa mencampur cerita lain.'},
      {id:'doctrine',name:'DOSSIER',title:'DOSSIER // READ-ONLY ARCHIVE',brief:'Buka berkas unit dan gunakan indeks di dalamnya untuk berpindah di antara tujuh topik dossier.'}
    ];
    const bootBriefTitle=document.getElementById('bootBriefTitle'),bootBriefText=document.getElementById('bootBriefText');
    const bootSectorButtons=[...document.querySelectorAll('[data-boot-destination]')];
    let bootSelectedSector=bootSectors[0];
    let bootFinished=false;
    let startOperatorRenders=()=>{};
    document.documentElement.classList.add('boot-active');
    document.body.classList.add('boot-active');
    document.querySelector('.shell').inert=true;
    const counterIntel=document.getElementById('counterIntel'),counterToggle=document.getElementById('counterToggle');
    const navToggle=document.getElementById('navToggle'),primaryNav=document.getElementById('primaryNav');
    counterIntel.inert=true;
    navToggle.addEventListener('click',()=>{
      const isOpen=navToggle.getAttribute('aria-expanded')==='true';
      navToggle.setAttribute('aria-expanded',String(!isOpen));
      navToggle.setAttribute('aria-label',isOpen?'Buka navigasi':'Tutup navigasi');
      primaryNav.classList.toggle('is-open',!isOpen);
    });
    primaryNav.addEventListener('click',event=>{
      if(event.target.closest('a')){
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded','false');
        navToggle.setAttribute('aria-label','Buka navigasi');
      }
    });
    bootSectorButtons.forEach(button=>button.addEventListener('click',()=>{
      bootSelectedSector=bootSectors.find(sector=>sector.id===button.dataset.bootDestination);
      if(!bootSelectedSector)throw new Error(`Unknown briefing sector: ${button.dataset.bootDestination}`);
      bootSectorButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      bootBriefTitle.textContent=bootSelectedSector.title;
      bootBriefText.textContent=bootSelectedSector.brief;
      bootSkip.textContent=`OPEN ${bootSelectedSector.name} →`;
    }));
    function finishBoot(destination=bootSelectedSector.id,focusDestination=true){
      if(bootFinished)return;
      bootFinished=true;boot.classList.add('done');
      document.documentElement.classList.remove('boot-active');
      document.body.classList.remove('boot-active');
      document.querySelector('.shell').inert=false;counterIntel.inert=false;
      startOperatorRenders();
      setTimeout(()=>{
        boot.hidden=true;
        if(!focusDestination)return;
        const target=document.getElementById(destination);
        if(!target)throw new Error(`Boot destination not found: ${destination}`);
        target.focus({preventScroll:true});
        target.scrollIntoView({behavior:bootReducedMotion?'auto':'smooth',block:'start'});
      },focusDestination?850:0);
    }
    bootSkip.addEventListener('click',()=>finishBoot());
    boot.addEventListener('keydown',event=>{if(event.key==='Escape')finishBoot()});
    const bootAssets=[
      {src:'assets/Haunt Wolf Emblem.png',name:'UNIT EMBLEM'},
      {src:'assets/Rain-Soaked Special Ops Helipad.png',name:'ENTRY VISUAL'},
      {src:'assets/Ragged Night-Vision Operative.png',name:'PERSONNEL FEED'},
      {src:'assets/Urban Satellite Recon.jpg',name:'ISR FEED'},
      {src:'assets/campaign-rotterdam.jpg',name:'ROTTERDAM PHOTO'},
      {src:'assets/campaign-sarajevo.jpg',name:'SARAJEVO PHOTO'},
      {src:'assets/campaign-constanta.jpg',name:'CONSTANTA PHOTO'},
      {src:'assets/campaign-istanbul.jpg',name:'ISTANBUL PHOTO'},
      {src:'assets/campaign-trieste.jpg',name:'TRIESTE PHOTO'},
      {src:'assets/campaign-brussels.jpg',name:'BRUSSELS PHOTO'},
      {src:'assets/mission-moscow.jpg',name:'CLEAN HOUSE MOSCOW PHOTO'},
      {src:'assets/mission-sochi.jpg',name:'RED HUNT SOCHI PHOTO'},
      {src:'assets/campaign-red-hunt-moscow.jpg',name:'RED HUNT MOSCOW PHOTO'},
      {src:'assets/campaign-red-hunt-st-petersburg.jpg',name:'RED HUNT ST PETERSBURG PHOTO'},
      {src:'assets/mission-baghdad.jpg',name:'DESERT VEIL BAGHDAD PHOTO'},
      {src:'assets/mission-aceh.jpg',name:'EL LOBO ACEH PHOTO'},
      {src:'assets/mission-merauke.jpg',name:'EL LOBO SOUTH PAPUA PHOTO'},
      {src:'assets/mission-jakarta.jpg',name:'EL LOBO JAKARTA PHOTO'}
    ];
    let bootAssetsChecked=0,bootAssetsReady=0;
    const bootAssetFailures=[];
    function updateBootAssets(success,name){
      bootAssetsChecked++;
      if(success)bootAssetsReady++;else bootAssetFailures.push(name);
      const progress=bootAssetsChecked/bootAssets.length;
      bootAssetProgress.setAttribute('aria-valuenow',String(bootAssetsChecked));
      bootAssetTrack.style.width=`${progress*100}%`;
      bootPercent.value=`${bootAssetsReady} / ${bootAssets.length}`;
      if(bootAssetsChecked===bootAssets.length){
        bootStage.textContent=bootAssetFailures.length?`CHECK COMPLETE // ${bootAssetFailures.length} ISSUE(S)`:'ALL CORE ASSETS READY';
        bootAssetNotice.textContent=bootAssetFailures.length
          ?`UNAVAILABLE: ${bootAssetFailures.join(', ')}. YOU CAN STILL ENTER.`
          :'CORE VISUALS READY // YOU CAN ENTER ANYTIME.';
        bootAssetNotice.classList.toggle('has-errors',bootAssetFailures.length>0);
      }else{
        bootStage.textContent=`CHECKING // ${bootAssetsChecked} OF ${bootAssets.length}`;
        bootAssetNotice.textContent=`${bootAssetsReady} OF ${bootAssets.length} CORE VISUALS READY.`;
      }
    }
    bootAssets.forEach(asset=>{
      const image=new Image();
      let settled=false;
      const settle=success=>{
        if(settled)return;
        settled=true;
        updateBootAssets(success,asset.name);
      };
      image.onload=()=>settle(true);
      image.onerror=()=>settle(false);
      image.src=asset.src;
      if(image.complete)settle(image.naturalWidth>0);
    });
    let counterUserToggled=false,counterAutoCollapsed=false;
    function setCounterCollapsed(collapsed){
      counterIntel.classList.toggle('collapsed',collapsed);
      counterIntel.classList.toggle('expanded',!collapsed);
      counterToggle.setAttribute('aria-expanded',String(!collapsed));
      counterToggle.textContent=collapsed?'SHOW +':'HIDE −';
    }
    if(matchMedia('(max-width:600px)').matches)setCounterCollapsed(true);
    counterToggle.addEventListener('click',()=>{
      counterUserToggled=true;counterAutoCollapsed=false;
      setCounterCollapsed(!counterIntel.classList.contains('collapsed'));
    });
    if('IntersectionObserver' in window){
      const campaignCounterObserver=new IntersectionObserver(([entry])=>{
        if(counterUserToggled)return;
        if(entry.isIntersecting&&!counterIntel.classList.contains('collapsed')){
          counterAutoCollapsed=true;setCounterCollapsed(true);
        }else if(!entry.isIntersecting&&counterAutoCollapsed){
          counterAutoCollapsed=false;setCounterCollapsed(false);
        }
      },{threshold:.15});
      campaignCounterObserver.observe(document.getElementById('intel'));
    }
    const counterSectors=['MEMBER STATE 01 // NORTH SECTOR','MEMBER STATE 02 // EAST SECTOR','MEMBER STATE 03 // CENTRAL ARCHIVE','MEMBER STATE 04 // WEST SECTOR'];
    const counterActions=[
      {action:'PERSONNEL ARCHIVE SEARCH',result:'NO MATCH'},
      {action:'IDENTITY CROSS-REFERENCE',result:'RECORD SEALED'},
      {action:'SIGNAL PATTERN SEARCH',result:'UNRESOLVED'},
      {action:'RESTRICTED ACCESS ATTEMPT',result:'BLOCKED // SIMULATED'}
    ];
    const counterSector=document.getElementById('counterSector'),counterAction=document.getElementById('counterAction'),counterResult=document.getElementById('counterResult'),counterEvents=document.getElementById('counterEvents');
    let counterAttempt=0;
    function refreshCounterIntel(){
      const sectorIndex=counterAttempt%counterSectors.length,activity=counterActions[counterAttempt%counterActions.length];
      counterSector.textContent=counterSectors[sectorIndex];
      counterAction.textContent=activity.action;
      counterResult.textContent=activity.result;
      const events=[
        ['LAST TRACE',`${String(counterAttempt+1).padStart(2,'0')} // SEALED`],
        ['IDENTITY INDEX','NO RECORD FOUND']
      ];
      counterEvents.replaceChildren(...events.map(([label,value])=>{
        const row=document.createElement('p'),key=document.createElement('span'),result=document.createElement('b');
        key.textContent=label;result.textContent=value;row.append(key,result);return row;
      }));
      counterAttempt++;
    }
    refreshCounterIntel();
    setInterval(()=>{if(!document.hidden)refreshCounterIntel()},3600);
    function utc(){if(!document.hidden)document.getElementById('clock').textContent=new Date().toISOString().slice(11,19)+' Z'}utc();setInterval(utc,1000);
    const scrollProgress=document.getElementById('scrollProgress'),navLinks=[...document.querySelectorAll('header nav a[href^="#"]')];
    const navSections=navLinks.map(link=>document.getElementById(link.getAttribute('href').slice(1))).filter(Boolean);
    let scrollUiScheduled=false;
    function refreshScrollUI(){
      const scrollRange=document.documentElement.scrollHeight-window.innerHeight;
      scrollProgress.style.transform=`scaleX(${scrollRange>0?Math.min(1,window.scrollY/scrollRange):0})`;
      const activeSection=navSections.reduce((active,section)=>{
        const top=section.getBoundingClientRect().top;
        return top<=window.innerHeight*.28&&(!active||top>active.getBoundingClientRect().top)?section:active;
      },null);
      navLinks.forEach(link=>{
        if(activeSection&&link.getAttribute('href')==='#'+activeSection.id)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
      scrollUiScheduled=false;
    }
    function scheduleScrollUI(){if(scrollUiScheduled)return;scrollUiScheduled=true;requestAnimationFrame(refreshScrollUI)}
    window.addEventListener('scroll',scheduleScrollUI,{passive:true});window.addEventListener('resize',scheduleScrollUI);scheduleScrollUI();
    const modal=document.getElementById('modal'),close=document.getElementById('close');
    const modalCard=modal.querySelector('.modal-card');
    let modalReturnFocus=null;
    modal.inert=true;
    function openOperatorModal(card){
      modalReturnFocus=card;
      document.getElementById('modalName').textContent=card.dataset.name;
      document.getElementById('modalRank').textContent=card.dataset.rank;
      document.getElementById('modalSpecialist').textContent=card.dataset.specialist;
      document.getElementById('modalRole').textContent=card.dataset.role;
      document.getElementById('modalOrigin').textContent=card.dataset.origin;
      document.getElementById('modalStatus').textContent=card.dataset.status;
      const bio=document.getElementById('modalBio');
      bio.textContent=card.dataset.bio||'';
      bio.hidden=!card.dataset.bio;
      const img=document.getElementById('modalImg');img.src=card.dataset.img||card.querySelector('img')?.src||'assets/Ragged Night-Vision Operative.png';modal.classList.add('open');
      modal.inert=false;modal.setAttribute('aria-hidden','false');
      requestAnimationFrame(()=>close.focus({preventScroll:true}));
    }
    function closeOperatorModal(){
      if(!modal.classList.contains('open'))return;
      modal.classList.remove('open');modal.inert=true;modal.setAttribute('aria-hidden','true');
      if(modalReturnFocus instanceof HTMLElement)modalReturnFocus.focus({preventScroll:true});
    }
    document.querySelectorAll('.operator').forEach(card=>{
      card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-haspopup','dialog');
      card.setAttribute('aria-label',`Open personnel file for ${card.dataset.name}`);
      card.addEventListener('click',()=>openOperatorModal(card));
      card.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();openOperatorModal(card)}
      });
    });
    const operatorCards=[...document.querySelectorAll('.operator')];
    operatorCards.forEach(card=>{
      card.classList.add('render-pending');
      const sweep=document.createElement('i');sweep.className='operator-render-sweep';sweep.setAttribute('aria-hidden','true');card.prepend(sweep);
      card.querySelector('img').addEventListener('animationend',event=>{
        if(event.animationName!=='operatorRender')return;
        card.classList.remove('rendering','render-pending');card.classList.add('rendered');
      });
    });
    let operatorRenderStarted=false;
    startOperatorRenders=()=>{
      if(operatorRenderStarted)return;
      operatorRenderStarted=true;
      if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const operatorRenderObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
          if(!entry.isIntersecting)return;
          const card=entry.target;
          if(card.classList.contains('rendered')||card.classList.contains('rendering'))return;
          card.classList.remove('render-pending');card.classList.add('rendering');operatorRenderObserver.unobserve(card);
        }),{threshold:.18,rootMargin:'0px 0px -8% 0px'});
        operatorCards.forEach(card=>operatorRenderObserver.observe(card));
      }else operatorCards.forEach(card=>card.classList.add('rendered'));
    };
    const binaryStreams=[...document.querySelectorAll('.feed-code code')];
    function refreshBinaryStreams(){binaryStreams.forEach(stream=>{let bits='';for(let i=0;i<36;i++)bits+=Math.random()<.5?'0':'1';stream.textContent=bits})}
    refreshBinaryStreams();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden)refreshBinaryStreams()},420);
    const globeCanvas=document.getElementById('globeCanvas');
    const globeContext=globeCanvas.getContext('2d');
    if(!globeContext)throw new Error('Canvas 2D context is unavailable.');
    const globeRendererCanvas=document.getElementById('globeRenderer');
    const globePanel=document.getElementById('globePanel');
    const globeRouteParams=new URLSearchParams(location.search);
    const globeFocusMode=globeRouteParams.get('view')==='globe';
    const skipBootBriefing=globeRouteParams.get('skipbrief')==='1';
    let globeGL=globeRendererCanvas.getContext('webgl',{alpha:true,antialias:true});
    const globeReducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const globePlayButton=document.getElementById('globePlay');
    const globeLeftButton=document.getElementById('globeLeft');
    const globeRightButton=document.getElementById('globeRight');
    const globeSpeedInput=document.getElementById('globeSpeed');
    const globeSpeedValue=document.getElementById('globeSpeedValue');
    const globeZoomIn=document.getElementById('globeZoomIn'),globeZoomOut=document.getElementById('globeZoomOut');
    const globeModeButton=document.getElementById('globeMode');
    const globeProjectionLabel=document.getElementById('globeProjectionLabel');
    let globePlaying=!globeReducedMotion&&!globeFocusMode,globeRotationDirection=1,globeSpeed=1,globeRotation=0,lastGlobeFrameTime=null;
    let globeMode='3d',globeZoom=1,globePanX=0,globePanY=0,globeDragState=null,globeDragMoved=false;
    let globeLibrary=null,globeLibraryHoverTarget=null,globeLibraryPointer={x:0,y:0},globeMissionFlightToken=0;
    let hoveredGlobeCountry=null,globeCountryHitSphere=null;
    let globeMinAltitude=.000011;
    const globeMaximumZoom=150000;
    const globeImageryTileUrl=(x,y,level)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${level}/${y}/${x}`;
    function configureGlobeCountryHitTesting(isOnline=navigator.onLine){
      if(!globeLibrary)return;
      const scene=globeLibrary.scene&&globeLibrary.scene();
      if(!scene)return;
      scene.traverse(object=>{
        if(object.isMesh&&object.geometry&&object.geometry.type==='SphereGeometry'&&object.parent&&object.parent.__globeObjType==='globe'){
          globeCountryHitSphere=object;
        }
      });
      if(!globeCountryHitSphere)return;
      globeCountryHitSphere.visible=true;
      const material=globeCountryHitSphere.material;
      material.transparent=isOnline;
      material.opacity=isOnline?0:1;
      material.colorWrite=!isOnline;
      material.depthWrite=!isOnline;
      material.needsUpdate=true;
    }
    function refreshGlobeTileViewport(){
      const controls=globeLibrary&&globeLibrary.controls&&globeLibrary.controls();
      if(controls)controls.dispatchEvent({type:'change'});
    }
    function configureGlobeDetailZoom(){
      if(!globeLibrary)return;
      const camera=globeLibrary.camera&&globeLibrary.camera();
      const controls=globeLibrary.controls&&globeLibrary.controls();
      if(camera&&controls){
        if(globeFocusMode){
          controls.enablePan=true;
          controls.screenSpacePanning=true;
          controls.minPolarAngle=0;
          controls.maxPolarAngle=Math.PI;
        }
        const radius=controls.minDistance-Math.max(.001,1.1*camera.near);
        camera.near=.001;
        camera.updateProjectionMatrix();
        controls.minDistance=radius+Math.max(.001,1.1*camera.near);
        globeMinAltitude=controls.minDistance/radius-1;
      }
      configureGlobeCountryHitTesting(navigator.onLine);
      refreshGlobeTileViewport();
    }
    function setGlobeImageryAvailability(isOnline){
      if(!globeLibrary)return;
      globeLibrary.globeTileEngineUrl(isOnline?globeImageryTileUrl:null);
      configureGlobeCountryHitTesting(isOnline);
      refreshGlobeTileViewport();
      globeProjectionLabel.textContent=globeMode!=='3d'
        ?'2D EQUIRECTANGULAR MAP'
        :isOnline?'3D // SATELLITE DETAIL ON ZOOM':'3D // OFFLINE TEXTURE';
    }
    function syncGlobeLibraryControls(){
      if(!globeLibrary)return;
      const controls=globeLibrary.controls&&globeLibrary.controls();
      if(!controls)return;
      controls.autoRotate=globePlaying;
      controls.autoRotateSpeed=globeSpeed*globeRotationDirection;
      controls.enablePan=true;
      controls.enableRotate=true;
      controls.enableZoom=true;
    }
    function updateGlobePlaybackControl(){
      globePlayButton.textContent=globePlaying?'Ⅱ':'▶';
      globePlayButton.setAttribute('aria-pressed',String(globePlaying));
      globePlayButton.setAttribute('aria-label',globePlaying?'Jeda globe':'Putar globe');
      globePlayButton.title=globePlaying?'Jeda globe':'Putar globe';
      globeLeftButton.classList.toggle('active',globeRotationDirection<0);
      globeRightButton.classList.toggle('active',globeRotationDirection>0);
      syncGlobeLibraryControls();
    }
    globePlayButton.addEventListener('click',()=>{
      globePlaying=!globePlaying;
      updateGlobePlaybackControl();
      scheduleGlobeDraw();
    });
    globeLeftButton.addEventListener('click',()=>{
      globeMissionFlightToken++;
      globeRotationDirection=-1;
      if(globeLibrary&&globeMode==='3d'){
        const view=globeLibrary.pointOfView();
        globeLibrary.pointOfView({lat:view.lat,lng:view.lng-20,altitude:view.altitude},350);
        refreshGlobeTileViewport();
      }else if(!globePlaying)globeRotation-=Math.PI/12;
      updateGlobePlaybackControl();
      scheduleGlobeDraw();
    });
    globeRightButton.addEventListener('click',()=>{
      globeMissionFlightToken++;
      globeRotationDirection=1;
      if(globeLibrary&&globeMode==='3d'){
        const view=globeLibrary.pointOfView();
        globeLibrary.pointOfView({lat:view.lat,lng:view.lng+20,altitude:view.altitude},350);
        refreshGlobeTileViewport();
      }else if(!globePlaying)globeRotation+=Math.PI/12;
      updateGlobePlaybackControl();
      scheduleGlobeDraw();
    });
    globeSpeedInput.addEventListener('input',()=>{
      globeSpeed=Number(globeSpeedInput.value);
      globeSpeedValue.value=`${globeSpeed.toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}×`;
      globeSpeedValue.textContent=globeSpeedValue.value;
      syncGlobeLibraryControls();
    });
    function setGlobeZoom(value){
      globeMissionFlightToken++;
      globeZoom=Math.max(.65,Math.min(globeMaximumZoom,value));
      globeCanvas.setAttribute('aria-valuetext',`${globeZoom.toFixed(1)}x zoom`);
      if(globeLibrary&&globeMode==='3d'){
        const currentView=globeLibrary.pointOfView();
        const focusTarget=globeTargets[0];
        const viewLat=Number.isFinite(currentView.lat)?currentView.lat:focusTarget&&focusTarget.lat;
        const viewLng=Number.isFinite(currentView.lng)?currentView.lng:focusTarget&&focusTarget.lon;
        globeLibrary.pointOfView({
          lat:viewLat,
          lng:viewLng,
          altitude:Math.max(globeMinAltitude,2.05/globeZoom)
        },120);
        refreshGlobeTileViewport();
      }
      scheduleGlobeDraw();
    }
    globeZoomIn.addEventListener('click',()=>setGlobeZoom(globeZoom*1.45));
    globeZoomOut.addEventListener('click',()=>setGlobeZoom(globeZoom/1.45));
    globeModeButton.addEventListener('click',()=>{
      globeMissionFlightToken++;
      globeMode=globeMode==='3d'?'2d':'3d';
      globeModeButton.textContent=globeMode==='3d'?'3D':'2D';
      globeModeButton.setAttribute('aria-label',`Ganti ke tampilan peta ${globeMode==='3d'?'2D':'3D'}`);
      globeProjectionLabel.textContent=globeMode==='3d'
        ?(navigator.onLine?'3D // SATELLITE DETAIL ON ZOOM':'3D // OFFLINE TEXTURE')
        :'2D EQUIRECTANGULAR MAP';
      globeRendererCanvas.hidden=globeMode==='2d'||!globeGL;
      globePanel.classList.toggle('globe-map-2d',globeMode==='2d');
      if(globeViz)globeViz.hidden=globeMode!=='3d'||!globeLibrary;
      globeCanvas.style.visibility=globeMode==='3d'&&globeLibrary?'hidden':'visible';
      globeRendererCanvas.hidden=globeMode!=='3d'||globeLibrary!==null;
      if(globeLibrary&&globeMode==='3d'){
        globePanel.classList.add('globe-library-active');
        globeLibrary.width(globePanel.clientWidth).height(globePanel.clientHeight);
        const view=globeLibrary.pointOfView();
        globeLibrary.pointOfView({...view,altitude:Math.max(globeMinAltitude,2.05/globeZoom)},300);
        refreshGlobeTileViewport();
      }else{
        globePanel.classList.remove('globe-library-active');
      }
      if(globeMode==='2d')drawGlobe(performance.now());
    });
    updateGlobePlaybackControl();
    const campaignMissions=[
      {id:'dead-freight',chapter:1,title:'DEAD FREIGHT',city:'rotterdam',location:'ROTTERDAM, THE NETHERLANDS',time:'02:40 AM',phase:'INVESTIGATION',status:'FRAGMENT RECOVERED',personnel:'VARKO · UK · ZQ',brief:'Sebuah laporan anonim mengarahkan Haunt Wolf ke Northbridge Maritime Solutions, perusahaan logistik fiktif yang terkait dengan hilangnya auditor Daniel Kreutz. Di lokasi yang telah ditinggalkan, tim menemukan laptop rusak dan rekaman: “Volkov is alive. Rotterdam is only the beginning.”'},
      {id:'cold-harbour',chapter:2,title:'COLD HARBOUR',city:'rotterdam',location:'ROTTERDAM, THE NETHERLANDS',time:'11:20 PM',phase:'INTELLIGENCE',status:'VESPER LINK VERIFIED',personnel:'VARKO · UK · PANTHER · ZQ',brief:'Arsip Aegis Meridian menghubungkan perusahaan keamanan fiktif itu dengan Vesper Syndicate. Daniel ternyata auditor internalnya; sebuah fragmen Black Veil menyebut Adrian Volkov dan pengawas keuangan Mikhail Soren. Pesan dari Bosnia memastikan Daniel masih hidup.'},
      {id:'no-mans-witness',chapter:3,title:'NO MAN’S WITNESS',city:'sarajevo',location:'SARAJEVO, BOSNIA AND HERZEGOVINA',time:'06:15 AM',phase:'WITNESS EXTRACTION',status:'WITNESS SECURED',personnel:'UK · D OCTOPUS · DANIEL KREUTZ',brief:'Daniel mengungkap bahwa Vesper memalsukan dokumen dan laporan keamanan untuk merusak kepercayaan antarnegara. Saat pemindahan saksi terganggu, D Octopus memastikan Daniel mendapat perawatan. Sebelum kehilangan kesadaran, Daniel menyebut satu nama: Elena Markovic.'},
      {id:'the-hollow-city',chapter:4,title:'THE HOLLOW CITY',city:'sarajevo',location:'SARAJEVO, BOSNIA AND HERZEGOVINA',time:'09:30 PM',phase:'COUNTERINTELLIGENCE',status:'GREY REGISTER RECOVERED',personnel:'VARKO · UK · ZQ',brief:'Jejak Elena mengarah pada THE GREY REGISTER: tujuh belas nama analis, konsultan, dan penghubung pemerintahan yang terkait dengan Vesper. Nama Elena justru terhapus dari arsip. Panggilan anonim memperingatkan Varko bahwa tim sedang mencari orang yang salah—dan mengarahkan kecurigaan ke intelijen mereka sendiri.'},
      {id:'black-current',chapter:5,title:'BLACK CURRENT',city:'constanta',location:'CONSTANȚA, ROMANIA',time:'04:50 AM',phase:'DISCOVERY',status:'FALSE HORIZON EXPOSED',personnel:'VARKO · PANTHER · D OCTOPUS · ZQ',brief:'Catatan Baltic Crown Logistics menyatukan tiga perusahaan cangkang fiktif di bawah satu jaringan. Arsip mengungkap FALSE HORIZON: rencana memalsukan ancaman lintas batas untuk memicu krisis diplomatik dan kontrak keamanan darurat. Foto lama membuktikan Volkov telah merancangnya selama bertahun-tahun.'},
      {id:'ghost-protocol',chapter:6,title:'GHOST PROTOCOL',city:'istanbul',location:'ISTANBUL, TÜRKIYE',time:'10:45 PM',phase:'ESPIONAGE',status:'SOURCE CONTACTED',personnel:'UK · ELENA MARKOVIC',brief:'Elena mengakui pernah bekerja untuk Volkov, lalu memahami bahwa sistem yang diklaim mencegah perang justru dipakai untuk menciptakan konflik. Ia menunjuk Soren dan arsip keuangan di Trieste, Dragunov sebagai pengawas keamanan, serta pertemuan Volkov di Brussels. Elena meminta bukti disalurkan melalui jalur independen.'},
      {id:'false-flag',chapter:7,title:'FALSE FLAG',city:'istanbul',location:'ISTANBUL, TÜRKIYE',time:'03:20 AM',phase:'BETRAYAL',status:'DECEPTION CONTAINED',personnel:'VARKO · UK · PANTHER · ZQ',brief:'Klaim sabotase di kawasan Laut Hitam menyebar sebelum bukti terverifikasi. ZQ menemukan rekaman yang dimanipulasi dan tim menyadari FALSE HORIZON telah dimulai. Elena menghilang setelah meninggalkan arsip yang mengungkap kebocoran informasi dari beberapa institusi; jejak transaksi mengarah ke Trieste.'},
      {id:'the-last-ledger',chapter:8,title:'THE LAST LEDGER',city:'trieste',location:'TRIESTE, ITALY',time:'07:00 PM',phase:'INVESTIGATION',status:'FINANCIAL ARCHIVE SECURED',personnel:'VARKO · MIKHAIL SOREN · ZQ',brief:'Mikhail Soren bersedia menjadi saksi dengan syarat bukti diverifikasi dan perlindungan ditempuh lewat jalur independen. THE LAST LEDGER menghubungkan perusahaan cangkang, pembayaran ilegal, dan laporan keamanan yang dimanipulasi. Berkas terakhir mengonfirmasi fase final Black Veil di Brussels.'},
      {id:'broken-crown',chapter:9,title:'BROKEN CROWN',city:'brussels',location:'BRUSSELS, BELGIUM',time:'08:15 PM',phase:'FINAL OPERATION',status:'DRAGUNOV DETAINED',personnel:'VARKO · UK · PANTHER · D OCTOPUS · ZQ',brief:'Menjelang konferensi keamanan internasional, Haunt Wolf memverifikasi kesaksian dan menjaga salinan arsip agar tak dapat dihapus sepihak. Viktor Dragunov ditahan setelah jaringan pengamannya runtuh, tetapi Volkov meninggalkan konferensi dan bergerak menuju lokasi terakhir.'},
      {id:'no-witnesses',chapter:10,title:'NO WITNESSES',city:'brussels',location:'BRUSSELS, BELGIUM',time:'11:55 PM',phase:'CAMPAIGN FINALE',status:'VOLKOV DETAINED',personnel:'VARKO · ELENA · MIKHAIL · ZQ',brief:'Volkov mencoba menyalahkan Soren dan Dragunov serta menghapus arsip utama, tetapi salinan independen telah diamankan. Varko menangkap Volkov dan FALSE HORIZON digagalkan sebelum memicu eskalasi. Vesper diselidiki—namun tiga kontak tak dikenal dan pencipta pertama Black Veil masih menjadi misteri.'}
    ];
    const blackVeilTargets=[
      {id:'rotterdam',name:'ROTTERDAM',country:'THE NETHERLANDS',lat:51.9244,lon:4.4777,location:'ROTTERDAM, THE NETHERLANDS',image:'assets/campaign-rotterdam.jpg',credit:'SkywalkerPL // CC BY 3.0',source:'https://commons.wikimedia.org/wiki/File:Maasvlakte_at_night.jpg'},
      {id:'sarajevo',name:'SARAJEVO',country:'BOSNIA AND HERZEGOVINA',lat:43.8563,lon:18.4131,location:'SARAJEVO, BOSNIA AND HERZEGOVINA',image:'assets/campaign-sarajevo.jpg',credit:'Adnan Mahmutovic (Felky) // CC BY 4.0',source:'https://commons.wikimedia.org/wiki/File:Sarajevo_Panorama_2022.jpg'},
      {id:'constanta',name:'CONSTANȚA',country:'ROMANIA',lat:44.1598,lon:28.6348,location:'CONSTANȚA, ROMANIA',image:'assets/campaign-constanta.jpg',credit:'U.S. Navy / MC1 Sean Spratt // PUBLIC DOMAIN',source:'https://commons.wikimedia.org/wiki/File:Constanta-romania-may-2017-port-0012.jpg'},
      {id:'istanbul',name:'ISTANBUL',country:'TÜRKIYE',lat:41.0082,lon:28.9784,location:'ISTANBUL, TÜRKIYE',image:'assets/campaign-istanbul.jpg',credit:'Andrey Filippov // CC BY 2.0',source:'https://commons.wikimedia.org/wiki/File:Bosphorus_Bridge_at_night.jpg'},
      {id:'trieste',name:'TRIESTE',country:'ITALY',lat:45.6495,lon:13.7768,location:'TRIESTE, ITALY',image:'assets/campaign-trieste.jpg',credit:'Andrzej Otrębski // CC BY-SA 4.0',source:'https://commons.wikimedia.org/wiki/File:Trieste_port_01.jpg'},
      {id:'brussels',name:'BRUSSELS',country:'BELGIUM',lat:50.8503,lon:4.3517,location:'BRUSSELS, BELGIUM',image:'assets/campaign-brussels.jpg',credit:'DimiTalen // CC0',source:'https://commons.wikimedia.org/wiki/File:Night_skyline_above_Rue_de_la_Fourche,_Brussels,_2013.jpg'}
    ].map(location=>{
      const missions=campaignMissions.filter(mission=>mission.city===location.id);
      if(!missions.length)throw new Error(`Campaign location has no chapters: ${location.id}`);
      return{
        ...location,
        missions,
        link:missions.map(mission=>String(mission.chapter).padStart(2,'0')).join('—'),
        mission:missions.map(mission=>mission.title).join(' / '),
        status:`${missions.length} CHAPTER${missions.length===1?'':'S'}`,
        brief:missions[0].brief
      };
    });
    const legacyTargets=[
      {id:'moscow-clean-house',name:'MOSCOW',country:'RUSSIA',lat:55.7558,lon:37.6173,location:'MOSCOW, RUSSIA',image:'assets/mission-moscow.jpg',credit:'Vyacheslav Argenberg // CC BY 4.0',source:'https://commons.wikimedia.org/wiki/File:Moscow,_Aerial_view_over_Moscow,_Russia.jpg'},
      {id:'sochi',name:'SOCHI',country:'RUSSIA',lat:43.6028,lon:39.7342,location:'SOCHI, RUSSIA',image:'assets/mission-sochi.jpg',credit:'ASTER / NASA // PUBLIC DOMAIN',source:'https://commons.wikimedia.org/wiki/File:Sochi_Olympic_Park_ASTER_image.jpg'},
      {id:'moscow-red-hunt',name:'MOSCOW',country:'RUSSIA',lat:55.7558,lon:37.6173,location:'MOSCOW, RUSSIA',image:'assets/campaign-red-hunt-moscow.jpg',credit:'Andrey Filippov // CC BY 2.0',source:'https://commons.wikimedia.org/wiki/File:Moscow,_Evolution_Tower_at_night_(45726959834).jpg'},
      {id:'st-petersburg',name:'SAINT PETERSBURG',country:'RUSSIA',lat:59.9311,lon:30.3609,location:'SAINT PETERSBURG, RUSSIA',image:'assets/campaign-red-hunt-st-petersburg.jpg',credit:'Güldem Üstün // CC BY 2.0',source:'https://commons.wikimedia.org/wiki/File:Russia_(St.Petersburg)_Great_view_of_city_landmarks_from_the_Neva_River_(37003427996).jpg'},
      {id:'baghdad',name:'BAGHDAD',country:'IRAQ',lat:33.3152,lon:44.3661,location:'BAGHDAD, IRAQ',image:'assets/mission-baghdad.jpg',credit:'Author unknown // PUBLIC DOMAIN',source:'https://commons.wikimedia.org/wiki/File:Aerial_image_showing_flood_in_Baghdad,_1954.jpg'},
      {id:'aceh',name:'ACEH',country:'INDONESIA',lat:5.5483,lon:95.3238,location:'ACEH, INDONESIA',image:'assets/mission-aceh.jpg',credit:'Arto Marttinen // CC0',source:'https://commons.wikimedia.org/wiki/File:Banda_Aceh,_Indonesia_-_view.jpg'},
      {id:'south-papua',name:'SOUTH PAPUA',country:'INDONESIA',lat:-8.4932,lon:140.4018,location:'SOUTH PAPUA, INDONESIA',image:'assets/mission-merauke.jpg',credit:'Nyanardsan / local government sources // PUBLIC DOMAIN',source:'https://commons.wikimedia.org/wiki/File:Merauke_skyline.jpg'},
      {id:'jakarta',name:'JAKARTA',country:'INDONESIA',lat:-6.2088,lon:106.8456,location:'JAKARTA, INDONESIA',image:'assets/mission-jakarta.jpg',credit:'Jakartadunia // CC BY-SA 4.0',source:'https://commons.wikimedia.org/wiki/File:Jakarta,_Capital_City_of_Indonesia.jpg'}
    ];
    const legacyCampaigns=[
      {id:'clean-house',title:'OPERATION: CLEAN HOUSE',classification:'CLASSIFIED OPERATION // RUSSIA · MOSCOW REGION',outcome:'SUCCESS // GENERAL LEON RESCUED · MAKAROV AT LARGE',summary:'Haunt Wolf dan Task Force 141 menyelamatkan Jenderal Leon dari jaringan Vladimir Makarov. Leon selamat, tetapi Makarov melarikan diri dan tetap menjadi target aktif.',network:'MAKAROV // AT LARGE',chapters:[
        {id:'general-leon',title:'GENERAL LEON',city:'moscow-clean-house',phase:'MOSCOW REGION // HOSTAGE RESCUE',status:'GENERAL LEON RESCUED',personnel:'VARKO · TASK FORCE 141 · UK · PANTHER · D OCTOPUS · ZQ',brief:'Intel internasional mengungkap penculikan Jenderal Leon, seorang perwira dengan pengetahuan strategis tentang hubungan perusahaan keamanan swasta dan jaringan kriminal. Haunt Wolf berkoordinasi dengan Task Force 141; Varko memimpin integrasi, UK dan ZQ memeriksa informasi, sementara Panther dan D Octopus membantu menjaga operasi tetap aman bagi warga sipil. Leon ditemukan dalam kondisi lemah dan dievakuasi untuk mendapat perawatan. Ia mengungkap penculiknya, Vladimir Makarov, juga mengincar dokumen yang dapat menghubungkan pejabat dengan jaringan kriminal. Prioritas penyelamatan berhasil, tetapi Makarov lolos sebelum dapat ditangkap. Operasi menjadi awal kerja sama Haunt Wolf dan Task Force 141.'}
      ],files:[['RECOVERED','JENDERAL LEON','Diselamatkan dan mendapat bantuan medis.'],['OUTSTANDING','VLADIMIR MAKAROV','Melarikan diri; target intelijen tetap aktif.'],['SECURED','DOKUMEN JARINGAN','Bukti hubungan kriminal diamankan setelah ekstraksi.']]},
      {id:'red-hunt',title:'OPERATION: RED HUNT',classification:'INTERNATIONAL COUNTER-CRIME // RUSSIA',outcome:'SUCCESS // TARGET ELIMINATED · NETWORK DISRUPTED',summary:'Haunt Wolf dan satuan regional RED BEAR membongkar jaringan mafia lintas negara. Pengejaran membawa tim melewati Sochi, Moskow, dan Saint Petersburg.',network:'MAFIA NETWORK // DISRUPTED',chapters:[
        {id:'red-bear-pursuit',title:'RED BEAR PURSUIT',city:'sochi',phase:'SOCHI // JOINT PURSUIT',status:'TARGET TRACKED',personnel:'VARKO · RED BEAR · UK · PANTHER · D OCTOPUS · ZQ',brief:'Tak lama setelah CLEAN HOUSE, Haunt Wolf mendapat dukungan unit fiktif RED BEAR untuk mengejar figur mafia yang mengendalikan perdagangan ilegal, pemerasan, dan pencucian uang. UK menghubungkan identitas target, sementara ZQ memeriksa jejak transaksi dan perusahaan perantara. Pengejaran di Sochi menunjukkan jaringan kriminal bergerak melintasi kota dan memakai bisnis legal sebagai kedok. Target kembali lolos dari pengawasan; setelah evaluasi, mandat cerita berubah menjadi penghentian ancaman. Jaringan pendukungnya terpecah dan dokumen keuangan disimpan sebagai bukti.'},
        {id:'red-hunt-moscow',title:'THE MOSCOW CONNECTION',city:'moscow-red-hunt',phase:'MOSCOW // FINANCIAL TRAIL',status:'SHELL COMPANIES IDENTIFIED',personnel:'VARKO · RED BEAR · UK · ZQ',brief:'Penyelidikan gabungan di Moskow menghubungkan transaksi mafia dengan perusahaan perantara dan aset yang disamarkan. Bukti mengungkap jaringan internasional yang lebih luas dari seorang kriminal tunggal. Varko menyadari bahwa menghentikan pemimpin saja tidak otomatis menghapus sistem yang telah ia bangun.'},
        {id:'red-hunt-petersburg',title:'NORTHERN LEDGER',city:'st-petersburg',phase:'SAINT PETERSBURG // FINAL PURSUIT',status:'TARGET ELIMINATED',personnel:'VARKO · RED BEAR · PANTHER · D OCTOPUS · ZQ',brief:'Jejak terakhir membawa tim ke Saint Petersburg, tempat target sekali lagi lolos dari pengawasan sebelum keberadaannya dikonfirmasi. Setelah evaluasi mandat dan koordinasi bersama, ancaman dihentikan. Sejumlah orang terkait diamankan, bukti finansial diteruskan untuk penyelidikan, dan organisasi kehilangan kemampuan operasional utamanya.'}
      ],files:[['RECOVERED','FINANCIAL LEDGER','Catatan transaksi dan perusahaan perantara.'],['DISRUPTED','MAFIA NETWORK','Jaringan kriminal lintas negara kehilangan figur sentral.'],['PARTNER','RED BEAR','Satuan regional fiktif dalam operasi gabungan.']]},
      {id:'desert-veil',title:'OPERATION: DESERT VEIL',classification:'BLACK OPS // IRAQ · BAGHDAD / WESTERN IRAQ',outcome:'SUCCESS // AL-SAQR ELIMINATED · FEDERAL ARCHIVE SECURED',summary:'Haunt Wolf menyelidiki organisasi Tariq “Al-Saqr” Al-Mansoor dan mengamankan arsip federasi fiktif yang dicuri untuk mengganggu stabilitas regional.',network:'TARIQ AL-MANSOOR // NEUTRALIZED',chapters:[
        {id:'baghdad-archive',title:'THE FEDERAL ARCHIVE',city:'baghdad',phase:'BAGHDAD / WESTERN IRAQ // BLACK OPS',status:'ARCHIVE SECURED',personnel:'VARKO · UK · PANTHER · D OCTOPUS · ZQ',brief:'Intelijen menghubungkan Tariq “Al-Saqr” Al-Mansoor dengan organisasi ekstremis fiktif yang mengumpulkan dokumen sensitif milik negara federasi dalam cerita ini. Operasi BLACK OPS berfokus pada perlindungan arsip dan pemeriksaan sumber data ilegal. ZQ menelusuri data digital, UK mengidentifikasi jaringan Tariq, sedangkan Panther dan D Octopus mendukung keselamatan tim. Haunt Wolf menemukan bahwa salinan dokumen telah dipindahkan dan mungkin dibagikan ke pihak luar. Arsip yang menjadi sasaran berhasil diamankan atau dihapus sesuai mandat cerita; Tariq ditemukan dan dihentikan setelah perlawanan. Ancaman utama dinetralkan tanpa menyebutnya sebagai kejadian nyata.'}
      ],files:[['SECURED','FEDERAL ARCHIVE','Dokumen fiktif diamankan atau dihapus sesuai mandat cerita.'],['CLOSED','TARIQ “AL-SAQr” AL-MANSOOR','Pemimpin organisasi fiktif dihentikan.'],['CLASSIFIED','BLACK OPS REVIEW','Penyelidikan mengenai pencurian informasi dilanjutkan.']]},
      {id:'el-lobo',title:'OPERATION: EL LOBO',classification:'COUNTER-NARCOTICS // INDONESIA',outcome:'SUCCESS // ALEJANDRO SALAZAR ELIMINATED · NETWORK DISRUPTED',summary:'Penyelidikan tiga fase mengikuti jaringan fiktif Alejandro “El Lobo” Salazar dari Aceh ke Papua bagian selatan dan Jakarta, sembari mengungkap hubungan kartel dan Southern Liberation Front.',network:'EL LOBO CARTEL // DISRUPTED',chapters:[
        {id:'aceh-first-trace',title:'THE FIRST TRACE',city:'aceh',phase:'ACEH // INVESTIGATION',status:'DISTRIBUTION LINK FOUND',personnel:'VARKO · UK · PANTHER · D OCTOPUS · ZQ',brief:'Penyelidikan menemukan jalur distribusi ilegal fiktif dan sebuah gerbong barang yang menjadi petunjuk pertama jaringan Alejandro Salazar. Catatan yang ditemukan menghubungkan kartel dengan Southern Liberation Front (SLF), kelompok pemberontak fiktif yang mengejar akses persenjataan. Haunt Wolf membatasi kegiatannya pada koordinasi dengan otoritas berwenang dan perlindungan masyarakat.'},
        {id:'southern-front',title:'THE BROKEN ALLIANCE',city:'south-papua',phase:'SOUTH PAPUA // NETWORK REVEALED',status:'SLF LINK EXPOSED',personnel:'VARKO · UK · PANTHER · D OCTOPUS · ZQ',brief:'Jejak perusahaan fiktif dan ketidaksesuaian catatan transaksi mengungkap pertemuan kartel dengan Southern Liberation Front. Hubungan kedua pihak retak karena kepentingan yang berbeda, lalu berkembang menjadi insiden singkat. Varko memprioritaskan keselamatan warga. Bukti mengenai perdagangan ilegal dan hubungan senjata dikumpulkan; Alejandro meninggalkan wilayah itu menuju Jakarta.'},
        {id:'jakarta-final-wolf',title:'THE FINAL WOLF',city:'jakarta',phase:'JAKARTA // CAMPAIGN FINALE',status:'ALEJANDRO SALAZAR ELIMINATED',personnel:'VARKO · UK · PANTHER · D OCTOPUS · ZQ',brief:'Tahap akhir mengikuti Alejandro Salazar ke Jakarta setelah jalur distribusi di Aceh dan hubungannya dengan SLF di Papua terungkap. Haunt Wolf berkoordinasi dengan otoritas setempat. Arsip perusahaan menghubungkan Alejandro dengan jaringan penyelundupan dan penyamaran aset; pada akhir kampanye fiksi ini Alejandro “El Lobo” Salazar dieliminasi dan jaringan kartel terganggu.'}
      ],files:[['ACEH','THE FIRST TRACE','Petunjuk awal jalur distribusi fiktif.'],['SOUTH PAPUA','THE BROKEN ALLIANCE','Hubungan kartel dan SLF terungkap.'],['JAKARTA','THE FINAL WOLF','Pusat jaringan dan target utama ditemukan.'],['OUTCOME','ALEJANDRO SALAZAR','Jaringan kartel lintas wilayah terganggu.']]},
      {id:'black-veil',title:'OPERATION: BLACK VEIL',classification:'CLASSIFIED CAMPAIGN // FICTIONAL STORYWORLD · 2026',outcome:'FALSE HORIZON PREVENTED // VOLKOV DETAINED',summary:'Jejak Rotterdam membawa Haunt Wolf ke jaringan Vesper Syndicate, saksi yang hilang, dan rencana False Horizon—krisis palsu untuk memicu eskalasi internasional.',network:'VESPER SYNDICATE // DISMANTLED',chapters:campaignMissions.map(mission=>({...mission})),files:[
        {id:'FILE 001',title:'VESPER SYNDICATE',status:'RECOVERED',description:'Profil jaringan perusahaan bayangan, aliran keuangan ilegal, dan penghubung berpengaruh.'},
        {id:'FILE 002',title:'BLACK VEIL',status:'RECOVERED',description:'Dokumen rencana manipulasi informasi dan penciptaan konflik internasional.'},
        {id:'FILE 003',title:'THE GREY REGISTER',status:'RECOVERED',description:'Direktori tujuh belas individu yang terkait dengan jaringan informasi Vesper.'},
        {id:'FILE 004',title:'THE LAST LEDGER',status:'RECOVERED',description:'Catatan keuangan yang menghubungkan perusahaan cangkang dan pembayaran ilegal.'},
        {id:'FILE 005',title:'FALSE HORIZON',status:'PREVENTED',description:'Rencana krisis palsu yang digagalkan sebelum digunakan untuk memicu eskalasi.'},
        {id:'OUTCOME',title:'ADRIAN VOLKOV',status:'DETAINED // AWAITING TRIAL',description:'Mikhail Soren bekerja sama sebagai saksi; Daniel Kreutz selamat, sementara Elena Markovic menjadi saksi independen.'},
        {id:'OUTCOME',title:'VIKTOR DRAGUNOV',status:'DETAINED',description:'Ditahan setelah jaringan keamanan Vesper runtuh menjelang konferensi keamanan.'},
        {id:'OPEN THREAD',title:'THE BLACK VEIL AUTHOR',status:'UNKNOWN',description:'Pencipta pertama Black Veil dan tiga kontak anonim masih belum teridentifikasi.'}
      ]}
    ];
    const campaigns=legacyCampaigns.map(campaign=>{
      const chapters=campaign.chapters.map((chapter,index)=>({...chapter,chapter:index+1}));
      const nodes=(campaign.id==='black-veil'?blackVeilTargets:legacyTargets)
        .filter(node=>chapters.some(chapter=>chapter.city===node.id))
        .map(node=>{
          const missions=chapters.filter(chapter=>chapter.city===node.id);
          return{
            ...node,
            missions,
            link:node.link||missions.map(mission=>String(mission.chapter).padStart(2,'0')).join('—'),
            mission:node.mission||missions.map(mission=>mission.title).join(' / '),
            status:node.status||`${missions.length} CHAPTER${missions.length===1?'':'S'}`,
            brief:node.brief||missions[0].brief
          };
        });
      return{...campaign,chapters,nodes};
    });
    if(campaigns.length!==5||campaigns.some(campaign=>!campaign.nodes.length))throw new Error('Campaign archive data is incomplete.');
    const requestedCampaignId=globeRouteParams.get('campaign');
    let activeCampaign=campaigns.find(campaign=>campaign.id===requestedCampaignId)||campaigns.find(campaign=>campaign.id==='black-veil');
    let globeTargets=activeCampaign.nodes;
    let activeCampaignMissionIndex=-1;
    const globeViz=document.getElementById('globeViz');
    function buildLibraryArcs(nodes){
      return nodes.map((node,index)=>{
        if(index===nodes.length-1)return null;
        return{startLat:node.lat,startLng:node.lon,endLat:nodes[index+1].lat,endLng:nodes[index+1].lon,color:'#d9e3c9'};
      }).filter(Boolean);
    }
    function updateGlobeLibrary(){
      if(!globeLibrary)return;
      const points=globeTargets.map(node=>{
        const missions=node.missions||[];
        return{...node,lat:node.lat,lng:node.lon,mission:missions.map(mission=>mission.title).join(' / '),status:missions.map(mission=>mission.status).join(' // ')};
      });
      const markerPoints=[
        ...points.map(point=>({...point,markerLayer:'backing'})),
        ...points.map(point=>({...point,markerLayer:'core'}))
      ];
      globeLibrary
        .pointsData(markerPoints)
        .pointLat('lat')
        .pointLng('lng')
        .pointAltitude(point=>point.markerLayer==='backing'?.03:.032)
        .pointRadius(point=>point.markerLayer==='backing'?.24:.145)
        .pointResolution(16)
        .pointColor(point=>point.markerLayer==='backing'?'#080b08':point===globeLibraryHoverTarget?'#ffffff':'#d7f477')
        .pointLabel(()=>'')
        .onPointClick(point=>{
          const mission=(point.missions&&point.missions[0])||activeCampaign.chapters.find(chapter=>chapter.city===point.id);
          if(mission)openGlobeDataCore(findGlobeCountry(point.lon,point.lat),point,point.lon,point.lat,mission,globeViz);
        })
        .ringsData(points)
        .ringLat('lat')
        .ringLng('lng')
        .ringAltitude(.032)
        .ringColor(()=>'#d7f477')
        .ringMaxRadius(.95)
        .ringPropagationSpeed(1.2)
        .ringRepeatPeriod(1400)
        .pathsData(hoveredGlobeCountry?hoveredGlobeCountry.polygons.map(polygon=>polygon.ring):[])
        .pathPoints(points=>points)
        .pathPointLat(point=>point[1])
        .pathPointLng(point=>point[0])
        .pathPointAlt(.0035)
        .pathColor(()=>'#edffc8')
        .pathStroke(1.05)
        .pathResolution(.6)
        .pathTransitionDuration(0)
        .arcsData(buildLibraryArcs(globeTargets))
        .arcColor(()=>['rgba(205,218,188,.95)','rgba(205,218,188,.38)'])
        .arcAltitude(.18)
        .arcStroke(.22)
        .arcDashLength(.48)
        .arcDashGap(.22)
        .arcDashAnimateTime(2800)
        .width(globePanel.clientWidth)
        .height(globePanel.clientHeight);
      syncGlobeLibraryControls();
      const focusTarget=globeTargets[0];
      if(focusTarget)globeLibrary.pointOfView({lat:focusTarget.lat,lng:focusTarget.lon,altitude:activeCampaign.nodes.length===1?1.65:2.05},800);
      refreshGlobeTileViewport();
    }
    if(window.Globe&&globeViz){
      try{
        globeLibrary=window.Globe()(globeViz)
          .globeImageUrl('assets/earth-night.jpg')
          .bumpImageUrl('assets/earth-topology.png')
          .globeTileEngineMaxLevel(21)
          .globeTileEngineUrl(navigator.onLine?globeImageryTileUrl:null)
          .backgroundColor('rgba(0,0,0,0)')
          .showAtmosphere(true)
          .atmosphereColor('#b8c7a5')
          .atmosphereAltitude(.22)
          .enablePointerInteraction(true)
          .width(globePanel.clientWidth)
          .height(globePanel.clientHeight);
        const globeRenderer=globeLibrary.renderer&&globeLibrary.renderer();
        if(globeRenderer&&globeRenderer.setPixelRatio){
          globeRenderer.setPixelRatio(Math.min(3.5,Math.max(2,(window.devicePixelRatio||1)*2)));
        }
        const globeMaterial=globeLibrary.globeMaterial&&globeLibrary.globeMaterial();
        if(globeMaterial){
          globeMaterial.bumpScale=.82;
          globeMaterial.shininess=28;
          if(globeMaterial.specular&&globeMaterial.specular.set)globeMaterial.specular.set('#657b98');
          globeMaterial.needsUpdate=true;
        }
        configureGlobeCountryHitTesting();
        configureGlobeDetailZoom();
        globeLibrary.onZoom(({altitude})=>{
          if(!Number.isFinite(altitude))return;
          globeZoom=Math.max(.65,Math.min(globeMaximumZoom,2.05/altitude));
          globeCanvas.setAttribute('aria-valuetext',`${globeZoom.toFixed(1)}x zoom`);
        });
        globeLibrary.onPointHover(point=>{
          globeLibraryHoverTarget=point||null;
          globeLibrary.pointColor(target=>target.markerLayer==='backing'?'#080b08':target===globeLibraryHoverTarget?'#ffffff':'#d7f477');
          if(point)showMissionHover(point,globeLibraryPointer.x,globeLibraryPointer.y,true);
          else hideMissionHover();
        });
        globeViz.addEventListener('pointerdown',()=>{globeMissionFlightToken++},{passive:true});
        globeViz.addEventListener('pointermove',event=>{
          globeLibraryPointer={x:event.clientX,y:event.clientY};
          const bounds=globeViz.getBoundingClientRect();
          const coordinates=globeLibrary.toGlobeCoords(event.clientX-bounds.left,event.clientY-bounds.top);
          const country=coordinates?findGlobeCountry(coordinates.lng,coordinates.lat):null;
          setGlobeCountryOutline(country);
          if(!globeLibraryHoverTarget)setGlobeCountryLabel(country?`${country.name.toUpperCase()} // ${activeCampaign.title}`:`${activeCampaign.title.replace('OPERATION: ','')} // ${globeTargets.length} CITY NODE${globeTargets.length===1?'':'S'}`);
          if(globeLibraryHoverTarget)showMissionHover(globeLibraryHoverTarget,event.clientX,event.clientY,true);
        });
        globeViz.addEventListener('pointerleave',()=>{
          hideMissionHover();
          setGlobeCountryOutline(null);
          setGlobeCountryLabel(`${activeCampaign.title.replace('OPERATION: ','')} // ${globeTargets.length} CITY NODE${globeTargets.length===1?'':'S'}`);
        });
        window.addEventListener('online',()=>setGlobeImageryAvailability(true));
        window.addEventListener('offline',()=>setGlobeImageryAvailability(false));
        globeProjectionLabel.textContent=navigator.onLine
          ?'3D // SATELLITE DETAIL ON ZOOM'
          :'3D // OFFLINE TEXTURE';
        updateGlobeLibrary();
        globePanel.classList.add('globe-library-active');
        globeCanvas.style.visibility='hidden';
        globeRendererCanvas.hidden=true;
      }catch(error){
        console.error('Globe.gl unavailable; using interactive 2D/Canvas fallback.',error);
        globeLibrary=null;
        globeViz.hidden=true;
      }
    }
    const globeCountries=window.GLOBE_COUNTRIES;
    if(!Array.isArray(globeCountries)||globeCountries.length<200)throw new Error('Country boundary data failed to load.');
    const mapTextureCanvas=document.createElement('canvas');
    mapTextureCanvas.width=2048;mapTextureCanvas.height=1024;
    const mapTextureContext=mapTextureCanvas.getContext('2d');
    if(!mapTextureContext)throw new Error('Could not create the globe boundary texture.');
    mapTextureContext.clearRect(0,0,mapTextureCanvas.width,mapTextureCanvas.height);
    mapTextureContext.fillStyle='rgba(255,255,255,.16)';
    mapTextureContext.strokeStyle='rgba(255,255,255,.86)';
    mapTextureContext.lineWidth=1.5;
    globeCountries.forEach(country=>country.polygons.forEach(ring=>{
      let crossesDateLine=false;
      for(let index=1;index<ring.length;index++)if(Math.abs(ring[index][0]-ring[index-1][0])>180){crossesDateLine=true;break}
      if(Math.abs(ring[0][0]-ring[ring.length-1][0])>180)crossesDateLine=true;
      if(!crossesDateLine){
        mapTextureContext.beginPath();
        ring.forEach(([longitude,latitude],index)=>{
          const x=(longitude+180)/360*mapTextureCanvas.width,y=(90-latitude)/180*mapTextureCanvas.height;
          if(index===0)mapTextureContext.moveTo(x,y);else mapTextureContext.lineTo(x,y);
        });
        mapTextureContext.closePath();mapTextureContext.fill();
      }
      mapTextureContext.beginPath();
      let previous=null;
      ring.forEach(([longitude,latitude])=>{
        const x=(longitude+180)/360*mapTextureCanvas.width,y=(90-latitude)/180*mapTextureCanvas.height;
        if(previous&&Math.abs(longitude-previous[0])>180)mapTextureContext.moveTo(x,y);else if(previous)mapTextureContext.lineTo(x,y);else mapTextureContext.moveTo(x,y);
        previous=[longitude,latitude];
      });
      mapTextureContext.stroke();
    }));
    let fallbackMapPixels=null;
    let globeProgram,globePositionBuffer,globePositionLocation,globeMapLocation,globeRotationLocation,globeMapTexture;
    function compileGlobeShader(type,source){
      const shader=globeGL.createShader(type);
      if(!shader)throw new Error('Could not create a globe shader.');
      globeGL.shaderSource(shader,source);globeGL.compileShader(shader);
      if(!globeGL.getShaderParameter(shader,globeGL.COMPILE_STATUS))throw new Error(globeGL.getShaderInfoLog(shader)||'Globe shader compilation failed.');
      return shader;
    }
    if(globeGL){
      try{
        const globeVertexShader=compileGlobeShader(globeGL.VERTEX_SHADER,'attribute vec2 aPosition; varying vec2 vUv; void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.0,1.0);}');
        const globeFragmentShader=compileGlobeShader(globeGL.FRAGMENT_SHADER,'precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform float uRotation; void main(){vec2 p=(vUv*2.0-1.0)/.77;float distanceSquared=dot(p,p);if(distanceSquared>1.0){gl_FragColor=vec4(0.0);return;}float z=sqrt(max(0.0,1.0-distanceSquared));float cosine=cos(uRotation),sine=sin(uRotation);float worldX=p.x*cosine+z*sine;float worldZ=z*cosine-p.x*sine;float latitude=asin(clamp(p.y,-1.0,1.0));float longitude=atan(worldX,worldZ);vec2 uv=vec2(longitude/6.28318530718+.5,latitude/3.14159265359+.5);vec4 map=texture2D(uMap,uv);vec3 normal=normalize(vec3(p.x,p.y,z));vec3 light=normalize(vec3(-.35,.4,.85));float diffuse=max(dot(normal,light),0.0);float rim=pow(1.0-z,3.0);float shade=.012+diffuse*.075+map.a*.58+rim*.18;gl_FragColor=vec4(vec3(shade),1.0);}');
        globeProgram=globeGL.createProgram();
        if(!globeProgram)throw new Error('Could not create the globe rendering program.');
        globeGL.attachShader(globeProgram,globeVertexShader);globeGL.attachShader(globeProgram,globeFragmentShader);globeGL.linkProgram(globeProgram);
        if(!globeGL.getProgramParameter(globeProgram,globeGL.LINK_STATUS))throw new Error(globeGL.getProgramInfoLog(globeProgram)||'Globe rendering program failed to link.');
        globePositionBuffer=globeGL.createBuffer();
        if(!globePositionBuffer)throw new Error('Could not create the globe geometry buffer.');
        globeGL.bindBuffer(globeGL.ARRAY_BUFFER,globePositionBuffer);
        globeGL.bufferData(globeGL.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),globeGL.STATIC_DRAW);
        globePositionLocation=globeGL.getAttribLocation(globeProgram,'aPosition');
        globeMapLocation=globeGL.getUniformLocation(globeProgram,'uMap');
        globeRotationLocation=globeGL.getUniformLocation(globeProgram,'uRotation');
        if(globePositionLocation<0||globeMapLocation===null||globeRotationLocation===null)throw new Error('Globe shader inputs are unavailable.');
        globeMapTexture=globeGL.createTexture();
        if(!globeMapTexture)throw new Error('Could not create the globe map texture.');
        globeGL.bindTexture(globeGL.TEXTURE_2D,globeMapTexture);
        globeGL.pixelStorei(globeGL.UNPACK_FLIP_Y_WEBGL,true);
        globeGL.texParameteri(globeGL.TEXTURE_2D,globeGL.TEXTURE_WRAP_S,globeGL.REPEAT);
        globeGL.texParameteri(globeGL.TEXTURE_2D,globeGL.TEXTURE_WRAP_T,globeGL.CLAMP_TO_EDGE);
        globeGL.texParameteri(globeGL.TEXTURE_2D,globeGL.TEXTURE_MIN_FILTER,globeGL.LINEAR);
        globeGL.texParameteri(globeGL.TEXTURE_2D,globeGL.TEXTURE_MAG_FILTER,globeGL.LINEAR);
        globeGL.texImage2D(globeGL.TEXTURE_2D,0,globeGL.RGBA,globeGL.RGBA,globeGL.UNSIGNED_BYTE,mapTextureCanvas);
        globeGL.enable(globeGL.BLEND);globeGL.blendFunc(globeGL.SRC_ALPHA,globeGL.ONE_MINUS_SRC_ALPHA);
        globeGL.clearColor(0,0,0,0);
      }catch(error){
        console.error('WebGL globe unavailable; switching to interactive 2D fallback.',error);
        globeGL=null;
      }
    }
    if(!globeGL){
      globeRendererCanvas.hidden=true;
      globePanel.classList.add('globe-fallback');
      document.getElementById('globeCountryLabel').textContent='2D FALLBACK // INTERACTIVE';
    }
    const globeHitRegions=globeCountries.map(country=>({
      name:country.name,
      continent:country.continent,
      polygons:country.polygons.map(ring=>({
        ring,
        minLon:Math.min(...ring.map(point=>point[0])),
        maxLon:Math.max(...ring.map(point=>point[0])),
        minLat:Math.min(...ring.map(point=>point[1])),
        maxLat:Math.max(...ring.map(point=>point[1]))
      }))
    }));
    const globeCountryLabel=document.getElementById('globeCountryLabel');
    let currentGlobeRotation=0,currentGlobeRadius=0;
    function setGlobeCountryLabel(value){if(globeCountryLabel.textContent!==value)globeCountryLabel.textContent=value}
    function globeRingContains(longitude,latitude,ring){
      let inside=false;
      for(let index=0,previous=ring.length-1;index<ring.length;previous=index++){
        let currentLon=ring[index][0],previousLon=ring[previous][0];
        while(currentLon-longitude>180)currentLon-=360;
        while(currentLon-longitude< -180)currentLon+=360;
        while(previousLon-longitude>180)previousLon-=360;
        while(previousLon-longitude< -180)previousLon+=360;
        const currentLat=ring[index][1],previousLat=ring[previous][1];
        if((currentLat>latitude)!==(previousLat>latitude)&&longitude<(previousLon-currentLon)*(latitude-currentLat)/(previousLat-currentLat)+currentLon)inside=!inside;
      }
      return inside;
    }
    function findGlobeCountry(longitude,latitude){
      for(const country of globeHitRegions){
        for(const polygon of country.polygons){
          if(latitude<polygon.minLat||latitude>polygon.maxLat)continue;
          if(polygon.maxLon-polygon.minLon<180&&!([longitude,longitude+360,longitude-360].some(value=>value>=polygon.minLon&&value<=polygon.maxLon)))continue;
          if(globeRingContains(longitude,latitude,polygon.ring))return country;
        }
      }
      return null;
    }
    function setGlobeCountryOutline(country){
      if(!globeLibrary||country===hoveredGlobeCountry)return;
      hoveredGlobeCountry=country;
      globeLibrary.pathsData(country?country.polygons.map(polygon=>polygon.ring):[]);
    }
    const globeDataCore=document.getElementById('globeDataCore'),globeCoreClose=document.getElementById('globeCoreClose');
    const campaignList=document.getElementById('campaignList'),campaignArchiveList=document.getElementById('campaignArchiveList');
    const campaignTabs=document.getElementById('campaignTabs'),campaignArchivePicker=document.getElementById('campaignArchivePicker');
    const campaignArchiveLauncher=document.getElementById('campaignArchiveLauncher');
    const globeViewLauncher=document.getElementById('globeViewLauncher');
    const globeStoryToggle=document.getElementById('globeStoryToggle');
    const campaignStoryPanel=document.getElementById('mission');
    const globeFocusBack=document.getElementById('globeFocusBack');
    if(!campaignList||!campaignArchiveList||!campaignTabs||!campaignArchivePicker)throw new Error('Campaign archive interface is unavailable.');
    const campaignChapterButtons=[];
    function updateGlobeViewLink(){
      if(globeViewLauncher){
        const params=new URLSearchParams({view:'globe',campaign:activeCampaign.id});
        if(activeCampaignMissionIndex>=0)params.set('mission',String(activeCampaignMissionIndex+1));
        globeViewLauncher.href=`index.html?${params.toString()}#intel`;
      }
      if(globeFocusBack){
        const params=new URLSearchParams({skipbrief:'1',campaign:activeCampaign.id});
        if(activeCampaignMissionIndex>=0)params.set('mission',String(activeCampaignMissionIndex+1));
        globeFocusBack.href=`index.html?${params.toString()}#intel`;
      }
    }
    function renderCampaignArchive(){
      campaignList.replaceChildren();campaignArchiveList.replaceChildren();campaignTabs.replaceChildren();campaignChapterButtons.length=0;
      campaigns.forEach(campaign=>{
        const tab=document.createElement('button');
        tab.type='button';tab.className='campaign-tab';tab.id=`campaign-tab-${campaign.id}`;
        tab.setAttribute('role','tab');tab.setAttribute('aria-controls','campaignList');
        tab.setAttribute('aria-selected',String(campaign.id===activeCampaign.id));
        tab.tabIndex=campaign.id===activeCampaign.id?0:-1;
        const title=document.createElement('strong');title.textContent=campaign.title.replace('OPERATION: ','');
        const count=document.createElement('small');count.textContent=`${campaign.chapters.length} ${campaign.chapters.length===1?'MISSION':'MISSIONS'}`;
        tab.append(title,count);tab.addEventListener('click',()=>selectCampaign(campaign.id,tab));
        campaignTabs.appendChild(tab);
        const pickerButton=document.createElement('button');
        pickerButton.type='button';pickerButton.className='campaign-picker-entry';
        const pickerTitle=document.createElement('strong');pickerTitle.textContent=campaign.title;
        const pickerMeta=document.createElement('small');pickerMeta.textContent=`${campaign.nodes.length} CITY NODES // ${campaign.chapters.length} MISSIONS`;
        pickerButton.append(pickerTitle,pickerMeta);pickerButton.addEventListener('click',()=>{
          campaignArchivePicker.hidden=true;campaignArchiveLauncher.setAttribute('aria-expanded','false');
          selectCampaign(campaign.id,pickerButton);
        });
        campaignArchivePicker.appendChild(pickerButton);
      });
      campaignArchivePicker.hidden=true;
      campaignArchiveLauncher.setAttribute('aria-expanded','false');
      activeCampaign.chapters.forEach((mission,index)=>{
        const button=document.createElement('button');button.type='button';button.className='campaign-entry';
        button.setAttribute('aria-pressed','false');
        const chapter=document.createElement('span');chapter.className='campaign-entry-number';chapter.textContent=String(index+1).padStart(2,'0');
        const copy=document.createElement('span');copy.className='campaign-entry-copy';
        const title=document.createElement('strong');title.textContent=mission.title;
        const target=activeCampaign.nodes.find(node=>node.id===mission.city);
        const location=document.createElement('small');location.textContent=`${target?target.location:mission.location||'LOCATION CLASSIFIED'} // ${mission.phase||'OPERATION'}`;
        const status=document.createElement('em');status.textContent=mission.status;
        copy.append(title,location);button.append(chapter,copy,status);
        button.addEventListener('click',()=>openCampaignMission(index,button));
        campaignList.appendChild(button);campaignChapterButtons.push(button);
      });
      activeCampaign.files.forEach((file,index)=>{
        const [statusText,titleText,descriptionText]=Array.isArray(file)?file:[file.status,file.title,file.description];
        const entry=document.createElement('article');entry.className='campaign-file';
        const heading=document.createElement('div');heading.className='campaign-file-heading';
        const code=document.createElement('small');code.textContent=Array.isArray(file)?`FILE ${String(index+1).padStart(3,'0')}`:file.id;
        const status=document.createElement('b');status.textContent=statusText;
        const title=document.createElement('strong');title.textContent=titleText;
        const description=document.createElement('p');description.textContent=descriptionText;
        heading.append(code,status);entry.append(heading,title,description);campaignArchiveList.appendChild(entry);
      });
      document.querySelectorAll('.campaign-tab').forEach(button=>{
        const selected=button.id===`campaign-tab-${activeCampaign.id}`;
        button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;
      });
      document.getElementById('campaignStoryCount').textContent=`${activeCampaign.title} // ${activeCampaign.chapters.length} CHAPTER${activeCampaign.chapters.length===1?'':'S'}`;
      document.getElementById('campaignStoryClassification').textContent=activeCampaign.classification;
      document.getElementById('campaignStoryTitle').textContent=activeCampaign.title;
      document.getElementById('campaignStorySummary').textContent=activeCampaign.summary;
      document.getElementById('campaignStoryOutcome').textContent=activeCampaign.outcome;
      document.getElementById('campaignArchiveSummary').textContent=`RECOVERED INTELLIGENCE // ${String(activeCampaign.files.length).padStart(2,'0')} FILES`;
      document.getElementById('campaignNetworkTitle').textContent=activeCampaign.title;
      const campaignNetworkStatus=document.getElementById('campaignNetworkStatus');
      campaignNetworkStatus.replaceChildren();
      const networkStatusIcon=document.createElement('i');networkStatusIcon.setAttribute('aria-hidden','true');
      campaignNetworkStatus.append(networkStatusIcon,document.createTextNode(` ${activeCampaign.network}`));
      document.getElementById('campaignNetworkLeft').textContent=activeCampaign.classification.split('//')[0].trim();
      document.getElementById('campaignNetworkCenter').textContent=`${activeCampaign.nodes.length} CITY NODE${activeCampaign.nodes.length===1?'':'S'}`;
      document.getElementById('campaignNetworkRight').textContent='SEPARATE STORY ARCHIVE';
      document.getElementById('campaignMapTitle').textContent=`${activeCampaign.title} // CAMPAIGN MAP`;
      document.getElementById('campaignMapNodeCount').textContent=`LOCAL STORY DATA // ${String(activeCampaign.nodes.length).padStart(2,'0')} NODES`;
      setGlobeCountryLabel(`${activeCampaign.title.replace('OPERATION: ','')} // ${activeCampaign.nodes.length} CITY NODE${activeCampaign.nodes.length===1?'':'S'}`);
      globeCanvas.setAttribute('aria-label',`Peta interaktif ${activeCampaign.title}. Pilih node kampanye untuk membuka bab terkait. Tekan Enter atau Spasi untuk membuka node terdekat.`);
      updateGlobeViewLink();
      updateGlobeLibrary();
    }
    function selectCampaign(id,returnFocus=null){
      const campaign=campaigns.find(item=>item.id===id);
      if(!campaign)throw new Error(`Unknown campaign archive: ${id}`);
      globeMissionFlightToken++;
      activeCampaign=campaign;globeTargets=campaign.nodes;activeCampaignMissionIndex=-1;
      globePlaying=false;globeZoom=1;globePanX=0;globePanY=0;
      globeRotation=campaign.nodes[0].lon*Math.PI/180;currentGlobeRotation=globeRotation;
      campaignArchivePicker.hidden=true;campaignArchiveLauncher.setAttribute('aria-expanded','false');
      campaignList.setAttribute('aria-labelledby',`campaign-tab-${campaign.id}`);
      renderCampaignArchive();
      document.getElementById('campaignMapNodeCount').textContent=`LOCAL STORY DATA // ${String(campaign.nodes.length).padStart(2,'0')} NODES`;
      document.getElementById('globeCoreNavigation').hidden=true;
      setGlobeCountryLabel(`${campaign.title.replace('OPERATION: ','')} // ${campaign.nodes.length} CITY NODE${campaign.nodes.length===1?'':'S'}`);
      updateGlobePlaybackControl();scheduleGlobeDraw();
      updateGlobeLibrary();
      const activeTab=document.getElementById(`campaign-tab-${campaign.id}`);
      if(returnFocus instanceof HTMLElement&&activeTab)activeTab.focus({preventScroll:true});
    }
    campaignTabs.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      const tabs=[...campaignTabs.querySelectorAll('[role="tab"]')];
      const currentIndex=tabs.indexOf(document.activeElement);
      if(currentIndex<0)return;
      event.preventDefault();
      const nextIndex=event.key==='Home'?0:event.key==='End'?tabs.length-1:(currentIndex+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      selectCampaign(campaigns[nextIndex].id,tabs[nextIndex]);
    });
    campaignArchiveLauncher.addEventListener('click',()=>{
      const opening=campaignArchivePicker.hidden;
      campaignArchivePicker.hidden=!opening;
      campaignArchiveLauncher.setAttribute('aria-expanded',String(opening));
      if(opening)campaignArchivePicker.querySelector('.campaign-picker-entry')?.focus({preventScroll:true});
    });
    renderCampaignArchive();
    const globeCoreTitle=document.getElementById('globeCoreTitle');
    const globeCoreSubtitle=document.getElementById('globeCoreSubtitle');
    const globeCoreImage=document.getElementById('globeCoreImage');
    const globeCoreMedia=globeCoreImage.closest('.globe-core-media');
    const globeCoreAttributionWrap=document.getElementById('globeCoreAttributionWrap');
    const globeCoreAttribution=document.getElementById('globeCoreAttribution');
    const globeCoreNavigation=document.getElementById('globeCoreNavigation');
    const globeCoreChapterIndex=document.getElementById('globeCoreChapterIndex');
    const globeCorePrevious=document.getElementById('globeCorePrevious');
    const globeCoreNext=document.getElementById('globeCoreNext');
    let globeReturnFocus=globeCanvas;
    function projectGlobeTarget(target,cx,cy,radius){
      if(globeMode==='2d'){
        const bounds=globeCanvas.getBoundingClientRect();
        const scale=bounds.width/360*globeZoom;
        const longitudeDelta=((target.lon-currentGlobeRotation*180/Math.PI+540)%360)-180;
        return{x:cx+globePanX+longitudeDelta*scale,y:cy+globePanY-target.lat*scale,z:1};
      }
      const point=globeProject(globeVector(target.lat,target.lon,currentGlobeRotation),cx,cy,radius);
      return{x:point.x+globePanX,y:point.y+globePanY,z:point.z};
    }
    function globeCoordinatesAt(clientX,clientY){
      const bounds=globeCanvas.getBoundingClientRect(),width=bounds.width,height=bounds.height;
      if(!width||!height)return null;
      const localX=clientX-bounds.left-width/2-globePanX,localY=clientY-bounds.top-height/2-globePanY;
      let latitude,longitude;
      if(globeMode==='2d'){
        const scale=width/360*globeZoom;
        longitude=((localX/scale+currentGlobeRotation*180/Math.PI+540)%360)-180;
        latitude=Math.max(-90,Math.min(90,-localY/scale));
      }else{
        const radius=Math.min(width,height)*.385*globeZoom;
        const x=localX/radius,y=-localY/radius,depthSquared=1-x*x-y*y;
        if(depthSquared<0)return null;
        latitude=Math.asin(y)*180/Math.PI;
        longitude=((Math.atan2(x,Math.sqrt(depthSquared))+currentGlobeRotation)*180/Math.PI+540)%360-180;
      }
      return{latitude,longitude,country:findGlobeCountry(longitude,latitude)};
    }
    function nearestGlobeTarget(longitude,latitude){
      const lat=latitude*Math.PI/180,lon=longitude*Math.PI/180;
      let nearest=null,nearestAngle=Infinity;
      globeTargets.forEach(target=>{
        const targetLat=target.lat*Math.PI/180,targetLon=target.lon*Math.PI/180;
        const cosine=Math.sin(lat)*Math.sin(targetLat)+Math.cos(lat)*Math.cos(targetLat)*Math.cos(lon-targetLon);
        const angle=Math.acos(Math.max(-1,Math.min(1,cosine)));
        if(angle<nearestAngle){nearestAngle=angle;nearest=target}
      });
      return nearestAngle<.19?nearest:null;
    }
    function transitionGlobeToMission(target){
      if(!globeLibrary||globeMode!=='3d')return;
      const flightToken=++globeMissionFlightToken;
      const destination={lat:target.lat,lng:target.lon,altitude:1.45};
      const currentView=globeLibrary.pointOfView();
      const longitudeDelta=((target.lon-currentView.lng+540)%360)-180;
      const sameLocation=Math.abs(target.lat-currentView.lat)<.5&&Math.abs(longitudeDelta)<.5;
      if(globeReducedMotion||sameLocation){
        globeLibrary.pointOfView(destination,globeReducedMotion?0:750);
        refreshGlobeTileViewport();
        return;
      }
      const travelAltitude=Math.max(currentView.altitude,3.8);
      globeLibrary.pointOfView({altitude:travelAltitude},520);
      window.setTimeout(()=>{
        if(flightToken!==globeMissionFlightToken||globeMode!=='3d')return;
        globeLibrary.pointOfView({lat:target.lat,lng:target.lon,altitude:travelAltitude},850);
        refreshGlobeTileViewport();
        window.setTimeout(()=>{
          if(flightToken!==globeMissionFlightToken||globeMode!=='3d')return;
          globeLibrary.pointOfView(destination,780);
          refreshGlobeTileViewport();
        },880);
      },550);
    }
    function renderCampaignChapter(index){
      const mission=activeCampaign.chapters[index];
      const target=mission&&globeTargets.find(location=>location.id===mission.city);
      if(!mission||!target)throw new Error(`Campaign chapter or city node not found: ${index}`);
      activeCampaignMissionIndex=index;
      updateGlobeViewLink();
      globePlaying=false;updateGlobePlaybackControl();
      globeRotation=target.lon*Math.PI/180;currentGlobeRotation=globeRotation;
      if(globeLibrary&&globeMode==='3d'){
        globeZoom=2.05/1.45;
        globeCanvas.setAttribute('aria-valuetext',`${globeZoom.toFixed(1)}x zoom`);
        transitionGlobeToMission(target);
      }else{
        globePanX=0;globePanY=0;setGlobeZoom(1);
      }
      setGlobeCountryLabel(`${target.name} // ${activeCampaign.title}`);
      globeCoreTitle.textContent=mission.title;
      globeCoreSubtitle.textContent=`${target.location} // ${mission.phase} // ${mission.time||'OPERATION WINDOW // CLASSIFIED'}`;
      document.getElementById('globeCoreMatch').textContent=`${String(index+1).padStart(2,'0')} / ${activeCampaign.chapters.length}`;
      document.getElementById('globeCoreNode').textContent=target.name;
      document.getElementById('globeCoreStatus').textContent=mission.status;
      document.getElementById('globeCoreCast').textContent=mission.personnel||'HAUNT WOLF // CLASSIFIED';
      document.getElementById('globeCoreBriefLabel').textContent=`${activeCampaign.title} // FILE ${String(index+1).padStart(2,'0')} // ${mission.phase}`;
      document.getElementById('globeCoreBrief').textContent=mission.brief;
      document.getElementById('globeCoreCoords').textContent=`FICTIONAL STORY NODE // ${target.lat.toFixed(2)} / ${target.lon.toFixed(2)}`;
      globeCoreMedia.hidden=false;
      globeCoreImage.src=target.image;
      globeCoreImage.alt=`Open-licensed location photograph: ${target.location}`;
      globeCoreAttribution.href=target.source;
      globeCoreAttribution.textContent=target.credit;
      globeCoreAttributionWrap.hidden=false;
      globeCoreNavigation.hidden=false;
      globeCoreChapterIndex.textContent=`${String(index+1).padStart(2,'0')} / ${activeCampaign.chapters.length}`;
      campaignChapterButtons.forEach((button,buttonIndex)=>{
        const selected=buttonIndex===index;
        button.setAttribute('aria-pressed',String(selected));
        button.classList.toggle('is-active',selected);
      });
      scheduleGlobeDraw();
    }
    function openGlobeDataCore(country,target,longitude,latitude,mission=null,returnFocus=globeCanvas){
      if(mission){
        renderCampaignChapter(activeCampaign.chapters.indexOf(mission));
      }else{
        activeCampaignMissionIndex=-1;
        const displayCountry=target?target.country:country?country.name.toUpperCase():'OPEN OCEAN';
        const continent=country?country.continent.toUpperCase():'REGIONAL INDEX';
        globeCoreTitle.textContent=displayCountry;
        globeCoreSubtitle.textContent=`${target?target.location:continent} // ${continent} // REGIONAL ARCHIVE`;
        document.getElementById('globeCoreMatch').textContent='NO MATCH';
        document.getElementById('globeCoreNode').textContent=target?target.name:'--';
        document.getElementById('globeCoreStatus').textContent='NO CAMPAIGN FILE';
        document.getElementById('globeCoreCast').textContent='NO VERIFIED PERSONNEL';
        document.getElementById('globeCoreBriefLabel').textContent='REGIONAL INDEX // FICTIONAL ARCHIVE';
        document.getElementById('globeCoreBrief').textContent=`No ${activeCampaign.title} chapter is associated with this region. The globe uses local, fictional story data only.`;
        document.getElementById('globeCoreCoords').textContent=`REGIONAL INDEX // ${latitude.toFixed(2)} / ${longitude.toFixed(2)}`;
        globeCoreMedia.hidden=!target;
        globeCoreAttributionWrap.hidden=!target;
        if(target){
          globeCoreImage.src=target.image;
          globeCoreImage.alt=`Open-licensed location photograph: ${target.location}`;
          globeCoreAttribution.href=target.source;
          globeCoreAttribution.textContent=target.credit;
        }
        globeCoreNavigation.hidden=true;
        campaignChapterButtons.forEach(button=>{button.setAttribute('aria-pressed','false');button.classList.remove('is-active')});
      }
      globeReturnFocus=returnFocus;
      globeDataCore.inert=false;globeDataCore.setAttribute('aria-hidden','false');globeDataCore.classList.add('open');document.querySelector('.shell').inert=true;counterIntel.inert=true;
      requestAnimationFrame(()=>globeCoreClose.focus({preventScroll:true}));
    }
    function openCampaignMission(index,returnFocus=globeCanvas){
      const mission=activeCampaign.chapters[index];
      const target=mission&&globeTargets.find(location=>location.id===mission.city);
      if(!mission||!target)throw new Error(`Campaign chapter not found: ${index}`);
      openGlobeDataCore(findGlobeCountry(target.lon,target.lat),target,target.lon,target.lat,mission,returnFocus);
    }
    function showAdjacentCampaignMission(offset){
      if(activeCampaignMissionIndex<0)return;
      const nextIndex=(activeCampaignMissionIndex+offset+activeCampaign.chapters.length)%activeCampaign.chapters.length;
      renderCampaignChapter(nextIndex);
    }
    globeCorePrevious.addEventListener('click',()=>showAdjacentCampaignMission(-1));
    globeCoreNext.addEventListener('click',()=>showAdjacentCampaignMission(1));
    if(globeStoryToggle&&campaignStoryPanel){
      globeStoryToggle.addEventListener('click',()=>{
        const collapsed=document.getElementById('intel').classList.toggle('globe-story-collapsed');
        globeStoryToggle.setAttribute('aria-expanded',String(!collapsed));
        globeStoryToggle.innerHTML=`<span aria-hidden="true">${collapsed?'☰':'×'}</span> ${collapsed?'MISSION INDEX':'HIDE INDEX'}`;
      });
    }
    function selectGlobeCountry(clientX,clientY){
      const location=globeCoordinatesAt(clientX,clientY);
      if(!location)return;
      const bounds=globeCanvas.getBoundingClientRect();
      const x=clientX-bounds.left,y=clientY-bounds.top,cx=bounds.width/2,cy=bounds.height/2;
      const radius=Math.min(bounds.width,bounds.height)*.385*globeZoom;
      let screenTarget=null,screenDistance=16;
      globeTargets.forEach(target=>{
        const point=projectGlobeTarget(target,cx,cy,radius);
        if(globeMode==='3d'&&point.z<=.015)return;
        const distance=Math.hypot(x-point.x,y-point.y);
        if(distance<screenDistance){screenDistance=distance;screenTarget=target}
      });
      const target=screenTarget||nearestGlobeTarget(location.longitude,location.latitude);
      if(!target){setGlobeCountryLabel(location.country?`${location.country.name.toUpperCase()} // NO CAMPAIGN NODE`:'OPEN OCEAN // NO CAMPAIGN NODE');return}
      setGlobeCountryLabel(`${target.name} // ${activeCampaign.title}`);
      openGlobeDataCore(location.country,target,location.longitude,location.latitude,target.missions[0]);
    }
    function openNearestVisibleGlobeTarget(){
      const bounds=globeCanvas.getBoundingClientRect(),cx=bounds.width/2,cy=bounds.height/2,radius=Math.min(bounds.width,bounds.height)*.385*globeZoom;
      const visibleTargets=globeTargets.map(target=>({target,point:projectGlobeTarget(target,cx,cy,radius)})).filter(item=>globeMode==='2d'||item.point.z>.02);
      visibleTargets.sort((a,b)=>Math.hypot(a.point.x-cx,a.point.y-cy)-Math.hypot(b.point.x-cx,b.point.y-cy));
      const selected=visibleTargets[0];
      if(selected)selectGlobeCountry(bounds.left+cx+selected.point.x-cx,bounds.top+cy+selected.point.y-cy);
    }
    function closeGlobeDataCore(){
      if(!globeDataCore.classList.contains('open'))return;
      globeDataCore.classList.remove('open');globeDataCore.inert=true;globeDataCore.setAttribute('aria-hidden','true');document.querySelector('.shell').inert=false;counterIntel.inert=false;
      if(globeReturnFocus instanceof HTMLElement)globeReturnFocus.focus({preventScroll:true});
    }
    globeDataCore.addEventListener('keydown',event=>{
      if(event.key!=='Tab')return;
      const focusable=[...globeDataCore.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')];
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });
    globeCoreClose.addEventListener('click',closeGlobeDataCore);
    globeDataCore.addEventListener('click',event=>{if(event.target===globeDataCore)closeGlobeDataCore()});
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&globeDataCore.classList.contains('open')){event.preventDefault();closeGlobeDataCore()}
      if(event.key==='Escape'&&!campaignArchivePicker.hidden){event.preventDefault();campaignArchivePicker.hidden=true;campaignArchiveLauncher.setAttribute('aria-expanded','false');campaignArchiveLauncher.focus({preventScroll:true})}
      if(event.key==='Escape'&&modal.classList.contains('open')){event.preventDefault();closeOperatorModal()}
      if(event.key==='Escape'&&primaryNav.classList.contains('is-open')){
        primaryNav.classList.remove('is-open');navToggle.setAttribute('aria-expanded','false');
        navToggle.setAttribute('aria-label','Buka navigasi');navToggle.focus({preventScroll:true});
      }
      if((event.key==='Enter'||event.key===' ')&&document.activeElement===globeCanvas&&!globeDataCore.classList.contains('open')){event.preventDefault();openNearestVisibleGlobeTarget()}
    });
    function updateGlobeCountryLabel(clientX,clientY){
      const location=globeCoordinatesAt(clientX,clientY);
      if(!location){setGlobeCountryLabel(`${activeCampaign.title.replace('OPERATION: ','')} // ${globeTargets.length} CITY NODE${globeTargets.length===1?'':'S'}`);return}
      const target=nearestGlobeTarget(location.longitude,location.latitude);
      setGlobeCountryLabel(target?`${target.name} // ${activeCampaign.title}`:location.country?`${location.country.name.toUpperCase()} // NO CAMPAIGN NODE`:'OPEN OCEAN // NO CAMPAIGN NODE');
    }
    const missionHoverCard=document.getElementById('missionHoverCard');
    function hideMissionHover(){
      missionHoverCard.classList.remove('visible');
      missionHoverCard.setAttribute('aria-hidden','true');
    }
    function showMissionHover(point,clientX,clientY,libraryPoint){
      if(window.matchMedia('(hover: none)').matches)return;
      const nearest=libraryPoint
        ?globeTargets.find(target=>target.name===point.name||Math.abs(target.lat-point.lat)<.01&&Math.abs(target.lon-point.lng)<.01)
        :point;
      if(!nearest){hideMissionHover();return}
      if(libraryPoint)setGlobeCountryLabel(`${nearest.name} // ${activeCampaign.title}`);
      const host=libraryPoint?globeViz:globeCanvas;
      const bounds=host.getBoundingClientRect();
      const px=clientX-bounds.left,py=clientY-bounds.top;
      document.getElementById('missionHoverCode').textContent=nearest.link;
      document.getElementById('missionHoverTitle').textContent=nearest.mission;
      document.getElementById('missionHoverLocation').textContent=nearest.location;
      document.getElementById('missionHoverStatus').textContent=nearest.status;
      document.getElementById('missionHoverImage').src=nearest.image;
      missionHoverCard.style.left=`${Math.max(8,Math.min(bounds.width-250,px+18))}px`;
      missionHoverCard.style.top=`${Math.max(8,Math.min(bounds.height-150,py-20))}px`;
      missionHoverCard.classList.add('visible');
      missionHoverCard.setAttribute('aria-hidden','false');
    }
    function updateMissionHover(event){
      if(window.matchMedia('(hover: none)').matches||globeDragState)return;
      updateGlobeCountryLabel(event.clientX,event.clientY);
      const bounds=globeCanvas.getBoundingClientRect();
      const cx=bounds.width/2,cy=bounds.height/2,radius=Math.min(bounds.width,bounds.height)*.385*globeZoom;
      const px=event.clientX-bounds.left,py=event.clientY-bounds.top;
      let nearest=null,distance=32;
      globeTargets.forEach(target=>{
        const point=projectGlobeTarget(target,cx,cy,radius);
        if(globeMode==='3d'&&point.z<=.015)return;
        const markerDistance=Math.hypot(px-point.x,py-point.y);
        if(markerDistance<distance){distance=markerDistance;nearest=target}
      });
      if(!nearest){
        hideMissionHover();
        return;
      }
      showMissionHover(nearest,event.clientX,event.clientY,false);
    }
    globeCanvas.addEventListener('pointermove',updateMissionHover);
    globeCanvas.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      globeDragMoved=false;globeDragState={pointerId:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY};
      globeCanvas.setPointerCapture(event.pointerId);
      globeCanvas.classList.add('is-dragging');
    });
    globeCanvas.addEventListener('pointermove',event=>{
      if(!globeDragState||globeDragState.pointerId!==event.pointerId)return;
      const deltaX=event.clientX-globeDragState.x,deltaY=event.clientY-globeDragState.y;
      if(Math.hypot(event.clientX-globeDragState.startX,event.clientY-globeDragState.startY)>4)globeDragMoved=true;
      if(globeMode==='3d'){
        globeRotation-=deltaX/(Math.min(globeCanvas.clientWidth,globeCanvas.clientHeight)*.385*globeZoom);
        currentGlobeRotation=globeRotation;
        globePanY+=deltaY;
      }else{
        globePanX+=deltaX;globePanY+=deltaY;
      }
      globeDragState.x=event.clientX;globeDragState.y=event.clientY;
      scheduleGlobeDraw();
    });
    globeCanvas.addEventListener('pointerup',event=>{
      if(!globeDragState||globeDragState.pointerId!==event.pointerId)return;
      if(globeCanvas.hasPointerCapture(event.pointerId))globeCanvas.releasePointerCapture(event.pointerId);
      globeDragState=null;globeCanvas.classList.remove('is-dragging');
      if(globeDragMoved)setTimeout(()=>{globeDragMoved=false},0);
    });
    globeCanvas.addEventListener('pointercancel',()=>{
      globeDragState=null;globeCanvas.classList.remove('is-dragging');globeDragMoved=false;
    });
    globePanel.addEventListener('wheel',event=>{
      if(globeMode==='3d'&&globeLibrary)return;
      event.preventDefault();setGlobeZoom(globeZoom*(event.deltaY<0?1.12:.89));
    },{passive:false});
    globeCanvas.addEventListener('pointerleave',()=>{
      setGlobeCountryLabel(`${activeCampaign.title.replace('OPERATION: ','')} // ${globeTargets.length} CITY NODE${globeTargets.length===1?'':'S'}`);
      hideMissionHover();
    });
    globeCanvas.addEventListener('click',event=>{
      if(globeDragMoved){globeDragMoved=false;return}
      selectGlobeCountry(event.clientX,event.clientY);
    });
    function globeVector(lat,lon,rotation){
      const latitude=lat*Math.PI/180,longitude=lon*Math.PI/180-rotation;
      return{x:Math.cos(latitude)*Math.sin(longitude),y:Math.sin(latitude),z:Math.cos(latitude)*Math.cos(longitude)};
    }
    function globeProject(vector,cx,cy,radius){return{x:cx+radius*vector.x,y:cy-radius*vector.y,z:vector.z}}
    function drawGlobeLine(points,cx,cy,radius){
      globeContext.beginPath();
      let drawing=false;
      points.forEach(vector=>{
        if(vector.z>.005){
          const point=globeProject(vector,cx,cy,radius);
          if(drawing)globeContext.lineTo(point.x,point.y);else globeContext.moveTo(point.x,point.y);
          drawing=true;
        }else drawing=false;
      });
      globeContext.stroke();
    }
    function drawFallbackGlobe(cx,cy,radius,pixelRatio,rotation){
      if(!fallbackMapPixels)fallbackMapPixels=mapTextureContext.getImageData(0,0,mapTextureCanvas.width,mapTextureCanvas.height).data;
      const diameter=Math.ceil(radius*2*pixelRatio),center=(diameter-1)/2;
      const image=globeContext.createImageData(diameter,diameter),pixels=image.data;
      for(let y=0;y<diameter;y++){
        const py=(center-y)/(radius*pixelRatio);
        for(let x=0;x<diameter;x++){
          const px=(x-center)/(radius*pixelRatio),depthSquared=1-px*px-py*py;
          if(depthSquared<=0)continue;
          const depth=Math.sqrt(depthSquared),worldX=px*Math.cos(rotation)+depth*Math.sin(rotation),worldZ=depth*Math.cos(rotation)-px*Math.sin(rotation);
          const longitude=Math.atan2(worldX,worldZ),latitude=Math.asin(py);
          const mapX=Math.floor((longitude/(Math.PI*2)+.5)*mapTextureCanvas.width)%mapTextureCanvas.width;
          const mapY=Math.max(0,Math.min(mapTextureCanvas.height-1,Math.floor((.5-latitude/Math.PI)*mapTextureCanvas.height)));
          const source=(mapY*mapTextureCanvas.width+mapX)*4,alpha=fallbackMapPixels[source+3];
          if(!alpha)continue;
          const light=Math.max(0,px*-.35+py*.4+depth*.85),shade=.25+light*.48,target=(y*diameter+x)*4;
          pixels[target]=Math.round(99*shade);pixels[target+1]=Math.round(177*shade);pixels[target+2]=Math.round(139*shade);
          pixels[target+3]=Math.min(255,Math.round(alpha*1.15));
        }
      }
      globeContext.putImageData(image,Math.round((cx-radius+globePanX)*pixelRatio),Math.round((cy-radius+globePanY)*pixelRatio));
    }
    function drawFlatMap(timestamp,width,height,cx,cy){
      globeContext.fillStyle='#070b09';globeContext.fillRect(0,0,width,height);
      globeContext.strokeStyle='rgba(204,220,199,.1)';globeContext.lineWidth=.6;
      const mapWidth=width*globeZoom,mapHeight=mapWidth/2,centerLongitude=currentGlobeRotation*180/Math.PI;
      const left=cx+globePanX-mapWidth/2-centerLongitude/360*mapWidth;
      const top=cy+globePanY-mapHeight/2;
      for(let offset=-1;offset<=1;offset++)globeContext.drawImage(mapTextureCanvas,left+offset*mapWidth,top,mapWidth,mapHeight);
      for(let longitude=-180;longitude<=180;longitude+=30){
        const x=cx+globePanX+(((longitude-centerLongitude+540)%360)-180)/360*mapWidth;
        globeContext.beginPath();globeContext.moveTo(x,0);globeContext.lineTo(x,height);globeContext.stroke();
      }
      const latitudeScale=mapHeight/180;
      for(let latitude=-60;latitude<=60;latitude+=30){
        const y=cy+globePanY-latitude*latitudeScale;
        globeContext.beginPath();globeContext.moveTo(0,y);globeContext.lineTo(width,y);globeContext.stroke();
      }
      globeContext.save();globeContext.beginPath();globeContext.rect(0,0,width,height);globeContext.clip();
      globeTargets.forEach((target,index)=>{
        const point=projectGlobeTarget(target,cx,cy,0);
        if(point.x<-12||point.x>width+12||point.y<-12||point.y>height+12)return;
        const pulse=globeReducedMotion?0:(timestamp*.0008+index*.24)%1;
        globeContext.beginPath();globeContext.arc(point.x,point.y,3+pulse*8,0,Math.PI*2);
        globeContext.strokeStyle=`rgba(240,246,233,${.7*(1-pulse)})`;globeContext.lineWidth=1;globeContext.stroke();
        globeContext.beginPath();globeContext.arc(point.x,point.y,3,0,Math.PI*2);
        globeContext.fillStyle='#f0f3e8';globeContext.shadowColor='#eef5df';globeContext.shadowBlur=10;globeContext.fill();globeContext.shadowBlur=0;
        globeContext.font='700 8px monospace';globeContext.textBaseline='middle';
        const label=target.name,offset=point.x>cx?-globeContext.measureText(label).width-8:8;
        globeContext.fillStyle='#e2e8d9';globeContext.fillText(label,point.x+offset,point.y-5);
        globeContext.fillStyle='#9fa998';globeContext.font='7px monospace';globeContext.fillText(target.link,point.x+offset,point.y+6);
      });
      globeContext.restore();
      globeContext.strokeStyle='rgba(226,236,215,.46)';globeContext.lineWidth=1;
      globeContext.strokeRect(0.5,0.5,width-1,height-1);
    }
    function drawGlobe(timestamp){
      if(globeLibrary&&globeMode==='3d'&&globePanel.classList.contains('globe-library-active'))return;
      const bounds=globeCanvas.getBoundingClientRect(),width=bounds.width,height=bounds.height;
      if(!width||!height)return;
      const pixelRatio=Math.min(window.devicePixelRatio||1,1.5);
      const pixelWidth=Math.round(width*pixelRatio),pixelHeight=Math.round(height*pixelRatio);
      if(globeCanvas.width!==pixelWidth||globeCanvas.height!==pixelHeight){globeCanvas.width=pixelWidth;globeCanvas.height=pixelHeight}
      if(globeRendererCanvas.width!==pixelWidth||globeRendererCanvas.height!==pixelHeight){globeRendererCanvas.width=pixelWidth;globeRendererCanvas.height=pixelHeight}
      const frameDelta=lastGlobeFrameTime===null?0:Math.min(timestamp-lastGlobeFrameTime,100);
      lastGlobeFrameTime=timestamp;
      if(globePlaying)globeRotation+=frameDelta*.00014*globeSpeed*globeRotationDirection;
      const rotation=globeRotation;
      currentGlobeRotation=rotation;currentGlobeRadius=Math.min(width,height)*.385*globeZoom;
      if(globeMode==='2d'){
        globeRendererCanvas.hidden=true;
        globeContext.setTransform(pixelRatio,0,0,pixelRatio,0,0);
        globeContext.clearRect(0,0,width,height);
        drawFlatMap(timestamp,width,height,width/2,height/2);
        return;
      }
      globeRendererCanvas.hidden=!globeGL;
      globeRendererCanvas.style.transform=`translate(${globePanX}px,${globePanY}px) scale(${globeZoom})`;
      if(globeGL){
        globeGL.viewport(0,0,pixelWidth,pixelHeight);globeGL.clear(globeGL.COLOR_BUFFER_BIT);globeGL.useProgram(globeProgram);
        globeGL.bindBuffer(globeGL.ARRAY_BUFFER,globePositionBuffer);globeGL.enableVertexAttribArray(globePositionLocation);globeGL.vertexAttribPointer(globePositionLocation,2,globeGL.FLOAT,false,0,0);
        globeGL.activeTexture(globeGL.TEXTURE0);globeGL.bindTexture(globeGL.TEXTURE_2D,globeMapTexture);globeGL.uniform1i(globeMapLocation,0);globeGL.uniform1f(globeRotationLocation,rotation);globeGL.drawArrays(globeGL.TRIANGLES,0,6);
      }
      globeContext.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      globeContext.clearRect(0,0,width,height);
      const cx=width/2,cy=height/2,radius=currentGlobeRadius;
      if(!globeGL)drawFallbackGlobe(cx,cy,radius,pixelRatio,rotation);
      globeContext.save();globeContext.translate(globePanX,globePanY);
      globeContext.save();
      globeContext.translate(cx,cy);globeContext.rotate(-.38+(globeReducedMotion?0:timestamp*.000025));globeContext.scale(1,.31);
      globeContext.beginPath();globeContext.ellipse(0,0,radius*1.28,radius*1.28,0,0,Math.PI*2);
      globeContext.strokeStyle='rgba(255,255,255,.24)';globeContext.lineWidth=.8;globeContext.stroke();globeContext.restore();
      globeContext.save();globeContext.beginPath();globeContext.arc(cx,cy,radius,0,Math.PI*2);globeContext.clip();
      globeContext.strokeStyle='rgba(255,255,255,.16)';globeContext.lineWidth=.55;
      for(let latitude=-75;latitude<=75;latitude+=15){
        const line=[];for(let longitude=-180;longitude<=180;longitude+=4)line.push(globeVector(latitude,longitude,rotation));
        drawGlobeLine(line,cx,cy,radius);
      }
      for(let longitude=-180;longitude<180;longitude+=15){
        const line=[];for(let latitude=-90;latitude<=90;latitude+=3)line.push(globeVector(latitude,longitude,rotation));
        globeContext.strokeStyle=longitude%30===0?'rgba(255,255,255,.22)':'rgba(255,255,255,.11)';
        drawGlobeLine(line,cx,cy,radius);
      }
      const scanLongitude=-180+(timestamp*.018)%360,scan=[];
      for(let latitude=-88;latitude<=88;latitude+=2)scan.push(globeVector(latitude,scanLongitude,rotation));
      globeContext.strokeStyle='rgba(255,255,255,.72)';globeContext.lineWidth=1.2;globeContext.shadowColor='#fff';globeContext.shadowBlur=7;
      drawGlobeLine(scan,cx,cy,radius);globeContext.shadowBlur=0;
      globeTargets.forEach((target,index)=>{
        const point=globeProject(globeVector(target.lat,target.lon,rotation),cx,cy,radius);
        if(point.z<=.015)return;
        const pulse=globeReducedMotion?0:(timestamp*.0008+index*.24)%1;
        globeContext.beginPath();globeContext.arc(point.x,point.y,2+pulse*7,0,Math.PI*2);
        globeContext.strokeStyle=`rgba(255,255,255,${.68*(1-pulse)})`;globeContext.lineWidth=.8;globeContext.stroke();
        globeContext.beginPath();globeContext.arc(point.x,point.y,2.1,0,Math.PI*2);
        globeContext.fillStyle='#fff';globeContext.shadowColor='#fff';globeContext.shadowBlur=9;globeContext.fill();globeContext.shadowBlur=0;
        const labelText=target.name==='UNITED KINGDOM'?'UK':target.name;
        globeContext.font=`700 ${labelText.length>8?'5':'6'}px monospace`;globeContext.textBaseline='middle';
        const labelWidth=globeContext.measureText(labelText).width,labelX=point.x>cx?point.x-labelWidth-7:point.x+7,labelY=point.y-5;
        globeContext.strokeStyle='rgba(255,255,255,.55)';globeContext.lineWidth=.5;globeContext.beginPath();globeContext.moveTo(point.x,point.y);globeContext.lineTo(point.x>cx?labelX+labelWidth:labelX,labelY);globeContext.stroke();
        globeContext.fillStyle='rgba(255,255,255,.95)';globeContext.fillText(labelText,labelX,labelY-2);
        globeContext.fillStyle='rgba(220,220,220,.72)';globeContext.font='6px monospace';globeContext.fillText(target.link,labelX,labelY+6);
      });
      globeContext.restore();
      globeContext.beginPath();globeContext.arc(cx,cy,radius,0,Math.PI*2);
      globeContext.strokeStyle='rgba(255,255,255,.82)';globeContext.lineWidth=1.1;globeContext.shadowColor='#fff';globeContext.shadowBlur=10;globeContext.stroke();globeContext.shadowBlur=0;
      globeContext.strokeStyle='rgba(255,255,255,.34)';globeContext.lineWidth=.6;
      for(let degree=0;degree<360;degree+=5){
        const angle=degree*Math.PI/180,longTick=degree%15===0?8:4;
        globeContext.beginPath();globeContext.moveTo(cx+Math.cos(angle)*(radius+3),cy+Math.sin(angle)*(radius+3));globeContext.lineTo(cx+Math.cos(angle)*(radius+3+longTick),cy+Math.sin(angle)*(radius+3+longTick));globeContext.stroke();
      }
      globeContext.restore();
    }
    let globeInView=true,globeAnimationFrame=0,globeAnimationTimer=0;
    function scheduleGlobeDraw(){
      if(globeReducedMotion||!globeInView||document.hidden||globeAnimationFrame||globeAnimationTimer)return;
      globeAnimationFrame=requestAnimationFrame(timestamp=>{
        globeAnimationFrame=0;drawGlobe(timestamp);
        globeAnimationTimer=window.setTimeout(()=>{globeAnimationTimer=0;scheduleGlobeDraw()},1000/30);
      });
    }
    function setGlobeVisibility(isVisible){
      globeInView=isVisible;
      if(!isVisible){
        if(globeAnimationFrame)cancelAnimationFrame(globeAnimationFrame);
        if(globeAnimationTimer)clearTimeout(globeAnimationTimer);
        globeAnimationFrame=0;globeAnimationTimer=0;
      }else scheduleGlobeDraw();
    }
    drawGlobe(0);
    if('IntersectionObserver' in window){
      const globeObserver=new IntersectionObserver(entries=>setGlobeVisibility(entries[0].isIntersecting),{threshold:.01});
      globeObserver.observe(globePanel);
    }
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)setGlobeVisibility(false);
      else if(globePanel.getBoundingClientRect().bottom>0&&globePanel.getBoundingClientRect().top<innerHeight)setGlobeVisibility(true);
    });
    window.addEventListener('resize',()=>{
      if(globeLibrary){
        globeLibrary.width(globePanel.clientWidth).height(globePanel.clientHeight);
        const globeRenderer=globeLibrary.renderer&&globeLibrary.renderer();
        if(globeRenderer&&globeRenderer.setPixelRatio)globeRenderer.setPixelRatio(Math.min(3.5,Math.max(2,(window.devicePixelRatio||1)*2)));
      }
      if(globeReducedMotion)drawGlobe(0);
    });
    globeRendererCanvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();globeGL=null;globeRendererCanvas.hidden=true;
      globePanel.classList.add('globe-fallback');
      setGlobeCountryLabel('2D FALLBACK // INTERACTIVE');
      drawGlobe(0);
    });
    close.addEventListener('click',closeOperatorModal);
    modal.addEventListener('click',event=>{if(event.target===modal)closeOperatorModal()});
    modal.addEventListener('keydown',event=>{
      if(event.key!=='Tab')return;
      const focusable=[...modalCard.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')];
      if(!focusable.length)return;
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });
    const dossierPageIndex=document.getElementById('dossierPageIndex'),dossierProgressBar=document.getElementById('dossierProgressBar');
    document.querySelectorAll('.dossier-index button').forEach((button,index)=>{
      button.setAttribute('aria-pressed',String(button.classList.contains('active')));
      button.addEventListener('click',()=>{
      document.querySelectorAll('.dossier-index button').forEach(item=>item.classList.remove('active'));
      document.querySelectorAll('.dossier-page').forEach(page=>page.classList.remove('active'));
      button.classList.add('active');
      document.querySelectorAll('.dossier-index button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      document.getElementById(button.dataset.page).classList.add('active');
      dossierPageIndex.textContent=`FILE ${String(index+1).padStart(2,'0')} / 07`;
      dossierProgressBar.style.transform=`scaleX(${(index+1)/7})`;
      });
    });
    let audioCtx,ambient,enabled=false;document.getElementById('sound').onclick=e=>{enabled=!enabled;e.target.textContent='SOUND: '+(enabled?'ON':'OFF');if(enabled){audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();ambient=audioCtx.createOscillator();const g=audioCtx.createGain();ambient.frequency.value=58;ambient.type='sawtooth';g.gain.value=.018;ambient.connect(g).connect(audioCtx.destination);ambient.start()}else if(ambient){try{ambient.stop()}catch(error){}ambient=null;if(audioCtx){audioCtx.close();audioCtx=null}}};
    if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){window.addEventListener('mousemove',e=>{const x=(e.clientX-innerWidth/2)/innerWidth,y=(e.clientY-innerHeight/2)/innerHeight;document.querySelector('.hero-visual img').style.translate=(-x*8)+'px '+(-y*5)+'px';document.querySelector('.crosshair').style.translate=(x*12)+'px '+(y*12)+'px'})}
    document.querySelectorAll('.operator img,.feed img').forEach(image=>{image.loading='lazy';image.decoding='async'});
    if(globeFocusMode||skipBootBriefing)finishBoot('intel',false);
    if(globeFocusMode||skipBootBriefing){
      const requestedMission=Number.parseInt(globeRouteParams.get('mission'),10)-1;
      if(Number.isInteger(requestedMission)&&requestedMission>=0&&requestedMission<activeCampaign.chapters.length)renderCampaignChapter(requestedMission);
    }
    if(skipBootBriefing&&!globeFocusMode)document.getElementById('intel').scrollIntoView({block:'start'});
    updateGlobeViewLink();
