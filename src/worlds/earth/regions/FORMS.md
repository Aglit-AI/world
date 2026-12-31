# City architecture defaults

Each city file controls anonymous residential buildings around an existing city centre. Hip and gable weights divide detached roofs, with the remainder flat. The midrise pitch weight controls how often eligible three- to six-storey blocks try a sloped roof. These are design estimates. The roof fitter checks actual footprints and clearance.

Choose shades, bays, bands, pilasters or eaves for street-facing details. Set wideFrom in metres and wideFrontage together for an alternate treatment on longer street edges. Keep surveyed and authored work in its current modules. Shared regional fallbacks live in [stockForms.js](stockForms.js).

From the web package run `node tools/city-forms.mjs` after changing defaults. Then run `node tools/regional-trim.unit.mjs`. Coordinate the generated files through one integrator.

## AE

[Dubai](ae/dubai/form.json)

## AF

[Kabul](af/kabul/form.json)

## AO

[Luanda](ao/luanda/form.json)

## AR

[Buenos Aires](ar/buenos-aires/form.json) · [Córdoba](ar/cordoba/form.json)

## AT

[Vienna](at/vienna/form.json)

## AU

[Adelaide](au/adelaide/form.json) · [Brisbane](au/brisbane/form.json) · [Melbourne](au/melbourne/form.json) · [Perth](au/perth/form.json) · [Sydney](au/sydney/form.json)

## BD

[Chattogram](bd/chattogram/form.json) · [Dhaka](bd/dhaka/form.json) · [Gazipur](bd/gazipur/form.json) · [Khulna](bd/khulna/form.json) · [Rangpur](bd/rangpur/form.json)

## BE

[Brussels](be/brussels/form.json)

## BF

[Ouagadougou](bf/ouagadougou/form.json)

## BO

[La Paz](bo/la-paz/form.json) · [Santa Cruz de la Sierra](bo/santa-cruz-de-la-sierra/form.json)

## BR

[Belém](br/belem/form.json) · [Belo Horizonte](br/belo-horizonte/form.json) · [Brasília](br/brasilia/form.json) · [Campinas](br/campinas/form.json) · [Curitiba](br/curitiba/form.json) · [Fortaleza](br/fortaleza/form.json) · [Goiânia](br/goiania/form.json) · [Guarulhos](br/guarulhos/form.json) · [Maceió](br/maceio/form.json) · [Manaus](br/manaus/form.json) · [Porto Alegre](br/porto-alegre/form.json) · [Recife](br/recife/form.json) · [Rio De Janeiro](br/rio-de-janeiro/form.json) · [Salvador](br/salvador/form.json) · [São Paulo](br/sao-paulo/form.json)

## BT

[Thimphu](bt/thimphu/form.json)

## CA

[Calgary](ca/calgary/form.json) · [Edmonton](ca/edmonton/form.json) · [Montreal](ca/montreal/form.json) · [Ottawa](ca/ottawa/form.json) · [Toronto](ca/toronto/form.json) · [Vancouver](ca/vancouver/form.json)

## CD

[Kananga](cd/kananga/form.json) · [Kinshasa](cd/kinshasa/form.json) · [Kisangani](cd/kisangani/form.json) · [Lubumbashi](cd/lubumbashi/form.json) · [Mbuji-Mayi](cd/mbuji-mayi/form.json)

## CG

[Brazzaville](cg/brazzaville/form.json) · [Pointe-Noire](cg/pointe-noire/form.json)

## CH

[Zurich](ch/zurich/form.json)

## CHINA

