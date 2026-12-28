import * as T from 'three';
import {windowRows} from './facades.js';

const shade=(hex,n)=>'#'+new T.Color(hex).multiplyScalar(n).getHexString();
const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
// Material hints never override explicit OSM colours. All dimensions
// are metres, including the threshold, head height and sill on a sloped street.
export function streetfront(b,{x,z,u,v,l,sign,wall,base,levels,box,ground,yaw,light,coat,sheet,signs}){
  const dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx;
  const height=wall-base;
  if(l<1.45||height<2.4)return false;
  const seed=b.seed||0;
  const raw=b.metadata?.['building:material']?.trim().toLowerCase(),year=b.metadata?.year;
  const warehouse=b.kind==='industry'||!b.kind&&height<7&&b.size>420&&!b.stepped;
  const brick=/^(brick|brickwork|bricks|clay_brick)$/.test(raw)||!raw&&b.design==='brick';
  // A footprint alone gives no evidence of exposed wood.
  const timber=/^(wood|timber|wooden|wood_cladding|wood_panels)$/.test(raw);
  const modern=!warehouse&&!brick&&!timber&&(b.stepped||raw==='glass'||year>1995||
    b.size>370&&height>9&&b.design!=='masonry'&&seed%5!==1);
  const lobby=b.entryEdge===b.edgeIndex;
  const nearLobby=modern&&lobby;
  const house=lobby&&!b.lift&&!b.kind&&!modern&&!warehouse&&b.size>=55&&b.size<=350&&
    b.height<=13&&height>2.95&&!b.outlets?.length&&l>5&&l<18&&(!b.design||b.design==='rowhouse');
  const narrow=house&&b.design==='rowhouse';
  const stucco=!modern&&!brick&&!timber&&!warehouse&&b.size<450;
  const slate=['#364554','#394452','#433e42','#45535d'][seed%4];
  const surface=b.colour||coat;
  const glass=b.glass||['#82aabb','#749497','#89a9ce','#7c8e9b','#9dada8'][seed%5];
  const dark=b.colour||mix(slate,surface,.16);
  const paper=b.colour||['#efe7d7','#ccd9d9','#e1c6aa','#dbdbd9'][seed%4];
  const rows=windowRows(height,levels);
  const floor=height/rows;
  // Estimate bay spacing from use and construction. A colour seed should
  // never decide how many openings a wall has.
  const pitch=warehouse?5.2:b.kind==='hotel'?3.65:b.residential||b.kind==='residential'?3.45:
    raw==='glass'||brick?2.65:timber&&raw?3:b.stepped||year>1995||b.size>370&&height>9?3.2:3.45;
  const cols=Math.max(1,Math.round(l/pitch)),step=l/cols;
  const put=(t,y,w,h,d,o,color)=>box(x+dx*t+nx*o,y,z+dz*t+nz*o,w,h,d,yaw,color);
  // Batch all finishes into one vertex-coloured atlas mesh per block.
  const col=new T.Color();
  function finish(id,t,y,w,h,d,tint,portion=1){
    const a=x+dx*t+nx*d,c=z+dz*t+nz*d,p=dx*w*.5,q=dz*w*.5;
    const A=[a-p,y-h/2,c-q],B=[a+p,y-h/2,c+q],C=[a+p,y+h/2,c+q],D=[a-p,y+h/2,c-q];
    sheet.v.push(...A,...B,...C,...A,...C,...D);
    const s=(id%4)/4,r=1-(id>>2)/4,i=4/1024,j=.25-i,bottom=r-i-(j-i)*portion;
    sheet.uv.push(s+i,bottom,s+j,bottom,s+j,r-i,s+i,bottom,s+j,r-i,s+i,r-i);
    col.set(tint);
    for(let k=0;k<6;k++)sheet.c.push(col.r,col.g,col.b);
  }
  const hasEntry=l>4.5&&lobby;
  // Use only a mapped point on this street-facing wall. Preserve the
  // other bays, including the continuous upper rows and all shop fronts.
  let doorIndex=modern?Math.floor(cols*.48):seed%cols,doorAt;
  if(hasEntry&&b.mappedEntry&&!b.model&&!b.authored&&!b.campusArt&&!b.outlets?.length){
    const [a,c]=b.mappedEntry,d=(a-x)*dx+(c-z)*dz;
    const j=Math.floor(d/step);
    if(Math.abs((a-x)*nx+(c-z)*nz)<=.75&&d>1.25&&d<l-1.25&&
       Math.abs(d-step*(j+.5))<step*.37&&step>2.45){
      doorAt=d;doorIndex=j;
    }
  }
  const cladding=brick?12:timber?13:stucco?15:14;
  const trim=brick||stucco?paper:slate;
  const span=brick?2.04:3.45;
  const faceSeed=seed^Math.imul(b.edgeIndex+1,0x9e3779b1);
  put(l/2,wall-.12,l+.13,.19,.44,.1,nearLobby?paper:trim);
  put(l/2,wall-.29,l+.06,.12,.24,.1,slate);
  for(let j=0;j<cols;j++){
    const t=step*(j+.5),grade=ground(x+dx*t,z+dz*t);
    const floorY=b.lift?base:grade;
    if(wall-floorY<.3)continue;
    const inset=modern&&!lobby&&j%5===1&&cols>=3;
    const plane=inset?.045:modern?.23:stucco?.065:brick?.07:.12;
    const skin=modern?(nearLobby?paper:inset?paper:dark):surface;
    const texture=cladding===14&&inset?15:cladding;
    const floorBase=b.lift?base:Math.min(base,grade)-.45;
    const wallH=wall-floorBase;
    if(plane>.09)put(t,(wall+floorBase)/2,step-.01,wallH-.09,plane,plane/2,skin);
    // Anchor courses to the shared cornice. A slope cuts only the last
    // strip rather than stretching every column to its own ground height.
    const lifts=Math.min(72,Math.ceil(wallH/span));
    for(let i=0;i<lifts;i++){
      const top=wall-i*span,h=i===lifts-1?top-floorBase:span;
      if(h>.001)finish(texture,t,top-h/2,step,h,plane+.01,skin,Math.min(1,h/span));
    }
    const darkStrip=modern&&j%4!==2;
    if(!b.lift)put(t,grade+.12,step,.31,.19,plane,slate);
    for(let k=0;k<rows;k++){
      const moved=k===0&&j===doorIndex&&doorAt!=null;
      const center=moved?doorAt:step*(j+.5);
      const t=center,grade=moved?ground(x+dx*t,z+dz*t):floorY;
      const y=base+k*floor,level=k||b.lift?y:grade;
      if(k>0&&!b.lift&&y<grade+.15)continue;
      const available=y+floor-level;
      if(available<1.1)continue;
      const entry=hasEntry&&j===doorIndex&&k===0&&available>2.48;
      const shop=!k&&!b.lift&&(nearLobby||raw==='glass');
      const terrace=(k>0||b.lift)&&inset&&step>2.3;
      const traditional=!warehouse&&!modern&&!shop&&!entry&&!terrace&&
        (brick||timber||year>0&&year<1945||b.design==='rowhouse');
      const high=Math.max(entry?grade+2.25:-Infinity,Math.min(y+floor-.48,level+(entry||shop?3.5:traditional?Math.min(3.4,floor*.87):2.72)));
      const low=entry?grade+.04:shop?grade+.16:level+Math.min(warehouse?1.56:terrace?.28:.79,available*.34);
      const h=high-low;
      if(h<.6)continue;
      const pane=faceSeed^Math.imul(j+1,0x85ebca6b)^Math.imul(k+1,0xc2b2ae35);
      const pattern=(Math.imul(pane^(pane>>>16),0x27d4eb2d)>>>0)%23;
      const cy=(high+low)/2;
      const w=entry?Math.min(step-.16,shop?1.78:1.02):shop?step-.15:
        Math.min(step-.25,step*(terrace?.89:brick?.51:warehouse?.83:stucco?.57:.69));
      // One street-facing bay per narrow home. Use the same pane sheet
      // and batch as flat windows, with shallow returns, sill and mullions.
      const bay=narrow&&cols>=2&&step>2.25&&j===(doorIndex===0?1:0)&&!entry;
      const offset=plane+(bay?.40:.058);
      if(bay){
        put(t,cy,w+.31,h+.35,.40,plane+.19,trim);
        put(t,high+.175,w+.44,.11,.55,plane+.22,slate);
        put(t,low-.17,w+.43,.11,.55,plane+.22,trim);
        for(const s of [-1,1])put(t+s*w*.287,cy,.064,h+.10,.085,offset+.085,trim);
      }
      if(darkStrip&&!terrace&&!shop&&!entry){
        finish(14,t,cy,step-.03,h+.15,plane+.026,dark);
      }
      const lit=!shop&&!entry&&pattern<4;
      const style=lit?8+pattern:shop||entry?4+pattern%4:pattern%4;
      const tint=lit?'#fff2d4':shop?mix(glass,'#ffffff',.28):glass;
      put(t,cy,w+.12,h+.12,.079,offset,slate);
      // Raised sash frames and a shaded reveal, in the existing texture
      // batch. Limit the extra detail to the first four visible storeys.
      const sash=traditional&&!bay&&k<4&&h>1.2&&w>1.02;
      if(sash){
        const pair=w>=1.65,trimW=.065;
        finish(15,t,cy,w+.095,h+.095,offset+.05,trim);
        if(pair){
          const paneW=(w-3*trimW)/2;
          for(const side of [-1,1])finish(style,t+side*(paneW+trimW)/2,cy,paneW,h-.13,offset+.067,tint);
        }else finish(style,t,cy,w-.13,h-.13,offset+.067,tint);
        finish(15,t,low+h*.62,w,.064,offset+.079,trim);
      }else finish(style,t,cy,w,h,offset+.05,tint);
      if(entry){
        // Independent door leaf and transom. Never stretch a handle to fit a facade.
        put(t,grade+2.21,w+.12,.095,.12,offset+.09,slate);
        if(w>1.45)put(t,grade+1.13,.052,2.14,.12,offset+.09,slate);
        for(const side of w>1.45?[-1,1]:[1])put(t+side*(w>1.45?.115:.34),grade+1.08,.038,.47,.066,offset+.17,'#cfbc8c');
        put(t,grade+.06,w+.56,.12,.78,.44,'#c6bcb1');
        put(t,Math.min(high+.08,grade+2.85),w+.65,.14,1.2,.62,slate);
        put(t,Math.min(high-.01,grade+2.76),w+.45,.034,.12,1.1,light);
        // Detached homes get a small timber portico if the entrance
        // has room. Keep posts off the walking line and out of the road.
        if(house&&!narrow&&!moved&&step>2.52&&available>=3.05&&(seed%4)!==0){
          const cap=Math.min(high+.14,grade+2.86);
          put(t,cap,2.32,.16,1.1,.63,trim);
          put(t,cap+.10,2.46,.09,1.18,.65,b.tile||slate);
          for(const side of [-1,1]){
            const a=t+.92*side,bottom=ground(x+dx*a+nx*.98,z+dz*a+nz*.98);
            if(cap-bottom<1.7||cap-bottom>3.6)continue;
            put(a,(bottom+cap)/2,.125,cap-bottom,.125,.98,trim);
            put(a,bottom+.25,.24,.55,.24,.98,slate);
          }
        }
        b.doors.push({x:x+dx*t,z:z+dz*t,normal:Math.atan2(nx,nz),length:w});
      }else if(terrace){
        put(t,y+.11,step,.19,1.04,.52,paper);
        put(t,y+1.15,step,.065,.09,1,slate);
        finish(14,t,y+.68,step-.08,.88,.98,shade(glass,.55));
        for(const side of [-1,1])put(t+side*(step/2-.06),y+.66,.07,1,.09,1.02,slate);
      }else if(!shop){
        put(t,low-.095,w+.26,.115,.29,offset+.04,trim);
        if(brick||timber)put(t,high+.12,w+.31,.15,.22,offset,trim);
      }
    }
  }
  return true;
}
