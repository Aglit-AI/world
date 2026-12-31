import {central} from './reviewed/zhonghedian.js';
import {openTaiheBay} from './reviewed/taihedian.js';
// Fit a raised timber hall to a mapped rectangle. Long halls keep a ridge,
// square pavilions converge to a finial. Preserve nonrectangular footprints.
// Hall of Supreme Harmony, reviewed/beijingPlan and reviewed/pavilions.
// Transfer bay spacing and roof proportions, never the hall's dimensions.
// The local frame follows the inner moat in OpenStreetMap z14 13488–9/6207.
// Bounds stop short of the enclosing wall. This is not a city-wide radius.
export function palaceFrame(frame,x,z){
  const [a,b]=frame.position(39.9158956,116.3908139);
  if(Math.abs(x-a)<600&&Math.abs(z-b)<800)return {a,b};
  const [u,v]=frame.position(37.5785445,126.9769904);
  if(Math.abs(x-u)<300&&Math.abs(z-v)<300)return {a:u,b:v,seoul:true};
}
// KHS course R701000000, Geunjeongjeon, Sajeongjeon and Donggung.
// OFM 13970/6344. Restrict to anonymous, ground-based map components
// in the palace core. A large enclosing range is not a multi-storey block.
// The court registration, colours and 0.04011 turn follow seoulPlan.js.
// Ridge heights are estimates. Never reshape a courtyard into a rectangle.
// Palace inventory in the OFM tile frame. The lots around the west pond
// and Donggung include holes. Keep the exact rings, including both courts.
// https://royal.khs.go.kr/ROYAL/contents/R701000000.do
// https://encykorea.aks.ac.kr/Article/E0002438 (7 x 5 bays, 48 columns).
// Roof rises and beam widths are local estimates. Retain the 8 m mapped
// body of the pavilion and fit the gable above its timber bearing line.
// Gyeongbokgung, OpenFreeMap 20261227_080001_pt © OpenStreetMap contributors.
// Each record matches one exterior in 4096-unit tile coordinates. For the
// compound wings the straight skeleton gives hip, valley and ridge vertices
// [x,z,inset], triangle indices and exact holes. No bounding-box roof spans
// a courtyard. Heights and timber spacing are inferred from nearby halls.
const palaceWings=new Map([
  ["3535,3551 3567,3552 3567,3572 3552,3572 3552,3565 3535,3565",["hall",[[3535,3551,0.0],[3567,3552,0.0],[3567,3572,0.0],[3552,3572,0.0],[3552,3565,0.0],[3535,3565,0.0],[3558.629,3558.371,6.629],[3541.891,3558.109,6.891],[3559.5,3564.5,7.5],[3559.5,3559.269,7.5]],[6,0,7,6,1,0,6,9,1,8,1,9,8,2,1,3,2,8,9,3,8,9,4,3,9,6,4,7,4,6,7,5,4,0,5,7],[]]],
  ["3496,3565 3515,3565 3515,3575 3558,3575 3558,3598 3516,3598 3516,3603 3496,3603",["hall",[[3496,3565,0.0],[3515,3565,0.0],[3515,3575,0.0],[3558,3575,0.0],[3558,3598,0.0],[3516,3598,0.0],[3516,3603,0.0],[3496,3603,0.0],[3505.5,3574.5,9.5],[3505.5,3584.5,9.5],[3506.0,3588.0,10.0],[3506.0,3593.0,10.0],[3546.5,3586.5,11.5],[3507.5,3586.5,11.5]],[1,0,8,9,1,8,9,2,1,13,2,9,13,3,2,13,12,3,4,3,12,13,4,12,13,5,4,13,10,5,11,5,10,11,6,5,7,6,11,10,7,11,10,0,7,0,9,8,9,10,13,9,0,10],[]]],
  ["3452,3856 3452,3877 3441,3877 3441,3856",["hall"]],
  ["3421,4055 3425,3939 3440,3939 3435,4049 3432,4049 3432,4056",["gallery",[[3421,4055,0.0],[3425,3939,0.0],[3440,3939,0.0],[3435,4049,0.0],[3432,4049,0.0],[3432,4056,0.0],[3426.696,4043.696,5.304],[3426.587,4050.072,5.413],[3428.379,4042.071,6.929],[3432.2,3946.453,7.453]],[6,0,7,6,1,0,6,9,1,6,8,9,2,1,9,8,2,9,8,3,2,6,3,8,6,4,3,7,4,6,7,5,4,0,5,7],[]]],
  ["3449,4030 3450,4010 3485,4011 3484,4031",["hall"]],
  ["3451,3973 3452,3954 3487,3955 3487,3975",["hall"]],
  ["3476,4064 3476,4049 3502,4050 3502,4064",["hall"]],
  ["3509,4086 3510,4048 3581,4050 3579,4089",["great"]],
  ["3535,4027 3535,4025 3557,4026 3557,4042 3535,4041",["hall",[[3535,4027,0.0],[3535,4025,0.0],[3557,4026,0.0],[3557,4042,0.0],[3535,4041,0.0],[3536.911,4027.0,1.911],[3549.008,4033.637,7.992],[3542.992,4033.363,7.992]],[1,0,5,7,1,5,7,2,1,7,6,2,3,2,6,7,3,6,7,4,3,5,4,7,5,0,4],[]]],
  ["3522,3971 3521,3986 3507,3986 3508,3970",["hall"]],
  ["3581,3973 3613,3974 3611,4043 3535,4041 3535,4040 3490,4038 3492,3954 3508,3955 3508,3970 3522,3971 3521,3986 3507,3986 3506,4026 3557,4026 3557,4028 3595,4029 3597,3989 3580,3989",["gallery",[[3581,3973,0.0],[3613,3974,0.0],[3611,4043,0.0],[3535,4041,0.0],[3535,4040,0.0],[3490,4038,0.0],[3492,3954,0.0],[3508,3955,0.0],[3508,3970,0.0],[3522,3971,0.0],[3521,3986,0.0],[3507,3986,0.0],[3506,4026,0.0],[3557,4026,0.0],[3557,4028,0.0],[3595,4029,0.0],[3597,3989,0.0],[3580,3989,0.0],[3499.632,4032.211,6.211],[3550.213,4034.611,6.787],[3601.448,4035.959,6.787],[3542.155,4033.155,7.155],[3542.599,4033.599,7.599],[3605.014,3981.377,7.623],[3549.313,4033.687,7.687],[3605.084,3981.453,7.697],[3513.716,3978.214,7.786],[3498.033,4030.497,7.852],[3588.391,3981.117,7.883],[3499.311,3978.117,7.883],[3499.899,3962.611,8.101],[3602.988,4034.532,8.254],[3499.719,3977.711,8.281],[3499.723,3977.715,8.285]],[23,0,28,23,1,0,23,25,1,31,1,25,31,2,1,20,2,31,20,3,2,3,24,22,3,19,24,3,20,19,21,3,22,21,4,3,18,4,21,18,5,4,18,27,5,29,5,27,29,6,5,29,30,6,29,32,30,29,33,32,7,6,30,32,7,30,32,8,7,33,8,32,33,9,8,33,26,9,10,9,26,33,10,26,33,11,10,33,29,11,27,11,29,27,12,11,27,18,12,21,12,18,21,13,12,21,24,13,21,22,24,19,13,24,19,14,13,20,14,19,20,15,14,31,15,20,31,16,15,31,23,16,31,25,23,28,16,23,28,17,16,0,17,28],[]]],
  ["3522,3959 3581,3961 3580,3996 3521,3995",["great"]],
  ["3519,3804 3519,3780 3560,3780 3560,3769 3578,3769 3578,3803",["hall",[[3519,3804,0.0],[3519,3780,0.0],[3560,3780,0.0],[3560,3769,0.0],[3578,3769,0.0],[3578,3803,0.0],[3569.0,3789.0,9.0],[3569.0,3778.0,9.0],[3566.403,3791.597,11.597],[3530.898,3791.898,11.898]],[1,0,9,8,1,9,8,2,1,8,6,2,7,2,6,7,3,2,4,3,7,6,4,7,6,5,4,6,8,5,9,5,8,9,0,5],[]]],
  ["3519,3804 3500,3804 3501,3853 3512,3853 3513,3864 3487,3862 3486,3741 3607,3740 3608,3791 3599,3791 3598,3751 3501,3752 3503,3794 3519,3795",["gallery",[[3519,3804,0.0],[3500,3804,0.0],[3501,3853,0.0],[3512,3853,0.0],[3513,3864,0.0],[3487,3862,0.0],[3486,3741,0.0],[3607,3740,0.0],[3608,3791,0.0],[3599,3791,0.0],[3598,3751,0.0],[3501,3752,0.0],[3503,3794,0.0],[3519,3795,0.0],[3603.4,3786.489,4.511],[3602.504,3746.334,4.619],[3514.36,3799.36,4.64],[3496.249,3857.849,4.849],[3498.076,3798.851,5.149],[3507.189,3858.269,5.269],[3601.648,3745.503,5.459],[3495.164,3746.492,5.568],[3493.164,3797.302,6.698],[3493.998,3855.466,7.051],[3493.438,3748.317,7.378],[3494.762,3795.691,8.309]],[18,0,16,18,1,0,18,22,1,18,25,22,23,1,22,23,2,1,23,17,2,19,2,17,19,3,2,4,3,19,17,4,19,17,5,4,17,23,5,22,5,23,22,6,5,22,24,6,22,25,24,21,6,24,21,7,6,21,20,7,15,7,20,15,8,7,15,14,8,9,8,14,15,9,14,15,10,9,20,10,15,20,11,10,20,21,11,24,11,21,24,12,11,24,18,12,24,25,18,16,12,18,16,13,12,0,13,16],[]]],
  ["3433,3641 3433,3597 3446,3597 3446,3615 3497,3616 3498,3605 3512,3605 3512,3623 3548,3623 3548,3601 3566,3601 3565,3637 3515,3637 3515,3642",["hall",[[3433,3641,0.0],[3433,3597,0.0],[3446,3597,0.0],[3446,3615,0.0],[3497,3616,0.0],[3498,3605,0.0],[3512,3605,0.0],[3512,3623,0.0],[3548,3623,0.0],[3548,3601,0.0],[3566,3601,0.0],[3565,3637,0.0],[3515,3637,0.0],[3515,3642,0.0],[3501,3629,0.0],[3501,3623,0.0],[3448,3623,0.0],[3448,3629,0.0],[3500.162,3619.531,3.469],[3443.981,3618.981,4.019],[3506.5,3628.5,5.5],[3506.5,3617.5,5.5],[3441.946,3635.054,6.054],[3507.454,3635.454,6.454],[3439.5,3603.5,6.5],[3439.5,3621.374,6.5],[3555.0,3630.0,7.0],[3508.0,3630.0,7.0],[3508.0,3634.914,7.0],[3504.682,3612.318,7.318],[3504.536,3615.536,7.464],[3440.5,3633.591,7.5],[3440.5,3622.394,7.5],[3556.618,3628.382,8.618],[3556.875,3609.875,8.875]],[32,0,31,0,24,1,0,25,24,0,32,25,2,1,24,25,2,24,25,3,2,32,3,25,3,18,4,3,19,18,3,32,19,30,4,18,30,5,4,30,29,5,6,5,29,30,6,29,6,20,7,6,21,20,6,30,21,27,7,20,27,8,7,27,26,8,33,8,26,33,9,8,33,34,9,10,9,34,33,10,34,33,11,10,26,11,33,26,12,11,26,27,12,28,12,27,28,13,12,23,13,28,23,0,13,0,22,31,0,23,22,28,14,23,28,15,14,15,20,21,20,28,27,20,15,28,30,15,21,15,19,16,15,18,19,15,30,18,32,16,19,32,17,16,32,22,17,32,31,22,23,17,22,23,14,17],[[[3501,3629],[3501,3623],[3448,3623],[3448,3629]]]]],
  ["3442,3588 3442,3569 3469,3569 3469,3564 3493,3564 3492,3586 3458,3585 3458,3588",["hall",[[3442,3588,0.0],[3442,3569,0.0],[3469,3569,0.0],[3469,3564,0.0],[3493,3564,0.0],[3492,3586,0.0],[3458,3585,0.0],[3458,3588,0.0],[3450.118,3576.882,7.882],[3450.0,3580.0,8.0],[3450.0,3577.0,8.0],[3477.282,3577.282,8.282],[3479.819,3574.819,10.819],[3481.65,3574.845,10.845]],[10,0,9,10,1,0,8,1,10,8,2,1,8,11,2,12,2,11,12,3,2,13,3,12,13,4,3,5,4,13,12,5,13,5,8,6,5,11,8,5,12,11,10,6,8,10,7,6,10,9,7,0,7,9],[]]],
  ["3684,3906 3697,3906 3696,3943 3787,3945 3788,3910 3802,3910 3801,3959 3683,3957",["gallery",[[3684,3906,0.0],[3697,3906,0.0],[3696,3943,0.0],[3787,3945,0.0],[3788,3910,0.0],[3802,3910,0.0],[3801,3959,0.0],[3683,3957,0.0],[3689.492,3949.196,6.338],[3690.348,3912.474,6.474],[3793.666,3952.011,6.863],[3794.829,3917.027,7.027],[3690.262,3949.999,7.123],[3793.979,3951.712,7.168]],[1,0,9,8,1,9,8,2,1,12,2,8,12,3,2,12,10,3,13,3,10,13,4,3,13,11,4,5,4,11,13,5,11,13,6,5,10,6,13,10,7,6,10,12,7,8,7,12,8,0,7,8,9,0],[]]],
  ["3697,3905 3699,3849 3717,3850 3716,3878 3765,3879 3765,3885 3794,3886 3793,3904 3763,3904 3762,3919 3747,3918 3748,3906",["hall",[[3697,3905,0.0],[3699,3849,0.0],[3717,3850,0.0],[3716,3878,0.0],[3765,3879,0.0],[3765,3885,0.0],[3794,3886,0.0],[3793,3904,0.0],[3763,3904,0.0],[3762,3919,0.0],[3747,3918,0.0],[3748,3906,0.0],[3755.978,3898.803,7.352],[3755.058,3911.066,7.454],[3707.678,3858.508,9.012],[3706.667,3886.824,9.012],[3784.331,3894.836,9.164],[3755.336,3894.336,9.664],[3752.372,3891.372,12.628],[3751.175,3891.36,12.64],[3750.075,3892.368,13.67],[3711.173,3891.59,13.685]],[15,0,21,15,1,0,15,14,1,2,1,14,15,2,14,15,3,2,21,3,15,21,4,3,4,19,18,19,21,20,19,4,21,17,4,18,17,5,4,16,5,17,16,6,5,7,6,16,17,7,16,17,8,7,17,19,8,17,18,19,20,8,19,8,13,9,8,12,13,8,20,12,10,9,13,12,10,13,12,11,10,20,11,12,20,0,11,20,21,0],[]]],
  ["3600,3935 3600,3954 3581,3954 3581,3961 3563,3960 3564,3934",["hall",[[3600,3935,0.0],[3600,3954,0.0],[3581,3954,0.0],[3581,3961,0.0],[3563,3960,0.0],[3564,3934,0.0],[3572.286,3945.286,8.714],[3572.164,3951.659,8.836],[3590.368,3944.368,9.632],[3573.484,3944.134,9.866]],[1,0,8,9,1,8,9,2,1,9,6,2,7,2,6,7,3,2,4,3,7,6,4,7,6,5,4,6,9,5,8,5,9,8,0,5],[]]],
  ["3597,4070 3598,4056 3624,4057 3624,4071",["hall"]],
  ["3684,4059 3752,4062 3751,4073 3744,4073 3744,4088 3752,4088 3751,4099 3682,4096",["gallery",[[3684,4059,0.0],[3752,4062,0.0],[3751,4073,0.0],[3744,4073,0.0],[3744,4088,0.0],[3752,4088,0.0],[3751,4099,0.0],[3682,4096,0.0],[3694,4085,0.0],[3736,4087,0.0],[3737,4073,0.0],[3694,4071,0.0],[3740.619,4069.784,3.381],[3739.85,4091.338,4.15],[3688.826,4065.58,5.174],[3738.768,4093.232,5.232],[3746.097,4093.391,5.391],[3745.856,4067.367,5.633],[3738.337,4092.781,5.663],[3688.233,4090.499,5.767],[3689.451,4065.014,5.768],[3738.198,4067.198,5.802],[3738.174,4067.222,5.826],[3688.155,4090.417,5.845]],[22,0,20,0,17,1,0,21,17,0,22,21,2,1,17,21,2,17,21,3,2,22,3,21,4,18,15,4,13,18,4,12,13,12,3,22,12,4,3,16,4,15,16,5,4,6,5,16,15,6,16,15,7,6,7,19,23,7,18,19,7,15,18,14,7,23,14,0,7,14,20,0,18,8,19,18,9,8,18,13,9,12,9,13,12,10,9,22,10,12,22,11,10,22,14,11,22,20,14,23,11,14,23,8,11,23,19,8],[[[3694,4085],[3736,4087],[3737,4073],[3694,4071]]]]],
  ["3746,4051 3747,4011 3824,4014 3822,4054",["gallery",[[3746,4051,0.0],[3747,4011,0.0],[3824,4014,0.0],[3822,4054,0.0],[3755,4042,0.0],[3802,4044,0.0],[3803,4022,0.0],[3756,4020,0.0],[3751.886,4015.507,4.314],[3750.465,4046.153,4.342],[3807.61,4017.778,4.414],[3806.382,4048.785,4.595],[3751.533,4015.832,4.652],[3750.794,4046.505,4.68],[3812.279,4043.369,10.24],[3813.21,4023.871,10.284]],[9,0,13,9,1,0,9,12,1,8,1,12,8,2,1,2,10,15,2,8,10,14,2,15,14,3,2,11,3,14,11,0,3,11,13,0,13,4,9,13,5,4,13,11,5,14,5,11,14,6,5,14,10,6,14,15,10,8,6,10,8,7,6,12,7,8,12,4,7,12,9,4],[[[3755,4042],[3802,4044],[3803,4022],[3756,4020]]]]],
  ["3768,4099 3770,4063 3814,4065 3815,4061 3832,4061 3831,4072 3840,4072 3839,4103 3828,4102 3829,4076 3821,4076 3820,4102",["gallery",[[3768,4099,0.0],[3770,4063,0.0],[3814,4065,0.0],[3815,4061,0.0],[3832,4061,0.0],[3831,4072,0.0],[3840,4072,0.0],[3839,4103,0.0],[3828,4102,0.0],[3829,4076,0.0],[3821,4076,0.0],[3820,4102,0.0],[3775,4074,0.0],[3774,4090,0.0],[3814,4091,0.0],[3814,4076,0.0],[3828.81,4074.0,2.0],[3831.078,4074.0,2.0],[3771.092,4092.664,2.736],[3772.368,4071.05,2.811],[3817.148,4094.228,3.148],[3817.564,4072.614,3.564],[3772.901,4094.624,4.651],[3814.877,4096.36,5.336],[3775.077,4068.617,5.38],[3818.169,4070.598,5.402],[3834.385,4077.437,5.437],[3815.748,4070.543,5.457],[3833.694,4096.998,5.497],[3815.706,4070.582,5.499],[3823.787,4068.5,7.5],[3820.856,4068.5,7.5]],[18,0,22,18,1,0,1,19,24,1,18,19,29,1,24,29,2,1,2,27,25,2,29,27,31,2,25,31,3,2,30,3,31,30,4,3,16,4,30,16,5,4,17,5,16,17,6,5,17,26,6,28,6,26,28,7,6,8,7,28,26,8,28,26,9,8,26,17,9,16,9,17,16,10,9,16,27,10,16,25,27,16,31,25,16,30,31,29,10,27,11,20,23,11,21,20,21,10,29,21,11,10,22,11,23,22,0,11,18,12,19,18,13,12,22,13,18,22,14,13,22,20,14,22,23,20,21,14,20,21,15,14,29,15,21,29,12,15,29,19,12,29,24,19],[[[3775,4074],[3774,4090],[3814,4091],[3814,4076]]]]],
  ["3686,4126 3687,4108 3761,4111 3761,4115 3829,4118 3828,4132",["gallery",[[3686,4126,0.0],[3687,4108,0.0],[3761,4111,0.0],[3761,4115,0.0],[3829,4118,0.0],[3828,4132,0.0],[3821.482,4124.697,7.022],[3753.915,4121.779,7.085],[3695.514,4117.373,9.021],[3751.931,4119.709,9.069]],[1,0,8,9,1,8,9,2,1,7,2,9,7,3,2,6,3,7,6,4,3,5,4,6,7,5,6,7,0,5,7,8,0,7,9,8],[]]],
  ["3603,4119 3604,4087 3623,4088 3622,4119",["hall"]],
  ["3529,4135 3529,4134 3550,4135 3549,4150 3528,4149",["hall",[[3529,4135,0.0],[3529,4134,0.0],[3550,4135,0.0],[3549,4150,0.0],[3528,4149,0.0],[3529.987,4135.035,0.987],[3541.992,4142.142,7.515],[3536.044,4141.859,7.515]],[1,0,5,5,2,1,5,6,2,5,7,6,3,2,6,7,3,6,7,4,3,5,4,7,5,0,4],[]]],
  ["3465,4113 3466,4081 3486,4082 3485,4113",["hall"]],
  ["3170,243 3192,243 3190,298 3168,297",["west"]],
  ["3193,243 3215,243 3213,298 3191,298",["west"]],
  ["3174,195 3203,196 3203,205 3218,206 3217,221 3173,219",["west",[[3174,195,0.0],[3203,196,0.0],[3203,205,0.0],[3218,206,0.0],[3217,221,0.0],[3173,219,0.0],[3209.915,213.074,7.596],[3195.249,212.252,7.751],[3185.567,207.482,12.076],[3190.894,207.695,12.106]],[9,0,8,9,1,0,7,1,9,7,2,1,6,2,7,6,3,2,4,3,6,7,4,6,7,5,4,7,8,5,7,9,8,0,5,8],[]]],
  ["3217,243 3239,244 3237,298 3215,298",["west"]],
  ["3240,244 3262,245 3260,299 3238,299",["west"]],
  ["3552,137 3528,136 3529,115 3552,116",["hall"]],
  ["3343,373 3344,348 3387,350 3385,375",["hall"]],
  ["3741,481 3741,476 3757,476 3757,486 3741,486",["hall",[[3741,481,0.0],[3741,476,0.0],[3757,476,0.0],[3757,486,0.0],[3741,486,0.0],[3746.0,481.0,5.0],[3752.0,481.0,5.0]],[1,0,5,6,1,5,6,2,1,3,2,6,5,3,6,5,4,3,0,4,5],[]]],
  ["3668,398 3697,400 3697,407 3668,406",["gallery"]],
  ["3710,409 3697,409 3698,399 3710,399",["hall"]],
  ["3710,401 3731,402 3733,338 3744,338 3742,410 3710,409",["gallery",[[3710,401,0.0],[3731,402,0.0],[3733,338,0.0],[3744,338,0.0],[3742,410,0.0],[3710,409,0.0],[3734.673,405.974,3.795],[3713.964,405.158,3.964],[3738.338,343.507,5.507],[3736.546,404.214,5.613]],[6,0,7,6,1,0,9,1,6,9,2,1,9,8,2,3,2,8,9,3,8,9,4,3,6,4,9,6,5,4,6,7,5,0,5,7],[]]],
  ["3684,375 3685,348 3726,350 3725,377",["hall"]],
  ["3824,144 3764,142 3767,68 3837,70 3832,198 3823,198 3824,170 3763,168 3763,155 3824,157",["gallery",[[3824,144,0.0],[3764,142,0.0],[3767,68,0.0],[3837,70,0.0],[3832,198,0.0],[3823,198,0.0],[3824,170,0.0],[3763,168,0.0],[3763,155,0.0],[3824,157,0.0],[3825,135,0.0],[3827,80,0.0],[3778,78,0.0],[3776,133,0.0],[3828.5,139.647,4.5],[3827.668,193.496,4.504],[3828.711,165.601,4.551],[3828.704,161.861,4.704],[3771.118,137.52,4.715],[3829.545,139.91,4.72],[3831.978,75.392,4.807],[3773.367,72.995,4.812],[3829.125,140.298,5.125],[3831.632,75.017,5.168],[3772.457,73.848,5.69],[3770.053,136.378,5.82],[3769.497,161.713,6.497],[3826.843,163.593,6.497]],[18,0,14,18,1,0,18,25,1,24,1,25,24,2,1,21,2,24,21,3,2,21,23,3,20,3,23,20,4,3,4,16,15,16,17,27,16,22,17,16,19,22,16,20,19,16,4,20,5,4,15,16,5,15,16,6,5,27,6,16,27,7,6,27,26,7,8,7,26,27,8,26,27,9,8,27,17,9,22,9,17,22,0,9,22,14,0,20,10,19,20,11,10,23,11,20,23,12,11,23,21,12,24,12,21,24,13,12,24,18,13,24,25,18,14,13,18,14,10,13,14,19,10,14,22,19],[[[3825,135],[3827,80],[3778,78],[3776,133]]]]],
  ["3752,180 3670,177 3674,64 3756,67",["gallery",[[3752,180,0.0],[3670,177,0.0],[3674,64,0.0],[3756,67,0.0],[3683,135,0.0],[3743,137,0.0],[3746,77,0.0],[3686,75,0.0],[3742,167,0.0],[3743,151,0.0],[3683,149,0.0],[3682,165,0.0],[3751.022,72.38,4.785],[3748.25,146.23,4.942],[3750.648,71.98,5.172],[3680.981,69.544,5.285],[3748.029,142.467,5.296],[3746.966,172.466,5.297],[3675.939,170.507,5.706],[3677.006,140.514,5.711],[3677.299,142.725,6.082],[3676.422,171.024,6.207],[3679.998,70.446,6.222],[3745.908,173.453,6.32],[3746.27,144.109,6.996],[3678.245,141.842,6.996]],[21,0,23,21,1,0,18,1,21,18,2,1,2,19,22,19,20,25,19,18,20,19,2,18,15,2,22,15,3,2,15,14,3,12,3,14,12,0,3,0,17,23,0,13,17,13,16,24,13,12,16,13,0,12,25,4,19,25,5,4,25,16,5,25,24,16,12,5,16,12,6,5,14,6,12,14,7,6,14,15,7,22,7,15,22,4,7,22,19,4,13,8,17,13,9,8,24,9,13,24,10,9,24,20,10,24,25,20,18,10,20,18,11,10,21,11,18,21,8,11,21,17,8,21,23,17],[[[3683,135],[3743,137],[3746,77],[3686,75]],[[3742,167],[3743,151],[3683,149],[3682,165]]]]]
]);