[Beijing](china/beijing/form.json) · [Chengdu](china/chengdu/form.json) · [Chongqing](china/chongqing/form.json) · [Dalian](china/dalian/form.json) · [Dongguan](china/dongguan/form.json) · [Foshan](china/foshan/form.json) · [Guangzhou · Liwan](china/guangzhou-liwan/form.json) · [Guangzhou](china/guangzhou/form.json) · [Hangzhou](china/hangzhou/form.json) · [Harbin](china/harbin/form.json) · [Hefei](china/hefei/form.json) · [Jinan](china/jinan/form.json) · [Nanjing](china/nanjing/form.json) · [Qingdao](china/qingdao/form.json) · [Shanghai](china/shanghai/form.json) · [Shenyang](china/shenyang/form.json) · [Shenzhen](china/shenzhen/form.json) · [Suzhou](china/suzhou/form.json) · [Tianjin](china/tianjin/form.json) · [Weifang](china/weifang/form.json) · [Wuhan](china/wuhan/form.json) · [Xi’an](china/xian/form.json) · [Yantai](china/yantai/form.json) · [Zhengzhou](china/zhengzhou/form.json)

## CI

[Abidjan](ci/abidjan/form.json) · [Abobo](ci/abobo/form.json)

## CL

[Santiago](cl/santiago/form.json)

## CM

[Douala](cm/douala/form.json) · [Yaoundé](cm/yaounde/form.json)

## CO

[Barranquilla](co/barranquilla/form.json) · [Bogotá](co/bogota/form.json) · [Cali](co/cali/form.json) · [Medellín](co/medellin/form.json)

## CU

[Havana](cu/havana/form.json)

## CZ

[Prague](cz/prague/form.json)

## DE

[Berlin](de/berlin/form.json) · [Hamburg](de/hamburg/form.json) · [Munich](de/munich/form.json)

## DK

[Copenhagen](dk/copenhagen/form.json)

## DO

[Santiago de los Caballeros](do/santiago-de-los-caballeros/form.json) · [Santo Domingo](do/santo-domingo/form.json)

## DZ

[Algiers](dz/algiers/form.json)

## EC

[Guayaquil](ec/guayaquil/form.json) · [Quito](ec/quito/form.json)

## EG

[Alexandria](eg/alexandria/form.json) · [Cairo](eg/cairo/form.json)

## ES

[Barcelona](es/barcelona/form.json) · [Madrid](es/madrid/form.json)

## ET

[Addis Ababa](et/addis-ababa/form.json)

## FI

[Helsinki](fi/helsinki/form.json)

## FR

[Lyon](fr/lyon/form.json) · [Marseille](fr/marseille/form.json) · [Paris](fr/paris/form.json)

## GH

[Accra](gh/accra/form.json) · [Kumasi](gh/kumasi/form.json)

## GN

[Camayenne](gn/camayenne/form.json) · [Conakry](gn/conakry/form.json)

## GR

[Athens](gr/athens/form.json)

## HK

[Hong Kong](hk/hong-kong/form.json) · [New Territories](hk/new-territories/form.json)

## HT

[Port-au-Prince](ht/port-au-prince/form.json)

## HU

[Budapest](hu/budapest/form.json)

## ID

[Bandar Lampung](id/bandar-lampung/form.json) · [Bandung](id/bandung/form.json) · [Batam](id/batam/form.json) · [Bekasi](id/bekasi/form.json) · [Bogor](id/bogor/form.json) · [Depok](id/depok/form.json) · [Jakarta](id/jakarta/form.json) · [Jepara](id/jepara/form.json) · [Makassar](id/makassar/form.json) · [Medan](id/medan/form.json) · [Palembang](id/palembang/form.json) · [Pekanbaru](id/pekanbaru/form.json) · [Semarang](id/semarang/form.json) · [South Tangerang](id/south-tangerang/form.json) · [Surabaya](id/surabaya/form.json) · [Tangerang](id/tangerang/form.json)

## IE

[Dublin](ie/dublin/form.json)

## IN

