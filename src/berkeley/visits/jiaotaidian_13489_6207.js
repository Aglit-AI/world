// map-ref: jiaotaidian · 交泰殿 · Palace Museum 236467, south viewing rail
// https://www.dpm.org.cn/explore/building/236467.html
// https://img.dpm.org.cn/Uploads/Picture/dc/1620[1024].jpg
// https://img.dpm.org.cn/Uploads/pdf/6176/T00118_00.pdf
// OSM via OFM 20261220_080001_pt 14/13489/6207. Match individual rings,
// never the dissolved feature ID. Dimensions relative to the live deck.
import {handmade} from '../handmade.js'
const id='jiaotaidian',name='Hall of Union · 交泰殿',yaw=.021,c=Math.cos(yaw),s=Math.sin(yaw)
const signs=[-1,1],red='#9c3026',wine='#642521',ink='#342522',blue='#1a425a',
  jade='#2d695f',gold='#dca94a',tile='#e39a26',sand='#cec2ab',dark='#343738'
const rim=[[1.94,11.29],[1.48,-10.69],[23.01,-11.15],[23.47,10.83]]
const body=[[4.23,8.54],[4.23,-7.95],[20.26,-8.4],[20.72,8.08]]
const flights=[
  [[-1.27,2.13],[-9.05,2.59],[-9.05,-2.45],[.11,-2.45],[.11,2.13]],
  [[26.21,.76],[24.84,.76],[24.84,-3.82],[33.54,-4.28],[33.54,.76]]
]
export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [u,v]=frame.position(39.919083,116.390500),cx=u+12.475,cz=v+.07
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(Z-cz)*c+(X-cx)*s]
  const sites=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim&&Math.abs(h.x-cx)<90&&Math.abs(h.z-cz)<95)sites.add(h)
  const matches=(r,points)=>r.length===points.length&&points.every(([a,b])=>
    r.some(([x,z])=>Math.hypot(x-u-a,z-v-b)<.63))
  function one(points,height,lift=0,hole=false){
    const hits=[...sites].filter(h=>Math.abs(h.height-height)<.1&&Math.abs((h.lift||0)-lift)<.1&&
      (hole?h.rim.slice(1).some(r=>matches(r,points)):h.rim.length===1&&matches(h.rim[0],points)))
    return hits.length===1?hits[0]:null
  }
  const shell=one(body,12),crown=one(rim,22,12),terrace=one(rim,3,0,true)
  const plinth=one(rim,3)
  const stairs=flights.map(r=>one(r,3))
  if(!terrace||terrace.campusArt||terrace.model||terrace.profile||[plinth,shell,crown,...stairs].some(h=>!h||h.campusArt||h.authored||h.protected||
    h.detailTier===1||h.edited||h.profile||h.model||h.colonnade||h.steps))return
  const datum=terrace.anchor||terrace,anchor={x:datum.x,z:datum.z}
  const base={...handmade,anchor,unknown:false,pitched:false,shape:'flat',publicEntrances:[],east:null,fittings:null}
  // Retain the positive 473 m² insert matching the negative hole in
  // the shared terrace. Leave its outer ring and neighboring halls alone.
  const floor=terrace.height
  Object.assign(plinth,base,{height:floor,colour:sand,tile:'#988f82',
    campusArt:{wall(){},roof(){},blockedAt(){return false},splitContact(){return true}}})
  Object.assign(shell,base,{name,lift:floor,height:floor+6.34,colour:red,tile:ink,
    campusArt:hall(world,local,cx,cz)})
  Object.assign(crown,base,{lift:floor+6.34,height:floor+6.66,colour:wine,tile:wine,
    campusArt:{wall(){},splitContact(){return true},blockedAt(){return false},
      roof(b,y,{tri}){
        const height=(x,z)=>{
          const d=Math.max(Math.abs(x)/10.765,Math.abs(z)/10.99)
          const k=Math.min(Math.abs(x)/10.765,Math.abs(z)/10.99)
          return y+.055+5.24*Math.pow(Math.max(0,1-d),1.57)+.82*k**5
        }
        const pt=(x,z,h=0)=>{const [a,b]=world(x,z);return [a,height(x,z)+h,b]}
        const strip=(a,b,d,e,t)=>{tri(a,b,d,t,true);tri(a,d,e,t,true)}
        for(let f=0;f<4;f++){
          const at=(r,t,h=0)=>{
            const [x,z]=[[t,1],[1,-t],[-t,-1],[-1,t]][f]
            return pt(x*r*10.765,z*r*10.99,h)
          }
          for(let j=0;j<12;j++){
            const a=j/12,b=(j+1)/12
            for(let n=-12;n<12;n++){
              const l=n/12,r=(n+1)/12
              strip(at(a,l),at(b,l),at(b,r),at(a,r),j%2?tile:'#e7a633')
            }
            strip(at(a,.974,.035),at(b,.974,.035),at(b,1,.21),at(a,1,.21),gold)
            strip(at(a,1,.21),at(b,1,.21),at(b,1),at(a,1),'#a7611a')
          }
          // Rolled channels stop beneath the apex. Each segment follows
          // the same curved surface as the roof contact.
          for(let n=-38;n<=38;n++){
            const x=n/39
            for(let j=Math.max(1,Math.floor(Math.abs(x)*11));j<12;j++){
              const a=j/12,r=(j+1)/12
              if(Math.abs(x)+.004>a)continue
              strip(at(a,(x-.004)/a,.054),at(r,(x-.004)/r,.054),
                at(r,(x+.004)/r,.054),at(a,(x+.004)/a,.054),'#f8bd4f')
            }
            const l=(n-.5)/39,r=(n+.5)/39
            const toe=t=>{const [x,,z]=at(1,t);return [x,y-.305,z]}
            strip(at(1,l),toe(l),toe(r),at(1,r),n%2?wine:'#9a4d25')
          }
        }
        return {clipped:true,contactBounds:{underside:y-.32,top:y+5.30},
          height:(X,Z)=>height(...local(X,Z))}
      }}})
  stairs.forEach((h,k)=>{
    const side=signs[k],x0=k?33.54:-9.05,x1=k?24.84:.11
    const z0=k?-1.76:.07,z1=k?-1.53:-.16
    Object.assign(h,base,{colour:sand,part:'base',campusArt:{wall(){},roof(){},
      splitContact(){return true},blockedAt(){return false}},
      steps:{flight(b,{box,ground}){
        const foot=ground(u+x0,v+z0),rise=b.eave-foot,count=Math.max(1,Math.ceil(rise/.18))
        const t=Math.atan2(z1-z0,x1-x0),step=Math.hypot(x1-x0,z1-z0)/count
        for(let n=0;n<count;n++){
          const a=(n+.5)/count,x=u+x0+(x1-x0)*a,z=v+z0+(z1-z0)*a
          const y=foot+rise*(n+1)/count
          box(x,(foot-.38+y)/2,z,step+.004,y-foot+.38,4.59,-t,'#a89b89')
          box(x,y-.028,z,step+.022,.056,4.55,-t,sand)
          for(const d of signs)box(x-d*Math.sin(t)*2.14,y+.075,z+d*Math.cos(t)*2.14,
            step+.008,.28,.28,-t,'#dcd3bf')
        }
        return (x,z)=>foot+rise*Math.max(0,Math.min(1,side*(u+x0-x)/Math.abs(x1-x0)))
      }}})
  })
}

