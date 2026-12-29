import {floorCutout} from './campusFloorMask.js';
import {outdoorArt} from './outdoorArt.js';
import {shibuyaGround} from './shibuyaGround.js';
import {tones} from './cover.js';
import {waterLife} from './waterLife.js';
import {groundChunks} from './groundChunks.js';
import {compactGraphics} from '../quality/index.js';
import * as T from 'three';

import {N} from './projection.js';

// Adapted from GSI Japan DEM5A, 2026-12-28. Heights in cm above sea
// level on the same z14 pixel centres as Terrarium. Every third pixel,
// median of valid 3x3 returns to reduce sampling of narrow structures.
// https://maps.gsi.go.jp/development/demtile.html
// Restrict to surveyed neighbourhoods. Resolve both banks in Tokyo and retain the measured rise east of Kyoto National Museum.
function surveyJapan(raw,i,j){
  let x0,z0,width,rows
  // https://cyberjapandata.gsi.go.jp/xyz/dem5a_png/14/14553/6450.png
  // https://cyberjapandata.gsi.go.jp/xyz/dem5a_png/14/14553/6451.png
  // https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29106/12901.txt
  // Rows 194..203 inclusive use every row and the central pair of each
  // signed 2x2 z15 footprint, including the narrow Kanda channel.
  // One shared pixel coordinate through row 320 avoids a seam at 255/256.
  const tokyo=i===14553&&(j===6450||j===6451)
  if(tokyo){
    x0=9;z0=134;width=31
    rows=[
      601,535,520,450,420,391,369,363,348,343,338,342,332,313,323,338,321,313,333,363,344,312,308,303,284,264,250,255,252,234,221,
      597,524,524,429,422,427,389,383,366,365,341,340,341,319,330,341,330,319,321,342,309,301,300,299,280,262,251,267,250,247,231,
      584,525,522,436,430,430,403,404,366,358,340,338,336,316,331,333,328,323,323,351,313,303,300,311,281,261,250,263,264,249,237,
      581,528,512,456,423,416,405,395,375,351,347,343,335,309,320,331,340,331,327,350,332,306,300,295,283,257,250,250,249,243,228,
      594,527,520,503,479,453,401,412,409,391,347,340,340,316,321,330,336,333,321,349,320,300,291,307,277,250,250,246,232,232,229,
      590,529,515,473,473,450,400,397,396,350,347,340,329,326,323,334,334,336,334,339,320,297,287,288,277,248,249,248,236,224,221,
      558,524,515,469,450,427,387,369,348,327,338,331,324,325,321,335,330,333,326,337,327,292,284,290,282,249,249,258,250,255,241,
      555,509,497,461,446,398,374,349,348,332,342,318,312,327,327,337,332,336,343,340,330,295,293,294,278,251,249,253,253,260,251,
      541,493,461,438,413,377,349,339,334,329,342,345,325,339,347,347,334,359,362,334,318,300,296,297,271,246,249,264,287,289,272,
      511,456,448,420,395,368,345,327,328,333,337,335,339,347,350,333,318,217,238,168,247,305,308,310,285,247,249,256,265,285,284,
      467,429,426,407,382,354,337,326,328,326,336,338,340,349,350,331,333,280,295,151,226,313,310,308,274,247,250,253,268,288,285,
      428,399,370,384,346,329,320,308,313,322,337,339,341,337,345,349,358,365,383,348,336,324,328,303,269,248,252,266,268,275,274,
      404,387,354,351,339,322,312,335,347,337,339,353,338,357,355,360,370,375,421,344,335,332,330,309,286,263,263,266,265,257,253,
      410,368,355,345,332,316,315,333,353,342,351,371,390,383,368,371,372,370,453,356,344,341,331,313,295,277,277,273,270,270,262,
      428,384,341,322,316,323,333,345,358,353,365,397,401,398,394,391,384,368,389,367,348,347,346,327,304,282,280,291,290,289,291,
      400,362,370,308,302,303,314,328,355,357,375,411,418,409,408,410,392,358,351,359,351,349,350,349,330,288,289,300,317,307,301,
      456,690,249,304,294,290,299,320,345,368,385,394,414,403,405,398,390,362,344,350,344,356,356,352,348,294,299,300,302,297,294,
      468,1032,924,970,237,280,299,311,349,367,374,383,369,372,369,366,378,385,344,317,330,339,358,341,336,304,306,309,301,299,302,
      463,476,1061,1006,363,210,280,325,357,385,367,349,332,330,323,322,339,351,299,291,302,304,319,333,343,314,309,299,282,282,283,
      461,477,488,1067,1068,665,360,368,416,407,384,347,328,315,312,309,308,301,291,287,289,291,301,336,345,346,340,323,280,290,272,
      476,500,506,520,1084,1090,398,-44,292,479,431,347,342,336,335,327,327,314,343,305,331,317,325,341,396,407,411,367,321,308,300,
      470,500,506,520,784,1088,1091,-41,-46,505,431,341,337,331,334,329,329,310,322,318,335,324,329,341,418,434,437,398,314,309,301,
      472,498,509,510,527,1092,1094,312,-46,28,254,178,255,291,292,286,330,324,273,330,335,331,332,335,446,395,417,433,296,303,312,
      478,494,511,497,526,1047,1089,973,-46,-45,-32,-26,-12,14,19,-12,-10,-18,-27,-22,-20,-21,-20,-12,14,-17,95,222,201,214,231,
      482,498,497,490,526,592,1093,549,210,-44,-47,-49,-47,-48,-47,-46,-36,-49,-46,-44,-45,-43,-43,-40,-42,-47,-47,35,-45,-36,-32,
      492,496,488,488,526,523,1074,494,503,214,78,-26,-44,-44,-46,-45,-37,-49,-47,-47,-46,-42,-43,-42,-45,-47,-46,-37,-44,-48,-48,
      500,491,487,489,525,524,649,483,493,477,262,234,216,108,1,1,21,-3,-5,1,-33,-24,-35,-41,-43,-47,-46,-43,-43,-46,-49,
      498,497,491,490,524,516,490,462,480,495,472,311,311,241,236,291,385,272,269,324,70,131,127,175,187,211,216,133,142,97,11,
      492,500,493,484,514,514,473,458,473,506,524,534,536,440,369,451,461,349,318,445,172,280,437,404,429,463,471,403,383,285,205,
      500,501,489,481,502,495,472,459,473,515,524,545,539,525,518,500,479,449,434,467,248,428,489,468,443,445,452,442,440,400,377,
      500,494,482,475,480,478,465,455,487,514,501,496,524,503,491,486,462,453,460,455,460,462,465,455,421,395,398,412,430,432,438,
      491,479,472,487,492,497,464,456,479,506,487,475,480,453,432,431,416,401,401,395,401,423,422,413,395,373,367,368,374,382,396,
      461,466,478,496,494,497,475,464,483,490,476,466,454,436,422,427,403,401,382,387,388,383,387,370,358,357,363,351,365,363,346,
      461,464,471,478,497,495,492,475,468,461,464,447,425,414,419,412,387,379,368,376,358,355,347,341,341,343,348,340,358,355,330,
      481,485,485,483,488,492,488,480,472,457,457,445,423,415,416,405,388,380,373,360,345,343,336,334,329,338,328,332,330,330,326,
      502,525,533,508,497,488,488,490,466,495,486,465,458,444,430,398,397,394,377,366,359,351,342,337,326,332,332,331,328,325,323,
      516,538,530,514,503,489,487,488,459,483,477,476,444,451,430,404,396,400,379,365,359,362,370,347,334,330,330,336,325,343,351,
      520,543,534,511,495,484,478,474,452,448,457,474,430,442,421,404,391,387,378,388,417,410,408,379,342,332,357,347,324,343,348,
      520,535,530,507,488,481,474,477,462,449,458,468,447,434,409,407,397,407,394,385,421,416,399,366,349,345,359,361,337,335,349,
      520,511,523,503,490,484,476,472,468,447,452,463,458,434,421,422,426,408,412,380,397,410,418,363,358,356,353,352,345,342,339,
      522,503,521,505,514,480,480,478,467,446,447,480,480,440,438,438,429,407,413,392,392,401,403,367,370,362,358,357,355,336,361,
      530,500,517,495,495,475,471,469,463,462,443,484,479,445,433,432,428,420,419,391,401,392,386,377,381,374,374,375,380,341,339,
      512,496,490,492,483,475,474,457,451,463,462,513,471,456,447,436,421,413,416,403,404,393,379,388,392,384,384,382,384,346,326,
      499,503,484,498,490,475,460,459,453,464,471,524,490,468,465,458,445,430,424,413,405,403,398,391,405,388,382,375,373,357,331,
      501,494,476,503,497,477,459,454,450,472,491,491,472,472,469,464,450,441,433,427,404,401,408,391,409,384,390,370,378,364,336,
      484,488,476,472,484,476,460,466,454,463,478,481,474,475,475,457,455,444,443,436,416,400,407,391,402,385,388,363,365,363,357,
      474,483,489,467,489,470,459,455,451,459,476,480,479,493,466,448,457,443,443,434,420,405,392,380,390,368,367,362,376,384,359,
      469,472,476,466,465,460,457,453,453,451,470,479,466,485,470,453,441,434,440,434,432,405,376,370,367,392,391,374,360,357,350,
      484,470,466,466,468,470,465,465,474,474,469,472,449,462,467,454,431,444,439,424,410,398,376,371,366,390,376,363,357,370,384,
      476,462,459,464,461,472,470,470,486,479,467,461,442,470,448,448,422,434,437,423,400,395,368,363,360,367,379,385,379,395,392,
      475,459,452,450,452,465,474,468,477,465,447,453,439,438,443,452,424,418,416,398,385,380,371,362,366,404,402,385,389,385,393,
      475,463,467,447,457,454,468,467,472,458,446,446,441,430,447,444,422,405,412,415,398,386,378,370,375,386,385,388,388,403,434,
      500,470,481,441,447,441,444,463,460,451,443,445,441,414,419,429,435,410,423,422,406,389,382,390,381,383,428,429,430,402,381,
      492,477,459,448,442,441,441,462,450,443,440,442,447,439,434,440,438,417,429,438,410,392,391,397,381,399,435,439,377,373,376,
      506,480,463,448,444,440,444,469,459,440,455,447,463,486,435,450,449,420,422,416,407,403,397,391,385,374,370,370,381,390,384,
      513,495,474,445,439,442,443,461,477,469,463,458,464,485,461,454,442,427,423,424,411,416,399,395,406,371,388,407,428,397,389,
      510,501,472,473,440,441,461,481,490,514,493,491,474,475,467,463,457,459,419,422,425,391,379,412,456,430,424,425,421,404,399,
      499,493,483,492,470,449,479,496,500,508,498,494,481,477,486,484,489,451,412,399,384,407,414,440,446,424,410,421,426,430,429,
      499,491,484,487,487,461,484,502,497,504,521,495,481,469,482,459,441,415,412,417,423,439,446,434,436,435,440,450,438,444,457,
      506,501,490,486,487,477,482,488,510,532,520,505,491,464,465,451,456,447,454,441,450,444,449,455,444,424,457,465,478,473,473,
      505,531,518,499,488,501,492,477,489,499,472,445,455,475,490,476,463,466,449,444,448,465,480,463,465,348,457,480,485,486,484,
      512,535,523,518,503,497,486,481,458,429,422,446,456,501,494,491,470,455,461,457,448,453,455,474,473,437,268,471,477,467,465,
      516,526,528,531,488,470,449,439,455,464,461,473,480,490,480,489,497,473,469,467,461,451,455,458,458,463,133,465,457,455,457,
      517,528,522,463,453,449,439,463,471,484,476,468,466,480,471,476,476,472,478,470,462,456,466,466,466,473,482,474,451,461,470,
      509,480,426,425,445,470,470,470,477,480,471,484,493,511,478,462,465,465,462,451,467,460,469,458,458,465,463,442,451,461,462,
      460,445,441,451,464,483,483,479,499,490,494,504,502,514,480,458,463,462,447,450,454,469,468,462,459,466,454,192,440,448,448,
      466,465,457,477,494,500,545,534,529,496,500,502,504,515,489,464,474,467,433,440,449,466,468,474,471,463,446,272,413,433,431,
      460,453,460,488,509,524,545,531,538,523,507,521,520,519,512,485,488,469,455,458,457,475,472,476,470,456,440,415,377,409,401,
      450,451,470,487,501,524,569,575,556,528,518,523,523,512,505,498,490,483,467,473,483,479,486,469,467,452,413,409,400,381,380,
    ]
  }
  // https://cyberjapandata.gsi.go.jp/xyz/dem5a_png/14/14371/6490.png
  if(i===14371&&j===6490){
    x0=5;z0=13;width=25
    rows=[
      3239,3254,3280,3354,3388,3462,3619,3693,3714,3771,3875,3931,3980,4055,4164,4318,4408,4463,4516,4607,4728,4745,4723,4756,4732,
      3228,3242,3276,3394,3406,3478,3640,3700,3714,3786,3853,3895,3985,4068,4244,4352,4387,4455,4546,4628,4713,4734,4758,4817,4909,
      3205,3229,3264,3402,3433,3557,3684,3736,3907,4166,4171,4066,4022,4211,4287,4341,4365,4413,4560,4663,4711,4759,4833,4938,4991,
      3227,3238,3274,3425,3454,3558,3738,3758,4162,4190,4195,4234,4250,4247,4277,4291,4322,4393,4458,4688,4768,4809,4884,4986,5020,
      3237,3242,3303,3442,3480,3625,3776,3778,4137,4175,4189,4235,4239,4247,4268,4285,4311,4372,4475,4608,4752,5009,5161,5152,5193,
      3284,3292,3412,3534,3588,3714,3784,3805,4117,4175,4194,4222,4234,4322,4327,4305,4310,4366,4522,4620,4746,4935,5280,5263,5148,
      3294,3377,3462,3561,3634,3706,3785,3842,4159,4179,4190,4212,4239,4401,4398,4349,4322,4375,4580,4822,4829,4957,5301,5335,5334,
      3333,3381,3531,3635,3669,3707,3773,3867,4148,4177,4233,4244,4243,4481,4424,4339,4390,4511,4671,4802,4863,5165,5308,5302,5255,
      3359,3420,3568,3671,3686,3715,3761,3819,4149,4160,4187,4214,4227,4500,4427,4331,4339,4398,4691,4841,4884,5240,5313,5304,5287,
      3374,3425,3560,3601,3658,3742,3765,3786,4144,4158,4175,4193,4204,4514,4389,4449,4904,4771,4898,4899,4904,5107,5298,5311,5312,
      3341,3378,3567,3584,3641,3716,3741,3779,4154,4159,4175,4186,4215,4290,4323,4444,4911,4911,4908,4910,4922,5193,5273,5302,5418,
      3303,3349,3563,3560,3631,3678,3730,3860,4162,4171,4174,4187,4194,4155,4202,4246,4249,4263,4853,4943,4942,5213,5279,5312,5444,
      3299,3362,3539,3561,3595,3689,3733,3851,4148,4173,4171,4172,4167,4164,4167,4233,4235,4268,4853,4949,4956,5216,5263,5308,5450,
      3281,3349,3527,3526,3586,3710,3709,3743,3971,4036,4050,4102,4171,4184,4205,4223,4226,4289,4746,4936,4985,5236,5281,5315,5432,
      3270,3333,3474,3505,3553,3644,3670,3710,3848,3922,4045,4069,4171,4211,4211,4220,4221,4237,4838,4888,5029,5242,5279,5298,5453,
      3249,3316,3438,3466,3519,3616,3635,3683,3868,3959,4050,4094,4166,4207,4202,4211,4220,4240,4802,4917,5058,5228,5272,5276,5557,
      3222,3303,3411,3443,3489,3601,3605,3732,3933,4012,4067,4103,4183,4201,4214,4211,4235,4557,4831,4906,4981,5218,5265,5276,5592,
      3178,3230,3292,3384,3425,3472,3557,3722,3950,4031,4058,4130,4154,4167,4202,4251,4331,4593,4814,4879,4936,5186,5287,5379,5554,
      3113,3195,3258,3317,3363,3400,3483,3582,3752,3865,4000,4045,4087,4161,4206,4268,4385,4639,4780,4814,5124,5223,5303,5368,5425,
      3112,3156,3271,3337,3373,3392,3460,3578,3789,3844,3902,3977,4056,4144,4241,4293,4389,4517,4641,4760,5043,5208,5314,5346,5364,
      3100,3128,3200,3319,3371,3370,3514,3779,3857,3905,3951,3989,4074,4154,4238,3879,3760,3855,4560,4744,5081,5132,5319,5343,5357,
      3104,3121,3170,3273,3356,3419,3531,3773,3901,3908,3908,3967,4034,4048,3744,3737,3750,3762,3928,4738,5087,5130,5306,5338,5339,
      3084,3099,3159,3298,3365,3480,3559,3814,3847,3875,3888,3974,4017,3796,3724,3722,3731,3742,4503,4734,5089,5161,5280,5343,5472,
      3076,3102,3158,3344,3405,3472,3560,3821,3851,3844,3889,3957,3989,4046,4278,4444,4513,4554,4707,4724,4874,5056,5196,5360,5476,
      3070,3096,3176,3322,3396,3467,3574,3828,3856,3861,3902,3966,3991,4050,4304,4477,4521,4532,4614,4719,4999,5045,5101,5183,5402,
    ]
  }
  if(!rows)return
  if(rows.length!==width*(tokyo?69:25)||raw.length!==65536)return
  // Tokyo index 20 is row 194, index 29 is 203 and index 68 is 320.
  // Blend in shared coordinates, writing only inside this tile's buffer.
  const start=tokyo&&j===6451?256:0
  const x1=x0+3*(width-1),z1=tokyo?320:z0+3*(rows.length/width-1)
  for(let z=Math.max(z0+1,start);z<Math.min(z1,start+256);z++)for(let x=x0+1;x<x1;x++){
    const u=(x-x0)/3,v=!tokyo||z<=194?(z-z0)/3:z<=203?20+(z-194):29+(z-203)/3,col=Math.floor(u),row=Math.floor(v)
    const k=row*width+col,a=rows[k],b=rows[k+1],c=rows[k+width],d=rows[k+width+1]
    if(!tokyo&&Math.min(a,b,c,d)<0)continue
    const lerp=T.MathUtils.lerp
    const metres=lerp(lerp(a,b,u-col),lerp(c,d,u-col),v-row)*.01
    // Blend before the common outlier filter, station grade and triangle
    // interpolation. Both sides of a tile seam use the same survey.
    const index=(z-start)*256+x
    if(raw[index]<=-96)continue
    const edge=Math.min(x-x0,x1-x,z-z0,z1-z)
    const weight=tokyo?T.MathUtils.smoothstep(Math.min(x-x0,x1-x,z-z0),0,18)*
      T.MathUtils.smoothstep(z1-z,0,48):T.MathUtils.smoothstep(edge,0,18)
    raw[index]=lerp(raw[index],metres-96,weight)
  }
}