[Agra](in/agra/form.json) · [Ahmedabad](in/ahmedabad/form.json) · [Amritsar](in/amritsar/form.json) · [Aurangabad](in/aurangabad/form.json) · [Bengaluru](in/bengaluru/form.json) · [Bhopal](in/bhopal/form.json) · [Chennai](in/chennai/form.json) · [Coimbatore](in/coimbatore/form.json) · [Delhi](in/delhi/form.json) · [Dhanbad](in/dhanbad/form.json) · [Dombivali](in/dombivali/form.json) · [Faridabad](in/faridabad/form.json) · [Ghāziābād](in/ghaziabad/form.json) · [Gwalior](in/gwalior/form.json) · [Hanjishart](in/hanjishart/form.json) · [Hyderabad](in/hyderabad/form.json) · [Indore](in/indore/form.json) · [Jabalpur](in/jabalpur/form.json) · [Jaipur](in/jaipur/form.json) · [Jamshedpur](in/jamshedpur/form.json) · [Jodhpur](in/jodhpur/form.json) · [Kallakurichi](in/kallakurichi/form.json) · [Kalyān](in/kalyan/form.json) · [Kanpur](in/kanpur/form.json) · [Kolkata](in/kolkata/form.json) · [Kota](in/kota/form.json) · [Lucknow](in/lucknow/form.json) · [Ludhiana](in/ludhiana/form.json) · [Madurai](in/madurai/form.json) · [Meerut](in/meerut/form.json) · [Mumbai](in/mumbai/form.json) · [Nagpur](in/nagpur/form.json) · [Najafgarh](in/najafgarh/form.json) · [Nashik](in/nashik/form.json) · [Navi Mumbai](in/navi-mumbai/form.json) · [Nowrangapur](in/nowrangapur/form.json) · [Patna](in/patna/form.json) · [Pimpri-Chinchwad](in/pimpri-chinchwad/form.json) · [Prayagraj](in/prayagraj/form.json) · [Pune](in/pune/form.json) · [Raipur](in/raipur/form.json) · [Rājkot](in/rajkot/form.json) · [Ranchi](in/ranchi/form.json) · [Rasapūdipalem](in/rasapudipalem/form.json) · [Srinagar](in/srinagar/form.json) · [Surat](in/surat/form.json) · [Thāne](in/thane/form.json) · [Tiruchirappalli](in/tiruchirappalli/form.json) · [Tirunelveli](in/tirunelveli/form.json) · [Vadodara](in/vadodara/form.json) · [Varanasi](in/varanasi/form.json) · [Vijayawada](in/vijayawada/form.json) · [Virār](in/virar/form.json) · [Visakhapatnam](in/visakhapatnam/form.json)

## IQ

[Baghdad](iq/baghdad/form.json)

## IR

[Tehran](ir/tehran/form.json)

## IT

[Milan](it/milan/form.json) · [Rome](it/rome/form.json)

## JP

[Fukuoka](jp/fukuoka/form.json) · [Hiroshima](jp/hiroshima/form.json) · [Kawasaki](jp/kawasaki/form.json) · [Kobe](jp/kobe/form.json) · [Kyoto](jp/kyoto/form.json) · [Nagoya](jp/nagoya/form.json) · [Osaka](jp/osaka/form.json) · [Saitama](jp/saitama/form.json) · [Sapporo](jp/sapporo/form.json) · [Sendai](jp/sendai/form.json) · [Faret Tachikawa](jp/tachikawa/faret/form.json) · [Tokyo](jp/tokyo/form.json) · [Yokohama](jp/yokohama/form.json)

## KE

[Kakamega](ke/kakamega/form.json) · [Mombasa](ke/mombasa/form.json) · [Nairobi](ke/nairobi/form.json)

## KH

[Phnom Penh](kh/phnom-penh/form.json)

## KOREA

[Busan](korea/busan/form.json) · [Changwon](korea/changwon/form.json) · [Daegu](korea/daegu/form.json) · [Daejeon](korea/daejeon/form.json) · [Goyang-si](korea/goyang-si/form.json) · [Gwangju](korea/gwangju/form.json) · [Incheon](korea/incheon/form.json) · [Seoul](korea/seoul/form.json) · [Suwon](korea/suwon/form.json) · [Ulsan](korea/ulsan/form.json)

## KP

[Pyongyang](kp/pyongyang/form.json)

## KZ

[Almaty](kz/almaty/form.json)

## LA

[Vientiane](la/vientiane/form.json)

## LK

