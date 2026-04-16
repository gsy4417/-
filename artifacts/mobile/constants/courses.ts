export type LatLng = { latitude: number; longitude: number };

export type Course = {
  id: string;
  shape: string;
  shapeEmoji: string;
  name: string;
  location: string;
  dist: string;
  path: LatLng[];
};

export const COURSE_DB: Course[] = [
  {
    id: "mc1",
    shape: "새우",
    shapeEmoji: "🦐",
    name: "진해 벚꽃 새우런",
    location: "경남 창원시 진해구",
    dist: "8.5km",
    path: [
      {latitude:35.1525,longitude:128.6747},{latitude:35.1562,longitude:128.6770},
      {latitude:35.1585,longitude:128.6851},{latitude:35.1596,longitude:128.6927},
      {latitude:35.1573,longitude:128.7019},{latitude:35.1521,longitude:128.7060},
      {latitude:35.1468,longitude:128.7069},{latitude:35.1431,longitude:128.7072},
      {latitude:35.1400,longitude:128.7073},{latitude:35.1378,longitude:128.7077},
      {latitude:35.1347,longitude:128.7084},{latitude:35.1350,longitude:128.7046},
      {latitude:35.1395,longitude:128.7015},{latitude:35.1474,longitude:128.6997},
      {latitude:35.1473,longitude:128.6949},{latitude:35.1475,longitude:128.6989},
      {latitude:35.1511,longitude:128.6966},{latitude:35.1526,longitude:128.6949},
      {latitude:35.1520,longitude:128.6930},{latitude:35.1535,longitude:128.6932},
      {latitude:35.1537,longitude:128.6926},{latitude:35.1530,longitude:128.6917},
      {latitude:35.1536,longitude:128.6904},{latitude:35.1525,longitude:128.6748},
    ],
  },
  {
    id: "mc2",
    shape: "고래",
    shapeEmoji: "🐋",
    name: "창원 광장 고래런",
    location: "경남 창원시 성산구",
    dist: "6.2km",
    path: [
      {latitude:35.2274,longitude:128.6577},{latitude:35.2340,longitude:128.6463},
      {latitude:35.2401,longitude:128.6509},{latitude:35.2433,longitude:128.6571},
      {latitude:35.2452,longitude:128.6643},{latitude:35.2456,longitude:128.6696},
      {latitude:35.2439,longitude:128.6762},{latitude:35.2373,longitude:128.6885},
      {latitude:35.2406,longitude:128.6904},{latitude:35.2425,longitude:128.6910},
      {latitude:35.2444,longitude:128.6941},{latitude:35.2413,longitude:128.6969},
      {latitude:35.2393,longitude:128.6963},{latitude:35.2407,longitude:128.6948},
      {latitude:35.2411,longitude:128.6910},{latitude:35.2390,longitude:128.6899},
      {latitude:35.2360,longitude:128.6904},{latitude:35.2307,longitude:128.6951},
      {latitude:35.2258,longitude:128.6982},{latitude:35.2209,longitude:128.7010},
      {latitude:35.2153,longitude:128.7043},{latitude:35.2156,longitude:128.7082},
      {latitude:35.2099,longitude:128.7109},{latitude:35.2082,longitude:128.7013},
      {latitude:35.1995,longitude:128.7024},{latitude:35.2054,longitude:128.6920},
      {latitude:35.2147,longitude:128.6757},{latitude:35.2234,longitude:128.6604},
      {latitude:35.2301,longitude:128.6531},
    ],
  },
  {
    id: "mc3",
    shape: "권총",
    shapeEmoji: "🔫",
    name: "창원 상남 권총런",
    location: "경남 창원시 성산구",
    dist: "4.1km",
    path: [
      {latitude:35.2277,longitude:128.6803},{latitude:35.2357,longitude:128.6872},
      {latitude:35.2345,longitude:128.6893},{latitude:35.2300,longitude:128.6852},
      {latitude:35.2310,longitude:128.6832},{latitude:35.2372,longitude:128.6885},
      {latitude:35.2385,longitude:128.6896},{latitude:35.2362,longitude:128.6936},
      {latitude:35.2297,longitude:128.6881},{latitude:35.2278,longitude:128.6914},
      {latitude:35.2255,longitude:128.6894},{latitude:35.2274,longitude:128.6860},
      {latitude:35.2297,longitude:128.6881},{latitude:35.2284,longitude:128.6870},
      {latitude:35.2275,longitude:128.6886},{latitude:35.2285,longitude:128.6869},
      {latitude:35.2273,longitude:128.6861},{latitude:35.2228,longitude:128.6940},
      {latitude:35.2203,longitude:128.6917},{latitude:35.2223,longitude:128.6892},
      {latitude:35.2256,longitude:128.6833},{latitude:35.2254,longitude:128.6829},
      {latitude:35.2253,longitude:128.6824},{latitude:35.2254,longitude:128.6816},
      {latitude:35.2257,longitude:128.6811},{latitude:35.2261,longitude:128.6810},
      {latitude:35.2259,longitude:128.6799},{latitude:35.2261,longitude:128.6809},
      {latitude:35.2266,longitude:128.6809},{latitude:35.2270,longitude:128.6810},
      {latitude:35.2275,longitude:128.6802},
    ],
  },
  {
    id: "mc4",
    shape: "강아지",
    shapeEmoji: "🐕",
    name: "강남 도심 강아지런",
    location: "서울 강남구",
    dist: "3.8km",
    path: [
      {latitude:37.5194,longitude:127.0571},{latitude:37.5171,longitude:127.0552},
      {latitude:37.5163,longitude:127.0552},{latitude:37.5154,longitude:127.0541},
      {latitude:37.5153,longitude:127.0535},{latitude:37.5132,longitude:127.0541},
      {latitude:37.5045,longitude:127.0610},{latitude:37.5051,longitude:127.0649},
      {latitude:37.5069,longitude:127.0640},{latitude:37.5059,longitude:127.0650},
      {latitude:37.5059,longitude:127.0672},{latitude:37.5073,longitude:127.0678},
      {latitude:37.5154,longitude:127.0665},{latitude:37.5177,longitude:127.0658},
      {latitude:37.5153,longitude:127.0665},{latitude:37.5142,longitude:127.0600},
      {latitude:37.5194,longitude:127.0571},
    ],
  },
];

export const COURSE_DB_ALL = COURSE_DB;

export const SHAPE_TAGS = ["새우", "고래", "권총", "강아지"];
