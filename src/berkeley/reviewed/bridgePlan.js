const plan={"route":"suspension","axis":[-0.09752692402296033,0.9952328868614722],"center":[-19.59380785651596,-20.716294112165038],"span":1279.6270503869687,"width":29.458452268077238,"top":[228.97999572753906,229.0],"cable":[0.00034460480273636396,0.0004388293161423664,86.14184690149179],"deck":[-1.6786448526809777e-05,0.0002695465581005619,81.69924983890506],"rail":[-14.112701178895804,13.321233618659175],"bars":[116.5,152.5,187.5,220.17455292658443],"hangerStep":15.215541621724189,"hangerPhase":-0.02625271559880677,"measuredWater":0.009999999776482582,"evidence":{"classifiedDeck":2021,"mainDeck":1019,"cableBins":94,"deckMAE50":0.06971300549227522,"cableMAE50":0.4034455226387337,"hangerReturns":2342,"hangerPeak":0.8265518005347715,"arcReturns":16379,"sourceCount":106528}};

// Match the projected centre and north tower used by sites.js. The survey
// axis is in a different frame. Keep the road visible beneath the minimap.
import {projection} from '../projection.js';
const frame=projection();
frame.center(37.81975427,-122.47854393);
const [x,z]=frame.position(37.825498105,-122.4792127566);
const length=Math.hypot(x,z);
const point=(s,u)=>[(s*x-u*z)/length,(s*z+u*x)/length];

// East walk only, between the stripe and inner face of the rail in span.js.
// Stop short of the tower legs. The outboard turns are outside this mesh.
const end=plan.span/2-6;
const stripe=plan.width*.37+.12,rail=plan.width*.47-.43;
plan.footprint=[point(-end,stripe),point(end,stripe),point(end,rail),point(-end,rail)];
export default plan;