[Colombo](lk/colombo/form.json)

## LR

[Monrovia](lr/monrovia/form.json)

## LY

[Tripoli](ly/tripoli/form.json)

## MA

[Casablanca](ma/casablanca/form.json) · [Fes](ma/fes/form.json) · [Marrakesh](ma/marrakesh/form.json) · [Rabat](ma/rabat/form.json) · [Tangier](ma/tangier/form.json)

## MG

[Antananarivo](mg/antananarivo/form.json)

## ML

[Bamako](ml/bamako/form.json)

## MM

[Mandalay](mm/mandalay/form.json) · [Yangon](mm/yangon/form.json)

## MN

[Ulaanbaatar](mn/ulaanbaatar/form.json)

## MR

[Nouakchott](mr/nouakchott/form.json)

## MW

[Lilongwe](mw/lilongwe/form.json)

## MX

[Ciudad Juárez](mx/ciudad-juarez/form.json) · [Ciudad Nezahualcoyotl](mx/ciudad-nezahualcoyotl/form.json) · [Ecatepec de Morelos](mx/ecatepec-de-morelos/form.json) · [Guadalajara](mx/guadalajara/form.json) · [León de los Aldama](mx/leon-de-los-aldama/form.json) · [Mérida](mx/merida/form.json) · [Mexicali](mx/mexicali/form.json) · [Mexico City](mx/mexico-city/form.json) · [Monterrey](mx/monterrey/form.json) · [Oaxaca](mx/oaxaca/form.json) · [Puebla](mx/puebla/form.json) · [Santiago de Querétaro](mx/santiago-de-queretaro/form.json) · [Tijuana](mx/tijuana/form.json)

## MY

[Kuala Lumpur](my/kuala-lumpur/form.json)

## MZ

[Maputo](mz/maputo/form.json) · [Matola](mz/matola/form.json)

## NE

[Niamey](ne/niamey/form.json)

## NG

[Aba](ng/aba/form.json) · [Abuja](ng/abuja/form.json) · [Benin City](ng/benin-city/form.json) · [Ibadan](ng/ibadan/form.json) · [Ilorin](ng/ilorin/form.json) · [Jos](ng/jos/form.json) · [Kaduna](ng/kaduna/form.json) · [Kano](ng/kano/form.json) · [Lagos](ng/lagos/form.json) · [Maiduguri](ng/maiduguri/form.json) · [Onitsha](ng/onitsha/form.json) · [Port Harcourt](ng/port-harcourt/form.json) · [Sokoto](ng/sokoto/form.json)

## NL

[Amsterdam](nl/amsterdam/form.json) · [Rotterdam](nl/rotterdam/form.json)

## NO

[Oslo](no/oslo/form.json)

## NP

[Kathmandu](np/kathmandu/form.json)

## NZ

[Auckland](nz/auckland/form.json)

## PE

[Arequipa](pe/arequipa/form.json) · [Lima](pe/lima/form.json) · [Trujillo](pe/trujillo/form.json)

## PH

[Budta](ph/budta/form.json) · [Davao](ph/davao/form.json) · [Malingao](ph/malingao/form.json) · [Manila](ph/manila/form.json) · [Taguig](ph/taguig/form.json) · [Zamboanga](ph/zamboanga/form.json)

## PK

[Bannu](pk/bannu/form.json) · [Faisalabad](pk/faisalabad/form.json) · [Gujranwala](pk/gujranwala/form.json) · [Hyderabad · Sindh](pk/hyderabad-sindh/form.json) · [Karachi](pk/karachi/form.json) · [Lahore](pk/lahore/form.json) · [Multan](pk/multan/form.json) · [Peshawar](pk/peshawar/form.json) · [Quetta](pk/quetta/form.json) · [Rawalpindi](pk/rawalpindi/form.json)

## PL

[Krakow](pl/krakow/form.json) · [Warsaw](pl/warsaw/form.json)

## PT

[Lisbon](pt/lisbon/form.json) · [Porto](pt/porto/form.json)

## PY

[Asunción](py/asuncion/form.json)

