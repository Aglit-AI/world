// Public sculpture in Rio de Janeiro and Niterói. Mapped public-site points and approaches
// © OpenStreetMap contributors (https://www.openstreetmap.org/copyright).
// Station identifiers follow the site object. The survey fields distinguish
// mapped positions and published measurements from interpretive details.
export const cariocaArt={

  'carioca-4919986733':{
    name:"Christ the Redeemer",year:1931,yearEvent:"inaugurated",artist:"Heitor da Silva Costa · Carlos Oswald · Paul Landowski · Heitor Levy",
    type:"monument",material:"Reinforced concrete and soapstone mosaic",place:"Corcovado, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Cristo Redentor","Art Deco","Nossa Senhora Aparecida"],credits:[
      {id:'heitor-da-silva-costa',name:"Heitor da Silva Costa",aliases:["Heitor Silva Costa"],creator:true,role:"architect and engineer",source:"https://www.rio.rj.gov.br/dlstatic/10112/4722991/4121835/055DECRETO34574CristoRedentor.pdf#page=1"},
      {id:'carlos-oswald',name:"Carlos Oswald",aliases:[],creator:true,role:"design of the outstretched arms",source:"https://www.en.santuariocristoredentor.com.br/curiosidades"},
      {id:'paul-landowski',name:"Paul Landowski",aliases:[],creator:true,role:"sculptor of the head and hands",source:"https://artsandculture.google.com/story/FAWBuAa4ZltQLQ?hl=pt-BR"},
      {id:'heitor-levy',name:"Heitor Levy",aliases:[],creator:true,role:"construction engineer",source:"https://ns1.santuariocristoredentor.com.br/noticias/aniversario-de-85-anos-do-cristo-redentor"}
    ],
    hint:"Look up from the Corcovado terrace toward the small heart between the outstretched arms.",
    fact:"From the city, Christ’s open arms form a cross against the sky. Heitor da Silva Costa chose a skin of soapstone triangles only three centimeters on a side. Women in Rio assembled the tiny pieces on sheets before workers applied them to the concrete.",
    source:"https://bndigital.bn.gov.br/artigos/memoria-inauguracao-do-cristo-redentor/",reference:"https://artsandculture.google.com/story/FAWBuAa4ZltQLQ?hl=pt-BR",
    mapPoint:"https://www.openstreetmap.org/node/4919986733",approachSource:"https://www.openstreetmap.org/way/1447517217",
    survey:"Sanctuary anniversary dimensions 30.03 m plus 8 m chapel and 29.6 m span. Head 3.75 m and hands 3.20 m after Landowski. Viewing axis and base from terrace way 1447517217 and chapel way 105667349. Approximately 709 m summit after the federal Rio profile. Local DEM is much lower. Approach follows the mapped lookout axis. Width, parapets, surrounding slopes, steps, relief, mantle and surface treatment interpreted. Ticketed outdoor lookout. Arrival on a mapped path.",surveySource:"https://ns1.santuariocristoredentor.com.br/noticias/aniversario-de-85-anos-do-cristo-redentor",
    terrainSource:"https://www.gov.br/g20/pt-br/sobre-o-g20/cidades-sede/rio-de-janeiro-rj",buildingFootprint:[8.85,8.26,1.733],center:[-22.9519173,-43.2104585],view:[-22.95186065,-43.21008429],pitch:-0.468,
    model:'carioca',height:38.03,radius:15.053,clearance:0,dimensionsSource:"https://ns1.santuariocristoredentor.com.br/noticias/aniversario-de-85-anos-do-cristo-redentor",
    pose:[[58,17,-18],[0,22.6,0],55]
  },

  'carioca-432943704':{
    name:"Chafariz da Pirâmide",year:1789,yearEvent:"built",artist:"Mestre Valentim",
    type:"fountain",material:"Granite and carved marble",place:"Praça XV, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Chafariz do Mestre Valentim","Largo do Paço","Baroque"],credits:[
      {id:'mestre-valentim',name:"Mestre Valentim",aliases:["Valentim da Fonseca e Silva"],creator:true,role:"designer and sculptor",source:"https://www.gov.br/bn/pt-br/central-de-conteudos/producao/publicacoes/colecoes/guia-do-viajante-no-rio-de-janeiro/guia-do-viajante_digital-final-1-_compressed-1-1-1-1-1.pdf/%40%40download/file/guia.do.viajante_digital.final%20%281%29_compressed%20%281%29%20%281%29%20%281%29%20%281%29%20%281%29.pdf#page=273"}
    ],
    hint:"Look for the little pyramid above a stone balustrade in Praça XV.",
    fact:"The boats that once took on fresh water here would be stranded in the middle of the square today. Mestre Valentim fitted a reservoir and fountain into one stone tower on the old quay. Land reclamation pushed the edge of Guanabara Bay away from it.",
    source:"https://www0.rio.rj.gov.br/patrimonio/imagens/projetos/projeto_fontes_chafarizes/fichas_fontes.pdf#page=6",
    mapPoint:"https://www.openstreetmap.org/way/432943704",
    survey:"OSM height 5.56 m and square alignment. West approach over the open plaza, away from the tram line. Fountain represented dry after the historical institute account. Armillary crest and rail profile interpreted. Local approach estimated.",surveySource:"https://ihgrj.org.br/revistas/Revista%20do%20IHGRJ%20n.%2021.pdf#page=54",
    center:[-22.9027049,-43.17386822499999],view:[-22.90275415,-43.17395221],pitch:-0.105,
    model:'carioca',height:5.56,radius:4.802,clearance:0,buildingFootprint:[6.162,6.167,.914],dimensionsSource:"https://www.openstreetmap.org/way/432943704",
    pose:[[-12.6129,3.6565,9.7682],[0.0,2.8936,0.0],39]
  },

  'carioca-1190268864':{
    name:"Obelisco da Avenida Central",year:1906,yearEvent:"unveiled",artist:"Eduardo de Sá",
    type:"obelisk",material:"Granite",place:"Avenida Rio Branco, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Obelisco da Avenida Rio Branco","Avenida Central"],credits:[
      {id:'eduardo-de-sa',name:"Eduardo de Sá",aliases:["Eduardo Sá"],creator:true,role:"sculptor",source:"https://multi.rio/index.php/historia-do-brasil/rio-de-janeiro/66-o-rio-de-janeiro-como-distrito-federal-vitrine-cartao-postal-e-palco-da-politica-nacional/2913-a-avenida-central"},
      {id:'antonio-januzzi',name:"Antônio Januzzi",aliases:["Antonio Jannuzzi","A. Zanuzzi"],creator:false,role:"donor",source:"https://bafafa.com.br/turismo/historias-do-rio/obelisco-da-av-rio-branco-inaugurado-em-1906-seu-granito-foi-extraido-do-morro-da-viuva"}
    ],
    hint:"Look down Avenida Rio Branco toward the needle of pale stone at its southern end.",
    fact:"A granite obelisk marked the completion of the avenue once called Avenida Central. In November 1930, riders from southern Brazil tied their horses to the monument. The public gesture announced a change of power at the end of the First Republic.",
    source:"https://multi.rio/index.php/historia-do-brasil/rio-de-janeiro/66-o-rio-de-janeiro-como-distrito-federal-vitrine-cartao-postal-e-palco-da-politica-nacional/2913-a-avenida-central",reference:"https://bafafa.com.br/turismo/historias-do-rio/obelisco-da-av-rio-branco-inaugurado-em-1906-seu-granito-foi-extraido-do-morro-da-viuva",
    mapPoint:"https://www.openstreetmap.org/way/1190268864",approachSource:"https://www.openstreetmap.org/way/1050971109",
    survey:"MultiRio reports 18 m, preferred to a conflicting 28 m in a local account. Mapped shaft outline about 2.3 m wide. Footing, inscription and molding interpreted. Arrival on a mapped path.",surveySource:"https://multi.rio/index.php/historia-do-brasil/rio-de-janeiro/66-o-rio-de-janeiro-como-distrito-federal-vitrine-cartao-postal-e-palco-da-politica-nacional/2913-a-avenida-central",
    center:[-22.912722699999996,-43.1747827],view:[-22.9125804,-43.1748343],pitch:-0.412,
    model:'carioca',height:18,radius:3.576,clearance:0,dimensionsSource:"https://multi.rio/index.php/historia-do-brasil/rio-de-janeiro/66-o-rio-de-janeiro-como-distrito-federal-vitrine-cartao-postal-e-palco-da-politica-nacional/2913-a-avenida-central",
    pose:[[-21.5523,8.3639,-33.853],[0.0,10.6876,0.0],42]
  },

  'carioca-4363729096':{
    name:"Retângulo Vazado",year:1996,yearEvent:"installed",artist:"Franz Weissmann",
    type:"sculpture",material:"Yellow painted steel",place:"Rua Luís de Camões, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Franz Weissmann","Neoconcretismo","Real Gabinete Português de Leitura"],credits:[
      {id:'franz-weissmann',name:"Franz Weissmann",aliases:[],creator:true,role:"sculptor",source:"https://www.rio.rj.gov.br/web/guest/exibeconteudo?id=4954189"}
    ],
    hint:"Find the yellow opening across from the Real Gabinete Português de Leitura.",
    fact:"A piece of the street fills the hole in Franz Weissmann’s yellow rectangle. Move a few steps and a new scene slips into the frame. Rio’s maintenance crews planned to use eighteen liters of yellow paint to refresh the sculpture in 2014.",
    source:"https://www.rio.rj.gov.br/web/guest/exibeconteudo?id=4954189",reference:"https://artsandculture.google.com/asset/ret%C3%A2ngulo-vazado-franz-weissmann/JQGEsQusTXfazA?hl=pt-BR",
    mapPoint:"https://www.openstreetmap.org/node/4363729096",approachSource:"https://www.openstreetmap.org/way/438665734",
    survey:"Itaú Cultural lists 3.20 × 2.80 × 2.50 m. Fold angle, edge profile and yaw approximate. Arrival on a mapped path.",surveySource:"https://www.itaucultural.org.br/sites/franz-weissmann/",
    center:[-22.9058783,-43.1820615],view:[-22.90587761,-43.18201695],pitch:0.005,
    model:'carioca',height:3.2,radius:1.971,clearance:0,dimensionsSource:"https://www.itaucultural.org.br/sites/franz-weissmann/",
    pose:[[6.9951,2.0373,-3.356],[0.0,1.761,0.0],39]
  },

  'carioca-4483860013':{
    name:"Grande Quadrado Vermelho",year:1996,yearEvent:"installed",artist:"Franz Weissmann",
    type:"sculpture",material:"Red painted steel",place:"Avenida República do Paraguai, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Franz Weissmann","Neoconcretismo","Centro"],credits:[
      {id:'franz-weissmann',name:"Franz Weissmann",aliases:[],creator:true,role:"sculptor",source:"https://www.itaucultural.org.br/sites/franz-weissmann/"}
    ],
    hint:"Look for a red square balanced on a corner by Avenida República do Paraguai.",
    fact:"A square seems simple until you try to trace this one from the side. Franz Weissmann turned the flat outline into a sculpture five meters deep. The open center lets the skyline and the passing traffic complete the view.",
    source:"https://www.itaucultural.org.br/sites/franz-weissmann/",reference:"https://www.itaucultural.org.br/secoes/acervos/recortes-sobre-franz-weissmann",
    mapPoint:"https://www.openstreetmap.org/node/4483860013",approachSource:"https://www.openstreetmap.org/way/1349021516",
    survey:"Itaú Cultural inventory records 5.90 × 4.30 × 5 m. Plate bends and bearing estimated. Approach follows the sidewalk from the southeast. Arrival on a mapped path.",surveySource:"https://www.itaucultural.org.br/sites/franz-weissmann/",
    center:[-22.9074624,-43.1809533],view:[-22.90756075,-43.18085078],pitch:-0.082,
    model:'carioca',height:5.9,radius:3.495,clearance:0,dimensionsSource:"https://www.itaucultural.org.br/sites/franz-weissmann/",
    pose:[[11.9997,4.3275,8.4914],[0.0,3.3831,0.0],39]
  },

  'carioca-4575375006':{
    name:"Pira do Povo",year:2016,yearEvent:"unveiled",artist:"Anthony Howe · Hüttinger",
    type:"sculpture",material:"Stainless steel with polished mirrors",place:"Esplanada da Candelária, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Pira Olímpica","In Cloud Light IV","Olympic cauldron","Olympic Boulevard"],credits:[
      {id:'anthony-howe',name:"Anthony Howe",aliases:[],creator:true,role:"kinetic sculptor",source:"https://riotur.rio/que_fazer/pira-olimpica/"},
      {id:'huttinger',name:"Hüttinger",aliases:["Huettinger"],creator:true,role:"engineering and fabrication",source:"https://www.huettinger.de/en/reference/new/anthony-howe/"}
    ],
    hint:"Near Candelária Church, look for a steel sun above an unlit bowl.",
    fact:"Rio had two Olympic cauldrons in 2016. This one brought the flame out of the stadium and into the city. Anthony Howe’s steel sun has 28 rotating assemblies, each with six arms carrying mirrors and polished spheres. Even when the bowl is cold, a breeze can move the real sculpture.",
    source:"https://riotur.rio/que_fazer/pira-olimpica/",reference:"https://prefeitura.rio/cidade/prefeitura-reacende-a-pira-olimpica-na-candelaria/",
    mapPoint:"https://www.openstreetmap.org/node/4575375006",approachSource:"https://www.openstreetmap.org/way/659237067",
    survey:"Static study of the street assembly. Fabricator gives 3.2 m working element on a 5 m pedestal. Approximate total assumes the ring center at 5 m. Riotur instead quotes 12 m diameter. Basin and spacing estimated. Arrival on a mapped path.",surveySource:"https://www.huettinger.de/en/reference/new/anthony-howe/",
    center:[-22.9001706,-43.1759638],view:[-22.9002728,-43.17593172],pitch:-0.164,
    model:'carioca',estimatedHeight:6.6,radius:4.078,clearance:0,pose:[[6.0595,5.0791,17.0192],[0.0,3.44,0.0],39]
  },

  'carioca-1190057242':{
    name:"Dom Pedro I",year:1862,yearEvent:"unveiled",artist:"João Maximiano Mafra · Louis Rochet",
    type:"monument",material:"Bronze and Rio granite",place:"Praça Tiradentes, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Pedro I","Independência","Constitution","Praça Tiradentes"],credits:[
      {id:'joao-maximiano-mafra',name:"João Maximiano Mafra",aliases:["Maximiano Mafra"],creator:true,role:"winning design",source:"https://www.inepac.rj.gov.br/index.php/bens_tombados/detalhar/253"},
      {id:'louis-rochet',name:"Louis Rochet",aliases:["Luiz Rochet"],creator:true,role:"sculptor",source:"https://www.inepac.rj.gov.br/index.php/bens_tombados/detalhar/253"}
    ],
    hint:"Look for the rider holding a document above the four river groups.",
    fact:"The emperor’s raised hand holds the Constitution of 1824. Below, Louis Rochet represented four rivers through groups of Indigenous people, animals and plants. The Amazon, Paraná, Madeira and São Francisco surround a frieze bearing the shields of Brazil’s twenty provinces at the time.",
    source:"https://www.inepac.rj.gov.br/index.php/bens_tombados/detalhar/253",reference:"https://cultura.rj.gov.br/estatua-equestre-de-d-pedro-i/",
    mapPoint:"https://www.openstreetmap.org/way/1190057242",approachSource:"https://www.openstreetmap.org/way/1348989453",
    survey:"INEPAC gives 3.30 m stone, 6.40 m pedestal and 6 m equestrian group. Orientation 344° per OSM. Fauna, smaller figures and heraldry abbreviated. Arrival on a mapped path.",surveySource:"https://www.inepac.rj.gov.br/index.php/bens_tombados/detalhar/253",
    center:[-22.906933925000004,-43.182804475],view:[-22.90677758,-43.1828367],pitch:-0.309,
    model:'carioca',height:15.7,radius:7.971,clearance:0,dimensionsSource:"https://www.inepac.rj.gov.br/index.php/bens_tombados/detalhar/253",
    pose:[[-27.1871,9.6854,-26.0231],[0.0,8.7322,0.0],43]
  },

  'carioca-3896708585':{
    name:"Visconde de Mauá",year:1910,yearEvent:"installed",artist:"Rodolfo Bernardelli",
    type:"monument",material:"Bronze and granite",place:"Praça Mauá, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Barão de Mauá","Irineu Evangelista de Souza","Porto Maravilha"],credits:[
      {id:'rodolfo-bernardelli',name:"Rodolfo Bernardelli",aliases:["Rodolfo Bernadelli"],creator:true,role:"sculptor",source:"https://aenfer.com.br/visconde-de-maua/"}
    ],
    hint:"Look high above the open square between the museums and the port.",
    fact:"Irineu Evangelista de Souza, the Viscount of Mauá, was a leading businessman during Brazil’s imperial period. Rodolfo Bernardelli placed a life-size portrait above the crowds. Ships once brought passengers and goods directly to the busy quays beside this square.",
    source:"https://aenfer.com.br/visconde-de-maua/",reference:"https://www.riotur.rio/o-que-fazer/praca-maua",
    mapPoint:"https://www.openstreetmap.org/node/3896708585",approachSource:"https://www.openstreetmap.org/way/1027480884",
    survey:"Rio de Janeiro Histórica cites 8.5 m monument. AENFER gives roughly 8 m for the column alone. Mantle, fluting, column taper and footing estimated. Arrival on a mapped path.",surveySource:"https://www.riodejaneirohistorica.com.br/publicacoes/7/praca-maua-decada-de-1920",
    center:[-22.8962311,-43.1809267],view:[-22.89608532,-43.18094409],pitch:-0.153,
    model:'carioca',height:8.5,radius:3.282,clearance:0,dimensionsSource:"https://www.riodejaneirohistorica.com.br/publicacoes/7/praca-maua-decada-de-1920",
    pose:[[-6.0658,4.7655,-20.1671],[0.0,4.7791,0.0],41]
  },

  'carioca-1106862352':{
    name:"Mahatma Gandhi",year:1965,yearEvent:"installed",artist:"Sankho Chaudhuri",
    type:"sculpture",material:"Bronze and stone",place:"Praça Mahatma Gandhi, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Mohandas Karamchand Gandhi","Praça do Monroe","India"],credits:[
      {id:'sankho-chaudhuri',name:"Sankho Chaudhuri",aliases:["Sankho Chaudhury","Sankho Chaudhary"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/asset/gandhi-sankho-chaudhuri/NAEOvhdTqsVY_g?hl=pt-br"}
    ],
    hint:"Find the walking figure at the edge of the square beside the sidewalk.",
    fact:"Gandhi has his back to the square that bears his name. Staff in hand, he seems ready to join the people walking by. The Indian government presented Sankho Chaudhuri’s bronze to Brazil.",
    source:"https://artsandculture.google.com/asset/gandhi-sankho-chaudhuri/NAEOvhdTqsVY_g?hl=pt-br",
    mapPoint:"https://www.openstreetmap.org/node/1106862352",approachSource:"https://www.openstreetmap.org/way/95460972",
    survey:"Street-facing orientation follows the CBHA paper. Plinth and walking figure scale approximate. Year from mapped object. Arrival on a mapped path.",surveySource:"https://www.cbha.art.br/coloquios/2012/anais/pdfs/artigo_s6_rosanafreitas.pdf#page=3",
    center:[-22.9122085,-43.1760019],view:[-22.91222948,-43.17603324],pitch:-0.001,
    model:'carioca',estimatedHeight:3.121,radius:1.799,clearance:0,pose:[[-6.9089,2.245,-4.2785],[0.0,1.7409,0.0],41]
  },

  'carioca-9270800761':{
    name:"Lima Barreto",year:2011,yearEvent:"unveiled",artist:"Edgar Duvivier",
    type:"bust",material:"Bronze and stone",place:"Rua do Lavradio, Lapa, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Afonso Henriques de Lima Barreto","literature","Portela"],credits:[
      {id:'edgar-duvivier',name:"Edgar Duvivier",aliases:["Edgard Duvivier"],creator:true,role:"sculptor",source:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1611370"}
    ],
    hint:"Look for a bronze bust opposite number 126 on Rua do Lavradio.",
    fact:"The journalist and novelist Afonso Henriques de Lima Barreto once lived on this street. When Edgar Duvivier’s portrait was unveiled here, musicians from the old guard of the Portela samba school came to play. The bronze alone weighs about sixty kilograms.",
    source:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1611370",
    mapPoint:"https://www.openstreetmap.org/node/9270800761",approachSource:"https://www.openstreetmap.org/way/1349220598",
    survey:"Municipal unveiling on 12 March 2011 takes precedence over OSM year. Bronze about 0.60 m on 1.70 m pedestal. Portrait and lettering interpreted. Arrival on a mapped path.",surveySource:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1611370",
    center:[-22.9113513,-43.1823716],view:[-22.91139375,-43.1823846],pitch:0.056,
    model:'carioca',height:2.3,radius:0.929,clearance:0,dimensionsSource:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1611370",
    pose:[[-3.434,2.2159,4.7868],[0.0,1.2993,0.0],39]
  },

  'carioca-12747984948':{
    name:"Arariboia",year:1973,yearEvent:"unveiled",artist:"Dante Croce",
    type:"monument",material:"Bronze and stone",place:"Praça Arariboia waterfront, Niterói",
    tags:["Brasil","Brazil","Niterói","Araribóia","Baía de Guanabara","Orla Centro","Niteroi"],credits:[
      {id:'dante-croce',name:"Dante Croce",aliases:[],creator:true,role:"sculptor",source:"https://www.academia.edu/37182032/A_terceira_margem_do_rio_mercado_e_sujeitos_na_pintura_de_hist%C3%B3ria_de_Ant%C3%B4nio_Parreiras"}
    ],
    hint:"Find the figure with folded arms looking across the bay near the bicycle station.",
    fact:"Arariboia, the Indigenous leader associated with the founding of Niterói, faces Guanabara Bay again. In April 2025 the city moved Dante Croce’s bronze to this waterfront lookout opposite the post office. An earlier bust had stood in the square since 1914.",
    source:"https://niteroi.rj.gov.br/obra-na-praca-reposiciona-estatua-de-arariboia-para-frente-das-aguas-da-baia-de-guanabara-e-resgata-conexao-historica/",reference:"https://www.osaogoncalo.com.br/geral/154601/arariboia-se-mudou-estatua-no-centro-de-niteroi-e-reposicionada",
    mapPoint:"https://www.openstreetmap.org/node/12747984948",approachSource:"https://www.openstreetmap.org/way/737751211",
    survey:"Current waterfront point after the April 2025 relocation. Bay-facing orientation based on city account. Post-move pedestal and height approximate. Arrival on a mapped path.",surveySource:"https://niteroi.rj.gov.br/prefeitura-de-niteroi-promove-limpeza-da-estatua-de-arariboia-nesta-quinta-feira-15/",
    center:[-22.8947557,-43.1241697],view:[-22.8947494,-43.12422515],pitch:-0.201,
    model:'carioca',estimatedHeight:5.546,radius:2.233,clearance:0,pose:[[-11.9402,3.6911,-7.3868],[0.0,3.087,0.0],41]
  },

  'carioca-5596398741':{
    name:"Pixinguinha",year:1995,yearEvent:"installed",artist:"Otto Dumovich",
    type:"sculpture",material:"Bronze and stone",place:"Travessa do Ouvidor, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Alfredo da Rocha Vianna Filho","Wiskeria Gouveia","choro"],credits:[
      {id:'otto-dumovich',name:"Otto Dumovich",aliases:[],creator:true,role:"sculptor",source:"https://carioquice.insightnet.com.br/homenagem-carinhosa/"}
    ],
    hint:"Look for a saxophone and a broad-brimmed hat in the narrow passage.",
    fact:"The bar here was such a favorite haunt of Alfredo da Rocha Vianna Filho that people called it Pixinguinha’s office. Otto Dumovich’s portrait brings the composer and choro musician back to the lane, saxophone in hand.",
    source:"https://carioquice.insightnet.com.br/homenagem-carinhosa/",
    mapPoint:"https://www.openstreetmap.org/node/5596398741",approachSource:"https://www.openstreetmap.org/way/41690244",
    survey:"Life-size figure. Instrument angle, pose and low footing estimated. Date from mapped point. Arrival on a mapped path.",surveySource:"https://www.riotur.rio/o-que-fazer/pixinguinha",
    center:[-22.9037285,-43.1775262],view:[-22.90376079,-43.17751303],pitch:0.133,
    model:'carioca',estimatedHeight:1.938,radius:0.838,clearance:0,pose:[[2.092,1.5144,4.398],[0.0,1.0915,0.0],39]
  },

  'carioca-9270800759':{
    name:"Machado de Assis",year:1929,yearEvent:"unveiled",artist:"Humberto Cozzo",
    type:"sculpture",material:"Bronze and granite",place:"Petit Trianon garden, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Joaquim Maria Machado de Assis","Academia Brasileira de Letras","ABL","literature"],credits:[
      {id:'humberto-cozzo',name:"Humberto Cozzo",aliases:[],creator:true,role:"sculptor",source:"https://ftp.academia.org.br/noticias/abl-festeja-os-100-anos-do-petit-trianon"}
    ],
    hint:"From the street, look into the garden of the Brazilian Academy of Letters for a seated figure.",
    fact:"A book rests in the hand of the man who helped found the Brazilian Academy of Letters and served as its president. Readers called for a monument to mark the ninetieth anniversary of Machado de Assis’s birth. Humberto Cozzo gave him a permanent seat in the entrance garden.",
    source:"https://ftp.academia.org.br/noticias/abl-festeja-os-100-anos-do-petit-trianon",reference:"https://artsandculture.google.com/asset/machado-de-assis-humberto-cozzo/CwFYDPYVIFvjZA?hl=pt-br",
    mapPoint:"https://www.openstreetmap.org/node/9270800759",
    survey:"Garden between the Petit Trianon and adjacent buildings, viewed from the east. Garden access may be restricted. Base height, chair and book angle approximate. Local approach estimated.",surveySource:"https://monumentos.augustomello.com.br/portfolio/machado-de-assis/",
    center:[-22.9106113,-43.1730388],view:[-22.91063309,-43.17293236],pitch:-0.008,
    model:'carioca',estimatedHeight:3.038,radius:1.632,clearance:0,pose:[[7.0458,2.1347,1.86],[0.0,1.643,0.0],42]
  },

  'carioca-10280256279':{
    name:"Marielle Franco",year:2022,yearEvent:"unveiled",artist:"Edgar Duvivier",
    type:"sculpture",material:"Bronze",place:"Buraco do Lume, Praça Mário Lago, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Câmara Municipal","Instituto Marielle Franco","Buraco do Lume"],credits:[
      {id:'edgar-duvivier',name:"Edgar Duvivier",aliases:["Edgard Duvivier"],creator:true,role:"sculptor",source:"https://vejario.abril.com.br/cidade/estatua-marielle-franco-centro/"}
    ],
    hint:"Find the raised fist above a speaker’s crate near the open-air theater.",
    fact:"Marielle Franco came to this square on Fridays to report back to the people she represented on the city council. Edgar Duvivier even included the crate she used to stand on. The crowdfunded portrait was unveiled on 27 July 2022, the day she would have turned 43.",
    source:"https://vejario.abril.com.br/cidade/estatua-marielle-franco-centro/",reference:"https://rioonwatch.org.br/?p=62249",
    mapPoint:"https://www.openstreetmap.org/node/10280256279",approachSource:"https://www.openstreetmap.org/way/1051777868",
    survey:"Published 1.75 m life-size portrait. Estimate includes the raised hand and box. Northwest opening in mapped square away from theater. Approach position estimated within a mapped area.",surveySource:"https://veja.abril.com.br/brasil/marielle-franco-ganha-estatua-no-centro-do-rio-de-janeiro/",
    center:[-22.9061073,-43.1763566],view:[-22.90607956,-43.1764099],pitch:0.06,
    model:'carioca',estimatedHeight:2.304,radius:1.191,clearance:0,pose:[[-4.163,1.8571,-3.4617],[0.0,1.399,0.0],40]
  },

  'carioca-11668350677':{
    name:"Mercedes Baptista",year:2016,yearEvent:"unveiled",artist:"Mario Pitanguy",
    type:"sculpture",material:"Bronze and stone",place:"Largo de São Francisco da Prainha, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Pequena África","Theatro Municipal","ballet"],credits:[
      {id:'mario-pitanguy',name:"Mario Pitanguy",aliases:["Mário Pitanguy"],creator:true,role:"sculptor",source:"https://www.ateliermariopitanguy.com.br/"}
    ],
    hint:"Look for the dancer above the cobblestones in Largo da Prainha.",
    fact:"Mercedes Baptista was the first Black ballerina in the corps de ballet of Rio’s Theatro Municipal. She went on to pioneer Afro-Brazilian dance. Mario Pitanguy’s bronze places her in the heart of the port district known as Pequena África.",
    source:"https://www.ateliermariopitanguy.com.br/",reference:"https://www.esculturaurbanaaragon.com.es/obra/4627/mercedes-baptista",
    mapPoint:"https://www.openstreetmap.org/node/11668350677",approachSource:"https://www.openstreetmap.org/way/119667426",
    survey:"Artist gives 3.20 m. Escultura Urbana Aragón explicitly includes the base. Dress, stance and relative plinth height estimated. Arrival on a mapped path.",surveySource:"https://www.esculturaurbanaaragon.com.es/obra/4627/mercedes-baptista",
    center:[-22.897647,-43.1840549],view:[-22.89768822,-43.18409053],pitch:-0.033,
    model:'carioca',height:3.2,radius:1.251,clearance:0,dimensionsSource:"https://www.esculturaurbanaaragon.com.es/obra/4627/mercedes-baptista",
    pose:[[-4.6135,2.187,6.4853],[0.0,1.8444,0.0],40]
  },

  'carioca-557558222':{
    name:"Dorival Caymmi",year:2008,yearEvent:"unveiled",artist:"Otto Dumovich",
    type:"sculpture",material:"Bronze",place:"Posto 6, Copacabana, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Posto Seis","Copacabana","música"],credits:[
      {id:'otto-dumovich',name:"Otto Dumovich",aliases:[],creator:true,role:"sculptor",source:"https://www.jb.com.br/rio/noticias/2008/12/11/obra-social-reforma-colonia-de-pescadores-de-copacabana.html"},
      {id:'evandro-teixeira',name:"Evandro Teixeira",aliases:[],creator:false,role:"photographer of the source portrait",source:"https://www.riotur.rio/o-que-fazer/dorival-caymmi"}
    ],
    hint:"Near the fishing colony at Posto 6, look for a man waving with a guitar case in his other hand.",
    fact:"Otto Dumovich caught Dorival Caymmi in mid-stride, just as photographer Evandro Teixeira had done on this stretch of beach. The fishing colony nearby makes the spot especially fitting. The lives of fishers ran through many of the Bahian songwriter’s compositions.",
    source:"https://www.riotur.rio/o-que-fazer/dorival-caymmi",reference:"https://www.jb.com.br/rio/noticias/2009/04/24/amp/estatua-de-caymmi-conquista-cariocas.html",
    mapPoint:"https://www.openstreetmap.org/node/557558222",approachSource:"https://www.openstreetmap.org/way/42292908",
    survey:"Jornal do Brasil gives 1.80 m, about 300 kg. Right hand carries the case, left waves. Case outline and stance interpreted. Arrival on a mapped path.",surveySource:"https://www.jb.com.br/rio/noticias/2008/12/11/obra-social-reforma-colonia-de-pescadores-de-copacabana.html",
    center:[-22.9857789,-43.188684],view:[-22.98579776,-43.1887282],pitch:0.122,
    model:'carioca',height:1.8,radius:1.098,clearance:0,dimensionsSource:"https://www.jb.com.br/rio/noticias/2008/12/11/obra-social-reforma-colonia-de-pescadores-de-copacabana.html",
    pose:[[-3.9566,1.5562,2.6293],[0.0,1.0731,0.0],38]
  },

  'carioca-1307380772':{
    name:"Carlos Drummond de Andrade",year:2002,yearEvent:"unveiled",artist:"Leo Santana",
    type:"sculpture",material:"Bronze and stone",place:"Avenida Atlântica, Copacabana, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Drummond","poetry","Copacabana"],credits:[
      {id:'leo-santana',name:"Leo Santana",aliases:["Léo Santana"],creator:true,role:"sculptor",source:"https://arte.folha.uol.com.br/ilustrada/2017/drummond/estatua-do-rio/"}
    ],
    hint:"Look for the poet sitting with his back to the ocean on a long bench.",
    fact:"Leo Santana gave Carlos Drummond de Andrade a book, crossed legs and a pair of delicate spectacles. The glasses have needed replacing more than once. A line from his poem Mas Viveremos is inscribed on the stone bench, where there is room to sit beside him.",
    source:"https://conservacao.prefeitura.rio/noticias/estatua-de-carlos-drummond-de-andrade-e-revitalizada-em-copacabana/",reference:"https://www.riotur.rio/o-que-fazer/carlos-drummond-de-andrade",
    mapPoint:"https://www.openstreetmap.org/node/1307380772",approachSource:"https://www.openstreetmap.org/way/42292908",
    survey:"Bench and seated height approximate. Inland-facing pose and right leg crossed over left after the source photograph described by Folha. Inscription represented in outline. Arrival on a mapped path.",surveySource:"https://arte.folha.uol.com.br/ilustrada/2017/drummond/estatua-do-rio/",
    center:[-22.984373,-43.18917],view:[-22.98434152,-43.18919034],pitch:0.198,
    model:'carioca',estimatedHeight:1.373,radius:1.691,clearance:0,pose:[[-3.0447,1.4294,-1.7219],[0.0,0.739,0.0],39]
  },

  'carioca-4226867597':{
    name:"Tom Jobim",year:2014,yearEvent:"unveiled",artist:"Christina Motta",
    type:"sculpture",material:"Bronze",place:"Arpoador, Ipanema, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Antônio Carlos Jobim","Bossa nova","Ipanema"],credits:[
      {id:'christina-motta',name:"Christina Motta",aliases:["Cristina Motta"],creator:true,role:"sculptor",source:"https://www.riotur.rio/o-que-fazer/tom-jobim"}
    ],
    hint:"Near the rocks of Arpoador, look for a guitar neck resting against a shoulder.",
    fact:"Christina Motta imagined Antônio Carlos Jobim as he looked in the 1960s, out for a walk with his guitar. She set him on the Ipanema promenade near the rocks where he used to fish. The statue was unveiled twenty years to the day after his death.",
    source:"https://www.riotur.rio/o-que-fazer/tom-jobim",reference:"https://m.folha.uol.com.br/ilustrada/2014/12/1559218-estatua-de-tom-jobim-e-inaugurada-em-ipanema.shtml",
    mapPoint:"https://www.openstreetmap.org/node/4226867597",approachSource:"https://www.openstreetmap.org/way/962063464",
    survey:"Life-size figure. Total with guitar neck and the instrument angles approximate. Scale and clothing interpreted from beach photographs. Arrival on a mapped path.",surveySource:"https://riotur.rio/wp-content/uploads/2022/11/Bossa-Nova_RIO.pdf#page=5",
    center:[-22.9879603,-43.1944764],view:[-22.98798179,-43.19444123],pitch:0.132,
    model:'carioca',estimatedHeight:1.958,radius:0.931,clearance:0,pose:[[3.7819,1.5762,2.9318],[0.0,1.1747,0.0],40]
  },

  'carioca-331385780':{
    name:"Princesa Isabel",year:2003,yearEvent:"unveiled",artist:"Edgar Duvivier",
    type:"monument",material:"Bronze on stone",place:"Avenida Princesa Isabel, Copacabana, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Lei Áurea","Abolição","Copacabana"],credits:[
      {id:'edgar-duvivier',name:"Edgar Duvivier",aliases:["Edgard Duvivier"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/asset/princesa-isabel-edgar-duvivier/nAEN8WDkxFRCZw?hl=pt-BR"}
    ],
    hint:"From the sidewalk, look across to the long bronze dress on the avenue’s median.",
    fact:"Princess Isabel signed the law abolishing slavery in Brazil on 13 May 1888. Exactly 115 years later, the city unveiled Edgar Duvivier’s portrait on the avenue named for her. The wide folds of her gown are part of a bronze casting weighing about 400 kilograms.",
    source:"https://artsandculture.google.com/asset/princesa-isabel-edgar-duvivier/nAEN8WDkxFRCZw?hl=pt-BR",reference:"https://prefeitura.rio/cidade/monumentos-da-cidade-homenageiam-dia-da-abolicao-da-escravidao-e-celebram-respeito-aos-pretos-velhos/",
    mapPoint:"https://www.openstreetmap.org/node/331385780",approachSource:"https://www.openstreetmap.org/way/1308350821",
    survey:"Agência Brasil reports 2.50 m bronze and 1 m pedestal. Footway overlooking the central median. Arms and dress inferred from public images. Arrival on a mapped path.",surveySource:"https://memoria.ebc.com.br/agenciabrasil//noticia/2003-05-13/rio-homenageia-pricesa-isabel-com-estatua-em-copacabana",
    center:[-22.9649171,-43.1735562],view:[-22.96484111,-43.17362971],pitch:-0.015,
    model:'carioca',height:3.5,radius:1.727,clearance:0,dimensionsSource:"https://memoria.ebc.com.br/agenciabrasil//noticia/2003-05-13/rio-homenageia-pricesa-isabel-com-estatua-em-copacabana",
    pose:[[-6.4431,2.152,5.794],[0.0,1.9056,0.0],41]
  },

  'carioca-9733722688':{
    name:"Ayrton Senna",year:2019,yearEvent:"installed",artist:"Mario Pitanguy · Anderson Pereira",
    type:"sculpture",material:"Bronze and concrete",place:"Copacabana promenade, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Ayrton Senna da Silva","Formula 1","Copacabana"],credits:[
      {id:'mario-pitanguy',name:"Mario Pitanguy",aliases:["Mário Pitanguy"],creator:true,role:"sculptor",source:"https://blogs.oglobo.globo.com/ancelmo/post/copacabana-ganha-monumento-em-homenagem-ayrton-senna.html"},
      {id:'anderson-pereira',name:"Anderson Pereira",aliases:[],creator:true,role:"podium designer",source:"https://blogs.oglobo.globo.com/ancelmo/post/copacabana-ganha-monumento-em-homenagem-ayrton-senna.html"}
    ],
    hint:"Find the racing suit and victory podium on the Copacabana promenade.",
    fact:"A Brazilian flag hangs from the hand of the three-time Formula One world champion. Mario Pitanguy and engineer Anderson Pereira brought the victory ceremony to street level. The lower steps of Senna’s podium leave a place for people to stand on either side of him.",
    source:"https://blogs.oglobo.globo.com/ancelmo/post/copacabana-ganha-monumento-em-homenagem-ayrton-senna.html",reference:"https://ge.globo.com/motor/formula-1/noticia/copacabana-ganha-estatua-de-ayrton-senna-as-vesperas-do-reveillon.ghtml",
    mapPoint:"https://www.openstreetmap.org/node/9733722688",approachSource:"https://www.openstreetmap.org/way/42292908",
    survey:"O Globo gives 1.76 m bronze and 0.80 m podium. Raised flag extends beyond the nominal figure height. Side steps and flag folds approximate. Arrival on a mapped path.",surveySource:"https://blogs.oglobo.globo.com/ancelmo/post/copacabana-ganha-monumento-em-homenagem-ayrton-senna.html",
    center:[-22.9681627,-43.1788818],view:[-22.96812473,-43.17892004],pitch:0.047,
    model:'carioca',height:2.56,radius:1.697,clearance:0,dimensionsSource:"https://blogs.oglobo.globo.com/ancelmo/post/copacabana-ganha-monumento-em-homenagem-ayrton-senna.html",
    pose:[[-2.7574,2.0116,-5.6949],[0.0,1.5109,0.0],42]
  },

  'carioca-9740292576':{
    name:"Clarice Lispector and Ulisses",year:2016,yearEvent:"unveiled",artist:"Edgar Duvivier",
    type:"sculpture",material:"Bronze and stone",place:"Caminho dos Pescadores, Leme, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Ulisses","Leme","literature","Clarice Lispector"],credits:[
      {id:'edgar-duvivier',name:"Edgar Duvivier",aliases:["Edgard Duvivier"],creator:true,role:"sculptor",source:"https://copacabana.com/eventos/inauguracao-clarice"}
    ],
    hint:"Look for a seated reader and her dog by the low wall at Leme.",
    fact:"Clarice Lispector lived in Leme for twelve years. She would read by the sea near Posto 1 with her dog Ulisses. Edgar Duvivier brought both figures back to this spot, the writer with her book and her companion close at hand.",
    source:"https://www.riotur.rio/o-que-fazer/clarice-lispector",reference:"https://commons.wikimedia.org/wiki/File%3AEstatuaClarice.jpg",
    mapPoint:"https://www.openstreetmap.org/node/9740292576",approachSource:"https://www.openstreetmap.org/way/274462529",
    survey:"Life-size composition. Seated height, local wall curvature, dog pose and reading material interpreted. Arrival on a mapped path.",surveySource:"https://copacabana.com/eventos/inauguracao-clarice",
    center:[-22.9629394,-43.1645216],view:[-22.96294544,-43.16449083],pitch:0.257,
    model:'carioca',estimatedHeight:1.394,radius:1.553,clearance:0,pose:[[2.9013,1.3958,2.1206],[0.0,0.7842,0.0],39]
  },

  'carioca-10205645444':{
    name:"Ibrahim Sued",year:2004,yearEvent:"created",artist:"Marcos André Salles",
    type:"sculpture",material:"Bronze",place:"Copacabana Palace frontage, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","O Globo","Copacabana Palace","journalism"],credits:[
      {id:'marcos-andre-salles',name:"Marcos André Salles",aliases:["Marcos André"],creator:true,role:"sculptor",source:"https://tyba.com.br/br/registro/cd380_068.JPG/-Detalhe-de-estatua-em-homenagem-a-Ibrahim-Sued-2004-em-frente-ao-Hotel-Copacabana-Palace----Rio-de-Janeiro---Rio-de-Janeiro-RJ---Brasil"}
    ],
    hint:"Look for a man in a suit holding a newspaper near the Copacabana Palace.",
    fact:"For decades, columnist Ibrahim Sued chronicled society life for O Globo. His original bronze portrait carried a copy of the paper. When the statue returned from restoration before the replacement bronze newspaper was ready, a city official promised to supply him with a real one every day.",
    source:"https://artsandculture.google.com/asset/ibrahim-sued-marcos-andr%C3%A9/kwEUAmlDAGim4A?hl=pt-br",reference:"https://commons.wikimedia.org/wiki/File%3AEst%C3%A1tua_Ibrahim_Sued_na_entrada_do_Copacabana_Palace%2C_no_Rio_de_Janeiro.jpg",
    mapPoint:"https://www.openstreetmap.org/node/10205645444",approachSource:"https://www.openstreetmap.org/way/966307860",
    survey:"Conservação Rio catalog date 2004, after the 2003 gift. Clothing, newspaper and footing heights approximate. Arrival on a mapped path.",surveySource:"https://blogs.oglobo.globo.com/ancelmo/post/estatua-do-jornalista-ibrahim-sued-volta-restaurada-e-com-jornal-na-mao-para-frente-do-copacabana-palace.html",
    center:[-22.9673757,-43.1786725],view:[-22.96735063,-43.17869906],pitch:0.136,
    model:'carioca',estimatedHeight:1.941,radius:0.91,clearance:0,pose:[[-2.4774,1.5015,-4.5156],[0.0,1.029,0.0],39]
  },

  'carioca-1072120928':{
    name:"Chafariz do Monroe",artist:"Louis Sauvageau",
    type:"fountain",material:"Cast iron and granite",place:"Praça Mahatma Gandhi, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Chafariz Monumental","Palácio Monroe","Praça Mahatma Gandhi"],credits:[
      {id:'louis-sauvageau',name:"Louis Sauvageau",aliases:[],creator:true,role:"sculptor",source:"https://www.ipatrimonio.org/?p=20759"}
    ],
    hint:"Follow the line of bowls upward from the wide circular pool in Praça Mahatma Gandhi.",
    fact:"The fountain takes its nickname from the vanished Palácio Monroe. The imperial government bought the fountain in 1878. Four small figures carry the high bowl, each representing a continent in the nineteenth-century design. Water could then spill from bowl to bowl into the stone basin.",
    source:"https://www.ipatrimonio.org/?p=20759",reference:"https://www.ipatrimonio.org/?p=20759",
    mapPoint:"https://www.openstreetmap.org/way/1072120928",approachSource:"https://www.openstreetmap.org/way/95460968",
    survey:"National Library reports 10 m. Circular pool diameter about 33 m from mapped perimeter. Static basin and stylized supports after the listed heritage description. No claim of active operation. Arrival on a mapped path.",surveySource:"https://brasilianafotografica.bn.gov.br/?p=6248",
    center:[-22.91242787368421,-43.17546207894737],view:[-22.91255717,-43.17558378],pitch:-0.162,
    model:'carioca',height:10,radius:16.714,clearance:0,dimensionsSource:"https://brasilianafotografica.bn.gov.br/?p=6248",
    pose:[[-17.9371,5.4631,27.2091],[0.0,3.5578,0.0],44]
  },

  'carioca-677594843':{
    name:"Lampadário Monumental da Lapa",year:1906,yearEvent:"inaugurated",artist:"Rodolfo Bernardelli · Kobler e Cia.",
    type:"monument",material:"Bronze and granite",place:"Largo da Lapa, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Lampião do Largo da Lapa","Mem de Sá","Lapa"],credits:[
      {id:'rodolfo-bernardelli',name:"Rodolfo Bernardelli",aliases:["Rodolfo Bernadelli"],creator:true,role:"sculptor",source:"https://www.academia.edu/11576391/Rodolfo_Bernardelli_e_a_reforma_urbana_de_Pereira_Passos"},
      {id:'kobler-e-cia',name:"Kobler e Cia.",aliases:["Fundição Brasileira de Ferro e Bronze Kobler e Cia."],creator:true,role:"foundry",source:"https://www.brasildigno.com.br/ir/lampiao-do-largo-da-lapa/"}
    ],
    hint:"Find the tall streetlight crowned by open rings of bronze.",
    fact:"Count the lights on two levels. Six hang from a bronze ring and four more project from the upper part of the column. Rodolfo Bernardelli filled the streetlight with maritime imagery, from dolphins and sailing ships to the armillary sphere high above Largo da Lapa.",
    source:"https://portal.iphan.gov.br/uploads/atas/ata_da_84_reuniao_conselho_consultivo.pdf#page=54",reference:"https://www.academia.edu/11576391/Rodolfo_Bernardelli_e_a_reforma_urbana_de_Pereira_Passos",
    mapPoint:"https://www.openstreetmap.org/node/677594843",approachSource:"https://www.openstreetmap.org/way/1051558837",
    survey:"IPHAN cites about 15 m, octagonal steps and two sets of six and four pendant lamps. Fine decoration and lamp shapes interpreted. Use 1906 per IPHAN. Arrival on a mapped path.",surveySource:"https://portal.iphan.gov.br/uploads/atas/ata_da_84_reuniao_conselho_consultivo.pdf#page=54",
    center:[-22.9142406,-43.1780405],view:[-22.914271,-43.1781196],pitch:-0.58,
    model:'carioca',height:15,radius:3.706,clearance:0,dimensionsSource:"https://portal.iphan.gov.br/uploads/atas/ata_da_84_reuniao_conselho_consultivo.pdf#page=54",
    pose:[[-27.5915,10.3693,16.3379],[0.0,8.9419,0.0],44]
  },

  'carioca-368659554':{
    name:"Chafariz dos Jacarés",year:1783,yearEvent:"built",artist:"Mestre Valentim",
    type:"fountain",material:"Bronze and stone",place:"Passeio Público, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Fonte dos Amores","Mestre Valentim","Passeio Público"],credits:[
      {id:'mestre-valentim',name:"Mestre Valentim",aliases:["Valentim da Fonseca e Silva"],creator:true,role:"designer and sculptor",source:"https://www0.rio.rj.gov.br/patrimonio/imagens/projetos/projeto_fontes_chafarizes/fichas_fontes.pdf#page=5"}
    ],
    hint:"Look low against the stonework for two bronze caimans with open jaws.",
    fact:"The Fountain of Love has unexpected guardians. Mestre Valentim designed a pair of caimans for the end of the Passeio Público, a garden that once looked out over the sea. Their bronze was cast at the Casa do Trem, a military storehouse that now forms part of the National Historical Museum.",
    source:"https://www0.rio.rj.gov.br/patrimonio/imagens/projetos/projeto_fontes_chafarizes/fichas_fontes.pdf#page=5",reference:"https://www.riocidademaravilhosa.com.br/oquefazer/parquesflorestas/passeiopublico/",
    mapPoint:"https://www.openstreetmap.org/way/368659554",approachSource:"https://www.openstreetmap.org/way/1072002259",
    survey:"Municipal record lists fountain as inactive. Plan and bearing follow mapped fountain way. Stone elevation, entangled tails and animal lengths estimated. Park access follows garden hours. Arrival on a mapped path.",surveySource:"https://www0.rio.rj.gov.br/patrimonio/imagens/projetos/projeto_fontes_chafarizes/fichas_fontes.pdf#page=5",
    center:[-22.91379088,-43.17596614],view:[-22.91375569,-43.17605595],pitch:-0.029,
    model:'carioca',estimatedHeight:4.125,radius:5.586,clearance:4.43,pose:[[-9.3055,3.8472,-6.6115],[0.0,2.1287,0.0],40]
  },

  'carioca-2100402868':{
    name:"Chacrinha",year:2010,yearEvent:"unveiled",artist:"Ique",
    type:"sculpture",material:"Bronze",place:"Rua General Garzon, Jardim Botânico, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Abelardo Barbosa","Velho Guerreiro","television"],credits:[
      {id:'ique',name:"Ique",aliases:[],creator:true,role:"sculptor",source:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1279290"}
    ],
    hint:"Look for a TV host with a microphone and a fish near the former Teatro Fênix.",
    fact:"A codfish, a microphone and a horn all belong in Ique’s portrait of Abelardo Barbosa, better known as Chacrinha. On television he used that horn to send contestants offstage. He recorded his shows at the nearby Teatro Fênix.",
    source:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1279290",reference:"https://prefeitura.rio/conservacao/microfone-da-estatua-do-apresentador-chacrinha-e-recolocado-no-jardim-botanico/",
    mapPoint:"https://www.openstreetmap.org/node/2100402868",
    survey:"City gives approximately 1.90 m. Westward approach along the verge of Rua General Garzon, clear of the drainage channel. Props, costume and footing interpreted. Local approach estimated.",surveySource:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1279290",
    center:[-22.9670606,-43.2182631],view:[-22.96706153,-43.21830558],pitch:0.133,
    model:'carioca',height:1.9,radius:0.973,clearance:0,dimensionsSource:"https://www.pcrj.rj.gov.br/web/guest/exibeconteudo?id=1279290",
    pose:[[-4.7164,1.713,-0.7175],[0.0,1.1465,0.0],38]
  },

  'carioca-332517973':{
    name:"Almirante Barroso",year:1909,yearEvent:"unveiled",artist:"José Otávio Corrêa Lima",
    type:"monument",material:"Bronze and granite",place:"Praça Paris, Glória, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Barão do Amazonas","Batalha do Riachuelo","Glória"],credits:[
      {id:'jose-otavio-correa-lima',name:"José Otávio Corrêa Lima",aliases:["Correia Lima","Corrêa Lima"],creator:true,role:"sculptor",source:"https://repositorio.ufjf.br/server/api/core/bitstreams/5911d536-25d8-4604-90b2-b8ea3f88374e/content#page=167"}
    ],
    hint:"Find the admiral raising his hat above a round granite column.",
    fact:"The figure at the top commanded Brazil’s fleet at the Battle of Riachuelo in 1865. At the foot of the column, Corrêa Lima made room for other names. Look for the names of the ships that fought in the battle and the portraits of men who died there.",
    source:"https://www.riodejaneirohistorica.com.br/publicacoes/68/monumento-almirante-barroso-1914",
    mapPoint:"https://www.openstreetmap.org/node/332517973",approachSource:"https://www.openstreetmap.org/way/30657857",
    survey:"Four-meter catalog height treated as bronze figure. Overall height of column and octagonal assembly estimated. Relief, winged figures and inscriptions abbreviated. Arrival on a mapped path.",surveySource:"https://repositorio.ufjf.br/server/api/core/bitstreams/5911d536-25d8-4604-90b2-b8ea3f88374e/content#page=167",
    center:[-22.9185252,-43.1759151],view:[-22.91865275,-43.1758945],pitch:-0.305,
    model:'carioca',estimatedHeight:13.12,radius:4.928,clearance:0,pose:[[-9.4822,8.5054,29.7243],[0.0,7.5108,0.0],42]
  },

  'carioca-1189899012':{
    name:"Monumento ao Descobrimento do Brasil",year:1900,yearEvent:"unveiled",artist:"Rodolfo Bernardelli",
    type:"monument",material:"Bronze and granite",place:"Glória, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Pedro Álvares Cabral","Frei Henrique de Coimbra","Pero Vaz de Caminha","Glória"],credits:[
      {id:'rodolfo-bernardelli',name:"Rodolfo Bernardelli",aliases:["Rodolfo Bernadelli"],creator:true,role:"sculptor",source:"https://www.unirio.br/cchs/ppgh/producao-academica/dissertacoes-de-mestrado-e-egressos-pasta/arquivos/Dissertacao_Brunca_Coelho_Moreno_Senhora_PPGH_UNIRIO.pdf#page=22"}
    ],
    hint:"Find three figures looking out from a six-sided stone base.",
    fact:"Rodolfo Bernardelli’s group marks four centuries since the Portuguese fleet reached Brazil in 1500. Beside Pedro Álvares Cabral stand the expedition’s chaplain, Frei Henrique de Coimbra, and the scribe Pero Vaz de Caminha. On Caminha’s side of the base is an excerpt from his own account of the voyage.",
    source:"https://www.unirio.br/cchs/ppgh/producao-academica/dissertacoes-de-mestrado-e-egressos-pasta/arquivos/Dissertacao_Brunca_Coelho_Moreno_Senhora_PPGH_UNIRIO.pdf#page=22",reference:"https://conhecimento.fgv.br/sites/default/files/2022-08/publicacoes/minha_patria_e_minha_lingua.pdf#page=96",
    mapPoint:"https://www.openstreetmap.org/way/1189899012",approachSource:"https://www.openstreetmap.org/way/1189899019",
    survey:"Hexagonal outline follows site way. Contemporary description gives 4 m stone base. Figure heights, banner extent, gesture and inscriptions interpreted. Arrival on a mapped path.",surveySource:"https://www.gutenberg.org/files/61554/61554-h/61554-h.htm",
    center:[-22.919924033333334,-43.17591831666666],view:[-22.92003123,-43.17588372],pitch:-0.209,
    model:'carioca',estimatedHeight:9.34,radius:5.887,clearance:0,pose:[[15.7536,6.5679,18.7029],[0.0,4.9705,0.0],43]
  },

  'carioca-1189899030':{
    name:"São Sebastião",year:1965,yearEvent:"unveiled",artist:"Dante Croce · Curzio Zani · Arnaldo Valilo",
    type:"monument",material:"Sculpted mortar and granite",place:"Praça Luís de Camões, Glória, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","São Sebastião","Saint Sebastian","Glória","Curzio Zani"],credits:[
      {id:'dante-croce',name:"Dante Croce",aliases:[],creator:true,role:"sculptor",source:"https://riomemorias.com.br/pt/memoria/monumento-a-sao-sebastiao-praca-luis-de-camoes-gloria"},
      {id:'curzio-zani',name:"Curzio Zani",aliases:[],creator:true,role:"sculptor",source:"https://riomemorias.com.br/pt/memoria/monumento-a-sao-sebastiao-praca-luis-de-camoes-gloria"},
      {id:'arnaldo-valilo',name:"Arnaldo Valilo",aliases:[],creator:true,role:"sculptor",source:"https://riomemorias.com.br/pt/memoria/monumento-a-sao-sebastiao-praca-luis-de-camoes-gloria"}
    ],
    hint:"Look for the raised arms of Saint Sebastian above the granite base.",
    fact:"Rio honored its patron saint here in 1965, four hundred years after the city’s founding. The sculptors modeled Sebastian against a tree trunk, his wrists bound above his head. The granite beneath him came from a quarry in Rio’s Alto da Boa Vista neighborhood.",
    source:"https://riomemorias.com.br/pt/memoria/monumento-a-sao-sebastiao-praca-luis-de-camoes-gloria",reference:"https://www.rio.rj.gov.br/web/guest/exibeconteudo?id=2486701",
    mapPoint:"https://www.openstreetmap.org/way/1189899030",approachSource:"https://www.openstreetmap.org/way/1189906623",
    survey:"Conflicting accounts. Rio Memórias reports 7 m statue, city maintenance reports 13 m. Interpretive 7 m figure on roughly 6 m base. Plinth direction from mapped way. Verify overall scale in situ. Arrival on a mapped path.",surveySource:"https://prefeitura.rio/cidade/estatua-de-sao-sebastiao-sera-restaurada-para-as-festividades-do-padroeiro-da-cidade/",
    center:[-22.921812128571425,-43.174036928571425],view:[-22.9217449,-43.1739495],pitch:-0.421,
    model:'carioca',estimatedHeight:13.1,radius:6.91,clearance:0,pose:[[25.6949,7.8344,-17.5374],[0.0,7.502,0.0],42]
  },

  'carioca-1106862397':{
    name:"Amicitia",year:1931,yearEvent:"first unveiled",artist:"Charles Keck",
    type:"monument",material:"Bronze and granite",place:"Praça Quatro de Julho, Rio de Janeiro",
    tags:["Brasil","Brazil","Rio de Janeiro","Amizade entre os Povos","Estátua da Amizade","Friendship","Praça Quatro de Julho"],credits:[
      {id:'charles-keck',name:"Charles Keck",aliases:[],creator:true,role:"sculptor",source:"https://brasilianafotografica.bn.gov.br/?p=8553"},
      {id:'henry-bonnard-bronze-company',name:"Henry Bonnard Bronze Company",aliases:["Henry Bonnard"],creator:false,role:"foundry",source:"https://brasilianafotografica.bn.gov.br/?p=8553"}
    ],
    hint:"Look across the square opposite the US consulate for a woman holding two flags.",
    fact:"Charles Keck gave Friendship a laurel branch in one hand and the flags of Brazil and the United States in the other. Cast in New York, the bronze was first unveiled near Santa Luzia Church on 4 July 1931. It came to this square eleven years later on a much taller pedestal.",
    source:"https://brasilianafotografica.bn.gov.br/?p=8553",
    mapPoint:"https://www.openstreetmap.org/node/1106862397",approachSource:"https://www.openstreetmap.org/way/1059594612",
    survey:"National Library gives a little over 4 m for the bronze. Modern placement after 1942 relocation, replacing the earlier pedestal. Base proportions and drapery estimated. Arrival on a mapped path.",surveySource:"https://brasilianafotografica.bn.gov.br/?p=8553",
    center:[-22.9119738,-43.173507],view:[-22.912024,-43.1737045],pitch:-0.152,
    model:'carioca',estimatedHeight:9.64,radius:3.412,clearance:0,pose:[[-21.9341,4.2437,7.8268],[0.0,5.6138,0.0],40]
  },
};