function courtRoof(nodes,indices,x0,z0,unit,rise){
  const scale=rise/Math.max(...nodes.map(p=>p[2]));
  const points=nodes.map(([x,z,d])=>[x0+x*unit,d*scale,z0+z*unit]);
  return (host,cap,{tri})=>{
    const world=points.map(([x,y,z])=>[x,cap+y,z]);
    const planes=[];
    for(let i=0;i<indices.length;i+=3){
      const a=world[indices[i]],b=world[indices[i+1]],c=world[indices[i+2]];
      const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
      const det=dx*ez-ex*dz;
      if(Math.abs(det)<1e-8)continue;
      tri(a,b,c,host.tile,true);
      planes.push({a,b,c,dx,dz,ex,ez,det});
    }
    // Reuse the rendered planes for player support, clipped by district
    // to the original exterior and every open courtyard.
    return {clipped:true,height(x,z){
      for(const {a,b,c,dx,dz,ex,ez,det} of planes){
        const u=((x-a[0])*ez-(z-a[2])*ex)/det;
        const v=((z-a[2])*dx-(x-a[0])*dz)/det;
        if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
      }
      return cap;
    }};
  };
}

export function seoulRanges(cells,x0,z0,span,row){
  const table=new Map([
    ['3308,4055 3311,3975 3387,3978 3385,4058','pond'],
    ['3316,117 3317,88 3374,90 3373,119','sujeong'],
    ['3697,101 3697,82 3733,83 3733,102','hall'],
    ['3783,102 3783,86 3820,87 3820,103','hall'],
    ['3519,95 3520,66 3564,67 3562,97','hall'],
    // Cheonchujeon, west of Sajeongjeon. Five front bays and three
    // returns, painted brackets and dark tiled hips. Paint estimated from
    // https://www.ohmynews.com/NWS_Web/View/img_pg.aspx?CNTN_CD=IA000238051
    ['3461,84 3462,66 3491,68 3491,85','cheonchu'],
    ['3291,178 3314,178 3313,228 3290,227','hall'],
    ['3278,257 3298,258 3297,282 3278,281','hall'],
    ['3590,89 3590,72 3622,73 3621,90','hall']
  ]);
  const unit=span/4096;
  for(const {houses} of cells.values())for(const h of houses){
    if(Math.abs((h.x-x0)/unit-3550)>390||Math.abs((h.z-z0)/unit-(row===6343?3840:200))>330||
       h.authored||h.protected||h.edited||h.part||h.steps||h.model||h.profile||h.campusArt||
       h.levels||h.lift||h.shape||h.roofHeight||h.entryId||h.surveyHeight||h.measured||h.tile||
       h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4)continue;
    const key=ring=>ring.map(([x,z])=>Math.round((x-x0)/unit)+','+Math.round((z-z0)/unit)).join(' ');
    const exterior=key(h.rim[0]),fit=palaceWings.get(exterior);
    const role=fit?.[0]??table.get(exterior);
    if(!role)continue;
    const pond=role==='pond',range=role==='gallery';
    const [,nodes,indices,holes=[]]=fit||[];
    if(fit&&(holes.length!==h.rim.length-1||holes.some((r,i)=>key(h.rim[i+1])!==r.join(' '))))continue;
    if(pond?row!==6343||h.height!==8:!h.unknown||(!fit&&row!==6344))continue;
    // Hole winding can already be reversed in the vector tile. Face
    // the joinery into each open court regardless of decoder convention.
    const sides=h.rim.map((ring,i)=>{
      let area=0;
      for(let j=0;j<ring.length;j++){
        const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length];
        area+=(x-h.x)*(v-h.z)-(z-h.z)*(u-h.x);
      }
      return (Math.sign(area)||1)*(i?-1:1);
    });
    const art={wall(b,ctx){
      const index=ctx.courtyard?b.rim.findIndex(r=>r[ctx.i]?.[0]===ctx.x&&r[ctx.i][1]===ctx.z):0;
      hallWall(b,{...ctx,sign:sides[index]??1,entry:false});
    }};
    if(role==='cheonchu')cheonchuRoom(h,art);
    // AKS E0002435: Gangnyeongjeon has eleven by five bays.
    // Both royal sleeping halls omit the raised yongmaru.
    const great=role==='great',west=role==='west';
    const rise=west?2.25:nodes?Math.min(range?2.25:3.55,Math.max(1.25,Math.max(...nodes.map(p=>p[2]))*unit*.49)):
      great?4.55:range?1.8:role==='sujeong'?4.45:fit?Math.min(3.6,Math.max(1.55,Math.sqrt(h.size)*.27)):3.6;
    if(nodes)art.roof=courtRoof(nodes,indices,x0,z0,unit,rise);
    if(holes.length)art.innerRingArt={wall:art.wall};
    Object.assign(h,{east:{imperial:true,korean:true,hall:!range,gallery:range,flat:false,sleeping:great?(exterior.startsWith('3509,4086 ')?11:9):0,west,cheonchu:role==='cheonchu'},
      colour:h.colour||(west?'#bca886':range?'#884134':'#994538'),tile:'#464d57',pitched:false,unknown:false,
      height:pond?8:fit?rise+(range?3.7:west?3.45:great?5.55:4.35):role==='sujeong'?10.2:8.25,
      roofHeight:pond?0:rise,
      campusArt:pond?pondHall(h):art});
  }
}

