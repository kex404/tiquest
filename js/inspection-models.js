/* Geometría original de TIQuest. Las medidas de construcción están en milímetros.
 * En file:// se genera el mismo GLB que se distribuye en assets/inspection para RA.
 */
(() => {
  'use strict';

  function workshop(T) {
    const batches = new Map();
    const material = (color, metalness = 0, roughness = .55) => {
      const result = new T.MeshStandardMaterial({ color, metalness, roughness });
      if (T.ColorManagement.legacyMode) result.color.convertSRGBToLinear();
      return result;
    };
    const m = {
      pcb: material(0x173f39), dark: material(0x20252a), rubber: material(0x101416, 0, .87),
      graphite: material(0x394249, .44), steel: material(0xb9c4c8, .76, .32),
      alloy: material(0x75818a, .68, .42), copper: material(0xbf7948, .72),
      gold: material(0xd8ad5b, .67), ivory: material(0xe7e7dd), blue: material(0x267394),
      yellow: material(0xf4b939), amber: material(0xf47c3c), green: material(0x6ad698),
      blade: material(0x353e47, .22), white: material(0xf0f2ee, .08, .48)
    };
    function add(geometry, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
      const rotation = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz));
      geometry.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z), rotation, new T.Vector3(1,1,1)));
      if (!batches.has(mat)) batches.set(mat, []);
      batches.get(mat).push(geometry);
    }
    const box = (x,y,z,w,h,d,mat,ry = 0) => add(new T.BoxGeometry(w,h,d),mat,x,y,z,0,ry);
    const disk = (x,y,z,r,h,mat,n=24,rx=0) => add(new T.CylinderGeometry(r,r,h,n),mat,x,y,z,rx);
    function shell(x,y,z,w,h,d,r,mat) {
      const a=w/2, b=d/2, shape=new T.Shape();
      shape.moveTo(-a+r,-b); shape.lineTo(a-r,-b); shape.quadraticCurveTo(a,-b,a,-b+r);
      shape.lineTo(a,b-r); shape.quadraticCurveTo(a,b,a-r,b); shape.lineTo(-a+r,b);
      shape.quadraticCurveTo(-a,b,-a,b-r); shape.lineTo(-a,-b+r); shape.quadraticCurveTo(-a,-b,-a+r,-b);
      const geo=new T.ExtrudeGeometry(shape,{depth:h-1,bevelThickness:.5,bevelSize:.5,bevelSegments:2,curveSegments:4});
      add(geo,mat,x,y+.5,z,-Math.PI/2);
    }
    function tube(points,r,mat) {
      const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      add(new T.TubeGeometry(path,18,r,8,false),mat,0,0,0);
    }
    function screw(x,y,z,r=2) {
      disk(x,y,z,r,.9,m.steel,12);
      box(x,y+.51,z,r*1.35,.2,r*.24,m.dark,.72);
      box(x,y+.51,z,r*.24,.2,r*1.35,m.dark,.72);
    }
    function fan(x,y,z,r,vertical=false) {
      const tilt=vertical?Math.PI/2:0;
      const layer=(height)=>[x,y+height*Math.cos(tilt),z+height*Math.sin(tilt)];
      disk(x,y,z,r,2,m.rubber,40,tilt);
      for (let i=0;i<9;i++) {
        const shape=new T.Shape();
        shape.moveTo(.19*r,0); shape.bezierCurveTo(.37*r,.06*r,.67*r,.41*r,.93*r,.18*r);
        shape.bezierCurveTo(.88*r,-.02*r,.69*r,-.16*r,.56*r,-.12*r);
        shape.quadraticCurveTo(.34*r,.02*r,.19*r,-.08*r);
        const g=new T.ExtrudeGeometry(shape,{depth:1.4,bevelEnabled:false,curveSegments:4});
        g.rotateX(-Math.PI/2); g.rotateY(i*Math.PI*2/9); g.rotateX(tilt);
        add(g,m.blade,...layer(1));
      }
      disk(...layer(3),r*.245,3,m.graphite,24,tilt);
      disk(...layer(4.7),r*.14,.7,m.alloy,24,tilt);
    }
    function ethernet(x,y,z,frame) {
      box(x,y,z,16,13,3,frame);
      box(x,y+.8,z-1.7,13,8,1,m.rubber);
      box(x,y-3.8,z-1.8,6,2,.8,m.rubber);
      for(let p=0;p<8;p++) box(x-4.4+p*1.25,y+2.3,z-2.4,.46,3,.4,m.gold);
    }
    function surface(canvas,x,y,z,w,d) {
      const texture=new T.CanvasTexture(canvas);
      texture.encoding=T.sRGBEncoding;
      const mat=material(0xffffff,.18,.58); mat.map=texture;
      add(new T.PlaneGeometry(w,d),mat,x,y,z,-Math.PI/2);
    }
    function panel(w,d,color,draw) {
      const canvas=document.createElement('canvas');
      canvas.width=1024; canvas.height=Math.max(128,Math.round(1024*d/w));
      const ctx=canvas.getContext('2d');
      ctx.scale(canvas.width/w,canvas.height/d); ctx.translate(w/2,d/2);
      ctx.fillStyle=color; ctx.fillRect(-w/2,-d/2,w,d);
      const label=(s,x,z,size=3,ink='#e3e9df')=>{
        ctx.font='bold '+size+'px Arial'; ctx.fillStyle=ink; ctx.fillText(s,x,z);
      };
      draw(ctx,label); return canvas;
    }
    function finish() {
      const group=new T.Group();
      group.scale.setScalar(.001);
      // Un dibujo por material permite inspeccionar los detalles también en móviles.
      for(const [mat,geometries] of batches) {
        const positions=[], normals=[], uvs=[], indices=[];
        for(const g of geometries) {
          const offset=positions.length/3;
          const attrs=g.attributes;
          for(const [arr,attr] of [[positions,attrs.position],[normals,attrs.normal],[uvs,attrs.uv]]) {
            for(const v of attr.array) arr.push(v);
          }
          if(g.index) { for(const v of g.index.array) indices.push(offset+v); }
          else { for(let i=0;i<attrs.position.count;i++) indices.push(offset+i); }
          g.dispose();
        }
        const merged=new T.BufferGeometry();
        merged.setAttribute('position',new T.Float32BufferAttribute(positions,3));
        merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
        merged.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
        merged.setIndex(indices); group.add(new T.Mesh(merged,mat));
      }
      return group;
    }
    return {m,box,disk,shell,tube,screw,fan,ethernet,panel,surface,finish};
  }

  function motherboard({m,box,disk,shell,tube,screw,fan,ethernet,panel,surface}) {
    shell(0,0,0,305,2.2,244,3,m.pcb);
    const print=panel(305,244,'#183c36',(c,label)=>{
      let seed=291;
      const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
      for(let bundle=0;bundle<88;bundle++) {
        const x=rand()*280-140,z=rand()*218-109,sgn=rand()>.5?1:-1;
        const run=6+rand()*29,diag=5+rand()*16,tail=4+rand()*19;
        for(let j=0;j<4;j++) {
          const a=z+j*.95;
          c.strokeStyle=j%3?'#34564b':'#49695a'; c.lineWidth=.32;
          c.beginPath();c.moveTo(x,a);c.lineTo(x+run*sgn,a);
          c.lineTo(x+(run+diag)*sgn,a+diag);c.lineTo(x+(run+diag+tail)*sgn,a+diag);c.stroke();
          c.fillStyle='#b8a773';c.beginPath();c.arc(x,a,.45,0,7);c.fill();
        }
      }
      c.strokeStyle='#a6b9a5';c.lineWidth=.45;
      for(const [x,z,w,d] of [[-75,-72,70,69],[33,-96,38,98],[-104,23,113,10],[46,28,49,44],[-96,69,88,8]]) c.strokeRect(x,z,w,d);
      label('TIQUEST',-137,107,8);label('ATX  /  SYSTEM BOARD',-137,113,3);
      label('DDR4   A1   A2   B1   B2',27,9);label('PCIEX16_1',-103,39);
      label('M.2  SOCKET 3',-96,66);label('BAT1   3V',95,92);label('ATX_PWR',125,5);
      label('REV  2.1',109,111);label('LGA 1700',-63,4);
    });
    surface(print,0,2.25,0,304,243);
    for(const x of [-144,0,143]) for(const z of [-112,111]) {
      disk(x,2.6,z,3.9,.7,m.gold);disk(x,3.05,z,2,.3,m.rubber);
    }
    // Refrigeración del procesador con aletas de aluminio y tubos de cobre.
    box(-40,6,-37,65,6,65,m.alloy);
    for(let i=0;i<24;i++) box(-70+i*2.6,15,-37,1.1,16,56,m.steel);
    for(const z of [-54,-40,-26]) tube([[-69,15,z],[-74,10,z],[-68,6,z],[-41,5,z],[-12,6,z],[-7,12,z]],1.7,m.copper);
    fan(-40,24,-37,29);
    for(const x of [-71,-9]) for(const z of [-68,-6]) screw(x,22,z,2.1);
    // DIMM con módulos instalados en ranuras alternas.
    for(let i=0;i<4;i++){
      const x=29+i*12;
      box(x,5,-47,6,5,99,i%2?m.alloy:m.dark);
      for(const z of [-98,4]) box(x,7,z,7,8,4,m.ivory);
      if(i%2===0) {
        box(x,18,-47,2.2,27,93,m.pcb);
        for(let j=0;j<8;j++) for(const side of [-1,1]) box(x+side*1.6,19,-85+j*11,1.4,11,8.3,m.rubber);
        box(x,32,-47,4,2,94,m.alloy);
      }
    }
    // Conectores de expansión, chipset y alimentación.
    for(const [z,len] of [[27,111],[53,34],[86,92]]) {
      box(-103+len/2,5.3,z,len,6,6,z===27?m.steel:m.dark);
      box(-103+len/2,8.45,z,len-4,.45,2.7,m.rubber);
      for(let j=3;j<len-4;j+=2) box(-103+j,8.7,z,.65,.25,1.25,m.gold);
      box(-104+len,7,z,5,6,8,m.ivory);
    }
    box(68,7,51,43,8,36,m.graphite);
    for(let i=0;i<14;i++) box(49+i*3,13,51,1.5,5,35,m.alloy);
    box(-56,4.7,68,75,2,14,m.pcb);
    for(let i=0;i<3;i++) box(-79+i*20,6.7,68,15,2,10,m.dark);
    screw(-21,6,68);
    disk(111,5.5,73,12,6,m.rubber);disk(111,9,73,10.2,2.6,m.steel);
    box(111,10.5,73,5,.3,.9,m.graphite);box(111,10.5,73,.9,.3,5,m.graphite);
    box(134,8,-43,10,11,48,m.dark);
    for(let i=0;i<12;i++) for(const x of [131.5,136.5]) box(x,13.7,-64+i*3.8,2.6,.4,2.6,m.rubber);
    for(let i=0;i<4;i++){box(139,7,13+i*12,15,9,8,m.dark);box(146.6,7,13+i*12,.3,4,6,m.rubber);}
    // Conectores traseros con cavidades y contactos visibles.
    for(let i=0;i<5;i++){
      const x=-119+i*20;
      box(x,14,-109,18,22,21,m.steel);
      if(i===3) ethernet(x,16,-120,m.alloy);
      else for(const y of [9,19]) {box(x,y,-119.8,14,6,1,m.rubber);box(x,y-1,-120.5,11,1.5,.6,m.blue);}
    }
    for(let i=0;i<3;i++){disk(-16+i*10,11,-112,4.4,11,[m.green,m.amber,m.blue][i],20,Math.PI/2);disk(-16+i*10,11,-118,2.6,1,m.rubber,16,Math.PI/2);}
    for(let i=0;i<10;i++){
      const x=-101+i*10;
      box(x,6,-85,8,7,8,m.graphite);
      disk(x,8,-76,3,10,m.alloy);disk(x,13.2,-76,2.9,.5,m.steel);
    }
    for(let row=0;row<6;row++)for(let j=0;j<13;j++){
      const x=-132+j*4.4,z=-54+row*10;
      box(x,3.1,z,2.7,1,1.3,m.steel);box(x,3.7,z,1.7,.7,1.4,m.dark);
    }
    for(const [x,z] of [[-130,45],[-32,104],[90,-52],[93,4],[17,59]]){
      box(x,4.2,z,13,3,13,m.rubber);
      for(let i=0;i<9;i++)for(const sign of [-1,1]){
        box(x+sign*7.3,3.5,z-5+i*1.25,2.2,1,.5,m.alloy);
        box(x-5+i*1.25,3.5,z+sign*7.3,.5,1,2.2,m.alloy);
      }
    }
    for(const [x,z] of [[85,-80],[95,-81],[107,-81],[20,-16],[-123,72],[-132,75],[-117,84],[43,89],[53,89]]){
      disk(x,7,z,3.7,9,m.graphite);disk(x,11.8,z,3.4,1,m.steel);
      box(x,12.4,z,4,.3,.55,m.dark);
    }
    for(const x of [-86,-53,15,68]){
      box(x,4.8,105,22,4,6,m.dark);
      for(let i=0;i<8;i++)for(const z of [103.7,106.3])box(x-8.8+i*2.5,8,z,.65,4,.65,m.gold);
    }
    for(let i=0;i<15;i++)box(-87,11,-60+i*3.25,13,14,1.5,m.graphite);
    tube([[-18,27,-61],[-15,29,-66],[-28,13,-70],[-40,7,-75]],.9,m.rubber);
  }

  function router({m,box,disk,shell,tube,screw,ethernet,panel,surface}) {
    for(const x of [-81,81])for(const z of [-44,44]) disk(x,2.5,z,6,5,m.rubber);
    shell(0,5,0,215,13,138,11,m.graphite);
    shell(0,18,0,217,3,140,11,m.rubber);
    shell(0,21,0,216,13,139,11,m.white);
    // Rejillas paralelas en dos campos y junta perimetral.
    for(let i=0;i<27;i++)for(const side of [-1,1]){
      const x=side*(27+i*2.6);box(x,34.05,-8,1.25,.35,65-i*.65,m.graphite,.15*side);
    }
    const mark=panel(75,17,'#eaece7',(_,t)=>{t('TIQUEST',-34,1,8,'#293b45');t('WIRELESS   /   DUAL BAND',-33,6.4,3,'#46616a');});
    surface(mark,0,34.15,46,75,17);
    for(const x of [-87,-34,34,87]){
      const lean=x*.16;
      disk(x,30,-54,5,15,m.graphite);
      tube([[x,35,-54],[x+lean*.2,48,-56],[x+lean*.6,85,-62],[x+lean,128,-68]],3.7,m.dark);
      tube([[x+lean*.23,52,-57],[x+lean*.64,91,-63],[x+lean,130,-68]],4.7,m.graphite);
    }
    for(let i=0;i<5;i++) ethernet(-49+i*22,15,-70,i?m.blue:m.yellow);
    disk(-83,14,-71,4.5,4,m.dark,20,Math.PI/2);disk(-83,14,-73.3,2.5,.6,m.rubber,16,Math.PI/2);
    box(80,15,-69,9,5,4,m.graphite);
    box(0,18.4,69,113,9,2,m.rubber);
    for(let i=0;i<7;i++)box(-41+i*13.5,19,70.2,4,2,1,[m.green,m.green,m.blue,m.blue,m.amber,m.green,m.green][i]);
    for(const x of [-81,81]) for(const z of [-43,43]) screw(x,5,z);
  }

  function server({m,box,disk,shell,fan,tube,ethernet,panel,surface,screw}) {
    // Chasis 2U de 19 pulgadas abierto para inspeccionar el flujo de aire.
    shell(0,0,0,440,5,500,3,m.alloy);
    for(const x of [-217,217]){
      box(x,45,0,5,85,500,m.alloy);box(x,86,0,10,3,500,m.steel);
      for(const z of [-213,-94,94,213]) screw(x,88,z,2.8);
    }
    box(0,48,181,429,75,132,m.graphite);
    const lid=panel(426,128,'#9ea9ad',(_,t)=>{t('TIQUEST   /   RACK SYSTEMS',-196,46,7,'#344149');t('2U    •    STORAGE BACKPLANE',-196,55,4,'#344149');});
    surface(lid,0,85.65,181,426,128);
    for(let row=0;row<3;row++)for(let i=0;i<4;i++){
      const x=-162+i*92,y=17+row*25;
      box(x,y,251,88,22,8,m.dark);box(x,y,256,74,14,3,m.graphite);
      box(x-2,y+3,258,61,3,4,m.alloy);box(x+32,y,259,6,11,3,m.amber);
      box(x-35,y+4,259,3,2,2,m.green);
      for(let j=0;j<10;j++)box(x-27+j*5.3,y-3,258,2.8,2.3,1.2,m.rubber);
    }
    for(const x of [-231,231]){
      box(x,44,247,24,86,5,m.graphite);
      for(const y of [15,70]) {disk(x,y,250,4.1,2,m.rubber,16,Math.PI/2);}
    }
    box(182,43,251,40,79,8,m.dark);
    disk(182,65,257,6,3,m.steel,24,Math.PI/2);
    for(let i=0;i<3;i++)box(173+i*9,47,256,4,3,2,[m.green,m.amber,m.blue][i]);
    box(182,25,257,15,6,3,m.blue);
    box(-24,7,-95,360,3,248,m.pcb);
    for(let i=0;i<2;i++){
      const x=-125+i*138;
      box(x,16,-86,69,9,79,m.copper);
      for(let j=0;j<19;j++)box(x-31+j*3.5,37,-86,1.5,36,75,m.steel);
      for(const sx of [-35,35])for(const sz of [-42,42])screw(x+sx,16,-86+sz);
      for(let j=0;j<4;j++){
        box(x+45+j*7,22,-86,2.3,28,92,m.pcb);
        for(let k=0;k<7;k++)box(x+46.6+j*7,24,-122+k*12,1.1,11,8,m.rubber);
      }
    }
    for(let i=0;i<5;i++){
      const x=-168+i*80;
      box(x,39,53,71,67,25,m.dark);fan(x,39,67,31,true);
      for(const dx of [-32,32]) {
        box(x+dx,39,66,4,67,7,m.graphite); box(x+dx,74,55,6,4,13,m.amber);
      }
      box(x,72,55,54,2,9,m.alloy);
      tube([[x+27,61,45],[x+32,53,32],[x+36,18,17],[x+30,12,3]],1.8,m.rubber);
    }
    for(const z of [-174,-146,-118,-90,-62,-34]){
      disk(150,14,z,5,15,m.graphite);disk(150,22,z,4.8,1,m.steel);
    }
    for(let k=0;k<4;k++)tube([[178+k*4,29,-228],[193+k*3,21,-173],[197+k*3,16,-20],[183+k*3,23,97],[142+k*4,35,116]],2.4,k%2?m.rubber:m.copper);
    box(0,42,-248,430,80,4,m.alloy);
    for(const x of [-111,7]){
      box(x,29,-218,110,46,65,m.graphite);
      box(x,29,-252,106,44,6,m.dark);
      box(x-25,29,-256,32,23,3,m.rubber);
      for(const dx of [-8,0,8])box(x-25+dx,29,-258,2.3,8,1.8,m.steel);
      for(let j=0;j<6;j++)box(x+6+j*5,30,-256,2.2,19,2,m.alloy);
      box(x+38,28,-258,8,27,5,m.green);
    }
    for(let i=0;i<3;i++)ethernet(96+i*25,38,-250,m.alloy);
    for(let j=0;j<12;j++)box(-160+j*16,67,-251,9,4,2,m.graphite);
  }
  const builders={model1:motherboard,model2:router,model3:server};
  window.TIQuest=window.TIQuest||{};
  window.TIQuest.buildInspectionGLB=async function(key){
    const T=window.THREE;
    const shop=workshop(T);builders[key](shop);
    const model=shop.finish();
    try {
      return await new Promise((resolve,reject)=>new T.GLTFExporter().parse(model,resolve,reject,{binary:true}));
    } finally {
      model.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose(); obj.material.map?.dispose(); obj.material.dispose();}});
    }
  };
})();