// Warm limestone, shaded slate and cooler foliage. Keep non-ground cover unchanged.
const groundTones={...tones,
  grounds:[.48,.401,.29],hard:[.306,.329,.39],urban:[.414,.367,.336],
  grass:[.166,.445,.19],woods:[.075,.27,.145],scrub:[.284,.403,.18],
  stone:[.303,.314,.388],sand:[.79,.564,.285]
};
// At Berkeley Central the eastern stack floor is below Shattuck grade.
// Scope the two bands to this district's height sampler and the actual
// mounted block. Another simultaneous excavation keeps its own uniforms.
const readingSurfaces=new WeakMap();
export function bindReadingSlab(ground,group,axes,bands){
  const state=readingSurfaces.get(ground);
  if(!state)return;
  function mount(){
    state.owner=group;
    state.frame.fromArray(axes);
    state.main.fromArray(bands[0]);
    state.north.fromArray(bands[1]);
  }
  function retire(){
    if(state.owner!==group)return;
    state.owner=null;
    state.main.set(0,0,0,0);
  }
  group.addEventListener('added',mount);
  group.addEventListener('removed',retire);
  if(group.parent)mount();
}

// Compact active prefix per survey. Only scene attachment changes the slots.
// Existing library and museum masks have their own guaranteed capacity.
const visitSurfaces=new WeakMap();
const visitLimit=8;
function visitSlots(){
  const mounted=new Set();
  const count={value:0},data={value:new Float32Array(12*visitLimit)};
  function pack(){
    let n=0;
    for(const slab of mounted){
      if(n===visitLimit)break;
      data.value.set(slab,12*n++);
    }
    count.value=n;
  }
  return {count,data,mounted,pack};
}