// Local +z points out of the south elevation. The single room and track
// are estimates, registered to the original four exterior corners.
function cheonchuRoom(h,art){
  const [a,b,c,d]=h.rim[0],x=(a[0]+d[0])/2,z=(a[1]+d[1])/2;
  const length=Math.hypot(d[0]-a[0],d[1]-a[1]),C=(d[0]-a[0])/length,S=(d[1]-a[1])/length;
  const yaw=-Math.atan2(S,C),half=.94,head=2.55;
  const local=(u,v)=>[(u-x)*C+(v-z)*S,(v-z)*C-(u-x)*S];
  const world=(u,v)=>[x+C*u-S*v,z+S*u+C*v];
  const [left,lz]=local(...b),[right,rz]=local(...c);
  const depth=-(lz+rz)/2,id='gyeongbokgung-cheonchujeon',name='천추전 · Cheonchujeon Hall';
  const door={x,z,id:id+'-south',normal:yaw,length:half*2,primary:true};
  const room={id:'hall',x:-length/2,z:-depth,w:length,d:depth,name,kind:'room',
    estimated:true,confidence:'low',trainingEligible:false,source:'OpenFreeMap 14/13970/6344, OhmyNews IA000238051'};
  const plans=[{id:'G',building:id,revision:1,floorLabel:'1F',rooms:[room],windows:[],
    doors:[[0,0,2*half,0]],footprints:[],obstacles:[],furniture:[],y:0,
    features:[{id:door.id,kind:'exit',name:'마당 · Courtyard',x:0,z:0,outdoors:true,publicEntry:true,to:[]}]}];
  function inside(u,v){
    const f=(u-left)/(right-left);
    return v<=0&&v>=lz+(rz-lz)*f&&u>=-length/2+(left+length/2)*v/lz&&u<=length/2+(right-length/2)*v/rz;
  }
  let active;
  h.name=name;h.anchor=door;
  Object.assign(art,{id,door,entryId:door.id,plans,approach:6,
    splitContact(i,wall){
      if(i!==3)return false;
      wall(...a,...world(-half,0));wall(...world(half,0),...d);
      return true;
    },
    drawElevation(host,ctx){
      if(ctx.i!==3)return false;
      const {base,top,box,quad,signs}=ctx,y=base+.15;
      const point=(u,h)=>[x+C*u,h,z+S*u];
      const panel=(l,r,lo,hi)=>quad(point(l,lo),point(r,lo),point(r,hi),point(l,hi),'#934034');
      const step=length/5,high=top-.83,sill=base+.87+(high-base-.87)*.24;
      for(let i=-2;i<=2;i++){
        const l=(i-.5)*step,r=(i+.5)*step;
        if(!i){
          panel(l,-half,base-9,top);panel(half,r,base-9,top);panel(-half,half,y+head,top);
        }else{
          const w=step*.335;
          panel(l,r,base-9,sill);panel(l,r,high,top);
          panel(l,i*step-w,sill,high);panel(i*step+w,r,sill,high);
        }
      }
      hallWall(host,{...ctx,wall:top,sign:1,entry:true});
      host.doors.push({...door,y});
      for(const side of [-1,1])box(x+side*C*(half+.065),y+head/2,z+side*S*(half+.065),.13,head,.23,yaw,'#632a22');
      box(x,y+head+.09,z,2.22,.18,.32,yaw,'#315347');
      box(x-S*.19,y+head+.53,z+C*.19,1.62,.58,.12,yaw,'#342820');
      signs.push({name:'殿秋千',engraved:true,theme:{tint:'#d6b170'},plaque:y+head+.53,letterHeight:.34,
        projection:.26,front:{a:x,c:z,nx:-S,nz:C,l:1.62}});
      return true;
    },
    interior(host,{parent,T,box,tri,ground,solid,store,offset}){
      const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)};
      const y=host.base+.15;
      const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];
      for(let j=0;j<28;j++){
        const f=j/28,g=(j+1)/28;
        quad(lerp(a,b,f),lerp(d,c,f),lerp(d,c,g),lerp(a,b,g),['#a37a58','#aa805b','#9a7051','#aa7953'][j%4]);
      }
      for(const side of [-1,1]){
        const [u,v]=world(side*length*.29,-depth/2);
        box(u,y+1.9,v,.25,3.8,.25,yaw,'#792f24');
        box(u,y+3.86,v,.36,.23,depth-.3,yaw,'#395f4d');
      }
      box(x+S*depth/2,y+4.02,z-C*depth/2,length-.16,.12,depth-.15,yaw,'#674335');
      const root=new T.Group(),geo=new T.BoxGeometry();
      root.position.set(x,y,z);root.rotation.y=yaw;root.name=door.id;
      const wood=new T.MeshStandardMaterial({color:0x6e3329,roughness:.84});
      const paper=new T.MeshStandardMaterial({color:0xd6ccaa,roughness:.96});
      const metal=new T.MeshStandardMaterial({color:0x96794e,metalness:.45});
      const leaves=[];
      const contact=(u,v,w,t,lo,hi,kind,options)=>{
        const [px,pz]=world(u,v);
        return store&&offset?store.add(solid(px+offset.x,pz+offset.z,w/2,t/2,yaw,y+lo+offset.y,y+hi+offset.y,kind,options)):null;
      };
      // A positive floor contact lets the walking solver distinguish the
      // sill from an abrupt terrain rise. Keep it inside the skewed rim.
      const tread={stair:true,noGrip:true};
      contact(0,-depth/2,length-.9,depth-.55,-.12,0,'wall',tread);
      contact(0,-.24,1.88,.48,-.14,0,'wall',tread);
      for(let i=0;i<2;i++){
        const v=.19+i*.38,level=-i*.075;
        const [u,w]=world(0,v);
        box(u,y+level-.15,w,1.86,.3,.38,yaw,i?'#b3a48f':'#cabda7');
        contact(0,v,1.86,.38,level-.30,level,'wall',tread);
      }
      contact(0,-depth/2,length-.16,depth-.15,3.96,4.08,'roof');
      for(const side of [-1,1])contact(side*length*.29,-depth/2,.25,.25,0,3.8,'wall');
      contact(0,0,2*half,.24,head,head+.6,'wall');
      for(const side of [-1,1]){
        const leaf=new T.Group();
        function part(mat,u,v,w,h,t,q=0){
          const m=new T.Mesh(geo,mat);m.position.set(u,v,q);m.scale.set(w,h,t);leaf.add(m);
        }
        part(wood,0,.31,half,.62,.085);
        part(paper,0,1.585,half-.09,1.93,.035);
        for(let i=-3;i<=3;i++)part(wood,i*(half-.054)/6,1.585,Math.abs(i)===3?.054:.021,1.93,.07);
        for(const v of [.63,1.22,1.91,2.51])part(wood,0,v,half,.06,.078);
        for(const q of [-.055,.055])part(metal,-side*.37,1.1,.05,.19,.05,q);
        root.add(leaf);
        leaves.push({side,leaf,hit:contact(side*half/2,-.12,half,.16,0,head,'smooth',{noGrip:true,sweepRadius:1.6})});
      }
      const state={y,ground,slide:active?.slide??0,last:0,move(f){
        state.slide=f;
        for(const {side,leaf,hit} of leaves){
          const u=side*(half/2+f*(half+.04));
          leaf.position.set(u,0,-.12);
          if(hit){const [px,pz]=world(u,-.12);hit.x=offset.x+px;hit.z=offset.z+pz;}
        }
      }};
      state.move(state.slide);parent.add(root);
      parent.addEventListener('added',()=>{active=state});
      parent.addEventListener('removed',()=>{if(active===state)active=null});
      if(parent.parent)active=state;
    },
    tickEntry(px,pz){
      if(!active)return;
      const [u,v]=local(px,pz),now=performance.now(),dt=Math.min(.08,(now-active.last)/1000);
      active.last=now;
      const near=Math.abs(u)<1.5&&Math.abs(v+.12)<2.5;
      if(Math.abs(v+.12)<.63&&Math.abs(u)>1.5&&Math.abs(u)<2.5)return;
      const f=Math.max(0,Math.min(1,active.slide+(near?1:-1)*dt*3.2));
      if(f!==active.slide)active.move(f);
    },
    blockedAt(px,pz){
      const [u,v]=local(px,pz);
      if(!active)return inside(u,v);
      if(Math.abs(v+.12)<.12&&Math.abs(u)>=active.slide*(half+.04)&&Math.abs(u)<=half+active.slide*(half+.04))return true;
      for(const [p,q] of [[a,b],[b,c],[c,d]]){
        const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((px-p[0])*dx+(pz-p[1])*dz)/(dx*dx+dz*dz)));
        if(Math.hypot(px-p[0]-dx*t,pz-p[1]-dz*t)<.18)return true;
      }
      return Math.abs(v)<.16&&Math.abs(u)>half&&Math.abs(u)<length/2||
        Math.abs(v+depth/2)<.15&&Math.abs(Math.abs(u)-length*.29)<.15;
    },
    walkAt(px,pz){
      if(!active)return;
      const [u,v]=local(px,pz);
      if(inside(u,v))return active.y;
      if(Math.abs(u)<.93&&v>0&&v<=.76)return active.y-(v>.38?.075:0);
    },
    mapAt(px,pz,feet){
      const [u,v]=local(px,pz);
      if(active&&inside(u,v)&&Math.abs(feet+active.ground(x,z)-active.y)<.65)
        return {name,plans,id:'G',room:name,x:u,z:v,planAngle:-yaw,obstacles:[],outline:true};
    }});
}

function pondHall(h){
  const [a,b,c,d]=h.rim[0],yaw=Math.atan2(b[1]-c[1],c[0]-b[0]);
  const C=Math.cos(yaw),S=Math.sin(yaw),w=Math.hypot(c[0]-b[0],c[1]-b[1])/2,
    depth=Math.hypot(a[0]-b[0],a[1]-b[1])/2;
  const world=(u,y,v)=>[h.x+u*C+v*S,y,h.z+v*C-u*S];
  const pillars=[];
  for(let i=0;i<8;i++)for(let j=0;j<6;j++)
    pillars.push(world((i/3.5-1)*(w-.38),0,(j/2.5-1)*(depth-.38)));
  return {wall(){},drawElevation:()=>true,splitContact:()=>true,
    blockedAt(x,z){return pillars.some(([u,,v])=>Math.abs((x-u)*C-(z-v)*S)<.34&&Math.abs((x-u)*S+(z-v)*C)<.34)},
    roof(b,y,kit){return zhenduRoof(world,w,depth,y,6.4,b.tile,kit,h.x,h.z,yaw,true)},
    interior(b,{box,ground,solid,store,offset}){
      const y=b.base,t=y+3.95;
      for(const [x,,z] of pillars){
        const low=Math.min(y,ground(x,z))-.18;
        box(x,(low+t)/2,z,.68,t-low,.68,yaw,'#c2bab0');
        box(x,y+5.98,z,.49,4.04,.49,yaw,'#944139');
        box(x,y+7.52,z,1.22,.58,1.22,yaw,'#346857');
        if(store)store.add(solid(x+offset.x,z+offset.z,.34,.34,yaw,low+offset.y,y+8+offset.y,'wall',{noGrip:true}));
      }
      box(h.x,t,h.z,w*2,.42,depth*2,yaw,'#65372d');
      if(store)store.add(solid(h.x+offset.x,h.z+offset.z,w,depth,yaw,t-.21+offset.y,t+.21+offset.y,'roof'));
      for(const k of [-1,1]){
        for(const [rise,tint] of [[4.95,'#994235'],[7.68,'#326454']]){
          const ht=rise>6?.55:.13;
          box(...world(0,y+rise,k*(depth-.35)),2*w,ht,.28,yaw,tint);
          box(...world(k*(w-.35),y+rise,0),.28,ht,2*depth,yaw,tint);
        }
        for(let i=1;i<56;i++)box(...world((i/28-1)*(w-.35),y+4.53,k*(depth-.35)),.085,.85,.085,yaw,'#903d32');
        for(let j=1;j<40;j++)box(...world(k*(w-.35),y+4.53,(j/20-1)*(depth-.35)),.085,.85,.085,yaw,'#903d32');
      }
    }};
}

