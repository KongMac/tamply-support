// Tamply · dial-in still life. Coordinates in a 520 × 460 studio frame.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const W = 520, H = 460, X = W / 2;
  const {sin, cos, min, max} = Math;
  const mix = (a, b, f) => a + (b - a) * f;
  const body = 'M110 219 Q123 322 136 393 Q139 414 166 421 C216 438 304 438 354 421 Q381 414 384 393 Q397 322 410 219';
  const foot = 'M137 393 C142 441 378 441 383 393';
  const bowl = 'M119 219 Q133 318 148 379 C150 417 370 417 372 379 Q387 318 401 219';
  const chrome = ['#261b13','#72523b','#f6e3c9','#887970','#302927','#151414','#5a524d','#e9e4dc','#fff','#a69580','#382d25','#14110f','#110e0c','#5c4935','#f0c38e','#2d2017'];
  const glass = ['#fffff58c','#634b3933','#e1effe12','#1812110c','#23151008','#34150303','#f6c78908','#573b270d','#99887b17','#ffe1b46b'];
  const light = '#fff2da';
  const layout = p => {
    // The tapered glass has a smaller cross-section near its foot.
    const height = (Math.cbrt(1 + p * (1.22 ** 3 - 1)) - 1) / .22;
    return {y: 379 - 125 * height, rx: 112 + 22 * height, ry: 26 + 5 * height};
  };

  window.BrewPour = function (canvas) {
    const screen = canvas.getContext('2d');
    if (!screen) return {set() {}, destroy() {}};
    let c, back, front, foam, scale = 0;
    let progress = 0, running = false, dead = false, visible = true;
    let frame = null, last = null, elapsed = 0;
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    function ramp(g, colors) {
      colors.forEach((stop, i) => {
        if (Array.isArray(stop)) g.addColorStop(...stop);
        else g.addColorStop(i / (colors.length - 1), stop);
      });
      return g;
    }
    const horizontal = (x, w, colors) => ramp(c.createLinearGradient(x, 0, x+w, 0), colors);
    const vertical = (y, h, colors) => ramp(c.createLinearGradient(0, y, 0, y+h), colors);
    function paint(fill, stroke, width, path) {
      if (fill) { c.fillStyle = fill; path ? c.fill(path) : c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; path ? c.stroke(path) : c.stroke(); }
    }
    function shape(d, fill, stroke, width = 1) {
      paint(fill, stroke, width, new Path2D(d));
    }
    function oval(x, y, rx, ry, fill, stroke, width = 1, from = 0, to = TAU) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, from, to);
      paint(fill, stroke, width);
    }
    function soft(x, y, rx, ry, color) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color.slice(0,7)+'00');
      c.fillStyle = grad;
      c.fillRect(-1,-1,2,2);
      c.restore();
    }
    function glint(x,y,size) {
      soft(x,y,size*3,size*2,'#ffdaad38');
      soft(x,y,size*2,.9,'#fff9efda');
      soft(x,y,.8,size,'#ffffffd0');
    }
    function machine() {
      // The lower face sits behind the fork. Its reflection bends around the rim.
      oval(X,-3,157,48,vertical(-8,55,['#080605','#3a2b20','#120e0b','#6a4f36','#100d0a']), '#996b45',1);
      oval(X,7,132,31,null,'#c3916259',1.4);
      shape('M98 -5 L102 6 C106 47 414 47 418 6 L422 -5',horizontal(98,324,chrome),'#d0b9a1',.8);
      for (const [y,col,w] of [[1,'#191510',2],[3,'#fdf3de',1],[7,'#49392f',2],[8,'#f7d59d',.8]]) {
        shape('M102 '+y+' c5 40 311 40 316 0',null,col,w);
      }
      shape('M212 28 L216 52 C219 68 301 68 304 52 L308 28 Q260 32 212 28',horizontal(212,96,chrome),'#846b53',.9);
      oval(X,50,44,10,'#0c0a08','#e7d7c0',.8);
      // Cast metal spouts, polished edges, recessed bore and reflected coffee.
      for (const side of [-1,1]) {
        c.save();
        c.translate(X,0);
        c.scale(side,1);
        const pipe='M-4 47 C17 45 39 41 52 48 Q67 54 66 71 L63 91 Q50 98 33 91 L31 76 Q29 70 16 73 Q4 75 -4 82Z';
        shape(pipe,vertical(43,49,['#221813','#876f59','#ede6db','#5f554c','#181311','#070605','#584331','#bd8a52','#1b110b']),'#413126');
        c.save();
        c.clip(new Path2D(pipe));
        soft(60,70,16,41,'#dac7b3bd');
        soft(44,72,13,38,'#060503fa');
        shape('M33 91 Q32 56 24 48 Q45 53 46 92Z',horizontal(27,18,['#26190a00','#fff9e880','#ffdfac00']));
        shape('M52 92 Q57 58 43 45 Q61 48 61 91Z',horizontal(46,16,['#a2958111','#fff6da','#fffcef','#65513f23']));
        shape('M0 65 Q50 46 62 63 Q41 55 0 69Z','#090907ce');
        shape('M-3 52 Q48 39 61 54',null,'#fff8ea',1.2);
        c.restore();
        oval(48,91,15,5.2,'#3d291a','#fff1d8',1.25);
        oval(48,91,11.7,3.3,'#0a0604','#856348',1);
        oval(48,92,6.5,1.8,'#81431a');
        glint(58,56,5);
        c.restore();
      }
      shape('M228 43 Q260 48 292 43 L289 60 Q285 70 260 82 Q235 70 231 60Z',horizontal(226,68,['#2c2119','#a59d92','#f9e4c7','#69523e','#2f241c','#100c09','#5f4830','#2a1e16']));
      shape('M229 45 Q260 52 291 45',null,'#fff7e2',1.2);
      shape('M235 62 Q260 77 285 62 Q260 92 235 62','#100a05');
      shape('M236 65 Q260 88 284 65',null,'#746353',.75);
      glint(167,27,10);
    }
    function rear() {
      soft(263,425,238,35,'#000000eb');
      soft(263,425,160,21,'#000000e0');
      soft(256,428,188,18,'#ea99413d');
      soft(260,309,186,149,'#f8963820');
      shape(body,horizontal(110,300,glass),'#ffe4c16a',1.4);
      oval(X,390,123,35,vertical(354,68,['#2717132a','#e3a06433','#28201e7a','#f9cf9169','#291811']), '#e1b37a6e',2);
      oval(X,382,112,26,'#180e0861','#ffca8d40',2);
      oval(X,219,150,35,vertical(180,69,['#e8cfb636','#62422510','#29140712','#a3c0cc1c']),'#ffefd9ae',1.45);
      oval(X,219,145,31,null,horizontal(115,290,glass),2.5);
      oval(X,219,141,29,null,'#fff1df55',1);
      oval(X,219,149,34,null,'#fff5e9ed',1.4,3.4,4.46);
      oval(X,219,149,34,null,'#e3eeff9c',1,4.9,5.9);
      glint(167,192,8);
      machine();
    }
    function facade() {
      const reflections=horizontal(110,300,[
        [0,'#fffffdab'],[.045,'#fff6e800'],[.09,'#130902be'],[.15,'#604b3000'],
        [.19,'#fff9f334'],[.22,'#fff9f310'],[.37,'#fffaf800'],[.81,'#ebffff04'],
        [.86,'#180e0770'],[.934,'#fce0bd14'],[.975,'#c0b7a95e'],[1,'#fff6cedf']]);
      shape(body+' C410 265 110 265 110 219',reflections);
      shape('M112 220 Q123 340 140 392 L120 228Z','#fffff683');
      shape('M124 231 L147 244 Q156 344 166 401 L151 395Z',vertical(230,171,['#ffffff64','#fffaeb1a','#fff3d103','#fcf0db48']));
      shape('M149 244 L155 246 L171 395Z','#ffffff48');
      shape('M407 222 Q397 329 381 391 L397 239Z','#fff4d4ac');
      shape('M389 236 L396 233 Q385 344 370 401 L360 406Z',vertical(226,180,['#d6ebff39','#c6dfff12','#fbe0bd47']));
      shape(bowl,null,'#f9d4a040',1);
      oval(X,219,150,35,null,'#e8e0cf9e',2.7,0,Math.PI);
      oval(X,219,147,32,null,'#2a1a11b0',2.1,0,Math.PI);
      oval(X,219,143,31,null,'#ffffff57',1,0,Math.PI);
      oval(X,219,150,35,null,'#fffbefed',2,1.85,2.93);
      oval(X,219,150,35,null,'#fff1d9df',1.55,.14,1.12);
      shape('M138 393 C142 433 378 433 382 393 Q380 411 348 420 C306 434 214 434 172 420 Q141 411 138 393',horizontal(138,244,chrome));
      shape(foot,null,'#ffdb9a8a',2);
      shape('M143 390 Q157 426 314 420 Q161 428 143 390','#fff4ddaa');
      shape('M379 391 Q362 417 291 420 Q369 419 379 391','#ffc590b0');
      for(let mark=5;mark<=45;mark+=5) {
        const {rx,y,ry}=layout(mark/46);
        const long=mark%10===0;
        const angle=.89;
        oval(X,y,rx+5,ry+2,null,long?'#fff2d6b0':'#ffe9c87d',long?1.55:1,angle-(long ? .19 : .095),angle);
      }
      glint(138,239,6);
      glint(374,242,8);
      glint(166,412,7);
      glint(343,423,7);
    }
    function texture() {
      let seed = 9321;
      const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
      c.translate(260,230);
      c.scale(2,2);
      c.fillStyle = horizontal(-125,250,['#9c4821','#db8b36','#efa841','#cf782e','#713216']);
      c.fillRect(-131,-116,262,232);
      soft(-52,0,145,32,'#ffe396b2');
      soft(74,-12,112,26,'#974714a2');
      for (let k=0;k<90;k++) {
        const x=rand()*260-130,y=rand()*64-32;
        soft(x,y,7+rand()*54,1+rand()*10,k%2?'#65270855':'#ffe49c6b');
      }
      for(let i=0;i<1350;i++) {
        const a = rand()*TAU, radius = 1-rand()**2;
        const x = 126*radius*cos(a), y = 29*radius*sin(a);
        const r = .2 + rand()**4*1.25;
        oval(x,y,r,r*.68,rand()>.42?'#59200677':'#ffdda285');
        if (r>1) oval(x-.2,y-.44,r*.55,.24,'#fff1b887');
      }
    }
    function coffee({y,rx,ry},t) {
      if(!progress) return;
      c.save();
      c.globalAlpha = min(1,progress*50);
      c.clip(new Path2D(bowl+'Z'));
      const skin = min(13,progress*120);
      c.fillStyle=vertical(y,404-y,['#ec9941','#a04415','#562007','#311007','#1d0905','#130603']);
      c.fillRect(111,y,300,420-y);
      soft(175,354,76,115,'#eb650937');
      soft(341,386,64,82,'#be400541');
      soft(255,396,104,28,'#040203ad');
      soft(290,332,54,95,'#bc400018');
      for(let i=0;i<25;i++) {
        const x=167+((i*79)%185);
        const py=y+ry+(407-y-ry)*((i*.62-t*.071+100)%1);
        oval(x,py,.4+(i%3)*.29,.65,'#ffb05758');
      }
      // Head seen through the curved front wall and its fine dark meniscus.
      for(let i=6;i>=0;i--) {
        oval(X,y+skin*i/6,rx,ry, ['#dc8223','#f3bd64','#dda04d','#c58235','#ac6226','#994513','#733114'][i]);
      }
      oval(X,y,rx,ry,'#df9132','#ffce80',1.3);
      c.save();
      c.clip();
      c.translate(X,y);
      c.scale(rx/126,ry/29);
      c.drawImage(foam,-130,-115,260,230);
      for(const sign of [-1,1]) {
        const x = sign*44;
        for(let i=0;i<10;i++) {
          const a=i*.93+sign*t*.52;
          const span=1.6+.7*sin(i+sign);
          c.beginPath();
          for (let j=0;j<=24;j++) {
            const angle=a+j/24*span;
            const r=12+i*4+2*cos(angle*4+t)+4*sin(angle*2-sign*t)+j*.32;
            c.lineTo(x+cos(angle)*r, sin(angle)*r*.29 + i*.38 - 1);
          }
          paint(null,i%3?'#ffe4a96b':'#722b1457',.5+(i%4)*.52);
        }
        if (running) {
          const f=1+(sin(t*12+sign)*.11);
          soft(x,1,18*f,6*f,'#a23f04fa');
          oval(x,1,8*f,2*f,'#71230294','#f5b85c',1);
          for(let k=0;k<3;k++) {
            const phase=(t*1.36+k/3+.17*sign+1)%1;
            c.globalAlpha=min(1,progress*50)*(1-phase)*.65;
            oval(x,1,11+phase*31,3+phase*10,null,'#ffe2a3',.8,k*4+t,k*4+t+4.5);
          }
          c.globalAlpha=min(1,progress*50);
        }
      }
      c.restore();
      oval(X,y,rx-1,ry-1,null,'#ffd17a94',1.5);
      oval(X,y,rx-2,ry-2,null,'#63240965',.7,0,Math.PI);
      for(let i=0;i<130;i++){
        const a=i*2.39996;
        const q=.75+.23*((i*71%53)/53);
        const px=X+cos(a)*rx*q;
        const py=y+sin(a)*ry*q+sin(i+t)*.6;
        const r=.25+(i%11===0?1.25:.42);
        oval(px,py,r,r*.74,'#7d350cb8');
        oval(px-r*.22,py-r*.29,r*.5,r*.23,'#fff1a9bd');
      }
      c.restore();
    }
    function stream(sign,y,t) {
      const origin = X+48*sign;
      const depth = y-92;
      const tip = X+sign*44;
      const xAt = f => mix(origin,tip,f) + (.4+.7*f)*sin(t*5+sign*4-f*5);
      const radius = f => (2.2 + 3.6*Math.exp(-f*20) + .42*sin(f*11-t*7+sign) + .23*sin(17*f-t*12))*(1.09-.18*f);
      c.beginPath();
      for (const edge of [-1,1]) {
        for(let i=0;i<=42;i++) {
          const f = edge<0? i/42 : 1-i/42;
          c.lineTo(xAt(f)+edge*radius(f),92+depth*f);
        }
      }
      c.closePath();
      const gold = min(1,.16+progress*.84);
      paint(vertical(92,depth,['#6b2604','#b9520d','#f99f38','#d16914','#f6ae44']),'#fcac4c8c',.45);
      c.save();
      c.clip();
      c.fillStyle='#5f1900';
      c.globalAlpha=.73*(1-gold);
      c.fillRect(origin-12,90,24,depth+5);
      c.globalAlpha=1;
      for (const edge of [-.73,-.34,.51]) {
        c.beginPath();
        for (let i=0;i<=42;i++){
          const f=i/42;
          c.lineTo(xAt(f)+edge*radius(f),92+depth*f);
        }
        paint(null,edge<-.6?'#ffe5a175':edge<0?'#ffca5b8a':'#6a2305ac',edge<-.6 ? .56 : 1.15);
      }
      for(let k=0;k<17;k++) {
        const f=(t*1.24+k*.238+sign*.3+1)%1;
        oval(xAt(f)-.9,92+depth*f,.65,1.8+k%6,'#fff1ba61');
      }
      c.restore();
      soft(origin,94,11,7,'#d66d1544');
      oval(origin,92,4.7,1.7,'#b65e16a0');
      if(progress>0) {
        const x=xAt(1);
        soft(tip,y,15,6,'#ffaa3860');
        oval(x,y+1,5,.95,'#ffe197a4');
        for(let i=1;i<=8;i++){
          const f = (t*2.42+i*.381+sign*.13+1)%1;
          const h = 1-f;
          oval(x+f*(i%2?-1:1)*(i*2.35), y-4*f*h*(4+i)+f*3, .2+h*.64,.24+h*.9,'#ffbd5fa3');
        }
      }
    }
    function layer(draw) {
      const image = document.createElement('canvas');
      image.width = Math.round(W*scale);
      image.height = Math.round(H*scale);
      c=image.getContext('2d');
      c.scale(scale,scale);
      draw();
      return image;
    }
    function render() {
      if (dead || !visible || document.hidden) return;
      const w=canvas.width, h=canvas.height;
      const factor=min(w/W,h/H);
      if(!factor)return;
      if(!back || scale!==factor) {
        scale=factor;
        back=layer(rear);
        front=layer(facade);
        foam=layer(texture);
      }
      c=screen;
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,w,h);
      c.setTransform(scale,0,0,scale,(w-W*scale)/2,(h-H*scale)/2);
      c.drawImage(back,0,0,W,H);
      const level=layout(progress);
      const t=media?.matches ? 0 : elapsed;
      coffee(level,t);
      if(running) {
        stream(-1,level.y,t);
        stream(1,level.y,t);
      }
      c.drawImage(front,0,0,W,H);
    }
    function stop() {
      if(frame!==null) window.cancelAnimationFrame(frame);
      frame=last=null;
    }
    function animate() {
      return running && !dead && visible && !document.hidden && !media?.matches;
    }
    function tick(now) {
      frame=null;
      if(!animate())return;
      if(last===null || now-last>=32) {
        elapsed+=last===null?0:min(.08,(now-last)/1000);
        last=now;
        render();
      }
      frame=window.requestAnimationFrame(tick);
    }
    function sync() {
      stop();
      render();
      if(animate())frame=window.requestAnimationFrame(tick);
    }
    function resize() {
      if(dead)return;
      const w=canvas.clientWidth, h=canvas.clientHeight;
      if(!w||!h)return;
      const d=min(2,window.devicePixelRatio||1,1200/max(w,h));
      const width=Math.round(w*d), height=Math.round(h*d);
      if(width!==canvas.width)canvas.width=width;
      if(height!==canvas.height)canvas.height=height;
      sync();
    }
    const resizeObserver=window.ResizeObserver && new window.ResizeObserver(resize);
    const observer=window.IntersectionObserver && new window.IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      sync();
    });
    resizeObserver?.observe(canvas);
    observer?.observe(canvas);
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',sync);
    media?.addEventListener?.('change',sync);
    resize();
    return {
      set(p, play) {
        if(dead)return;
        const next = Number.isFinite(p) ? min(1,max(0,p)) : 0;
        if(next===progress&&running===!!play)return;
        progress=next;
        const changed=running!==!!play;
        running=!!play;
        if(changed)sync();
        else if(frame===null)render();
      },
      destroy() {
        if(dead)return;
        dead=true;
        stop();
        resizeObserver?.disconnect();
        observer?.disconnect();
        window.removeEventListener('resize',resize);
        document.removeEventListener('visibilitychange',sync);
        media?.removeEventListener?.('change',sync);
        back=front=foam=c=null;
        screen.setTransform(1,0,0,1,0,0);
        screen.clearRect(0,0,canvas.width,canvas.height);
      },
    };
  };
})();