## RU

[Moscow](ru/moscow/form.json) · [Saint Petersburg](ru/saint-petersburg/form.json)

## RW

[Kigali](rw/kigali/form.json)

## SA

[Jeddah](sa/jeddah/form.json) · [Riyadh](sa/riyadh/form.json)

## SD

[Khartoum North](sd/khartoum-north/form.json) · [Khartoum](sd/khartoum/form.json) · [Omdurman](sd/omdurman/form.json)

## SE

[Stockholm](se/stockholm/form.json)

## SINGAPORE

[Singapore](singapore/form.json)

## SN

[Dakar](sn/dakar/form.json) · [Pikine](sn/pikine/form.json) · [Touba](sn/touba/form.json)

## SO

[Mogadishu](so/mogadishu/form.json)

## TD

[N'Djamena](td/n-djamena/form.json)

## TG

[Lomé](tg/lome/form.json)

## TH

[Bangkok](th/bangkok/form.json)

## TR

[Ankara](tr/ankara/form.json) · [Bursa](tr/bursa/form.json) · [Istanbul](tr/istanbul/form.json)

## TW

[Kaohsiung](tw/kaohsiung/form.json) · [Taichung](tw/taichung/form.json) · [Tainan](tw/tainan/form.json) · [Taipei](tw/taipei/form.json)

## TZ

[Dar es Salaam](tz/dar-es-salaam/form.json) · [Mwanza](tz/mwanza/form.json)

## UG

[Kampala](ug/kampala/form.json)

## UK

[Edinburgh](uk/edinburgh/form.json) · [London](uk/london/form.json) · [Manchester](uk/manchester/form.json)

## US

[Atlanta](us/atlanta/form.json) · [Austin](us/austin/form.json) · [Berkeley](us/berkeley/form.json) · [Boston](us/boston/form.json) · [Cambridge](us/cambridge/form.json) · [Chicago](us/chicago/form.json) · [Dallas](us/dallas/form.json) · [Denver](us/denver/form.json) · [Fort Worth](us/fort-worth/form.json) · [Houston](us/houston/form.json) · [Jacksonville](us/jacksonville/form.json) · [Las Vegas](us/las-vegas/form.json) · [Los Angeles](us/los-angeles/form.json) · [Miami](us/miami/form.json) · [New Orleans](us/new-orleans/form.json) · [The Bronx](us/new-york/bronx/form.json) · [New York](us/new-york/form.json) · [Queens](us/new-york/queens/form.json) · [Oakland](us/oakland/form.json) · [Philadelphia](us/philadelphia/form.json) · [Phoenix](us/phoenix/form.json) · [Portland](us/portland/form.json) · [San Antonio](us/san-antonio/form.json) · [San Diego](us/san-diego/form.json) · [San Francisco](us/san-francisco/form.json) · [San Jose](us/san-jose/form.json) · [Seattle](us/seattle/form.json) · [Washington](us/washington-dc/form.json)

## UY

[Montevideo](uy/montevideo/form.json)

## VE

[Barquisimeto](ve/barquisimeto/form.json) · [Caracas](ve/caracas/form.json) · [Maracaibo](ve/maracaibo/form.json) · [Valencia](ve/valencia/form.json)

## VN

[Biên Hòa](vn/bien-hoa/form.json) · [Cần Thơ](vn/can-tho/form.json) · [Da Nang](vn/da-nang/form.json) · [Haiphong](vn/haiphong/form.json) · [Hanoi](vn/hanoi/form.json) · [Ho Chi Minh City](vn/ho-chi-minh-city/form.json) · [Huế](vn/hue/form.json)

## ZA

[Cape Town](za/cape-town/form.json) · [Durban](za/durban/form.json) · [Gqeberha](za/gqeberha/form.json) · [Johannesburg](za/johannesburg/form.json) · [Pretoria](za/pretoria/form.json) · [Soweto](za/soweto/form.json)

## ZM

[Lusaka](zm/lusaka/form.json)

## ZW

[Harare](zw/harare/form.json)
