// ---------- Μοντέλα κτιρίων (από φωτογραφίες αναφοράς) ----------
// Κάθε συνάρτηση επιστρέφει THREE.Group σε μέτρα, με +x = ανατολή, -z = βορράς, y = 0 στη στάθμη εδάφους.
function canvasTex(w,h,draw,rep=[1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);t.anisotropy=8;return t;}
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
const TEX={
  tiles:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#a8502f';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=20){const o=(y/16)%2?10:0;g.fillStyle=`hsl(${12+rnd()*10},${45+rnd()*15}%,${32+rnd()*14}%)`;g.beginPath();g.ellipse(x+o+10,y+9,10,9,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+o,y+14,20,2);}}),
  plaster:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ece8df';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${120+rnd()*60},${110+rnd()*50},${90+rnd()*40},${rnd()*0.08})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3);}}),
  stone:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9a8d76';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=22)for(let x=0;x<w;){const bw=26+rnd()*30;g.fillStyle=`hsl(${35+rnd()*10},${15+rnd()*12}%,${48+rnd()*16}%)`;g.fillRect(x+1,y+1,bw-2,20);x+=bw;}}),
  concrete:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b9b5ad';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){const v=140+rnd()*70;g.fillStyle=`rgba(${v},${v-4},${v-10},.35)`;g.fillRect(rnd()*w,rnd()*h,2,2);}}),
  bark:canvasTex(64,256,(g,w,h)=>{g.fillStyle='#6f6152';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=7){g.fillStyle=`rgba(40,30,20,${.3+rnd()*.3})`;g.fillRect(0,y,w,2);g.fillStyle=`rgba(200,190,170,${rnd()*.25})`;g.fillRect(0,y+3,w,2);}})
};
const M={
  wall:new THREE.MeshStandardMaterial({map:TEX.plaster,roughness:.92}),
  tile:new THREE.MeshStandardMaterial({map:TEX.tiles,roughness:.8}),
  dark:new THREE.MeshStandardMaterial({color:0x1c1a18,roughness:1}),
  wood:new THREE.MeshStandardMaterial({color:0x4a3626,roughness:.8}),
  stone:new THREE.MeshStandardMaterial({map:TEX.stone,roughness:.95}),
  conc:new THREE.MeshStandardMaterial({map:TEX.concrete,roughness:.95}),
  metal:new THREE.MeshStandardMaterial({color:0x8d9396,roughness:.5,metalness:.6}),
  white:new THREE.MeshStandardMaterial({color:0xf2f2ee,roughness:.6}),
  blue:new THREE.MeshStandardMaterial({color:0x0d5eaf,roughness:.6}),
  bark:new THREE.MeshStandardMaterial({map:TEX.bark,roughness:1}),
  frond:new THREE.MeshStandardMaterial({color:0x4f6b33,roughness:.85,side:THREE.DoubleSide}),
  skirt:new THREE.MeshStandardMaterial({color:0x8a7f6c,roughness:1,side:THREE.DoubleSide}),
  gravel:new THREE.MeshStandardMaterial({color:0xcfc6b3,roughness:1})
};
function mesh(geo,mat,x=0,y=0,z=0,parent){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(parent)parent.add(m);return m;}
function box(w,h,d,mat,x,y,z,p){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(w,d)/4,uv.getY(i)*h/4);return mesh(g,mat,x,y+h/2,z,p);}
function archGeo(w,h,depth=.25){const s=new THREE.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(-r,0);return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false});}
// άνοιγμα (σκούρο τόξο) πάνω σε τοίχο: face = διάνυσμα κάθετο στον τοίχο
function opening(p,w,h,x,y,z,rotY){const m=mesh(archGeo(w,h,.12),M.dark,x,y,z,p);m.rotation.y=rotY;m.castShadow=false;return m;}
// κεραμοσκεπής θόλος (μισός κύλινδρος) κατά μήκος του x
function vault(len,r,mat,x,y,z,rotY,p){const g=new THREE.CylinderGeometry(r,r,len,24,1,false,0,Math.PI);g.rotateZ(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*1.2,uv.getY(i)*len/2);const m=mesh(g,mat,x,y,z,p);m.rotation.y=rotY;
  const cap=new THREE.CircleGeometry(r,24,0,Math.PI);for(const s of[-1,1]){const c=mesh(cap,M.wall,0,0,0);c.rotation.y=Math.PI/2*s;c.position.x=s*len/2;m.add(c);}return m;}