function seoulCourt(h,{a,b}){
  if(!h.unknown||h.lift||h.anchor||h.tiered||h.profile||h.steps||h.part||
     h.model||h.campusArt||h.authored||h.surveyHeight||h.measured||h.edited||
     h.protected||h.styleInfo||h.entryId||h.draw||h.stepped||h.colonnade||
     h.kind||h.levels||h.shape||h.roofHeight||h.roofPhoto||h.roofEvidence||
     h.inferred||h.glass||h.tile||h.outlets?.length||h.tenants?.length||
     h.size<12||h.size>4800||h.metadata?.year>=1900||h.metadata?.['building:material']||
     h.metadata?.roofMaterial||h.metadata?.architecture||h.metadata?.use&&
     !/^(palace|yes|temple|historic|gatehouse|pavilion)$/.test(h.metadata.use)||
     h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4)return;
  let l=Infinity,r=-Infinity,n=Infinity,f=-Infinity;
  for(const [x,z] of h.rim[0]){
    const u=(x-a)*.999196+(z-b)*.0401,v=(z-b)*.999196-(x-a)*.0401;
    if(u< -117||u>142||v< -110||v>97)return;
    l=Math.min(l,u);r=Math.max(r,u);n=Math.min(n,v);f=Math.max(f,v);
  }
  if(l> -21&&r<21&&n> -17&&f<17||l> -12&&r<12&&n>83&&f<99)return;
  const short=Math.min(r-l,f-n),long=Math.max(r-l,f-n);
  if(short<2||long>114)return;
  const range=h.rim.length>1||h.size<.93*short*long||h.rim[0].length!==4;
  const gallery=range||long>short*3.3;
  h.design=gallery?'court':'hall';
  h.east={imperial:true,korean:true,hall:!gallery,gallery,flat:range,
    wall:'#a44c40',roof:'#454854'};
  h.height=range?4.85:Math.min(10.8,3.75+.36*short);
  delete h.estimate;
  if(!range)h.roofHeight=Math.min(4.5,.33*short);
  return true;
}
function palaceFit(h,{a,b}){
  const m=h.metadata,ring=h.rim[0];
  const stone=!h.lift&&h.height<=3.1&&!h.unknown&&h.colour?.toLowerCase?.()==='#b4a995';
  if(h.inferred||h.stepped||h.profile||h.part||h.model||h.authored||h.campusArt||
     h.styleInfo||h.surveyHeight||h.detailTier===1||h.edited||h.colonnade||h.steps||
     h.size<12||h.size>6500||h.height>44||!stone&&h.rim.length!==1||ring.length>96||
     h.shape&&!['hipped','gabled','pyramidal'].includes(h.shape)||
     m?.year>=1950||m?.architecture&&!/traditional|chinese|pagoda|ming|qing/i.test(m.architecture)||
     /steel|concrete|glass|curtain_wall|metal/i.test(m?.['building:material'])||
     m?.use&&!/^(yes|palace|gatehouse|temple|pavilion|historic|museum|public|shrine|religious)$/.test(m.use)||
     h.kind&&!/^(museum|place_of_worship|castle|attraction|historic)$/.test(h.kind)||
     h.outlets?.length||h.tenants?.length||h.levels>4)return;
  const x=h.x-a,z=h.z-b;
  // Keep the reviewed hall and its raised pieces untouched.
  if(Math.abs(x)<36&&Math.abs(z)<23)return;
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
  for(const [px,pz] of ring){
    const u=px-a-.042*(pz-b),v=pz-b+.042*(px-a);
    if(u< -374||u>372||v< -567||v>391)return;
    west=Math.min(west,u);east=Math.max(east,u);north=Math.min(north,v);south=Math.max(south,v);
  }
  const long=Math.max(east-west,south-north),short=Math.min(east-west,south-north);
  if(long>115||!stone&&(short<2||h.size<long*short*.64))return;
  const name=h.name||'',gate=m?.use==='gatehouse'||/[门門]$/.test(name);
  const pavilion=/[阁閣亭榭]$/.test(name)||h.shape==='pyramidal';
  const main=gate||pavilion||/[宫宮殿堂]$/.test(name)||m?.use==='palace'||
    h.size>260&&short>10&&long<short*3.6;
  const band=h.height-(h.lift||0);
  const plinth=!h.lift&&h.height<=3.1&&!h.unknown;
  const trim=!!h.lift&&band<2.7;
  const gallery=short<5||long>short*4;
  const flat=plinth||trim||h.lift||h.tiered||h.size<long*short*.91||short<3.4||h.height<3.6;
  const formal=main||!gallery&&Math.abs(x-.042*z)<160||/firebrick|indianred|#b22222|#cd5c5c/i.test(h.colour);
  // A palette hint is not a mapped finish. Keep the colour channels free
  // for a later sampled roof or a more specific material observation.
  h.design=main?'hall':'court';
  h.east={hall:main,pavilion,gate,imperial:true,flat,plinth,trim,gallery,
    // The reviewed upper roof rises 14 m over 32.65 m depth.
    // Keep its section ratio for compatible halls, within the source height.
    section:14/32.65,wall:plinth?'#b4a995':formal?'#a5392c':'#954334',
    roof:plinth?'#b4a995':formal?'#dc963a':gallery?'#52635d':'#bb8137'};
  if(!flat&&h.unknown&&!h.measured&&!h.levels)
    h.height=Math.max(4.3,Math.min(main?17:8,3.4+short*(main?h.east.section+.12:.36)));
  return true;
}

// OFM 20261220 z14 13489/6207, Hongyi and Tiren pavilions.
// Each pavilion is one 0–11 m body (6382187860), a skirt of four roof
// faces (6385902220), an inset drum (6385902260) and a 19–27 m hip
// (6385902240). Match every corner in tile units before consuming a set.
// The same features also contain unrelated rings elsewhere in the palace.
export function taiheWings(cells,x0,z0,span){
  const unit=span/4096;

  function key(ring){return ring.map(([x,z])=>x+','+z).sort().join(';')}
  // OFM 20261227 13489/6207. Connected stone courses exceed the
  // 115 m building cutoff. Retain every surface, hole and contact.
  const beds={
    '3:28':[[448,2618],[234,2558],[153,2446],[155,2340],[358,2358],[442,2435],[451,2602]],
    '6:20':[[180,2627],[240,2432],[170,2340],[358,2358],[428,2425],[437,2619]],
    '9:20':[[193,2627],[253,2420],[181,2340],[358,2358],[417,2415],[426,2619]],
    '3:12':[[154,2335],[149,2267],[438,2260],[436,2325],[169,2282]],
    '6:8':[[170,2334],[169,2282],[424,2276],[425,2325],[180,2293]],
    '9:8':[[181,2334],[180,2293],[414,2288],[357,2327],[242,2301]]
  };
  const records=new Map();
  for(const {houses} of cells.values())for(const h of houses){
    const anchors=beds[h.height+':'+h.rim[0].length];
    if(anchors&&!h.lift&&!h.model&&!h.campusArt&&!h.edited&&!h.authored&&
       h.colour?.toLowerCase?.()==='#b4a995'&&anchors.every(([a,b])=>h.rim[0].some(
         ([x,z])=>Math.abs((x-x0)/unit-a)<.45&&Math.abs((z-z0)/unit-b)<.45)))h.palaceBed=h.height;
    if((Math.abs((h.z-z0)/unit-2790)>120&&Math.abs((h.z-z0)/unit-2625)>8)||h.rim.length!==1||h.rim[0].length!==4||h.authored||h.campusArt||
       h.edited||h.model||h.part||h.inferred||h.profile||h.levels||h.shape||h.unknown)continue;
    const ring=h.rim[0].map(([x,z])=>[Math.round((x-x0)/unit),Math.round((z-z0)/unit)]);
    const k=key(ring);
    records.set(k,records.has(k)?null:{h,houses});
  }
  // OFM 20261227 14/13489/6207. Paired solid fire walls step down
  // from the Supreme Harmony terrace to the side gates. The slab at
  // +9 m otherwise meets a generated upper window at ankle height.
  // Keep all contacts, the inset hall returns and the two gates intact.
  function screen(top,rim){
    const h=records.get(key(rim))?.h;
    if(h&&h.height===top&&h.lift===0)h.taiheScreen=top;
  }
  // 6381570050, 404785200 and 6382187860, outer portions only.
  screen(17,[[382,2625],[382,2620],[426,2619],[426,2624]]);
  screen(14,[[437,2623],[426,2624],[426,2619],[437,2619]]);
  screen(11,[[437,2623],[437,2619],[448,2618],[448,2623]]);
  screen(11,[[451,2618],[452,2623],[448,2623],[448,2618]]);
  screen(17,[[193,2630],[193,2627],[236,2626],[236,2629]]);
  screen(14,[[180,2631],[180,2627],[193,2627],[193,2630]]);
  screen(11,[[180,2631],[164,2631],[164,2627],[180,2627]]);
  screen(11,[[160,2631],[160,2628],[164,2627],[164,2631]]);
  function fit(body,skirt,drum,hip){
    const lookup=(rim,lo,hi)=>{
      const rec=records.get(key(rim));
      return rec?.h.height===hi&&rec.h.lift===lo?rec:null;
    };
    const annex=!hip;
    const lower=lookup(body,0,annex?8:11);
    if(!lower)return;
    const rest=annex?[lookup(drum,11,14)]:[lookup(drum,0,19),lookup(hip,19,27)];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      rest.push(lookup([skirt[i],skirt[j],drum[j],drum[i]],annex?8:11,annex?11:14));
    }
    if(!rest.every(Boolean))return;
    // One datum and one footprint in preview, full detail and collisions.
    // The retained shell reaches the full ridge even without an art mount.
    if(annex)Object.assign(lower.h,{taiheAnnex:true,tiered:true,height:14,roofHeight:6,
      pitched:false,tile:'#d48741'});
    else Object.assign(lower.h,{taiheWing:body[0][0]<100?'west':'east',tiered:true,height:27.8,roofHeight:16.8,
      pitched:false,tile:'#dc963a'});
    for(const {h,houses} of rest)houses.splice(houses.indexOf(h),1);
  }
  // Each short hall north of the two pavilions has a single roof,
  // not a glazed storey on top of another. OFM 20261227: body 406058550,
  // four skirt faces 6385901790, cap 6385901850. Leave connecting galleries.
  fit([[59,2696],[81,2696],[82,2750],[60,2751]],
      [[56,2693],[85,2692],[86,2754],[57,2754]],
      [[62,2699],[78,2699],[79,2747],[64,2747]]);
  fit([[540,2680],[562,2679],[563,2734],[541,2735]],
      [[536,2677],[565,2676],[566,2737],[537,2738]],
      [[543,2683],[558,2683],[559,2731],[544,2731]]);
  fit([[57,2803],[98,2801],[101,2900],[60,2901]],
      [[54,2801],[100,2799],[104,2902],[58,2904]],
      [[62,2808],[93,2807],[96,2895],[65,2896]],
      [[59,2805],[96,2804],[99,2898],[62,2899]]);
  fit([[533,2783],[574,2782],[578,2881],[537,2882]],
      [[531,2781],[576,2780],[580,2883],[535,2884]],
      [[539,2789],[569,2788],[572,2875],[542,2876]],
      [[535,2785],[572,2784],[575,2878],[539,2880]]);
  zhenduCourt(cells,x0,z0,unit);
}