function hall(world,local,cx,cz){
  // South faces local +Z. No public room, opening trigger or seat.
  return {id,wall(){},roof(){},blockedAt(X,Z){
    const [x,z]=local(X,Z)
    return Math.abs(x)<8.23&&Math.abs(z)<8.28||
      Math.abs(x)<3.35&&z>=8.28&&z<9.08||
      Math.abs(z)<3.35&&x<=-8.23&&x> -9.08
  },
  interior(b,{store,solid,offset}){
    if(!store)return
    const hit=(x,z,w,d,l,h,type)=>{
      const [X,Z]=world(x,z)
      store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,offset.y+b.base+l,
        offset.y+b.base+h,type,{noGrip:true}))
    }
    hit(0,8.68,6.68,.77,0,1.18,'wall')
    hit(-8.68,0,.77,6.68,0,1.18,'wall')
    hit(0,0,1.1,1.1,11.89,13.64,'roof')
  },
  drawElevation(b,{i,box,parent,T}){
    if(i)return true
    const Y=b.base,vertices=[],colors=[],pigment=new T.Color()
    const root=new T.Group()
    root.position.set(cx,Y,cz);root.rotation.y=yaw
    const B=(x,z,w,d,l,h,t,a=0)=>{
      const [X,Z]=world(x,z)
      box(X,Y+(h+l)/2,Z,w,h-l,d,yaw+a,t)
    }
    function add(g,x,h,z,t,ax=0,ay=0,az=0){
      pigment.set(t)
      g.rotateZ(az);g.rotateX(ax);g.rotateY(ay);g.translate(x,h,z)
      const p=g.attributes.position
      for(let n=0;n<(g.index?.count??p.count);n++){
        const k=g.index?g.index.getX(n):n
        vertices.push(p.getX(k),p.getY(k),p.getZ(k))
        colors.push(pigment.r,pigment.g,pigment.b)
      }
      g.dispose()
    }
    const drum=(x,z,l,h,r,R,t,N=12)=>add(new T.CylinderGeometry(R,r,h-l,N),x,(l+h)/2,z,t)
    const ball=(x,z,h,r,t)=>add(new T.SphereGeometry(r,16,9),x,h,z,t)
    function panel(x,z,h,w,d,paint){
      const board=document.createElement('canvas')
      board.width=384;board.height=512
      paint(board.getContext('2d'))
      const map=new T.CanvasTexture(board)
      map.colorSpace=T.SRGBColorSpace
      const m=new T.MeshBasicMaterial({map})
      const p=new T.Mesh(new T.PlaneGeometry(w,d),m)
      p.position.set(x,h,z);root.add(p)
      m.addEventListener('dispose',()=>map.dispose())
    }
    B(0,0,16.22,16.28,0,.1,dark)
    for(let i=-7;i<=7;i++){
      B(i,0,.015,16,.1,.105,'#625f57')
      B(0,i,16,.015,.1,.105,'#625f57')
    }
    for(let f=0;f<4;f++){
      const a=f*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
      const P=(x,z)=>[C*x+S*z,C*z-S*x]
      const F=(x,z,w,d,l,h,t)=>B(...P(x,z),w,d,l,h,t,a)
      // Four leaves in each central bay. Open lattice permits views
      // through the static leaves. No continuous opacity behind it.
      function grille(x,w,l,h,diamond){
        for(const k of signs)F(x+k*(w/2-.05),8.08,.1,.19,l,h,red)
        for(const y of [l,h-.095])F(x,8.08,w,.2,y,y+.095,wine)
        for(let n=1;n<=5;n++)F(x+(n-3)*(w-.1)/6,8.08,.032,.055,l,h,red)
        for(let n=1;n<8;n++)F(x,8.08,w,.065,l+(h-l)*n/8,l+(h-l)*n/8+.039,red)
        if(diamond)for(let j=0;j<6;j++)for(const k of signs){
          const u=(w-.2)/2,v=(h-l)/6
          add(new T.BoxGeometry(.031,Math.hypot(2*u,v),.043),P(x,8.134)[0],l+v*(j+.5),
            P(x,8.134)[1],wine,0,a,k*Math.atan2(2*u,v))
        }
      }
      for(const k of signs){
        const x=k*5.55
        F(x,8.03,5.02,.32,0,1.23,'#b5a08b')
        if(f)F(x,8.03,5.02,.32,1.23,4.56,red)
        else{
          F(x,8.13,5.05,.32,1.21,1.36,wine)
          for(let j=-2;j<=2;j++)grille(x+j*.97,.97,1.36,4.56,Math.abs(j)===2)
        }
        for(const t of [.75,2.25]){
          const u=k*t
          F(u,8.08,1.5,.16,0,1.42,red)
          for(const y of [.18,1.23])F(u,8.18,1.39,.06,y,y+.1,gold)
          F(u,8.18,1.24,.06,.38,1.19,wine)
          for(const y of [.7,.88])F(u,8.22,1.05,.04,y,y+.064,gold)
          grille(u,1.5,1.42,4.56,true)
        }
        drum(...P(k*3.035,8.02),0,4.65,.202,.202,red)
      }
      drum(...P(8.02,8.02),0,.23,.32,.32,sand)
      drum(...P(8.02,8.02),.23,6.34,.264,.25,red)
      for(const [l,h,t] of [[4.56,4.76,wine],[4.76,5.34,blue],[5.34,5.43,gold],
        [5.43,5.81,jade],[5.81,6.34,wine]])F(0,8.03,16.32,.55,l,h,t)
      for(let j=-4;j<=4;j++){
        F(j*1.78,8.33,1.55,.055,4.86,5.23,jade)
        F(j*1.78,8.37,1.26,.055,4.98,5.08,gold)
        for(let n=0;n<4;n++)F(j*1.78,8.4+n*.35,.41+n*.165,.77,
          5.48+n*.2,5.7+n*.2,[blue,jade,wine,blue][n])
      }
      for(let j=-37;j<=37;j++){
        F(j*.278,10.02,.124,1.64,6.22,6.35,wine)
        F(j*.278,10.85,.137,.12,6.21,6.35,j%2?jade:blue)
      }
      F(0,10.73,21.42,.2,6.33,6.66,wine)
      if(f===0||f===3){
        for(let n=-18;n<=18;n++)F(n*.182,9,.034,.044,.08,1.13,dark)
        for(let n=-3;n<=3;n++)F(n*1.09,9,.09,.1,0,1.18,dark)
        for(const h of [.15,.91,1.08])F(0,9,6.65,.095,h,h+.065,dark)
        for(const k of signs)F(k*3.29,8.68,.075,.65,1.08,1.15,dark)
      }
    }
    B(0,8.73,1.58,.74,4.45,6.32,wine)
    panel(0,9.11,5.37,1.32,1.57,g=>{
      g.fillStyle='#173977';g.fillRect(0,0,384,512)
      g.fillStyle='#edc365';g.textAlign='center';g.font='bold 128px serif'
      for(let j=0;j<3;j++)g.fillText('交泰殿'[j],106,149+152*j)
      // Silhouette of the right-hand vertical script from s5e9979138a919.
      g.strokeStyle=g.fillStyle;g.lineWidth=13;g.lineCap='round'
      g.stroke(new Path2D('M252 63 Q307 18 290 80 V182 Q297 209 266 196 Q244 173 310 169 M247 89 L290 58 M255 123 Q216 145 290 146 M255 245 Q315 200 285 264 L245 298 L285 288 Q323 326 275 330 M244 371 L285 349 V437 L335 464 M256 394 L285 380'))
    })
    for(const k of signs)for(const j of signs){
      for(let n=0;n<=5;n++){
        const r=1-n*.028,x=k*10.765*r,z=j*10.99*r
        const h=6.715+5.24*(1-r)**1.57+.82*r**5+.16
        drum(x,z,h-.17,h+(n ? .13 : .34),n ? .087 : .135,.064,gold,8)
        ball(x,z,h+(n ? .13 : .34),n ? .087 : .124,tile)
      }
    }
    drum(0,0,11.88,12.25,.66,.42,'#ac6b19',20)
    drum(0,0,12.25,12.62,.42,.29,gold,20)
    ball(0,0,13.085,.555,gold)
    // Central coffer, pearl, columns and woven carpet.
    B(0,0,21.5,21.94,6.31,6.36,ink)
    for(let n=-7;n<=7;n++){
      B(n,0,.07,16,6.18,6.31,jade)
      B(0,n,16,.07,6.18,6.31,blue)
    }
    for(const k of signs)for(const z of [-2.82,3.3]){
      const x=k*3.13
      drum(x,z,.1,.28,.39,.36,dark)
      drum(x,z,.28,6.3,.315,.29,red,16)
      drum(x,z,5.8,6.02,.36,.4,gold)
    }
    for(let j=0;j<4;j++){
      const r=2.72-j*.49,h=5.71+j*.13
      add(new T.TorusGeometry(r,.108,5,8),0,h,0,j%2?gold:'#a37e37',Math.PI/2)
    }
    for(let n=0;n<8;n++){
      const a=Math.PI*n/4
      for(let j=0;j<4;j++){
        const r=2.72-j*.49
        drum(r*Math.cos(a),r*Math.sin(a),5.71+j*.13,6.32,.062,.062,gold,6)
      }
    }
    drum(0,0,5.56,6.31,.14,.28,gold)
    ball(0,0,5.4,.26,'#b79959')
    B(0,.42,5.32,5.8,.1,.24,sand)
    B(0,.42,5.12,5.6,.24,.27,'#686962')
    B(0,.42,4.78,5.26,.27,.28,'#817961')
    // Inscription panel. Render its frame, not an invented transcription.
    B(0,-2.89,5.96,.27,.1,6.3,red)
    B(0,-2.73,5.35,.07,.8,3.74,gold)
    B(0,-2.68,5.22,.05,.89,3.65,'#c4a879')
    B(0,-2.7,5.34,.12,3.92,5.54,'#a76830')
    B(0,-2.58,2.45,.19,3.83,4.99,wine)
    panel(0,-2.47,4.41,2.25,.99,g=>{
      g.fillStyle='#d5b46f';g.fillRect(0,0,384,512)
      g.strokeStyle='#733e26';g.lineWidth=9;g.strokeRect(14,26,356,460)
      g.scale(1,2.2);g.fillStyle=ink;g.font='bold 151px serif'
      g.fillText('為無',41,167)
    })
    const silk='#e1b64a'
    for(const k of signs)for(const d of signs)drum(.64*k,-.71+.38*d,.28,.8,.08,.063,ink)
    B(0,-.71,1.68,1.11,.72,.89,ink)
    B(0,-.71,1.72,1.15,.89,.95,gold)
    B(0,-.69,1.36,.91,.95,1.1,silk)
    B(0,-1.19,1.45,.16,.95,1.91,ink)
    B(0,-1.04,1.17,.22,1.1,1.84,silk)
    for(const k of signs){
      B(k*.746,-.71,.12,.86,.95,1.36,ink)
      B(k*.746,-.71,.16,.87,1.36,1.42,gold)
    }
    B(0,.22,1.04,.49,.28,.49,ink)
    // Twenty-five historical positions. The museum views differ in
    // coverings. Retain five behind the seat and ten on either flank.
    function caseAt(x,z,show){
      B(x,z,.81,.79,Math.abs(x)<2.6 ? .28:.1,.96,'#bc9656')
      B(x,z,.83,.81,.96,1.04,gold)
      const t=show?red:silk
      B(x,z,.745,.71,1.04,1.54,t)
      B(x,z,.752,.72,1.51,1.57,gold)
      B(x,z,.665,.65,1.57,1.78,t)
      B(x,z,.564,.56,1.78,1.86,t)
      drum(x,z,1.86,1.96,.066,.04,gold)
    }
    for(let n=-2;n<=2;n++)caseAt(n*.94,-2.02,false)
    for(const k of signs){
      for(let n=0;n<5;n++){
        caseAt(k*3.63,-1.76+n*1.03,n===4)
        caseAt(k*5.94,-2.27-n*.94,false)
      }
      const x=k*3.84,z=3.98
      for(const [l,h,r,R,t] of [[.1,.25,.36,.34,wine],[.25,.53,.24,.3,blue],
        [.53,.94,.31,.49,'#497785'],[.94,1,.51,.5,gold],[1,1.26,.47,.13,blue],
        [1.26,1.41,.1,.05,gold]])drum(x,z,l,h,r,R,t)
      for(const j of [0,1]){
        const x=k*(1.29+j*.52),z=.4+j*1.45
        for(const d of signs)B(x+d*.163,z,.064,.32,.28,.69,red)
        B(x,z,.51,.44,.69,.77,red)
        B(x,z,.53,.46,.77,.81,gold)
        drum(x,z,.81,1.04,.108,.145,ink)
      }
    }
    // West striking clock, dark lacquer and gilt bands. Dial faces south. East pavilion holds cascading copper vessels.
    const x=-5.94,z=.18
    B(x,z,2.19,1.87,.1,5.33,ink)
    for(const h of [.31,2.39,2.64,4.81,5.25])B(x,z,2.43,2.07,h,h+.087,gold)
    B(x,z,2.46,2.15,5.33,5.51,wine)
    B(x,z,2.25,1.92,5.51,5.67,gold)
    for(const k of signs)for(const j of [-1,1])
      drum(x+k*.975,z+j*.96,.3,5.27,.076,.076,'#a87e38')
    for(const [r,t,w] of [[.839,gold,1.02],[.763,dark,1.08]])
      add(new T.CylinderGeometry(r,r,.079,32),x,3.72,z+w,t,Math.PI/2)
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6
      add(new T.BoxGeometry(.043,.14,.044),x+.616*Math.sin(a),3.72+.616*Math.cos(a),z+1.14,gold,0,0,-a)
    }
    add(new T.BoxGeometry(.046,.56,.05),x,4,z+1.17,gold)
    add(new T.BoxGeometry(.46,.058,.05),x+.23,3.72,z+1.17,gold)
    B(-x,z,2.38,2.13,.1,1.26,wine)
    B(-x,z,2.53,2.21,1.26,1.39,jade)
    for(const k of signs)for(const j of signs){
      drum(-x+k*1.05,z+j*.91,1.39,4.26,.085,.085,red)
      for(let d=0;d<2;d++)drum(-x+k*.93,z+j*.74,4.24+d*.68,4.81+d*.68,.082,.081,jade)
    }
    for(let j=0;j<3;j++){
      const h=4.14+j*.68
      B(-x,z,2.99-.26*j,2.72-.22*j,h,h+.114,blue)
      B(-x,z,2.71-.26*j,2.48-.22*j,h+.114,h+.231,'#957242')
      const l=1.39+j*.78
      drum(-x,z+.38-j*.26,l,l+.72,.46,.58,'#936747',4)
      drum(-x,z+.38-j*.26,l+.72,l+.78,.6,.6,gold,4)
    }
    B(-x,z+1.53,1.6,1.03,.1,.51,sand)
    drum(-x,z+1.53,.51,1.06,.33,.41,'#a6794a',8)
    for(let j=0;j<2;j++)B(-x,z,1.72-j*.17,1.52,4.36+j*.68,4.84+j*.68,wine)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.76})))
    parent.add(root)
    return true
  }}
}
