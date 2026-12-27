// 826 Valencia, Woodland Creature Outfitters, 1310 Fourth Street.
// OSM contributors via OpenFreeMap 20261220_080001_pt 14/2621/6332.
// Multipart feature 78145350, west parcel 8711021, 22 m mapped height.
// East edge (3400,3865) to (3408,3991), return from (3394,3865).
// https://data.sfgov.org/resource/3mea-di5p.json?address=1310%2004TH%20ST
// https://www.826valencia.org/ (Mission Bay storefront and address)
// https://www.826valencia.org/wp-content/uploads/2024/08/Mission-Bay-by_Celso_Rojas_04.jpg
// https://www.826valencia.org/wp-content/uploads/2019/02/IMG_20190219_170404.jpg
// Interior views inform the full-height glass, dark grid and branching wood.
// Door at the address projection. Shop limits, upper facade, colours and
// street furniture are estimates. No change to the footprint or collision.
const id='sf-1310-fourth-woodland'
const metal='#28383d', sand='#d7ccbc', oak='#bd8850', light='#ffe0a1'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const start=frame.position(37.771694265,-122.391428947)
  const end=frame.position(37.771159979,-122.391386032)
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||b.part||b.lift||b.residence)continue
    for(let n=0;n<ring.length;n++){
      const p=ring[n],q=ring[(n+1)%ring.length]
      const reverse=near(p,end)&&near(q,start)
      if(!reverse&&!(near(p,start)&&near(q,end)))continue
      if(b.campusArt||b.authored||b.model||b.profile||b.art)return
      b.campusArt={id,streetEdges:new Set([n]),faces:new Map([[n,{reverse}]]),wall:woodland}
      return
    }
  }
}

function woodland(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,quad,base,l}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const top=k.wall-base
  if(top<4.5)return
  // Along the street to the south, out towards the east.
  const at=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx]
  function bar(s,y,d,w,h,t,c){box(...at(s,y,d),w,h,t,yaw,c)}
  function panel(a,r,y,h,d,c){
    quad(at(a,y+h,d),at(r,y+h,d),at(r,y,d),at(a,y,d),c)
  }

  // A narrow sidelight, paired doors and three broad display windows.
  bar(5.4,2.03,.07,10.8,4.06,.16,metal)
  for(const [a,r] of [[.15,1.32],[1.43,2.39],[2.48,3.44],[3.57,5.85],[5.96,8.22],[8.33,10.65]]){
    const door=a>1.4&&r<3.5
    panel(a,r,.16,2.64,.16,door?'#36545a':'#466669')
    panel(a,r,2.91,.98,.16,'#849da1')
    if(door){
      bar(a<2? r-.13:a+.13,1.12,.23,.045,.72,.09,light)
      bar((a+r)/2,.2,.18,r-a,.18,.05,'#86928f')
    }else bar((a+r)/2,.39,.19,r-a,.44,.08,oak)
  }
  // Layered silhouettes seen through the glass. Keep limbs behind mullions.
  for(const [s,h] of [[4.64,2.06],[7.15,2.32],[9.26,1.85]]){
    for(const side of [-1,1]){
      const limb=(w,y)=>at(s+side*w,y,.174)
      quad(limb(.03,h-.55),limb(.03,h-.28),limb(.87,h+.37),limb(.64,h+.04),oak)
      bar(s+side*.68,h+.33,.185,.17,.12,.035,light)
    }
    bar(s,(h+.62)/2,.185,.18,h-.62,.04,oak)
    bar(s,2.27,.2,.06,1.06,.04,'#ced9cf')
  }
  bar(5.4,3.97,.24,10.82,.21,.49,sand)
  bar(2.43,3.05,.69,3.9,.11,1.39,metal)
  for(const s of [.78,4.08])bar(s,3.2,.49,.055,.27,.87,oak)
  bar(2.43,2.98,1.31,3.63,.045,.055,light)

  // Continue the retail plinth to the mapped jog without inventing tenants.
  const pitch=(l-10.8)/8
  for(let n=0;n<8;n++){
    const s=10.8+n*pitch
    bar(s,2,.17,.36,4,.35,sand)
    for(let j=0;j<3;j++){
      const a=s+.2+j*(pitch-.4)/3
      panel(a,a+(pitch-.4)/3-.08,.29,3.35,.08,j===1?'#485c66':'#587079')
    }
    bar(s+pitch/2,2.92,.12,pitch-.36,.11,.14,metal)
  }
  bar(l/2,4.14,.17,l,.28,.39,sand)
  const rise=(top-4.3)/5
  if(rise>1.8){
    const bay=l/14
    for(let n=0;n<14;n++){
      const s=(n+.5)*bay
      const deep=n===2||n===3||n===9||n===10
      const d=deep ? .42 : .1
      bar(s,(top+4.3)/2,d/2,bay-.025,top-4.3,d,deep?'#977056':'#ded9cc')
      for(let row=0;row<5;row++){
        const y=4.3+rise*(row+.22)
        panel(s-1.31,s+1.31,y,rise*.63,d+.014,metal)
        panel(s-1.22,s+.36,y+.09,rise*.63-.18,d+.027,(row+n)%4?'#526976':'#879ba1')
        panel(s+.44,s+1.22,y+.09,rise*.63-.18,d+.027,'#405865')
        bar(s,y,d+.09,2.76,.1,.23,sand)
      }
    }
    bar(l/2,top-.06,.27,l,.18,.62,metal)
  }
  // Slatted seat with two end planters, clear of the door swing.
  for(const s of [6.2,8.05])bar(s,.21,1.04,.13,.42,.49,metal)
  for(let n=0;n<4;n++)bar(7.125,.45,.82+n*.145,2.23,.08,.12,oak)
  for(const s of [5.47,8.79]){
    bar(s,.26,1.04,.73,.52,.66,'#735743')
    bar(s,.54,1.04,.78,.065,.71,metal)
    for(const offset of [-.2,0,.2])
      bar(s+offset,.71,1.04,.23,offset ? .33 : .58,.43,offset?'#657e5d':'#94a76c')
  }
}