// OFM 20261227_080001_pt 14/13489/6207. Palace Museum 236439,
// west of Taihemen: Zhendu Gate, the two links and the SW corner.
// Match each roof facet as well as its supporting body. Height alone
// is not an identity: a single tile feature spans many palace roofs.
function zhenduCourt(cells,x0,z0,unit){
  const index=new Map(),stone='#c5baaa',red='#a5392c',tile='#d99538';
  const key=(lo,hi,points)=>lo+'/'+hi+'/'+points.sort().join(' ');
  for(const {houses} of cells.values())for(const h of houses){
    if(Math.abs((h.z-z0)/unit-2720)>480||Math.abs((h.x-x0)/unit-320)>300||
       h.rim.length!==1||h.rim[0].length>5)continue;
    const points=h.rim[0].map(([x,z])=>Math.round((x-x0)/unit)+','+Math.round((z-z0)/unit));
    const k=key(h.lift,h.height,points);
    const owned=h.edited||h.authored||h.campusArt||h.protected||h.model||h.profile||
      h.detailTier===0||h.detailTier===1||h.coverageTier===0||h.coverageTier===1||h.part||h.steps||h.colonnade||h.reviewedShell||h.inferred||h.draw||h.entryId;
    index.set(k,owned||index.has(k)?null:{houses,h});
  }
  function group(rows,fit){
    const list=rows.map(([lo,hi,pts])=>index.get(key(lo,hi,pts.split(' '))));
    if(!list.every(Boolean)||new Set(list).size!==list.length)return;
    if(list.some(({h,houses})=>!houses.includes(h)))return;
    const keep=fit(...list.map(q=>q.h));
    for(const {houses,h} of list)if(!keep.includes(h))houses.splice(houses.indexOf(h),1);
  }
  const base=(h,anchor,top,art={})=>Object.assign(h,{anchor,height:top,unknown:false,
    pitched:false,tiered:true,colour:stone,tile:stone,design:'court',
    east:{imperial:true,flat:true,plinth:true},campusArt:{wall(){},...art}});
  function timber(h,anchor,lo,eave,hi,role){
    const gate=role==='gate',tower=role==='tower';
    Object.assign(h,{anchor,lift:lo,height:hi,roofHeight:hi-eave,tiered:true,unknown:false,
      pitched:false,design:'hall',colour:red,tile,zhendu:role,
      east:{imperial:true,hall:gate||tower,gallery:!gate&&!tower,wall:red,roof:tile},
      campusArt:gate?zhenduPortal(h):{wall(b,ctx){hallWall(b,{...ctx,sign:1,entry:false})}}});
  }
  group([
    [0,5,'159,3049 210,3047 212,3095 160,3096'],
    [0,13,'159,3055 210,3054 211,3088 160,3090'],
    [0,5,'173,3096 197,3095 198,3132 174,3133'],
    [0,5,'171,3048 170,3011 195,3011 196,3048'],
    [13,16,'205,3061 214,3052 215,3090 206,3082'],
    [13,16,'165,3062 156,3053 214,3052 205,3061'],
    [13,16,'157,3092 156,3053 165,3062 165,3083'],
    [13,16,'206,3082 215,3090 157,3092 165,3083'],
    [16,21,'165,3062 205,3061 206,3082 165,3083']
  ],sideGate);
  // Zhaode Gate. DPM 236439 identifies the east and west companions.
  // The two mapped stair axes meet a footway. Use the west section as
  // an estimate, but register every footing and skirt independently.
  group([
    [0,5,'435,3041 486,3040 488,3087 437,3088'],
    [0,13,'436,3047 487,3046 488,3080 437,3082'],
    [0,5,'449,3088 474,3087 475,3124 450,3125'],
    [0,5,'448,3041 447,3004 471,3003 472,3040'],
    [13,16,'482,3053 490,3044 491,3082 482,3074'],
    [13,16,'441,3054 432,3045 490,3044 482,3053'],
    [13,16,'433,3084 432,3045 441,3054 442,3075'],
    [13,16,'482,3074 491,3082 433,3084 442,3075'],
    [16,21,'441,3054 482,3053 482,3074 442,3075']
  ],sideGate);
  // Houyoumen / Houzuomen and the paired corner towers north of
  // Zhonghedian. OFM 13489/6207 20261227. Keep the north gate survey
  // independent from the Zhendu rise. Exact exterior signatures only.
  for(const [top,pts] of [
    [17,'181,2340 181,2334 243,2332 243,2338'],[14,'170,2340 170,2334 181,2334 181,2340'],
    [11,'155,2340 154,2335 170,2334 170,2340'],[11,'151,2340 151,2335 154,2335 155,2340'],
    [17,'358,2333 357,2327 415,2325 415,2331'],[14,'415,2331 415,2325 425,2325 425,2331'],
    [11,'425,2331 425,2325 436,2325 436,2331'],[11,'436,2331 436,2325 439,2325 439,2331']
  ])group([[0,top,pts]],h=>{h.taiheScreen=top;return [h]});
  group([
    [0,5,'99,2314 150,2312 151,2360 100,2361'],
    [0,13,'99,2320 150,2319 151,2353 100,2355'],
    [0,5,'112,2361 137,2360 138,2397 113,2398'],
    [0,5,'111,2313 110,2276 135,2276 136,2313'],
    [13,16,'105,2327 96,2318 154,2317 145,2326'],
    [13,16,'97,2357 96,2318 105,2327 105,2348'],
    [13,16,'146,2347 155,2355 97,2357 105,2348'],
    [13,16,'145,2326 154,2317 155,2355 146,2347'],
    [16,21,'105,2327 145,2326 146,2347 105,2348']
  ],rearGate);
  group([
    [0,5,'439,2300 490,2299 491,2346 440,2348'],
    [0,13,'439,2307 490,2305 491,2340 440,2341'],
    [0,5,'452,2347 477,2347 478,2384 453,2384'],
    [0,5,'451,2300 450,2263 474,2262 475,2299'],
    [13,16,'436,2343 435,2305 444,2313 445,2334'],
    [13,16,'444,2313 435,2305 493,2303 485,2312'],
    [13,16,'485,2333 494,2342 436,2343 445,2334'],
    [13,16,'485,2312 493,2303 494,2342 485,2333'],
    [16,21,'444,2313 485,2312 485,2333 445,2334']
  ],rearGate);
  function rearGate(deck,gate,south,north){
    const anchor={x:deck.x,z:deck.z};
    base(deck,anchor,5,{splitContact:()=>true,blockedAt:()=>false});
    timber(gate,anchor,5,12.55,21,'gate');
    for(const h of [south,north]){
      base(h,anchor,5,zhenduSlope(h===south?1:-1,deck.rim[0],h.rim[0]));
      h.steps={flight(b,{ground}){return b.finishSlope(ground)}};
    }
    return [deck,gate,south,north];
  }
  function sideGate(deck,gate,south,north){
    const anchor={x:deck.x,z:deck.z};
    // Wang Puzi, DPM T00018: 16.16 minus 12.94 on the gate,
    // 12.08 minus 9.52 on the links. OFM 5 is a placeholder.
    base(deck,anchor,3.22,{splitContact:()=>true,blockedAt:()=>false});
    timber(gate,anchor,3.22,10.77,16.16,'gate');
    for(const h of [south,north]){
      const sign=h===south?1:-1;
      base(h,anchor,3.22,zhenduSlope(sign,deck.rim[0],h.rim[0]));
      h.steps={flight(b,{ground}){return b.finishSlope(ground)}};
    }
    return [deck,gate,south,north];
  }
  // Taihemen's double eaves (DPM 236439). Only join the nine elevated
  // roof polygons. The fitted visit below owns the doors and 15 m ceiling.
  group([
    [17,29,'280,3083 279,3056 367,3053 368,3080'],
    [15,17,'367,3053 279,3056 263,3041 382,3038'],
    [15,17,'263,3041 279,3056 280,3083 265,3099 264,3060'],
    [15,17,'265,3099 280,3083 368,3080 384,3095 338,3096'],
    [15,17,'368,3080 367,3053 382,3038 384,3095'],
    [21,25,'269,3048 374,3044 367,3053 279,3056'],
    [21,25,'271,3093 269,3048 279,3056 280,3083'],
    [21,25,'280,3083 368,3080 376,3089 271,3093'],
    [21,25,'368,3080 367,3053 374,3044 376,3089']
  ],h=>{
    const rim=[[[263,3041],[382,3038],[384,3095],[265,3099]]
      .map(([x,z])=>[x0+x*unit,z0+z*unit])];
    Object.assign(h,{lift:15,height:15.1,unknown:false,tiered:true,pitched:false,
      tile,colour:red,anchor:{x:x0+322.5*unit,z:z0+3068.5*unit},
      campusArt:{wall(){},drawElevation(){return true},splitContact:()=>true,blockedAt:()=>false,
        roof(b,cap,kit){
          return hallRoof({rim,size:119*58*unit*unit,taiheCrown:true,
            east:{imperial:true,hall:true}},cap-.1,14,tile,kit);
        }}});
    return [h];
  });
  // West return to Taihemen. The same ring is a pedestrian stair in
  // the transport layer. Project its head onto the podium's west edge.
  group([[0,7,'263,3100 244,3101 244,3094 263,3094']],h=>sideStair(h,1));
  group([
    [0,7,'385,3093 385,3087 400,3087 400,3093']
  ],h=>sideStair(h,-1));
  function sideStair(h,sign){
    const rotate=([x,z])=>[z,-x],ring=h.rim[0].map(rotate);
    const deck=[[263,3103],[261,3039],[384,3035],[386,3100]]
      .map(([x,z])=>rotate([x0+x*unit,z0+z*unit]));
    base(h,{x:x0+323.5*unit,z:z0+3069.25*unit},3.6,zhenduSlope(sign,deck,ring,true));
    h.rim=[ring.map(([u,v])=>[-v,u])];
    h.steps={flight(b,{ground}){return b.finishSlope(ground)}};
    return [h];
  }
  // The long gallery returning north from the SW corner has a single
  // tiled roof. Its four skirts and cap must match as one assembly.
  group([
    [0,3,'71,3058 68,2918 101,2917 102,3057'],
    [0,7,'70,2927 93,2927 95,3040 72,3041'],
    [7,9,'66,2922 96,2921 88,2931 74,2932'],
    [7,9,'99,3045 91,3036 88,2931 96,2921'],
    [7,9,'69,3046 66,2922 74,2932 77,3036'],
    [7,9,'69,3046 77,3036 91,3036 99,3045 76,3046'],
    [9,14,'74,2932 88,2931 91,3036 77,3036']
  ],(deck,body)=>{
    const anchor={x:body.x,z:body.z};
    base(deck,anchor,2);
    timber(body,anchor,2,7,14,'west');
    for(const pts of ['101,3013 101,3001 114,3001 114,3013','101,2950 113,2950 113,2961 101,2962'])
      group([[0,3,pts]],h=>[base(h,anchor,2)]);
    return [deck,body];
  });
  group([
    [0,4,'71,3058 113,3056 114,3098 72,3099'],
    [0,12,'77,3094 76,3062 108,3061 109,3093'],
    [0,15,'77,3063 107,3063 108,3092 78,3093'],
    [15,17,'79,3065 71,3058 113,3056 105,3064'],
    [15,17,'72,3099 71,3058 79,3065 80,3091'],
    [15,17,'80,3091 106,3090 114,3098 72,3099'],
    [15,17,'106,3090 105,3064 113,3056 114,3098'],
    [0,18,'79,3065 105,3064 106,3090 80,3091'],
    [18,20,'102,3068 83,3069 76,3062 108,3061'],
    [18,20,'77,3094 76,3062 83,3069 83,3086'],
    [18,20,'77,3094 83,3086 102,3086 109,3093'],
    [18,20,'102,3086 102,3068 108,3061 109,3093'],
    [20,25,'83,3069 102,3068 102,3086 83,3086']
  ],cornerTower);
  group([
    [0,4,'540,3039 581,3038 583,3079 541,3080'],
    [0,12,'545,3075 545,3043 577,3042 578,3075'],
    [0,15,'546,3045 576,3044 577,3073 547,3074'],
    [15,17,'575,3071 574,3046 581,3038 583,3079'],
    [15,17,'548,3046 540,3039 581,3038 574,3046'],
    [15,17,'541,3080 540,3039 548,3046 549,3072'],
    [15,17,'549,3072 575,3071 583,3079 541,3080'],
    [0,18,'548,3046 574,3046 575,3071 549,3072'],
    [18,20,'571,3067 571,3050 577,3042 578,3075'],
    [18,20,'571,3050 551,3050 545,3043 577,3042'],
    [18,20,'545,3075 552,3068 571,3067 578,3075'],
    [18,20,'545,3075 545,3043 551,3050 552,3068'],
    [20,25,'551,3050 571,3050 571,3067 552,3068']
  ],cornerTower);
  // Two northern counterparts. Require every skirt and the cap,
  // otherwise leave even the projected podium unchanged.
  group([
    [0,4,'39,2320 80,2319 81,2360 40,2361'],
    [0,12,'44,2357 44,2324 76,2324 77,2356'],
    [0,15,'45,2326 75,2325 75,2354 46,2355'],
    [15,17,'40,2361 39,2320 47,2328 48,2353'],
    [15,17,'48,2353 74,2353 81,2360 40,2361'],
    [15,17,'47,2328 39,2320 80,2319 73,2327'],
    [15,17,'74,2353 73,2327 80,2319 81,2360'],
    [0,18,'47,2328 73,2327 74,2353 48,2353'],
    [18,20,'44,2357 51,2349 70,2349 77,2356'],
    [18,20,'44,2357 44,2324 50,2331 51,2349'],
    [18,20,'70,2331 50,2331 44,2324 76,2324'],
    [18,20,'70,2349 70,2331 76,2324 77,2356'],
    [20,25,'50,2331 70,2331 70,2349 51,2349']
  ],cornerTower);
  group([
    [0,4,'512,2303 554,2302 555,2343 513,2344'],
    [0,12,'518,2339 517,2307 549,2306 550,2339'],
    [0,15,'518,2308 548,2308 549,2337 519,2338'],
    [15,17,'547,2335 546,2310 554,2302 555,2343'],
    [15,17,'520,2310 512,2303 554,2302 546,2310'],
    [15,17,'513,2344 512,2303 520,2310 521,2336'],
    [15,17,'521,2336 547,2335 555,2343 513,2344'],
    [0,18,'520,2310 546,2310 547,2335 521,2336'],
    [18,20,'543,2331 543,2313 549,2306 550,2339'],
    [18,20,'543,2313 524,2314 517,2307 549,2306'],
    [18,20,'518,2339 524,2332 543,2331 550,2339'],
    [18,20,'518,2339 517,2307 524,2314 524,2332'],
    [20,25,'524,2314 543,2313 543,2331 524,2332']
  ],cornerTower);
  function cornerTower(deck,tower){
    const anchor={x:deck.x,z:deck.z};
    base(deck,anchor,4);
    timber(tower,anchor,4,12,25,'tower');
    return [deck,tower];
  }
  group([
    [0,4,'385,3083 384,3054 432,3052 433,3082'],
    [0,9,'433,3072 433,3075 385,3076 384,3059 433,3057'],
    [0,4,'433,3082 432,3052 436,3052 437,3082'],
    [0,9,'433,3075 433,3057 436,3057 436,3075'],
    [9,10,'433,3060 432,3055 436,3055 436,3060'],
    [9,10,'384,3062 384,3056 432,3055 433,3060'],
    [9,10,'385,3080 385,3073 433,3072 433,3079'],
    [9,10,'433,3072 433,3060 436,3060 436,3072'],
    [9,10,'436,3072 436,3078 433,3079 433,3072'],
    [10,15,'385,3073 384,3062 433,3060 433,3072'],
    [0,4,'384,3083 383,3054 384,3054 385,3083'],
    [0,9,'375,3077 375,3059 384,3059 385,3076'],
    [9,10,'384,3062 375,3062 375,3057 384,3056'],
    [9,10,'375,3080 375,3074 385,3073 385,3080'],
    [10,15,'375,3074 375,3062 384,3062 385,3073']
  ],link);
  group([
    [0,4,'491,3078 490,3048 540,3047 541,3077'],
    [0,9,'491,3071 490,3054 541,3053 541,3070'],
    [0,4,'491,3078 488,3078 487,3048 490,3048'],
    [0,9,'487,3072 487,3054 490,3054 491,3071'],
    [0,9,'545,3070 541,3070 541,3053 545,3053'],
    [9,10,'545,3055 541,3055 540,3050 545,3050'],
    [9,10,'490,3057 487,3057 487,3051 490,3051'],
    [9,10,'490,3057 490,3051 540,3050 541,3055'],
    [9,10,'487,3069 487,3057 490,3057 491,3068'],
    [9,10,'491,3074 491,3068 541,3067 541,3073'],
    [9,10,'488,3075 487,3069 491,3068 491,3074'],
    [9,10,'545,3073 541,3073 541,3067 545,3067'],
    [10,15,'541,3067 541,3055 545,3055 545,3067'],
    [10,15,'491,3068 490,3057 541,3055 541,3067']
  ],link);
  group([
    [0,3,'540,3039 535,2899 571,2898 574,3038'],
    [0,7,'547,2908 570,2907 573,3021 550,3021'],
    [0,3,'537,2944 518,2945 518,2932 536,2932'],
    [0,3,'539,2995 520,2996 520,2985 538,2984'],
    [7,9,'543,2903 574,2902 566,2912 552,2912'],
    [7,9,'576,3026 568,3016 566,2912 574,2902'],
    [7,9,'546,3027 554,3017 568,3016 576,3026 570,3026'],
    [7,9,'546,3027 543,2903 552,2912 554,3017'],
    [9,14,'552,2912 566,2912 568,3016 554,3017']
  ],(deck,body,a,b)=>{
    const anchor={x:body.x,z:body.z};
    for(const stone of [deck,a,b])base(stone,anchor,2);
    timber(body,anchor,2,7,14,'east');
    return [deck,body,a,b];
  });
  // OSM pedestrian terraces and transverse steps. The hall is already
  // assembled above. Share its grade without cutting the hall perimeter.
  function wingApproach(deck,flight,body){
    if(!body.taiheWing)return [deck,flight,body];
    const sign=body.taiheWing==='east'?1:-1,anchor={x:body.x,z:body.z};
    const rotate=([x,z])=>[z,-x],ring=flight.rim[0].map(rotate);
    base(deck,anchor,4,{splitContact:()=>true,blockedAt:()=>false});
    base(flight,anchor,4,zhenduSlope(sign,deck.rim[0].map(rotate),ring,true));
    flight.rim=[ring.map(([u,v])=>[-v,u])];
    flight.steps={flight(b,{ground}){return b.finishSlope(ground)}};
    body.anchor=anchor;body.lift=4;
    body.east={hall:true,imperial:true,flat:false,wall:red,roof:tile};
    body.campusArt={wall(b,ctx){hallWall(b,{...ctx,sign:1,entry:false})}};
    return [deck,flight,body];
  }
  group([
    [0,4,'522,2900 517,2762 579,2760 584,2897'],
    [0,4,'520,2837 488,2839 488,2824 519,2823'],
    [0,27.8,'533,2783 574,2782 578,2881 537,2882']
  ],wingApproach);
  group([
    [0,4,'53,2919 48,2781 107,2779 111,2916'],
    [0,4,'109,2854 109,2840 133,2839 133,2853'],
    [0,27.8,'57,2803 98,2801 101,2900 60,2901']
  ],wingApproach);
  // The two 148 m ranges beside the three halls exceed palaceFit's
  // ordinary span. OFM 13489/6207, match the podium and body together.
  // Keep the mapped ridge elevation and use the local gallery section.
  function range(deck,body){
    const anchor={x:deck.x,z:deck.z};
    base(deck,anchor,2);
    timber(body,anchor,2,9,15,'range');
    return [deck,body];
  }
  group([
    [0,3,'39,2365 82,2364 90,2687 48,2688'],
    [0,15,'48,2688 39,2365 69,2365 77,2687']
  ],range);
  group([
    [0,3,'515,2349 550,2348 561,2672 526,2673'],
    [0,15,'533,2673 522,2349 550,2348 561,2672']
  ],range);
  // Short returns to the Central Left and Central Right gates. The
  // neighbouring visits own the gates themselves and both stair pairs.
  group([
    [0,4,'506,2633 505,2607 523,2606 524,2632'],
    [0,9,'506,2627 506,2612 524,2611 524,2626'],
    [0,4,'524,2632 523,2606 531,2606 531,2632'],
    [0,4,'506,2633 503,2633 502,2607 505,2607'],
    [0,9,'524,2626 524,2611 531,2611 531,2626'],
    [0,9,'503,2627 502,2612 506,2612 506,2627'],
    [9,10,'524,2614 506,2615 506,2609 523,2609'],
    [9,10,'523,2609 531,2608 531,2614 524,2614'],
    [9,10,'524,2629 506,2630 506,2623 524,2623'],
    [9,10,'524,2629 524,2623 531,2623 531,2629'],
    [9,10,'506,2630 503,2630 503,2624 506,2623'],
    [9,10,'506,2623 503,2624 502,2615 506,2615'],
    [9,10,'502,2615 502,2609 506,2609 506,2615'],
    [10,15,'524,2623 524,2614 531,2614 531,2623'],
    [10,15,'506,2623 506,2615 524,2614 524,2623']
  ],link);
  group([
    [0,4,'106,2647 89,2648 88,2621 106,2621'],
    [0,9,'89,2641 88,2627 106,2626 106,2640'],
    [0,4,'89,2648 76,2648 76,2622 88,2621'],
    [0,4,'106,2647 106,2621 109,2621 110,2647'],
    [0,9,'76,2641 76,2627 88,2627 89,2641'],
    [0,9,'106,2640 106,2626 109,2626 110,2640'],
    [9,10,'89,2644 76,2644 76,2639 89,2638'],
    [9,10,'76,2630 76,2624 88,2624 89,2630'],
    [9,10,'88,2624 106,2623 106,2629 89,2630'],
    [9,10,'106,2638 106,2629 109,2629 110,2638'],
    [9,10,'106,2644 89,2644 89,2638 106,2638'],
    [9,10,'106,2623 109,2623 109,2629 106,2629'],
    [10,15,'89,2638 76,2639 76,2630 89,2630'],
    [10,15,'89,2638 89,2630 106,2629 106,2638']
  ],link);
  // Houzuomen and Houyoumen: the last short roof sections between
  // the gate piers and corner towers (OFM 14/13489/6207, 20261227).
  // Each outer pier lands on the adjoining tower deck. Carry only
  // the surveyed inner deck return. Section estimated from south links.
  group([
    [0,4,'494,2338 493,2312 513,2311 513,2338'],
    [0,9,'494,2332 494,2316 513,2316 513,2332'],
    [0,4,'494,2338 491,2338 490,2312 493,2312'],
    [0,9,'494,2332 490,2332 490,2317 494,2316'],
    [0,9,'513,2332 513,2316 517,2316 517,2332'],
    [9,10,'494,2335 491,2335 490,2329 494,2329'],
    [9,10,'490,2329 490,2320 494,2320 494,2329'],
    [9,10,'494,2320 490,2320 490,2313 494,2313'],
    [9,10,'494,2320 494,2313 513,2313 513,2319'],
    [9,10,'513,2319 513,2313 517,2313 517,2319'],
    [9,10,'513,2335 494,2335 494,2329 513,2328'],
    [9,10,'513,2335 513,2328 517,2328 517,2335'],
    [10,15,'494,2329 494,2320 513,2319 513,2328'],
    [10,15,'513,2328 513,2319 517,2319 517,2328']
  ],link);
  group([
    [0,4,'81,2354 80,2324 96,2323 97,2353'],
    [0,9,'81,2348 81,2329 96,2329 97,2348'],
    [0,4,'97,2353 96,2323 99,2323 100,2353'],
    [0,9,'97,2348 96,2329 99,2329 100,2347'],
    [0,9,'81,2348 77,2348 76,2329 81,2329'],
    [9,10,'96,2345 96,2331 100,2331 100,2345'],
    [9,10,'97,2351 96,2345 100,2345 100,2350'],
    [9,10,'81,2351 81,2346 96,2345 97,2351'],
    [9,10,'77,2346 81,2346 81,2351 77,2351'],
    [9,10,'81,2326 81,2331 76,2332 76,2326'],
    [9,10,'96,2331 81,2331 81,2326 96,2326'],
    [9,10,'96,2331 96,2326 99,2326 100,2331'],
    [10,15,'81,2346 77,2346 76,2332 81,2331'],
    [10,15,'81,2346 81,2331 96,2331 96,2345']
  ],link);
  function link(deck,body,...parts){
    const anchor={x:deck.x,z:deck.z},keep=[deck,body];
    base(deck,anchor,2.56);
    timber(body,anchor,2.56,7.56,12.08,'link');
    // Fitted roof runs to the party walls, including the end piers.
    body.zhenduEnds=parts.filter(h=>!h.lift&&h.height===9).flatMap(h=>h.rim[0]);
    // Keep the original narrow end returns as solid piers. The old
    // 9–10 m strips and raised slabs are replaced by the fitted hip.
    for(const h of parts)if(!h.lift){
      base(h,anchor,h.height===9?7.56:2.56);
      if(h.height===9)h.colour=red;
      keep.push(h);
    }
    return keep;
  }
  group([
    [0,4,'157,3090 113,3091 113,3061 156,3060'],
    [0,9,'113,3085 113,3067 156,3066 157,3084'],
    [0,4,'157,3090 156,3060 159,3060 160,3090'],
    [0,9,'160,3067 160,3083 157,3084 156,3066 160,3066'],
    [0,9,'108,3069 108,3067 113,3067 113,3085 109,3085'],
    [9,10,'160,3067 156,3068 156,3063 160,3063'],
    [9,10,'156,3068 113,3069 113,3065 156,3063'],
    [9,10,'108,3069 108,3065 113,3065 113,3069'],
    [9,10,'109,3087 109,3083 113,3082 113,3087'],
    [9,10,'113,3087 113,3082 157,3081 157,3086'],
    [9,10,'157,3081 156,3068 160,3067 160,3081'],
    [9,10,'160,3086 157,3086 157,3081 160,3081'],
    [10,15,'109,3083 108,3069 113,3069 113,3082'],
    [10,15,'113,3082 113,3069 156,3068 157,3081']
  ],link);
  group([
    [0,4,'215,3088 214,3059 262,3058 262,3087'],
    [0,9,'215,3083 214,3064 262,3063 262,3082'],
    [0,4,'215,3088 211,3088 211,3083 211,3059 214,3059'],
    [0,9,'215,3083 211,3083 211,3064 214,3064'],
    [9,10,'214,3067 211,3067 211,3061 214,3061'],
    [9,10,'214,3061 262,3060 262,3066 214,3067'],
    [9,10,'215,3085 215,3080 262,3079 262,3084'],
    [9,10,'211,3080 211,3067 214,3067 215,3080'],
    [9,10,'211,3085 211,3080 215,3080 215,3085'],
    [10,15,'215,3080 214,3067 262,3066 262,3079'],
    [0,4,'263,3058 264,3084 264,3087 262,3087 262,3058'],
    [0,9,'270,3066 271,3082 262,3082 262,3063 270,3063'],
    [9,10,'262,3066 262,3060 270,3060 270,3066'],
    [9,10,'271,3084 262,3084 262,3079 270,3079'],
    [10,15,'262,3079 262,3066 270,3066 270,3079']
  ],link);
  group([
    // streets.js floors the two 1 m stone footprints to 3 on decode.
    [0,3,'107,3227 77,3227 74,3101 104,3101'],
    [0,3,'105,3161 105,3148 124,3147 124,3160'],
    [0,7,'83,3227 80,3101 100,3101 104,3227'],
    [0,11,'87,3227 84,3101 96,3101 100,3227'],
    [7,8,'83,3227 80,3101 84,3101 87,3227'],
    [7,8,'100,3227 96,3101 100,3101 104,3227']
  ],(deck,apron,h)=>{
    const anchor={x:h.x,z:h.z};
    base(deck,anchor,1);
    base(apron,anchor,1);
    timber(h,anchor,1,7,11,'west');
    return [deck,apron,h];
  });
}