// axes = [surveyX,surveyZ,cos(yaw),sin(yaw)] in the ground sampler frame.
// One or two [left,right,near,far] rectangles in local metres, depth = -Z.
// Bind once per slab on the actual streamed group. Multiple sites may share
// a group. Return a release function for permanent disposal before removal.
export function bindVisitSlab(ground,group,axes,bands){
  const state=visitSurfaces.get(ground);
  if(!state)return;
  const slab=new Float32Array(12);
  slab.set(axes);
  slab.set(bands[0],4);
  slab.set(bands[1]??bands[0],8);
  function mount(){
    if(state.mounted.has(slab))return;
    state.mounted.add(slab);
    // Extra mounts wait in insertion order without evicting a live floor.
    if(state.mounted.size<=visitLimit)state.pack();
    else if(state.mounted.size===visitLimit+1)console.warn('Visit slab capacity reached',visitLimit);
  }
  function retire(){
    if(state.mounted.delete(slab))state.pack();
  }
  group.addEventListener('added',mount);
  group.addEventListener('removed',retire);
  if(group.parent)mount();
  return ()=>{
    group.removeEventListener('added',mount);
    group.removeEventListener('removed',retire);
    retire();
  };
}

// One repeatable texture packs paving, fractured stone, granular soil and wind ridges.
// Use metres in the world frame to keep seams fixed when the grid recentres.
function surfaceMaterial(lighting,origin,forumFrame,forumSize,forumWing,reading,visits){
  const side=256,bytes=new Uint8Array(side*side*4);
  let seed=491;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const sites=Array.from({length:64},()=>[.15+random()*.7,.15+random()*.7,random()]);
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const grain=random()-.5;
    const u=x/32+.13*Math.sin(y*.098175)+.03*grain,v=y/32+.12*Math.sin(x*.147262);
    let first=10,second=10,shade=0;
    for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++)for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++){
      const [a,b,t]=sites[(i&7)+8*(j&7)],d=(u-i-a)**2+(v-j-b)**2;
      if(d<first){second=first;first=d;shade=t}
      else if(d<second)second=d;
    }
    const k=(x+y*side)*4,rowX=(x+32*((y>>5)&1))%side,px=rowX%64,py=y%32;
    bytes[k]=(px===0||py===0?80:px===1||py===1?154:120+sites[(rowX>>6)+4*(y>>5)][2]*17)+grain*12;
    const a=x*Math.PI/128,b=y*Math.PI/128;
    const vein=Math.sin(5*a+8*b+2*Math.sin(3*a-b)+.3*Math.sin(18*b));
    const patch=Math.sin(3*a+2*b+Math.sin(4*b))+Math.cos(7*b-2*a+Math.sin(5*a));
    const pebble=first<.018?16:first<.031?-13:0;
    bytes[k+1]=(second-first<.042?65:second-first<.105?152:104+shade*44)
      +grain*23+patch*4+(vein>.968?14:vein>.87?-5:0);
    bytes[k+2]=128+grain*28+patch*7+(shade-.5)*17+pebble;
    const ridge=14*b+4*a+1.6*Math.sin(3*a+b)+.6*Math.cos(6*a-4*b);
    bytes[k+3]=128+10*Math.sin(ridge)+4*Math.sin(2*ridge)+grain*13+patch*3;
  }
  const map=new T.DataTexture(bytes,side,side);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=new T.MeshToonMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    lighting?.attach(shader);
    shader.uniforms.visitCount=visits.count;
    shader.uniforms.visitData=visits.data;
    shader.uniforms.readingFrame={value:reading.frame};
    shader.uniforms.readingMain={value:reading.main};
    shader.uniforms.readingNorth={value:reading.north};
    shader.uniforms.forumFrame={value:forumFrame};
    shader.uniforms.forumSize={value:forumSize};
    shader.uniforms.forumWing={value:forumWing};
    shader.uniforms.detailMap={value:map};
    shader.uniforms.surveyOrigin={value:origin};
    shader.vertexShader='uniform vec3 surveyOrigin; attribute vec3 surfaceMix; varying vec2 detailUV; varying vec3 groundMix;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 at=position.xz+modelMatrix[3].xz;
      detailUV=at/8.;groundMix=surfaceMix;
      // Tuck the underlay under the fine mesh only after computing normals.
      vec2 d=vec2(425.,400.)-abs(at-surveyOrigin.xz+vec2(85.,45.));
      float rim=min(d.x,d.y);
      transformed.y-=.18*smoothstep(-10.,0.,rim)+3.*smoothstep(10.,30.,rim);
    `);
    const campusCut=floorCutout('detailUV*8.-surveyOrigin.xz',shader);
    shader.fragmentShader='uniform int visitCount; uniform vec4 visitData['+(3*visitLimit)+']; uniform vec4 readingFrame,readingMain,readingNorth; uniform vec4 forumFrame; uniform vec2 forumSize; uniform vec4 forumWing; uniform vec3 surveyOrigin; uniform sampler2D detailMap; varying vec2 detailUV; varying vec3 groundMix;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${campusCut}
      for(int slot=0;slot<visitCount;slot++){
        vec4 basis=visitData[3*slot];
        vec4 a=visitData[3*slot+1], b=visitData[3*slot+2];
        vec2 delta=detailUV*8.-surveyOrigin.xz-basis.xy;
        vec2 p=vec2(dot(delta,vec2(basis.z,-basis.w)),-dot(delta,basis.wz));
        if((p.x>=a.x && p.x<=a.y && p.y>=a.z && p.y<=a.w) ||
           (p.x>=b.x && p.x<=b.y && p.y>=b.z && p.y<=b.w)) discard;
      }
      if(readingMain.y>readingMain.x){
        vec2 rel=detailUV*8.-surveyOrigin.xz-readingFrame.xy;
        vec2 room=vec2(dot(rel,vec2(readingFrame.z,-readingFrame.w)),
                       -dot(rel,readingFrame.wz));
        if((room.x>=readingMain.x && room.x<=readingMain.y && room.y>=readingMain.z && room.y<=readingMain.w) ||
           (room.x>=readingNorth.x && room.x<=readingNorth.y && room.y>=readingNorth.z && room.y<=readingNorth.w)) discard;
      }
      if(forumSize.x>0.){
        vec2 deltaForum=detailUV*8.-surveyOrigin.xz-forumFrame.xy;
        vec2 atForum=vec2(dot(deltaForum,vec2(forumFrame.z,-forumFrame.w)),
                          dot(deltaForum,forumFrame.wz));
        // Optional adjoining slab in the same local axes. Keep terrain
        // in the two outside corners of a stepped footprint.
        if(all(lessThanEqual(abs(atForum),forumSize)) ||
           (forumWing.z>0. && all(lessThanEqual(abs(atForum-forumWing.xy),forumWing.zw)))) discard;
      }
      vec4 small=texture2D(detailMap,detailUV.xy);
      vec4 broad=texture2D(detailMap,detailUV.yx*.375);
      float base=mix(small.b*.77+broad.b*.23,small.r,groundMix.x);
      float mineral=broad.g*.66+small.g*.34;
      float grit=mix(base,mineral,groundMix.y);
      grit=mix(grit,small.a*.85+broad.b*.15,groundMix.z);
      diffuseColor.rgb*=grit*1.992+(broad.b-.5)*vec3(.55,.09,-.42);
    `);
  };
  return mat;
}

