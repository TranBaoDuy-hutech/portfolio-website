// Perspective projection of two inclined circular tracks. Distances use scene width.
(() => {
  const hero = document.querySelector('#hero');
  const stage = hero.querySelector('.hero-avatar');
  const portrait = stage.querySelector('.avatar-circle');
  const chips = [...stage.querySelectorAll('.orbit-skill')];
  let metrics, pointer = null, hovered = null;
  const reflection = document.createElement('canvas');
  const surface = reflection.getContext('2d');
  if (!surface) return;
  const [pool, back, front] = [...stage.querySelectorAll('canvas')].map(c => c.getContext('2d'));
  if (!pool || !back || !front) return;
  // Keep the slow halo behind the orbits without repainting its paths on every tick.
  const halo = back.canvas.cloneNode().getContext('2d');
  if (!halo) return;
  back.canvas.before(halo.canvas);
  const veil = document.createElement('canvas');
  veil.className='veil';
  veil.setAttribute('aria-hidden','true');
  stage.prepend(veil);
  const silk=veil.getContext('2d');
  let rim;

  // A small, slow canvas carries the folds. The compositor handles the larger drift.
  let nextVeil = 0, compact = false;
  function paintVeil() {
    if (!silk) return;
    silk.clearRect(0,0,1800,900);
    const ink=silk.createLinearGradient(0,0,1800,0);
    ['transparent','#375fff','#00dcff','#abffff','#545aff','#aa60ff','#ff87e5','transparent']
      .forEach((color,i)=>ink.addColorStop(i/7,color));
    silk.strokeStyle=ink;
    const t=time*.68, a=95*Math.sin(t)+45*pitch, b=115*Math.cos(t*.86)+55*yaw;
    const layers=compact || constrained ? 20 : 36;
    for(let i=0;i<=layers;i++) {
      const f=i/layers, curl=48*Math.sin(t*1.6+f*4);
      silk.beginPath();
      silk.moveTo(0,310+f*380-a);
      silk.bezierCurveTo(465+b,20+f*210+a,425,790-f*270+curl,870,620+a*.42);
      silk.bezierCurveTo(1260,450+curl,1320-b,15+f*390+b,1800,130+f*100-a);
      silk.lineWidth=i%4===0 ? 2 : 260/layers;
      silk.globalAlpha=i%4===0 ? .48 : .058+.23*f**6;
      silk.stroke();
    }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = !motion.matches && !location.hash;
  const tau = 2 * Math.PI;
  let w, h, light, visible = true, last = 0, frame = 0, time = 0;
  let yaw = 0, pitch = 0, aimX = 0, aimY = 0, phase = 0, speed = 0;
  let cruise = .13, pendingDrag = 0;
  let drag = null, burst = -10, ripple = -10, origin = .5;
  let density, nextCanvas = 0, nextFrame = 0, nextWater = 0, nextHalo = 0;
  let lateFrames = 0, drawCost = 0, constrained = false, scrollingUntil = 0;
  // Advance a deadline instead of rounding every interval up to a display frame.
  // After a stall skip missed frames rather than drawing a burst to catch up.
  function advance(due, now, interval) {
    return due > now + 1 || now - due >= interval ? now + interval : due + interval;
  }
  // Advance slow background animations with the scene rather than at display refresh rate.
  let drift = [];
  function syncDrift() {
    drift = motion.matches ? [] : hero.getAnimations({subtree:true}).filter(animation =>
      animation.animationName && animation.effect.getTiming().iterations === Infinity);
    for (const animation of drift) animation.pause();
  }
  stage.classList.add('scene');
  if(opening) {
    phase=-.24;
    speed=.96;
    ripple=0;
  }

  function resize(force = false) {
    const width = stage.clientWidth, height = stage.clientHeight;
    const theme = document.documentElement.dataset.theme === 'light';
    const resized = width !== w || height !== h || density !== devicePixelRatio;
    w = width;
    h = height;
    if (!w || !h) return;
    metrics = chips.map(chip=>({width:chip.offsetWidth+1,height:chip.offsetHeight+1,zoom:1,behind:0}));
    rim=portrait.offsetWidth/(2*w);
    if (resized) {
      density = devicePixelRatio;
      compact = w < 560;
      veil.width = Math.round(Math.min(compact ? 560 : 980,w*1.8*density));
      veil.height = Math.round(veil.width/2);
      silk?.setTransform(veil.width/1800,0,0,veil.height/900,0,0);
      for (const ctx of [pool,halo,back,front]) {
        const c = ctx.canvas;
        const decorative = ctx === pool || ctx === halo;
        const ratio = Math.min(density, decorative ? 1 : 1.65,
          Math.sqrt((decorative ? 350000 : 780000) / (c.clientWidth * c.clientHeight)));
        c.width = Math.round(c.clientWidth * ratio);
        c.height = Math.round(c.clientHeight * ratio);
        ctx.setTransform(ratio,0,0,ratio,0,0);
      }
      reflection.width = pool.canvas.width;
      reflection.height = pool.canvas.height;
      surface.setTransform(pool.getTransform());
    }
    if (resized || light !== theme || force || motion.matches) {
      light = theme;
      syncDrift();
      draw(true);
    }
    start();
  }

  // Project two tilted circles. The light trails and the six badges on each
  // circle use the same camera, including during drag and pointer tilt.
  function track(i) {
    const tilt=(i ? -1 : 1)*(compact ? .35 : .305)+yaw*.065;
    const sin=Math.sin(tilt), cos=Math.cos(tilt);
    const depth=.50+pitch*.035;
    const radius=.451, reach=radius*Math.sqrt(1-depth*depth);
    const center=h*.42+w*(i ? .074 : .03);
    return a=>{
      const x=radius*Math.cos(a), y=radius*depth*Math.sin(a);
      const z=reach*Math.sin(a), perspective=3/(3-z);
      return {x:w*(.5+perspective*(x*cos-y*sin)),
        y:center+w*perspective*(x*sin+y*cos), z, scale:perspective};
    };
  }

  function fade(distance, range) {
    const u=Math.max(0,Math.min(1,distance/range));
    return u*u*(3-2*u);
  }

  // Reserve room below the chin on the near arc. On the far arc a badge
  // disappears behind the sphere before the text can reach the portrait.
  function projectBadge(p) {
    const gap=compact ? 5 : 8;
    const cx=w*.5, cy=h*.42;
    const maxWidth=cx-rim*w*.52-2*gap-w*.055;
    p.scale=Math.min((.94+.23*p.z)*p.size.zoom,maxWidth/p.size.width);
    p.hw=p.size.width*p.scale/2;
    p.hh=p.size.height*p.scale/2;
    const edge=p.hw+gap;
    p.x=Math.max(edge,Math.min(w-edge,p.x));
    const dx=Math.abs(p.x-cx)-p.hw;
    const side=dx-rim*w*.52-gap;
    const chin=cy+rim*w*.62+p.hh+gap;
    const near=fade(p.z,.19);
    const lift=Math.max(0,chin-p.y);
    p.y+=lift*near*(1-fade(side,w*.11));
    const faceGap=Math.max(side,Math.abs(p.y-cy)-p.hh-rim*w*.59-gap);
    const behind=Math.hypot(p.x-cx,p.y-cy)-rim*w;
    const reveal=Math.max(fade(behind+.027*w,.055*w),fade(p.z+.07,.07));
    p.opacity=reveal*fade(faceGap,w*.01);
  }

  function placeChips(labels) {
    const gap=compact ? 5 : 8;
    for(const p of labels) projectBadge(p);
    // Keep the same foreground badge throughout a crossing, even when the
    // two depths trade places. All comparisons use the actual scaled boxes.
    labels.sort((a,b)=>b.z-a.z);
    for(let i=0;i<labels.length;i++) {
      const p=labels[i];
      for(let j=0;j<i;j++) {
        const q=labels[j];
        const space=Math.max(Math.abs(p.x-q.x)-p.hw-q.hw,
          Math.abs(p.y-q.y)-p.hh-q.hh)-gap;
        const key=1<<q.slot;
        const other=1<<p.slot;
        const range=compact ? 11 : 23;
        if(space>=range || !p.opacity || !q.opacity) {
          p.size.behind &= ~key;
          q.size.behind &= ~other;
          continue;
        }
        const wasBehind = p.size.behind & key;
        const loser=(q.size.behind & other) || (!wasBehind && q.opacity<p.opacity*.6) ? q : p;
        loser.size.behind |= loser===p ? key : other;
        loser.opacity*=fade(space,range);
      }
    }
    let hit=null;
    for(const {chip,x,y,scale,hw,hh,opacity:target,size} of labels) {
      // Ease a returning badge in, never extend a fade into an occupied area.
      const opacity=motion.matches || size.paintTime===undefined ? target :
        Math.min(target,size.alpha+Math.max(0,time-size.paintTime)*6);
      size.alpha=opacity;
      size.paintTime=time;
      if(pointer && opacity>.6 && Math.abs(pointer.x-x)<hw && Math.abs(pointer.y-y)<hh) hit=chip;
      if(!opacity && chip.style.opacity==='0') continue;
      if (opacity !== 1 || chip.style.opacity !== '1') chip.style.opacity=opacity;
      chip.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+scale+')';
    }
    if(hit!==hovered) {
      hovered?.classList.remove('is-near');
      hovered=hit;
      hovered?.classList.add('is-near');
    }
  }

  // The angular samples never change. Calculate only the phase offsets per ring.
  function circle(steps, frequencies) {
    return Array.from({length:steps+1}, (_,j) => {
      const a = j*tau/steps;
      const point = {x:Math.cos(a), y:Math.sin(a)};
      for (const k of frequencies) {
        point['s'+k] = Math.sin(k*a);
        point['c'+k] = Math.cos(k*a);
      }
      return point;
    });
  }
  const rimPoints = circle(160,[3,5,9]);
  const waterPoints = circle(120,[9,18]);
  const caustics = Array.from({length:170}, (_,j) => {
    const x = 380*Math.sin(j*7.31), y = 62*Math.cos(j*13.5);
    const distance = Math.hypot(x,y*5);
    return {x,y,width:8+18*Math.cos(j),phase:distance*.053,alpha:.75*Math.max(0,1-distance/450)};
  });

  // A shifting ribbon of light follows the glass rim, behind the portrait.
  function corona(back) {
    const age = Math.min(1,(time-burst)/1.25);
    const pulse = Math.sin(age*Math.PI);
    back.save();
    back.translate(w*.5,h*.42);
    back.scale(w,w);
    const tint = back.createLinearGradient(-.35,-.12,.35,.12);
    (light ? ['#006be8','#12b6ea','#6552ff','#aa36ef'] :
      ['#04dfff','#aaffff','#938aff','#ff84ff'])
      .forEach((c,i)=>tint.addColorStop(i/3,c));
    back.strokeStyle=tint;
    back.fillStyle=tint;
    const t=time*.55+yaw*.45;
    for(let n=0;n<18;n++) {
      const f=n/17;
      const a=t+f*2, b=f-t*1.6, c=t+f*3;
      const sa=.021*Math.sin(a), ca=.021*Math.cos(a);
      const sb=.013*Math.sin(b), cb=.013*Math.cos(b);
      const sc=.009*Math.sin(c), cc=.009*Math.cos(c);
      const base=rim+.009+.021*f+pulse*.035;
      back.beginPath();
      for(let j=0;j<rimPoints.length;j+=constrained ? 2 : 1) {
        const p=rimPoints[j];
        const r=base+p.s3*ca+p.c3*sa+p.c5*cb-p.s5*sb+p.s9*cc+p.c9*sc;
        back.lineTo(r*p.x,r*p.y);
      }
      back.globalAlpha=(n===0 || n===17 ? .44 : .105)*(light ? .72 : 1);
      back.lineWidth=.0016;
      back.stroke();
    }
    for(let j=0;j<100;j++) {
      const a=j*2.4+t*(.08+.03*(j%5));
      const r=rim+.01+.115*Math.sin(j*17+time*.21)**2+pulse*.055;
      const x=r*Math.cos(a),y=r*Math.sin(a);
      const s=.001+.002*Math.sin(j*11+time)**4;
      back.globalAlpha=(.38+.33*Math.sin(j+time*1.8))*Math.max(0,Math.min(1,(.35+y)*20));
      back.fillRect(x-s,y-s,s*2,s*2);
      if(j%11===0) {
        back.fillRect(x-s*.3,y-4*s,.6*s,8*s);
        back.fillRect(x-3*s,y-s*.3,6*s,.6*s);
      }
    }
    back.restore();
  }

  // The same seeded particles travel out and return, without allocating on tap.
  const sparks = Array.from({length:88},(_,j)=>({
    angle:j*2.39996, reach:.055+.15*Math.sin(j*7.1)**2,
    lag:.13*Math.sin(j*3.3)**2, twist:.35*Math.cos(j*5.3),
    size:.0013+.0024*Math.cos(j*17)**2
  }));
  function burstLight() {
    const age=(time-burst)/1.25;
    if(age>=1) return;
    front.save();
    front.translate(w*.5,h*.42);
    front.scale(w,w);
    front.lineCap='round';
    for(let j=0;j<(compact || constrained ? 34 : sparks.length);j++) {
      const s=sparks[j], f=(age-s.lag)/(1-s.lag);
      if(f<=0 || f>=1) continue;
      const travel=Math.sin(Math.PI*Math.pow(f,.7));
      const r=rim+s.reach*travel, a=s.angle+s.twist*f;
      const x=Math.cos(a), y=Math.sin(a);
      const tail=.028*Math.cos(Math.PI*Math.pow(f,.7))*travel;
      front.globalAlpha=Math.min(1,travel*2);
      front.strokeStyle=light ? (j%2?'#0072ca':'#994aff') : (j%3?'#98ffff':'#ffafff');
      front.lineWidth=s.size*1.8;
      front.beginPath();
      front.moveTo((r-tail)*x,(r-tail)*y);
      front.lineTo(r*x,r*y);
      front.stroke();
    }
    front.restore();
  }

  function arc(ctx, point, startAngle, i) {
    ctx.beginPath();
    for (let j = 0; j <= 100; j++) {
      const p = point(startAngle + Math.PI*j/100);
      ctx.lineTo(p.x,p.y);
    }
    const ink = ctx.createLinearGradient(0,0,w,0);
    const colors = light ? ['#1881ef','#837cff','#2568ff','#b65aff'] :
      ['#8bcfff','#e3acff','#7dfaff','#dd86ff'];
    colors.forEach((c,n) => ink.addColorStop(n/3,c));
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .2;
    ctx.lineWidth = w*.007;
    ctx.stroke();
    ctx.globalAlpha = .95;
    ctx.lineWidth = Math.max(1.2,w*.0024);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Short wakes share each badge's angle and the track's front/back clipping.
    const direction = i ? -1 : 1;
    ctx.strokeStyle = light ? (i ? '#7c3aff' : '#0074d8') : (i ? '#dfacff' : '#82fdff');
    ctx.lineWidth = Math.max(1.5, w*.004);
    for (let n=0;n<3;n++) {
      ctx.globalAlpha = .85 - n*.26;
      ctx.beginPath();
      for (let j=0;j<chips.length/2;j++) {
        const a = badgeAngle(i,j) - direction*(.08+n*.085);
        const p = point(a), q = point(a-direction*.08);
        if ((p.z>=0)!==(ctx===front)) continue;
        ctx.moveTo(p.x,p.y);
        ctx.lineTo(q.x,q.y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const energy=Math.exp(-3*(time-burst));
    const length=.72+.32*energy;
    for (let k=0;k<3;k++) {
      const angle = (k + .5)*tau/3 + phase*(i ? -3 : 3);
      const p = point(angle);
      const tail=point(angle-(i?-1:1)*length);
      const headVisible=(p.z>=0)===(ctx===front);
      if(!headVisible && (tail.z>=0)!==(ctx===front)) continue;
      const trail=ctx.createLinearGradient(tail.x,tail.y,p.x,p.y);
      trail.addColorStop(0,'transparent');
      trail.addColorStop(.48,i ? '#bb66ff77' : '#3aefff77');
      trail.addColorStop(.86,colors[k]);
      trail.addColorStop(1,light?'#fff':'#eaffff');
      ctx.strokeStyle=trail;
      const beam=Math.max(1.5,w*(.0038+.002*energy)*p.scale);
      ctx.lineWidth=beam*3.4;
      ctx.beginPath();
      for(let j=0;j<=20;j++) {
        const q=point(angle-(i?-1:1)*length*(1-j/20));
        if((q.z>=0)===(ctx===front)) ctx.lineTo(q.x,q.y);
      }
      ctx.globalAlpha=.28;
      ctx.stroke();
      ctx.lineWidth=beam;
      ctx.globalAlpha=1;
      ctx.stroke();
      if(!headVisible) continue;
      const r = w*(.025+.012*energy)*p.scale;
      const glow = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      glow.addColorStop(0,'white');
      glow.addColorStop(.14,'#fcffff');
      glow.addColorStop(.28,colors[k]);
      glow.addColorStop(1,'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
    }
  }

  // Perspective ripples with wavelength increasing towards the viewer.
  function water() {
    const width = pool.canvas.width / pool.getTransform().a, height = pool.canvas.height / pool.getTransform().d;
    const cx = width*.5, cy = height*.46;
    surface.clearRect(0,0,width,height);
    surface.save();
    surface.translate(cx,cy);
    surface.scale(w/700,w/700);
    const glow = surface.createRadialGradient(0,0,0,0,0,470);
    glow.addColorStop(0,light?'#726cff88':'#a9daffbf');
    glow.addColorStop(.35,light?'#65bfff55':'#2357ce66');
    glow.addColorStop(1,'transparent');
    surface.scale(1,.19);
    surface.fillStyle = glow;
    surface.fillRect(-470,-470,940,940);
    surface.scale(1,1/.19);
    const ink = surface.createLinearGradient(-440,0,440,0);
    ['transparent','#109bff','#43faff','#5956ff','#fcffff','#879aff','#cd74ff','#58d3ff','transparent']
      .forEach((c,i)=>ink.addColorStop(i/8,c));
    surface.strokeStyle = ink;
    // Mirror the cyan and amethyst light from the moving glass rim into the waves.
    surface.save();
    surface.translate(yaw*24, -8);
    surface.scale(1,.24);
    const reflected=surface.createLinearGradient(-240,0,240,0);
    ['#00cfff00','#41ecff','#90acff','#ce92ff','#755bff00']
      .forEach((c,i)=>reflected.addColorStop(i/4,c));
    surface.strokeStyle=reflected;
    for(let j=0;j<6;j++){
      surface.globalAlpha=(.24+.06*Math.sin(time*2+j))*(1-j/7);
      surface.lineWidth=4+j*5;
      surface.beginPath();
      surface.arc(0,-150,205+j*5,.08,Math.PI-.08);
      surface.stroke();
    }
    surface.restore();
    const ct=2*Math.cos(time), st=2*Math.sin(time);
    for(let i=0;i<23;i++) {
      const f = ((i + time*.68)%23)/23, r = 22 + f*f*450;
      surface.globalAlpha = (.045 + .92*Math.pow(Math.sin(i*48),6))*Math.sin(f*Math.PI);
      surface.lineWidth = 1.15 + f*3.4;
      surface.beginPath();
      const s=3*Math.sin(time+i*.2), c=3*Math.cos(time+i*.2);
      for(let j=0;j<waterPoints.length;j+=constrained ? 2 : 1) {
        const p=waterPoints[j];
        const v=r+p.s9*c+p.c9*s+p.c18*ct+p.s18*st;
        surface.lineTo(p.x*v,p.y*v*.135 + .00009*v*v);
      }
      surface.stroke();
    }
    for(let j=0;j<95;j++) {
      const y = j-33;
      const x = (9*Math.sin(j*57+time*2)+13*Math.sin(j*22-time))* (1+j*.017);
      surface.globalAlpha = .6*Math.sin(j*1.7+time)**4 * Math.sin(j*Math.PI/95);
      surface.fillStyle = light ? '#fff' : '#c6eeff';
      surface.fillRect(x-32,y,64+30*Math.sin(7*j+time),1.3);
    }
    // Bright broken caustics on the cyan and violet sides of the surface.
    for(let j=0;j<caustics.length;j++){
      const {x,y,width,phase,alpha}=caustics[j];
      const flicker = Math.sin(phase - time*1.5);
      surface.globalAlpha = Math.pow(Math.abs(flicker),12)*alpha;
      surface.fillStyle = x < -80 ? '#55eaff' : x > 100 ? '#de97ff' : '#fff';
      surface.fillRect(x,y+Math.sin(time+j)*3, width,1.9);
    }
    surface.restore();

    // Refract thin horizontal slices, with greater displacement in the foreground.
    const rw = reflection.width, rh = reflection.height;
    pool.save();
    pool.resetTransform();
    pool.clearRect(0,0,rw,rh);
    const step = Math.max(1,Math.round(rh/(compact || constrained ? 64 : 120)));
    for (let y=0; y<rh; y+=step) {
      const f=y/rh;
      const bend = Math.sin(f*135+time*1.5) + .6*Math.cos(f*297-time*2.4);
      const dx = rw*.012*f*bend;
      const dy = rh*.009*f*Math.sin(f*83-time*2);
      pool.globalAlpha = .68 + .28*Math.sin(f*177+time);
      pool.drawImage(reflection,0,y+dy,rw,step,dx,y,rw,step);
    }
    pool.restore();
    const age = time-ripple;
    if(age<2) {
      for(let n=0;n<3;n++){
        const f = (age-n*.18)/1.64;
        if(f<=0 || f>=1) continue;
        pool.beginPath();
        pool.ellipse(width*origin,cy,w*.71*f,w*.12*f,0,0,tau);
        pool.strokeStyle = light ? '#5362f1' : '#a6ffff';
        pool.globalAlpha = (1-f)**2;
        pool.lineWidth=2;
        pool.stroke();
      }
      pool.globalAlpha=1;
    }
  }

  // A moving specular highlight follows the edge of the glass.
  function glint(intro) {
    const angle=-2.24 + yaw*1.8 + pitch*.72 + .22*Math.sin(time*.81) - intro*2.6;
    const radius=w*rim*(1-.18*intro);
    front.save();
    front.translate(w*.5,h*.42);
    front.rotate(angle);
    const spectrum=front.createLinearGradient(0,-radius,0,radius);
    const colors=light ? ['#744aff00','#553eff','#00b6ff','#fff','#0074df','#c33cf000']
                       : ['#965aff00','#bc7bff','#8effff','#fff','#53ddff','#468bff00'];
    colors.forEach((c,j)=>spectrum.addColorStop(j/5,c));
    front.strokeStyle=spectrum;
    for(const size of [1.06,1.025,.985]){
      front.save();
      front.scale(size,size);
      front.lineWidth=Math.max(1,w*(size<1?.005:.002));
      front.globalAlpha=size<1?.96:.5;
      front.beginPath();
      front.arc(0,0,radius,-1.56,1.56);
      front.stroke();
      front.restore();
    }
    front.restore();
    const x=w*.5+radius*Math.cos(angle), y=h*.42+radius*Math.sin(angle);
    const r=w*(.073+.07*intro+.036*Math.exp(-4*(time-burst)));
    front.save();
    front.translate(x,y);
    front.rotate(-.16+yaw*.2);
    const halo=front.createRadialGradient(0,0,0,0,0,r);
    halo.addColorStop(0,'white');
    halo.addColorStop(.09,'#edffff');
    halo.addColorStop(.32,light?'#439aff88':'#5efaff99');
    halo.addColorStop(1,'#528bff00');
    front.fillStyle=halo;
    front.fillRect(-r,-r,2*r,2*r);
    for(const length of [1.85,.75]) {
      front.save();
      front.scale(length,.056);
      front.fillRect(-r,-r,2*r,2*r);
      front.restore();
      front.rotate(Math.PI/2);
    }
    front.restore();
  }

  function draw(force = false, scrolling = false) {
    if(!w) return;
    const now = time*1000;
    const lightBackground = constrained || compact || scrolling;
    // Stagger expensive background passes so a pointer update can land between them.
    if (force || now >= nextVeil) {
      paintVeil();
      nextVeil = now + 1000/(lightBackground ? 7 : 12);
    }
    const waterDue = force || now >= nextWater-1;
    if(waterDue) {
      for (const animation of drift) animation.currentTime = now;
      water();
      nextWater = advance(nextWater,now,1000/(lightBackground ? 15 : 20));
    }
    back.clearRect(0,0,w,h);
    front.clearRect(0,0,w,h);
    const deferHalo = waterDue && (lightBackground || drag) && now-nextHalo < 35;
    if(force || (now >= nextHalo-1 && !deferHalo)) {
      halo.clearRect(0,0,w,h);
      corona(halo);
      nextHalo = advance(nextHalo,now,1000/(lightBackground ? 10 : 15));
    }
    const intro=opening && !motion.matches ? Math.max(0,1-time/1.15)**3 : 0;
    burstLight();
    glint(intro);
    veil.style.translate=(-yaw*3)+'% '+(-pitch*2)+'%';
    updateLabels(true);
    const scale=1-.18*intro-.034*Math.sin(Math.min(1,(time-burst)/.6)*Math.PI);
    portrait.style.transform = 'perspective('+w*2+'px) rotateY('+yaw*9+'deg) rotateX('+(-pitch*7)+'deg) scale('+scale+')';
    return waterDue;
  }

  function badgeAngle(i,j) {
    return j*tau/(chips.length/2)+(i ? .32-phase : .16+phase);
  }

  function updateLabels(paintTracks) {
    const labels = [];
    const count=chips.length/2;
    for(let i=0;i<2;i++) {
      const point = track(i);
      if(paintTracks) {
        arc(back,point,Math.PI,i);
        arc(front,point,0,i);
      }
      for(let j=0;j<count;j++) {
        const slot=j*2+i;
        const p=point(badgeAngle(i,j));
        labels.push({...p,slot,chip:chips[slot],size:metrics[slot]});
      }
    }
    placeChips(labels);
  }

  function tick(now) {
    frame=0;
    if(!visible || document.hidden || motion.matches || !w) return;
    const interval = 1000/60;
    if(now >= nextFrame-1 || now-last >= interval-1) {
      nextFrame = advance(nextFrame,now,interval);
      // Include compositor stalls, even when the user isn't dragging.
      if (last) {
        lateFrames = Math.min(12, Math.max(0, lateFrames + (now-last > 27 ? 2 : -.25)));
        if (lateFrames >= 6) constrained = true;
      }
      const dt=last ? Math.min(.05,(now-last)/1000) : 1/60;
      last=now;
      time+=dt;
      const follow = 1-Math.exp(-dt*6);
      yaw+=(aimX-yaw)*follow;
      pitch+=(aimY-pitch)*follow;
      for(const [i,size] of metrics.entries()) {
        size.zoom+=((chips[i]===hovered ? 1.09 : 1)-size.zoom)*(1-Math.exp(-dt*16));
      }
      const step=pendingDrag*(1-Math.exp(-dt*32));
      pendingDrag-=step;
      phase+=step;
      cruise+=((hovered ? .032 : .13)-cruise)*follow;
      if(!drag?.moved) {
        const decay = Math.exp(-dt*4);
        phase+=dt*(cruise+.65*Math.exp(-3*(time-burst))) + speed*(1-decay)/4;
        speed*=decay;
      }
      // Keep transforms responsive even if the canvas layers need a lower cadence.
      // Idle light trails update at 30 Hz while badges stay on the 60 Hz path.
      const scrolling = now < scrollingUntil;
      const limitCanvas = constrained || scrolling || (!drag && time > 1.2 && time-burst > .8);
      if(limitCanvas && time*1000 < nextCanvas-1) {
        updateLabels(false);
        start();
        return;
      }
      nextCanvas = limitCanvas ? advance(nextCanvas,time*1000,1000/30) : 0;
      const began = performance.now();
      // Compare frames doing similar work. Skipping water must not itself trigger
      // a return to full detail on the very next frame.
      const paintedWater = draw(false, scrolling);
      if (paintedWater) {
        drawCost += (Math.min(24,performance.now()-began)-drawCost)*.12;
        if (drawCost > 3.5) constrained = true;
        else if (drawCost < 1.8 && lateFrames === 0) constrained = false;
      }
    }
    start();
  }
  function start(){
    if(visible && !document.hidden && !motion.matches && !frame) frame=requestAnimationFrame(tick);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame=last=nextFrame=0;
  }
  window.addEventListener('scroll',()=>{
    pointer=null;
    // Keep orbit transforms running through touch scrolling and momentum.
    scrollingUntil=performance.now()+100;
  },{passive:true});
  hero.addEventListener('pointermove', e=>{
    if(motion.matches || e.pointerType==='touch') return;
    const b=drag?.heroBounds || hero.getBoundingClientRect();
    aimX=Math.max(-1,Math.min(1,2*(e.clientX-b.left)/b.width-1));
    aimY=Math.max(-1,Math.min(1,2*(e.clientY-b.top)/b.height-1));
  });
  hero.addEventListener('pointerleave',()=>{aimX=aimY=0;});
  stage.addEventListener('dragstart', e=>e.preventDefault());
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || motion.matches) return;
    pointer=null;
    speed=0;
    drag={id:e.pointerId,x:e.clientX,stamp:e.timeStamp,moved:false,
      bounds:stage.getBoundingClientRect(),heroBounds:hero.getBoundingClientRect()};
    followTouch(e);
    e.target.setPointerCapture(e.pointerId);
  });
  function followTouch(e) {
    if(e.pointerType!=='touch') return;
    const b=drag.bounds;
    aimX=Math.max(-1,Math.min(1,2*(e.clientX-b.left)/b.width-1));
    aimY=Math.max(-1,Math.min(1,2*(e.clientY-b.top)/b.height-1));
  }
  function release(e) {
    if(!drag || drag.id!==e.pointerId) return;
    if(e.pointerType==='touch') aimX=aimY=0;
    drag=null;
  }
  stage.addEventListener('pointerleave',()=>{pointer=null;});
  stage.addEventListener('pointermove',e=>{
    if(!drag && e.pointerType==='mouse' && !motion.matches) {
      const b=stage.getBoundingClientRect();
      pointer={x:e.clientX-b.left,y:e.clientY-b.top};
    }
    if(!drag || drag.id!==e.pointerId) return;
    followTouch(e);
    const dx=e.clientX-drag.x;
    if(!drag.moved && Math.abs(dx)<4) return;
    drag.moved=true;
    const angle=dx*4/w;
    pendingDrag+=angle;
    const elapsed=Math.max(1,e.timeStamp-drag.stamp);
    speed=Math.max(-2,Math.min(2,angle*1000/elapsed));
    drag.stamp=e.timeStamp;
    drag.x=e.clientX;
  });
  stage.addEventListener('pointerup',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    if(drag.moved && e.timeStamp-drag.stamp>80) speed=0;
    if(!drag.moved) {
      origin=.5+(e.clientX-stage.getBoundingClientRect().left-w/2)/(w*1.62);
      ripple=time;
      if(e.target.closest('.avatar-circle')) burst=time;
    }
    release(e);
  });
  stage.addEventListener('lostpointercapture',release);
  stage.addEventListener('pointercancel',release);
  portrait.addEventListener('click',e=>{
    if(!e.detail && !motion.matches){ origin=.5; ripple=burst=time; }
  });
  motion.addEventListener('change',()=>{
    pause();
    pointer=drag=null;
    yaw=pitch=aimX=aimY=speed=pendingDrag=0;
    burst=ripple=-10;
    resize(true);
  });
  document.addEventListener('visibilitychange',()=>document.hidden ? pause() : start());
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) start(); else pause();
  }).observe(stage);
  new MutationObserver(()=>resize()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const layout = new ResizeObserver(()=>resize());
  layout.observe(stage);
  layout.observe(portrait);
  chips.forEach(chip=>layout.observe(chip));
  document.fonts.ready.then(()=>resize());
})();