// The south approach has a mapped steps centreline. Fit both flights.
// Join their heads to the actual quantized podium edge. The stair hook
// provides terrain at the toe after roof() supplies the drawing kit.
function zhenduSlope(sign,deck,ring,side=false){
  const edge=(ring,side)=>[...ring].sort((a,b)=>side*(b[1]-a[1])).slice(0,2).sort((a,b)=>a[0]-b[0]);
  const [p,q]=edge(deck,sign);
  const at=x=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);
  for(const point of edge(ring,-sign))point[1]=at(point[0]);
  return {wall(){},blockedAt:()=>false,splitContact:()=>true,
    roof(b,top,{quad}){
      const [l,r]=edge(ring,-sign),[u,v]=edge(ring,sign);
      b.finishSlope=ground=>{
        delete b.finishSlope;
        const sample=([a,b])=>side?ground(-b,a):ground(a,b);
        const left=sample(u),right=sample(v);
        const mix=(a,b,t)=>a+(b-a)*t;
        const count=20;
        const point=(t,k,level=t)=>[mix(mix(l[0],u[0],t),mix(r[0],v[0],t),k),
          mix(top,mix(left,right,k),level),mix(mix(l[1],u[1],t),mix(r[1],v[1],t),k)];
        const drop=a=>[a[0],Math.min(left,right,b.base)-1,a[2]];
        const emit=side?([a,y,b])=>[-b,y,a]:q=>q;
        const panel=(a,c,d,e,t)=>sign>0?quad(emit(a),emit(c),emit(d),emit(e),t):quad(e,d,c,a,t);
        for(let i=0;i<count;i++){
          const t=i/count,next=(i+1)/count;
          for(const [lo,hi] of [[0,.045],[.045,.955],[.955,1]]){
            panel(point(t,lo),point(next,lo,t),point(next,hi,t),point(t,hi),
              lo===.045?(i%2?'#c5bba8':'#d0c6b4'):'#ede1cd');
            panel(point(next,lo,t),point(next,lo),point(next,hi),point(next,hi,t),'#aba18f');
          }
          for(const k of [0,1]){
            const a=point(k?next:t,k,t),c=point(k?t:next,k,t);
            panel(a,drop(a),drop(c),c,'#b7ab98');
          }
        }
        const clamp=t=>Math.min(1,Math.max(0,t));
        return (x,z)=>{
          if(side)[x,z]=[z,-x];
          let k=clamp((x-l[0])/(r[0]-l[0])),t=0;
          for(let j=0;j<3;j++){
            const head=mix(l[1],r[1],k);
            t=clamp((z-head)/(mix(u[1],v[1],k)-head));
            const a=mix(l[0],u[0],t);
            k=clamp((x-a)/(mix(r[0],v[0],t)-a));
          }
          return mix(top,mix(left,right,k),Math.floor(t*count)/count);
        };
      };
      return null;
    }};
}

// DPM T00070 p.1. Single xieshan roof: the ends stop rising
// at the mapped 16 m break. A vertical gable closes each end.
function zhenduRoof(point,w,d,y,rise,tile,{box,tri,quad},x,z,yaw,korean=false){
  const W=w+1.12,D=d+1.1,g=W*.70,e=D*.56,H=rise*3/8;
  const corner=(u,v)=>.66*Math.max(0,Math.abs(u)/W+Math.abs(v)/D-1.44)**2/.3136;
  function height(u,v){
    const t=Math.min((W-Math.abs(u))/(W-g),(D-Math.abs(v))/(D-e));
    if(t<1-1e-7)return y+H*Math.max(0,t)+corner(u,v);
    return y+rise-(rise-H)*Math.abs(v)/e;
  }
  const rim=(u,v)=>point(u,y+corner(u,v),v);
  const ridge=k=>point(k*g,y+rise,0);
  const knee=(k,j)=>point(k*g,y+H,j*e);
  const frame=korean?'#366955':'#933026',gold=korean?'#626874':'#f1b54d';
  box(x,y-.12,z,2*w,.24,2*d,yaw,'#703424');
  for(const k of [-1,1]){
    for(const end of [false,true]){
      const panel=(a,b,c,d,t)=>(end?k<0:k>0)?quad(a,b,c,d,t):quad(d,c,b,a,t);
      const outer=t=>end?rim(k*W,t*D):rim(t*W,k*D);
      const inner=t=>point((end?k:t)*g,y+H,(end?t:k)*e);
      const seat=t=>point((end?k:t)*w,y-.24,(end?t:k)*d);
      const below=([a,b,c])=>[a,b-.24,c];
      for(let j=0;j<8;j++){
        const a=j/4-1,b=a+.25,A=outer(a),B=outer(b);
        panel(A,B,inner(b),inner(a),tile);
        panel(A,below(A),below(B),B,gold);
        panel(below(A),seat(a),seat(b),below(B),frame);
      }
    }
    quad(knee(-k,k),knee(k,k),ridge(k),ridge(-k),tile);
    tri(knee(k,k),knee(k,-k),ridge(k),frame,true);
    box(...point(k*g,y+H,0),.26,.23,2*e+.25,yaw,gold);
  }
  box(...point(0,y+rise,0),2*g+.56,.32,.4,yaw,gold);
  return {x,z,yaw,w:W,d:D,top:y+rise,height};
}

// One open central passage. Same local frame for piers and contacts.
function zhenduPortal(h){
  const ring=[...h.rim[0]].sort((a,b)=>a[1]-b[1]);
  const [a,b]=ring.slice(0,2).sort((a,b)=>a[0]-b[0]);
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw);
  const W=20.13/2,D=13.25/2;
  const world=(x,z)=>[h.x+x*c+z*s,h.z+z*c-x*s];
  h.rim=[[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]];
  h.size=4*W*D;
  const span=W/3,parts=[],solid=[];
  function add(x,z,w,d,l,r,t,hit=false){
    l*=7.55/8;r*=7.55/8;
    const [u,v]=world(x,z),p={u,v,w,d,l,r,t};
    parts.push(p);
    if(hit)solid.push(p);
  }
  const red='#9d3124',green='#1b5a56',gold='#d7a54b';
  for(const k of [-1,1]){
    add(k*(W+span)/2,0,W-span,1.12,0,6.4,red,true);
    for(const f of [-1,1]){
      for(const x of [span+.27,W-.32]){
        add(k*x,f*(D-.48),.64,.64,0,.42,'#d2c6b3',true);
        add(k*x,f*(D-.48),.5,.5,.42,7.46,red,true);
        add(k*x,f*(D-.48),1.14,1.12,6.72,7.24,green);
        add(k*x,f*(D-.48),1.36,1.28,7.24,7.45,gold);
      }
      add(k*(span+.18),f*1.5,.36,3,0,5.86,'#7f2519',true);
      for(let i=0;i<6;i++)add(k*(span+.45+i*(W-span-.9)/5),f*.61,.10,.1,.2,6.4,'#7e241f');
    }
    add(0,k*(D-.48),2*W,.72,7.45,8,green);
    add(0,k*(D-.48),2*W,.81,7.46,7.56,gold);
    add(k*(W-.32),0,.64,2*D-1.68,7.45,8,green);
    add(0,k*.6,2*W,.15,6.35,6.50,gold);
  }
  add(0,0,2*W,1.12,6.4,7.82,green);
  add(0,0,2*W,2*D,7.82,8,'#65382d');
  return {wall(){},splitContact:()=>true,
    blockedAt(x,z){return solid.some(({u,v,w,d})=>
      Math.abs((x-u)*c-(z-v)*s)<w/2&&Math.abs((x-u)*s+(z-v)*c)<d/2)},
    interior(b,{solid:box,offset,store}){
      if(store)for(const p of solid)
        store.add(box(offset.x+p.u,offset.z+p.v,p.w/2,p.d/2,yaw,
          offset.y+b.base+p.l,offset.y+b.base+p.r,'wall',{noGrip:true}));
    },
    drawElevation(b,{i,box}){
      if(i===0)for(const p of parts)
        box(p.u,b.base+(p.l+p.r)/2,p.v,p.w,p.r-p.l,p.d,yaw,p.t);
      return true;
    }};
}