// Fushimi Inari, Popular start 34.96711483,135.77232414. Centimetres
// at 10 m intervals east from -130 m and south from -120 m. GSI pixel
// containing each vertex. The NE rows stop before the DEM5A data gap.
// 出典：国土地理院「標高タイル（基盤地図情報数値標高モデル DEM5A）」を加工して作成
// https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/28742/12982.txt
// https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/28742/12983.txt
// https://maps.gsi.go.jp/development/hyokochi.html
// Checked 2026-12-28. Coarser DEM10B also rises east but smooths out
// the court. DEM5A resolves the terraces, not individual stone risers.
const inariHeights=[
  [3164,3169,3215,3258,3353,3497,3498,3536,3537,3554,3593,3716,3700,3729,3749,3784,3857,3850,3884,3930,3973,4042,4194],
  [3150,3159,3202,3267,3308,3455,3439,3481,3510,3552,3595,3678,3668,3722,3733,3777,3863,3850,3881,3902,4042,4179,4264],
  [3142,3150,3195,3237,3270,3295,3320,3397,3456,3550,3566,3581,3609,3654,3712,3760,3892,3878,3909,3942,4138,4284,4307],
  [3142,3147,3184,3206,3253,3280,3317,3368,3405,3522,3537,3529,3572,3547,3709,3828,3962,3954,3964,3984,4145,4237,4281],
  [3137,3145,3183,3197,3242,3335,3342,3363,3368,3412,3432,3469,3497,3611,3763,3807,3988,3983,3981,4024,4118,4167,4252],
  [3125,3144,3185,3203,3247,3313,3366,3370,3375,3385,3401,3448,3488,3701,3843,3939,4032,4035,4050,4067,4178,4236,4275],
  [3122,3135,3178,3191,3223,3360,3398,3373,3330,3548,3545,3531,3524,3664,3781,3873,4043,4056,4066,4072,4219,4273,4271,4264,4310,4604,4652,4660,4679,4710,4725,4764,4781,4741],
  [3111,3127,3167,3165,3243,3365,3410,3425,3406,3573,3641,3603,3608,3630,3785,3871,4034,4057,4062,4080,4175,4262,4250,4277,4422,4609,4673,4704,4747,4766,4797,4964,4922,4885],
  [3098,3113,3183,3223,3325,3372,3405,3475,3625,3646,3639,3632,3671,3649,3766,3857,3992,4028,4044,4063,4131,4221,4227,4265,4415,4637,4695,4774,4910,5095,5188,5383,5352,5308],
  [3087,3089,3115,3199,3322,3372,3379,3486,3630,3634,3634,3632,3712,3713,3720,3830,3959,3976,4027,4069,4175,4224,4224,4248,4356,4696,4753,4962,5134,5202,5353,5430,5430,5430],
  [3080,3082,3114,3179,3287,3360,3385,3484,3509,3572,3631,3623,3681,3726,3725,3820,3968,3980,4016,4052,4221,4229,4228,4238,4312,4737,4781,5033,5155,5177,5339,5426,5427,5429],
  [3069,3078,3159,3165,3271,3309,3348,3456,3475,3513,3630,3602,3612,3680,3719,3827,3981,3990,4011,4025,4215,4227,4230,4235,4264,4742,4818,5000,5141,5192,5279,5392,5416,5436],
  [3065,3069,3120,3137,3208,3254,3291,3378,3414,3469,3527,3554,3594,3659,3725,3838,3982,3992,4019,4022,4211,4222,4228,4239,4312,4697,4851,5018,5138,5201,5286,5393,5402,5410],
  [3053,3052,3088,3124,3184,3250,3291,3353,3404,3478,3529,3650,3657,3660,3724,3816,3979,3993,4008,4022,4192,4205,4214,4239,4327,4633,4827,5019,5136,5193,5331,5540,5564,5468],
  [3063,3050,3119,3162,3223,3291,3330,3399,3442,3586,3648,3657,3658,3670,3737,3897,3976,4002,4018,4036,4148,4188,4207,4242,4278,4585,4764,4972,5085,5178,5286,5506,5543,5404],
  [3074,3055,3099,3127,3237,3312,3349,3441,3541,3634,3676,3680,3681,3695,3751,3976,4001,4021,4034,4080,4146,4185,4224,4311,4274,4363,4687,4881,4996,5118,5181,5352,5361,5258],
  [3075,3069,3104,3145,3314,3360,3387,3458,3636,3695,3697,3698,3699,3707,3773,3916,4022,4059,4043,4090,4127,4154,4254,4353,4305,4418,4671,4811,4915,5030,5092,5206,5198,5144],
  [3094,3079,3133,3172,3320,3396,3415,3459,3565,3710,3711,3718,3722,3694,3838,3859,3959,4023,4027,4133,4148,4147,4207,4401,4452,4616,4699,4769,4795,4877,4932,5006,4985,5006],
  [3132,3085,3125,3189,3295,3399,3425,3459,3502,3677,3732,3739,3727,3650,3856,3868,3953,4004,4000,4148,4154,4147,4200,4402,4430,4596,4677,4726,4723,4805,4820,4874,4898,4997],
  [3136,3089,3142,3194,3302,3396,3417,3460,3461,3620,3733,3728,3724,3708,3846,3853,3931,3957,3983,4143,4147,4141,4246,4393,4407,4479,4561,4609,4640,4677,4693,4841,4878,4995],
  [3149,3101,3130,3173,3266,3360,3376,3420,3444,3548,3683,3724,3717,3715,3775,3826,3896,3921,3972,4079,4129,4137,4259,4376,4407,4449,4503,4540,4597,4642,4655,4817,4858,4946],
  [3166,3110,3116,3165,3260,3347,3373,3407,3430,3533,3598,3730,3702,3710,3771,3817,3888,3901,3990,4067,4108,4167,4231,4311,4391,4421,4482,4521,4576,4619,4661,4833,4829,4912],
  [3216,3143,3131,3109,3208,3325,3361,3414,3416,3534,3571,3586,3691,3691,3726,3782,3864,3879,3976,4074,4102,4165,4190,4242,4408,4385,4449,4499,4552,4642,4655,4669,4658,4746],
  [3214,3186,3141,3086,3193,3308,3344,3386,3395,3468,3537,3533,3659,3662,3725,3763,3811,3862,3966,4067,4082,4133,4184,4239,4340,4369,4445,4476,4524,4628,4638,4615,4614,4630],
  [3174,3229,3217,3202,3244,3265,3316,3358,3365,3409,3459,3501,3599,3608,3676,3718,3809,3824,3939,4040,4065,4137,4172,4229,4255,4329,4396,4447,4444,4450,4466,4574,4582,4573],
];
function inariGround(a,b,y){
  const east=(a-37.72841583)*7.82983766,south=(b-125.85187985)*7.82983766;
  const {smoothstep,lerp}=T.MathUtils;
  const edge=Math.hypot(Math.max(0,-30-east,east-100),Math.max(0,Math.abs(south)-20));
  if(edge>=100)return y;
  const gap=smoothstep(-south,10,60)*smoothstep(east,0,90);
  if(gap>=1)return y;
  const u=13+east/10,v=12+south/10,i=Math.min(32,Math.floor(u)),j=Math.min(23,Math.floor(v));
  const row=r=>lerp(r[i],r[Math.min(i+1,r.length-1)],u-i);
  const ground=lerp(row(inariHeights[j]),row(inariHeights[j+1]),v-j)*.01-96;
  return lerp(y,ground,(1-smoothstep(edge,0,100))*(1-gap));
}

