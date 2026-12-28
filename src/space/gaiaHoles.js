// ESA Gaia DR4, gaiadr4.bh_two_body_orbit, confidence_level=1 (2026-12-27).
// BH1–3 previously known, BH4–26 high-confidence dormant black hole candidates.
// https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_performance_verification/ssec_dm_bh_two_body_orbit.html
// https://arxiv.org/abs/2612.04279
// Binary system ICRS RA/Dec (degrees, epoch J2017.5), approximate parsecs
// from 1000/(parallax - tentative_parallax_bias) in mas, kind, estimated
// dark companion mass m2 in solar masses, host galaxy override, binary period
// in days. Static system positions omit orbital offsets and proper motion.
export const gaiaHoles=[
 ['Gaia BH1',262.17120477,-0.58110271,473.15,'hole',8.69,null,185.425],
 ['Gaia BH2',207.569708,-59.239007,1179,'hole',8.89,null,1276.854],
 ['Gaia BH3',294.82785022,14.93091911,583.22,'hole',31.11,null,4399.627],
 ['Gaia BH4',199.5607509,-49.64590391,753.68,'hole',8.29,null,1.878],
 ['Gaia BH5',83.29966369,57.2056827,1421.16,'hole',12.84,null,1174.464],
 ['Gaia BH6',72.54240749,65.93427426,799.22,'hole',9.8,null,2950.681],
 ['Gaia BH7',90.6283685,71.24868961,2118.11,'hole',14.3,null,1821.132],
 ['Gaia BH8',312.38219745,28.38936858,1525.02,'hole',11.01,null,1828.483],
 ['Gaia BH9',323.78054251,43.51107549,2631.54,'hole',10.23,null,1333.26],
 ['Gaia BH10',297.72718722,35.69690449,2277.87,'hole',8.88,null,1820.084],
 ['Gaia BH11',298.5072568,43.11637868,1141.63,'hole',7.87,null,164.13],
 ['Gaia BH12',97.00115136,-28.05122118,550.01,'hole',9.4,null,1790.254],
 ['Gaia BH13',87.12688036,34.6051127,2157.37,'hole',6.03,null,1147.354],
 ['Gaia BH14',278.96456406,-14.05276813,1801.63,'hole',9.74,null,1236.977],
 ['Gaia BH15',270.82126178,-17.47512212,2707.39,'hole',37.4,null,2620.748],
 ['Gaia BH16',298.17785908,-0.23203953,809.5,'hole',7.59,null,925.477],
 ['Gaia BH17',285.45537042,6.67671363,780.49,'hole',7.82,null,21.649],
 ['Gaia BH18',5.39311632,-80.90725624,1109.59,'hole',17.23,null,1901.824],
 ['Gaia BH19',77.42033708,-73.49396978,1218.36,'hole',7.05,null,621.985],
 ['Gaia BH20',88.60393813,-48.53241633,1201.38,'hole',7.82,null,585.954],
 ['Gaia BH21',32.14816043,-37.37584653,199.26,'hole',10.24,null,172.779],
 ['Gaia BH22',123.10185302,-56.87995677,957.9,'hole',12.14,null,104.199],
 ['Gaia BH23',177.90172676,-49.36666039,1370.42,'hole',7.49,null,2143.752],
 ['Gaia BH24',114.34413333,-28.91839866,1505.81,'hole',9.16,null,2116.827],
 ['Gaia BH25',189.23201621,-71.69298935,1451.12,'hole',7.37,null,1396.829],
 ['Gaia BH26',306.62395206,-8.8344023,295.29,'hole',8.13,null,1984.437]
];
