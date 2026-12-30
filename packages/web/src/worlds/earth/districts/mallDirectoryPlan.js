import {valleyExtent,coverDepth,portalWidth} from './valleyExtent.js';
import {t,locale} from '../../../i18n.js';
import {fold} from './search.js';

// Directory data never enters the basement renderer. Only the public
// approach is a travel target, including when launching from the title map.
export function directoryDestination(directory){
  const {city,name,aliases,approach,shops}=directory;
  const key=fold([city,name,...aliases,'mall shopping malls centro comercial',...shops.map(s=>s[1]),...(directory.listings||[]).flatMap(l=>[l.label,...l.names])].join(' '));
  const item={name,key,category:'Malls',loc:approach,resume:true,view:false,directory};
  // Face the Forest Avenue door from the same sidewalk as the authored search route.
  if(directory.id==='valley'&&Array.isArray(directory.entry)){
    const south=approach[0]-directory.entry[0];
    const east=(directory.entry[1]-approach[1])*Math.cos(approach[0]*Math.PI/180);
    if(Number.isFinite(east)&&Number.isFinite(south)&&(east||south))item.yaw=Math.atan2(east,south);
  }
  return item;
}

// Directory stories describe documented installations, including past ones.
// They never create walkable rooms or award a visit to an unmodeled shop.
function valleyStory(shop){
  switch(shop?.[1]??''){
    // https://sanjosespotlight.com/inside-valley-fairs-glitzy-1-1b-expansion-fine-dining-fire-fountains-and-a-digital-district/
    // https://www.domosdesign.com/en/westfield-valley-fair-santa-clara-california/
    // https://www.empiresevenstudios.com/video-e7s-artgallery-siliconvalley-sj
    case "":return t("mall.valleyStory.plaza","In 2020, TRAV painted a mural above the outdoor dining district. The artist used the changing landscape of technology to tell a story about both cities that share Valley Fair, San José and Santa Clara. Below, flames rose from the plaza fountains. Inside, Domos and A.S.T. supplied more than 37,000 square meters of flooring and mosaics. Juan Carlos Araujo painted another mural at Valley Fair called Exit.");
    // https://stores.warbyparker.com/ca/santa-clara/2855-stevens-creek-blvd
    case "Warby Parker":return t("mall.valleyStory.hersey","Glasses and books share the walls with clues to the local landscape. California artist Wyatt Hersey drew the illustrations for this Valley Fair shop.");
    // https://www.sfchronicle.com/food/southbay/article/asia-live-opens-westfield-22289808.php
    case "AsiaLive":return t("mall.valleyStory.porcelain","What looks like a scene on blue and white Ming porcelain is a portrait of Silicon Valley. The mural at Asia Live includes Apple Park and Nvidia’s headquarters. Even the black tiles in the bar echo the shapes of microchips.");
    // https://www.modernluxury.com/cartier-new-boutique-valley-fair-san-jose/
    case "Cartier":return t("mall.valleyStory.rose","François Mascarello gave the Cartier panther a local habitat. In his painting for the boutique, the cat walks among the roses of San José’s Municipal Rose Garden.");
    // https://retaildesignblog.net/2021/01/28/gentle-monster-flagship-store/
    case "Gentle Monster":return t("mall.valleyStory.memories","The woman on a bench in the original Valley Fair installation was a life-size robot. Wires showed through her waist. Designer Wonho Moon built the scene around memories of her childhood.");
    // https://9to5mac.com/2020/10/23/apple-store-valley-fair-santa-clara-retail-opening-photos/
    case "Apple Store":return t("mall.valleyStory.stone","At the store that opened in 2020, the stone walls curve inward at the corners. Glass doors slide apart across two stories, and the roof stretches out over the trees like a porch.");
    // https://sf.eater.com/2016/5/10/11651558/din-tai-fung-open-santa-clara
    case "Din Tai Fung":return t("mall.valleyStory.dumplings","In May 2016, the Bay Area’s first Din Tai Fung opened here. On opening day, a line for soup dumplings was already forming around ten in the morning, even with 200 seats inside.");
    // https://www.eataly.com/restaurants/silicon-valley/silicon-valley-wine-shop.html
    case "Eataly Wine Shop":return t("mall.valleyStory.regions","The shelves at Eataly Vino trace a journey through all twenty regions of Italy, from Alpine vineyards in Alto Adige to the slopes of Sicily.");
    // https://www.spacearchitects.com/projects-1/aesop-valley-fair
    case "Aesop":return t("mall.valleyStory.aesop","The doorway is oversized, but the triangle inside does the directing. The architects used its shape to lead the eye toward a wall of bottles.");
    // https://i-in.jp/projects/bbcsd/index.html
    case "Blue Bottle Coffee":return t("mall.valleyStory.blue-bottle-coffee","The slats in the blue canopy break the daylight into stripes. I IN designed this first Blue Bottle kiosk as a kit of parts the builders could assemble quickly at Valley Fair.");
    // https://theimpression.com/loewe-opens-san-jose-store/
    case "Loewe":return t("mall.valleyStory.loewe","Ceramics covered the walls and shared the room with glass. When Loewe opened here, it paired work by Japanese glass artist Maki Imoto with ceramics by South African artist Madoda Fani.");
    // https://hauteliving.com/2023/11/new-fendi-santa-clara-boutique/739338/
    case "Fendi":return t("mall.valleyStory.fendi","The marble arches borrow their rhythm from Rome. Fendi brought a little of its headquarters, the Palazzo della Civiltà Italiana, to Santa Clara in veined Arabescato Vagli stone.");
    // https://www.trainorconstruction.com/projects/louis-vuitton-valley-fair
    case "Louis Vuitton":return t("mall.valleyStory.louis-vuitton","The remodel gave this store two faces. Glass spans the storefront on the mall side. Outside, stone tiles cover a stretch of wall a hundred feet long.");
    // https://www.sfchronicle.com/food/restaurants/article/hello-kitty-cafe-santa-clara-20774832.php
    case "Hello Kitty Cafe":return t("mall.valleyStory.hello-kitty-cafe","The Bay Area’s first Hello Kitty Cafe opened with a second dining space tucked in back. In the Bow Room, pink chairs pick up the color of the walls, where bows repeat like a wallpaper pattern.");
    // https://rolifeus.com/blogs/news/hello-california-new-rolife-store-opens-aug-1st
    case "Rolife":return t("mall.valleyStory.rolife","A book nook is a miniature world that fits between books. For the store’s August 2025 opening, Rolife invited visitors into a book nook scene of their own, near the LEGO shop.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/corsair/84141
    case "Corsair":return t("mall.valleyStory.corsair","For its first store, Corsair put the racing seat on the shop floor. Visitors could try a driving simulator alongside the gear used to build a computer or set up a broadcast.");
    // https://www.prnewswire.com/news-releases/lucid-motors-expands-california-studios-with-new-locations-in-century-city-and-san-jose-301166832.html
    case "Lucid Motors":return t("mall.valleyStory.lucid-motors","When Lucid opened its Valley Fair studio in 2020, visitors could design a car in virtual reality. It was the company’s second studio in Silicon Valley.");
    // https://www.sanjose.com/2019/08/07/ramen-king-ramen-nagi-opens-second-u-s-location-at-valley-fair-mall/
    case "Ramen Nagi":return t("mall.valleyStory.ramen-nagi","Valley Fair was Ramen Nagi’s second stop in the United States after Palo Alto. The names of three bowls give away their colors. Squid ink turns one black, pesto turns another green and chiles make the third red.");
    // https://www.sfchronicle.com/food/southbay/article/kajiken-westfield-valley-fair-opening-22491549.php
    case "Kajiken":return t("mall.valleyStory.kajiken","Kajiken brought abura soba to Valley Fair. The noodles are made in house, and there’s no broth. Stir the toppings through the noodles to dress each strand.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/la-pizza-and-la-pasta/78948
    case "La Pizza & La Pasta":return t("mall.valleyStory.la-pizza-la-pasta","The golden ovens here burn wood. Rossopomodoro’s pizza makers use them to bake pizza in the Neapolitan tradition.");
    // https://siliconvalleylofts.com/blog/3-story-italian-culinary-emporium-grand-opening-today-enjoy-authentic-italian-food-and-drink-at-eataly-silicon-valley
    case "Caffè Lavazza":return t("mall.valleyStory.caffe-lavazza","When Eataly opened, the café served a taste of Turin in a glass. A bicerin combines espresso, hot chocolate and a cap of whipped milk.");
    // https://www.sfchronicle.com/food/article/peek-inside-the-bay-area-s-first-eataly-a-vast-17228348.php/
    case "La Pasticceria":return t("mall.valleyStory.la-pasticceria","A cannolo starts with a crisp pastry shell. At Eataly’s opening, the pastry team waited until someone ordered one to pipe in the filling.");
    // https://news.italianfood.net/2022/06/16/discovering-the-bay-areas-first-eataly-in-san-francisco/
    case "Il Gelato":return t("mall.valleyStory.il-gelato","Eataly planned a meeting of Italy and California at the gelato counter. Its opening menu called for Italian pistachios, milk from Straus Family Creamery and strawberries from Tomatero Farm in Watsonville.");
    // https://www.discoversantaclara.org/event/hands-on-pizza-making-pizza-alla-pala-roman-style-pizza-2026-11-05/
    case "Pizza Alla Pala":return t("mall.valleyStory.pizza-alla-pala","Rome has its own style of pizza. At Eataly Silicon Valley, pizza alla pala even became the subject of a hands-on class where visitors could learn to make it.");
    // https://www.discoversantaclara.org/place/pizza-my-heart/
    case "Pizza My Heart":return t("mall.valleyStory.pizza-my-heart","The surf theme goes back to the coast. Pizza My Heart began in Capitola in 1981 and brought its thin, hand-tossed crust to Santa Clara.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/mochill-mochi-donut/77403
    case "Mochill Mochi Donuts":return t("mall.valleyStory.mochill-mochi-donuts","The spring in a Mochill doughnut comes from rice flour. It gives the ring a chewy texture that survives the first bite.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/shihlin-taiwan-street-snacks/75613
    case "Shih lin":return t("mall.valleyStory.shih-lin","Taiwan’s night markets inspired the menu at this Valley Fair counter. Fried chicken, a street snack there, also comes with rice here.");
    // https://www.thesantaclaraarchives.org/blog/axcixkjk1cbf9ziaavgycipjaqjd2q
    case "SomiSomi":return t("mall.valleyStory.somisomi","The fish at this dessert counter is a waffle. Called ah-boong, it hides a filling such as sweet red bean or taro beneath the ice cream.");
    // https://www.my-lifestyle-news.com/2013/05/prada-opens-in-valley-fair-mall-san.html
    case "Prada":return t("mall.valleyStory.prada","In Roberto Baciocchi’s 2013 design, polished steel edged the black marble storefront. Inside, the walls changed direction from room to room, with green fabric softening the angles.");
    // https://www.viraline.com/works/creed-santa-clara
    case "Creed":return t("mall.valleyStory.creed","The metal ceiling in the Valley Fair boutique hides the building services overhead. VIRALINE had to line up the custom metalwork, made in advance, with the finishes in this small room.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/au-la-la-design/74935
    case "Au La La Design":return t("mall.valleyStory.au-la-la-design","Flowers appear in both soft and vivid colors in the designs of this family boutique. Each piece is sewn by hand in a small run.");
    // https://nokwal.com/pages/about-us-1
    case "Nokwal":return t("mall.valleyStory.nokwal","Bay Area hip-hop inspired Aman Nokwal, a local designer who taught himself the craft. He launched his menswear label in 2015 and brought it to the second floor of Valley Fair.");
    // https://www.hiveandcolony.com/showroom/san-jose
    case "Hive & Colony":return t("mall.valleyStory.hive-colony","Two records of a suit fitting come together here. A 3D scan captures measurements. The tailor adds notes about how the wearer stands and moves.");
    // https://tutugetherca.com/
    case "Tutugether: Crafting Together":return t("mall.valleyStory.tutugether-crafting-together","At this workshop a drawing can become a rug. In tufting, the maker punches strands of yarn through a fabric backing, building up the picture one patch of color at a time.");
    // https://www.popmart.com/en-US/news/7
    case "Pop Mart":return t("mall.valleyStory.pop-mart","On December 1, 2023, Valley Fair became home to Pop Mart’s first Bay Area shop. It gave collectors of designer toys a local place to meet.");
    // https://kouhightoys.com/pages/store-locations
    case "Kouhigh Toys":return t("mall.valleyStory.kouhigh-toys","Kouhigh brought its Southern California collecting scene north to Santa Clara. Part of the ritual is the blind box. The packaging keeps the particular figure a surprise until the box is open.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/koja-kitchen/61888
    case "KoJa Kitchen":return t("mall.valleyStory.koja-kitchen","Read the first two letters of Korea and Japan together to get KoJa. Before the Valley Fair counter, the kitchen traveled the Bay Area in a food truck starting in 2011.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/nick-the-greek/76032
    case "Nick The Greek":return t("mall.valleyStory.nick-the-greek","The cousins who started Nick the Greek learned the restaurant business close to home. They grew up working in their parents’ restaurants in San José.");
    // https://www.paloaltoonline.com/peninsula-foodist/2022/08/03/westfield-valley-fairs-rabbit-rabbit-tea-boba-stand-expands-to-an-ice-cream-shop-at-stanford-shopping-center/
    case "Rabbit Rabbit Tea":return t("mall.valleyStory.rabbit-rabbit-tea","The Taiwanese tea shop’s first California stop was a boba stand right here at Valley Fair in the summer of 2018. Four years later, a sister ice cream shop opened at Stanford Shopping Center.");
    // https://www.sfchronicle.com/food/restaurants/article/dumpling-hours-peninsula-south-bay-19481882.php
    case "Tong Sui":return t("mall.valleyStory.tong-sui","In early 2020, Tong Sui began in the tiny kitchen of a San José bubble tea shop. By the time its coconut puddings reached Valley Fair, the business had grown to six Bay Area locations.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/uncle-tetsu-japanese-cheesecake/74271
    case "Uncle Tetsu":return t("mall.valleyStory.uncle-tetsu","The bakery signs its cakes. The Japanese cheesecakes arrive warm from the oven with a stamp on each golden top.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/gap/50014
    case "Gap":return t("mall.valleyStory.gap","The original Gap sold records alongside jeans. The shop opened in San Francisco in 1969, when a trip to buy denim could also mean bringing home a new album.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/rothys/75723
    case "Rothy's":return t("mall.valleyStory.rothy-s","The shape came from ballet and the texture from knitting. San Francisco’s Rothy’s made its debut with knitted ballet flats in 2016.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/diptyque/62937
    case "Diptyque'":return t("mall.valleyStory.diptyque","Before the oval perfume labels came fabric patterns. In 1961 the founders opened their Paris shop at 34 boulevard Saint-Germain to show their textile designs.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/christian-louboutin/75299
    case "Christian Louboutin":return t("mall.valleyStory.christian-louboutin","Look at the part of the shoe that only flashes into view with each step. The lacquered red sole became the signature of the Paris workshop Christian Louboutin started in 1991.");
    // https://www.westfield.com/en/united-states/valleyfair/retailers/saint-laurent/54863
    case "Saint Laurent":return t("mall.valleyStory.saint-laurent","The name Rive Gauche means Left Bank, a reference to Paris. In 1966 Yves Saint Laurent gave that name to a ready-to-wear collection, five years after founding the fashion house.");
    // https://www.metroactive.com/papers/metro/01.09.03/dining-0302.html
    case "The Cheesecake Factory":return t("mall.valleyStory.the-cheesecake-factory","When this restaurant took over the old Fresh Choice space, the biggest canvas was overhead. A 2003 reviewer described a hand-painted mural on the atrium ceiling, 25 feet above the diners.");
    // https://www.rolexboutique-sanjose.com/rolex/showroom
    case "Rolex":return t("mall.valleyStory.rolex","The watch cases seem to float. For its Valley Fair showroom, J. Licht & Sons paired tall wooden bookshelves with sculptural details made in Switzerland.");
    // https://www.jrmcm.com/project/breitling/
    case "Breitling":return t("mall.valleyStory.breitling","The brick walls look like remnants of an older building. The builders put them in for Breitling’s showroom, along with wood floors and an open ceiling lit from the edges.");
    // https://chpremier.com/blogs/news/ch-premier-jewelers-opens-iwc-schaffhausen-jaeger-lecoultre-and-panerai-boutiques-in-westfield-valley-fair
    case "IWC":return t("mall.valleyStory.iwc","This was one of three neighboring watch shops that CH Premier opened together. The initials IWC belong to a Swiss watchmaker founded in 1868 by an American engineer, F. A. Jones.");
    // https://chpremier.com/blogs/news/ch-premier-jewelers-opens-iwc-schaffhausen-jaeger-lecoultre-and-panerai-boutiques-in-westfield-valley-fair
    case "Jaeger-LeCoultre":return t("mall.valleyStory.jaeger-lecoultre","CH Premier gave this boutique and its two neighbors, IWC and Panerai, the same amount of space. Each had a thousand square feet to tell a different watchmaker’s story.");
    // https://www.vacheron-constantin.com/gb/en/maison/timeline.html
    case "Vacheron Constantin":return t("mall.valleyStory.vacheron-constantin","The watchmaker dates its beginnings to an apprenticeship contract. In 1755 Jean-Marc Vacheron took on his first apprentice. The master himself was only 24.");
    // https://locations.levi.com/en-us/ca/santaclara/
    case "Levi's":return t("mall.valleyStory.levi-s","At the Valley Fair Tailor Shop, denim doubles as a canvas. Embroidery lets a wearer add a design of their own to a pair of jeans.");
    // https://www.tiffany.com/world-of-tiffany/heritage/blue-box-story.html?trk=public_post_comment-text
    case "Tiffany & Company":return t("mall.valleyStory.tiffany-company","The blue of the jewelry box has a history in print. In 1845 Charles Lewis Tiffany chose that shade for the cover of his catalog, the Blue Book.");
    // https://id.venchi.com/en/pages/our-story
    case "Venchi":return t("mall.valleyStory.venchi","Venchi traces its beginnings to two bronze pots. In Turin in 1878, twenty-year-old Silviano Venchi spent his savings on them and began making chocolate in his apartment.");
    // https://www.ladym.com/blog/Signature-Mille-Crepes
    case "Lady M":return t("mall.valleyStory.lady-m","A slice reveals the work hidden beneath the caramelized top. Lady M’s pastry cooks make the crêpes by hand and spread pastry cream between the layers.");
    // https://roycechocolate.com/collections/chocolate-covered-potato-chips
    case "Royce' Chocolate":return t("mall.valleyStory.royce-chocolate","Why coat only one side of a potato chip? The chocolatiers at Royce wanted the salty crunch to come through in the same bite as the chocolate.");
    // https://www.brickpile.com/blog/2006/06/01/baylug-display-at-valley-fair-mall/
    case "Lego":return t("mall.valleyStory.lego","In May 2006, the Bay Area LEGO Users’ Group built a miniature moon base for its first Valley Fair display. How did the spacecraft fly? Some hung by threads from magnets under the shelf above.");
    // https://www.anthonyelder.com/franknfurters
    case "Frank & Furter's Handcrafted Hot Dogs":return t("mall.valleyStory.frank-furter-s-handcrafted-hot-dogs","Illustrator Anthony Elder drew two mascots with very different tastes for this counter. Frank chases unusual flavors. Furter likes things the old way. Elder based the pair on the brothers who started the business.");
    // https://www.linkedin.com/posts/krista-neighbours-a2536336_nespressoboutique-tasteanddiscover-coffeeasanart-activity-7366115752896024576-gp7V
    case "Nespresso":return t("mall.valleyStory.nespresso","When Nespresso opened its 41st US boutique here, it gave local art a place alongside the coffee roaster and engraving machine. The artist was Drigo Rodriguez.");
    // https://www.kwonbae.com/works/jean-dousset
    case "Jean Dousset":return t("mall.valleyStory.jean-dousset","Two ways of making jewelry shaped this boutique. The open floor displays finished pieces. In a private space, customers design their own with a jeweler. The house opened its first Northern California shop here in July 2026.");
    // https://www.goldengoose.com/us/en/stores/santa-clara/99 | https://www.goldengoose.com/us/en/stories/co-creation-experience-customized-products.html
    case "Golden Goose":return t("mall.valleyStory.golden-goose","Here a pair of sneakers can double as a sketchbook. The Santa Clara shop offers sessions with an artisan who can turn an idea of yours into an illustration on a shoe.");
    // https://www.ucsf.edu/news/2003/05/96926/hug-stuffed-bears-comfort-kids-ucsf-childrens-hospital
    case "Build-A-Bear Workshop":return t("mall.valleyStory.build-a-bear-workshop","In May 2003, the Valley Fair workshop invited children to stuff bears for UCSF Children’s Hospital. Some bears were destined for the playroom, where young patients and their siblings would take a turn as doctors.");
    // https://shakeshack.com/location/valley-fair-food-court-ca | https://s27.q4cdn.com/357966323/files/doc_downloads/2023/ShakeShack_SFSG-Report-2023_Optimized_R2.pdf#page=4
    case "Shake Shack":return t("mall.valleyStory.shake-shack","An art installation explains how this burger counter got its start. In 2001, a hot dog cart supported I Heart Taxi in New York’s Madison Square Park. Three years later the cart had a permanent successor, the first Shake Shack.");
    // https://vmsd.com/booming-electric-vehicle-industry-offers-new-opportunities-for-store-designers/
    case "Polestar":return t("mall.valleyStory.polestar","Valley Fair once offered a walk through three different visions of electric driving. A retail design writer spotted showrooms for Polestar, Lucid Motors and ElectraMeccanica on one visit, along with a charging canopy lit in green.");
    // https://www.dyson.com/discover/news/latest/valley-fair-dyson
    case "Dyson":return t("mall.valleyStory.dyson","James Dyson designed his demonstration shops around a simple question. What can you learn by picking up a machine and trying it yourself? In April 2021, Valley Fair became the fifth US location for this experiment.");
    // https://www.prnewswire.com/news-releases/dreame-technology-opens-first-bay-area-retail-store-at-westfield-valley-fair-just-in-time-for-fathers-day-302481317.html
    case "Dreame":return t("mall.valleyStory.dreame","Dreame brought its first Northern California shop to Valley Fair in June 2025. The company’s sixth California store put robotic vacuum cleaners and beauty devices under one roof.");
    // https://sukoshi.com/en-us/blogs/mo-sukoshi/now-open-sukoshi-in-the-bay-area
    case "Sukoshi":return t("mall.valleyStory.sukoshi","On April 25, 2026, Sukoshi opened its first Bay Area shop here. A licorice skin essence was among the gifts set aside for the first hundred customers.");
    // https://www.sfchronicle.com/food/restaurants/article/new-peninsula-restaurants-17692339.php
    case "Hui Lau Shan":return t("mall.valleyStory.hui-lau-shan","A dessert shop from Hong Kong brought a lesson in texture to Valley Fair. The opening menu paired mango with chewy mochi, wrapped durian in pancakes and layered fresh fruit with coconut jelly in drinks.");
    // https://www.sfchronicle.com/food/restaurants/article/peninsula-south-bay-opening-18382946.php
    case "Ox 9 Lan Zhou Handpulled Noodles":return t("mall.valleyStory.ox-9-lan-zhou-handpulled-noodles","At this little takeout counter, two bowls of the same beef soup can feel quite different. The hand-pulled noodles of Lanzhou in northwestern China range from fine, round strands to thick, flat ribbons.");
    // https://www.sfchronicle.com/food/restaurants/article/peninsula-south-bay-opening-17915817.php
    case "Marugame Udon":return t("mall.valleyStory.marugame-udon","When Marugame arrived at Valley Fair, long lines formed for the chewy noodles that fans had traveled to Berkeley or San Francisco to eat. Among the first choices here were beef curry udon and a vegan miso broth.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/tai-er-sichuan-cuisine/84515
    case "Tai Er Sichuan Cuisine":return t("mall.valleyStory.tai-er-sichuan-cuisine","What gives the fish broth here its tang? The English menu calls the dish Sauerkraut Fish. The vegetable simmered with the thin slices of fish is fermented mustard greens.");
    // https://us.jins.com/pages/westfield-valley-fair
    case "JINS":return t("mall.valleyStory.jins","On the upper floor by Old Navy, the person examining your eyes can be miles away. Independent eye doctors can conduct the exam remotely through a telemedicine system.");
    // https://www.westfield.com/en/united-states/valleyfair/restaurants/capital-one-cafe/74864 | https://www.capitalone.com/local/santaclara-westfield-valleyfair/
    case "Capital One 360 Cafe":return t("mall.valleyStory.capital-one-360-cafe","Suite 1155 has two very different kinds of counter. Capital One paired a place to ask banking questions with a café serving coffee from Verve Coffee Roasters and space to work between errands.");
    default:return '';
  }
}

export function directoryPlan(site,back,query,player){
  const garden=site.id==='stanford'||site.garden===true;
  const box=document.createElement('section');
  box.style.cssText='font:14px/1.4 var(--f-body);color:var(--ink);padding:4px';
  const add=(tag,label)=>{
    const el=document.createElement(tag);
    if(label)el.textContent=label;
    box.append(el);
    return el;
  };
  const levels=new Map(site.levels);
  // A landmark may also be a site alias. Match its full name before
  // removing words that identify the shopping center.
  const key=fold(query),siteWords=new Set(fold([site.name,site.city,...site.aliases].join(' ')).split(' '));
  const terms=key.split(' ').filter(w=>w&&!siteWords.has(w));
  const match=site.selectedShop||key&&(site.shops.find(s=>fold(s[1])===key)||
    site.shops.find(s=>key.endsWith(' '+fold(s[1])))||
    (terms.length&&site.shops.find(s=>terms.every(w=>fold(s[1]).includes(w)))));
  const listings=site.listings||[];
  const listing=terms.length&&listings.find(l=>terms.every(w=>fold([l.label,...l.names].join(' ')).includes(w)));
  let level=match?match[0]:listing?.level!=null?listing.level:levels.has(0)?0:site.levels[0]?.[0]??null;
  const tabs=add('nav');
  tabs.style.cssText='display:flex;gap:4px;flex-wrap:wrap';
  const buttons=new Map();
  for(const [id,label] of levels){
    const button=document.createElement('button');
    button.type='button';button.className='atlas-filter';
    button.style.cssText='flex:1;min-height:44px';
    button.textContent=t('mall.floor','Floor {floor}',{floor:label});
    button.onclick=()=>{level=id;render()};
    tabs.append(button);buttons.set(id,button);
  }
  // A directory listing is not a pin. Never borrow another floor's
  // outline, street entrance, or player marker for unregistered levels.
  for(const l of listings){
    const details=add('details');
    details.open=listing===l&&!match;
    const summary=document.createElement('summary');
    summary.style.cssText='cursor:pointer;padding:10px 0;font-weight:600';
    summary.textContent=t('mall.listOnly','{floor} · Directory only',{floor:l.label});
    const list=document.createElement('ul');
    for(const name of l.names){
      const row=document.createElement('li');
      row.textContent=name;list.append(row);
    }
    const guide=document.createElement('a');
    guide.href=l.url;guide.target='_blank';guide.rel='noopener noreferrer';
    guide.textContent=t('mall.ownerListing','Official listing ↗');
    details.append(summary,list,guide);
  }
  const select=add('select');
  select.className='atlas-filter';select.style.cssText='width:100%;min-height:44px;margin:6px 0';
  select.setAttribute('aria-label',garden?t('garden.find','Find a landmark'):t('mall.find','Find a shop'));
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 320 224');svg.setAttribute('role','img');
  svg.style.cssText='display:block;width:100%;background:#f7f2e6;border-radius:10px';
  box.append(svg);
  const current=add('strong');current.setAttribute('aria-live','polite');
  const story=site.id==='valley'?add('p'):null;
  if(story)story.setAttribute('aria-live','polite');
  const legend=add('p');

  add('p',site.id==='q6074378'?t('spectrum.route','You arrive by the fountain. Follow the promenade southeast to Apple.'):
    site.id==='stanford-shopping-apple'?t('garden.appleExtent','Travel starts facing Apple. Two passages beside the displays lead to the service room. The doors are modeled from a historical plan.'):
    garden?t('garden.extent','Outdoor draft · Travel starts south of Apple. The west path is mapped. The pool shortcut and east path remain unverified.'):
    site.id==='valley'?t('mall.valleyExtent','Start outside on Forest Avenue. Follow the Level 1 north hall to the junction, turn right and look for Burberry on your left.'):
    t('mall.directoryOnly','Directory only · Travel takes you outside. No connected indoor walk is modeled here.'));
  if(site.visitorMap){
    const guide=add('a',t('mall.visitor','Visitor directory ↗'));
    guide.href=site.visitorMap;guide.target='_blank';guide.rel='noopener noreferrer';
    guide.style.display='block';
  }
  const source=add('a',garden?'Simon · Garden Walk ↗':'© OpenStreetMap contributors · ODbL ↗');
  source.href=site.source;source.target='_blank';source.rel='noopener noreferrer';
  if(garden){
    const pathSource=add('a',' · © OpenStreetMap contributors ↗');
    pathSource.href='https://www.openstreetmap.org/copyright';
    pathSource.target='_blank';pathSource.rel='noopener noreferrer';
  }
  const close=add('button',t('mall.back','Back to results'));
  close.type='button';close.className='atlas-option';close.onclick=back;

  // Use the same north-up projection and scale across every floor.
  const [lat,lon]=site.entry,aspect=Math.cos(lat*Math.PI/180);
  const project=([a,b])=>[(b-lon)*aspect,lat-a];
  const extent=site.id==='valley'?valleyExtent(site):null;
  const north=extent?northEntrance(site,project,extent,player):null;
  if(north)legend.after(north);
  const points=site.outlines.flat().concat(site.paths.flatMap(p=>p.slice(1))).map(project);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const scale=Math.min(294/w,196/h);
  function xy(point){
    const [x,y]=project(point);
    return [160+(x-minX-w/2)*scale,112+(y-minY-h/2)*scale];
  }
  const minX=Math.min(...xs),minY=Math.min(...ys);
  function draw(tag,attrs){
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    svg.append(node);return node;
  }
  function render(selected){
    for(const [id,b] of buttons){
      b.setAttribute('aria-pressed',String(id===level));
      b.style.background=id===level?'var(--world-gold,#efd28c)':'transparent';
    }
    const shops=site.shops.filter(s=>s[0]===level).sort((a,b)=>a[1].localeCompare(b[1],locale));
    const paths=site.paths.filter(p=>p[0]===level);
    select.replaceChildren(new Option(garden?t('garden.landmarks','Garden landmarks'):t('mall.shops','Shops and dining ({count})',{count:shops.length}), ''));
    svg.replaceChildren();
    for(const ring of site.outlines)draw('polygon',{points:ring.map(xy).join(' '),fill:'#e5dbc5',stroke:'#998667'});
    for(const feature of site.features||[])draw('polygon',{points:feature.points.map(xy).join(' '),fill:feature.color});
    for(const path of paths)draw('polyline',{points:path.slice(1).map(xy).join(' '),fill:'none',stroke:extent?'#958c81':'#276392','stroke-width':extent?1.6:2.4,'stroke-linecap':'round'});
    for(const location of site.lamps||[]){
      const [cx,cy]=xy(location);
      draw('circle',{cx,cy,r:2.1,fill:'#ffc85a',stroke:'#68400d','stroke-width':.9});
    }
    const [x,y]=xy(extent?.threshold??site.entry);
    const showEntry=garden||(site.entryLevel!=null&&site.entryLevel===level);
    if(north){
      north.hidden=!showEntry;
      if(showEntry)drawNorthWalk(draw,xy,extent,3);
    }
    if(showEntry)draw('rect',{x:x-4,y:y-4,width:8,height:8,fill:'#14705e',stroke:'white'});
    const dots=shops.map((shop,i)=>{
      const [cx,cy]=xy(shop.slice(2));
      select.add(new Option(shop[1],String(i)));
      const dot=draw('circle',{cx,cy,r:2.7,fill:'#894422',stroke:'#fff8e5','stroke-width':.65});
      dot.style.cursor='pointer';
      dot.onclick=()=>pick(i);
      const title=document.createElementNS(ns,'title');title.textContent=shop[1];dot.append(title);
      return dot;
    });
    let here=false;
    if(player&&(showEntry||!levels.size)){
      const [cx,cy]=xy(player);
      if(cx>=6&&cx<=314&&cy>=6&&cy<=218){
        draw('circle',{cx,cy,r:4,fill:'#1747bb',stroke:'white','stroke-width':1.5,'pointer-events':'none'});
        here=true;
      }
    }
    const ring=draw('circle',{r:7,fill:'none',stroke:'#be3022','stroke-width':3,'pointer-events':'none'});
    function pick(index){
      const shop=shops[index];
      select.value=shop?String(index):'';
      ring.setAttribute('visibility',shop?'visible':'hidden');
      if(shop){
        const [cx,cy]=xy(shop.slice(2));
        ring.setAttribute('cx',cx);ring.setAttribute('cy',cy);
      }
      current.textContent=shop?shop[1]:site.name;
      if(story){
        const text=valleyStory(shop);
        story.hidden=!text;
        story.textContent=text;
      }
      svg.setAttribute('aria-label',current.textContent+' · '+legend.textContent);
    }
    legend.textContent=garden?t('garden.lampKey','North up · Green square marks arrival · Brown dots mark landmarks · Gold dots mark lamps'):(
      showEntry?t('mall.entryDraft','North up · Green square marks the mapped entrance · Brown dots mark shops · Door access unverified'):
        t('mall.noEntrance','North up · Brown dots mark shops · No confirmed street entrance on this plan'))+
      (extent?(showEntry?t('mall.draftHall',' · Blue marks the modeled hall. Gray paths are directory only.'):
        t('mall.referenceFloor',' · Gray paths are directory only. This level is outside the walk.')):
        paths.length?t('mall.paths',' · Blue lines show corridors'):'');
    if(site.id==='q6074378')legend.textContent=t('spectrum.key','North up · Green marks the SunWheel. Blue lines show pedestrian paths.');
    if(garden&&paths.length)legend.textContent+=t('garden.pathKey',' · Blue line shows the mapped west path. Live walk unverified.');
    if(here)legend.textContent+=t('mall.position',' · Blue dot marks your position');
    select.onchange=()=>pick(select.selectedIndex-1);
    pick(shops.indexOf(selected));
  }
  render(match);
  return box;
}

// Split both views at the same sill as the sidewalk and hall strips.
function drawNorthWalk(draw,xy,{arrival,threshold,junction,passage},width){
  draw('polyline',{points:[arrival,threshold].map(xy).join(' '),fill:'none',
    stroke:'#b6550e','stroke-width':3});
  for(const line of [[threshold,junction],passage])
    draw('polyline',{points:line.map(xy).join(' '),fill:'none',stroke:'#276392','stroke-width':width});
}

// Forest Avenue, Level 1. Draw the existing directory geometry.
// The outdoor footway and door are separate points, with no inferred stairs.
function northEntrance(site,project,extent,player){
  const {threshold:entry,junction,west,east}=extent,lon=entry[1];
  const section=document.createElement('details');
  section.open=true;
  const heading=document.createElement('summary');
  heading.textContent=t('mall.forest','Forest Avenue · Level 1 entrance');
  heading.style.cssText='cursor:pointer;padding:10px 0;font-weight:600';
  const ns='http://www.w3.org/2000/svg',map=document.createElementNS(ns,'svg');
  map.setAttribute('viewBox','0 0 320 212');
  map.setAttribute('role','img');map.setAttribute('aria-label',heading.textContent);
  map.style.cssText='display:block;width:100%;background:#f7f2e6;border-radius:10px';
  section.append(heading,map);
  const xy=p=>{
    const [x,y]=project(p);
    return [150+x*111319.49*2.05,62+y*111319.49*2.05];
  };
  function draw(tag,attrs,text){
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    if(text)node.textContent=text;
    map.append(node);
  }
  for(const ring of site.outlines)draw('polygon',{points:ring.map(xy).join(' '),fill:'#e5dbc5',stroke:'#998667'});
  for(const [level,...points] of site.paths)if(level===site.entryLevel)
    draw('polyline',{points:points.map(xy).join(' '),fill:'none',stroke:'#958c81','stroke-width':2});
  // Keep the public footway distinct from the indoor hall. The same
  // modeled threshold is their common endpoint, not a shop POI.
  const [doorX,doorY]=xy(entry);
  drawNorthWalk(draw,xy,extent,4);
  const roofY=doorY-coverDepth*2.05;
  draw('path',{d:'M'+(doorX-7)+' '+roofY+'H'+(doorX+7),stroke:'#3a4a51','stroke-width':2});
  for(const point of [west,east]){
    const [x,y]=xy(point);
    draw('rect',{x:x-3,y:y-6,width:6,height:12,fill:'#902f25',stroke:'#fff'});
  }
  function mark(p,label,color,left=false){
    const [x,y]=xy(p);
    draw('circle',{cx:x,cy:y,r:4,fill:color,stroke:'white'});
    draw('text',{x:x+(left?-8:8),y:y+4,'font-size':12,'font-weight':600,
      'text-anchor':left?'end':'start',fill:'#222e38',stroke:'#f7f2e6','stroke-width':3,'paint-order':'stroke'},label);
  }
  mark(extent.arrival,t('mall.outside','Outdoor start'),'#c56a11');
  mark(entry,t('mall.northDoor','North entrance'),'#14705e',true);
  mark(junction,t('mall.crossHall','Junction'),'#276392',true);
  for(const [level,name,a,b] of site.shops){
    if(level===site.entryLevel&&['Saint Laurent','Prada'].includes(name))
      mark([a,b],name,'#894422',b<lon);
  }
  // State the estimated dimensions separately from the OSM run.
  draw('rect',{x:6,y:160,width:308,height:48,rx:5,fill:'#f7f2e6',stroke:'#998667'});
  draw('text',{x:16,y:178,'font-size':12,'font-weight':600,fill:'#253c49'},
    t('mall.coveredApproach','Sidewalk to north door · 10.8 m'));
  draw('text',{x:16,y:197,'font-size':11,fill:'#253c49'},
    t('mall.coverDimensions','Cover {depth} m · Opening {width} m (est.)',{depth:coverDepth,width:portalWidth}));
  if(player){
    const [x,y]=xy(player);
    if(x>=6&&x<=314&&y>=6&&y<=151)
      draw('circle',{cx:x,cy:y,r:3.5,fill:'#1747bb',stroke:'white','stroke-width':1.5});
  }
  const caption=document.createElement('p');
  caption.textContent=t('mall.northApproachKey','North up · Orange marks the sidewalk. The dark bar marks the canopy edge. Blue shows the hall, red bars its limits and gray the remaining directory paths. The junction is about 31 m inside. Return via the north hall.');
  section.append(caption);
  return section;
}
