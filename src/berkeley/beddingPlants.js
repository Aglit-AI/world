// Visual planting models, in metres. These do not confer an identification
// or create a Journal record. A site chooses its own seasonal rotation.
const {sin,cos,PI}=Math;
const tau=2*PI;
function leaf(g,a,y,r,h,w,green,arch){
  g.grid(2,2,(u,v)=>{
    const s=(2*v-1)*w*(u===.5?1:.04);
    return [r*u*cos(a)-s*sin(a),y+h*u+arch*4*u*(1-u)-Math.abs(s)*.33,r*u*sin(a)+s*cos(a)];
  },green);
}
function stem(g,h){
  g.grid(3,1,(u,v)=>[.006*cos(tau*u),v*h,.006*sin(tau*u)],'#547237');
}
function tulip(g,h,accent){
  stem(g,h);
  for(let k=0;k<3;k++)
    leaf(g,k*2.66,k*.056,.158-.018*k,h*.48,.038,k===1?'#678d71':'#508268',.117);
  // Two staggered whorls of three tepals. Narrow bases flare into a cup.
  for(let k=0;k<6;k++){
    g.grid(2,2,(u,v)=>{
      const a=k*PI/3+(u-.5)*1.48;
      const r=(k%2?.041:.048)*(.22+.78*sin(v*1.92));
      return [cos(a)*r,h+v*(.088-.019*Math.abs(2*u-1)),sin(a)*r];
    },accent?(k%2?'#ed493c':'#c43137'):(k%2?'#ffe18c':'#f4b444'));
  }
}
function petal(g,a,y,r,w,tone){
  const p=(u,v)=>[r*u*cos(a)-w*v*sin(a),y+.012*u+.006*v,r*u*sin(a)+w*v*cos(a)];
  g.face([p(0,0),p(.58,-1),p(.94,-.62),p(1,0),p(.88,.7),p(.54,1)],tone);
}
function pansy(g,h,accent){
  stem(g,h);
  for(let k=0;k<6;k++)leaf(g,k*2.4,.01,.13,.029,.053,k%2?'#406638':'#537737',.046);
  for(const a of [-.64,.64])petal(g,a,h,.049,.029,accent?'#51368a':'#f8b431');
  for(const a of [1.56,PI,-1.56]){
    petal(g,a,h+.004,.046,a===PI?.036:.026,accent?'#9a81dc':'#ffe589');
    petal(g,a,h+.009,.023,.012,'#462f51');
  }
  petal(g,0,h+.014,.01,.009,'#f7b42c');
}
function waxBegonia(g,h,accent){
  stem(g,h);
  for(let k=0;k<5;k++){
    const a=k*2.38;
    leaf(g,a,h*k*.14,.135,.045,.071,k%2?'#68493d':'#466438',.036);
  }
  for(let k=0;k<3;k++){
    const a=k*2.09,dx=.048*cos(a),dz=.048*sin(a);
    g.face([[0,h*.7,0],[.005,h*.7,.005],[dx,h,dz]],'#86503e');
    const shifted={face:(p,c)=>g.face(p.map(([x,y,z])=>[x+dx,y,z+dz]),c)};
    for(let j=0;j<4;j++)petal(shifted,j*PI/2+a,h,j%2?.023:.03,j%2?.014:.024,accent?'#ec5763':'#fff0dc');
    petal(shifted,a,h+.007,.01,.009,'#ffbf33');
  }
}
export const beddingPlants=new Map([
  ['Tulipa gesneriana',{draw:tulip,height:.37}],
  ['Viola × wittrockiana',{draw:pansy,height:.15}],
  ['Begonia × semperflorens-cultorum',{draw:waxBegonia,height:.22}]
]);
