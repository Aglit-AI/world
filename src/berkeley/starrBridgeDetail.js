// C V Starr, campus-slot-11. East frame in metres. Static edge work only.
// Keys below identify material slots before the district combines triangles.
export const starrEdgeRevision = 'starr-edge-1';

export function starrBridgeDetail(t, deck, point, quad, ground) {
  const paint = {
    fascia: '#c2baac', aggregate: '#aaa397', crystal: '#d3ccbe',
    bed: '#918b81', shoe: '#696961', glassCut: '#82a9a3', cap: '#918f84',
    picket: '#585850'
  };
  // s increases uphill. Follow the bearing of campus path 214 from
  // (-191.5,-172) to (-193.6,-191.5), keeping the outer arris off its centre.
  const start = 6.245, end = 23.408, slope = 3.4554 / 19.306;
  const outer = s => 3.02 + slope * (s - start);
  const [x,,z] = point(t + end, 0, outer(end) - 1.64);
  const rise = ground(x,z) - deck;
  // A terrain sample is not a survey. Refuse to pull the edge down to a
  // lower path or up a cliff when the district is using fallback terrain.
  const delta = Number.isFinite(rise) && Math.abs(rise) <= .85 ? rise : 0;
  const bridge = (s,h,d) => point(t+s, deck+h+delta*(s-start)/(end-start), outer(s)+d);
  // The Glade end is the outside face of the existing south cheek.
  const overlook = (s,h,d) => point(t-d, deck+h, s);

  function strip(frame,a,b,low,high,inner,face,key) {
    const section = s => [frame(s,low,inner),frame(s,high,inner),
      frame(s,high,face),frame(s,low,face)];
    const l = section(a), r = section(b), color = paint[key];
    quad(l[3],l[2],l[1],l[0],color);
    quad(r[0],r[1],r[2],r[3],color);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(l[i],l[j],r[j],r[i],color);
    }
  }

  // Recessed joints and sparse mineral flecks on the exposed cut faces.
  // Texture stays attached to the coursing in metres, independent of light.
  function course(frame,a,b,low,high,face,n) {
    const pitch=(b-a)/n;
    strip(frame,a,b,low,high,face-.19,face-.034,'bed');
    for (let i=0;i<n;i++) {
      const l=a+i*pitch+.006, r=a+(i+1)*pitch-.006;
      strip(frame,l,r,low,high,face-.034,face,'fascia');
      const p=(s,y)=>frame(s,y,face+.002);
      for (let j=0;j<9;j++) {
        const k=i*9+j+1, s=l+.06+(r-l-.12)*((k*.618034)%1);
        const y=low+.035+(high-low-.07)*((k*.414214)%1);
        const w=.008+.006*(k%3);
        quad(p(s-w,y),p(s,y-.008),p(s+w,y+.003),p(s+.003,y+.009),
          k%3 ? paint.aggregate : paint.crystal);
      }
    }
  }

  // Butt against the north coping end. Leave the path, stair and slab to
  // their existing owners. Only glass cut edges enter the opaque batch.
  course(bridge,start,end,-.36,.065,0,14);
  strip(bridge,start,end,.065,.15,-.13,-.036,'shoe');
  for (let i=0;i<14;i++) {
    const a=start+(end-start)*i/14, b=start+(end-start)*(i+1)/14;
    strip(bridge,a+.004,b-.004,1.042,1.06,-.092,-.073,'glassCut');
    for (const s of [a+(i===0 ? .05 : .009),b-.009])
      strip(bridge,s-.005,s+.005,.15,1.042,-.092,-.073,'glassCut');
  }
  strip(bridge,start,end,1.06,1.095,-.11,-.055,'cap');

  // Outboard apron and comb return below the Glade view. Existing coping
  // projects to -6.28 and its top is deck + .8575. No railing across a tread.
  course(overlook,.58,4.04,-.34,.72,6.435,3);
  for (let i=0;i<23;i++) {
    const s=.66+i*.15;
    strip(overlook,s-.014,s+.014,.72,1.05,6.365,6.4,'picket');
  }
  strip(overlook,.58,4.04,1.05,1.092,6.35,6.415,'cap');
}
