import {erebus} from '../regions/antarctica/erebus.js';
import {machuPicchu} from './machuPicchu.js';
import {summits} from './summitSites.js';
import {mountainViews} from './mountainViews.js';
import {t} from '../../../i18n.js';
import {patterns} from './metroRoutes.js';
import {koreaTowns} from '../regions/korea/koreaTowns.js';
import {davisRoutes} from './davisRoutes.js';
import {artRoutes,unlistedArtRoutes} from './outdoorArt.js';
import {listeningAreas} from '../../../audio/musicPlaces.js';
import {regionAt} from '../../../audio/musicRegions.js';
// Global discovery of built landmarks should work even without a geocoder.
// These are pedestrian viewpoints. Keep the actual coordinates out of labels.
export const redwoodSquare={
  id:'redwood-city',name:t('atlas.redwoodCity','Redwood City · Courthouse Square'),
  loc:[37.486601,-122.229648],look:[37.486846,-122.229667],pitch:-.21
};
const routes=[
  [redwoodSquare.name,'Courthouse Square',...redwoodSquare.loc,...redwoodSquare.look,
    'Redwood City California Broadway Courthouse Square plaza del palacio de justicia San Mateo County History Museum RWC',
    redwoodSquare.pitch,null,redwoodSquare.id],
  [t('map.amazonCampus','Seattle · Amazon Campus'),'Amazon Spheres · 2111 7th Avenue',47.615453,-122.339095,47.61567,-122.33949,'seattle amazon campus spheres the spheres esferas day one day 1 doppler denny triangle regrade 2111 seventh avenue 7th',-.31,undefined,'amazon-spheres'],
  ['Googleplex · Gradient Canopy','Google Visitor Experience',37.421690,-122.081055,37.4217445,-122.0807166,'google mountain view charleston east googleplex visitor experience'],
  ['Anthropic · San Francisco','500 Howard Street',37.788327914,-122.396444754,37.78840763,-122.3965062,'anthropic claude foundry square iv soma san francisco',-.18],
  ['Scale AI · San Francisco','650 Townsend Street',37.7706766,-122.4032789,37.770702,-122.4033111,'scaleai scale ai 650 townsend street st soma san francisco sf showplace square townsend center',-.13],
  ['Airbnb · San Francisco','888 Brannan Street',37.7717006,-122.4050787,37.7717261,-122.4051109,'airbnb air bnb 888 brannan street soma san francisco sf',-.13],
  ['999 Brannan · San Francisco','999 Brannan Street',37.770331,-122.4065244,37.7703055,-122.4064922,'airbnb 999 brannan street soma san francisco sf',-.13],
  ['OpenAI · San Francisco','1455 Third Street',37.769812,-122.389185,37.7698763,-122.3891055,'openai open ai oai blue statue mission bay san francisco 1455 third 3rd street pierpoint lane ichiren bozu',.00873],
  ['Plentea · Mission Bay','1515 Third Street · Suite 100',37.769296,-122.389145,37.769299,-122.389108,'plentea milk tea boba bubble tea 1515 third 3rd street 100 mission bay san francisco',-.08],
  ['Third Street · Cafeteria','1515 Third Street',37.769031916,-122.389101241,37.76903406,-122.38906443,'mission bay san francisco 1515 third 3rd street pizza oven cafe cafeteria horno de pizza',-.14],
  ['Seattle · Amazon Day 1','2121 7th Avenue',47.615791,-122.339896,47.615838,-122.339966,'amazon day one day1 day 1 2121 seventh avenue seattle denny triangle',-.08,undefined,'amazon-day1'],
  ['Seattle · Amazon Doppler','2021 7th Avenue',47.615159,-122.338649,47.615117,-122.338583,'amazon doppler 2021 seventh avenue seattle denny triangle',-.08,undefined,'amazon-doppler'],
  ['Seattle · Amazon Meeting Center','2031 7th Avenue',47.61519,-122.338666,47.615222,-122.338726,'amazon conference center sea45 2031 7th seventh avenue seattle',-.055,undefined,'sea45'],
  ['Seattle · Amazon re:Invent','2101 Westlake Avenue',47.616425,-122.339287,47.616437,-122.339154,'amazon reinvent re invent tower 2101 westlake avenue seattle gage academy of art',-.04,undefined,'reinvent'],
  ['Seattle · Via6','2121 6th Avenue',47.61565,-122.34004,47.615457,-122.340392,'via 6 via6 sixth avenue 2121 6th seattle towers',-.13,undefined,'via6'],
  ['Newman Hall – Holy Spirit Parish','2700 Dwight Way',37.865654,-122.253390,37.865509,-122.253377,'newman hall holy spirit parish 2700 dwight way college avenue berkeley chapel'],
  ['Thrive City · Gatehouse','Misalignment Museum',37.767939,-122.389227,37.7679237,-122.3889185,'gatehouse misalignment museum chase center thrive city third 3rd street san francisco mission bay west plaza',-.16],
  ['Orbital · FUTUREFORMS','Pierpoint Lane · Mission Bay',37.7698751,-122.3880225,37.7698200,-122.3878670,'orbital sculpture futureforms pierpoint lane bridgeview way san francisco mission bay',-.22],
  ['Zea & Elliot · Berkeley','Bagel Street Cafe · Telegraph Ave',37.86733817,-122.25883819,37.86730492,-122.25882772,'bagel street cafe telegraph asian ghetto durant food court southside'],
  // Public footway © OpenStreetMap contributors, way 1104816817. Aim at
  // Menlo Park Address Points 15975 and 32406 across and along Sand Hill.
  ['Andreessen Horowitz · Menlo Park','2865 Sand Hill Road',37.4205887,-122.2142685,37.4197419,-122.2142654,'a16z andreessen horowitz 2865 sand hill road rd menlo park ca california venture capital'],
  ['Sequoia Capital · Menlo Park','2800 Sand Hill Road',37.42060378,-122.21223432,37.4215450,-122.2122177,'sequoia capital 2800 sand hill road rd menlo park ca california venture capital'],
  ['Stanford University · Main Quad','Memorial Church',37.42749,-122.17025,37.427163,-122.17036,'stanford main quadrangle memorial church'],
  ['Stanford · Hoover Tower','Hoover Tower',37.428395,-122.166726,37.427617,-122.166987,'stanford university hoover institution carillon observation deck',-.448],
  ['Stanford Shopping Center · Garden Walk','Stanford Shopping Center',37.4416615,-122.1722715,37.4420747,-122.1723394,'stanford shopping mall palo alto garden walk outdoor plaza fountain',-.085],
  ['Apple · Stanford Shopping Center','Apple Stanford Shopping Center',37.441779,-122.172285,37.4417757,-122.1723917,'apple store palo alto stanford shopping mall showroom',-.115],
  // Opposite sidewalks and parcel targets from NYC Open Data (52n9-sdep, 64uk-42ks).
  ['Andreessen Horowitz · New York City','200 Lafayette Street',40.7212377,-73.9979117,40.7214164,-73.9982756,'a16z andreessen horowitz nyc manhattan ny 200 lafayette street venture capital vc',-.28],
  ['Union Square Ventures · New York City','817 Broadway',40.7333954,-73.9913771,40.7331966,-73.9915242,'usv nyc manhattan ny 817 broadway venture capital vc',-.32],
  ['UCLA · Royce Hall','Royce Hall',34.072160,-118.442180,34.072483,-118.442182,'university of california los angeles dickson court'],
  ['Caltech · Beckman Auditorium','Beckman Mall',34.138857,-118.125542,34.139190,-118.125539,'california institute of technology pasadena wedding cake'],
  ['Caltech · Beckman Laboratories of Behavioral Biology','Beckman Mall',34.138547,-118.125692,34.138547,-118.125893,'pasadena beckman laboratories'],
  ['Caltech · Baxter Hall','Beckman Mall',34.138547,-118.125408,34.138547,-118.125170,'pasadena ramo auditorium humanities social sciences'],
  ['Caltech · Parsons-Gates Hall','Parsons-Gates Hall',34.137690,-118.125746,34.137365,-118.125903,'pasadena parsons gates administration'],
  ['Caltech · Dabney Hall','Dabney Hall',34.137668,-118.125404,34.137327,-118.125328,'pasadena humanities'],
  ['Caltech · Caltech Hall','Caltech Hall',34.136793,-118.125408,34.136874,-118.126080,'pasadena millikan library'],
  ['USC · Bovard','Bovard',34.020735,-118.285000,34.020895,-118.285361,'university of southern california hahn plaza auditorium administration building trousdale parkway university park campus los angeles bov'],
  ['USC · Leavey Library','Leavey Library',34.0216480,-118.2830307,34.0217082,-118.2829915,'university of southern california thomas dorothy leavey library lvl mccarthy quad university park campus los angeles circulation weingart'],
  ['USC · Doheny Memorial Library','Doheny Memorial Library',34.020351,-118.284139,34.020277,-118.283969,'university of southern california dml edward l doheny junior memorial library alumni park university park campus los angeles',-.16],
  ...davisRoutes,
  ['UC Davis · Water Tower','UC Davis Water Tower',38.534844,-121.751103,38.5350885,-121.750919,'university of california davis arboretum'],
  ['Tibo · Mission Bay','1455 Third · Ichiren-Bozu',37.769812,-122.389185,37.7698356,-122.38914125,'tibo guide blue statue third street mission bay san francisco',.03],
  // OSM sidewalks 1213426360 and 1170889183 facing DataSF parcels 3788013 and 3775102.
  ['a16z · San Francisco','180 Townsend Street',37.77912035,-122.39227093,37.77936919,-122.39260615,'andreessen horowitz a16z sf soma san francisco 180 townsend street venture capital vc office',-.18],
  ['Accel · San Francisco','35 South Park Street',37.78170053,-122.39348250,37.78156306,-122.39331619,'accel partners sf soma san francisco 35 south park street venture capital vc office',-.24],
  ['Palace of Fine Arts · Rotunda','Palace of Fine Arts',37.80308046,-122.4471239,37.80292775,-122.44842,'san francisco marina palace of fine arts dome rotunda',-.246],
  [t('atlas.bund','Shanghai · The Bund'),t('atlas.bundTitle','The Bund'),31.23885,121.486322,31.23968,121.4991,
    'shanghai china bund wai tan waitan huangpu pudong lujiazui 上海 上海市 外滩 上海外滩 黄浦江 陆家嘴 中国 shanghái',-.14,undefined,'shanghai-bund'],
  [t('atlas.shibuya','Tokyo · Shibuya Crossing'),'Shibuya Crossing',35.65925,139.70069,35.65953,139.70050,'tokyo shibuya crossing japan scramble intersection crossroads crosswalks tokio cruce de shibuya japon 渋谷 スクランブル交差点 渋谷スクランブル交差点',.30,undefined,'tokyo-shibuya-crossing'],
  ['Seoul · Geunjeongjeon','Geunjeongjeon',37.578015,126.97699,37.5785445,126.9769904,'south korea gyeongbokgung palace throne hall 근정전',-.165],
  // Taihe east stair axis in plinth metres: (11,87.7) facing (11,22).
  ['Beijing · Hall of Supreme Harmony','Hall of Supreme Harmony',39.9151106631,116.3909698654,39.9157006539,116.3909495069,'china forbidden city taihedian 太和殿',-.205],
  ['UC Berkeley · Valley Life Sciences','Valley Life Sciences Building',37.8720855,-122.2623699,37.8717924,-122.2622575,'ucb vlsb museum biology main lobby',-.144],
  ['UC Berkeley · Wellman Hall','Wellman Hall',37.8726745,-122.262615,37.872969,-122.2627212,'ucb wellman hall',-.183],
  ['UC Berkeley · Clark Kerr','Clark Kerr Campus',37.86364563,-122.24968167,37.863666,-122.24935,'clark kerr ckc residence halls court',-.085],
  ['UC Berkeley · Foothill','Foothill Student Housing',37.87531,-122.25535,37.8754,-122.25502,'dorms hillside foothill la loma',-.095],
  ['UC Berkeley · Unit 2','Unit 2',37.866070,-122.25484,37.86639,-122.25467,'dorms unit two towle wada cunningham davidson ehrman griffiths',-.203],
  ['UC Berkeley · Unit 3','Unit 3',37.86722,-122.25984,37.867182,-122.260358,'dorms unit three cafe 3 norton spens black priestley ida sproul',-.084],
  ['UC Berkeley · Cory Hall west stairs','Cory Hall',37.87484562,-122.25801977,37.87520673,-122.25813471,'cory hall west staircase steps entrance engineering',-.055],
  ['UC Berkeley · Evans Hall','Evans Hall',37.87296,-122.257706,37.873382,-122.257775,'evans hall main staircase mathematics',-.055],
  ['UC Berkeley · Evans Hall west','Evans Hall',37.87363,-122.25820,37.87358,-122.25807,'evans hall lower west entrance steps',.065],
  ['UC Berkeley · North Gate Hall','North Gate Hall',37.87478723,-122.25954127,37.87494533,-122.25970514,'journalism north gate courtyard euclid',-.08],
  // https://www.lib.berkeley.edu/visit/transportation-studies
  ['Harmer E. Davis Transportation Library · 412 McLaughlin Hall','McLaughlin Hall',37.87392847,-122.25856032,37.87387457,-122.25878792,'uc berkeley its institute of transportation studies library',-.16],
  ['UC Berkeley · La Val’s Pizza and La Burrita','Euclid Avenue',37.875594,-122.260258,37.875591,-122.260558,'pizza lavals la vals northside restaurant alley courtyard euclid',.04],
  ['UC Berkeley · Mike at La Val’s Pizza','La Val’s Pizza',37.875554,-122.26055,37.87552,-122.26054,'mike pizza lavals la vals northside euclid',.055],
  ['UC Berkeley · Stanley Hall','Stanley Hall',37.87375,-122.25679,37.87382,-122.25647,'stanley hall qb3 biosciences kiklo',-.164],
  ['UC Berkeley · Bancroft Gallery','Bancroft Gallery',37.87235,-122.258436,37.87231,-122.258644,'bancroft library exhibit doe annex',-.086],
  // Directional GTFS calls, with estimated trackside viewpoints. Stanford
  // uses the event station centroid. San Martin has staggered platforms.
  ["Golden Gate Ferry · San Francisco", "San Francisco Ferry Building", 37.79553, -122.39405, 37.79565, -122.39385, "sf bay waterfront ferry building boat golden gate sausalito", -.12],
  ["Golden Gate Ferry · Sausalito", "Sausalito Ferry Terminal", 37.85585, -122.47978, 37.8559, -122.4779, "sf bay marin sausalito golden gate ferry boat", -.12],
  ["Muni Metro · N Judah", "Duboce Park", 37.769321, -122.433557, 37.769365, -122.433561, "san francisco sf muni metro rail light train duboce park ocean beach", 1.55],
  ["Muni bus · Geary Blvd & 6th Ave", "Geary Blvd & 6th Ave", 37.781132, -122.464492, 37.781103, -122.464494, "san francisco bus stop muni richmond district", -.14],
  ["Caltrain · San Jose Diridon", "San Jose Diridon", 37.3292852,-121.9031411,37.3293388,-121.9030842,"cal train rail transit station San Jose Diridon", 0.065],
  ["Caltrain · Santa Clara", "Santa Clara", 37.3532227,-121.9361576,37.3532890,-121.9361865,"cal train rail transit station Santa Clara", 0.065],
  ["Caltrain · Lawrence", "Lawrence", 37.3706508,-121.9971535,37.3706190,-121.9972322,"cal train rail transit station Lawrence", 0.065],
  ["Caltrain · Sunnyvale", "Sunnyvale", 37.3789428,-122.0314242,37.3789223,-122.0315086,"cal train rail transit station Sunnyvale", 0.065],
  ["Caltrain · San Antonio", "San Antonio", 37.4073799,-122.1070872,37.4073764,-122.1071754,"cal train rail transit station San Antonio", 0.065],
  ["Caltrain · California Avenue", "California Avenue", 37.4294133,-122.1419615,37.4294140,-122.1420499,"cal train rail transit station California Avenue", 0.065],
  ["Caltrain · Menlo Park", "Menlo Park", 37.4548266,-122.1824215,37.4548953,-122.1824397,"cal train rail transit station Menlo Park", 0.065],
  ["Caltrain · Redwood City", "Redwood City", 37.4862130,-122.2319941,37.4862105,-122.2320825,"cal train rail transit station Redwood City", 0.065],
  ["Caltrain · San Carlos", "San Carlos", 37.5080120,-122.2602580,37.5080821,-122.2602618,"cal train rail transit station San Carlos", 0.065],
  ["Caltrain · Belmont", "Belmont", 37.5208450,-122.2758961,37.5209150,-122.2759027,"cal train rail transit station Belmont", 0.065],
  ["Caltrain · Hillsdale", "Hillsdale", 37.5426197,-122.3015757,37.5426895,-122.3015674,"cal train rail transit station Hillsdale", 0.065],
  ["Caltrain · Hayward Park", "Hayward Park", 37.5529628,-122.3094117,37.5530296,-122.3093846,"cal train rail transit station Hayward Park", 0.065],
  ["Caltrain · San Mateo", "San Mateo", 37.5682074,-122.3238031,37.5682172,-122.3238908,"cal train rail transit station San Mateo", 0.065],
  ["Caltrain · Burlingame", "Burlingame", 37.5802309,-122.3449320,37.5802169,-122.3450188,"cal train rail transit station Burlingame", 0.065],
  ["Caltrain · Millbrae", "Millbrae", 37.5999430,-122.3866370,37.5999581,-122.3867234,"cal train rail transit station Millbrae", 0.065],
  ["Caltrain · San Bruno", "San Bruno", 37.6305478,-122.4116181,37.6305773,-122.4116986,"cal train rail transit station San Bruno", 0.065],
  ["Caltrain · South San Francisco", "South San Francisco", 37.6559647,-122.4049669,37.6559822,-122.4048811,"cal train rail transit station South San Francisco", 0.065],
  ["Caltrain · Bayshore", "Bayshore", 37.7095851,-122.4016427,37.7096425,-122.4016937,"cal train rail transit station Bayshore", 0.065],
  ["Caltrain · 22nd Street", "22nd Street", 37.7576468,-122.3921315,37.7577036,-122.3921835,"cal train rail transit station 22nd Street", 0.065],
  ["Caltrain · San Francisco", "San Francisco", 37.7761922,-122.3948218,37.7761225,-122.3948320,"cal train rail transit station San Francisco", 0.065],
  ["Caltrain · Tamien", "Tamien", 37.3117483,-121.8837987,37.3117680,-121.8838834,"cal train rail transit station Tamien", 0.065],
  ["Caltrain · College Park", "College Park", 37.3425138,-121.9147505,37.3425050,-121.9148380,"cal train rail transit station College Park", 0.065],
  ["Caltrain · Broadway", "Broadway", 37.5875974,-122.3627607,37.5876624,-122.3627941,"cal train rail transit station Broadway", 0.065],
  ["Caltrain · Gilroy", "Gilroy", 37.0037639,-121.5661987,37.0037994,-121.5662745,"cal train rail transit station Gilroy", 0.065],
  ["Caltrain · San Martin", "San Martin", 37.0853170,-121.6099779,37.0853459,-121.6100580,"cal train rail transit station San Martin", 0.065],
  ["Caltrain · Morgan Hill", "Morgan Hill", 37.1294011,-121.6502598,37.1294155,-121.6503460,"cal train rail transit station Morgan Hill", 0.065],
  ["Caltrain · Blossom Hill", "Blossom Hill", 37.2525019,-121.7976565,37.2524981,-121.7977445,"cal train rail transit station Blossom Hill", 0.065],
  ["Caltrain · Capitol", "Capitol", 37.2841652,-121.8419476,37.2841781,-121.8420343,"cal train rail transit station Capitol", 0.065],
  ["Caltrain · Stanford", "Stanford", 37.43895, -122.15715, 37.43897, -122.15713, "cal train rail transit station Stanford event football", -0.12],
  ["Caltrain · San Martin southbound", "San Martin", 37.0866723,-121.6110240,37.0867402,-121.6110022,"south county gilroy", 0.065],
  // Endpoints of the full passenger runs in railPaths.js.
  ['Powell–Hyde / Powell–Mason · Powell St & Market St','Powell St & Market St',37.784412,-122.407648,37.784703,-122.407711,'rail transit terminal Powell–Hyde / Powell–Mason Powell St & Market St',-.12],
  ['Powell–Hyde Cable Car · Hyde St & Beach St','Hyde St & Beach St',37.806662,-122.420573,37.805725,-122.420382,'rail transit terminal Powell–Hyde Cable Car Hyde St & Beach St',-.12],
  ['Powell–Mason Cable Car · Taylor St & Bay St','Taylor St & Bay St',37.805364,-122.41525,37.805234,-122.415216,'rail transit terminal Powell–Mason Cable Car Taylor St & Bay St',-.12],
  ['California Cable Car · California St & Drumm St','California St & Drumm St',37.793668,-122.396403,37.793527,-122.397474,'rail transit terminal California Cable Car California St & Drumm St',-.12],
  ['California Cable Car · California St & Van Ness Ave','California St & Van Ness Ave',37.790394,-122.422238,37.790583,-122.4207,'rail transit terminal California Cable Car California St & Van Ness Ave',-.12],
  ['F Market & Wharves · 17th St & Castro St','17th St & Castro St',37.762504,-122.434945,37.762674,-122.435197,'rail transit terminal F Market & Wharves 17th St & Castro St',-.12],
  ['F Market & Wharves · Jones St & Beach St','Jones St & Beach St',37.807239,-122.417324,37.808006,-122.41745,'rail transit terminal F Market & Wharves Jones St & Beach St',-.12],
  // SFMTA stops (muniStops.js), facing the adjacent track.
  ['San Francisco · Powell–Hyde Cable Car','Powell–Hyde Cable Car',37.801011,-122.419494,37.801026,-122.419464,'sf muni historic streetcar transit powell hyde cable car Hyde St Greenwich St',-.12],
  ['San Francisco · Powell–Mason Cable Car','Powell–Mason Cable Car',37.799974,-122.412546,37.799989,-122.412516,'sf muni historic streetcar transit powell mason cable car Mason St Union St',-.12],
  ['San Francisco · California Cable Car','California Cable Car',37.791347,-122.414098,37.791362,-122.414068,'sf muni historic streetcar transit california cable car California St Jones St',-.12],
  ['San Francisco · F Market & Wharves','F Market & Wharves',37.77057,-122.424971,37.770585,-122.424941,'sf muni historic streetcar transit f market wharves Market St Guerrero St',-.12],
  // In-game viewpoints inside mapped platform outlines, facing the near rail.
  // © OpenStreetMap contributors, ways 73604660 / 1340959817 and 133164453 / 367132249.
  ['Palo Alto · Caltrain Station','Palo Alto Caltrain',37.4435381,-122.1646234,37.4435362,-122.1647117,'cal train commuter rail platform boarding transit university avenue',0.065],
  ['Mountain View · Caltrain Station','Mountain View Caltrain',37.3945069,-122.0759865,37.3944898,-122.0760721,'cal train commuter rail platform boarding transit castro street',0.065],
  ['UC Berkeley · Memorial Pool','Memorial Pool',37.8730643,-122.2601490,37.8730675,-122.2602164,'university of california berkeley reflecting pond northwest glade',.29],
  ['UC Berkeley · Memorial Glade','Memorial Glade',37.873015,-122.259835,37.872060,-122.257832,'university of california berkeley doe library campanile'],
  ['Wellesley College · Academic Quad','Galen Stone Tower',42.293187,-71.3057867,42.2929641,-71.3053004,'wellesley massachusetts green hall galen stone tower welessely',-.43],
  ['Wellesley College · Founders Hall','Founders Hall',42.2930074,-71.3056289,42.2926483,-71.3055682,'founders academic quad',-.15],
  ['Wellesley College · Pendleton Hall','Pendleton Hall',42.2935552,-71.3059445,42.2939503,-71.3057138,'pendleton east west',-.13],
  ['Wellesley College · Jewett Arts Center','Jewett Arts Center',42.2933307,-71.3062601,42.2934253,-71.306811,'jewett art music',-.14],
  ['Wellesley College · Davis Museum','Davis Museum',42.2935555,-71.3071536,42.2935872,-71.3072929,'davis museum art plaza lobby maple stair second floor landing',-.12],
  ['Wellesley College · Wang Campus Center','Wang Campus Center',42.2941078,-71.3088709,42.2942824,-71.3088233,'lulu chow wang campus center terrace lawn punchs alley punch s alley bistro',-.13],
  ['Wellesley College · Clapp Library','Clapp Library',42.291849,-71.3057745,42.291467,-71.3064134,'margaret clapp library lake waban',-.15],
  ['Wellesley College · Houghton Chapel','Houghton Chapel',42.2917772,-71.3048398,42.2914908,-71.3045815,'houghton chapel multifaith center',-.16],
  ['Wellesley College · Billings Hall','Billings Hall',42.291427,-71.30494,42.2909928,-71.305389,'billings hall',-.14],
  ['Wellesley College · Wang North Bridge','Wang North Bridge',42.2948609,-71.3092085,42.2947754,-71.3091563,'wang campus center main entrance second floor level 2 lulu chow north bridge foyer',-.08],
  ['SFO · San Francisco International Airport','KSFO',37.6154,-122.3915,37.622,-122.38,'ksfo san francisco aeropuerto'],
  ['OAK · Oakland San Francisco Bay Airport','KOAK',37.7125,-122.212,37.71,-122.226,'koak oakland aeropuerto'],
  ['SJC · San José Mineta International Airport','KSJC',37.3668,-121.925,37.364,-121.929,'ksjc san jose aeropuerto'],
  ['LAX · Los Angeles International Airport','KLAX',33.944,-118.4023,33.949,-118.41,'klax los angeles aeropuerto'],
  ['JFK · John F. Kennedy International Airport','KJFK',40.6444,-73.782,40.649,-73.771,'kjfk new york aeropuerto'],
  ['LHR · London Heathrow Airport','EGLL',51.4705,-.4543,51.477,-.458,'egll london heathrow londres aeropuerto'],
  ["Living Water · St. John’s Presbyterian Church","2727 College Avenue, Berkeley",37.861172,-122.253144,37.861086,-122.25274,"livingwater church living water fellowship st johns saint john's presbyterian church center berkeley 2727 college avenue iglesia presbiteriana san juan"],
  ['Huzhou · Qiusong Hall','127 Jianshe Road',30.8607774,120.1031772,30.86086095,120.10326919,'wang lumo former residence wang family heritage house home qiu song tang wanglumo 127 jianshe road wuxing zhejiang china 湖州 虬松堂 王履模 王履模故居 建设路',-.18,undefined,'huzhou-qiusong'],
  ['Palm Beach · Mar-a-Lago','Mar-a-Lago',26.676969,-80.036557,26.67705,-80.036929,'mar a lago maralago maro lago florida donald trump golf putting green',-.055],
  ["Heavenly · Patsy's","Patsy's",38.925465,-119.926977,38.92755,-119.93007,"lake tahoe ski chairlift heavenly california telesilla nieve",-.12],
  ["Northstar · The Big Easy","The Big Easy",39.26478,-120.12689,39.26671,-120.12969,"lake tahoe ski chairlift northstar california telesilla nieve",-.1],
  ["Palisades Tahoe · Meadow","Meadow",39.16449,-120.23743,39.16195,-120.23494,"lake tahoe ski chairlift alpine meadows california telesilla nieve",-.1],
  ["Whistler Blackcomb · Glacier Express","Glacier Express",50.10640,-122.89978,50.09582,-122.88123,"ski chairlift canada british columbia telesilla nieve",-.1],
  ["Niseko · Ace Family Quad","Ace Family Quad",42.85834,140.70203,42.86253,140.69344,"ski chairlift hirafu hokkaido japan ニセコ telesilla nieve",-.1],
  ["Zermatt · Findelbahn","Findelbahn",46.00985,7.76949,46.01688,7.77092,"ski chairlift alps switzerland sunnegga telesilla nieve",-.1],
  ["Coronet Peak · Meadows Express","Meadows Express", -44.92691,168.73812,-44.92374,168.74171,"ski chairlift queenstown new zealand telesilla nieve",-.1],
  ["Cerro Catedral · Centro","Centro",-41.16438,-71.46940,-41.16351,-71.47950,"ski chairlift argentina bariloche telesilla nieve",-.1],
  ["Mount Hotham · Village","Village",-36.98067,147.15115,-36.98260,147.14292,"ski chairlift victoria australia telesilla nieve",-.1],
  // Courtyard / plaza views. Keep the tower and the arrival separate.
  [t('map.kutubiya','Marrakesh · Koutoubia Mosque'),'جامع الكتبية',31.6244383,-7.993105,31.624088,-7.993281,'مراكش مسجد الكتبية المغرب marrakech kutubiyya kutubiya koutoubia morocco mezquita kutubía mosque masjid islamic minaret',-.54],
  [t('map.hassanII','Casablanca · Hassan II Mosque'),'مسجد الحسن الثاني',33.6073645,-7.6323032,33.608001,-7.632792,'الدار البيضاء المغرب hassan 2 hassan ii morocco mezquita hasan ii mosque masjid islamic minaret',-.62],
  [t('map.zayedGrand','Abu Dhabi · Sheikh Zayed Grand Mosque'),'جامع الشيخ زايد الكبير',24.4128,54.475,24.412262,54.47417,'أبوظبي أبو ظبي الامارات الإمارات مسجد الشيخ زايد abu dhabi uae united arab emirates mezquita jeque zayed mosque masjid islamic',-.27],
  ...mountainViews,
  ...summits.map(({id,work})=>[work.name,work.place,...work.view,...work.center,
    work.place+' art sculpture arte escultura',work.pitch,id]),
  ...artRoutes,...unlistedArtRoutes,
  [t('atlas.pompeiForum','Pompeii Forum'),'Foro di Pompei',40.749063,14.485,40.7498244,14.4845743,'pompei pompeii pompeya foro forum scavi parco archeologico italia italy temple of jupiter tempio di giove',.05,null,'q3748443'],
].map(([name,title,a,b,c,d,tags,pitch,artId,siteId])=>({name,title,siteId,loc:[a,b],look:[c,d],resume:true,artId,view:artId?{pitch,art:[c,d]}:pitch==null?true:{pitch},
  yaw:Math.atan2((d-b)*Math.cos(a*Math.PI/180),a-c),key:fold(name+' '+tags+(artId?' '+t('art.'+artId+'.name',name)+' '+t('art.'+artId+'.title',title):''))}));
