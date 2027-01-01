// Dana Street. OSM contributors (ODbL), Street View and Esri aerial.
// Heights, side openings, rear detailing and planting sizes inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,height] of [
    [672832534,-8445,-21435,-9274,-21254,9.9],
    [672832535,-9828,-20930,-10652,-20782,7.25],
    [672832529,-11071,-20644,-11977,-20481,7.55]
  ]){
    const [x,z]=pos(a,b),[u,v]=pos(c,d),W=Math.hypot(u-x,v-z)
    const C=(u-x)/W,S=(v-z)/W
    // South along the front, west into the lot.
    const local=([p,q])=>[(p-x)*C+(q-z)*S,(q-z)*C-(p-x)*S]
    const matches=[...new Set(cells.flatMap(t=>t.houses))].filter(h=>
      h.rim?.length===1&&[0,W].every(m=>h.rim[0].some(p=>{
        const [s,t]=local(p)
        return Math.hypot(s-m,t)<.65
      })))
    if(matches.length!==1)continue
    const h=matches[0],cell=cells.find(t=>t.houses.includes(h))
    if(!h.unknown||h.levels||preserved(h)||h.doors?.length||
      (h.id!=null&&String(h.id)!==String(way))||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      'authored model campusArt draw claimed owner reserved hidden part plan edited planOnly colonnade mappedCanopy mappedPost reconstruction profile surveyHeight tiered lift roofHeight shape entryId reviewedShell residence entry arrivalDoor'.split(' ').some(k=>h[k]))continue
    const ring=h.rim[0].map(local),D=Math.max(...ring.map(p=>p[1]))
    const apt=way===672832534,sage=way===672832535
    const fence=sage?-2.2:-2.65,door=apt?1.45:sage?2.6:3.2
    function blockedAt(X,Z){
      const [m,n]=local([X,Z])
      if(!apt&&m>0&&m<W&&Math.abs(n-fence)<.13)return true
      return ring.some(([p,q],k)=>{
        const [r,s]=ring[(k+1)%ring.length],dx=r-p,dz=s-q
        if(apt?Math.abs(m-door)<.79&&Math.abs(n)<.8:
          Math.abs(m-(sage?0:W))<.8&&Math.abs(n-door)<.73)return false
        const t=Math.max(0,Math.min(1,((m-p)*dx+(n-q)*dz)/(dx*dx+dz*dz||1)))
        return Math.hypot(m-p-t*dx,n-q-t*dz)<.14
      })
    }
    function draw(B,{box,quad,signs}){
      const H=B.eave-B.base,angle=-Math.atan2(S,C)
      const pt=(m,n,y)=>[x+C*m-S*n,B.base+y,z+S*m+C*n]
      const block=(m,n,y,w,l,r,col,turn=0)=>box(...pt(m,n,y),w,r,l,angle+turn,col)
      const wall=apt?'#e1d9c9':sage?'#909782':'#c4baa6'
      const trim=apt||sage?'#f1ead8':'#473936',roof='#504f50',glass='#405061'
      const lip=apt?'#8c4936':sage?'#914e40':'#625349'
      function pane(m,n,y,w,turn=0){
        block(m,n,y,w+.14,.13,1.6,trim,turn)
        block(m,n,y,w,.16,1.43,glass,turn)
        block(m,n,y+.07,w,.18,.045,trim,turn)
        if(w>1.1)block(m,n,y,.05,.19,1.45,trim,turn)
      }
      const floors=apt?3:2
      for(let k=0;k<ring.length;k++){
        const [p,q]=ring[k],[r,s]=ring[(k+1)%ring.length]
        const L=Math.hypot(r-p,s-q)
        if(L<.05)continue
        const A=-Math.atan2(s-q,r-p),front=Math.max(Math.abs(q),Math.abs(s))<.7
        const entry=apt?front:Math.abs((p+r)/2-(sage?0:W))<.65&&Math.min(q,s)<door&&Math.max(q,s)>door
        const along=(t,y,w,l,h,col)=>block(p+(r-p)*t/L,q+(s-q)*t/L,y,w,l,h,col,A)
        const center=entry?Math.abs((apt?p:q)-door):0
        if(entry){
          const gap=apt ? .85:.76
          for(const [lo,hi] of [[0,center-gap],[center+gap,L]])
            if(hi>lo)along((lo+hi)/2,H/2,(hi-lo),.18,H,wall)
          for(let t=0;t<16;t++){
            const top=2.2+(apt ? .85*Math.sqrt(1-((t-7.5)/8)**2):0)
            along(center+gap*(t-7.5)/8,(H+top)/2,gap/8+.004,.18,H-top,wall)
            along(center+gap*(t-7.5)/8,top+.06,gap/8,.25,.12,trim)
          }
        }else along(L/2,H/2,L+.05,.18,H,wall)
        along(L/2,H-.12,L+.25,.4,.22,lip)
        if(!front)for(let row=0;row<floors;row++)for(let t=1.6;t<L-1;t+=3.15){
          if(row===floors-1&&entry&&Math.abs(t-center)<1.6)continue
          pane(p+(r-p)*t/L,q+(s-q)*t/L,H-1.65-row*3.05,1.04,A)
        }
      }
      for(let row=0;row<floors;row++){
        const y=H-1.65-row*3.05
        for(const f of apt?[.14,.46,.78]:sage?[.09,.22,.37,.76,.9]:[.15,.29,.64,.84]){
          if(apt&&row===2&&f<.2||!apt&&!sage&&row===0&&f===.64)continue
          const bay=f<.4||f>.73
          if(bay)block(f*W,-.22,y,Math.min(1.55,W*.15),.48,apt&&f<.2&&row===1?1.86:2.94,wall)
          pane(f*W,bay?-.48:-.12,y,apt?1.32:sage ? .81:1.05)
        }
      }
      function hip(m,n,w,l,y,rise){
        const face=(a,b,c,d)=>quad(pt(...a),pt(...b),pt(...c),pt(...d),roof)
        const r=Math.max(0,(l-w)/2)
        for(const s of [-1,1]){
          const peak=[m,n+s*r,y+rise]
          face([m-w/2,n+s*l/2,y],[m+w/2,n+s*l/2,y],peak,peak)
          face([m+s*w/2,n-l/2,y],[m+s*w/2,n+l/2,y],[m,n+r,y+rise],[m,n-r,y+rise])
        }
      }
      block(W/2,D/2,H-.06,W+.54,D+.65,.14,apt?'#bbb8ae':roof)
      if(apt){
        for(let t=0;t<3;t++)block(W/2,-.25+t*.17,H+.1*t,W+.7,.23,.14,lip)
        block(1.5,-.6,3.24,2.95,1.3,.18,'#493c37')
        for(const y of [3.55,6.6]){
          block(1.55,-.76,y,1.9,1.1,.11,'#343c47')
          block(1.55,-1.27,y+.89,1.9,.06,.06,'#343c47')
          for(let t=0;t<10;t++)block(.7+t*.19,-1.27,y+.45,.035,.04,.9,'#343c47')
        }
      }else{
        if(sage&&signs){
          const [a,plaque,c]=pt(W*.54,-.14,4.02)
          signs.push({name:'2414 DANA',engraved:true,plaque,projection:.04,letterHeight:.19,
            front:{a,c,nx:S,nz:-C,l:2.3}})
        }
        hip(W/2,D/2,W+1,D+1,H,3.15)
        block(W/2,1.72,H+.78,3.1,2.5,1.65,wall)
        hip(W/2,1.72,3.62,3.25,H+1.6,.64)
        for(const f of [-.64,.64])pane(W/2+f,.43,H+.79,1.04)
        for(let t=.09;t<W;t+=.18)block(t,fence,.76,.17,.09,1.52+.03*Math.cos(t*8),t%1<.5?'#604b40':'#534037')
        const side=sage?-1:W+1
        block(side,door/2-1,.025,1.62,door+4,.05,'#b4afa4')
        for(let t=0;t<4;t++)block(side,door-1.2+t*.31,.075*(t+1),1.48,.32,.15*(t+1),'#aaa398')
        // Street-facing planter and upright sword leaves at the shared fence.
        if(sage){
          const m=W-.86,n=fence+.59
          block(m,n,.28,1.16,.79,.56,'#674938')
          block(m,n,.57,1.04,.7,.05,'#403628')
          for(let k=0;k<23;k++){
            const theta=k*2.4,r=.38+.37*(k%5)/4
            const tip=pt(m+r*Math.cos(theta),n+r*.74*Math.sin(theta),1.24+.66*(k%7)/6)
            const base=pt(m,n,.57)
            const leaf=t=>pt(m+.32*Math.cos(theta)+t*Math.sin(theta),n+.21*Math.sin(theta)-t*Math.cos(theta),1.14)
            quad(base,leaf(.083),tip,leaf(-.083),['#3e5940','#6b7948','#4b6345'][k%3])
          }
        }
        for(const edge of [-.69,.69]){
          for(let t=0;t<4;t++){
            const rise=.15*(t+1)
            block(side+edge,door-1.2+t*.31,rise+.42,.045,.045,.84,'#514c44')
            block(side+edge,door-1.2+t*.31,rise+.84,.06,.34,.06,'#514c44')
          }
        }
        block(W/2,fence/2,.024,W,-fence,.048,sage?'#948674':'#84834e')
      }
    }
    const installed=replaceDefault(cell,h,{id:'dana/residential/'+way,height,draw,blockedAt})
    installed.levels=apt?3:2
    installed.pitched=false
  }
}
