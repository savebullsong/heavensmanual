// 187차: 뉴욕 가게 이름 — 이 세상에 없는 영어 이름을 업종마다 지어 붙인다 (상표 · 실제 가게 · 실존 유명 가게 이름은 쓰지 않는다).
// 같은 구역 안에서 한 이름은 한 번만 — 업종 틀과 성 · 이름 · 거리 낱말을 차례로 엮는다 (paris-gen/frnames.mjs와 같은 방식).
const SUR = ['Abernathy', 'Calloway', 'Delancey', 'Fairbairn', 'Halloran', 'Kowalczyk', 'Lindqvist', 'Mazzarino', 'Okonkwo', 'Pellegrino', 'Quintero', 'Rosenblatt', 'Szabo', 'Thornbury', 'Vanterpool', 'Whitlock', 'Yablonsky', 'Zimmerly', 'Brannigan', 'Castellano', 'Dunleavy', 'Esposito', 'Feingold', 'Gallagher', 'Hargrove', 'Iannucci', 'Jablonski', 'Kessler', 'Larkspur', 'Montague', 'Nakashima', 'Ostrowski', 'Prendergast', 'Rourke', 'Stavros', 'Tolliver', 'Underhill', 'Vukovic', 'Wexler', 'Achterberg'];
const FIRST = ['Mabel', 'Otis', 'Hattie', 'Ezra', 'Rosalind', 'Augie', 'Delphine', 'Cornelius', 'Winnie', 'Ignatius', 'Lula', 'Barnaby', 'Imogen', 'Thaddeus', 'Opal', 'Rufus', 'Florence', 'Jasper', 'Pearl', 'Leopold', 'Minerva', 'Silas', 'Agnes', 'Booker', 'Clementine', 'Dashiell', 'Eudora', 'Fitz', 'Greer', 'Hollis'];
const WORD = ['Ironworks', 'Lamplight', 'Copper Kettle', 'Brownstone', 'Fire Escape', 'Water Tower', 'Night Owl', 'Red Brick', 'Granite', 'Saltbox', 'Blue Hour', 'Crosstown', 'Uptown', 'Downtown', 'Bowery Lane', 'Sixth Borough', 'Stoop', 'Pigeon Coop', 'Subway Tile', 'Yellow Cab'];
const SU = (f) => [SUR, f], FI = (f) => [FIRST, f], WO = (f) => [WORD, f];
const PAT = {
  restaurant: [FI((x) => `${x}'s Kitchen`), SU((x) => `${x} & Sons Grill`), WO((x) => `The ${x} Diner`), SU((x) => `Trattoria ${x}`), FI((x) => `${x}'s Noodle Bar`), WO((x) => `${x} Tavern`), SU((x) => `${x} Steakhouse`)],
  fast_food: [FI((x) => `${x}'s Slice`), WO((x) => `${x} Burgers`), SU((x) => `${x} Deli`), FI((x) => `${x}'s Bagels`), WO((x) => `${x} Halal`)],
  cafe: [FI((x) => `Café ${x}`), WO((x) => `${x} Coffee`), SU((x) => `${x} Espresso Bar`), FI((x) => `${x}'s Roastery`)],
  bar: [WO((x) => `The ${x}`), SU((x) => `${x}'s Pub`), FI((x) => `${x}'s Lounge`), WO((x) => `${x} Taproom`)],
  bakery: [FI((x) => `${x}'s Bakeshop`), SU((x) => `${x} Bread Co.`)],
  bank: [SU((x) => `${x} Savings Bank`), WO((x) => `${x} Trust`), SU((x) => `First ${x} Bank`), WO((x) => `${x} Federal`)],
  pharmacy: [SU((x) => `${x} Pharmacy`), WO((x) => `${x} Drugs`), FI((x) => `${x}'s Apothecary`)],
  convenience: [WO((x) => `${x} Deli & Grocery`), SU((x) => `${x} Market`), FI((x) => `${x}'s Bodega`)],
  supermarket: [SU((x) => `${x} Fresh Market`), WO((x) => `${x} Grocers`)],
  clothes: [SU((x) => `${x} Outfitters`), FI((x) => `${x} & Co.`), WO((x) => `${x} Apparel`), SU((x) => `House of ${x}`), FI((x) => `${x} Vintage`)],
  shoes: [SU((x) => `${x} Footwear`), WO((x) => `${x} Sneakers`)],
  books: [WO((x) => `${x} Books`), SU((x) => `${x} Booksellers`), FI((x) => `${x}'s Used Books`)],
  hardware: [SU((x) => `${x} Hardware`), WO((x) => `${x} Supply`)],
  alcohol: [SU((x) => `${x} Wine & Spirits`), WO((x) => `${x} Liquors`)],
  optician: [SU((x) => `${x} Optical`), FI((x) => `${x} Eyewear`)],
  fitness_centre: [WO((x) => `${x} Gym`), SU((x) => `${x} Boxing Club`), WO((x) => `${x} Strength Lab`)],
  hotel: [SU((x) => `Hotel ${x}`), WO((x) => `The ${x} Inn`)],
  hostel: [WO((x) => `${x} Hostel`)],
  clinic: [SU((x) => `${x} Medical`), WO((x) => `${x} Urgent Care`)],
  dentist: [SU((x) => `${x} Dental`)],
  mobile_phone: [WO((x) => `${x} Wireless`)],
  electronics: [WO((x) => `${x} Electronics`), SU((x) => `${x} Camera & Audio`)],
  jewelry: [SU((x) => `${x} Jewelers`)],
  cosmetics: [FI((x) => `${x} Beauty`), WO((x) => `${x} Skin Lab`)],
  beauty: [FI((x) => `${x}'s Salon`), FI((x) => `${x} Nails`)],
  hairdresser: [FI((x) => `${x}'s Barbershop`), SU((x) => `${x} Cuts`)],
  laundry: [WO((x) => `${x} Laundromat`), SU((x) => `${x} Cleaners`)],
  gift: [WO((x) => `${x} Souvenirs`), WO((x) => `I Heart ${x}`)],
  variety_store: [WO((x) => `${x} 99¢ Plus`), SU((x) => `${x} Variety`)],
  cannabis: [WO((x) => `${x} Dispensary`)],
  tobacco: [WO((x) => `${x} Smoke Shop`)],
  pet: [FI((x) => `${x}'s Pet Supply`)],
  toys: [WO((x) => `${x} Toys & Games`)],
  music: [WO((x) => `${x} Records`)],
  art: [SU((x) => `${x} Gallery`)],
  shop: [SU((x) => `${x} Goods`), WO((x) => `${x} General Store`)],
};
/** 구역 하나의 이름 짓기 — 같은 이름은 두 번 주지 않고, 같은 업종 안에서는 성 · 이름 · 낱말도 겹치지 않게 돌린다 */
export function makeNamer(avoid = [], salt0 = 0) { // 194차: 다른 구역에서 이미 쓴 이름은 피한다 (매디슨스퀘어 ↔ 유니언스퀘어)
  const used = new Set(avoid), count = {}, bases = {};
  let salt = salt0;
  return (t) => {
    const pats = PAT[t] ?? PAT.shop;
    const seen = (bases[t] ??= new Set());
    for (let tries = 0; tries < 900; tries++) {
      const n = (count[t] = (count[t] ?? -1) + 1);
      const [list, mk] = pats[n % pats.length];
      const base = list[(Math.floor(n / pats.length) * 17 + (t.length * 7 + n * 5) + salt) % list.length];
      if (seen.has(base) && list.length > 1 && tries < 400) continue;
      const nm = mk(base);
      if (used.has(nm)) continue;
      used.add(nm); seen.add(base); salt += 3;
      return nm;
    }
    throw new Error(`이름이 모자란다: ${t}`);
  };
}
