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
    function draw(B,{box,quad,signs,glassSheet}){
      const H=B.eave-B.base,angle=-Math.atan2(S,C)
      const pt=(m,n,y)=>[x+C*m-S*n,B.base+y,z+S*m+C*n]
      const block=(m,n,y,w,l,r,col,turn=0)=>box(...pt(m,n,y),w,r,l,angle+turn,col)
      const wall=apt?'#e1d9c9':sage?'#909782':'#c4baa6'
      const trim=apt||sage?'#f1ead8':'#473936',roof='#504f50'
      const lip=apt?'#8c4936':sage?'#914e40':'#625349'
      // Local wall coordinates run from jamb to jamb. Offset is outward.
      function facade(p,q,r,s,high,rows,doorAt=null,out=1){
        const length=Math.hypot(r-p,s-q)
        if(length<.05)return
        const dx=(r-p)/length,dz=(s-q)/length,turn=-Math.atan2(dz,dx)
        const at=(t,y,d)=>pt(p+t*dx+d*dz*out,q+t*dz-d*dx*out,y)
        function strip(a,b,bottom,top,d=0,depth=.2,col=wall){
          if(b-a<.001||top-bottom<.001)return
          box(...at((a+b)/2,(bottom+top)/2,d),b-a,top-bottom,depth,angle+turn,col)
        }
        for(const {bottom,top,y,windows,entry} of rows){
          let cursor=0
          const openings=windows.map(([t,w,bay=0])=>({t,w,bay}))
          if(entry&&doorAt!=null)openings.push({t:doorAt,w:apt?1.7:1.52,door:true})
          for(const opening of openings.sort((a,b)=>a.t-b.t)){
            const {t,w,bay}=opening,a=t-w/2,b=t+w/2
            if(a<cursor||b>length)continue
            strip(cursor,a,bottom,top)
            cursor=b
            if(opening.door){
              const count=apt?20:1
              for(let k=0;k<count;k++){
                const crown=2.2+(apt ? .85*Math.sqrt(1-((2*k+1)/count-1)**2):0)
                strip(a+k*w/count,a+(k+1)*w/count,crown,top)
                strip(a+k*w/count,a+(k+1)*w/count,crown,crown+.09,0,.26,trim)
              }
              continue
            }
            const half=Math.min(.79,(top-bottom)/2-.12)
            const sill=y-half,head=y+half
            strip(a,b,bottom,sill)
            strip(a,b,head,top)
            if(bay){
              for(const edge of [a,b])strip(edge-.045,edge+.045,bottom,top,bay/2,bay+.06)
              strip(a,b,bottom,sill,bay,.16)
              strip(a,b,head,top,bay,.16)
              for(const h of [bottom,top-.075])strip(a,b,h,h+.075,bay/2,bay)
            }
            for(const edge of [a,b])strip(edge-.048,edge+.048,sill,head,bay,.19,trim)
            strip(a-.05,b+.05,sill,sill+.075,bay,.26,trim)
            strip(a-.05,b+.05,head-.075,head,bay,.19,trim)
            strip(a,b,y+.04,y+.085,bay,.09,trim)
            if(!apt&&!sage&&w>1.9){
              for(const bar of [a+w*.32,b-w*.32])strip(bar-.035,bar+.035,sill,head,bay,.09,trim)
            }else if(w>1.18)strip(t-.026,t+.026,sill,head,bay,.09,trim)
            glassSheet(at(a+.045,sill+.065,bay-.032),at(b-.045,sill+.065,bay-.032),head-sill-.13)
          }
          strip(cursor,length,bottom,top)
        }
        strip(0,length,high-.12,high,0,.32,lip)
      }
      const floors=apt?3:2
      const frontBays=apt?[[.15,1.41,.32],[.47,1.46],[.78,1.72,.34]]:
        sage?[[.09,.76,.32],[.22,.97,.32],[.37,.81,.32],[.76,.86],[.9,.81]]:
        [[.156,2.03,.36],[.44,.84],[.64,.85],[.84,1.43,.29]]
      for(let k=0;k<ring.length;k++){
        const [p,q]=ring[k],[r,s]=ring[(k+1)%ring.length]
        const L=Math.hypot(r-p,s-q),front=Math.max(Math.abs(q),Math.abs(s))<.7
        const entry=apt?front:Math.abs((p+r)/2-(sage?0:W))<.65&&Math.min(q,s)<door&&Math.max(q,s)>door
        const center=entry?Math.abs((apt?p:q)-door):null
        const rows=[]
        for(let row=0;row<floors;row++){
          const ground=row===floors-1,windows=[]
          if(front){
            for(const [f,w,bay] of frontBays){
              if(apt&&ground&&f<.2||!apt&&!sage&&!ground&&(f===.64||f===.44))continue
              windows.push([p<r?f*L:(1-f)*L,w,bay])
            }
          }else{
            for(let t=1.6;t<L-1;t+=3.15){
              if(ground&&entry&&Math.abs(t-center)<1.6)continue
              windows.push([t,1.04])
            }
          }
          rows.push({bottom:ground?0:H-(row+1)*3.05,top:H-row*3.05,
            y:H-1.65-row*3.05,windows,entry:ground&&entry})
        }
        facade(p,q,r,s,H,rows,center,p<r?1:-1)
      }
      // Clip floor spans to the actual stepped perimeter.
      const cuts=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
      for(let k=1;k<cuts.length;k++){
        const a=cuts[k-1],b=cuts[k],edges=[]
        for(let t=0;t<ring.length;t++){
          const [m,n]=ring[t],[u,v]=ring[(t+1)%ring.length]
          if((n>(a+b)/2)===(v>(a+b)/2))continue
          const xAt=z=>m+(u-m)*(z-n)/(v-n)
          edges.push([xAt(a),xAt(b)])
        }
        edges.sort((l,r)=>l[0]+l[1]-r[0]-r[1])
        for(let t=1;t<edges.length;t+=2){
          const [l,L]=edges[t-1],[r,R]=edges[t]
          for(let level=0;level<floors;level++){
            const y=level===0 ? .015:H-(floors-level)*3.05
            quad(pt(l,a,y),pt(L,b,y),pt(R,b,y),pt(r,a,y),'#ad9376')
            if(level)quad(pt(r,a,y-.09),pt(R,b,y-.09),pt(L,b,y-.09),pt(l,a,y-.09),'#e4dac8')
          }
        }
      }
      function hip(m,n,w,l,y,rise){
        const face=(a,b,c,d)=>quad(pt(...a),pt(...b),pt(...c),pt(...d),roof)
        const r=Math.max(0,(l-w)/2)
        for(const s of [-1,1]){
          const peak=[m,n+s*r,y+rise]
          if(s<0&&rise>3){
            // Split the front pitch at the dormer cheeks, leaving the attic open.
            const e=n-l/2
            for(const dir of [-1,1]){
              const side=m+dir*1.55
              face([side,e,y],[m+dir*w/2,e,y],peak,[side,e+w/2-1.55,y+rise*(1-3.1/w)])
            }
            const fill=(start,end)=>face([m-1.55,start,y+(start-e)*2*rise/w],[m+1.55,start,y+(start-e)*2*rise/w],
              [m+1.55,end,y+(end-e)*2*rise/w],[m-1.55,end,y+(end-e)*2*rise/w])
            fill(e,.4)
            fill(e+1.59*w/(2*rise),e+w/2-1.55)
            face([m-1.55,e+w/2-1.55,y+rise*(1-3.1/w)],[m+1.55,e+w/2-1.55,y+rise*(1-3.1/w)],peak,peak)
          }else face([m-w/2,n+s*l/2,y],[m+w/2,n+s*l/2,y],peak,peak)
          face([m+s*w/2,n-l/2,y],[m+s*w/2,n+l/2,y],[m,n+r,y+rise],[m,n-r,y+rise])
        }
      }
      block(W/2,D/2,H-.06,W+.54,D+.65,.14,apt?'#bbb8ae':roof)
      if(apt){
        // Broad bracketed eaves over the white apartment bays.
        block(W/2,-.38,H-.12,W+.91,.95,.2,'#513c32')
        for(let t=.22;t<W;t+=.51)block(t,-.43,H-.28,.1,.74,.18,'#694938')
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
        block(W/2,-.51,H-.035,W+1,.14,.18,lip)
        if(sage)block(W*.31,-.44,H-3.05,W*.62,.19,.11,lip)
        hip(W/2,D/2,W+1,D+1,H,3.78)
        const left=W/2-1.55,right=W/2+1.55
        facade(left,.47,right,.47,H+1.6,[{bottom:H,top:H+1.6,y:H+.8,
          windows:[[.91,1.04],[2.19,1.04]]}])
        for(const m of [left,right])block(m,1.72,H+.8,.14,2.5,1.6,wall)
        hip(W/2,1.72,3.62,3.25,H+1.6,.96)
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
