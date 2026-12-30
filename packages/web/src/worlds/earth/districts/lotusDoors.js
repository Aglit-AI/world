// Wat Muang, Panot Asawachai, fig. 41 (2014 photograph).
// https://sure.su.ac.th/xmlui/bitstream/id/421b1e27-e6e5-41fd-858f-3340ef6a1bf8/DR_Panot_Asawachai.pdf?attempt=3#page=87
// Open leaves folded against the inside wall. Estimated fit to the two
// modeled portals. Original floral tracery, no sampled mural imagery.
export function lotusDoors({block,face}){
  const red=0x98252a,shadow=0x631729,gold=0xf0b743,light=0xffdf81,ochre=0xc98226;
  for(const end of [-1,1])for(const side of [-1,1]){
    const x=side*1.64,y=4.19;
    const bar=(u,h,z,w,t,d,color)=>block(x+u,y+h,end*z,w,t,d,color);
    bar(0,0,9.755,.94,3.27,.088,red);
    bar(0,0,9.702,.81,3.1,.026,shadow);
    for(const s of [-1,1]){
      bar(s*.398,0,9.673,.039,3.12,.046,gold);
      bar(s*.354,0,9.68,.012,3.02,.025,light);
      bar(0,s*1.54,9.672,.82,.041,.048,gold);
      bar(0,s*1.486,9.681,.73,.017,.028,light);
    }
    // A folded ridge gives each leaf a light and a shadow face.
    function petal(u,h,du,dh,width){
      const scale=width/Math.hypot(du,dh);
      const p=(k,n,z)=>[x+u+k*du-n*dh*scale,y+h+k*dh+n*du*scale,end*z];
      const a=p(0,0,9.686),b=p(.46,0,9.625),c=p(1,0,9.686);
      for(const s of [-1,1]){
        const m=p(.38,s,9.683),n=p(.7,.78*s,9.683);
        face([a,m,b],s===1?ochre:gold);
        face([m,n,b],s===1?gold:light);
        face([b,n,c],s===1?ochre:gold);
      }
    }
    for(let i=-2;i<=2;i++){
      const center=i*.575;
      for(let q=0;q<8;q++){
        const a=q*Math.PI/4;
        petal(0,center,.213*Math.cos(a),.245*Math.sin(a),.049);
      }
      for(const s of [-1,1]){
        petal(.26*s,center-.2,-.056*s,.225,.048);
        petal(.26*s,center+.2,.046*s,-.235,.037);
        if(i<2)petal(0,center+.288,s*.294,0,.064);
      }
      bar(0,center,9.61,.071,.071,.052,light);
    }
    for(const h of [-1,0,1])bar(-side*.435,h,9.666,.054,.134,.096,ochre);
  }
}