export function tradition(h,nearby,court){
  if((h.taiheWing||h.taiheAnnex)&&!h.campusArt&&!h.authored&&!h.model&&!h.edited){
    h.design='hall';
    h.east={hall:true,imperial:true,flat:false,wall:'#a5392c',roof:'#dc963a'};
    h.roofHeight=h.taiheAnnex?6:16.8;
    return h;
  }
  if(h.palaceBed===h.height&&h.palaceBed&&!h.lift&&!h.edited&&!h.authored&&
     !h.model&&!h.campusArt&&!h.profile&&!h.steps&&!h.entryId&&!h.tenants?.length&&!h.outlets?.length){
    h.design='court';
    h.east={imperial:true,flat:true,plinth:true,wall:'#b4a995',roof:'#b4a995'};
    return h;
  }
  if(court&&h.taiheScreen&&h.height===h.taiheScreen&&!h.lift&&!h.part&&!h.profile&&
     !h.campusArt&&!h.authored&&!h.model&&!h.edited&&!h.outlets?.length&&!h.tenants?.length){
    // trim suppresses hallWall's invented pane cuts. The normal
    // mapped perimeter still emits the solid firebrick finish.
    h.east={hall:false,imperial:true,flat:true,trim:true,wall:'#a5392c',roof:'#dc963a'};
    return h;
  }
  if(court&&(court.seoul?seoulCourt(h,court):palaceFit(h,court)))return h;
  if(h.tiered||h.authored||h.campusArt||h.profile||h.surveyHeight||h.detailTier===1)return h;
  if(h.part||h.lift||h.model||h.stepped||h.size<28||h.size>6500)return h;
  const m=h.metadata;
  if(h.shape==='flat'||m?.architecture&&!/traditional|chinese|japanese|pagoda|shinto/i.test(m.architecture)||
     /glass|steel|curtain_wall/i.test(m?.['building:material'])||m?.year>=1950&&h.kind!=='place_of_worship')return h;
  const name=h.name||'',ritual=/佛殿|大殿|宝殿|寶殿|配殿|殿$|祠堂$|宗祠$|禅寺$|寺院$|庙$|廟$|道观$|道觀$|[寺宮宫]$/.test(name);
  const pavilion=/[阁閣亭榭]$|佛塔$|宝塔$|寶塔$/.test(name);
  const gate=/[門门]$/.test(name);
  const sacred=h.kind==='place_of_worship'&&/buddhist|taoist|traditional|shinto|temple|shrine/.test(h.style);
  const protectedStyle=ritual||pavilion||gate||sacred;
  if(!protectedStyle&&h.design!=='hall'&&h.design!=='court'&&h.design!=='timber'&&!h.direct)return h;
  if(h.kind&&/hotel|school|clinic|industry|station|bank|market/.test(h.kind))return h;
  let complex=false,japanese=h.style==='shinto',lane=false,han=false;
  for(const [n,x,z] of nearby){
    const d=(h.x-x)**2+(h.z-z)**2;
    if(d>230**2)continue;
    if(/[\u4e00-\u9fff]/u.test(n))han=true;
    if(/[ぁ-んァ-ン]/u.test(n))japanese=true;
    if(/寺$|庙$|宮$|宫$|佛殿$|大殿$|寶殿$|宝殿$|禅院$|配殿$|道观$|殿$/.test(n)&&d<95**2)complex=true;
    if(/四合院|胡同|古巷|古街|hutong/i.test(n)&&d<125**2)lane=true;
  }
  const hall=ritual||pavilion||(gate&&complex)||sacred&&han||h.design==='hall';
  if(!hall&&h.design!=='court'&&h.design!=='timber'&&(!h.direct||!han||!lane&&!complex||h.height>14||h.size>1050))return h;
  if(!h.measured&&!h.levels&&h.unknown){
    h.height=hall?Math.min(24,Math.max(6,Math.sqrt(h.size)*(pavilion?.97:.54))):Math.min(6.5,3.9+Math.sqrt(h.size)*.08);
  }
  h.design=hall?'hall':japanese?'timber':'court';
  h.east={hall,pavilion,gate,japanese};
  h.paletteTile=!h.tile;
  h.tile=h.tile||(japanese?'#434b59':hall?/宫|宮|殿|御|阁|閣|門|门/.test(name)?'#dda442':'#40766c':'#495461');
  return h;
}

export function hallRoof(b,y,rise,tint,{tri,quad,box}){
  // Stepped fire walls. Fit coping to the four surveyed corners.
  if(b.taiheScreen&&b.east.trim&&b.rim[0].length===4){
    const sorted=[...b.rim[0]].sort((p,q)=>p[0]-q[0]);
    const end=i=>{
      const [[x,z],[u,v]]=sorted.slice(i,i+2).sort((a,c)=>a[1]-c[1]);
      return (k,h)=>[(x+u)/2+k*(u-x)*.59,y+h,(z+v)/2+k*(v-z)*.59];
    };
    const west=end(0),east=end(2);
    for(const k of [-1,1]){
      const a=k>0?west:east,c=k>0?east:west;
      quad(a(k,.1),c(k,.1),c(0,.57),a(0,.57),'#dc963a');
      quad(a(k,-.14),c(k,-.14),c(k,.1),a(k,.1),'#ae6623');
      quad(a(k,-.14),a(0,-.14),c(0,-.14),c(k,-.14),'#8f572c');
      quad(a(k,-.14),a(k,.1),a(0,.57),a(0,-.14),'#c07f31');
      quad(c(k,-.14),c(0,-.14),c(0,.57),c(k,.1),'#c07f31');
    }
    return true;
  }
  if(b.east.flat)return;
  const ring=b.rim[0];
  if(b.rim.length>1||rise<.58)return;
  let dx=0,dz=1,len=0;
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(x-u,z-v);
    if(l>len){len=l;dx=(u-x)/l;dz=(v-z)/l}
  });
  const span=b.zhenduEnds?ring.concat(b.zhenduEnds):ring;
  const X=span.map(([x,z])=>x*dx+z*dz),Z=ring.map(([x,z])=>z*dx-x*dz);
  let w=(Math.max(...X)-Math.min(...X))/2,d=(Math.max(...Z)-Math.min(...Z))/2;
  const a=Math.min(...X)+w,c=Math.min(...Z)+d,x=a*dx-c*dz,z=a*dz+c*dx;
  if(!b.zhenduEnds&&b.size<w*d*3.05||Math.min(w,d)<1.6)return;
  if(w<d){[w,d]=[d,w];[dx,dz]=[-dz,dx]}
  const {hall,pavilion,japanese,imperial}=b.east,lip=Math.min(d*.31,imperial?(hall?1.12:.48):hall?1.65:.68);
  const yaw=-Math.atan2(dz,dx),brass=b.east.korean?'#67686a':hall?'#f2c06a':'#9e9ea3',frame=japanese?'#503730':hall?'#8d3031':'#554341';
  // A single inferred hip spans each 8–14 m crown. No intermediate gallery.
  const tiers=b.taiheAnnex?1:hall&&rise>4.8?pavilion&&rise>7?3:2:1;
  const point=(u,h,v)=>[x+dx*u-dz*v,h,z+dz*u+dx*v];
  if(b.zhendu==='gate')return zhenduRoof(point,w,d,y,rise,tint,{box,tri,quad},x,z,yaw);
  const face=(a,b,c,d,shade)=>{tri(a,b,c,shade,true);tri(c,d,a,shade,true)};
  const sections=[];
  for(let j=0;j<tiers;j++){
    // Palace Museum 236453 / 236491. 23.8 m above the mapped 4 m base.
    // The two side pavilions carry a second storey, not a hovering
    // building. The measured upper hip is approximately 43 × 17 m.
    const corner=b.zhendu==='tower',wing=b.taiheWing||corner||b.taiheCrown;
    const drumW=corner?w*.66:b.taiheCrown?w*88/119:w-2.65,drumD=corner?d*.66:b.taiheCrown?d*27/58:d-2.4;
    const k=1-j*.18,W=wing&&j?drumW+1.45:w*k+lip,D=wing&&j?drumD+1.45:d*k+lip;
    const bottom=y+(wing?j*8:j*rise/tiers),H=wing?(j?rise-8:3):rise/tiers;
    const ridge=b.shape==='gabled'&&imperial?W*.98:pavilion&&W/D<1.45?0:Math.max(0,W-D*(hall?.82:.32));
    const kick=Math.min(H*.31,hall?.96:.28);
    function sample(u,v){
      const s=Math.max(0,Math.min(1,(W-Math.abs(u))/(wing&&!j?W-drumW:W-ridge),
        (D-Math.abs(v))/(wing&&!j?D-drumD:D)));
      const tip=Math.max(0,Math.min(1,(Math.abs(u)/W+Math.abs(v)/D-1.42)/.58));
      return bottom+H*(s*.45+s*s*.55)+kick*tip*tip;
    }
    sections.push({W,D,sample});
    if(wing&&j){
      // 24 square posts carry the upper eave from the gallery. Seven
      // front bays, each subdivided into four leaves. The back is boarded.
      const u=drumW-.95,v=drumD-1.14;
      const side=corner||b.taiheCrown?1:(b.taiheWing==='west'?-1:1)*Math.sign(dz);
      box(x,bottom-2.56,z,2*u,5.10,2*v,yaw,frame);
      box(x,bottom-5.14,z,2*drumW+.48,.32,2*drumD+.48,yaw,'#64322a');
      for(const sign of [-1,1]){
        for(let i=0;i<=(corner?3:9);i++){
          const a=(i/(corner?1.5:4.5)-1)*drumW;
          box(...point(a,bottom-2.53,sign*drumD),.25,5.06,.25,yaw,frame);
          box(...point(a,bottom-.45,sign*drumD),.63,.48,.64,yaw,'#246566');
        }
        for(const f of [-1/3,1/3])
          box(...point(sign*drumW,bottom-2.53,f*drumD),.25,5.06,.25,yaw,frame);
        for(const h of [-.29,-4,-4.7]){
          box(...point(0,bottom+h,sign*drumD),2*drumW+.19,.15,.14,yaw,frame);
          box(...point(sign*drumW,bottom+h,0),.14,.15,2*drumD-.18,yaw,frame);
        }
      }
      const half=corner?1:3,bay=2*u/(2*half+1);
      for(let i=-half;i<=half;i++){
        const a=i*bay;
        box(...point(a,bottom-2.49,side*(v+.04)),bay-.33,3.5,.11,yaw,'#332b26');
        for(let k=-1;k<=1;k++)
          box(...point(a+k*(bay-.33)/4,bottom-2.49,side*(v+.13)),.094,3.57,.1,yaw,frame);
        box(...point(a,bottom-1.71,side*(v+.19)),bay-.29,.09,.085,yaw,brass);
      }
    }else if(j)box(x,bottom-H*.27,z,(W-lip)*1.94,H*.57,(D-lip)*1.94,yaw,frame);
    // 236453 / 236491. Return the upturned soffit to the actual
    // bearing plate. The old .28 roof sample could end in open air.
    const fittedCourt=wing||b.taiheAnnex||b.zhendu,seat=.74
    if(fittedCourt)box(x,bottom-.16,z,2*(W-seat),.19,2*(D-seat),yaw,frame);
    const edge=(side,t,s)=>{
      const u=W+((wing&&!j?drumW:ridge)-W)*s,v=D+((wing&&!j?drumD:0)-D)*s;
      const p=side===0?t*u:side===1?u:side===2?-t*u:-u;
      const q=side===0?-v:side===1?t*v:side===2?v:-t*v;
      return point(p,sample(p,q),q);
    };
    for(let side=0;side<4;side++){
      // Ordinary wings share the silhouette, with fewer subdivisions.
      const courses=b.east.korean;
      const count=courses?Math.min(144,2*Math.ceil((side%2?D:W)/.32)):imperial?(hall?4:2):hall?10:6;
      const steps=courses?4:imperial?2:4;
      // Emit the same faces in order. Keep the last section for the next
      // bay rather than evaluating the same height at each shared corner.
      function section(t){
        const row=[];
        for(let r=0;r<=steps;r++)row.push(edge(side,t,r/steps));
        const [a,h,b]=row[0],[i,y,j]=edge(side,t,.28);
        if(fittedCourt){
          // Side corners share the same plan point and plate underside.
          // Keep every surveyed roof vertex and the climb sampler intact.
          const U=W-seat,V=D-seat
          const land=point(side===0?t*U:side===1?U:side===2?-t*U:-U,
            bottom-.255,side===0?-V:side===1?t*V:side===2?V:-t*V)
          row.push([a,h-.12,b],[a,h-.31,b],land)
        }else row.push([a,h-.12,b],[a,h-.31,b],[i,y-.35,j]);
        return row;
      }
      let left=section(-1);
      const k=steps+1;
      for(let i=0;i<count;i++){
        const right=section(2*(i+1)/count-1);
        quad(left[0],right[0],right[k],left[k],brass);
        quad(left[k],right[k],right[k+1],left[k+1],frame);
        quad(left[k+1],right[k+1],right[k+2],left[k+2],frame);
        // Modulate the existing roof faces so tile courses follow the
        // swept hip all the way to the ridge without a second roof.
        const shade=courses&&tint===b.tile&&i%2?'#515861':tint;
        for(let r=0;r<steps;r++)face(left[r],right[r],right[r+1],left[r+1],shade);
        left=right;
      }
      if(hall)box(...left[0],.22,.44,.22,yaw,brass);
    }
    if(wing&&!j)continue;
    if(b.east.sleeping)continue;
    if(ridge>.15)box(x,bottom+H,z,2*ridge+.48,.27,.34,yaw,brass);
    else if(j===tiers-1)box(x,bottom+H+.29,z,.29,.82,.29,yaw,brass);
  }
  return {x,z,yaw,w:w+lip,d:d+lip,top:y+rise,height(a,c){
    const u=(a-x)*dx+(c-z)*dz,v=(c-z)*dx-(a-x)*dz;
    let top=y;
    for(const s of sections)if(Math.abs(u)<=s.W+.001&&Math.abs(v)<=s.D+.001)top=Math.max(top,s.sample(u,v));
    return top;
  }};
}