// Draw each chapter's orbital sculpture once, outside the translated heading.
(() => {
  const chapters = [...document.querySelectorAll('main section:not(#hero)')];
  const art = chapters.map(section => {
    const canvas = document.createElement('canvas');
    canvas.className = 'chapter-art';
    canvas.setAttribute('aria-hidden','true');
    section.prepend(canvas);
    const heading=section.querySelector('h2');
    const align=()=>{
      let top=0, el=heading;
      while(el && el!==section) { top+=el.offsetTop; el=el.offsetParent; }
      canvas.style.top=(top+heading.offsetHeight/2)+'px';
    };
    const layout=new ResizeObserver(align);
    layout.observe(section);
    layout.observe(heading);
    return canvas;
  });
  function renderChapter(canvas, i){
    const theme = document.documentElement.dataset.theme;
    // Keep the same aspect ratio, without rasterizing 1200px for a small phone.
    const width = Math.min(1200, Math.ceil(canvas.clientWidth*devicePixelRatio/100)*100);
    if (!width || (canvas.dataset.painted === theme && canvas.width === width)) return;
    canvas.dataset.painted = theme;
    const light = theme === 'light';
    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    canvas.width=width;
    canvas.height=width*.4;
    ctx.scale(width/1200,width/1200);
    ctx.translate(600,240);
    const ink=ctx.createLinearGradient(-520,-80,500,90);
    const palette=light?['#035aff','#009acb','#6028ed','#aa31db']:['#399aff','#50fffd','#897aff','#fa96ff'];
    if(i%2) palette.reverse();
    palette.forEach((c,k)=>ink.addColorStop(k/3,c));
    ctx.strokeStyle=ink;
    const glow=ctx.createRadialGradient(0,0,0,0,0,480);
    glow.addColorStop(0,palette[2]+'50');
    glow.addColorStop(.55,palette[1]+'26');
    glow.addColorStop(1,palette[1]+'00');
    ctx.fillStyle=glow;
    ctx.fillRect(-600,-240,1200,480);
    for(let n=0;n<=48;n++){
      const f=n/48;
      ctx.beginPath();
      if(i===5){
        ctx.ellipse(0,0,400+f*150,65+f*60,-.21+f*.14,0,Math.PI*2);
      } else {
        const step = width <= 600 ? 8 : 4;
        for(let x=-600;x<=600;x+=step){
          const a=x/148+i*1.4;
          const y=90*Math.sin(a+f*1.7)+55*Math.cos(a*1.54-f*2)+90*(f-.5);
          ctx.lineTo(x,y);
        }
      }
      ctx.globalAlpha=n%12===0 ? .85 : .24;
      ctx.lineWidth=n%12===0?2.6:1.4;
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    for(let j=1;j<=34;j++){
      const x=500*Math.sin(j*12.4+i),y=175*Math.cos(j*3.74);
      const r=j%6?2:5;
      ctx.fillStyle=light?palette[j%4]:'#fff';
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
      if(r===5){
        ctx.fillRect(x-17,y-1,34,2);
        ctx.fillRect(x-1,y-17,2,34);
      }
    }
  }
  const nearby = new Set();
  const sizes = new ResizeObserver(entries=>{
    for (const {target} of entries) renderChapter(target,art.indexOf(target));
  });
  const preload = new IntersectionObserver(entries=>{
    for(const {target, isIntersecting} of entries) {
      if(isIntersecting) {
        nearby.add(target);
        sizes.observe(target);
        renderChapter(target,art.indexOf(target));
      } else {
        nearby.delete(target);
        sizes.unobserve(target);
      }
    }
  },{rootMargin:'300px 0px'});
  art.forEach(canvas=>preload.observe(canvas));
  new MutationObserver(()=>{
    nearby.forEach(canvas=>renderChapter(canvas,art.indexOf(canvas)));
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries) entry.target.classList.toggle('in-frame',entry.isIntersecting && entry.intersectionRatio >= .15);
  },{threshold:.15});
  art.forEach(canvas=>watch.observe(canvas));
  watch.observe(document.querySelector("footer"));
})();
