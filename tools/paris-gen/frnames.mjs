// 172차: 파리 가게 이름 — 이 세상에 없는 프랑스어 이름을 업종마다 지어 붙인다 (상표 · 실제 유명 가게 이름은 쓰지 않는다).
// 예전(160차)엔 업종마다 이름이 한두 개뿐이라 같은 이름이 거리에 여러 번 붙었다 (책방 일곱 곳이 모두 'Librairie Colette').
// 같은 구역 안에서 한 이름은 한 번만 — 업종 틀(Maison · Atelier · Bottier …)과 성 · 이름을 차례로 엮는다.
const SUR = ['Aubrac', 'Delaunay', 'Fauré', 'Lenoir', 'Vauclair', 'Brienne', 'Rivière', 'Moreau', 'Girard', 'Lefèvre', 'Roussel', 'Bonnard', 'Chevalier', 'Fontaine', 'Marchand', 'Perrin', 'Morel', 'Mercier', 'Rolland', 'Barbier', 'Dumont', 'Renaud', 'Arnaud', 'Lemoine', 'Vasseur', 'Masson', 'Royer', 'Tessier', 'Aubert', 'Laporte', 'Delorme', 'Besson', 'Guillot', 'Joly', 'Leroux', 'Verdier', 'Charpentier', 'Bertin', 'Marchal', 'Prévost', 'Langlois', 'Delattre', 'Ferrand', 'Belmont', 'Duclos', 'Montclair', 'Lavigne', 'Sorel', 'Corbin', 'Mareuil', 'Lussac', 'Bréval', 'Vernet', 'Sauval', 'Thévenot', 'Clairmont', 'Valmont', 'Mathis'];
const FIRST = ['Lucienne', 'Margaux', 'Armand', 'Hortense', 'Odile', 'Clémence', 'Bastien', 'Solène', 'Anaïs', 'Léon', 'Marcel', 'Ondine', 'Céleste', 'Joséphine', 'Adèle', 'Bérénice', 'Delphine', 'Éloïse', 'Garance', 'Héloïse', 'Inès', 'Lisette', 'Mathilde', 'Noémie', 'Ophélie', 'Philomène', 'Rosalie', 'Sidonie', 'Victoire', 'Yvette', 'Zélie', 'Aurèle', 'Basile', 'Cyprien', 'Émile', 'Félix', 'Gaspard', 'Honoré', 'Isidore', 'Jules', 'Maxence', 'Octave', 'Prosper', 'Raphaël', 'Tristan', 'Augustin', 'Bertrand', 'Firmin', 'Léontine', 'Apolline', 'Clotilde', 'Ernestine', 'Albane', 'Blanche', 'Colombe', 'Eugénie', 'Faustine', 'Théo', 'Gérard'];
const TREES = ['Tilleuls', 'Platanes', 'Marronniers', 'Acacias', 'Glycines', 'Lilas'];
/** 모음 · 묵음 h 앞의 de 는 d’ 로 줄인다 (d’Éloïse · d’Hortense) */
const de = (nm) => (/^[AEÉÈIOUYHÂÎÔŒ]/i.test(nm) ? `d’${nm}` : `de ${nm}`);
// 업종 → 이름 틀: 틀마다 [쓰는 이름 목록, 그 목록의 이름으로 짓는 법]
const SU = (f) => [SUR, f], FI = (f) => [FIRST, f];
const PAT = {
  clothes: [SU((x) => `Maison ${x}`), FI((x) => `Atelier ${x}`), FI((x) => `${x} Paris`), FI((x) => `Boutique ${x}`), SU((x) => `Couture ${x}`), SU((x) => `${x} & Fils`), FI((x) => `Les Habits ${de(x)}`)],
  shoes: [FI((x) => `Bottier ${x}`), FI((x) => `Souliers ${x}`), SU((x) => `Chaussures ${x}`), FI((x) => `Le Pas ${de(x)}`)],
  jewelry: [SU((x) => `Joaillerie ${x}`), FI((x) => `Bijoux ${x}`), SU((x) => `Orfèvrerie ${x}`)],
  perfumery: [FI((x) => `Parfums ${x}`), SU((x) => `Maison de Parfum ${x}`), FI((x) => `Senteurs ${de(x)}`)],
  cosmetics: [FI((x) => `Beauté ${x}`), FI((x) => `Institut ${x}`), SU((x) => `Cosmétiques ${x}`)],
  beauty: [FI((x) => `Salon ${x}`)],
  bag: [SU((x) => `Maroquinerie ${x}`)],
  optician: [SU((x) => `Optique ${x}`), FI((x) => `Lunetterie ${x}`), FI((x) => `L’Œil ${de(x)}`)],
  pharmacy: [SU((x) => `Pharmacie ${x}`), SU((x) => `Grande Pharmacie ${x}`)],
  books: [SU((x) => `Librairie ${x}`), FI((x) => `Le Bouquiniste ${x}`), FI((x) => `Livres & Thé ${x}`)],
  bakery: [FI((x) => `Boulangerie ${x}`), FI((x) => `Au Pain ${de(x)}`), SU((x) => `Fournil ${x}`)],
  pastry: [FI((x) => `Pâtisserie ${x}`)],
  cafe: [FI((x) => `Café ${x}`), [TREES, (x) => `Café des ${x}`], FI((x) => `Le Café ${de(x)}`)],
  restaurant: [FI((x) => `Brasserie ${x}`), FI((x) => `Chez ${x}`), FI((x) => `Le Bistrot ${de(x)}`), FI((x) => `La Table ${de(x)}`), SU((x) => `L’Auberge ${x}`), SU((x) => `Maison ${x}`)],
  theatre: [[['des Saisons'], (x) => `Théâtre ${x}`], SU((x) => `Théâtre ${x}`), FI((x) => `Petit Théâtre ${x}`)],
  school: [FI((x) => `École de Danse ${x}`)],
  mall: [SU((x) => `Passage ${x}`)],
  hostel: [SU((x) => `Auberge ${x}`)],
  hotel: [SU((x) => `Hôtel ${x}`)],
};
/** 구역 하나의 이름 짓기 — makeNamer()로 만든 nameFor(t)는 같은 이름을 두 번 주지 않고, 같은 업종 안에서는 성 · 이름도 겹치지 않게 돌린다 */
export function makeNamer() {
  const used = new Set(), count = {}, bases = {};
  let salt = 0;
  return (t) => {
    const pats = PAT[t] ?? PAT.clothes;
    const seen = (bases[t] ??= new Set());
    for (let tries = 0; tries < 600; tries++) {
      const n = (count[t] = (count[t] ?? -1) + 1);
      const [list, mk] = pats[n % pats.length];
      const base = list[(Math.floor(n / pats.length) * 17 + (t.length * 7 + n * 5) + salt) % list.length];
      if (seen.has(base) && list.length > 1 && tries < 300) continue; // 같은 업종에 같은 성 · 이름은 한 번
      const nm = mk(base);
      if (used.has(nm)) continue;
      used.add(nm); seen.add(base); salt += 3;
      return nm;
    }
    throw new Error(`이름이 모자란다: ${t}`);
  };
}
