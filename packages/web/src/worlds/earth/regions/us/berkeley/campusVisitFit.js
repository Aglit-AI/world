// UC Berkeley, HMMB emergency plan (12 July 2017), sheets 16–19.
// Mining Circle entry on 2. Positive threshold X is west. The lift door
// faces west into the short return behind the stair. Fitted, not surveyed.
export const mooreLift={id:'moore-west',face:10.2,z:17.12,end:18.72,levels:['2','3','4','1']};
export const mining={h:13.2,r:5.9,lead:.64,pitch:7,side:3.18,interval:4.877,
  rear:3.1,inner:1.14,outer:7.24,limit:9.76,
  // One shared layout for the room mesh, map, and survey facade.
  studyFront:2,classEnds:[21,29,38,48,57.9],wingWidth:[27.15,26.15],
  headroom:[3.64,3.64,2.76]};
// Exhibit inspection centres in room metres, plus interaction radius.
export const fossilStations={osborn:[-2.35,3.91,3.35],wallace:[2.6,3.85,3.07]};
export const atrium={h:10.8,r:8.75,lead:25.2,opening:-5.4,drop:3.64,lowerEnd:8,run:7.28,
  half:5.42,breadth:.85,start:-1.82,arc:1.5,storey:4.55};
// Map depth increases inward. Keep the north stair targets on level paving.
const bottom=atrium.lead-atrium.lowerEnd;
export const northLandings={upper:bottom-atrium.run-.5,lower:bottom+.5};
export const towerFit={deck:61,landing:61-38*.17,mid:61-19*.17,opening:1.72,lip:-1.76,
  half:2.06,end:2.47,turn:4.32,cabX:-1.03,cabZ:3.47};

// West side of survey courtyard edge 0, expressed in Wallace room metres.
// The raked window projects into the open court, away from the balcony.
export const courtBay={wall:-12.42,skew:-.033,half:3.56,sill:.16,head:8.17,foot:2.65,top:.26};
export function courtPoint(t,z){
  const {wall,skew,sill,head,foot,top}=courtBay;
  return [wall+skew*z-foot+(foot-top)*t,atrium.storey+sill+(head-sill)*t,z];
}

// Estimated centre X/Z and full spans in deck metres. Keep the existing art pin outside.
towerFit.playingCabin=[0,towerFit.lip-.85,2.34,1.48];
