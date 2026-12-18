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

  function cpuChip({m,box,disk,shell,panel,surface}) {
    // Sustrato PCB multicapa de procesador LGA (76 x 76 mm escala de inspección)
    shell(0,2,0,76,3.6,76,3,m.pcb);
    // Matriz inferior de contactos dorados LGA + capacitores centrales MLCC
    for(let gx=-28;gx<=28;gx+=7)for(let gz=-28;gz<=28;gz+=7){
      if(Math.abs(gx)<=9&&Math.abs(gz)<=9){
        box(gx,1.6,gz,3.2,.8,2.0,m.amber);
      } else {
        box(gx,1.7,gz,4.2,.5,4.2,m.gold);
      }
    }
    // Triángulo/marca dorada de alineación Pin 1 en esquina frontal izquierda
    box(-31.5,5.75,31.5,6.2,.45,6.2,m.gold,Math.PI/4);
    // Capacitores SMD perimetrales sobre el sustrato
    for(let i=-18;i<=18;i+=9){
      for(const s of [-1,1]){
        box(s*31,6.0,i,2.4,1.1,4.0,m.copper);
        box(i,6.0,s*31,4.0,1.1,2.4,m.dark);
      }
    }
    // Difusor térmico integrado (IHS) de cobre niquelado escalonado
    shell(0,5.5,0,56,2.6,56,4,m.alloy);
    box(-29.5,6.7,0,4.5,2.2,16,m.alloy);
    box(29.5,6.7,0,4.5,2.2,16,m.alloy);
    shell(0,8.1,0,48,3.5,48,4,m.steel);
    const ihs=panel(42,42,'#c7d0d4',(c,t)=>{
      c.strokeStyle='#8e9aa0';c.lineWidth=.6;c.strokeRect(-19,-19,38,38);
      t('TIQUEST',-15,-6,6.5,'#263238');
      t('CORE X9-16900K',-15,2,4.2,'#263238');
      t('16C / 24T  •  5.6 GHz',-15,9,3.1,'#455a64');
      t('LGA 1700  •  IHS',-15,15,2.8,'#546e7a');
    });
    surface(ihs,0,11.7,0,42,42);
    disk(0,11.65,-15,1.1,.2,m.dark,16);
  }

  function ramDdr5({m,box,shell,panel,surface}) {
    // Soportes acrílicos/caucho discretos en extremos para sostener el módulo vertical
    for(const sx of [-56,56]){
      shell(sx,0,0,14,4.5,22,3,m.rubber);
      box(sx,6.5,-3.6,10,5,2.2,m.graphite);
      box(sx,6.5,3.6,10,5,2.2,m.graphite);
    }
    // PCB DDR5 (133 mm ancho x 35 mm alto)
    box(0,21.5,0,133,34,2.0,m.pcb);
    // Peine de contactos dorados (2 bancos separados por muesca asimétrica DDR5 en x=-4.5)
    for(let px=-62;px<=62;px+=2.6){
      if(px>-8&&px<-1) continue;
      for(const side of [-1,1]) box(px,6.2,side*1.1,1.5,4.8,.35,m.gold);
    }
    box(-4.5,4.9,0,4.4,3.2,2.6,m.rubber);
    // Circuito PMIC central + componentes SMD de regulación de voltaje en módulo
    box(0,17,1.7,7.2,7.2,1.6,m.dark);
    for(const dx of [-5.2,5.2]) box(dx,17,1.6,2.2,4.6,1.3,m.copper);
    // 8 chips DRAM DDR5 expuestos en la franja inferior para inspección didáctica
    for(const cx of [-51,-38,-25,-13,13,25,38,51]){
      for(const side of [-1,1]){
        box(cx,17.5,side*1.65,9.6,11.5,1.3,m.dark);
      }
    }
    // Disipador superior de aluminio anodizado + aletas y barra difusora superior
    for(const side of [-1,1]){
      box(0,32.5,side*2.3,135,13,1.5,m.graphite);
      box(-32,33,side*3.1,46,7,.8,m.alloy);
      box(36,33,side*3.1,36,7,.8,m.steel);
    }
    shell(0,38.5,0,134,5.2,6.4,2,m.ivory);
    box(0,41.8,0,126,2.2,4.2,m.blue);
    const topTag=panel(120,4,'#267394',(_,t)=>{t('TIQUEST  DDR5-6000  •  16 GB  •  ON-DIE ECC & PMIC',-56,1.2,3.1,'#ffffff');});
    surface(topTag,0,43.8,0,120,4);
  }

  function gpuTripleFan({m,box,shell,tube,screw,fan,panel,surface}) {
    // Backplate metálico inferior y PCB principal de la tarjeta gráfica (284 x 116 mm)
    shell(0,3,0,278,2.8,114,4,m.alloy);
    for(let i=0;i<9;i++) box(68+i*7,4.5,0,3.5,1.2,74,m.dark);
    shell(0,7.2,0,274,2.4,110,3,m.pcb);
    for(const x of [-120,-40,40,120]) for(const z of [-46,46]) screw(x,5.8,z,1.9);
    // Peine PCIe 5.0 x16 dorado en borde frontal (+z) + pestaña de retención
    box(-46,8.4,58,92,2.2,10,m.pcb);
    box(6,8.4,59,10,2.2,10,m.pcb);
    for(let px=-88;px<=-4;px+=2.4){
      for(const sy of [7.1,9.7]) box(px,sy,60,1.4,.35,5.6,m.gold);
    }
    // Conector de alimentación 12VHPWR de 16 pines en borde trasero (-z)
    box(92,15,-54,24,10,11,m.dark);
    for(let p=0;p<6;p++) for(const py of [13.5,16.8]) box(84+p*3.2,py,-58,.9,.9,3.5,m.gold);
    // Bloque de aletas de aluminio + 4 heatpipes de cobre
    for(let i=0;i<44;i++) box(-126+i*5.8,21,0,1.6,18,100,m.steel);
    for(const z of [-30,-10,10,30]){
      tube([[-128,18,z],[-60,14,z],[0,13,z],[65,15,z],[128,20,z]],2.2,m.copper);
    }
    // Carcasa superior (Shroud) con 3 ventiladores axiales
    box(0,35,-50,276,12,10,m.graphite);
    box(0,35,50,276,12,10,m.graphite);
    for(const bx of [-133,-44,44,133]) box(bx,35,0,10,12,92,m.graphite);
    for(const fx of [-88,0,88]) fan(fx,36,0,37,false);
    const badge=panel(112,9,'#20252a',(_,t)=>{t('TIQUEST  RTX  •  PCIe x16  •  TRIPLE FAN',-53,2.5,4.2,'#6ad698');});
    surface(badge,0,41.2,50,112,9);
    // Bracket trasero inoxidable de doble ranura con HDMI y 3x DisplayPort
    box(-141,25,0,3.5,48,118,m.steel);
    box(-141,49,-54,14,3.5,12,m.steel);
    for(let i=0;i<4;i++){
      const pz=-38+i*23;
      box(-143,23,pz,3.5,7.5,15,m.dark);
      box(-144,23,pz,2.0,2.2,11,i===0?m.amber:m.blue);
    }
  }

  function ssdNvme({m,box,disk,shell,screw,panel,surface}) {
    // Unidad M.2 2280 NVMe (escala 100 x 28 mm sobre almohadillas térmicas)
    for(const x of [-32,26]) box(x,1,0,22,2,20,m.blue);
    shell(0,2.2,0,100,2.2,28,2,m.pcb);
    const silk=panel(98,26,'#153832',(c,t)=>{
      c.strokeStyle='#3b6b5e';c.lineWidth=.35;
      for(let k=0;k<14;k++){c.beginPath();c.moveTo(-45,-10+k*1.5);c.lineTo(40,-10+k*1.5);c.stroke();}
      t('TIQUEST  NVMe  M.2 2280',-34,-7.5,3.4,'#e3e9df');
      t('PCIe Gen4 x4  •  7400 MB/s',-34,10.5,2.7,'#8be28b');
    });
    surface(silk,0,4.45,0,98,26);
    // Peine M-Key con muesca asimétrica en z=+5.5
    box(-49,3.3,5.5,4.5,2.6,3.2,m.rubber);
    for(let z=-11.5;z<=12;z+=1.7){
      if(z>3.4&&z<7.6) continue;
      box(-48.2,4.55,z,4.2,.3,1.0,m.gold);
      box(-48.2,2.1,z,4.2,.3,1.0,m.gold);
    }
    // Controladora NVMe multi-canal con difusor metálico
    box(-24,5.6,0,14,2.4,14,m.steel);
    box(-24,7.0,0,10,.5,10,m.graphite);
    for(let i=-5;i<=5;i+=5){
      box(-33,5.0,i,1.8,1.0,2.6,m.amber);
      box(-15,5.0,i,1.8,1.0,2.6,m.amber);
    }
    // Memoria caché DRAM dedicada
    box(-6,5.4,0,10,2.0,14,m.dark);
    // 2 paquetes 3D TLC NAND Flash no volátiles
    for(const nx of [14,33]){
      box(nx,5.5,0,15.5,2.2,19.5,m.dark);
      disk(nx-5.5,6.7,7,0.9,.3,m.gold,12);
    }
    // Muesca semicircular trasera y anillo dorado de tornillo M.2
    disk(48.5,3.4,0,4.5,2.5,m.gold,20);
    screw(48.5,5.2,0,2.5);
  }

  function psuModular({m,box,disk,shell,screw,fan,panel,surface}) {
    // Chasis estándar ATX (160 x 86 x 150 mm)
    for(const x of [-68,68]) for(const z of [-62,62]) disk(x,1.5,z,6,3,m.rubber,16);
    shell(0,3,0,160,83,150,4,m.dark);
    // Ventilador superior silencioso de 135 mm + rejilla protectora y tornillos
    fan(0,84.5,0,54,false);
    for(let i=-48;i<=48;i+=16) box(i,86.4,0,1.8,1.0,112,m.alloy);
    box(0,86.4,0,112,1.0,1.8,m.alloy);
    disk(0,86.9,0,14,1.2,m.gold,24);
    for(const x of [-68,68]) for(const z of [-63,63]) screw(x,86.3,z,2.4);
    // Placa lateral 80 PLUS Gold
    box(80.4,44,0,1.2,56,122,m.graphite);
    box(81.1,63,0,.8,11,112,m.gold);
    const spec=panel(54,18,'#20252a',(_,t)=>{
      t('TIQUEST  750W',-24,-2,5.4,'#f4b939');
      t('80 PLUS GOLD  •  +12V',-24,5,3.3,'#e7e7dd');
    });
    surface(spec,0,86.5,64,54,18);
    // Panel trasero AC (-z): conector C14, interruptor maestro I/O y rejilla de extracción
    box(-44,42,-75.6,28,20,3.2,m.rubber);
    for(const dx of [-7,0,7]) box(-44+dx,42+(dx===0?3:-2),-77.2,2.2,6.5,2.4,m.steel);
    box(-10,42,-76,16,21,4,m.amber);
    for(let gx=12;gx<=66;gx+=9) for(let gy=18;gy<=70;gy+=10) box(gx,gy,-75.4,5.5,6.2,2,m.graphite);
    // Panel frontal Full Modular (+z): salidas reguladas 24-pin ATX, CPU, PCIe/12VHPWR y SATA
    const modPlate=panel(144,14,'#394249',(_,t)=>{t('24-PIN ATX        CPU 8P      12VHPWR / PCIe      SATA / PERIF',-68,2,3.4,'#f4b939');});
    surface(modPlate,0,86.3,-64,144,14);
    box(-42,57,75.8,52,17,4,m.rubber);
    box(16,57,75.8,24,17,4,m.rubber);
    box(52,57,75.8,26,17,4,m.blue);
    for(let i=0;i<4;i++) box(-48+i*32,27,75.8,22,14,4,m.graphite);
    for(let px=-62;px<=60;px+=8) box(px,57,77.9,2.2,8,1.2,m.gold);
  }

  function pcCaseAtx({m,box,disk,shell,screw,fan,panel,surface}) {
    // Gabinete Mid-Tower ATX abierto (210 x 430 x 400 mm) para inspeccionar flujo y bahías
    for(const x of [-86,86]) for(const z of [-172,172]) disk(x,6,z,11,12,m.rubber,20);
    shell(0,12,0,210,8,400,4,m.dark);
    // Techo con filtro magnético superior y botones I/O frontales
    shell(0,420,0,210,8,400,4,m.dark);
    const topMesh=panel(150,280,'#2b333a',(c,t)=>{
      c.fillStyle='#171c20';
      for(let x=-66;x<=66;x+=6) for(let z=-128;z<=128;z+=6) c.fillRect(x,z,3,3);
      t('TIQUEST  AIRFLOW  ATX',-58,136,7,'#6ad698');
    });
    surface(topMesh,0,428.2,-20,150,280);
    disk(-58,429,174,6,2.5,m.green,20);
    for(let u=0;u<3;u++) box(-24+u*22,429,174,13,2.2,5,u===2?m.amber:m.blue);
    // Panel lateral derecho y bandeja ATX interna con espaciadores dorados y pasacables
    box(102,216,0,5,400,396,m.dark);
    box(72,248,-16,4,316,320,m.alloy);
    for(const sy of [136,246,356]) for(const sz of [-140,-30,80]){
      disk(69,sy,sz,3.2,5,m.gold,12,0);
    }
    for(const gy of [175,285]) box(71.5,gy,112,6,46,20,m.rubber);
    box(71.5,255,-45,5,110,115,m.dark);
    // Túnel inferior aislado para fuente de poder (PSU Shroud)
    box(-14,60,-32,172,84,332,m.graphite);
    const shroudTop=panel(164,320,'#343d44',(_,t)=>{
      t('PSU SHROUD  •  AISLAMIENTO TÉRMICO',-74,20,6.5,'#e7e7dd');
    });
    surface(shroudTop,-14,102.3,-32,164,320);
    // Frontal Mesh (+z) con 3 ventiladores Intake de 120 mm
    box(-98,216,196,12,400,8,m.graphite);
    box(98,216,196,12,400,8,m.graphite);
    for(let bar=0;bar<15;bar++) box(0,44+bar*25,199,184,2.2,3,m.alloy);
    for(const fy of [92,212,332]) fan(0,fy,184,48,true);
    // Panel trasero (-z): extractor 120 mm, ventana I/O y 7 ranuras PCIe
    box(0,216,-197,204,400,5,m.alloy);
    fan(-18,332,-188,45,true);
    box(46,326,-197,44,126,7,m.dark);
    for(let s=0;s<7;s++) box(-20,136+s*15,-197,112,10,7,s%2?m.graphite:m.dark);
    for(const y of [28,412]) screw(-98,y,-198,2.5);
  }

  const builders={
    model1:motherboard,
    model2:router,
    model3:server,
    model4:cpuChip,
    model5:ramDdr5,
    model6:gpuTripleFan,
    model7:ssdNvme,
    model8:psuModular,
    model9:pcCaseAtx
  };
  window.TIQuest=window.TIQuest||{};
  window.TIQuest.inspectionBuilders=builders;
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