export function hallWall(b,{x,z,u,v,l,sign,wall,base,box,ground,light,entry}){
  if(l<2.7||wall-base<1.8)return;
  const {hall,japanese}=b.east,dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx,yaw=-Math.atan2(dz,dx);
  const timber=b.east.korean?'#963a32':japanese?'#452d28':hall?'#a4322c':'#713e32',brass=hall?'#eab653':'#b69c7f';
  const beam=b.east.korean?'#366955':hall&&!japanese?'#246566':'#3f4147';
  const at=(t,y,w,h,d,o,c,role)=>box(x+dx*t+nx*o,y,z+dz*t+nz*o,w,h,d,yaw,c,role);
  if(b.east.plinth||b.east.trim)return;
  const imperial=b.east.imperial;
  const pitch=imperial?(b.east.gallery?3.25:4.6):hall?3.75:3;
  const bays=b.east.sleeping?(l>22?b.east.sleeping:5):b.east.cheonchu?(l>11?5:3):b.zhendu==='range'?Math.max(3,Math.round(l/3.65)):b.taiheWing?(l>30?9:3):Math.max(1,Math.min(13,2*Math.floor(l/(2*pitch))+1)),step=l/bays;
  at(l/2,wall-.28,l+.28,.54,.54,.18,beam);
  at(l/2,wall-.59,l+.2,.09,.58,.18,brass);
  if(b.east.korean){
    at(l/2,wall-.14,l+.24,.069,.11,.458,'#8cad87');
    at(l/2,wall-.43,l+.24,.056,.12,.456,'#b25837');
    const n=Math.max(2,Math.round(l/.41));
    for(let i=0;i<n;i++){
      const t=(i+.5)*l/n;
      at(t,wall-.25,.14,.15,.38,.5,'#31584b');
      if(b.east.cheonchu||b.east.sleeping)at(t,wall-.25,.09,.09,.035,.7,'#db9054');
    }
  }
  // Only the matched side-court bodies. The existing projecting stone
  // course ends 70 mm below base. Keep its cap level but seat each bay
  // on the same local grade as the wall. Leave the entrance course alone.
  if(b.taiheWing||b.taiheAnnex){
    const bearing=(t,o)=>ground(x+dx*t+nx*o,z+dz*t+nz*o)
    for(let i=0;i<bays;i++){
      const a=i*step-(i===0?.21:0),c=(i+1)*step+(i===bays-1?.21:0)
      let bottom=base-.07
      if(!b.taiheWing&&typeof ground==='function'&&(!entry||i!==Math.floor(bays/2))){
        for(const t of [a,(a+c)/2,c])for(const o of [-.135,.435]){
          const g=bearing(t,o)
          if(Number.isFinite(g))bottom=Math.min(bottom,g-.02)
        }
      }
      at((a+c)/2,(bottom+base+.45)/2,c-a,base+.45-bottom,.57,.15,'#b8ab9f')
    }
  }else if(b.east.cheonchu&&entry){
    const width=l/2-.94;
    for(const side of [-1,1])at(l/2+side*(.94+width/2),base+.19,width,.52,.57,.15,'#b8ab9f');
  }else at(l/2,base+.19,l+.42,.52,.57,.15,'#b8ab9f');
  for(let i=0;i<=bays;i++){
    const t=i*step;
    at(t,(wall+base)/2,.26,wall-base,.33,.24,timber);
    at(t,wall-.52,.59,.25,.84,.29,beam);
    if(b.east.korean){
      at(t,base+.42,.45,.28,.49,.23,'#c2b49d');
      at(t,wall-.68,.43,.14,.57,.29,'#773831');
      at(t,wall-.5,.29,.18,.17,.69,'#648d70');
      at(t,wall-.5,.13,.095,.045,.79,'#c88849');
    }
    if(hall&&!imperial){
      at(t,wall-.28,1.08,.18,1.2,.39,timber);
      at(t,wall-.13,.64,.16,1.48,.43,brass);
      at(t,base+.36,.5,.54,.5,.24,'#cfbda7');
    }
    if(i===bays)break;
    if(b.taiheWing&&!entry&&(bays===3||i===0||i===8||
       (b.taiheWing==='west'?nx<0:nx>0)))continue;
    const mid=t+step/2,door=entry&&i===Math.floor(bays/2);
    if(door&&b.east.cheonchu)continue;
    const low=door?ground(x+dx*mid,z+dz*mid):base+.87,high=wall-.83;
    if(high-low<.7)continue;
    const width=step*(imperial?.67:.74);
    if(imperial&&!door){
      // Solid lower rail, dark lattice and a green bracket over each post.
      // Avoid adding a second projecting window kit to the courtyard.
      const sill=low+(high-low)*.24;
      if(b.east.korean){
        // Slender green lattice leaves the original registered pane clear.
        const divisions=b.east.cheonchu||b.east.sleeping?8:b.east.gallery?4:6;
        for(let j=0;j<=divisions;j++){
          if(j===divisions/2)continue;
          at(mid+width*(j/divisions-.5),(sill+high)/2,.037,high-sill,.055,.169,'#365548','windowFrame');
        }
        for(const f of [.22,.43,.83,1])at(mid,sill+(high-sill)*f,width+.07,.04,.05,.172,'#365548','windowFrame');
        at(mid,high+.105,width+.14,.12,.14,.16,'#71332a');
        at(mid,low+.03,width+.07,.085,.12,.15,'#76352c');
        if(b.east.cheonchu)for(let j=-2;j<=2;j++)
          at(mid+j*width*.18,(low+sill)/2,width*.12,.115,.052,.078,'#b99572');
      }
      if(b.zhendu||b.taiheWing){
        // Dark recessed timber screens, not modern openPanes glazing.
        at(mid,(high+sill)/2,width,high-sill,.08,.075,'#382729');
        for(let j=-2;j<=2;j++)at(mid+j*width/5,(high+sill)/2,.055,high-sill,.07,.15,timber);
        for(const f of [0,.5,1])at(mid,sill+f*(high-sill),width+.08,.075,.08,.15,timber);
        continue;
      }
      at(mid,(high+sill)/2,width,high-sill,.1,.085,b.glass||'#3c3532','pane');
      at(mid,sill,width+.08,.12,.18,.15,timber);
      at(mid,(sill+high)/2,.065,high-sill,.09,.17,timber);
      if(hall||step>4)at(mid,sill+(high-sill)*.64,width,.075,.1,.17,brass);
      continue;
    }
    at(mid,(low+high)/2,width,high-low,.1,.085,door?'#612529':'#3f414b');
    at(mid,high,width+.18,.13,.19,.17,brass);
    for(let k=-2;k<=2;k++)at(mid+k*width*.22,(low+high)/2,.055,high-low,.08,.17,timber);
    for(const f of [.23,.75])at(mid,low+(high-low)*f,width,.075,.1,.17,timber);
    if(door){
      b.doors.push({x:x+dx*mid,z:z+dz*mid,normal:Math.atan2(nx,nz),primary:true});
      for(const side of [-1,1]){
        at(mid+side*.16,low+1.14,.1,.17,.08,.21,brass);
        if(hall){
          const a=mid+side*step*.44;
          at(a,wall-1.03,.34,.51,.36,.76,light);
          at(a,wall-.68,.41,.15,.42,.76,timber);
          at(a,wall-1.34,.39,.1,.41,.76,brass);
        }
      }
    }
  }
}

// Taihe Dian, Palace Museum building 236465, OSM way 638449347.
// Reuse the registered hall, including its surveyed yaw and all terrace parts.
// Resolve the published total height including the 1.52 m ridge ornaments without moving the stairs.
export function taihePlan(source) {
  const parts=source.parts.slice();
  const roof=parts.findIndex(p=>p.s==='hipped');
  const upper=parts[roof];
  parts[roof]={...upper,y:[upper.y[0],35.05-1.52],h:35.05-1.52-upper.y[0]};
  const [, , , ,angle]=parts[0].b, c=Math.cos(angle), s=Math.sin(angle);
  // beijingPlan now builds directly at the registered 59 m front.
  // Preserve .40 m going through the upper flight and landing.
  const back=parts[0].b[3]/2;
  for(let i=0;i<parts.length;i++){
    const p=parts[i], [x,z,,d,a]=p.b;
    if(a===angle&&p.w&&!p.s&&z*c-x*s+d/2>back)parts[i]={...p,taiheStone:true};
  }
  // Keep mapped stone shoulders on either side of the central steps.
  // Stack the three courses against the central decks, never above them.
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const start=parts[0].b[2]/2-i;
    const end=[66,59,53][i], depth=[side>0?39.4:40,34,28][i]-back;
    const u=side*(start+end)/2,v=back+depth/2;
    parts.push({b:[u*c-v*s,u*s+v*c,end-start,depth,angle],
      y:[3*i,3*i+3],w:'#cec6b6',taiheStone:side>0});
  }
  const vessels=[];
  for(const side of [-1,1])for(let i=0;i<9;i++){
    // Approximate row spacing inside the upper east and west rails.
    const u=side*29.55,v=23+i*4;
    vessels.push([u*c-v*s,u*s+v*c]);
  }
  const viewing=openTaiheBay(parts);
  function walkMap(ctx,x,z){
    source.walkMap?.(ctx,x,z);
    viewing.walkMap(ctx,x,z);
  }
  const eastWalk=(u,v)=>viewing.surface?.(u,v)??source.eastWalk(u,v);
  return {...source,parts,walkMap,eastWalk,taihe:{c,s,vessels,viewing,central:central(parts)}};
}

// Use the pavilion's own batched material and side frames. The painted
// lattice is opaque wood. Only the active centre bay has a flush crossing.
export function taiheBays(w,d,base,top,{sides,box,drum,pass}){
  const red='#ac3324',blue='#163b58',jade='#26685e',gold='#dfac50';
  sides(w,d,(length,side)=>{
    const count=side%2?5:11, bay=length/count;
    const head=top-2.36, sill=base+.42;
    if(!side&&pass){
      const width=(length-pass)/2;
      for(const k of [-1,1])box(k*(width+pass)/2,base+.16,0,width,.32,.64,'#bda788');
    }else box(0,base+.16,0,length,.32,.64,'#bda788');
    box(0,head+.49,.31,length,.98,.86,blue);
    box(0,top-.52,.46,length,1.04,1.25,jade);
    for(const y of [head+.08,head+.88,top-.15])
      box(0,y,.04+ (y>top-.5?1.07:.72),length,.095,.1,gold);
    for(let i=0;i<count;i++){
      const x=-length/2+i*bay, mid=x+bay/2;
      // Shared corner shafts belong to the following face.
      drum(x,.34,base,base+.54,.57,.49,'#d6c7ae',12);
      drum(x,.34,base+.54,head+.12,.44,.38,red,12);
      drum(x,.34,head-.24,head-.09,.45,.45,gold,12);
      for(let k=0;k<3;k++){
        box(x,head+.23+k*.42,.76+k*.19,1.02+k*.63,.33,.65+k*.23,k===1?blue:jade);
        box(x,head+.23+k*.42,1.11+k*.305,.34,.21,.09,gold);
      }
      box(mid,head+.48,.77,bay*.56,.44,.12,jade);
      box(mid,head+.48,.85,bay*.32,.13,.08,gold);
      // The middle south bay is open above the sill. Keep its posts,
      // lintel and brackets, and retain the original lattice elsewhere.
      if(side===0&&i===5)continue;
      const width=bay-.97, split=sill+(head-sill)*.38;
      box(mid,(head+sill)/2,.065,width,head-sill,.14,'#681f18');
      box(mid,(head+split)/2,.15,width-.17,head-split-.19,.06,'#302421');
      for(let j=1;j<8;j++){
        const t=mid+width*(j/8-.5);
        box(t,(head+split)/2,.21,.064,head-split,.09,red);
        if(j%2===0)box(t,(sill+split)/2,.17,.1,split-sill,.11,red);
      }
      for(let j=0;j<5;j++)
        box(mid,split+(head-split)*j/5,.27,width,.085,.09,j===0?gold:red);
      for(let j=0;j<4;j++){
        const t=mid+width*((j+.5)/4-.5);
        box(t,(sill+split)/2,.152,width*.2,split-sill-.43,.07,red);
        box(t,split-.49,.21,.17,.17,.06,gold);
      }
    }
  });
}

export function taiheFrieze(w,d,top,{box,sides}){
  sides(w,d,(length,side)=>{
    const n=side%2?5:11, pitch=length/n;
    box(0,top-1.55,.12,length,3,.31,'#18473f');
    for(let i=0;i<n;i++){
      const x=(i+.5)*pitch-length/2;
      box(x,top-1.51,.32,pitch-.28,1.56,.15,'#123049');
      box(x,top-1.51,.43,pitch*.55,.21,.10,'#dcaa4e');
      for(const end of [-1,1])box(x+end*pitch*.37,top-1.51,.43,.14,.96,.12,'#c99948');
    }
    for(const y of [top-.46,top-2.59])box(0,y,.44,length,.16,.26,'#dca64c');
    if(side===0){
      box(0,top-1.55,.77,2.18,3.04,.34,'#c89743');
      box(0,top-1.55,.96,1.94,2.84,.09,'#112f64');
    }
  });
}

export function taiheBronzes(vessels,deck,{drum,box}){
  const bronze='#45483b',rim='#847453';
  for(const [x,z] of vessels){
    const tier=(y,h,r,t,color)=>drum(x,z,deck+y,deck+y+h,r,t,color,12);
    tier(0,.2,.87,.87,'#dbccb3');
    tier(.2,.26,.72,.81,'#c3b397');
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      drum(x+.38*Math.sin(a),z+.38*Math.cos(a),deck+.46,deck+.88,.14,.11,bronze,7);
    }
    tier(.83,.33,.47,.69,bronze);
    tier(1.16,.36,.69,.53,bronze);
    tier(1.52,.23,.44,.46,bronze);
    tier(1.75,.09,.68,.66,rim);
    tier(1.84,.18,.57,.14,bronze);
    tier(2.02,.19,.09,.13,rim);
    for(const side of [-1,1]){
      box(x+side*.74,deck+1.55,z,.1,.54,.12,bronze);
      box(x+side*.62,deck+1.77,z,.26,.1,.12,bronze);
    }
  }
}


// OpenFreeMap 20261220_080001_pt z14/13489/6207, metres relative to
// the reviewed centre. The tile emits the raised roof and three stair
// runs as separate buildings, plus one merged outline of the stonework.
const taiheParts=[
  // Zhonghedian room and raised roof, not the surrounding platform.
  [-13.4,9.5,-76.1,-53.2],[-15.7,11.8,-77.9,-50.9],
  [-67.5,66.3,11,76.9],[-67.5,66.3,11,91.1],
  [-58.8,59.9,11,67.8],[-52.8,54.4,11.4,60],
  [-2.9,6.7,59.1,91.1],[8.6,14.1,59.1,88.8],[-13,-7.5,59.5,89.3],
  [-34,33.8,-20.6,20.6],[-31.3,31.5,-17.9,18.3],
  [-26.7,26.9,-13.3,13.3],[-30.4,30.6,-17,16.9],
  [26,33.8,-20.6,18.8],[-34,32.8,-20.6,-12.4],
  [-34,-26.2,-18.8,20.6],[-33.1,33.8,12.3,20.6]
];
export function taiheDuplicate(b,cx,cz){
  if(!b.rim?.[0]?.length||Math.abs(b.x-cx)>72||Math.abs(b.z-cz)>96)return false;
  let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
  for(const [x,z] of b.rim[0]){
    l=Math.min(l,x-cx);r=Math.max(r,x-cx);
    n=Math.min(n,z-cz);s=Math.max(s,z-cz);
  }
  // OFM 20261220 14/13489/6207, 6381570050. Only the short returns
  // already built by beijingPlan parts 8 and 9. The adjoining long
  // walls share this feature and must continue to the two gates.
  if(!b.model&&!b.edited&&!b.lift&&!b.part&&!b.tiered&&!b.inferred&&
     b.height===17&&b.colour==='#b22222'&&
     b.rim.length===1&&b.rim[0].length===4){
    const corners=l>0?
      [[31.47,11.88],[31.02,9.59],[33.76,9.59],[33.76,11.88]]:
      [[-33.11,13.72],[-33.11,12.34],[-30.82,11.88],[-30.82,13.72]];
    if(corners.every(([u,v])=>b.rim[0].some(([x,z])=>
      Math.hypot(x-cx-u,z-cz-v)<.12)))return true;
  }
  // Only the three separate stair solids, never a surrounding course,
  // its holes or the adjoining gate. Compare in the mapped plinth frame.
  if(!b.model&&!b.edited&&!b.lift&&b.rim.length===1&&b.rim[0].length===4&&
     l>29&&r<57&&n>27&&s<46){
    const C=Math.cos(-.02646),S=Math.sin(-.02646)
    const X=b.rim[0].map(([x,z])=>(x-cx)*C+(z-cz)*S)
    const Z=b.rim[0].map(([x,z])=>(z-cz)*C-(x-cx)*S)
    if([[43.6,53.8,39.4,44,3],[39.6,43,34,38.7,6],[32.9,37.1,30.6,33.9,9]]
      .some(([a,d,e,f,h])=>Math.max(Math.abs(b.height-h),Math.abs(Math.min(...X)-a),
        Math.abs(Math.max(...X)-d),Math.abs(Math.min(...Z)-e),Math.abs(Math.max(...Z)-f))<.65))return true
  }
  return taiheParts.some(([a,b,c,d])=>Math.max(Math.abs(l-a),Math.abs(r-b),
    Math.abs(n-c),Math.abs(s-d))<1.55);
}