function cross(h,mat,x,y,z,p){const g=new THREE.Group();box(.12,h,.12,mat,0,0,0,g);box(.6,.12,.12,mat,0,h*.68,0,g);g.position.set(x,y,z);p.add(g);return g;}

function buildChurch(){
  const g=new THREE.Group();
  // βάθρο
  box(19,0.5,13,M.conc,1,-0.3,0,g);
  // κύριο σώμα 14 × 9 × 5.5, άξονας δύση→ανατολή (+x)
  const L=14,W=9,H=5.5;
  box(L,H,W,M.wall,0,0,0,g);
  // σταυρικοί θόλοι
  vault(L+0.4,2.6,M.tile,0,H,0,0,g);
  vault(W+0.4,2.6,M.tile,0,H,0,Math.PI/2,g);
  // χαμηλές στέγες γωνιών
  for(const sx of[-1,1])for(const sz of[-1,1]){const r=box(L/2-2.6,0.35,W/2-2.6,M.tile,sx*(L/4+1.3),H,sz*(W/4+1.3),g);r.rotation.z=sx*0.04;}
  // τύμπανο τρούλου (οκταγωνικό) με παράθυρα
  const drumH=2.6,dr=2.2,dy=H+2.4;
  mesh(new THREE.CylinderGeometry(dr,dr,drumH,8),M.wall,0,dy+drumH/2,0,g);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.PI/8;const ox=Math.cos(a)*dr*0.93,oz=Math.sin(a)*dr*0.93;opening(g,.55,1.5,ox,dy+.5,oz,-a+Math.PI/2);}
  // κεραμοσκεπής τρούλος
  const dome=mesh(new THREE.SphereGeometry(dr+0.15,32,16,0,Math.PI*2,0,Math.PI/2),M.tile,0,dy+drumH,0,g);
  dome.material=M.tile; cross(1.4,M.metal,0,dy+drumH+dr+0.1,0,g);
  // κόγχη Ιερού (ανατολικά)
  mesh(new THREE.CylinderGeometry(2.4,2.4,4.6,24,1,false,0,Math.PI),M.wall,L/2,2.3,0,g).rotation.y=0;
  mesh(new THREE.SphereGeometry(2.5,24,12,0,Math.PI,0,Math.PI/2),M.tile,L/2,4.6,0,g);
  // είσοδος (δυτικά) και παράθυρα
  opening(g,1.6,3.0,-L/2-0.05,0,0,-Math.PI/2);
  for(const z of[-W/2-0.05,W/2+0.05])for(const x of[-4.2,4.2]){opening(g,.8,1.8,x,2.2,z,z<0?Math.PI:0);}
  for(const z of[-W/2-0.05,W/2+0.05])opening(g,1.4,2.6,0,1.6,z,z<0?Math.PI:0);
  // καμπαναριό: χωριστός τετράγωνος πύργος βορειοδυτικά
  const T=new THREE.Group(); T.position.set(-L/2-3.4,0,-W/2+1.6); g.add(T);
  const tw=3.4,th=13;
  box(tw,th,tw,M.wall,0,0,0,T);
  box(tw+0.4,0.3,tw+0.4,M.wall,0,th*0.55,0,T); box(tw+0.5,0.35,tw+0.5,M.wall,0,th,0,T);
  for(const [lvl,hh,ww] of [[th-4.3,3.4,1.5],[th*0.55-3.6,3.0,1.1]]){
    for(let s=0;s<4;s++){const a=s*Math.PI/2;opening(T,ww,hh,Math.sin(a)*(tw/2+0.02),lvl,Math.cos(a)*(tw/2+0.02),a);}
  }
  opening(T,1.0,2.2,0,0,tw/2+0.02,0);
  const cap=mesh(new THREE.ConeGeometry(tw*0.72,1.4,4),M.wall,0,th+1.05,0,T); cap.rotation.y=Math.PI/4;
  cross(1.6,M.metal,0,th+1.7,0,T);
  return g;
}

