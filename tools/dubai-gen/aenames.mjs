// 230차: 두바이 가게 이름 — 이 세상에 없는 이름을 업종마다 지어 붙인다 (상표 · 실제 가게 · 유명 가게 · 왕가 이름은 쓰지 않는다).
// 두바이 간판은 영어와 아랍어를 같이 쓰지만 게임 간판은 한 줄 — 아랍 말을 영어 글자로 옮긴 이름(Bait · Dar · Souq …)과 영어 낱말을 섞는다.
// usnames.mjs와 같은 방식: 같은 구역 안에서 한 이름은 한 번만, 같은 업종 안에서는 성 · 이름 · 낱말도 겹치지 않게 돌린다.
const FAM = ['Haddad', 'Bin Khalfan', 'Al Shamsi', 'Bin Obaid', 'Al Zarouni', 'Qurashi', 'Bin Hamoodah', 'Al Marri', 'Al Suwaidi', 'Bin Lahej', 'Al Rais', 'Kanoo', 'Bin Sulayem', 'Al Ketbi', 'Bin Thani', 'Al Hashemi', 'Fakhroo', 'Al Jaber', 'Bin Majid', 'Al Ghurair', 'Menon', 'Pillai', 'Dsouza', 'Qureshi', 'Siddiqui', 'Karimi', 'Rahimi', 'Nasser', 'Haddadin', 'Saleh'];
const FIRST = ['Rashid', 'Saeed', 'Khalfan', 'Mariam', 'Noura', 'Yousef', 'Omar', 'Layla', 'Salma', 'Hessa', 'Majid', 'Obaid', 'Aisha', 'Farida', 'Karim', 'Ravi', 'Joseph', 'Anwar', 'Shamma', 'Meera', 'Hamad', 'Latifa', 'Moza', 'Faisal', 'Imran', 'Nadia', 'Tariq', 'Huda', 'Ibrahim', 'Amal'];
const WORD = ['Dune', 'Pearl Diver', 'Dhow', 'Falcon', 'Oasis', 'Sandstone', 'Lantern', 'Saffron', 'Frankincense', 'Sea Breeze', 'Palm Frond', 'Wind Tower', 'Coral', 'Golden Hour', 'Crescent', 'Mirage', 'Date Palm', 'Majlis', 'Ghaf Tree', 'Abra', 'Sahara', 'Tidewater', 'Seashell', 'Marina Light', 'Oud', 'Cardamom', 'Desert Rose', 'Sand Grouse', 'Barjeel', 'Moonrise'];
const SU = (f) => [FAM, f], FI = (f) => [FIRST, f], WO = (f) => [WORD, f];
const PAT = {
  restaurant: [WO((x) => `${x} Grill`), FI((x) => `Bait ${x}`), SU((x) => `${x} Mandi House`), WO((x) => `The ${x} Kitchen`), FI((x) => `${x}'s Lebanese Table`), WO((x) => `${x} Seafood`), SU((x) => `Dar ${x}`)],
  fast_food: [FI((x) => `${x} Shawarma`), WO((x) => `${x} Falafel`), SU((x) => `${x} Karak & Chapati`), WO((x) => `${x} Burger Bar`), FI((x) => `${x}'s Manakish`)],
  cafe: [WO((x) => `${x} Coffee`), FI((x) => `Qahwat ${x}`), WO((x) => `${x} Karak House`), SU((x) => `${x} Roastery`)],
  bar: [WO((x) => `${x} Lounge`), WO((x) => `The ${x} Terrace`), FI((x) => `${x}'s Rooftop`)],
  bakery: [FI((x) => `${x}'s Bakery`), WO((x) => `${x} Patisserie`)],
  bank: [WO((x) => `${x} Bank`), SU((x) => `${x} Islamic Bank`), WO((x) => `First ${x} Bank`), SU((x) => `${x} Exchange`)],
  pharmacy: [WO((x) => `${x} Pharmacy`), SU((x) => `${x} Pharmacy`), FI((x) => `Al ${x} Pharmacy`)],
  convenience: [WO((x) => `${x} Mini Mart`), SU((x) => `${x} Grocery`), FI((x) => `${x} Baqala`)],
  supermarket: [WO((x) => `${x} Hypermarket`), SU((x) => `${x} Supermarket`)],
  clothes: [WO((x) => `${x} Boutique`), SU((x) => `${x} Abaya House`), FI((x) => `${x} Couture`), WO((x) => `${x} Kandura Tailors`)],
  shoes: [WO((x) => `${x} Footwear`), SU((x) => `${x} Sandals`)],
  books: [WO((x) => `${x} Books`)],
  hardware: [SU((x) => `${x} Hardware & Tools`), WO((x) => `${x} Building Materials`)],
  alcohol: [WO((x) => `${x} Cellar`)],
  optician: [SU((x) => `${x} Opticals`)],
  fitness_centre: [WO((x) => `${x} Fitness`), WO((x) => `${x} Boxing Club`), FI((x) => `${x} Yoga Studio`)],
  hotel: [WO((x) => `${x} Hotel`), WO((x) => `${x} Resort & Spa`), SU((x) => `${x} Suites`), WO((x) => `${x} Beach Hotel`)],
  hostel: [WO((x) => `${x} Backpackers`), WO((x) => `${x} Hostel`)],
  clinic: [WO((x) => `${x} Medical Centre`), SU((x) => `${x} Polyclinic`)],
  dentist: [WO((x) => `${x} Dental`)],
  mobile_phone: [WO((x) => `${x} Mobiles`)],
  electronics: [WO((x) => `${x} Electronics`)],
  jewelry: [SU((x) => `${x} Gold & Diamonds`), WO((x) => `${x} Jewellers`), FI((x) => `${x} Gold Souq`)],
  perfumery: [WO((x) => `${x} Oud & Perfumes`), SU((x) => `${x} Attar House`), FI((x) => `Dukhoon ${x}`)],
  cosmetics: [WO((x) => `${x} Beauty`)],
  beauty: [FI((x) => `${x} Ladies Salon`), WO((x) => `${x} Spa`)],
  hairdresser: [FI((x) => `${x} Gents Salon`), WO((x) => `${x} Barber`)],
  laundry: [WO((x) => `${x} Laundry`), SU((x) => `${x} Dry Cleaners`)],
  gift: [WO((x) => `${x} Souvenirs`), WO((x) => `${x} Dates & Gifts`)],
  variety_store: [WO((x) => `${x} Bazaar`)],
  tobacco: [WO((x) => `${x} Shisha Corner`)],
  pet: [FI((x) => `${x}'s Pet Shop`)],
  toys: [WO((x) => `${x} Toys`)],
  art: [SU((x) => `${x} Gallery`)],
  shop: [SU((x) => `${x} Trading`), WO((x) => `${x} General Trading LLC`), FI((x) => `${x} Store`)],
};
/** 구역 하나의 이름 짓기 — 같은 이름은 두 번 주지 않는다 (avoid: 다른 구역에서 이미 쓴 이름) */
export function makeNamer(avoid = [], salt0 = 0) {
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