export function terrain(world,survey,invalidate,frame,lighting){
  const tiles=new Map(),clamp=T.MathUtils.clamp;
  // Keep unwrapped columns distinct at the date line. Rows are in [0,N).
  const tileKey=(i,j)=>i*N+j;
  const reach=1600,step=160,segments=320,stride=segments+1;
  const geo=new T.PlaneGeometry(2*reach,2*reach,segments,segments);
  geo.rotateX(-Math.PI/2);
  // The ground and water shaders derive UVs from world positions. Positions
  // stay at full precision for feet and roads, including at tile boundaries.
  geo.deleteAttribute('uv');
  if(compactGraphics)geo.setAttribute('normal',new T.BufferAttribute(new Int16Array(geo.attributes.position.count*3),3,true));
  const {position:pos,normal}=geo.attributes;
  const ColorArray=compactGraphics?Uint16Array:Float32Array;
  const rgb=new T.BufferAttribute(new ColorArray(pos.count*3),3,compactGraphics);
  const colorScale=compactGraphics?65535:1;
  geo.setAttribute('color',rgb);
  // Surface weights at a vertex are binary. Normalized bytes interpolate
  // exactly like floats and cut the streaming cost of this buffer by 75%.
  const mix=new T.BufferAttribute(new Uint8Array(pos.count*3),3,true);
  geo.setAttribute('surfaceMix',mix);
  for(const attr of [pos,normal,rgb,mix])attr.setUsage(T.DynamicDrawUsage);
  const forumFrame=new T.Vector4(),forumSize=new T.Vector2(),forumWing=new T.Vector4(0,0,0,0);
  const reading={frame:new T.Vector4(),main:new T.Vector4(0,0,0,0),north:new T.Vector4()};
  readingSurfaces.set(height,reading);
  const visits=visitSlots();
  visitSurfaces.set(height,visits);
  const surface=surfaceMaterial(lighting,world.position,forumFrame,forumSize,forumWing,reading,visits);
  // The vertex shader lowers the underlay by up to 3.18 m at the survey.
  const land=groundChunks(geo,surface,-2,3.2);
  const water=waterLife(frame);
  water.attach(surface);
  world.add(land.root);
  let settle,revision=0,cx=Infinity,cz=Infinity,changed=true,retry=0;
  // Surface elevation includes the pyramid stones. Restore the rock platform
  // before placing the models. Use the three corresponding platform estimates
  // in Nell & Ruggles, table 12, rather than the surrounding rock elevations.
  // https://arxiv.org/pdf/1302.5622#page=37. DEM datum is -96 m.
  const pyramids=Object.values(outdoorArt).filter(w=>w.model==='pyramid');
  let plateau=[],gridX,gridZ,gridSpan;
  // Keep the signed DEM for the map. Only the walkable mesh stops at sea level.
  const surfaceValue=(data,index)=>Math.max(-96,data[index]);
  function sample(x,z){
    const edge=Math.max(-510-x,x-340,-445-z,z-355);
    if(edge<=0)return survey(x,z);
    const {span,ox,oz}=frame;
    const u=ox+x/span,v=oz+z/span;
    const i=Math.floor(u),j=Math.floor(v);
    const tile=j>=0&&j<N&&tiles.get(tileKey(i,j))?.data;
    // Match the loaded Jianshe Road elevation (~1 m above sea level)
    // during cold arrival. The stock 96 m fallback otherwise leaves the
    // player in the air when the first terrain tile replaces the street.
    let approach=0,streetGrade=0,streetBlend=1;
    if((i===13658||i===13657)&&(j===6713||j===6714)){
      const east=(u-13658.033228914)*2099.6714,south=(v-6714.193479470)*2099.6714;
      const x=.72629*east+.6874*south,z=.72629*south-.6874*east,r=Math.hypot(east,south);
      const centre=x<0?Math.min(186,90+Math.max(0,-x-370)*.25):50+Math.max(0,x-377)*.354;
      // Keep the mapped Lianhuazhuang–Qianyuan loop and Hengtang
      // branch on the same low datum as their steps and doors.
      const loop=Math.max(295-z,z-845,-500-x,x-366);
      const margin=Math.min(r-445,loop,Math.max(Math.abs(z-centre)-165,-x-948,x-1085));
      streetGrade=-95+Math.min(5.25,.014*Math.max(0,r-70));
      streetBlend=T.MathUtils.smoothstep(margin,0,95);
      if(!streetBlend)return streetGrade;
      if(!tile)approach=1-streetBlend;
    }
    const a=(u-i)*256-.5,b=(v-j)*256-.5;
    const col=Math.floor(a),row=Math.floor(b),dx=a-col,dz=b-row;
    let y;
    if(tile&&col>=0&&col<255&&row>=0&&row<255){
      const k=col+row*256;
      y=(surfaceValue(tile,k)*(1-dx)+surfaceValue(tile,k+1)*dx)*(1-dz)+(surfaceValue(tile,k+256)*(1-dx)+surfaceValue(tile,k+257)*dx)*dz;
    }else if(tile){
      // DEM samples sit at pixel centres. The half-pixel on either side
      // of a boundary must interpolate the same pair of heights.
      const read=(c,r)=>{
        const ty=j+(r>>8),other=ty>=0&&ty<N&&tiles.get(tileKey(i+(c>>8),ty))?.data;
        return other?surfaceValue(other,(r&255)*256+(c&255)):surfaceValue(tile,clamp(r,0,255)*256+clamp(c,0,255));
      };
      y=(read(col,row)*(1-dx)+read(col+1,row)*dx)*(1-dz)+(read(col,row+1)*(1-dx)+read(col+1,row+1)*dx)*dz;
    }else{
      // Continue the nearest loaded contour while its neighbour is arriving.
      if(!tiles.size)return frame.home?survey(x,z):-95*approach;
      const ca=clamp(col,0,254),cb=clamp(row,0,254);
      let weight=0,sum=0;
      for(let side=-1;side<=1;side+=2){
        const across=tiles.get(tileKey(i+side,j))?.data;
        const along=j+side>=0&&j+side<N&&tiles.get(tileKey(i,j+side))?.data;
        if(across){
          const k=cb*256+(side<0?255:0),w=1/(.01+(side<0?a+.5:255.5-a)**2);
          sum+=T.MathUtils.lerp(surfaceValue(across,k),surfaceValue(across,k+256),clamp(b-cb,0,1))*w;weight+=w;
        }
        if(along){
          const k=(side<0?255:0)*256+ca,w=1/(.01+(side<0?b+.5:255.5-b)**2);
          sum+=T.MathUtils.lerp(surfaceValue(along,k),surfaceValue(along,k+1),clamp(a-ca,0,1))*w;weight+=w;
        }
      }
      if(!weight)return frame.home?survey(x,z):-95*approach;
      y=T.MathUtils.lerp(sum/weight,-95,approach);
    }
    // Apply at mesh corners so roads, feet and the rendered triangles agree.
    // Seoul, Geunjeongjeon. Terrarium 14/13970/6344, 2026-12-28:
    // column 220 reads 43.7 m on the hall (row 12), 40.1 by the steps
    // (15), 39.2 in the open court (19). Use the court sample for both
    // mesh and walking triangles. Estimated extent includes one mesh cell
    // past the cloister before blending into the neighbouring palace.
    if(tile&&i===13970&&j===6344&&a>205&&a<237&&b<34){
      const east=(a-220.663174)*7.57222,south=(b-12.260780)*7.57222;
      const x=.999196*east+.04010*south,z=.999196*south-.04010*east;
      const d=Math.hypot(Math.max(0,Math.abs(x)-59),Math.max(0,-43-z,z-101));
      if(d<49)y=T.MathUtils.lerp(surfaceValue(tile,19*256+220),y,T.MathUtils.smoothstep(d,14.2,49));
    }
    if(i===14371&&j===6491&&tile)y=inariGround(a,b,y);
    if(i===14549&&j===6452&&tile)y=shibuyaGround(a,b,y);
    // Jaipur, Sarvato Bhadra. OSM 455721904. The 5d157ebefb south
    // approach rose like a wall: Terrarium 14/11642/6918 column 211
    // reads 437.0 m at court row 201 and 441.7 m at row 196. The
    // highest stair datum was spilling this roof return into a 4 m apron.
    // Estimate a common grade from the open south court. Include one
    // mesh triangle beyond the apron, fading before Mubarak Mahal.
    if(tile&&i===11642&&j===6918&&a>202&&a<221&&b>189&&b<208){
      const east=(a-211.5308724)*8.51885,south=(b-198.1408158)*8.51885;
      const x=.97454*east+.22424*south,z=.97454*south-.22424*east;
      const d=Math.hypot(Math.max(0,Math.abs(x)-22.6),Math.max(0,Math.abs(z)-22.6));
      if(d<30)y=T.MathUtils.lerp(surfaceValue(tile,201*256+211),y,T.MathUtils.smoothstep(d,14.2,30));
    }
    // Jantar Mantar. A single physical datum for the equatorial arcs,
    // south flight, enclosure and east walk. Terrarium 14/11642/6918
    // row 224 rises 436.9 -> 439.5 m between columns 222 and 227.
    // Use the centre sample, not the adjacent roof returns. Keep a
    // triangle of level support beyond the survey edges before blending.
    if(tile&&i===11642&&j===6918&&a>214&&a<233&&b>214&&b<234){
      const east=(a-223.53743744)*8.52,south=(b-223.99794704)*8.52;
      const apron=Math.hypot(Math.max(0,Math.abs(east)-23.5),Math.max(0,Math.abs(south)-23));
      if(apron<42)y=T.MathUtils.lerp(surfaceValue(tile,224*256+224),y,T.MathUtils.smoothstep(apron,14.2,42));
    }
    // Kanda Myojin public court and the two entry aprons. Terrarium reads
    // roof heights of 27–39 m here. GSI DEM5A ground 20.0–20.4 m (2026-12-28)
    // https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29105/12900.txt
    // https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29105/12901.txt
    // Allow one 10 m triangle around the mounted floors, across the tile seam.
    if(tile&&(i===14552||i===14553)&&j===6450){
      const east=(u-14552.992426666666)*1986.3,south=(v-6450.495333394515)*1986.3;
      const d=Math.hypot(Math.max(0,-72-east,east-7),Math.max(0,-49-south,south-41));
      if(d<52)y=T.MathUtils.lerp(20.2-96,y,T.MathUtils.smoothstep(d,0,52));
    }
    // Akihabara Electric Town, unpaid 1F passage. Terrarium 14/14553/6450
    // (2026-12-28): raw Terrarium north paving is ~8.9 m, but the
    // mixed roof return rises to ~14.8 m at the south sill and ~17 m
    // just beyond it. Use the measured south landing as the level tie.
    // Both aprons must meet the same deck. This raises the north edge
    // ~0.43 m above DEM5A, eased onto the surrounding ground over 18 m.
    // OSM / OpenFreeMap 20261220_080001_pt, road 13107825222 runs
    // along z=44, turns at x=2 and joins both carriageways at z=111–118.
    // The old 18 m transition at z=54 climbed straight into roof returns.
    // Absolute grades adapted from GSI Japan DEM5A, sampled 2026-12-28:
    // https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29106/12901.txt
    // Keep one shared station datum and a full mesh cell around its aprons.
    if(i===14553&&j===6450&&tile&&a>22&&a<74&&b>166&&b<198){
      const x=(a-51.28416)*7.75932,z=(b-175.373)*7.75932;
      // Support the shopfronts, parallel alleys and full junction, then
      // feather into the surrounding mesh beyond the intersecting streets.
      const edge=Math.hypot(Math.max(0,-132-x,x-78),Math.max(0,22-z,z-136));
      // Stop the profile before the river. Ease the small difference
      // between the plaza plane and adjoining ground, not the roof DEM.
      const station=Math.hypot(Math.max(0,-15.2-x,x-19.7),Math.max(0,-18-z,z-54))
      const weight=(1-T.MathUtils.smoothstep(edge,0,40))*
        T.MathUtils.smoothstep(x,-150,-132)*(1-T.MathUtils.smoothstep(z,138,164))
      const centre=1-T.MathUtils.smoothstep(Math.abs(x),8,18)
      const bank=centre*T.MathUtils.smoothstep(z,118,138)
      const fit=Math.max(weight,1-T.MathUtils.smoothstep(station,0,18),
        bank*(1-T.MathUtils.smoothstep(z,158,166)))
      if(fit>0){
        const lerp=T.MathUtils.lerp;
        // Centreline at 54, 70, 90, 110 and 118 m. The 54 m tie
        // interpolates 4.24 at 50 and 4.15 at 60. Preserve the fall
        // towards the junction and the slight rise on its western arm.
        const profile=(a,b,c,d,e)=>z<=54?a:z<70?lerp(a,b,(z-54)/16):
          z<90?lerp(b,c,(z-70)/20):z<110?lerp(c,d,(z-90)/20):lerp(d,e,Math.min(1,(z-110)/8));
        let grade=profile(4.20,3.98,3.65,3.30,3.27);
        if(x< -15){
          const alley=profile(4.14,3.88,3.50,3.34,3.31);
          grade=x> -36?lerp(grade,alley,(-15-x)/21):
            lerp(alley,profile(3.79,3.75,3.68,3.93,4.02),Math.min(1,(-36-x)/74));
        }else if(x>20){
          grade=lerp(grade,profile(3.64,3.59,3.39,3.06,3.06),Math.min(1,(x-20)/47));
        }
        // Full level on both aprons and the enclosing mesh corners.
        // South-axis GSI is 3.32 and 3.31 m at Popular +250 and +270 m.
        grade=lerp(grade,3.32-.01*T.MathUtils.smoothstep(z,138,158),bank)
        y=lerp(y,grade-96,fit);
      }
    }
    // Kwame Nkrumah Memorial Park museum, OSM 206834937. The DEM
    // contains the roof, not the sunken floor. Allow a terrain triangle
    // around the 17.86 x 17.16 m slab. Blend back before the tomb.
    if(i===8182&&j===7939&&tile){
      const east=(u-8182.784641706667)*2434.54288
      const south=(v-7939.286837650073)*2434.54288
      const across=-.7884*east+.6152*south,inward=.6152*east+.7884*south
      const margin=Math.max(Math.abs(across-.45)-23.2,-14.3-inward,inward-31.46)
      if(margin<10){
        // Approximate seven risers below the entrance plus slab cover.
        const bed=surfaceValue(tile,73*256+200)-1.27
        y=T.MathUtils.lerp(bed,y,T.MathUtils.smoothstep(margin,0,10))
      }
    }
    // Black Star Square (OSM 11529315). Terrarium includes a broad
    // 7 m rise under the Arch and the west seats. Use the open parade
    // centre at pixel (59,34) as the estimated continuous plaza datum.
    // Apply at shared mesh corners before road, avatar and model sampling.
    if(i===8183&&j===7939&&tile){
      const east=(u-8183.243293582223)*2434.533115;
      const south=(v-7939.178608627167)*2434.533115;
      const across=east*.97986742-south*.19964930;
      const north=-east*.19964930-south*.97986742;
      // Arch, parade floor and stand toes plus a terrain triangle margin.
      // Ease back into the survey before the roundabout and the coast.
      const distance=Math.hypot(Math.max(0,Math.abs(across)-150),
        Math.max(0,-20-north,north-214));
      if(distance<56){
        const datum=surfaceValue(tile,34*256+59);
        y=T.MathUtils.lerp(datum,y,T.MathUtils.smoothstep(distance,0,56));
      }
    }
    // Harris Theater, Upper Randolph. The visitor guide (Oct 2022,
    // pp 3–6) puts lobby 5 on the street and lobby 3 below it. Use the
    // sidewalk datum for the glass entrance. Allow a 10 m triangle skirt
    // around the 10 m wide lower lobby, depth 21.6–36 m inside the shell.
    // Relative cut is estimated. Do not lower the north sidewalk or rink.
    if(i===4204&&j===6089&&tile){
      const east=((u-i)-940.5/4096)*span,south=((v-j)-434.5/4096)*span;
      const across=(73*east-south)/Math.sqrt(5330),depth=(east+73*south)/Math.sqrt(5330);
      const edge=Math.max(Math.abs(across)-25,-19-depth,depth-47);
      if(edge<10){
        const street=surfaceValue(tile,25*256+58);
        const cut=5.1*T.MathUtils.smoothstep(depth,3,11)*(1-T.MathUtils.smoothstep(Math.abs(across),15.3,16));
        y=T.MathUtils.lerp(street-cut,y,T.MathUtils.smoothstep(edge,0,10));
      }
    }
    // Grainger Plaza bridges the lower rink and Chase Promenade. Keep
    // the slope beneath the roof. Estimate the relative levels from the
    // rink facade and six east risers, retaining the local DEM datum.
    if(i===4204&&j===6089&&tile){
      const east=(a-41.84913018)*span/256,south=(b-50.19552489)*span/256;
      const edge=Math.max(Math.abs(east+4)-34,Math.abs(south)-42);
      if(edge<19){
        const promenade=surfaceValue(tile,45+50*256);
        // The rear face of Millennium Hall is 11.072 m west of the
        // steel centre. Keep the next 10 m terrain vertex below the floor
        // across all three bays. Blend back under the deck, before its rim.
        const room=1-T.MathUtils.smoothstep(Math.abs(south),21.6,30);
        const grade=promenade-4.1*(1-T.MathUtils.smoothstep(east,-10+9.5*room,5+5*room));
        y=T.MathUtils.lerp(grade,y,T.MathUtils.smoothstep(edge,0,19));
      }
    }
    // Taihe Dian (39.9158956, 116.3908139). Terrarium includes the
    // terraces in its surface (~64 m at the hall vs ~54 m at the court).
    // The reviewed mesh already builds all three rises. Restore their
    // substrate before interpolating terrain, street and walking heights.
    if(i===13489&&j===6207&&tile){
      const east=(u-13489.075263715557)*1876.039027;
      const south=(v-6207.634535002883)*1876.039027;
      // Inverse of the plinth's -0.02646 rad plan rotation. Include
      // the wings, stair toes and one full 10 m terrain-cell margin.
      const c=Math.cos(-.02646),s=Math.sin(-.02646);
      const across=east*c+south*s,along=south*c-east*s;
      // Carry the same foundation through the upper terrace neck.
      const distance=Math.min(
        Math.hypot(Math.max(0,Math.abs(across)-81),Math.max(0,-36-along,along-104)),
        Math.hypot(Math.max(0,Math.abs(across+1.25)-32),Math.max(0,-93-along,along+22)),
        // Baohedian apron and porch share this substrate and 10 m cell margin.
        3*Math.hypot(Math.max(0,Math.abs(across+1.5)-63.5),Math.max(0,-130-along,along+73)),
        3*Math.hypot(Math.max(0,Math.abs(across+.55)-36),Math.max(0,-147.2-along,along+99.8)),
        // Include one complete terrain cell beyond the east toe only.
        4*Math.hypot(Math.max(0,Math.abs(across-40)-15),Math.max(0,Math.abs(along+58.45)-14))
      );
      if(distance<48){
        // Pixel centre 20,174 lies on open paving 9 m east and 88 m
        // south. Read the active tile in the same vertical datum as y.
        const grade=surfaceValue(tile,174*256+20);
        y=T.MathUtils.lerp(grade,y,T.MathUtils.smoothstep(distance,0,48));
      }
    }
    // Taihemen, between the two existing court corrections. Take the
    // open-court datums on this tile, not the building returns. The
    // 10 m terrain triangles under both flights share the gate datum.
    if(i===13489&&j===6207&&tile){
      const x=(u-13489.075263715557)*1876.039027-6.75;
      const z=(v-6207.634535002883)*1876.039027-215.15;
      const edge=Math.hypot(Math.max(0,Math.abs(x)-41),Math.max(0,Math.abs(z)-41));
      if(edge<37){
        const north=surfaceValue(tile,174*256+20),south=surfaceValue(tile,206*256+20);
        const datum=(north+south)/2;
        const grade=T.MathUtils.lerp(datum,z<0?north:south,T.MathUtils.smoothstep(Math.abs(z),41,78));
        y=T.MathUtils.lerp(grade,y,T.MathUtils.smoothstep(edge,0,37));
      }
    }
    // Huzhou. Terrarium 14/13657–8/6714 includes buildings. Approximate
    // the low street (1 m) rising to the outer blocks (~6 m) on both sides
    // of the tile seam. The same datum supports the lane sills and steps.
    if(streetBlend<1)y=T.MathUtils.lerp(streetGrade,y,streetBlend);
    // Meridian Gate. The surface tile includes the towers (68–70 m)
    // above the route. Read the open north bridge approach at 20,206
    // instead. Adjust the shared triangles before streets and feet sample.
    if(i===13489&&j===6207&&tile){
      const x=(u-13489.075263715557)*1876.039027-13.1;
      const z=(v-6207.634535002883)*1876.039027-393.7;
      const edge=Math.hypot(Math.max(0,Math.abs(x)-72),Math.max(0,-66-z,z-89));
      if(edge<40){
        const plaza=surfaceValue(tile,206*256+20);
        y=T.MathUtils.lerp(plaza,y,T.MathUtils.smoothstep(edge,0,40));
      }
    }
    // The coarse Corcovado DEM places the sanctuary on a 530 m slope.
    // Reconstruct the summit at the mapped chapel and lookout axis, with
    // one grid cell of support for the 10 m triangulation. The shoulders
    // are approximate. OSM 105667349, 1447517217 and the 709 m elevation
    // at https://www.gov.br/g20/pt-br/sobre-o-g20/cidades-sede/rio-de-janeiro-rj
    if(i===6225&&j===9265&&tile&&a>86&&a<147&&b>146&&b<201){
      const east=(a-113.16964338)*8.798212,south=(b-173.56013478)*8.798212;
      const along=.98687*east-.16149*south,across=.16149*east+.98687*south;
      const run=Math.hypot(across,along-clamp(along,0,49));
      const shoulder=Math.max(0,run-17.6);
      const level=709-96-shoulder*(1.31+.88*T.MathUtils.smoothstep(-across,5,34));
      y=T.MathUtils.lerp(Math.max(y,level),y,T.MathUtils.smoothstep(run,86,212));
    }
    if(gridX!==ox||gridZ!==oz||gridSpan!==span){
      gridX=ox;gridZ=oz;gridSpan=span;
      plateau=pyramids.map(w=>({w,at:frame.position(...w.center)}))
        .filter(({at})=>Math.abs(at[0])<15000&&Math.abs(at[1])<15000);
    }
    if(plateau.length)for(const {w,at} of plateau){
      const d=Math.max(Math.abs(x-at[0]),Math.abs(z-at[1]))-w.width/2;
      if(d<55)y=T.MathUtils.lerp(w.grade-96,y,T.MathUtils.smoothstep(d,12,55));
    }
    return edge>=75?y:T.MathUtils.lerp(survey(x,z),y,T.MathUtils.smoothstep(edge,5,75));
  }
  // Drape streamed streets and feet over the same triangle as the terrain.
  function height(x,z){
    if(x>=-510&&x<=340&&z>=-445&&z<=355)return survey(x,z);
    const a=Math.floor(x/10)*10,b=Math.floor(z/10)*10,u=(x-a)/10,v=(z-b)/10;
    // Every nearby street, rooftop and tree shares these same corners.
    // Keep feet and streets on the published mesh during a DEM refresh.
    const i=(a-cx+reach)/10,j=(b-cz+reach)/10;
    if(!changed&&i>=0&&j>=0&&i<segments&&j<segments){
      const k=(j*stride+i)*3+1,y=pos.array;
      const ends=u+v<=1?y[k]*(1-u-v):y[k+3*stride+3]*(u+v-1);
      return ends+y[k+3]*Math.min(u,1-v)+y[k+3*stride]*Math.min(v,1-u);
    }
    const ends=u+v<=1?sample(a,b)*(1-u-v):sample(a+10,b+10)*(u+v-1);
    return ends+sample(a+10,b)*Math.min(u,1-v)+sample(a,b+10)*Math.min(v,1-u);
  }
  function intersects(i,j,radius){
    const {ox,oz,span}=frame;
    const x=(i-ox)*span,z=(j-oz)*span;
    return x<=cx+radius&&x+span>=cx-radius&&z<=cz+radius&&z+span>=cz-radius;
  }
  // In the Paris basin the coarse surface includes elevated roofs by the Seine.
  // Read bare earth in the same Mercator frame, retaining one neighbour sample
  // on each edge so adjacent tiles interpolate the same boundary.
  let nextGround=0,groundBatch=0,groundCount=0;
  async function bareEarth(i,j,signal){
    i=(i%N+N)%N;
    const now=performance.now();
    if(i<8281||i>8317||j<5618||j>5654||now<nextGround||signal.aborted)return;
    if(now-groundBatch>=1000){groundBatch=now;groundCount=0}
    if(groundCount>=12)return;
    groundCount++;
    const span=40075016.68557849/N,h=1/128;
    const bbox=[i-N/2-h,N/2-j-1-h,i+1-N/2+h,N/2-j+h].map(v=>(v*span).toFixed(6)).join(',');
    const url='https://data.geopf.fr/wms-r/wms?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&FORMAT=image/x-bil%3Bbits%3D32&CRS=EPSG:3857&WIDTH=130&HEIGHT=130&BBOX='+bbox;
    const ctrl=new AbortController(),stop=()=>ctrl.abort(),timer=setTimeout(stop,4500);
    signal.addEventListener('abort',stop,{once:true});
    try{
      const res=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(res.status===429)nextGround=performance.now()+Math.max(60000,(Number(res.headers.get('Retry-After'))||0)*1000);
      if(!res.ok||!res.headers.get('content-type')?.startsWith('image/x-bil')||Number(res.headers.get('content-length'))>67600)throw Error('Elevation unavailable '+res.status+' '+res.headers.get('content-type'));
      const buf=await res.arrayBuffer();
      if(signal.aborted)return;
      if(buf.byteLength!==67600)throw Error('Invalid elevation length');
      const view=new DataView(buf),grid=new Float32Array(130*130);
      for(let k=0;k<grid.length;k++){
        const v=view.getFloat32(4*k,true);
        if(!(v>0&&v<500))throw Error('Missing elevation values');
        grid[k]=v-96;
      }
      const out=new Float32Array(65536);
      for(let z=0;z<256;z++){
        const row=((z+1)>>1)*130,fz=z%2 ? .25 : .75;
        for(let x=0;x<256;x++){
          const k=row+((x+1)>>1),fx=x%2 ? .25 : .75;
          out[z*256+x]=(1-fz)*((1-fx)*grid[k]+fx*grid[k+1])+fz*((1-fx)*grid[k+130]+fx*grid[k+131]);
        }
      }
      return out;
    }catch(err){
      if(!signal.aborted&&window.worldPreview?.guestQA)console.warn("IGN ground fallback",err.name,err.message);
      if(!signal.aborted)nextGround=Math.max(nextGround,performance.now()+15000);
    }finally{clearTimeout(timer);signal.removeEventListener('abort',stop);stop()}
  }
  async function terrarium(i,j,t){
    const url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/'+((i%N+N)%N)+'/'+j+'.png';
    const res=await fetch(url,{signal:t.abort.signal});
    if(!res.ok)throw Error('Terrain '+res.status);
    const bitmap=await createImageBitmap(await res.blob());
    const c=document.createElement('canvas');
    let pixels;
    try{
      if(t.abort.signal.aborted)return;
      c.width=c.height=256;
      const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
      pixels=ctx.getImageData(0,0,256,256).data;
    }finally{bitmap.close();c.width=c.height=0}
    const raw=new Float32Array(65536);
    for(let k=0;k<65536;k++){
      const meters=pixels[k*4]*256+pixels[k*4+1]+pixels[k*4+2]/256-32768;
      raw[k]=(pixels[k*4+3]?meters:0)-96;
    }
    return raw;
  }
  async function load(i,j,key){
    const t={abort:new AbortController(),i,j};tiles.set(key,t);
    try{
      let raw=await bareEarth(i,j,t.abort.signal);
      if(t.abort.signal.aborted)return;
      if(!raw)raw=await terrarium(i,j,t);
      if(!raw||t.abort.signal.aborted)return;
      // Perth's coarse DEM includes CBD roofs. Apply ground data once per
      // local tile. Keep the ordinary DEM if the local survey is unavailable.
      const column=(i%N+N)%N;
      if((column===14553&&(j===6450||j===6451))||(column===14371&&j===6490))surveyJapan(raw,column,j);
      if((column===13464||column===13465)&&(j===9727||j===9728)){
        const patch=await import('./perthGround.js').catch(()=>null);
        if(t.abort.signal.aborted)return;
        patch?.applyPerthGround(raw,column,j);
      }
      // Reject small isolated peaks and pits in nearly level terrain once,
      // before roads and collisions sample it. Leave shores and grades alone.
      t.pending=raw.slice();
      for(let y=1;y<255;y++)for(let k=y*256+1,end=k+254;k<end;k++){
        const h=raw[k],a=raw[k-1],b=raw[k+1],c=raw[k-256],d=raw[k+256];
        const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);
        if(lo<=-96||h<=-96||hi-lo>2||h>=lo&&h<=hi)continue;
        t.pending[k]+=Math.max(-.9,Math.min(.9,((a+b+c+d)*.25-h)*.65));
      }
    }catch(e){
      if(t.abort.signal.aborted)return;
      t.failed=true;retry=performance.now()+30000;
    }
    if(t.abort.signal.aborted||t.failed)return;
    // Prefetched tiles can wait for the next grid movement. They shouldn't
    // restart the debounce or rebuild the streets underneath the player.
    if(!intersects(i,j,reach)){
      t.data=t.pending;t.pending=null;
      if(update)update.row=0; // Missing neighbours may interpolate this contour.
      return;
    }
    // Coalesce neighbouring tile completions before regrading every street.
    clearTimeout(settle);
    settle=setTimeout(()=>{
      let visible=false;
      for(const t of tiles.values())if(t.pending){
        t.data=t.pending;t.pending=null;
        if(intersects(t.i,t.j,reach))visible=true;
      }
      if(visible){update={row:0};invalidate()}
    },180);
  }
  let streets,maskVersion=-1,recolorAt=0;
  function material(x,z,slope){
    const mapped=streets?.surface(x,z,slope);
    if(slope>.58&&(!mapped||mapped==='scrub'||mapped==='woods'||mapped==='grass'))return 'stone';
    if(mapped)return mapped;
    if(slope>.46)return 'stone';
    if(slope>.28)return 'scrub';
    return 'grass';
  }
  function normalAt(i,j,k,p=pos.array,n=normal.array){
    // PlaneGeometry splits each quad along its SW–NE diagonal. Sum the
    // adjacent face cross products (divided by ten) exactly as in Three,
    // without walking the full index buffer after each shift.
    const row=stride*3;
    const y=p[k+1],w=i>0?p[k-2]:y,e=i<segments?p[k+4]:y;
    const s=j<segments?p[k+row+1]:y,north=j>0?p[k-row+1]:y;
    const sw=j<segments&&i>0?p[k+row-2]:y,ne=j>0&&i<segments?p[k-row+4]:y;
    let x=0,h=0,z=0;
    if(i>0&&j>0){x+=w-y;z+=north-y;h+=10}
    if(i<segments&&j>0){x+=north-ne+y-e;z+=north-y+ne-e;h+=20}
    if(i>0&&j<segments){x+=w-y+sw-s;z+=w-sw+y-s;h+=20}
    if(i<segments&&j<segments){x+=y-e;z+=y-s;h+=10}
    const scale=(compactGraphics?32767:1)/Math.sqrt(x*x+h*h+z*z);
    n[k]=x*scale;n[k+1]=h*scale;n[k+2]=z*scale;
  }
  function shade(k,colors,weights,p=pos.array){
    const u=cx+p[k],v=cz+p[k+2],y=p[k+1];
    const dx=k%(3*stride)?y-p[k-2]:0,dz=k>=3*stride?y-p[k-3*stride+1]:0;
    if(y<=-95.98){
      colors[k]=.075*colorScale;colors[k+1]=.39*colorScale;colors[k+2]=.59*colorScale;
      weights[k]=weights[k+1]=weights[k+2]=0;
      return;
    }
    const kind=material(u,v,Math.sqrt(dx*dx+dz*dz)/10),tone=groundTones[kind];
    const d=.025*Math.sin(u/57)*Math.cos(v/76)+.015*Math.sin(u*.42+v*.32);
    weights[k]=kind==='urban'||kind==='hard'||kind==='grounds'?255:0;
    weights[k+1]=kind==='stone'||kind==='rust'?255:0;
    weights[k+2]=kind==='sand'?255:0;
    colors[k]=(tone[0]+1.6*d)*colorScale;colors[k+1]=(tone[1]+d)*colorScale;colors[k+2]=(tone[2]-.32*d)*colorScale;
  }
  // New land cover doesn't change geometry. Paint a few rows per frame
  // into scratch buffers and publish the new palette in a single update.
  let row=0,target=-1,colors,weights;
  function repaint(now){
    if(!streets||streets.maskVersion===maskVersion||now<recolorAt)return;
    if(!row||target!==streets.maskVersion){
      target=streets.maskVersion;row=0;
      colors??=new ColorArray(rgb.array.length);
      weights??=new Uint8Array(mix.array.length);
    }
    const until=now+1.4;
    do{
      const start=row*stride*3;
      row=Math.min(row+4,stride);
      for(let k=start;k<row*stride*3;k+=3)shade(k,colors,weights);
      if(row===stride){
        rgb.array.set(colors);mix.array.set(weights);
        rgb.needsUpdate=mix.needsUpdate=true;
        row=0;maskVersion=target;recolorAt=now+200;return;
      }
    }while(performance.now()<until);
  }
  // A stationary grid can keep its previous mesh until both passes finish.
  // Reuse repaint's scratch palette. A newer street mask gets a repaint
  // after publication instead of repeatedly restarting the height pass.
  let update=null,positions,normals;
  function prepare(now){
    row=0;
    if(!update.row){
      positions??=pos.array.slice(); // Local x/z never change.
      normals??=new normal.array.constructor(normal.array.length);
      colors??=new ColorArray(rgb.array.length);
      weights??=new Uint8Array(mix.array.length);
      update.mask=streets?.maskVersion??-1;
      update.ox=frame.ox;update.oz=frame.oz;update.span=frame.span;
    }
    do{
      const j=update.row%stride;
      for(let i=0,k=j*stride*3;i<stride;i++,k+=3){
        if(update.row<stride)positions[k+1]=sample(cx+positions[k],cz+positions[k+2]);
        else{
          normalAt(i,j,k,positions,normals);
          shade(k,colors,weights,positions);
        }
      }
      if(++update.row===2*stride){
        pos.array.set(positions);normal.array.set(normals);
        rgb.array.set(colors);mix.array.set(weights);
        maskVersion=update.mask;recolorAt=now+200;
        publish();
        return;
      }
    }while(performance.now()<now+1.4);
  }
  function publish(){
    pos.needsUpdate=normal.needsUpdate=rgb.needsUpdate=mix.needsUpdate=true;
    land.updateBounds();
    if(update){update=null;revision++;invalidate()}
  }
  function follow(x,z){
    const a=Math.round(x/step)*step,b=Math.round(z/step)*step;
    water.follow(x,z,a,b,streets);
    const now=performance.now();
    if(update){
      if(!changed&&cx===a&&cz===b){
        if(update.ox!==frame.ox||update.oz!==frame.oz||update.span!==frame.span)update.row=0;
        prepare(now);
        return;
      }
      // Movement during a refresh uses the existing synchronous full rebuild.
      changed=true;
    }
    const regrade=changed||cx!==a||cz!==b;
    if(!regrade&&(!retry||now<retry)){repaint(now);return}
    // Each 160 m shift exposes only 16 of the 321 rows or columns. Retain
    // the overlapping terrain in world coordinates unless new data arrived.
    const dx=(a-cx)/10,dz=(b-cz)/10;
    let slide=regrade&&!changed&&Math.abs(dx)<segments&&Math.abs(dz)<segments;
    cx=a;cz=b;changed=false;
    const {span,ox,oz}=frame;
    const i=Math.floor(ox+x/span),j=Math.floor(oz+z/span);
    const refresh=retry&&performance.now()>=retry;if(refresh)retry=0;
    // Request the landing tile first. Keep the same 3x3 cache, but defer
    // downloads beyond the visible grid and one full movement step of padding.
    const keep=new Set();
    for(const u of [i,i-1,i+1])for(const v of [j,j-1,j+1]){
      if(v<0||v>=N)continue;
      const key=tileKey(u,v);keep.add(key);
      if(refresh&&tiles.get(key)?.failed)tiles.delete(key);
      if(!tiles.has(key)&&intersects(u,v,reach+step))load(u,v,key);
    }
    for(const [k,t] of tiles)if(!keep.has(k)){
      if(t.data&&intersects(t.i,t.j,reach))slide=false;
      t.abort.abort();tiles.delete(k);
    }
    if(!regrade){repaint(now);return}
    row=0;
    land.root.position.set(a,0,b);
    const left=Math.max(0,-dx),right=Math.min(segments,segments-dx);
    const top=Math.max(0,-dz),bottom=Math.min(segments,segments-dz);
    if(slide){
      // Shift the height component only. Local horizontal coordinates never
      // move. Copy toward the vacated edge so source rows remain available.
      const shift=dz*stride+dx,step=shift>0?1:-1;
      const n=pos.count-Math.abs(shift),start=shift>0?0:pos.count-1;
      for(let k=start,i=0;i<n;i++,k+=step)pos.array[k*3+1]=pos.array[(k+shift)*3+1];
      for(const {array} of [normal,rgb,mix]){
        array.copyWithin(Math.max(0,-shift)*3,Math.max(0,shift)*3);
      }
    }else{
      maskVersion=streets?.maskVersion??-1;recolorAt=now+200;
    }
    function strips(margin,visit){
      for(let j=0;j<=segments;j++){
        if(!slide||j<top+margin||j>bottom-margin)visit(j,0,segments);
        else{
          if(left+margin>0)visit(j,0,left+margin-1);
          if(right-margin<segments)visit(j,right-margin+1,segments);
        }
      }
    }
    strips(0,(j,lo,hi)=>{
      for(let i=lo,k=(j*stride+lo)*3;i<=hi;i++,k+=3){
        pos.array[k+1]=sample(a+pos.array[k],b+pos.array[k+2]);
      }
    });
    // The innermost retained edge has a new neighbour. Recompute that
    // one-vertex border as well to keep slopes seamless in both directions.
    strips(1,(j,lo,hi)=>{
      for(let i=lo,k=(j*stride+lo)*3;i<=hi;i++,k+=3){
        normalAt(i,j,k);
        shade(k,rgb.array,mix.array);
      }
    });
    publish();
  }
  function reset(){
    water.reset();
    clearTimeout(settle);
    for(const t of tiles.values())t.abort.abort();
    tiles.clear();changed=true;revision++;retry=0;row=0;update=null;
  }
  // A missing DEM tile uses a temporary flat mesh. Don't report its height.
  function elevation(x,z){
    if(x>=-510&&x<=340&&z>=-445&&z<=355)return height(x,z)+96;
    const {ox,oz,span}=frame;
    const u=ox+x/span,v=oz+z/span,i=Math.floor(u),j=Math.floor(v);
    const tile=tiles.get(tileKey(i,j));
    if(!tile?.data)return;
    const k=Math.floor((v-j)*256)*256+Math.floor((u-i)*256);
    // The collision mesh flattens water. Keep signed land elevations for
    // low-lying basins without changing movement or loading another tile.
    if(tile.data[k]<-96)return tile.data[k]+96;
    return height(x,z)+96;
  }
  return {elevation,fish:water.subjects,connect(source){
    streets?.onForumCut?.(null);
    streets=source;
    forumSize.set(0,0);
    // Update only on detailed block mount or disposal, never by player distance.
    streets?.onForumCut?.(cut=>{
      // Clear the extension on disposal and for legacy six-value cuts.
      forumWing.set(0,0,0,0);
      if(!cut){forumSize.set(0,0);return}
      if(cut.length>=10)forumWing.fromArray(cut,6);
      forumFrame.fromArray(cut);
      forumSize.fromArray(cut,4);
    });
  },material,height,follow,reset,get revision(){return revision}};
}