function buildGate(){
  const g=new THREE.Group();
  const span=7.2, ph=4.6;
  for(const s of[-1,1]){
    box(0.6,ph,0.6,M.conc,s*span/2,0,0,g);
    // εθνόσημο (λευκός σταυρός σε μπλε ασπίδα)
    const sh=new THREE.Group(); sh.position.set(s*span/2,ph-1.4,0.31); g.add(sh);
    mesh(new THREE.PlaneGeometry(.5,.62),M.blue,0,0,0,sh); mesh(new THREE.PlaneGeometry(.09,.5),M.white,0,0,.005,sh); mesh(new THREE.PlaneGeometry(.4,.09),M.white,0,.05,.005,sh);
  }
  // πρέκι με προεξοχή
  box(span+4.2,0.35,1.4,M.conc,0,ph,0,g); box(span+3.6,0.25,1.0,M.conc,0,ph-0.25,0,g);
  // δίφυλλη μεταλλική πόρτα (κάγκελα), ανοιχτή προς τα μέσα
  for(const s of[-1,1]){const leaf=new THREE.Group();leaf.position.set(s*(span/2-0.3),0,0);g.add(leaf);
    const lw=span/2-0.35; box(lw,0.06,0.06,M.metal,-s*lw/2,0.15,0,leaf); box(lw,0.06,0.06,M.metal,-s*lw/2,1.75,0,leaf);
    for(let k=0;k<=12;k++)box(0.035,1.65,0.035,M.metal,-s*k*lw/12,0.15,0,leaf);
    leaf.rotation.y=s*1.15;}
  // φυλάκιο αριστερά (από έξω)
  const gh=new THREE.Group(); gh.position.set(-span/2-4.2,0,1.2); g.add(gh);
  box(3.0,2.6,2.8,M.conc,0,0,0,gh); box(3.5,0.18,3.3,M.conc,0,2.6,0,gh);
  box(1.0,0.7,0.05,M.dark,0,1.3,1.41,gh); box(0.05,0.7,1.0,M.dark,1.51,1.3,0,gh);
  // ασφαλτόδρομος εισόδου
  const road=mesh(new THREE.PlaneGeometry(6,30),M.gravel,0,0.06,-12,g); road.rotation.x=-Math.PI/2; road.castShadow=false;
  return g;
}

function buildPalm(h){
  const g=new THREE.Group();
  const trunk=mesh(new THREE.CylinderGeometry(0.28,0.42,h,10,6),M.bark,0,h/2,0,g);
  // ασβέστωμα βάσης όπως στις φωτογραφίες της εποχής
  mesh(new THREE.CylinderGeometry(0.43,0.45,1.2,10),M.white,0,0.6,0,g);
  // βεντάλιες (Washingtonia)
  const fan=new THREE.CircleGeometry(1.5,12,-0.9,1.8);
  for(let k=0;k<16;k++){const f=new THREE.Mesh(fan,M.frond);f.castShadow=true;const a=k/16*Math.PI*2,tilt=0.2+((k*7)%5)*0.18;
    f.position.set(Math.cos(a)*0.4,h+0.1,Math.sin(a)*0.4);f.rotation.set(0,-a,0);f.rotateZ(-tilt);f.rotateY(Math.PI/2);f.translateX(0);g.add(f);}
  // ξερή «φούστα» κάτω από την κορυφή
  mesh(new THREE.CylinderGeometry(0.55,0.75,1.6,10,1,true),M.skirt,0,h-0.7,0,g);
  return g;
}
function buildPalmAlley(len,gap,width){
  const g=new THREE.Group();
  const road=mesh(new THREE.PlaneGeometry(width-1.5,len),M.gravel,0,0.05,-len/2,g); road.rotation.x=-Math.PI/2; road.castShadow=false;
  let k=0;for(let z=-4;z>-len;z-=gap)for(const s of[-1,1]){const p=buildPalm(10+((k++*37)%7));p.position.set(s*width/2,0,z);p.rotation.y=k;g.add(p);}
  return g;
}

function buildSentry(){
  const g=new THREE.Group();
  box(2.4,2.5,2.4,M.stone,0,0,0,g);
  for(let s=0;s<4;s++){const a=s*Math.PI/2;box(0.9,0.3,0.06,M.dark,Math.sin(a)*1.22,1.6,Math.cos(a)*1.22,g).rotation.y=a;}
  box(2.7,0.15,2.7,M.conc,0,2.5,0,g);
  const roof=mesh(new THREE.ConeGeometry(2.1,1.3,4),M.tile,0,3.3,0,g); roof.rotation.y=Math.PI/4;
  return g;
}
