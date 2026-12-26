// 311차 바바오요 가게 이름 — 이 세상에 없는 이름을 업종마다 지어 붙인다 (지도의 실제 상호 · 상표 · 유명 인물 이름은 쓰지 않는다).
// aenames.mjs와 같은 방식. 과야스 분지의 강 · 나무 · 새 · 물고기 이름과 흔한 성 · 이름을 섞는다.
const FAM = ['Montoya', 'Cedeño', 'Zambrano', 'Villacís', 'Litardo', 'Burgos', 'Coello', 'Sandoya', 'Troya', 'Vera', 'Macías', 'Carriel', 'Onofre', 'Plúas', 'Bajaña', 'Espinel', 'Franco', 'Icaza', 'Jácome', 'Lozano', 'Moreira', 'Navarrete', 'Piguave', 'Quinto', 'Rugel', 'Salvatierra', 'Tigua', 'Ube', 'Vinces', 'Yépez'];
const FIRST = ['Doña Chela', 'Don Lucho', 'Rosita', 'Ñaño Beto', 'Mechita', 'Tío Pepe', 'Lupita', 'Don Galo', 'Martita', 'Ñaña Lola', 'Don Segundo', 'Charito', 'Compadre Wacho', 'Doña Pancha', 'Maruja', 'Don Eloy', 'Nelly', 'Doña Zoila', 'Chabuca', 'Don Néstor'];
const WORD = ['El Guayacán', 'La Garza', 'El Balsero', 'Río Manso', 'La Ribera', 'El Samán', 'La Creciente', 'Flor de Arroz', 'El Cacaotal', 'La Pepa de Oro', 'El Chirincho', 'La Canoa', 'Tres Ríos', 'El Mangle', 'La Balsa', 'El Montuvio', 'Luna Llena', 'El Tamarindo', 'La Iguana', 'El Remanso', 'La Hamaca', 'Viento Sur', 'El Pechiche', 'La Mazorca', 'El Ceibo', 'Agua Clara', 'La Colmena', 'El Lagarto', 'La Correntada', 'El Muelle'];
const SU = (f) => [FAM, f], FI = (f) => [FIRST, f], WO = (f) => [WORD, f];
const PAT = {
  restaurant: [WO((x) => `Restaurante ${x}`), FI((x) => `Comedor ${x}`), WO((x) => `Marisquería ${x}`), FI((x) => `La Sazón de ${x}`), WO((x) => `Asadero ${x}`), FI((x) => `Picantería ${x}`)],
  fast_food: [FI((x) => `Encebollados ${x}`), FI((x) => `Bolones ${x}`), WO((x) => `Salchipapas ${x}`), FI((x) => `Empanadas ${x}`)],
  cafe: [WO((x) => `Cafetería ${x}`), WO((x) => `Heladería ${x}`), FI((x) => `Café ${x}`), WO((x) => `Fuente de Soda ${x}`)],
  bar: [WO((x) => `Bar ${x}`), WO((x) => `Karaoke ${x}`), FI((x) => `Cantina ${x}`)],
  bakery: [WO((x) => `Panadería ${x}`), FI((x) => `Panadería ${x}`)],
  bank: [WO((x) => `Banco ${x}`), WO((x) => `Cooperativa ${x}`)],
  pharmacy: [WO((x) => `Farmacia ${x}`), SU((x) => `Farmacia ${x}`)],
  convenience: [WO((x) => `Tienda ${x}`), FI((x) => `Despensa ${x}`), SU((x) => `Minimarket ${x}`)],
  supermarket: [WO((x) => `Comisariato ${x}`), WO((x) => `Supermercado ${x}`)],
  clothes: [WO((x) => `Almacén ${x}`), SU((x) => `Creaciones ${x}`), FI((x) => `Boutique ${x}`), SU((x) => `Confecciones ${x}`)],
  shoes: [SU((x) => `Calzado ${x}`), WO((x) => `Zapatería ${x}`)],
  books: [WO((x) => `Librería ${x}`), SU((x) => `Papelería ${x}`)],
  toys: [WO((x) => `Juguetería ${x}`), WO((x) => `Bazar ${x}`)],
  hardware: [SU((x) => `Ferretería ${x}`), WO((x) => `Ferretería ${x}`)],
  optician: [SU((x) => `Óptica ${x}`)],
  fitness_centre: [WO((x) => `Gimnasio ${x}`)],
  hotel: [WO((x) => `Hotel ${x}`), SU((x) => `Hotel ${x}`)],
  hostel: [WO((x) => `Hostal ${x}`), FI((x) => `Residencial ${x}`)],
  clinic: [WO((x) => `Clínica ${x}`), SU((x) => `Centro Médico ${x}`)],
  dentist: [SU((x) => `Dental ${x}`)],
  mobile_phone: [WO((x) => `Celulares ${x}`), SU((x) => `Recargas ${x}`)],
  electronics: [WO((x) => `Electro ${x}`), SU((x) => `Electrodomésticos ${x}`)],
  jewelry: [SU((x) => `Joyería ${x}`)],
  beauty: [FI((x) => `Gabinete ${x}`), WO((x) => `Spa ${x}`)],
  hairdresser: [FI((x) => `Barbería ${x}`), WO((x) => `Barbería ${x}`)],
  laundry: [WO((x) => `Lavandería ${x}`)],
  pet: [WO((x) => `Agropecuaria ${x}`), SU((x) => `Balanceados ${x}`)],
  shop: [SU((x) => `Comercial ${x}`), WO((x) => `Comercial ${x}`), SU((x) => `Repuestos ${x}`)],
};
export function makeNamer(salt0 = 0) {
  const used = new Set(), count = {}, bases = {}; let salt = salt0;
  return (t) => {
    const pats = PAT[t] ?? PAT.shop, seen = (bases[t] ??= new Set());
    for (let tries = 0; tries < 900; tries++) {
      const n = (count[t] = (count[t] ?? -1) + 1), [list, mk] = pats[n % pats.length];
      const base = list[(Math.floor(n / pats.length) * 7 + t.length * 5 + n * 3 + salt) % list.length];
      if (seen.has(base) && tries < 400) continue;
      const nm = mk(base); if (used.has(nm)) continue;
      used.add(nm); seen.add(base); salt += 3; return nm;
    }
    return `Comercial ${used.size}`;
  };
}
