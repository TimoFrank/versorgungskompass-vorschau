(() => {
  'use strict';
  const paths = new Map();
  function path(d) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  const cl = (v,a,b) => Math.max(a,Math.min(b,v));
  function tint(a,b,t) {
    const aa = parseInt(a.slice(1),16), bb = parseInt(b.slice(1),16);
    return 'rgb('+[16,8,0].map(s => {
      const av = (aa>>s)&255, bv=(bb>>s)&255;
      return Math.round(av+(bv-av)*t);
    }).join(',')+')';
  }
  const roofs = {
    praxis:['#65aeb3','#317481'],klinik:['#b77970','#794e54'],
    pflege:['#a396b4','#786181'],apotheke:['#7aa78a','#47745b']
  };
  function drawCareInlay(c,key,opts={}) {
    const professional = key==='aerzte' || key==='apotheker' || key==='pflegekraefte';
    if (!(professional || Object.hasOwn(roofs,key))) return;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    const lit = cl(Number(opts.intensity)||0,0,1);
    const bright=tint('#e4d7b9','#fff1c6',lit), dark='#202e3a';
    const edge=tint('#a89f8e','#f8cd87',lit);
    const shadow='#293947';
    const glint=tint('#c9ccd0','#ffe7ae',lit);
    const steel=tint('#9aabb1','#c4bb9f',lit*.65);
    const side=tint('#62747c','#8e8d7e',lit*.55);
    function fill(d,v){c.fillStyle=v;c.fill(path(d));}
    function stroke(d,v,w){c.strokeStyle=v;c.lineWidth=w;c.stroke(path(d));}
    function piece(d,v,w=.26) {fill(d,v);stroke(d,dark,w);}
    function ramp(high,low,x1=-5,y1=-8,x2=6,y2=7) {
      const g=c.createLinearGradient(x1,y1,x2,y2);
      g.addColorStop(0,high);g.addColorStop(1,low);return g;
    }
    function carved(d,material) {
      c.save();c.translate(.25,.47);fill(d,'rgba(2,10,27,.80)');c.restore();
      fill(d,material);stroke(d,edge,.38);
    }
    function ellipse(x,y,rx,ry,material,w=0) {
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      if(material){c.fillStyle=material;c.fill();}
      if(w){c.strokeStyle=dark;c.lineWidth=w;c.stroke();}
    }
    function skin(tone){
      const palette={bronze:['#c9a987','#9c7e71'],copper:['#b1937c','#806865'],honey:['#d9c0a6','#ac9986']}[tone];
      return ramp(tint(palette[0],'#f1d4a4',lit*.55),palette[1]);
    }
    function facade(d) {piece(d,ramp(bright,steel));}
    function sidewall(d) {piece(d,ramp(steel,side));}
    function footing(d) {
      c.save();c.translate(.30,.55);fill(d,'rgba(3,12,26,.85)');c.restore();
      fill(d,side);stroke(d,edge,.34);
    }
    function windowRow(x,y,n,gap,width,height){
      for(let j=0;j<n;j++) {
        const a=x+j*gap;
        c.fillStyle=shadow;c.fillRect(a,y,width,height);
        c.fillStyle=steel;c.fillRect(a+.18,y+.16,Math.max(.09,width*.30),height*.60);
        c.fillStyle=bright;c.fillRect(a-.13,y+height,width+.26,.18);
      }
    }
    function pane(d) {piece(d,shadow,.20);}
    function enamel(d){
      const [hi,lo]=roofs[key];
      piece(d,ramp(tint(hi,'#c79462',lit*.45),tint(lo,'#845e44',lit*.35)),.38);
      stroke(d,edge,.17);
    }
    if (key==='praxis') {
      // Two-storey corner surgery with an incised stethoscope on its mansard.
      footing('M-9 6.6 4.9 7.6 9.4 5.5 8.4 5 -8.7 5.7Z');
      sidewall('M4.1 -1.8 8.5 -4 8.5 5.1 4.1 7Z');
      facade('M-8 -2.6 4.1 -1.8 4.1 7 -8 6.2Z');
      enamel('M-8.9 -2.6 -6.6 -8 4.7 -7.1 4.5 -1.4Z');
      enamel('M4.5 -1.4 4.7 -7.1 7.8 -6.4 9.1 -3.9Z');
      stroke('M-6.4 -7.7 4.4 -6.85M-8.5 -2.45 4.45 -1.6 8.8 -3.7',bright,.27);
      c.save();c.translate(-2.0,-4.7);c.scale(1.22,1.14);c.translate(2,4.7);
      stroke('M-4.1 -6.7 -4.2 -5.55Q-4.4 -3.8 -2.85 -3.72Q-1.42 -3.6 -1.19 -5.17L-1.02 -6.37M-2.85 -3.72Q-3 -2.6 -1.5 -2.63Q-.19 -2.62 -.1 -3.86',bright,.54);
      c.beginPath();c.arc(.04,-4.3,.46,0,Math.PI*2);c.strokeStyle=bright;c.lineWidth=.5;c.stroke();c.restore();
      pane('M-6.8 -.9 -2.3 -.57 -2.3 2.38 -6.8 2.07Z');
      stroke('M-4.65 -.66 -4.65 2.12M-6.65 .64 -2.5 .96',steel,.25);
      pane('M-.85 -.45 2.1 -.3 2.1 6.52 -.85 6.3Z');
      stroke('M.60 -.24 .60 6.25M-.6 2.64 1.89 2.80',steel,.25);
      stroke('M-7.1 3 -2.5 3.3M-7.1 3.9 -3.2 4.2',side,.27);
      piece('M-1.6 -.28 2.4 .02 3.3 -.46 -.7 -.78Z',bright,.18);
      stroke('M5.5 -.9 5.5 2.3M7.2 -1.7 7.2 1.6',dark,.83);
      piece('M-1.73 6.22 2.39 6.53 3.08 6.18 3.08 6.67 2.51 7.12 -2.09 6.79Z',ramp(glint,side),.16);
      ellipse(2.95,1.13,.51,.45,bright,.17);
      stroke('M-7.8 6.11 3.9 6.92 8.2 5.08',glint,.23);
    } else if (key==='klinik') {
      // Hospital ward tower and its separate low entrance wing.
      footing('M-10.25 6.15 5.75 8 10.05 5.65 8.9 5 -9.4 5.4Z');
      sidewall('M.45 -7.7 3.95 -9.35 3.95 5.45 .45 7.4Z');
      facade('M-7.85 -8.2 .45 -7.7 .45 7.4 -7.85 6.45Z');
      piece('M-8.2 -8.33 -4.75 -9.66 4.16 -9.27 .5 -7.61Z',ramp(glint,side),.24);
      enamel('M-6.97 -7.32 -.45 -6.9 -.45 -2.48 -6.97 -2.91Z');
      fill('M-4.68 -6.61 -3.37 -6.53 -3.37 -5.49 -2.09 -5.4 -2.09 -4.29 -3.37 -4.38 -3.37 -3.32 -4.68 -3.4 -4.68 -4.47 -5.98 -4.55 -5.98 -5.67 -4.68 -5.58Z',bright);
      for(let r=0;r<3;r++) windowRow(-6.95,-1.95+2.35*r,3,2.05,1.22,1.32);
      stroke('M1.61 -6.76 1.61 1.95M2.81 -7.37 2.81 1.28',shadow,.61);
      facade('M.32 .3 6.06 .81 6.06 7.31 .32 6.77Z');
      sidewall('M6.06 .81 9.19 -.73 9.19 5.47 6.06 7.31Z');
      piece('M.03 .15 3.1 -1.38 9.55 -.82 6.22 1Z',ramp(glint,side),.27);
      windowRow(1.08,1.73,2,2.11,1.37,1.36);
      pane('M1.55 4.1 4.85 4.4 4.85 7.02 1.55 6.75Z');
      piece('M-.4 3.92 4.95 4.35 6.45 3.56 1.1 3.12Z',edge,.21);
      stroke('M-.23 4.19 -.23 6.59M4.87 4.62 4.87 7.02',dark,.3);
      // Small glazed entrance canopy and a parked ambulance by the side wing.
      piece('M4.51 5.12 8.45 5.41 9.78 6.30 10.21 6.76 10.08 7.58 4.28 7.15Z',ramp(glint,'#a8afab'),.28);
      fill('M4.80 6.17 8.68 6.48 8.63 6.91 4.76 6.62Z','#a15f57');
      piece('M8.07 5.54 8.68 5.59 9.48 6.27 8.05 6.14Z',shadow,.15);
      ellipse(5.39,7.18,.54,.58,dark);ellipse(9.14,7.44,.53,.54,dark);
      fill('M5.55 4.74 6.42 4.82 6.40 5.27 5.49 5.16Z','#809eb4');
    } else if (key==='pflege') {
      // A low garden house with a timber gable, heart, veranda and mature tree.
      footing('M-10 6.45 6.1 7.72 10.15 6.05 7.98 5.31 -9.47 5.64Z');
      sidewall('M1.28 -1.48 6.05 -3.1 6.05 5.15 1.28 6.96Z');
      facade('M-8.13 -.94 -4.24 -6 1.28 -1.48 1.28 6.96 -8.13 6.17Z');
      enamel('M-9.25 -.7 -4.62 -7.83 -3.5 -7.52 2.13 -1.62 1.09 -.77 -4.31 -5.73 -8.3 -.05Z');
      enamel('M-4.57 -7.79 .1 -9.06 7.15 -3.25 2.13 -1.62Z');
      stroke('M-4.36 -7.71 .10 -8.88 6.78 -3.32',bright,.25);
      c.save();c.translate(-4.13,-1.45);c.scale(1.26,1.26);c.translate(4.13,1.45);
      fill('M-4.03 .5Q-7.05 -1.2 -5.83 -2.5Q-5.08 -3.09 -4.14 -2.11Q-3.05 -3.17 -2.34 -2.33Q-1.51 -1.16 -4.03 .5Z','#81536f');c.restore();
      stroke('M-6.98 2.01 -6.98 5.6M-3.97 2.22 -3.97 5.87M-.75 2.36 -.75 6.11',side,.41);
      piece('M-8.71 1.93 .32 2.6 1.27 1.96 -7.76 1.31Z',bright,.27);
      stroke('M-8.05 4.19 .32 4.85M-8.05 5.26 .32 5.93M-5.84 4.51 -5.84 5.24M-2.51 4.73 -2.51 5.61',dark,.34);
      const leaves='M6.05 1.82Q3.56 1.32 4.46 -.92Q3.64 -2.54 5.40 -3.53Q6.0 -5.33 7.79 -4.81Q9.37 -5.15 9.97 -3.2Q11.68 -2.02 10.5 -.5Q11.04 1.08 9.14 1.72Q7.56 2.62 6.05 1.82Z';
      piece(leaves,ramp('#9ba99a','#5e7b75'),.35);
      stroke('M4.62 -.97Q4.08 -2.46 5.55 -3.35Q6.18 -4.92 7.59 -4.62',glint,.30);
      stroke('M7.50 5.84 7.50 1.19M7.5 3.01 8.93 .89M7.5 2.34 6.25 .64',edge,.55);
    } else if (key==='apotheke') {
      // Street pharmacy with the Bowl of Hygieia and a striped shop awning.
      footing('M-9.1 6.35 5.29 7.60 9.50 5.50 8.66 4.88 -8.71 5.44Z');
      sidewall('M4.48 -6.43 8.68 -8.03 8.68 5.13 4.48 7.18Z');
      facade('M-8.06 -7.56 4.48 -6.43 4.48 7.18 -8.06 6.07Z');
      piece('M-8.51 -7.68 -4.31 -9.24 8.99 -8.08 4.63 -6.35Z',ramp(glint,side),.25);
      enamel('M-7.56 -7.02 4.03 -5.99 4.03 -1.08 -7.56 -2.06Z');
      c.save();c.translate(-1.69,-4.06);c.scale(1.29,1.08);c.translate(1.69,4.06);
      fill('M-4.39 -4.43 .94 -3.99Q.27 -2.71 -1.20 -2.66L-1.24 -2.13 -.17 -2.03 -.18 -1.74 -3.12 -1.99 -3.09 -2.30 -1.95 -2.19 -1.94 -2.72Q-3.60 -3.02 -4.39 -4.43Z',bright);
      stroke('M-3.31 -4.97Q-2.65 -5.64 -1.66 -5.51Q-.92 -6.66 -.24 -5.95Q.59 -5.04 -.60 -4.78Q-1.15 -4.67 -1.75 -4.93',bright,.49);c.restore();
      piece('M-7.49 .53 3.42 1.47 3.42 6.64 -7.49 5.78Z',shadow,.17);
      stroke('M-2.06 1.1 -2.06 6.17M.72 1.22 .72 6.43',bright,.37);
      stroke('M-6.86 3.24 -2.66 3.61M1.19 4.0 2.95 4.15',side,.20);
      const awning='M-7.88 -1.79 4.22 -.77 3.64 1.44 -8.85 .33Z';
      enamel(awning);
      for(let j=0;j<4;j++) {
        const x=-7.53+j*2.93,y=-1.66+j*.25;
        fill('M'+x+' '+y+'l1.22 .11 -.66 2.02 -1.26 -.1Z',bright);
      }
      stroke('M-8.78 .31 3.6 1.42',glint,.34);
      piece('M6.3 -.31 9.4 -.56 10.37 .11 10.09 2.56 7.19 2.18 6.56 1.61Z',ramp('#b8c7ae','#638d74'),.28);
      stroke('M6.6 -1.48 8.43 -1.77 9.77 -.82 9.55 -.16',edge,.38);
      stroke('M8.7 .23 8.43 1.74M7.8 .83 9.35 1.03',bright,.34);
      stroke('M6.0 -.52 6.0 3.74M7.55 -1.08 7.55 3.13',dark,.79);
    } else if (key==='aerzte') {
      // Frontal portrait. Lapels form an open V around a dark and legible stethoscope.
      const coat='M-2.56 -.02 -5.58 1.08Q-7.78 2.07 -8.43 5.02L-9.03 8.24Q-2.18 10.13 7.91 8.76L8.35 6.83 7.17 3.04Q6.58 1.48 4.66 .97L2.43 .09Z';
      carved(coat,ramp('#f1e9d2','#b3bbb3'));
      const neck='M-2.11 -1.99Q-.55 -1.32 1.76 -2.0L2.30 .94 .53 2.28 -1.26 1.71 -2.27 .43Z';
      piece(neck,skin('bronze'),.21);
      piece('M-2.14 .40 -.35 1.52 1.99 .44 1.32 6.73 -.12 7.57 -2.14 2.57Z',ramp('#689398','#315a69'),.20);
      piece('M-3.05 .23 -4.2 1.02 -4.57 3.74 -2.91 3.50 -3.52 4.75 -.13 7.86 -1.95 1.91Z',ramp(bright,'#b1bab7'));
      piece('M2.34 .21 3.7 .71 4.12 3.11 2.76 3.23 3.37 4.56 -.08 7.85 1.43 1.88Z',ramp(glint,'#b2bcb7'));
      const face='M-4.01 -5.84Q-4.0 -9.01 -.38 -9.41Q2.77 -9.52 3.66 -6.95L3.61 -5.78Q4.19 -5.93 4.12 -5.14Q4.08 -4.35 3.45 -4.23Q3.01 -1.46 .4 -.77Q-2.05 -1.04 -3.13 -3.19Q-4.16 -3.32 -4.41 -4.42Q-4.58 -5.11 -4.02 -5.18Z';
      carved(face,skin('bronze'));
      piece('M-4.31 -5.48Q-5.0 -6.37 -4.71 -7.38Q-5.09 -8.48 -4.0 -9.05Q-3.87 -10.2 -2.65 -9.96Q-1.88 -10.74 -.89 -10.11Q.36 -10.72 1.38 -9.94Q2.91 -10.34 3.19 -9.19Q4.55 -9.04 4.22 -7.82L3.63 -6.52Q2.11 -7.28 1.57 -7.91Q-.28 -6.84 -2.78 -7.18L-3.39 -4.83Z',ramp('#54525a','#2c3348'),.25);
      stroke('M-3.88 -8.33Q-3.24 -9.55 -2.15 -9.2M-.56 -9.44Q.32 -9.87 1.21 -9.29',glint,.25);
      stroke('M-2.02 -5.75Q-1.49 -6.11 -.77 -5.72M1.10 -5.79Q1.82 -6.06 2.45 -5.63M.13 -5.51Q-.28 -4.30 .04 -4.01L.64 -3.98M-.84 -2.95Q.41 -2.51 1.34 -3.02',dark,.22);
      const tube='M-4.08 .96Q-5.52 1.19 -5.41 3.46Q-5.47 5.12 -4.23 5.20Q-3.10 5.37 -2.88 4.04L-2.61 2.91M3.45 .99Q5.34 1.92 5.17 3.04L4.88 3.95';
      stroke(tube,'#182935',.81);stroke(tube,'#447276',.32);
      stroke('M-4.21 5.15Q-4.46 7.1 -2.0 7.19Q-.47 7.29 -.07 6.11',dark,.58);
      ellipse(-.08,5.99,.72,.72,edge,.26);ellipse(-.08,5.99,.38,.38,'#325865');
      piece('M3.87 4.0 6.72 4.13 6.54 5.38 3.79 5.22Z',glint,.23);
      stroke('M5.16 4.43 6.31 4.50',edge,.19);
    } else if (key==='apotheker') {
      // A profile in an apron, working at a mortar. A tall diagonal pestle defines the silhouette.
      const coat='M-4.66 -.93 -7.14 .21Q-9.68 2.15 -9.60 7.21L-8.94 8.42Q-5.31 9.16 -.34 8.72L3.22 7.39 1.51 4.47 -.06 1.85 -1.14 .26Z';
      carved(coat,ramp('#e5d6b5','#a9a68f'));
      piece('M-4.53 -.78 -5.59 .28 -4.17 2.67 -4.08 8.75 .08 8.52 .39 3.49 -1.17 1.06 -2.72 .92Z',ramp('#688f78','#375b55'),.24);
      piece('M-6.44 -.1 -4.08 2.64 -4.8 3.42 -6.78 1.54Z',glint,.22);
      piece('M-4.47 -2.40 -1.69 -2.06 -1.0 .33 -2.21 1.19 -4.48 -.23Z',skin('copper'),.21);
      const face='M-7.03 -6.21Q-6.67 -8.96 -3.86 -9.25Q-.91 -9.67 .17 -7.66L.42 -5.56 1.80 -4.14Q2.1 -3.69 1.55 -3.52L.65 -3.32Q.79 -1.26 -1.14 -.99Q-3.82 -.69 -5.62 -2.69Q-7.08 -3.69 -7.03 -6.21Z';
      carved(face,skin('copper'));
      piece('M-7.22 -5.66Q-8.03 -6.51 -7.16 -8.10Q-6.87 -9.67 -4.71 -9.87Q-1.39 -10.42 .19 -8.48Q.81 -7.97 .39 -7.47Q-1.89 -7.19 -3.08 -7.77Q-3.65 -6.02 -5.04 -5.78L-5.09 -3.25 -5.93 -3.12Z',ramp('#857766','#494849'),.25);
      stroke('M-6.44 -8.30Q-4.68 -9.68 -2.37 -9.12M-4.99 -5.45Q-6.15 -5.66 -6.09 -4.65Q-5.88 -3.75 -5.09 -3.92',glint,.24);
      stroke('M-3.92 -5.74 -.61 -5.63M-.40 -5.60 .44 -5.51',dark,.37);
      ellipse(-.60,-5.52,.73,.60,null,.27);stroke('M-.03 -2.59 .63 -2.56',dark,.2);
      // The work surface and the bowl are visually separate from the person.
      footing('M-1.89 8.37 8.62 8.65 10.67 7.91 .64 7.67Z');
      piece('M4.35 4.62 8.50 -3.15Q8.89 -3.82 9.54 -3.48Q10.26 -3.14 9.80 -2.36L5.69 5.42Z',ramp(bright,'#a19475'),.34);
      piece('M-1.96 1.98 -.55 1.39 2.79 2.41 5.78 -.46Q6.44 -1.14 6.88 -.57Q7.38 .02 6.67 .84L3.33 4.34Q2.76 4.83 1.94 4.36L-1.21 3.76Z',ramp('#c1b99c','#978d79'),.27);
      piece('M-4.36 2.21 -3.43 1.74 .54 2.35 -.04 4.15 -3.05 4.76 -4.83 3.72Z',ramp(bright,'#a5aaa1'),.27);
      piece('M.32 4.12 9.10 4.38Q8.75 6.54 6.60 7.29L6.75 7.75 7.70 7.99 7.59 8.39 2.55 8.23 2.64 7.84 3.81 7.70 3.86 7.19Q.63 6.61 .32 4.12Z',ramp(tint('#d9a064','#f6c588',lit),'#866d50'),.34);
      ellipse(4.71,4.21,4.62,.84,bright,.29);ellipse(4.74,4.19,3.76,.39,'#796850');
      stroke('M1.96 5.50Q3.79 6.63 6.64 6.32',glint,.34);
    } else if (key==='pflegekraefte') {
      // Three-quarter view, swept hair and a short-sleeved scrub top. The cuff and manometer are held at the chest.
      const top='M-2.55 -.98 -5.38 .0 -7.5 1.37 -9.06 4.27 -6.82 5.88 -6.3 8.51Q-.26 9.54 5.55 8.57L6.45 6.1 8.79 5.05 7.69 1.89 5.89 .66 2.73 -.57Z';
      carved(top,ramp(tint('#6baeb5','#dabd8a',lit*.58),'#377d8c'));
      const face='M-4.6 -6.29Q-4.53 -8.91 -1.59 -9.28Q1.71 -9.57 2.85 -7.04Q3.56 -5.44 2.91 -3.80L2.23 -2.58Q1.31 -1.47 -.49 -1.27Q-2.7 -1.44 -3.74 -3.34Q-4.79 -3.11 -5.09 -4.16Q-5.43 -5.02 -4.74 -5.26Z';
      piece('M-2.41 -2.56 .74 -2.22 2.04 -.09 -.18 2.54 -3.13 -.1Z',skin('honey'),.25);
      carved(face,skin('honey'));
      const hair='M-5.04 -5.22Q-5.74 -6.53 -5.33 -7.67Q-5.1 -9.60 -2.88 -9.86Q-.26 -10.56 2.07 -9.22Q3.5 -8.27 3.56 -6.35Q3.29 -5.53 2.88 -5.05Q2.36 -6.36 1.06 -7.10Q-.72 -5.70 -3.31 -5.64L-3.66 -4.40Z';
      ellipse(3.66,-7.94,2.15,2.0,ramp('#786358','#49414a'),.28);
      piece(hair,ramp('#856b5c','#514453'),.27);
      stroke('M-4.85 -7.76Q-3.81 -9.49 -1.29 -9.53M3.92 -9.15Q5.15 -8.77 5.17 -7.58',glint,.22);
      stroke('M-2.40 -4.65Q-1.71 -5.02 -.96 -4.75M.93 -4.74Q1.65 -4.91 2.22 -4.49M-.26 -4.57 -.45 -3.56 .05 -3.27M-.84 -2.66Q-.13 -2.32 .62 -2.65',dark,.20);
      stroke('M-3.29 -.01 -.23 2.63 2.34 -.10',dark,.60);stroke('M-3.24 -.15 -.17 2.28 2.20 -.23',bright,.27);
      piece('M-5.57 2.68 -2.63 2.91 -2.66 4.63 -5.65 4.30Z',glint,.24);
      stroke('M-5.05 3.22 -3.28 3.36',side,.22);
      // Folded dark cuff, flexible hose and a large round pressure dial.
      piece('M.73 5.05 4.33 5.42 3.85 8.16 .06 7.66Z',ramp('#75828a','#4a5966'),.32);
      stroke('M.94 5.62 3.93 5.94M.63 7.12 3.63 7.51',bright,.28);
      stroke('M2.05 7.88Q5.20 10.4 6.79 7.82Q7.70 6.70 6.67 5.54',dark,.82);
      stroke('M2.1 7.80Q5.11 9.93 6.54 7.67Q7.32 6.57 6.43 5.48',glint,.30);
      ellipse(6.17,3.84,2.27,2.22,edge,.38);ellipse(6.17,3.84,1.78,1.7,ramp('#f4e7c7','#bebfae'),.26);
      stroke('M4.92 3.57l.42 .10M5.47 2.60l.25 .39M6.74 2.58l-.16 .43M7.41 3.43l-.4 .16M6.18 3.92l.76 -.72',dark,.22);
      ellipse(6.16,3.88,.26,.26,dark);
      piece('M-8.51 4.78 -6.85 5.26 -4.78 6.09 -.58 5.88 .56 5.48Q1.39 5.35 1.58 5.91Q1.8 6.61 .92 7.11L-.18 7.46 -4.86 7.88Q-5.48 7.99 -5.99 7.67L-8.36 6.24Z',skin('honey'),.28);
    }
    c.restore();
  }
  window.drawCareInlay=drawCareInlay;
})();