routes.push({...erebus,key:fold('antarctica antartica antarctic mount erebus ross island ice tower ridge fumaroles')});
routes.push({...machuPicchu,key:fold(machuPicchu.name+' machupicchu machu pichu peru cusco cuzco inca guardian house casa del guardian')});
export {routes as authored};
export const bund=routes.find(p=>p.siteId==='shanghai-bund');
export const shibuya=routes.find(p=>p.siteId==='tokyo-shibuya-crossing');
export const officePlaces=routes.slice(0,7).map(({loc,name})=>[...loc,name,'Offices']);
export function fold(s){
  return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function similar(a,b){
  if(a===b)return true;
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
// Keep regional road starts separate from authored landmarks and Popular.
// Match the town itself, so a country search still surfaces the visitor list.
const townRoutes=koreaTowns.map(([name,local,lat,lon,heading])=>({
  name:name+' · '+local+' · North Korea',title:local,loc:[lat,lon],
  yaw:(180-heading)*Math.PI/180,view:true,resume:true,key:fold(name+' '+local)
}));
// Station search results share the boarding coordinates, with one entry
// per interchange. Keep these separate from building and artwork pins.
const railPins=new Map();
for(const [line,{path,stops,entrances}] of Object.entries(patterns)){
  if(line==='NY')continue;
  const system=({JY:'JR 山手線 Yamanote Tokyo',V:'London Underground Victoria line'})[line]||'BART';
  for(const [j,[i,title]] of stops.entries()){
    const name=system+' · '+title;
    const loc=entrances?.[j]?.[0]?.slice(0,2)||path[i];
    if(!railPins.has(name))railPins.set(name,{name,title,loc,resume:true,view:true,
      key:fold(name+' station rail transit train '+(system==='BART'?'bay area rapid transit san francisco':'')+
        (title.includes('San Francisco International')?' sfo':'')+(title==='Coliseum'?' oak airport connector':'')).split(' ')});
    railPins.get(name).key.push(fold(line));
  }
}
// Compact index of regular NYC services from networkNYC, grouped by MTA
// complex ID. Keep entrances shared by several routes in a single result.
// The full track geometry stays lazy until a player visits the region.
const nyStops=[[["Van Cortlandt Park-242 St"],["1"],[40.889783,-73.898432]],[["238 St"],["1"],[40.884813,-73.900923]],[["231 St"],["1"],[40.878775,-73.905024]],[["Marble Hill-225 St"],["1"],[40.8744658,-73.910563]],[["215 St"],["1"],[40.869428,-73.9154543]],[["207 St"],["1"],[40.8642822,-73.9192293]],[["Dyckman St"],["1"],[40.8611391,-73.9251315]],[["191 St"],["1"],[40.856413,-73.932605]],[["181 St"],["1"],[40.8491054,-73.9337519]],[["168 St-Washington Hts","168 St"],["1","A","C"],[40.8418738,-73.939572]],[["157 St"],["1"],[40.8342854,-73.9451903]],[["145 St"],["1"],[40.8266705,-73.9505231]],[["137 St-City College"],["1"],[40.8213608,-73.9544144]],[["125 St"],["1"],[40.8153339,-73.9588257]],[["116 St-Columbia University"],["1"],[40.8082656,-73.9639636]],[["Cathedral Pkwy (110 St)"],["1"],[40.8044061,-73.966777]],[["103 St"],["1"],[40.7992939,-73.9686826]],[["96 St"],["1","2","3"],[40.793077,-73.9731789]],[["86 St"],["1","2"],[40.7883789,-73.9768956]],[["79 St"],["1","2"],[40.7837622,-73.9802909]],[["72 St"],["1","2","3"],[40.7784472,-73.9819528]],[["66 St-Lincoln Center"],["1","2"],[40.7735889,-73.9820215]],[["59 St-Columbus Circle"],["1","2","A","B","C","D"],[40.7667708,-73.9833664]],[["50 St"],["1","2"],[40.7615236,-73.9844507]],[["Times Sq-42 St","42 St-Port Authority Bus Terminal"],["1","2","3","S","A","C","E","N","W","Q","R","7","7X"],[40.7559971,-73.9910421]],[["34 St-Penn Station"],["1","2","3"],[40.7498879,-73.9918114]],[["28 St"],["1","2"],[40.7472595,-73.9935916]],[["23 St"],["1","2"],[40.7440065,-73.9959143]],[["18 St"],["1","2"],[40.7410753,-73.9980934]],[["14 St","6 Av"],["1","2","3","F","FX","L","M"],[40.7374199,-73.9971973]],[["Christopher St-Stonewall"],["1","2"],[40.7335094,-74.0031819]],[["Houston St"],["1","2"],[40.7278265,-74.0056485]],[["Canal St"],["1","2"],[40.7229619,-74.0066299]],[["Franklin St"],["1","2"],[40.7189487,-74.0071251]],[["Chambers St"],["1","2","3"],[40.7155528,-74.0094938]],[["WTC Cortlandt"],["1"],[40.7110837,-74.0124731]],[["Rector St"],["1"],[40.706493,-74.014319]],[["South Ferry","Whitehall St-South Ferry"],["1","N","W","R"],[40.7041502,-74.0133314]],[["Wakefield-241 St"],["2"],[40.9032151,-73.8504013]],[["Nereid Av"],["2","5"],[40.8982594,-73.8543463]],[["233 St"],["2","5"],[40.893622,-73.8574101]],[["225 St"],["2","5"],[40.8880179,-73.8605127]],[["219 St"],["2","5"],[40.8837982,-73.8628369]],[["Gun Hill Rd"],["2","5"],[40.8776387,-73.8665215]],[["Burke Av"],["2","5"],[40.871631,-73.867283]],[["Allerton Av"],["2","5"],[40.865605,-73.867476]],[["Pelham Pkwy"],["2","5"],[40.8564295,-73.8677451]],[["Bronx Park East"],["2","5"],[40.8487261,-73.8684392]],[["E 180 St"],["2","5"],[40.841223,-73.873499]],[["West Farms Sq-E Tremont Av"],["2","5"],[40.8404556,-73.8800035]],[["174 St"],["2","5"],[40.8373453,-73.88803]],[["Freeman St"],["2","5"],[40.8304069,-73.8920048]],[["Simpson St"],["2","5"],[40.823884,-73.893197]],[["Intervale Av"],["2","5"],[40.8224646,-73.8967402]],[["Prospect Av"],["2","5"],[40.8196139,-73.9019949]],[["Jackson Av"],["2","5"],[40.8162481,-73.9079543]],[["3 Av-149 St"],["2","5"],[40.816033,-73.918064]],[["149 St-Hostos"],["2","4","5"],[40.818259,-73.927659]],[["135 St"],["2","3"],[40.8140321,-73.9411204]],[["125 St"],["2","3"],[40.8076973,-73.9457523]],[["116 St"],["2","3"],[40.801945,-73.949943]],[["110 St-Malcolm X Plaza"],["2","3"],[40.7985092,-73.9526653]],[["Park Place","Chambers St","World Trade Center","Cortlandt St"],["2","3","A","C","E","N","W","R"],[40.7137352,-74.0090664]],[["Fulton St"],["2","3","4","5","A","C","J","Z"],[40.7089354,-74.0069749]],[["Wall St"],["2","3"],[40.7063517,-74.0096437]],[["Clark St"],["2","3"],[40.6976131,-73.9933883]],[["Borough Hall","Court St"],["2","3","4","5","N","W","R"],[40.6944821,-73.9928266]],[["Hoyt St"],["2","3"],[40.690972,-73.985448]],[["Nevins St"],["2","3","4","5"],[40.6882442,-73.9806363]],[["Atlantic Av-Barclays Ctr"],["2","3","4","5","B","D","N","W","Q","R"],[40.683905,-73.978879]],[["Bergen St"],["2","3","4"],[40.6808416,-73.9755665]],[["Grand Army Plaza"],["2","3","4"],[40.6751588,-73.9712167]],[["Eastern Pkwy-Brooklyn Museum"],["2","3","4"],[40.671789,-73.964301]],[["Franklin Av-Medgar Evers College","Botanic Garden"],["2","3","4","5","S"],[40.6703472,-73.957973]],[["President St-Medgar Evers College"],["2","5"],[40.6681787,-73.950866]],[["Sterling St"],["2","5"],[40.6633164,-73.9510467]],[["Winthrop St"],["2","5"],[40.656171,-73.950346]],[["Church Av"],["2","5"],[40.6509067,-73.9498197]],[["Beverly Rd"],["2","5"],[40.6450334,-73.9492515]],[["Newkirk Av-Little Haiti"],["2","5"],[40.6398937,-73.9486759]],[["Flatbush Av-Brooklyn College"],["2","5"],[40.6332807,-73.9479297]],[["New Lots Av"],["2","3","4","5"],[40.6664379,-73.8833001]],[["Van Siclen Av"],["2","3","4","5"],[40.6657626,-73.8886095]],[["Pennsylvania Av"],["2","3","4","5"],[40.6645892,-73.8941123]],[["Junius St"],["2","3","4","5"],[40.6633592,-73.9031178]],[["Rockaway Av"],["2","3","4","5"],[40.6627214,-73.9090482]],[["Saratoga Av"],["2","3","4","5"],[40.661401,-73.915543]],[["Sutter Av-Rutland Rd"],["2","3","4","5"],[40.664887,-73.923109]],[["Crown Hts-Utica Av"],["2","3","4","5"],[40.6688507,-73.9342363]],[["Kingston Av"],["2","3","4","5"],[40.669289,-73.942463]],[["Nostrand Av"],["2","3","4","5"],[40.6697522,-73.950798]],[["145 St"],["3"],[40.820343,-73.936508]],[["Harlem-148 St"],["3"],[40.8240843,-73.936986]],[["Woodlawn"],["4"],[40.886819,-73.878376]],[["Mosholu Pkwy"],["4"],[40.8795606,-73.8851577]],[["Bedford Park Blvd-Lehman College"],["4"],[40.8735714,-73.8898784]],[["Kingsbridge Rd"],["4"],[40.867606,-73.897418]],[["Fordham Rd"],["4"],[40.862562,-73.901367]],[["183 St"],["4"],[40.8585019,-73.9041003]],[["Burnside Av"],["4"],[40.8533424,-73.9079574]],[["176 St"],["4"],[40.848385,-73.912003]],[["Mt Eden Av"],["4"],[40.844702,-73.91465]],[["170 St"],["4"],[40.83996,-73.918018]],[["167 St"],["4"],[40.8357587,-73.9215613]],[["161 St-Yankee Stadium"],["4","B","D"],[40.827471,-73.92625]],[["138 St-Grand Concourse"],["4","5"],[40.8133392,-73.9299986]],[["125 St"],["4","5","6","6X"],[40.8042618,-73.9376559]],[["116 St"],["4","6","6X"],[40.7984748,-73.9418872]],[["110 St"],["4","6","6X"],[40.7948147,-73.9446136]],[["103 St"],["4","6","6X"],[40.7902953,-73.9478574]],[["96 St"],["4","6","6X"],[40.7858743,-73.9512769]],[["86 St"],["4","5","6","6X"],[40.7795043,-73.9559174]],[["77 St"],["4","6","6X"],[40.77371,-73.9602094]],[["68 St-Hunter College"],["4","6","6X"],[40.7678158,-73.9643754]],[["59 St","Lexington Av/59 St"],["4","5","6","6X","N","W","R"],[40.7620908,-73.9663577]],[["51 St","Lexington Av/53 St"],["4","6","6X","E","F","FX"],[40.7567229,-73.972565]],[["Grand Central-42 St"],["4","5","6","6X","S","7","7X"],[40.7508941,-73.9751175]],[["33 St"],["4","6","6X"],[40.7458701,-73.9826382]],[["28 St"],["4","6","6X"],[40.7433326,-73.9843798]],[["23 St-Baruch College"],["4","6","6X"],[40.739497,-73.9871065]],[["14 St-Union Sq"],["4","5","6","6X","L","N","W","Q","R"],[40.735276,-73.9910998]],[["Astor Pl"],["4","6","6X"],[40.7300186,-73.9914524]],[["Bleecker St","Broadway-Lafayette St"],["4","6","6X","B","D","F","FX","M"],[40.7252073,-73.9965618]],[["Spring St"],["4","6","6X"],[40.722408,-73.9974768]],[["Canal St"],["4","6","6X","J","Z","N","W","Q","R"],[40.7194985,-74.0022722]],[["Brooklyn Bridge-City Hall","Chambers St"],["4","5","6","6X","J","Z"],[40.712699,-74.004099]],[["Wall St"],["4","5"],[40.7072875,-74.012239]],[["Bowling Green"],["4","5"],[40.7048374,-74.0145964]],[["Eastchester-Dyre Av"],["5"],[40.88798,-73.831195]],[["Baychester Av"],["5"],[40.879519,-73.837958]],[["Gun Hill Rd"],["5"],[40.870117,-73.845869]],[["Pelham Pkwy"],["5"],[40.8588167,-73.8555237]],[["Morris Park"],["5"],[40.854544,-73.860248]],[["Pelham Bay Park"],["6","6X"],[40.852803,-73.827195]],[["Buhre Av"],["6","6X"],[40.846891,-73.832639]],[["Middletown Rd"],["6","6X"],[40.843609,-73.836478]],[["Westchester Sq-E Tremont Av"],["6","6X"],[40.840128,-73.842875]],[["Zerega Av"],["6","6X"],[40.8366399,-73.8467133]],[["Castle Hill Av"],["6","6X"],[40.834093,-73.851857]],[["Parkchester"],["6","6X"],[40.8332372,-73.8608907]],[["St Lawrence Av"],["6"],[40.8314802,-73.8674288]],[["Morrison Av-Soundview"],["6"],[40.829517,-73.87486]],[["Elder Av"],["6"],[40.82846,-73.879362]],[["Whitlock Av"],["6"],[40.827298,-73.886256]],[["Hunts Point Av"],["6","6X"],[40.820591,-73.890836]],[["Longwood Av"],["6"],[40.8163303,-73.8964885]],[["E 149 St"],["6"],[40.8123603,-73.9041644]],[["E 143 St-St Mary's St"],["6"],[40.8080597,-73.9080761]],[["Cypress Av"],["6"],[40.8052005,-73.9139656]],[["Brook Av"],["6"],[40.807467,-73.919448]],[["3 Av-138 St"],["6","6X"],[40.810712,-73.92705]],[["Ozone Park-Lefferts Blvd"],["A"],[40.68589,-73.827081]],[["111 St"],["A"],[40.684111,-73.832889]],[["104 St"],["A"],[40.6821514,-73.8368413]],[["Rockaway Blvd"],["A"],[40.6803312,-73.8451644]],[["88 St"],["A"],[40.6800052,-73.8504319]],[["80 St"],["A"],[40.6793842,-73.8603012]],[["Grant Av"],["A"],[40.6768128,-73.8654636]],[["Euclid Av"],["A","C"],[40.6752842,-73.8721143]],[["Broadway Junction"],["A","C","J","Z","L"],[40.6783526,-73.9039332]],[["Utica Av"],["A","C"],[40.6795584,-73.932104]],[["Nostrand Av"],["A","C"],[40.6805772,-73.9497346]],[["Hoyt-Schermerhorn Sts"],["A","C","G"],[40.6890314,-73.9858587]],[["Jay St-MetroTech"],["A","C","F","FX","N","W","R"],[40.6924743,-73.9875859]],[["High St"],["A","C"],[40.699405,-73.991413]],[["Canal St"],["A","C","E"],[40.7216563,-74.0056651]],[["W 4 St-Wash Sq"],["A","B","C","D","E","F","FX","M"],[40.7310974,-74.0015985]],[["14 St","8 Av"],["A","C","E","L"],[40.7399648,-74.0026775]],[["34 St-Penn Station"],["A","C","E"],[40.7517496,-73.9942753]],[["125 St"],["A","B","C","D"],[40.8106533,-73.9528842]],[["145 St"],["A","B","C","D"],[40.8239303,-73.9450243]],[["175 St"],["A"],[40.8463795,-73.9402964]],[["181 St"],["A"],[40.8508848,-73.9385335]],[["190 St"],["A"],[40.858902,-73.9342217]],[["Dyckman St"],["A"],[40.865367,-73.9280766]],[["Inwood-207 St"],["A"],[40.8678352,-73.9214448]],[["Aqueduct-N Conduit Av"],["A"],[40.6693618,-73.8348422]],[["Howard Beach-JFK Airport"],["A"],[40.6604843,-73.830536]],[["Broad Channel"],["A","S"],[40.6080632,-73.815982]],[["Beach 67 St"],["A"],[40.590744,-73.797789]],[["Beach 60 St"],["A"],[40.5924904,-73.7894055]],[["Beach 44 St"],["A"],[40.593091,-73.7759873]],[["Beach 36 St"],["A"],[40.595521,-73.768271]],[["Beach 25 St"],["A"],[40.5997277,-73.7619694]],[["Far Rockaway-Mott Av"],["A"],[40.604657,-73.754178]],[["Aqueduct Racetrack"],["A"],[40.6722991,-73.83559]],[["163 St-Amsterdam Av"],["A","C"],[40.835192,-73.940146]],[["155 St"],["A","C"],[40.830875,-73.9416528]],[["135 St"],["A","B","C"],[40.8171366,-73.948229]],[["116 St"],["A","B","C"],[40.80433,-73.9556383]],[["Cathedral Pkwy (110 St)"],["A","B","C"],[40.8000144,-73.9588852]],[["103 St"],["A","B","C"],[40.7962977,-73.9616715]],[["96 St"],["A","B","C"],[40.7916384,-73.9649398]],[["86 St"],["A","B","C"],[40.7852968,-73.969672]],[["81 St-Museum of Natural History"],["A","B","C"],[40.7803452,-73.9731888]],[["72 St"],["A","B","C"],[40.7749488,-73.9771817]],[["50 St"],["A","C","E"],[40.7617615,-73.9869788]],[["23 St"],["A","C","E"],[40.7452647,-73.9987538]],[["Spring St"],["A","C","E"],[40.7256308,-74.0043768]],[["Lafayette Av"],["A","C"],[40.686553,-73.974606]],[["Clinton-Washington Avs"],["A","C"],[40.6836751,-73.9670602]],[["Franklin Av"],["A","C","S"],[40.681256,-73.95559]],[["Kingston-Throop Avs"],["A","C"],[40.6796847,-73.94135]],[["Ralph Av"],["A","C"],[40.679164,-73.92187]],[["Rockaway Av"],["A","C"],[40.6786088,-73.9137396]],[["Liberty Av"],["A","C"],[40.6744501,-73.896778]],[["Van Siclen Av"],["A","C"],[40.6727846,-73.8905905]],[["Shepherd Av"],["A","C"],[40.6742442,-73.8809291]],[["Rockaway Park-Beach 116 St"],["A","S"],[40.5805473,-73.8374145]],[["Beach 105 St"],["A","S"],[40.583187,-73.827388]],[["Beach 98 St"],["A","S"],[40.5852808,-73.8204642]],[["Beach 90 St"],["A","S"],[40.5880155,-73.8141178]],[["Bedford Park Blvd"],["B","D"],[40.8724884,-73.8879163]],[["Kingsbridge Rd"],["B","D"],[40.866369,-73.894521]],[["Fordham Rd"],["B","D"],[40.861401,-73.898098]],[["182-183 Sts"],["B","D"],[40.8560263,-73.9011541]],[["Tremont Av"],["B","D"],[40.849864,-73.906084]],[["174-175 Sts"],["B","D"],[40.8449373,-73.9111261]],[["170 St"],["B","D"],[40.8386549,-73.9141871]],[["167 St"],["B","D"],[40.833111,-73.919399]],[["155 St"],["B","D"],[40.830313,-73.936687]],[["7 Av"],["B","D","E"],[40.7632069,-73.9826682]],[["47-50 Sts-Rockefeller Ctr"],["B","D","F","FX","M"],[40.7580251,-73.9821103]],[["42 St-Bryant Pk","5 Av"],["B","D","F","FX","M","7","7X"],[40.7537136,-73.985193]],[["34 St-Herald Sq"],["B","D","F","FX","M","N","W","Q","R"],[40.74875,-73.9887643]],[["Grand St"],["B","D"],[40.7183694,-73.9938821]],[["DeKalb Av"],["B","D","N","W","Q","R"],[40.6912625,-73.9823804]],[["7 Av"],["B","Q"],[40.677365,-73.972788]],[["Prospect Park"],["B","S","Q"],[40.6623162,-73.9622109]],[["Church Av"],["B","Q"],[40.649458,-73.9633573]],[["Newkirk Plaza"],["B","Q"],[40.6350503,-73.9627394]],[["Kings Hwy"],["B","Q"],[40.609062,-73.957808]],[["Sheepshead Bay"],["B","Q"],[40.585734,-73.954371]],[["Brighton Beach"],["B","Q"],[40.5775938,-73.9621381]],[["Norwood-205 St"],["D"],[40.8750794,-73.8796013]],[["36 St"],["D","N","W","R"],[40.65449,-74.004499]],[["9 Av"],["D","W","R"],[40.6464022,-73.9944751]],[["Fort Hamilton Pkwy"],["D"],[40.640185,-73.994423]],[["50 St"],["D"],[40.6362822,-73.994899]],[["55 St"],["D"],[40.6315288,-73.9956256]],[["62 St","New Utrecht Av"],["D","N","W","R"],[40.625606,-73.99683]],[["71 St"],["D"],[40.6191533,-73.99925]],[["79 St"],["D"],[40.6128744,-74.0008872]],[["18 Av"],["D"],[40.607723,-74.001894]],[["20 Av"],["D"],[40.604631,-73.998498]],[["Bay Pkwy"],["D","W","R"],[40.601993,-73.99413]],[["25 Av"],["D"],[40.597952,-73.987442]],[["Bay 50 St"],["D"],[40.588305,-73.983791]],[["Coney Island-Stillwell Av"],["D","F","FX","N","Q"],[40.5764558,-73.9812435]],[["25 St"],["D","N","W","R"],[40.6605007,-73.998224]],[["Prospect Av"],["D","N","W","R"],[40.6652787,-73.9932544]],[["4 Av-9 St"],["D","F","G","N","W","R"],[40.670538,-73.988778]],[["Union St"],["D","N","W","R"],[40.6771544,-73.9834296]],[["Jamaica Center-York College"],["E","J","Z"],[40.7016719,-73.8024947]],[["Sutphin Blvd-Archer Av-JFK Airport"],["E","J","Z"],[40.7004005,-73.8079881]],[["Jamaica-Van Wyck"],["E"],[40.7027553,-73.8172816]],[["Briarwood"],["E","F","FX"],[40.7089519,-73.8201774]],[["Kew Gardens-Union Tpke"],["E","F","FX"],[40.714673,-73.832151]],[["75 Av"],["E","F","FX"],[40.7186225,-73.8382901]],[["Forest Hills-71 Av"],["E","F","FX","M","R"],[40.7222806,-73.8451532]],[["Jackson Hts-Roosevelt Av","74 St-Broadway"],["E","F","FX","M","R","7","7X"],[40.7471163,-73.8914148]],[["Queens Plaza"],["E","F","FX","R"],[40.748679,-73.9384765]],[["Court Sq-23 St","Court Sq"],["E","F","FX","G","7","7X"],[40.7462617,-73.9448587]],[["5 Av/53 St"],["E","F","FX"],[40.7606388,-73.9764862]],[["36 St"],["E","F","M","R"],[40.7518701,-73.9304904]],[["Steinway St"],["E","F","M","R"],[40.756583,-73.921108]],[["46 St"],["E","F","M","R"],[40.756634,-73.9144105]],[["Northern Blvd"],["E","F","M","R"],[40.7530985,-73.9071227]],[["65 St"],["E","F","M","R"],[40.7491552,-73.897499]],[["Elmhurst Av"],["E","F","M","R"],[40.7427942,-73.8830343]],[["Grand Av-Newtown"],["E","F","M","R"],[40.7375079,-73.8774159]],[["Woodhaven Blvd"],["E","F","M","R"],[40.7333737,-73.8709982]],[["63 Dr-Rego Park"],["E","F","M","R"],[40.729967,-73.8627461]],[["67 Av"],["E","F","M","R"],[40.7266187,-73.8535368]],[["Jamaica-179 St"],["E","F","FX"],[40.712483,-73.785064]],[["Parsons Blvd"],["E","F","FX"],[40.707063,-73.80462]],[["Sutphin Blvd"],["E","F","FX"],[40.7049172,-73.8119582]],[["169 St"],["E","F","FX"],[40.7101668,-73.7949132]],[["21 St-Queensbridge"],["F","M"],[40.7541656,-73.9425499]],[["Roosevelt Island"],["F","M"],[40.7590185,-73.9534576]],[["Lexington Av/63 St"],["F","M","N","Q","R"],[40.7649678,-73.9666793]],[["57 St"],["F","M"],[40.7634853,-73.9779774]],[["23 St"],["F","FX","M"],[40.7429882,-73.9932331]],[["2 Av"],["F","FX"],[40.723682,-73.9916677]],[["Delancey St-Essex St"],["F","FX","J","Z","M"],[40.7183827,-73.9884421]],[["East Broadway"],["F","FX"],[40.7142366,-73.9903537]],[["York St"],["F","FX"],[40.70138,-73.986655]],[["Bergen St"],["F","G"],[40.6855861,-73.991461]],[["Carroll St"],["F","G"],[40.6792701,-73.9957771]],[["Smith-9 Sts"],["F","G"],[40.6746146,-73.9972884]],[["7 Av"],["F","FX","G"],[40.6667886,-73.9818356]],[["15 St-Prospect Park"],["F","G"],[40.6594527,-73.9799593]],[["Fort Hamilton Pkwy"],["F","G"],[40.6518513,-73.9760848]],[["Church Av"],["F","FX","G"],[40.6449233,-73.9800183]],[["Ditmas Av"],["F","FX"],[40.6371339,-73.9784986]],[["18 Av"],["F","FX"],[40.630531,-73.977251]],[["Avenue I"],["F","FX"],[40.6261773,-73.9764106]],[["Bay Pkwy"],["F","FX"],[40.620797,-73.975479]],[["Avenue N"],["F","FX"],[40.6161563,-73.9745128]],[["Avenue P"],["F","FX"],[40.608615,-73.973097]],[["Kings Hwy"],["F","FX"],[40.602197,-73.97264]],[["Avenue U"],["F","FX"],[40.5950561,-73.9736337]],[["Avenue X"],["F","FX"],[40.5905319,-73.9742703]],[["Neptune Av"],["F","FX"],[40.5809192,-73.9746771]],[["W 8 St-NY Aquarium"],["F","FX","Q"],[40.5756165,-73.976811]],[["Park Pl"],["S"],[40.6745435,-73.9579335]],[["21 St"],["G"],[40.7446383,-73.9491112]],[["Greenpoint Av"],["G"],[40.7306151,-73.9542445]],[["Nassau Av"],["G"],[40.7254669,-73.9519718]],[["Metropolitan Av","Lorimer St"],["G","L"],[40.71421,-73.949313]],[["Broadway"],["G"],[40.7055155,-73.9505395]],[["Flushing Av"],["G"],[40.699582,-73.950164]],[["Myrtle-Willoughby Avs"],["G"],[40.695456,-73.9494675]],[["Bedford-Nostrand Avs"],["G"],[40.6895625,-73.9549988]],[["Classon Av"],["G"],[40.6889585,-73.9602224]],[["Clinton-Washington Avs"],["G"],[40.687875,-73.967931]],[["Fulton St"],["G"],[40.6871809,-73.9768588]],[["121 St"],["J","Z"],[40.7002829,-73.8292737]],[["111 St"],["J"],[40.697088,-73.8371692]],[["104 St"],["J","Z"],[40.695033,-73.843298]],[["Woodhaven Blvd"],["J","Z"],[40.6935603,-73.8526132]],[["85 St-Forest Pkwy"],["J"],[40.6926897,-73.8590944]],[["75 St-Elderts Ln"],["J","Z"],[40.691479,-73.86661]],[["Cypress Hills"],["J"],[40.689596,-73.873555]],[["Crescent St"],["J","Z"],[40.6836199,-73.8726013]],[["Norwood Av"],["J","Z"],[40.6817899,-73.8790283]],[["Cleveland St"],["J"],[40.67968,-73.885709]],[["Van Siclen Av"],["J","Z"],[40.6777892,-73.8916915]],[["Alabama Av"],["J","Z"],[40.6767708,-73.8999078]],[["Chauncey St"],["J","Z"],[40.683335,-73.911394]],[["Halsey St"],["J"],[40.6858697,-73.9158126]],[["Gates Av"],["J","Z"],[40.6900429,-73.9231697]],[["Kosciuszko St"],["J"],[40.692935,-73.928247]],[["Myrtle Av"],["J","Z","M"],[40.6970278,-73.9355833]],[["Flushing Av"],["J","M"],[40.7006273,-73.9420192]],[["Lorimer St"],["J","M"],[40.704293,-73.94833]],[["Hewes St"],["J","M"],[40.707149,-73.954427]],[["Marcy Av"],["J","Z","M"],[40.708681,-73.958927]],[["Bowery"],["J","Z"],[40.7199997,-73.9935462]],[["Broad St"],["J","Z"],[40.7059737,-74.0112223]],[["3 Av"],["L"],[40.7331516,-73.9870664]],[["1 Av"],["L"],[40.7310897,-73.9826309]],[["Bedford Av"],["L"],[40.717669,-73.957588]],[["Graham Av"],["L"],[40.7146301,-73.9445676]],[["Grand St"],["L"],[40.7121964,-73.9406655]],[["Montrose Av"],["L"],[40.7077427,-73.9401016]],[["Morgan Av"],["L"],[40.7061192,-73.9336391]],[["Jefferson St"],["L"],[40.7070877,-73.9238656]],[["DeKalb Av"],["L"],[40.704353,-73.919463]],[["Myrtle-Wyckoff Avs"],["L","M"],[40.6997979,-73.9113533]],[["Halsey St"],["L"],[40.6959986,-73.905269]],[["Wilson Av"],["L"],[40.688805,-73.904741]],[["Bushwick Av-Aberdeen St"],["L"],[40.6823234,-73.9051549]],[["Atlantic Av"],["L"],[40.67556092,-73.9029737]],[["Sutter Av"],["L"],[40.668527,-73.901765]],[["Livonia Av"],["L"],[40.6638732,-73.9005254]],[["New Lots Av"],["L"],[40.6590028,-73.8993145]],[["East 105 St"],["L"],[40.651462,-73.899191]],[["Canarsie-Rockaway Pkwy"],["L"],[40.645585,-73.902541]],[["Central Av"],["M"],[40.697887,-73.926505]],[["Knickerbocker Av"],["M"],[40.6989325,-73.918769]],[["Seneca Av"],["M"],[40.702856,-73.907898]],[["Forest Av"],["M"],[40.704443,-73.902389]],[["Fresh Pond Rd"],["M"],[40.7060033,-73.8965041]],[["Middle Village-Metropolitan Av"],["M"],[40.7122137,-73.8892288]],[["86 St"],["N","W"],[40.5927522,-73.9782375]],[["Avenue U"],["N","W"],[40.598512,-73.979335]],[["Kings Hwy"],["N","W"],[40.605107,-73.980578]],[["Bay Pkwy"],["N","W"],[40.612989,-73.982084]],[["20 Av"],["N","W"],[40.617341,-73.98484]],[["18 Av"],["N","W"],[40.621306,-73.991469]],[["Fort Hamilton Pkwy"],["N","W"],[40.632179,-74.006658]],[["8 Av"],["N","W"],[40.634552,-74.010726]],[["59 St"],["N","W","R"],[40.6406896,-74.0188637]],[["Prince St"],["N","W","Q","R"],[40.7242611,-73.9979364]],[["8 St-NYU"],["N","W","Q","R"],[40.729778,-73.993262]],[["23 St"],["N","W","Q","R"],[40.741247,-73.9896749]],[["28 St"],["N","W","Q","R"],[40.745509,-73.989051]],[["49 St"],["N","W","Q","R"],[40.7594831,-73.9848474]],[["57 St-7 Av"],["N","W","Q","R"],[40.7642779,-73.9812874]],[["5 Av/59 St"],["N","W","R"],[40.7651969,-73.9747154]],[["Queensboro Plaza"],["N","W","7","7X"],[40.7503023,-73.9402294]],[["39 Av-Dutch Kills"],["N","W"],[40.7525155,-73.9329258]],[["36 Av"],["N","W"],[40.7565079,-73.9299782]],[["Broadway"],["N","W"],[40.7618934,-73.9256167]],[["30 Av"],["N","W"],[40.766787,-73.921629]],[["Astoria Blvd"],["N","W"],[40.7703305,-73.9179733]],[["Astoria-Ditmars Blvd"],["N","W"],[40.7749371,-73.9123447]],[["53 St"],["N","W","R"],[40.6446672,-74.014688]],[["45 St"],["N","W","R"],[40.6494326,-74.0097327]],[["Rector St"],["N","W","R"],[40.7063426,-74.014018]],[["City Hall"],["N","W","R"],[40.7131236,-74.0070415]],[["96 St"],["N","Q","R"],[40.7830595,-73.9477571]],[["86 St"],["N","Q","R"],[40.776063,-73.9528518]],[["72 St"],["N","Q","R"],[40.7669623,-73.9595894]],[["Ocean Pkwy"],["Q"],[40.5765342,-73.9696213]],[["Neck Rd"],["Q"],[40.5950522,-73.9551299]],[["Avenue U"],["Q"],[40.5990226,-73.9558565]],[["Avenue M"],["Q"],[40.6181527,-73.9594627]],[["Avenue J"],["Q"],[40.6253471,-73.9610073]],[["Avenue H"],["Q"],[40.62993,-73.961477]],[["Cortelyou Rd"],["Q"],[40.641314,-73.963996]],[["Beverley Rd"],["Q"],[40.644272,-73.964528]],[["Parkside Av"],["Q"],[40.655248,-73.9615144]],[["Bay Ridge Av"],["R"],[40.634827,-74.02358]],[["77 St"],["R"],[40.6295183,-74.025749]],[["86 St"],["R"],[40.6226535,-74.0285564]],[["Bay Ridge-95 St"],["R"],[40.616021,-74.031383]],[["Flushing-Main St"],["7","7X"],[40.7595971,-73.8304171]],[["Mets-Willets Point"],["7","7X"],[40.7547146,-73.8459125]],[["111 St"],["7"],[40.75161,-73.856065]],[["103 St-Corona Plaza"],["7"],[40.7499645,-73.8625882]],[["Junction Blvd"],["7","7X"],[40.7492396,-73.8696622]],[["90 St-Elmhurst Av"],["7"],[40.748601,-73.876595]],[["82 St-Jackson Hts"],["7"],[40.7478196,-73.8840322]],[["69 St"],["7","7X"],[40.746148,-73.896396]],[["61 St-Woodside"],["7","7X"],[40.745692,-73.903234]],[["52 St"],["7","7X"],[40.744067,-73.91308]],[["46 St-Bliss St"],["7","7X"],[40.7431175,-73.9187933]],[["40 St-Lowery St"],["7","7X"],[40.7437596,-73.9243672]],[["33 St-Rawson St"],["7","7X"],[40.7446191,-73.9317842]],[["Hunters Point Av"],["7","7X"],[40.7425199,-73.9486192]],[["Vernon Blvd-Jackson Av"],["7","7X"],[40.7426057,-73.9542528]],[["34 St-Hudson Yards"],["7","7X"],[40.754904,-74.001323]],[["Tottenville"],["SIR"],[40.5132347,-74.2509716]],[["Arthur Kill"],["SIR"],[40.5167299,-74.2420297]],[["Richmond Valley"],["SIR"],[40.5196294,-74.2295408]],[["Pleasant Plains"],["SIR"],[40.522445,-74.2171263]],[["Prince's Bay"],["SIR"],[40.5251148,-74.200672]],[["Huguenot"],["SIR"],[40.5331368,-74.1922904]],[["Annadale"],["SIR"],[40.540231,-74.1787012]],[["Eltingville"],["SIR"],[40.5448229,-74.1645123]],[["Great Kills"],["SIR"],[40.5517017,-74.1506414]],[["Bay Terrace"],["SIR"],[40.5559377,-74.1374575]],[["Oakwood Heights"],["SIR"],[40.5646184,-74.1268361]],[["New Dorp"],["SIR"],[40.5740313,-74.116692]],[["Grant City"],["SIR"],[40.5790723,-74.109741]],[["Jefferson Av"],["SIR"],[40.5839541,-74.1027069]],[["Dongan Hills"],["SIR"],[40.5885359,-74.0963615]],[["Old Town"],["SIR"],[40.5963353,-74.0874145]],[["Grasmere"],["SIR"],[40.6036771,-74.0836629]],[["Clifton"],["SIR"],[40.6207463,-74.0710103]],[["Stapleton"],["SIR"],[40.6273214,-74.075095]],[["Tompkinsville"],["SIR"],[40.6376665,-74.0750213]],[["St George"],["SIR"],[40.6441717,-74.0731753]]];
for(const [names,lines,loc] of nyStops){
  const title=names.join(' / '),name='NYC · '+title+' · '+lines.join(' ');
  const key=fold(name+' new york city mta subway metro station rail train transit '+(lines.includes('SIR')?'staten island railway':'')).split(' ');
  railPins.set(loc.join(','),{name,title,loc,resume:true,view:true,key});
}
export function landmarks(key){
  if(key.length<3)return [];
  const words=key.split(' ');
  const matches=routes.filter(r=>words.every(w=>r.key.split(' ').some(k=>k.startsWith(w)||similar(k,w))));
  for(const pin of railPins.values()){
    if(words.every(w=>pin.key.some(k=>k.startsWith(w))))matches.push(pin);
  }
  const place=key.replace(/^(?:north korea|dprk) | (?:north korea|dprk)$/gu,'');
  if(place.length>=3){
    const terms=place.split(' ');
    for(const town of townRoutes){
      if(terms.every(w=>town.key.split(' ').some(k=>k.startsWith(w))))matches.push(town);
    }
  }
  return matches;
}
// Search only metadata. A visit pin is not proof of walkable ground.
// Reuse existing pedestrian viewpoints within rounding tolerance (~2 m).
const songPins = listeningAreas(regionAt).map(({trackId,title,place,visit}) => {
  const route = routes.find(r => Math.hypot(r.loc[0]-visit[0], r.loc[1]-visit[1]) < .00002);
  const name = title+' · '+place;
  return {name, songPlace:place, loc:visit, songRoute:route, pinOnly:!route, terms:fold(name+' '+trackId)};
});
export function songMatches(query) {
  const key = fold(query);
  if (key.length < 3) return [];
  const words = key.split(' ');
  return songPins.filter(p => words.every(w => p.terms.includes(w)));
}
// Focus a qualified query on the named town, even if the map source
// assigns its streets to another municipality. No device location needed.
const cities=[
  ['redwood city',...redwoodSquare.loc,'redwood'],['palo alto',37.444,-122.16],
  ['san francisco',37.769,-122.437,'sf'],['oakland',37.805,-122.271],
  ['berkeley',37.871,-122.273],['stanford',37.427,-122.17],['san mateo',37.565,-122.325],
  ['san jose',37.337,-121.89],['mountain view',37.394,-122.08],['atherton',37.46,-122.2],
  ['menlo park',37.45,-122.18],['san carlos',37.505,-122.26],['santa clara',37.354,-121.955],
  ['sunnyvale',37.37,-122.04],['cupertino',37.322,-122.032],['fremont',37.55,-121.99]
];
function parts(text){
  const key=fold(text).replace(/ (ca|california)( usa)?$/,'');
  for(const [city,lat,lon,alias] of cities){
    for(const term of alias?[city,alias]:[city]){
      const words=key.split(' '),n=term.split(' ').length;
      if(words.length<=n)continue;
      const before=similar(words.slice(-n).join(' '),term),after=similar(words.slice(0,n).join(' '),term);
      if(!before&&!after)continue;
      const name=(before?words.slice(0,-n):words.slice(n)).join(' ').replace(/ (in|near)$/,'');
      if(name.length>=2)return {name,lat,lon,city};
    }
  }
}
const cache=new Map();
let last=0;
async function photon(q,signal,city){
  // Public Photon rejects lang=es. Use its English names (local fallback)
  // consistently with reverse lookup, then localize presentation in locality.js.
  let url='https://photon.komoot.io/api/?lang=en&limit=12&q='+encodeURIComponent(q);
  if(city){
    const {lat,lon}=city;
    url+='&lat='+lat+'&lon='+lon+'&bbox='+[lon-.1,lat-.07,lon+.1,lat+.07].map(v=>v.toFixed(3)).join(',');
  }
  if(cache.has(url))return cache.get(url);
  const wait=last+1250-Date.now();
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait));
  if(signal.aborted)return [];
  last=Date.now();
  const r=await fetch(url,{signal,referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();
  const hits=(await r.json()).features.filter(i=>i.properties&&i.geometry?.type==='Point');
  if(hits.length&&!signal.aborted){
    if(cache.size>=20)cache.delete(cache.keys().next().value);
    cache.set(url,hits);
  }
  return hits;
}
export async function worldwide(query,signal){
  const area=parts(query);
  if(area){
    const hits=await photon(area.name,signal,area);
    const terms=area.name.split(' ').filter(w=>w.length>1||/^[0-9]$/.test(w));
    const match=hits.filter(({properties:p})=>{
      const s=fold([p.name,p.housenumber,p.street].filter(Boolean).join(' '));
      return terms.length&&terms.every(t=>s.includes(t)||s.split(' ').some(w=>similar(w,t)));
    });
    if(match.length)return {hits:match,area:area.city.replace(/\b[a-z]/g,c=>c.toUpperCase())};
  }
  // For an explicit place in a city anywhere else, prefer an ordinary
  // one-request hit. Only resolve the city separately if it wasn't found.
  const split=query.match(/^(.{2,}?)\s+(?:in|near)\s+(.{3,})$/i);
  const hits=await photon(split?split[1]+', '+split[2]:query,signal);
  if(!split||signal.aborted)return {hits};
  const city=fold(split[2]).split(' ');
  const local=hits.filter(({properties:p})=>{
    const place=fold([p.city,p.locality,p.district,p.county,p.state,p.country].filter(Boolean).join(' '));
    return city.every(k=>place.includes(k));
  });
  if(local.length)return {hits:local};
  const centers=await photon(split[2],signal);
  const match=centers.find(({properties:p})=>['city','town','village','suburb','municipality'].includes(p.osm_value)&&
    fold(p.name||'')&&fold(split[2]).startsWith(fold(p.name)));
  if(!match||signal.aborted)return {hits};
  const [lon,lat]=match.geometry.coordinates;
  if(Math.abs(lat)>84||Math.abs(lon)>179)return {hits};
  const nearby=await photon(split[1],signal,{lon,lat});
  return nearby.length?{hits:nearby,area:match.properties.name}:{hits};
}