(function(){
  'use strict';
  const D=Math.PI/180, tau=2*Math.PI, duration=5.6;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,n)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};
  const glyphData={"0":[0.9107,"M0.4553 0.0134Q0.333 0.0134 0.2465 -0.0472Q0.1601 -0.1079 0.1141 -0.2223Q0.0681 -0.3368 0.0681 -0.4995Q0.0681 -0.6615 0.1142 -0.7763Q0.1604 -0.8912 0.2469 -0.9523Q0.3334 -1.0134 0.4553 -1.0134Q0.5773 -1.0134 0.6641 -0.9522Q0.7509 -0.891 0.7968 -0.7762Q0.8426 -0.6615 0.8426 -0.4993Q0.8426 -0.3371 0.797 -0.2225Q0.7513 -0.1079 0.6648 -0.0472Q0.5783 0.0134 0.4553 0.0134ZM0.4554 -0.141Q0.52 -0.141 0.5649 -0.1831Q0.6098 -0.2252 0.6333 -0.3052Q0.6568 -0.3852 0.6568 -0.4994Q0.6568 -0.6141 0.6333 -0.6947Q0.6098 -0.7752 0.5648 -0.8176Q0.5199 -0.8599 0.4554 -0.8599Q0.391 -0.8599 0.3459 -0.8174Q0.3009 -0.7748 0.2774 -0.6945Q0.2539 -0.6141 0.2539 -0.4994Q0.2539 -0.3852 0.2773 -0.3052Q0.3006 -0.2252 0.3457 -0.1831Q0.3908 -0.141 0.4554 -0.141Z"],"1":[0.5839,"M0.4853 -1V0H0.3021V-0.8362H0.2954L0.0628 -0.6695V-0.8436L0.2829 -1Z"],"2":[0.8584,"M0.0885 0V-0.1326L0.4369 -0.4725Q0.4852 -0.5213 0.5181 -0.5596Q0.551 -0.5979 0.5681 -0.6343Q0.5851 -0.6706 0.5851 -0.7127Q0.5851 -0.7595 0.5636 -0.7933Q0.5421 -0.8272 0.5053 -0.8454Q0.4685 -0.8636 0.4211 -0.8636Q0.3718 -0.8636 0.3352 -0.8437Q0.2985 -0.8237 0.2785 -0.7869Q0.2585 -0.7502 0.2585 -0.6994H0.0827Q0.0827 -0.7946 0.1261 -0.8652Q0.1696 -0.9357 0.2464 -0.9746Q0.3233 -1.0134 0.4232 -1.0134Q0.5247 -1.0134 0.601 -0.9758Q0.6774 -0.9381 0.7201 -0.8725Q0.7628 -0.8069 0.7628 -0.7225Q0.7628 -0.6668 0.7416 -0.6134Q0.7204 -0.5599 0.6664 -0.4932Q0.6124 -0.4265 0.5134 -0.3323L0.344 -0.1608V-0.1533H0.7772V0Z"],"3":[0.8772,"M0.4381 0.0134Q0.3322 0.0134 0.2501 -0.0229Q0.168 -0.0593 0.1205 -0.1238Q0.0729 -0.1883 0.0709 -0.2731H0.2566Q0.259 -0.2329 0.2832 -0.2031Q0.3073 -0.1733 0.3477 -0.1571Q0.3881 -0.1409 0.438 -0.1409Q0.491 -0.1409 0.5317 -0.1594Q0.5723 -0.1779 0.5956 -0.2111Q0.6189 -0.2443 0.6189 -0.2878Q0.6189 -0.3328 0.5952 -0.3669Q0.5714 -0.401 0.5271 -0.4204Q0.4827 -0.4398 0.4202 -0.4398H0.3307V-0.5811H0.4202Q0.4714 -0.5811 0.5105 -0.5992Q0.5497 -0.6172 0.5716 -0.6495Q0.5935 -0.6818 0.5935 -0.725Q0.5935 -0.7667 0.5745 -0.7977Q0.5555 -0.8288 0.521 -0.8462Q0.4864 -0.8636 0.44 -0.8636Q0.3943 -0.8636 0.3558 -0.8473Q0.3173 -0.831 0.2935 -0.8011Q0.2698 -0.7713 0.2686 -0.7295H0.0913Q0.0929 -0.8133 0.1395 -0.8773Q0.186 -0.9413 0.2648 -0.9773Q0.3436 -1.0134 0.4416 -1.0134Q0.5418 -1.0134 0.6163 -0.9758Q0.6908 -0.9383 0.7317 -0.8753Q0.7726 -0.8124 0.7726 -0.7359Q0.7726 -0.6519 0.7227 -0.5948Q0.6727 -0.5378 0.5911 -0.52V-0.5125Q0.6615 -0.5029 0.7102 -0.471Q0.7588 -0.439 0.7838 -0.3896Q0.8088 -0.3402 0.8088 -0.2779Q0.8088 -0.1937 0.7611 -0.1278Q0.7133 -0.0619 0.6296 -0.0242Q0.546 0.0134 0.4381 0.0134Z"],"4":[0.9188,"M0.071 -0.1845V-0.3308L0.4947 -1H0.6168V-0.7919H0.5426L0.259 -0.3437V-0.3356H0.852V-0.1845ZM0.5476 0V-0.2286L0.5506 -0.2949V-1H0.7244V0Z"],"5":[0.8443,"M0.4159 0.0134Q0.3171 0.0134 0.2396 -0.0235Q0.1621 -0.0605 0.1168 -0.1252Q0.0715 -0.1899 0.0689 -0.2731H0.2482Q0.2506 -0.2328 0.2736 -0.2016Q0.2966 -0.1704 0.3339 -0.153Q0.3712 -0.1356 0.4159 -0.1356Q0.4689 -0.1356 0.5098 -0.1597Q0.5508 -0.1837 0.574 -0.2265Q0.5973 -0.2692 0.5973 -0.3246Q0.5973 -0.3811 0.5732 -0.4248Q0.5492 -0.4685 0.5074 -0.4932Q0.4657 -0.5178 0.4111 -0.5178Q0.3658 -0.5178 0.3228 -0.5007Q0.2798 -0.4835 0.2551 -0.4554L0.0883 -0.4829L0.1394 -1H0.7235V-0.8462H0.2925L0.2644 -0.5827H0.2698Q0.2977 -0.6162 0.3489 -0.6378Q0.4002 -0.6594 0.4614 -0.6594Q0.5291 -0.6594 0.5866 -0.6351Q0.6441 -0.6108 0.6867 -0.5663Q0.7292 -0.5218 0.7528 -0.4614Q0.7763 -0.401 0.7763 -0.329Q0.7763 -0.2296 0.7305 -0.1523Q0.6847 -0.075 0.6036 -0.0308Q0.5224 0.0134 0.4159 0.0134Z"],"6":[0.8819,"M0.4522 0.0134Q0.3799 0.0134 0.3111 -0.0113Q0.2423 -0.0359 0.1875 -0.092Q0.1327 -0.1481 0.1004 -0.2415Q0.0681 -0.3349 0.0681 -0.4724Q0.0681 -0.6003 0.0955 -0.7006Q0.1229 -0.8008 0.1746 -0.8707Q0.2263 -0.9405 0.299 -0.977Q0.3717 -1.0134 0.462 -1.0134Q0.5565 -1.0134 0.6299 -0.9763Q0.7032 -0.9391 0.7486 -0.875Q0.7939 -0.8109 0.8044 -0.7295H0.6232Q0.6096 -0.7858 0.5678 -0.8198Q0.526 -0.8539 0.462 -0.8539Q0.3932 -0.8539 0.3453 -0.8134Q0.2974 -0.773 0.2726 -0.6978Q0.2479 -0.6226 0.2479 -0.5181H0.2549Q0.2788 -0.5614 0.3166 -0.5924Q0.3545 -0.6235 0.4028 -0.6399Q0.4511 -0.6563 0.5046 -0.6563Q0.5927 -0.6563 0.6626 -0.6146Q0.7325 -0.5728 0.7733 -0.4993Q0.8141 -0.4258 0.8141 -0.3311Q0.8141 -0.2322 0.7687 -0.1543Q0.7234 -0.0764 0.642 -0.0315Q0.5606 0.0134 0.4522 0.0134ZM0.4511 -0.1356Q0.5038 -0.1356 0.5453 -0.1612Q0.5869 -0.1867 0.6111 -0.2301Q0.6353 -0.2734 0.6353 -0.3273Q0.6353 -0.3804 0.6117 -0.4234Q0.5881 -0.4664 0.547 -0.4915Q0.5058 -0.5166 0.4531 -0.5166Q0.4139 -0.5166 0.3802 -0.5016Q0.3465 -0.4867 0.3212 -0.4602Q0.2959 -0.4338 0.2819 -0.3995Q0.2678 -0.3651 0.2678 -0.3265Q0.2678 -0.2746 0.2916 -0.2313Q0.3154 -0.1879 0.3571 -0.1618Q0.3988 -0.1356 0.4511 -0.1356Z"],"7":[0.7933,"M0.1231 0 0.5466 -0.8392V-0.8462H0.0546V-1H0.7389V-0.8421L0.3147 0Z"],"8":[0.8832,"M0.441 0.0134Q0.332 0.0134 0.2477 -0.0231Q0.1634 -0.0597 0.1157 -0.1233Q0.0681 -0.187 0.0681 -0.2679Q0.0681 -0.3305 0.0957 -0.3834Q0.1233 -0.4364 0.1709 -0.4718Q0.2186 -0.5073 0.278 -0.5173V-0.5232Q0.2 -0.5407 0.1522 -0.6027Q0.1043 -0.6647 0.1043 -0.7455Q0.1043 -0.8228 0.1479 -0.8833Q0.1915 -0.9438 0.2675 -0.9786Q0.3435 -1.0134 0.441 -1.0134Q0.538 -1.0134 0.6142 -0.9786Q0.6903 -0.9438 0.7341 -0.8832Q0.7779 -0.8226 0.7779 -0.7455Q0.7779 -0.6645 0.7296 -0.6026Q0.6812 -0.5407 0.605 -0.5232V-0.5173Q0.6634 -0.5073 0.711 -0.4718Q0.7586 -0.4364 0.7868 -0.3834Q0.815 -0.3305 0.815 -0.2679Q0.815 -0.187 0.7669 -0.1233Q0.7188 -0.0597 0.6344 -0.0231Q0.55 0.0134 0.441 0.0134ZM0.441 -0.1273Q0.4966 -0.1273 0.5376 -0.1468Q0.5786 -0.1662 0.6014 -0.2009Q0.6242 -0.2357 0.6242 -0.2815Q0.6242 -0.3287 0.6004 -0.365Q0.5766 -0.4012 0.5352 -0.4221Q0.4938 -0.443 0.441 -0.443Q0.3881 -0.443 0.3466 -0.4222Q0.3052 -0.4015 0.2814 -0.3652Q0.2576 -0.329 0.2576 -0.2815Q0.2576 -0.2357 0.2802 -0.2011Q0.3028 -0.1665 0.3442 -0.1469Q0.3856 -0.1273 0.441 -0.1273ZM0.441 -0.5819Q0.4866 -0.5819 0.5218 -0.6002Q0.5571 -0.6186 0.5776 -0.6515Q0.5981 -0.6845 0.5981 -0.7271Q0.5981 -0.77 0.5782 -0.8018Q0.5583 -0.8337 0.5229 -0.8515Q0.4874 -0.8693 0.441 -0.8693Q0.3945 -0.8693 0.3591 -0.8515Q0.3237 -0.8337 0.3039 -0.8018Q0.2841 -0.77 0.2841 -0.7271Q0.2841 -0.6845 0.3041 -0.6517Q0.3241 -0.6189 0.3597 -0.6004Q0.3953 -0.5819 0.441 -0.5819Z"],"9":[0.8819,"M0.4209 0.0145Q0.3258 0.0145 0.2524 -0.0229Q0.1789 -0.0603 0.1337 -0.1253Q0.0885 -0.1902 0.0777 -0.2722H0.2597Q0.2727 -0.215 0.3144 -0.18Q0.3561 -0.145 0.4209 -0.145Q0.4897 -0.145 0.5374 -0.1858Q0.5852 -0.2265 0.6101 -0.3021Q0.6351 -0.3778 0.6351 -0.4827H0.6281Q0.6044 -0.4399 0.5664 -0.4088Q0.5284 -0.3777 0.4805 -0.3609Q0.4325 -0.3441 0.3783 -0.3441Q0.2905 -0.3441 0.2201 -0.386Q0.1496 -0.428 0.1088 -0.5016Q0.0681 -0.5752 0.0681 -0.6693Q0.0681 -0.7685 0.1138 -0.8469Q0.1595 -0.9254 0.2413 -0.9705Q0.323 -1.0157 0.4316 -1.0145Q0.5037 -1.0141 0.5719 -0.9891Q0.6402 -0.9641 0.6948 -0.9082Q0.7494 -0.8524 0.7817 -0.7592Q0.8141 -0.6659 0.8141 -0.5284Q0.8141 -0.4001 0.7866 -0.2995Q0.7592 -0.199 0.7077 -0.1288Q0.6562 -0.0587 0.5835 -0.0221Q0.5108 0.0145 0.4209 0.0145ZM0.429 -0.4842Q0.4685 -0.4842 0.5024 -0.4994Q0.5363 -0.5146 0.5614 -0.541Q0.5866 -0.5674 0.6008 -0.6018Q0.6151 -0.6361 0.6151 -0.6751Q0.6151 -0.7262 0.5912 -0.7691Q0.5673 -0.8121 0.526 -0.8382Q0.4847 -0.8644 0.4314 -0.8644Q0.3793 -0.8644 0.3377 -0.8391Q0.296 -0.8137 0.2718 -0.7703Q0.2476 -0.727 0.2476 -0.6735Q0.2476 -0.6204 0.2712 -0.5774Q0.2948 -0.5345 0.3357 -0.5093Q0.3766 -0.4842 0.429 -0.4842Z"],"N":[1.0443,"M0.0985 0V-1H0.3062L0.6462 -0.4582Q0.6682 -0.423 0.6926 -0.3793Q0.717 -0.3356 0.743 -0.2817Q0.769 -0.2278 0.7947 -0.1617H0.7745Q0.7695 -0.2181 0.7659 -0.2782Q0.7623 -0.3383 0.7603 -0.3926Q0.7583 -0.4469 0.7583 -0.4844V-1H0.9459V0H0.7373L0.4304 -0.4883Q0.4006 -0.537 0.3741 -0.5837Q0.3476 -0.6304 0.3176 -0.689Q0.2877 -0.7476 0.2453 -0.83H0.2707Q0.2748 -0.7571 0.2784 -0.6914Q0.282 -0.6256 0.2843 -0.5736Q0.2865 -0.5216 0.2865 -0.4891V0Z"],"O":[1.057,"M0.5288 0.0134Q0.3975 0.0134 0.2931 -0.0475Q0.1888 -0.1083 0.1284 -0.2232Q0.0681 -0.338 0.0681 -0.4993Q0.0681 -0.6616 0.1284 -0.7765Q0.1888 -0.8915 0.2931 -0.9525Q0.3975 -1.0134 0.5288 -1.0134Q0.6602 -1.0134 0.7642 -0.9525Q0.8682 -0.8915 0.9285 -0.7765Q0.9888 -0.6616 0.9888 -0.4993Q0.9888 -0.3378 0.9285 -0.2229Q0.8682 -0.1081 0.7642 -0.0473Q0.6602 0.0134 0.5288 0.0134ZM0.5288 -0.1515Q0.6096 -0.1515 0.6714 -0.1915Q0.7332 -0.2314 0.7682 -0.3092Q0.8032 -0.387 0.8032 -0.4993Q0.8032 -0.6128 0.7682 -0.6907Q0.7332 -0.7686 0.6714 -0.8085Q0.6096 -0.8485 0.5288 -0.8485Q0.4479 -0.8485 0.386 -0.8083Q0.324 -0.7681 0.2888 -0.6903Q0.2536 -0.6124 0.2536 -0.4993Q0.2536 -0.387 0.2888 -0.3094Q0.324 -0.2319 0.386 -0.1917Q0.4479 -0.1515 0.5288 -0.1515Z"],"S":[0.8953,"M0.4529 0.0153Q0.3361 0.0153 0.2496 -0.021Q0.1632 -0.0574 0.1148 -0.1272Q0.0664 -0.197 0.0624 -0.2974H0.2435Q0.2478 -0.2452 0.2758 -0.2107Q0.3038 -0.1761 0.3495 -0.1589Q0.3953 -0.1418 0.4513 -0.1418Q0.5095 -0.1418 0.5538 -0.1595Q0.5982 -0.1771 0.6232 -0.209Q0.6482 -0.2409 0.6482 -0.2827Q0.6482 -0.321 0.6261 -0.346Q0.604 -0.371 0.5638 -0.3883Q0.5236 -0.4057 0.4691 -0.4191L0.3563 -0.4483Q0.231 -0.4801 0.1603 -0.5456Q0.0896 -0.6111 0.0896 -0.7176Q0.0896 -0.8064 0.1376 -0.873Q0.1856 -0.9396 0.2687 -0.9765Q0.3517 -1.0134 0.4571 -1.0134Q0.5648 -1.0134 0.6456 -0.9763Q0.7263 -0.9391 0.7719 -0.8737Q0.8174 -0.8083 0.8193 -0.7237H0.6408Q0.6342 -0.7873 0.5844 -0.8222Q0.5346 -0.8571 0.4547 -0.8571Q0.3993 -0.8571 0.3593 -0.8405Q0.3192 -0.8238 0.298 -0.7948Q0.2767 -0.7658 0.2767 -0.7287Q0.2767 -0.6878 0.3018 -0.6615Q0.3269 -0.6352 0.3657 -0.6192Q0.4045 -0.6033 0.445 -0.5933L0.5378 -0.5697Q0.5948 -0.5563 0.6477 -0.5335Q0.7006 -0.5108 0.7424 -0.4766Q0.7842 -0.4425 0.8085 -0.3944Q0.8327 -0.3463 0.8327 -0.2815Q0.8327 -0.193 0.7877 -0.126Q0.7427 -0.0591 0.6578 -0.0219Q0.5729 0.0153 0.4529 0.0153Z"],"W":[1.4067,"M0.3029 0 0.0333 -1H0.2321L0.3594 -0.4759Q0.3732 -0.4173 0.3849 -0.3523Q0.3965 -0.2873 0.4077 -0.2216Q0.4188 -0.1559 0.4293 -0.0934H0.3987Q0.4103 -0.1559 0.4219 -0.2216Q0.4334 -0.2873 0.4462 -0.3523Q0.4589 -0.4173 0.4733 -0.4759L0.606 -1H0.801L0.9329 -0.4759Q0.9477 -0.4173 0.9602 -0.3523Q0.9728 -0.2873 0.9847 -0.2216Q0.9966 -0.1559 1.0083 -0.0934H0.9762Q0.9874 -0.1559 0.9984 -0.2216Q1.0094 -0.2873 1.0216 -0.3523Q1.0338 -0.4173 1.0469 -0.4759L1.1741 -1H1.3737L1.1033 0H0.8923L0.7492 -0.544Q0.7289 -0.623 0.7136 -0.7154Q0.6983 -0.8077 0.6809 -0.9099H0.7253Q0.7063 -0.811 0.6928 -0.7201Q0.6794 -0.6292 0.6573 -0.544L0.5143 0Z"]};
  const alphabet=Object.fromEntries(Object.entries(glyphData).map(([letter,[advance,path]])=>[letter,{advance,path:new Path2D(path)}]));
  function lettering(c,word,x,y,height,spacing=0.10) {
    const letters=[...word],w=letters.reduce((s,k)=>s+alphabet[k].advance,0)+spacing*(letters.length-1);
    c.save();c.translate(x,y);c.scale(height,height);c.translate(-w/2,.5);
    for(const k of letters){c.fill(alphabet[k].path);c.translate(alphabet[k].advance+spacing,0);}
    c.restore();
  }
  function gradient(c,x1,y1,x2,y2,stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    for(const [at,color] of stops)g.addColorStop(at,color);
    return g;
  }
  function oval(c,x,y,rx,ry,fill) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill();
  }
  function edge(c,x,y,r,color,width){
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function annulus(c,outer,inner,fill) {
    c.beginPath();c.arc(0,0,outer,0,tau);c.arc(0,0,inner,0,tau,true);c.fillStyle=fill;c.fill('evenodd');
  }
  function metal(c,angle,tone=0) {
    const palette=tone===1?
      ['#ac9470','#70573c','#c7b590','#eadaba','#857054','#c4b592','#f0e6ca','#8c7557','#ac9470']:
      ['#a6aaab','#434a4d','#c9cbc7','#f7f3e7','#686b68','#b9b9ad','#f3f1e5','#6f7676','#a6aaab'];
    const g=c.createConicGradient(angle,0,0);
    const stops=[0,.116,.225,.37,.49,.59,.77,.92,1];
    for(let i=0;i<stops.length;i++)g.addColorStop(stops[i],palette[i]);
    return g;
  }
  function knurledSide(c,cos,sin,rx,spin) {
    const top=-4.7*sin, bottom=12.2*sin;
    const side=gradient(c,-103,-5,108,10,[[0,'#394047'],[.105,'#686966'],[.23,'#a7a59a'],[.37,'#6f706c'],[.54,'#424749'],[.72,'#a09f92'],[.83,'#676965'],[1,'#263039']]);
    c.beginPath();c.ellipse(0,top,rx,rx*cos,0,0,Math.PI);c.lineTo(-rx,bottom);
    c.ellipse(0,bottom,rx,rx*cos,0,Math.PI,0,true);c.closePath();c.fillStyle=side;c.fill();
    c.save();c.clip();
    const pathA=new Path2D(),pathB=new Path2D(),highlight=new Path2D();
    for(let i=-2;i<161;i++) {
      const pitch=Math.PI/156;
      const a=i*pitch+spin%pitch;
      const x=rx*Math.cos(a), y=rx*Math.sin(a)*cos;
      const b=a+.025, x2=rx*Math.cos(b),y2=rx*Math.sin(b)*cos;
      const d=a-.025, x3=rx*Math.cos(d),y3=rx*Math.sin(d)*cos;
      pathA.moveTo(x,y+top+1.5);pathA.lineTo(x2,y2+bottom-1.1);
      highlight.moveTo(x+.20,y+top+1.6);highlight.lineTo(x2+.20,y2+bottom-1.1);
      pathB.moveTo(x,y+top+1.5);pathB.lineTo(x3,y3+bottom-1.1);
    }
    c.lineWidth=.42;c.strokeStyle='rgba(24,31,35,.82)';c.stroke(pathA);
    c.lineWidth=.19;c.strokeStyle='rgba(243,235,208,.73)';c.stroke(highlight);
    c.lineWidth=.31;c.strokeStyle='rgba(19,25,29,.62)';c.stroke(pathB);
    for(const [off,color,l] of [[bottom-.52,'#2e3539',1.15],[bottom-1.38,'#9e9c8f',.42],[top+1.3,'#ddd7c3',.53]]) {
      c.beginPath();c.ellipse(0,off,rx,rx*cos,0,0,Math.PI);c.strokeStyle=color;c.lineWidth=l;c.stroke();
    }
    c.restore();
  }
  // A tubular bail rotates on the cross pin above the stem. Highlight and shade
  // follow the turning normal all the way around the loop.
  function bail(c,cos,sin,swing,sc,ss) {
    const frame=[], ct=Math.cos(swing),st=Math.sin(swing);
    for(let i=0;i<=112;i++) {
      const a=i/112*tau,sa=Math.sin(a),ca=Math.cos(a),h=14.4*(1-ca);
      const lx=16.7*sa,ly=-104.5-h*ct,lz=4.3+h*st;
      const dx=16.7*ca*sc+14.4*sa*ct*ss;
      const dy=(16.7*ca*ss-14.4*sa*ct*sc)*cos-14.4*sa*st*sin;
      const length=Math.hypot(dx,dy) || 1;
      frame.push({x:lx*sc-ly*ss,y:(lx*ss+ly*sc)*cos-lz*sin,nx:-dy/length,ny:dx/length});
    }
    const mid=frame[56],contact=frame[0];
    c.save();c.beginPath();frame.forEach((p,i)=>i?c.lineTo(p.x+.85,p.y+.9):c.moveTo(p.x+.85,p.y+.9));
    c.closePath();c.lineWidth=5.9;c.strokeStyle='#4c4f4e';c.stroke();c.restore();
    // Render thin offset bands as closed paths. Their angular metal gradient produces
    // a believable radius without thousands of separate screen-space facets.
    for(const [off,width,cols] of [[0,5.75,['#4d5357','#bbbcb5','#6d716e','#e1ddcf','#757b7c']],
      [.12,4.55,['#777e7d','#e3e3da','#969b97','#eeeadd','#555c5e']],
      [.34,3.20,['#acafab','#f6f2e5','#afb7b4','#c5c4b7','#656d70']],
      [.67,1.58,['#f6f3e8','#fffcf2','#d9dacf','#edebdb','#a8adab']],
      [-.85,.55,['#bcc0ba','#5e6564','#858b88','#686a61','#c4c4b9']]]) {
      c.beginPath();for(const [i,p] of frame.entries()){const x=p.x+p.nx*off,y=p.y+p.ny*off;i?c.lineTo(x,y):c.moveTo(x,y);}
      c.closePath();c.lineWidth=width;c.lineJoin='round';
      c.strokeStyle=gradient(c,contact.x-13,contact.y+5,mid.x+12,mid.y-6,[[0,cols[0]],[.22,cols[1]],[.45,cols[2]],[.66,cols[3]],[1,cols[4]]]);c.stroke();
    }
    c.save();c.translate(0,-4.3*sin);c.scale(1,cos);c.transform(sc,ss,-ss,sc,0,0);
    const stem=gradient(c,-9,-106,9,-106,[[0,'#50575a'],[.20,'#c2c4ba'],[.35,'#eeecdf'],[.56,'#90948c'],[.80,'#626768'],[1,'#c7c6b9']]);
    c.beginPath();c.moveTo(-10,-97);c.lineTo(-8,-101);c.lineTo(-5.4,-103);c.lineTo(-5.4,-109);
    c.quadraticCurveTo(-3,-112,0,-111);c.quadraticCurveTo(4,-112,5.4,-109);c.lineTo(5.4,-103);
    c.lineTo(8,-101);c.lineTo(10,-97);c.closePath();c.fillStyle=stem;c.fill();
    c.fillStyle='#575e60';c.fillRect(-7.2,-104.9,14.4,1.15);
    for(let a=-5.5;a<5.8;a+=1.15){c.fillStyle='#bec2b9';c.fillRect(a,-104.3,.35,3.0);}
    const pin=gradient(c,0,-111,0,-106.5,[[0,'#4b5253'],[.21,'#e3e3d5'],[.45,'#dbd9c8'],[.65,'#92938d'],[1,'#414a50']]);
    c.fillStyle=pin;c.beginPath();c.roundRect(-7.8,-111.3,15.6,4.3,1.8);c.fill();
    for(const x of [-6.6,6.6]){oval(c,x,-109.3,1.33,1.48,'#50565a');oval(c,x-.2,-109.6,.76,.76,'#ddd9c4');}
    c.restore();return frame;
  }
  // Measured in the projected resting view. The generous outer track carries
  // architecture. Portraits sit slightly closer to the spindle.
  const inlayLayout={
    praxis:[270,61],aerzte:[317,55],klinik:[8,61],pflegekraefte:[66,55],
    pflege:[111,61],apotheker:[149,55],apotheke:[205,61]
  };
  const locations=Object.fromEntries(Object.entries(inlayLayout).map(([key,[angle,r]])=>
    [key,{x:r*Math.sin(angle*D),y:-r*Math.cos(angle*D)}]));
  function dial(c,grain) {
    const bg=c.createRadialGradient(-26,-31,2,5,6,101);
    bg.addColorStop(0,'#263C86');bg.addColorStop(.57,'#10236E');bg.addColorStop(.91,'#0D1D5A');bg.addColorStop(1,'#08133B');
    oval(c,0,0,91,91,bg);
    c.save();c.beginPath();c.arc(0,0,90.1,0,tau);c.clip();
    c.globalAlpha=.23;c.fillStyle=grain;c.fillRect(-91,-91,182,182);c.restore();
    // Concentric gallery in the enamel. Narrow metal lips secure the miniature inlays.
    annulus(c,67.5,41.5,gradient(c,-57,-60,60,60,[[0,'#152C75'],[.32,'#20367B'],[.70,'#10236E'],[1,'#15285F']]));
    for(const [r,color,w] of [[67.6,'#0C1847',.62],[67.15,'#58669B',.23],[41.7,'#0A1540',.7],[41.23,'#5F6B98',.19],[69.25,'#536b78',.15],[88.8,'#9a9f93',.27],[81.3,'#62737b',.15]])
      edge(c,0,0,r,color,w);
    c.save();c.lineWidth=.16;c.strokeStyle='rgba(173,187,182,.36)';
    const lathe=new Path2D();for(let i=0;i<120;i++){const t=i*tau/120,inner=i%5===0?66.07:66.65;
      lathe.moveTo(Math.sin(t)*inner,-Math.cos(t)*inner);lathe.lineTo(Math.sin(t)*67.02,-Math.cos(t)*67.02);}
    c.stroke(lathe);c.restore();
    // Subdued eight-point rose cut into the enamel. The orange steel hand remains foremost.
    for(let i=0;i<8;i++){const a=i*45*D,r=i%2===0?35.1:23.5;
      c.save();c.rotate(a);c.beginPath();c.moveTo(0,-r);c.lineTo(3.45,-7.6);c.lineTo(0,-4);c.closePath();c.fillStyle='#354C90';c.fill();
      c.beginPath();c.moveTo(0,-r);c.lineTo(-3.45,-7.6);c.lineTo(0,-4);c.closePath();c.fillStyle='#112461';c.fill();c.restore();}
    edge(c,0,0,37.3,'rgba(133,157,162,.34)',.16);
    const marks=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
    for(let degree=0;degree<360;degree++){
      const type=degree%30===0?3:degree%10===0?2:degree%5===0?1:0;
      const a=degree*D, r=[86.9,85.55,83.65,81.9][type];
      marks[type].moveTo(Math.sin(a)*r,-Math.cos(a)*r);
      marks[type].lineTo(Math.sin(a)*88.55,-Math.cos(a)*88.55);
    }
    c.lineCap='butt';
    for(let i=0;i<4;i++){c.strokeStyle=['#aeb8b6','#d1d4c8','#e5dfcb','#f5edd8'][i];c.lineWidth=[.144,.255,.34,.53][i];c.stroke(marks[i]);}
    c.beginPath();c.moveTo(0,-88.65);c.lineTo(0,-82);c.strokeStyle='#f4a266';c.lineWidth=.72;c.stroke();
    for(let angle=0;angle<360;angle+=30){
      const cardinal=angle%90===0,a=angle*D;
      const letter=cardinal?['N','O','S','W'][angle/90]:String(angle).padStart(3,'0');
      c.save();c.translate(76.8*Math.sin(a),-76.8*Math.cos(a));
      if(!cardinal)c.rotate(a+(angle>90&&angle<270?Math.PI:0));
      c.fillStyle=cardinal?(angle===0?'#f0a16b':'#e9e4cd'):'#d1d5cb';
      lettering(c,letter,0,0,cardinal?5.28:2.49,cardinal?0:.085);
      c.restore();
    }
    const pointer=gradient(c,-7,-87,5,-87,[[0,'#965132'],[.5,'#fabc85'],[1,'#b96437']]);
    c.beginPath();c.moveTo(-.83,-90);c.lineTo(.83,-90);c.lineTo(0,-89.0);c.closePath();c.fillStyle=pointer;c.fill();
  }
  function brushedGrain() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 192;
    const ctx = tile.getContext('2d');
    const image = ctx.createImageData(192, 192);
    let seed = 34892;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let k = 0; k < image.data.length; k += 4) {
      const v = random() > .53 ? 255 : 3;
      image.data[k] = image.data[k + 1] = image.data[k + 2] = v;
      image.data[k + 3] = Math.round(random() * 39);
    }
    ctx.putImageData(image, 0, 0);
    for (let i = 0; i < 46; i++) {
      const x = random() * 192, y = random() * 192;
      ctx.fillStyle = 'rgba(255,232,195,' + random() * .10 + ')';
      ctx.fillRect(x, y, 4 + random() * 36, .6);
    }
    return tile;
  }

  const upper = [[-1.48, 77.59], [-.40, 81.21], [.97, 77.43]];
  const lower = [[1.71, -77.59], [.57, -81.16], [-.68, -77.28]];
  const warmMetal = [
    [[255,127,63], [248,116,54], [255,163,94], [251,145,74]],
    [[166,66,26], [199,83,31], [232,107,48], [211,87,36]]
  ];
  const coolMetal = [
    [[99,172,244], [80,151,221], [139,197,251], [104,177,243]],
    [[56,113,162], [64,130,179], [95,157,209], [78,143,191]]
  ];
  const pivotMetal = [
    [1, '#3e4141', '#b9b19a'], [.94, '#d8cdaf', '#6b685e'],
    [.84, '#5c6263', '#e8d8b6'], [.72, '#ded3b7', '#7e8075'],
    [.62, '#9c957c', '#ede0be'], [.49, '#363f41', '#76786a'],
    [.43, '#0f1d2a', '#48636f']
  ];

  const restSpin=54*D,restTilt=49.5*D,restRoll=-4*D;
  function makeCompass(host, options = {}) {
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
    const c=canvas.getContext('2d',{alpha:true});
    host.replaceChildren(canvas);
    const grain=c.createPattern(brushedGrain(),'repeat');
    if(grain.setTransform)grain.setTransform(new DOMMatrix().scale(.125).rotate(-14));
    const markers=new Map();
    let width=1,height=1,density=1,closed=false,pose=null,lastTime=0,lastInput={};
    function resize(){
      const r=host.getBoundingClientRect();
      width=Math.max(1,host.clientWidth||r.width);height=Math.max(1,host.clientHeight||r.height);
      density=Math.min(3,window.devicePixelRatio||1);
      const w=Math.round(width*density),h=Math.round(height*density);
      if(w!==canvas.width || h!==canvas.height){canvas.width=w;canvas.height=h;}
      render(lastTime,lastInput);
    }
    function render(t=0,input={}) {
      lastTime=t;lastInput=input||{};
      if(closed)return;
      const focus=t>=duration ? lastInput.focus : null;
      const f=options.frame?.() || {x:0,y:0,width,height};
      const wide=f.x>8;
      const u=clamp(t/duration,0,1);
      const travel=1-(1-u)**1.55*(1+.52*u);
      const room=Math.min(f.width*(wide?.501:.48),f.height*.663);
      const zoom=Math.pow(wide?3.16:4.05,1-travel),radius=room*zoom;
      const spin=mix(-17*D,restSpin,travel);
      const spinCos=Math.cos(spin),spinSin=Math.sin(spin);
      const tilt=mix(29*D,restTilt,travel);
      const cos=Math.cos(tilt),sin=Math.sin(tilt);
      const roll=mix(-5.5*D,restRoll,travel);
      const cr=Math.cos(roll),sr=Math.sin(roll),shear=0;

      // Track the mounted physician, including the dial's height above the body.
      const doctor=locations.aerzte;
      function portraitOffset(cSpin,sSpin,cTilt,sTilt,cRoll,sRoll) {
        const x=doctor.x*cSpin-doctor.y*sSpin;
        const y=(doctor.x*sSpin+doctor.y*cSpin)*cTilt-4.7*sTilt;
        return {x:(cRoll*x-sRoll*y)/100, y:(sRoll*x+cRoll*y)/100};
      }
      const here=portraitOffset(spinCos,spinSin,cos,sin,cr,sr);
      const atRest=portraitOffset(Math.cos(restSpin),Math.sin(restSpin),Math.cos(restTilt),
                                 Math.sin(restTilt),Math.cos(restRoll),Math.sin(restRoll));
      const endX=f.x+f.width*(wide?.487:.493),endY=f.y+f.height*.515;
      const targetX=mix(f.x+f.width*(wide?.67:.5),endX+room*atRest.x,travel);
      const targetY=mix(f.y+f.height*.47,endY+room*atRest.y,travel);
      const rail=endX+(radius-room)*Math.hypot(cr,sr*cos);
      const cx=travel===1 ? endX : wide ? Math.max(rail,targetX-radius*here.x) : targetX-radius*here.x;
      const cy=travel===1 ? endY : targetY-radius*here.y;

      // Preserve the single, damped needle adjustment on arrival.
      const referenceTime=7.2*u;
      const arrival=Math.max(0,referenceTime-4.35);
      const settle=1.95*Math.exp(-1.36*arrival)*Math.sin(4.3*arrival)*(1-smooth(6.65,7.2,referenceTime));
      const bearing=(45+6.0*(1-smooth(0,4.35,referenceTime))+settle)*D;
      const cb=Math.cos(bearing),sb=Math.sin(bearing);
      const swing=(15+8*(1-travel))*D;
      pose={cx,cy,cr,sr,cos,sin,shear,radius,swing,spinCos,spinSin,tilt,roll,spin,bearing};
      c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      c.clearRect(0,0,width,height);
      c.save();c.translate(cx,cy);c.rotate(roll);c.scale(radius/100,radius/100);c.transform(1,0,shear,1,0,0);
      function shade(dx,dy,sx,sy,stops) {
        c.save();c.translate(dx,dy);c.scale(sx,sy);
        const g=c.createRadialGradient(0,0,31,0,0,108);
        for(const [at,alpha] of stops)g.addColorStop(at,'rgba(46,43,35,'+alpha+')');
        c.fillStyle=g;c.fillRect(-109,-109,218,218);c.restore();
      }
      shade(6.3,12.8,1.13,cos*.99,[[0,.28],[.52,.21],[.83,.105],[1,0]]);
      shade(.7,9.3,1.045,cos,[[0,.28],[.77,.21],[.91,.12],[1,0]]);
      // The bail and dial revolve around the spindle inside the tilted compass
      // plane. The cylindrical front rim remains on the near side of the table.
      pose.loopPath=bail(c,cos,sin,swing,spinCos,spinSin);
      knurledSide(c,cos,sin,99.7,spin);
      c.save();c.translate(0,-4.7*sin);c.scale(1,cos);
      oval(c,0,0,100.25,100.25,'#51585b');
      const lightAngle=(-132+5*(1-travel))*D;
      annulus(c,100.1,98.8,metal(c,lightAngle+.08));
      annulus(c,98.85,98.35,'#555d60');
      annulus(c,98.4,95.1,metal(c,lightAngle-.16));
      // Fine lathe grooves in the nickel bezel.
      for(let r=95.3;r<98.4;r+=.32)edge(c,0,0,r,'rgba(48,56,57,.20)',.07);
      edge(c,0,0,95.18,'#e4deca',.21);
      annulus(c,95.09,94.36,metal(c,lightAngle+1.8,1));
      annulus(c,94.46,93.81,'#4b504f');
      annulus(c,93.84,92.19,metal(c,lightAngle+2.99));
      annulus(c,92.27,90.5,gradient(c,-68,-73,60,86,[[0,'#364349'],[.31,'#58605f'],[.74,'#1c2a33'],[1,'#6d716d']]));
      edge(c,0,0,90.70,'#b3b5a5',.22);
      c.restore();
      c.save();c.translate(0,-4.7*sin);c.scale(1,cos);c.rotate(spin);dial(c,grain);
      const detailScale=f.width<550?1.055:1.04;
      for(const [key,pt] of Object.entries(locations)) {
        const x=pt.x,y=pt.y;
        const intensity=focus===key?clamp(lastInput.intensity??1,0,1):0;
        c.save();c.translate(x,y);
        if(intensity>.001) {
          const halo=c.createRadialGradient(0,0,2,0,0,18);halo.addColorStop(0,'rgba(249,180,94,'+(.12*intensity)+')');
          halo.addColorStop(.62,'rgba(241,173,94,'+(.045*intensity)+')');halo.addColorStop(1,'rgba(242,174,100,0)');
          c.fillStyle=halo;c.fillRect(-18,-18,36,36);
        }
        // Keep the reliefs legible, with a slight lean into the opening angle.
        c.rotate(-spin);
        c.scale(1,1.19);
        c.rotate(.038-.115*(1-travel));
        c.scale(detailScale,detailScale);window.drawCareInlay(c,key,{intensity,radius:12});c.restore();
        const yy=(x*spinSin+y*spinCos)*cos-4.7*sin,xx=x*spinCos-y*spinSin+shear*yy;
        markers.set(key,{x:cx+radius*(cr*xx-sr*yy)/100,y:cy+radius*(sr*xx+cr*yy)/100,radius:radius*.132*detailScale});
      }
      c.restore();
      function project(u,v,z){return[u*cb+v*sb,(u*sb-v*cb)*cos-z*sin];}
      const left = project(-13.8, 0, 7.4), right = project(13.8, 0, 7.4), crown = project(0, 0, 11.9);
      const tip = set => set.map(([u,v]) => project(u, v, 6.7));
      const north = tip(upper), south = tip(lower);
      function midpoint(points) {
        return [0, 1].map(i => (points[0][i] + 2 * points[1][i] + points[2][i]) / 4);
      }
      function path() {
        c.beginPath(); c.moveTo(...left); c.lineTo(...north[0]);
        c.quadraticCurveTo(...north[1], ...north[2]); c.lineTo(...right);
        c.lineTo(...south[0]); c.quadraticCurveTo(...south[1], ...south[2]); c.closePath();
      }
      c.save(); c.translate(2.2, 3); path();
      c.shadowColor = 'rgba(3,9,18,.48)'; c.shadowBlur = 1.55 * radius / 100 * density;
      c.fillStyle = 'rgba(7,15,29,.59)'; c.fill(); c.restore();
      c.save(); c.translate(0, 2.5 * sin); path(); c.fillStyle = '#5d4331'; c.fill(); c.restore();

      function blade(tips, isNorth) {
        const mid = midpoint(tips);
        const a = isNorth ? left : right, b = isNorth ? right : left;
        const colors = isNorth ? warmMetal : coolMetal;
        c.beginPath(); c.moveTo(...a); c.lineTo(...tips[0]); c.quadraticCurveTo(...tips[1], ...tips[2]);
        c.lineTo(...b); c.closePath(); c.fillStyle = isNorth ? '#dc682c' : '#4f92c6'; c.fill();
        c.save(); c.clip();
        const light = .067 * (.85 * cb - .28 * sb);
        for (const [i, boundary] of [left, right].entries()) {
          const gain = i === 0 ? 1 + light : 1 - light;
          const gradient = c.createLinearGradient(crown[0], crown[1], mid[0], mid[1]);
          for (const [j, at] of [0, .28, .73, 1].entries()) {
            const rgb = colors[i][j].map(x => Math.min(255, Math.round(x * gain)));
            gradient.addColorStop(at, 'rgb(' + rgb.join(',') + ')');
          }
          const far = mid.map((v,k) => v + (v - crown[k]) * .08);
          const side = boundary.map((v,k) => v + (v - crown[k]) * .21);
          c.beginPath(); c.moveTo(...side); c.lineTo(...far); c.lineTo(...crown);
          c.closePath(); c.fillStyle = gradient; c.fill();
        }
        const polished = c.createLinearGradient(-48,-55,54,55);
        const sheen = Math.min(.84,Math.max(.12,.26 + .19*travel));
        polished.addColorStop(0,'rgba(255,228,188,0)');
        polished.addColorStop(Math.max(.002,sheen-.10),'rgba(255,228,188,0)');
        polished.addColorStop(sheen,'rgba(255,238,204,'+.075+')');
        polished.addColorStop(Math.min(.998,sheen+.15),'rgba(255,228,188,0)');
        polished.addColorStop(1,'rgba(255,228,188,0)');
        c.fillStyle=polished;c.fillRect(-111,-111,222,222);
        c.fillStyle = grain; c.globalAlpha = .64; c.fillRect(-111, -111, 222, 222);
        c.globalAlpha = .74; c.strokeStyle = isNorth ? '#ffe1b1' : '#bee7fb'; c.lineWidth = .28;
        c.beginPath(); c.moveTo(...crown); c.lineTo(...mid); c.stroke(); c.restore();
      }
      blade(south, false); blade(north, true);
      c.save(); c.translate(...project(0, 0, 13)); c.scale(1, cos);
      for (const [k, dark, light] of pivotMetal) {
        const r = k * 8.1;
        const gradient = c.createLinearGradient(-r * .6, -r * .9, r * .9, r * .7);
        gradient.addColorStop(0, light); gradient.addColorStop(.43, dark); gradient.addColorStop(1, light);
        c.beginPath(); c.arc(0, 0, r, 0, 2 * Math.PI); c.fillStyle = gradient; c.fill();
      }
      c.restore();

      // Carefully cut sapphire bearing and the final broad reflection in the crystal.
      c.save();c.translate(...project(0,0,13));c.scale(1,cos);
      const jewel=c.createRadialGradient(-1.15,-1.1,0,0,0,2.84);
      jewel.addColorStop(0,'#a58b72');jewel.addColorStop(.23,'#7c6763');jewel.addColorStop(.7,'#372d39');jewel.addColorStop(1,'#201f2a');
      oval(c,0,0,2.81,2.81,jewel);oval(c,-1.1,-1.05,.38,.17,'#e1d6bb');c.restore();
      c.save();c.translate(0,-4.7*sin);c.scale(1,cos);
      c.beginPath();c.arc(0,0,90.5,0,tau);c.clip();
      const lightX=mix(-70,-32,travel);
      const glass=gradient(c,lightX-28,-76,lightX+71,81,[[0,'rgba(185,214,226,0)'],[.25,'rgba(185,214,226,.016)'],[.49,'rgba(215,229,235,'+.045+')'],[.68,'rgba(209,224,231,.012)'],[1,'rgba(211,225,232,0)']]);
      c.fillStyle=glass;c.fillRect(-91,-91,182,182);c.restore();c.restore();
    }
    function containsPoint(px,py) {
      if(!pose)return false;
      const {cx,cy,cr,sr,shear,radius,cos,sin,swing}=pose,dx=(px-cx)*100/radius,dy=(py-cy)*100/radius;
      const y=-sr*dx+cr*dy,x=cr*dx+sr*dy-shear*y;
      if(x*x+((y+4.7*sin)/cos)**2<101**2 || x*x+((y-7*sin)/cos)**2<100**2)return true;
      const rx=pose.spinCos*x+pose.spinSin*y/cos;
      const ry=(-pose.spinSin*x+pose.spinCos*y/cos)*cos;
      if(Math.abs(rx)<10&&ry>=-114*cos&&ry<-94*cos)return true;
      const loop=pose.loopPath;
      for(let i=1;i<loop.length;i++){
        const a=loop[i-1],b=loop[i],dx=b.x-a.x,dy=b.y-a.y;
        const u=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy || 1),0,1);
        if((x-a.x-u*dx)**2+(y-a.y-u*dy)**2 < 11)return true;
      }
      return false;
    }
    function poseInfo(){
      if(!pose)return null;
      const {spin,tilt,roll,bearing,cx,cy,radius}=pose;
      const halfWidth=radius*Math.hypot(Math.cos(roll),Math.sin(roll)*Math.cos(tilt));
      return {rotationDegrees:spin/D,turnFromRestDegrees:(spin-restSpin)/D,tiltDegrees:tilt/D,
              cameraRollDegrees:roll/D,needleBearingDegrees:bearing/D,diameter:radius*2,
              apparentCaseWidth:2*halfWidth,cx,cy};
    }
    resize();
    return {ready:Promise.resolve(),duration,render,resize,containsPoint,poseInfo,project:key=>markers.get(key)||null,destroy(){closed=true;canvas.remove();}};
  }
  window.makeCompass=makeCompass;
})();
