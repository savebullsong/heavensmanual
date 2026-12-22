/** 170차 서큐버스 리모델링 — 12층마다 새 모습 · 지역 이름
 *  1~12층 관문 서큐버스 (바닥까지 끌리는 진홍 치마 · 층마다 빛깔만 다르다) · 13층 아래 배급 서큐버스 (미니 레이스 원피스 · 트인 긴 겉옷)
 *  1~4층은 저마다 이름과 말씨가 있다 (이그나 · 모라 · 세벨 · 베르카) — 그 아래 층은 관문 서큐버스 공통 말씨 */
import type { Lang } from './i18n.ts';

export interface SuccLines { name: string; greet: string[]; talk: string[]; bye: string[]; poor: string; after: string; call: string[] }
export interface T170s { gate: string; ration: string; gateSub: string; rationSub: string; gateLook: string; rationLook: string; gateD: SuccLines; rationD: SuccLines }

export const X170s: Record<Lang, T170s> = {
  ko: {
    gate: '관문 서큐버스', ration: '배급 서큐버스',
    gateSub: '관문 마을의 밤을 지키는 이', rationSub: '배급 골목의 밤을 지키는 이',
    gateLook: '층마다 관문 마을에 하나씩 선 서큐버스. 검은 레이스와 바닥까지 끌리는 진홍 치마, 뒤로 감긴 뿔. 지친 영혼을 곁에 재우고 노전을 받는다.',
    rationLook: '13층 아래 배급 마을의 서큐버스. 코르셋 아래 짧게 퍼진 검은 레이스 미니스커트, 손목까지 벌어진 레이스 소매, 발목에 감긴 가는 사슬. 줄을 세우지 않는다.',
    gateD: { name: '관문 서큐버스',
      greet: ['관문을 지나온 얼굴이네. 여긴 잠깐 쉬어 가는 데야.', '아래로 갈수록 다들 말이 줄어. 너는 아직 말이 남았네.'],
      talk: ['층마다 관문이 있고, 관문마다 내가 있어. 같은 얼굴인지는 묻지 마.', '층주가 쓰러지면 문이 열려. 열린 문 앞에서 다들 한 번은 뒤를 돌아보더라.', '여기서 자고 간 영혼들은 다음 관문에서 나를 또 찾아. 버릇이 되거든.'],
      bye: ['다음 관문에서 봐.', '문은 위로도 열려. 잊지 마.'],
      poor: '관문 통행세도 못 낼 주머니네. 노전부터 채워 와.',
      after: '넘칠 만큼 채웠어. 다음 관문까지는 버틸 거야.',
      call: ['관문 앞에서 쉬어 가.', '지친 얼굴이네. 이리 와.'] },
    rationD: { name: '배급 서큐버스',
      greet: ['배급 줄에 섰다 온 얼굴이네. 여긴 줄 안 서도 돼.', '반쪽빵 값이면 하룻밤이야. 싸지?'],
      talk: ['위층에서는 내가 사람을 굶길 줄 알았대. 난 줄을 세우지 않아. 그게 다야.', '배급표 한 장에 빵 반쪽. 남은 반쪽이 어디로 갔는지 이 골목은 다 알아.', '화덕 불빛 아래선 다들 배가 고파 보여. 나도 그래. 다른 쪽으로.'],
      bye: ['다음 배급 땐 줄 맨 앞에서 기다릴게.', '가 봐. 빵 냄새가 따라갈 거야.'],
      poor: '빈 배급표로는 안 돼. 노전을 가져와.',
      after: '배부르게 채웠어. 넘치는 건 내 몫에서 덜어 준 거야.',
      call: ['줄 서지 말고 이리 와.', '배고픈 얼굴이네.'] },
  },
  th: {
    gate: 'ซัคคิวบัสประตูด่าน', ration: 'ซัคคิวบัสแจกปันส่วน',
    gateSub: 'ผู้เฝ้าค่ำคืนของหมู่บ้านประตูด่าน', rationSub: 'ผู้เฝ้าค่ำคืนของตรอกแจกปันส่วน',
    gateLook: 'ซัคคิวบัสที่ยืนอยู่หมู่บ้านประตูด่านชั้นละหนึ่งตน ลูกไม้สีดำ กระโปรงแดงเข้มยาวลากพื้น เขาโค้งไปด้านหลัง ให้วิญญาณที่อ่อนล้านอนพักข้างกายแล้วรับโอบอล',
    rationLook: 'ซัคคิวบัสแห่งหมู่บ้านแจกปันส่วนใต้ชั้น 13 มินิสเกิร์ตลูกไม้สีดำบานสั้นใต้คอร์เซ็ต แขนเสื้อลูกไม้บานถึงข้อมือ โซ่เส้นเล็กพันข้อเท้า เธอไม่ให้ใครต่อแถว',
    gateD: { name: 'ซัคคิวบัสประตูด่าน',
      greet: ['หน้าตาเหมือนเพิ่งผ่านประตูด่านมาเลยนะ ที่นี่แค่แวะพักสักครู่', 'ยิ่งลงลึกทุกคนก็ยิ่งพูดน้อยลง เจ้ายังมีคำพูดเหลืออยู่'],
      talk: ['ทุกชั้นมีประตูด่าน และทุกประตูด่านมีข้า อย่าถามว่าหน้าเดียวกันไหม', 'พอเจ้าชั้นล้ม ประตูก็เปิด หน้าประตูที่เปิดแล้ว ทุกคนจะหันกลับไปมองสักครั้ง', 'วิญญาณที่นอนพักที่นี่จะตามหาข้าอีกที่ประตูด่านถัดไป มันติดเป็นนิสัย'],
      bye: ['เจอกันที่ประตูด่านถัดไป', 'ประตูเปิดขึ้นข้างบนก็ได้นะ อย่าลืม'],
      poor: 'เงินที่เจ้ามียังไม่พอจ่ายค่าผ่านด่านเลย ไปหาโอบอลมาให้พอก่อน',
      after: 'เติมจนล้นแล้ว พอให้ทนถึงประตูด่านถัดไป',
      call: ['แวะพักหน้าประตูด่านก่อน', 'หน้าตาอ่อนล้านะ มานี่'] },
    rationD: { name: 'ซัคคิวบัสแจกปันส่วน',
      greet: ['หน้าตาเหมือนเพิ่งไปต่อแถวแจกปันส่วนมา ที่นี่ไม่ต้องต่อแถว', 'ราคาขนมปังครึ่งก้อนแลกหนึ่งคืน ถูกใช่ไหม'],
      talk: ['ชั้นบนนึกว่าข้าจะปล่อยให้คนอดอยาก ข้าแค่ไม่ให้ใครต่อแถว แค่นั้นเอง', 'บัตรปันส่วนหนึ่งใบได้ขนมปังครึ่งก้อน อีกครึ่งหายไปไหน ตรอกนี้รู้กันทั้งนั้น', 'ใต้แสงเตาอบใครๆ ก็ดูหิว ข้าก็หิว คนละแบบน่ะ'],
      bye: ['แจกรอบหน้าข้าจะรอที่หัวแถว', 'ไปเถอะ กลิ่นขนมปังจะตามเจ้าไป'],
      poor: 'บัตรปันส่วนเปล่าใช้ไม่ได้ เอาโอบอลมา',
      after: 'เติมจนอิ่มแล้ว ส่วนที่ล้นข้าแบ่งจากส่วนของข้าเอง',
      call: ['ไม่ต้องต่อแถว มานี่', 'หน้าตาหิวโหยนะ'] },
  },
  en: {
    gate: 'Gate Succubus', ration: 'Ration Succubus',
    gateSub: 'Keeper of the gate village’s nights', rationSub: 'Keeper of the ration alley’s nights',
    gateLook: 'One stands in every floor’s gate village. Black lace, a crimson skirt trailing the ground, horns curling back. She lets tired souls sleep beside her for obols.',
    rationLook: 'The succubus of the ration villages below the 13th floor. A short flared black lace miniskirt under a corset, lace sleeves that bell out at the wrist, a thin chain around one ankle. She never makes anyone queue.',
    gateD: { name: 'Gate Succubus',
      greet: ['You look like you just came through the gate. This is only a rest stop.', 'The deeper they go, the less they talk. You still have words left.'],
      talk: ['Every floor has a gate, and every gate has me. Don’t ask if it’s the same face.', 'When the floor lord falls, the gate opens. Everyone looks back once at an open gate.', 'Souls who slept here look for me again at the next gate. It becomes a habit.'],
      bye: ['See you at the next gate.', 'Gates open upward too. Remember that.'],
      poor: 'You can’t even pay the gate toll. Fill your purse with obols first.',
      after: 'Filled to overflowing. That should last you to the next gate.',
      call: ['Rest a while by the gate.', 'You look worn out. Come here.'] },
    rationD: { name: 'Ration Succubus',
      greet: ['You look like you came from the ration line. No queue here.', 'A night for the price of half a loaf. Cheap, isn’t it?'],
      talk: ['Upstairs they thought I’d starve people. I just don’t make anyone queue. That’s all.', 'One ration card, half a loaf. This whole alley knows where the other half went.', 'Under the oven light everyone looks hungry. So do I. A different kind.'],
      bye: ['Next ration day, I’ll wait at the front of the line.', 'Go on. The smell of bread will follow you.'],
      poor: 'An empty ration card won’t do. Bring obols.',
      after: 'Filled you up. The overflow came out of my own share.',
      call: ['Skip the queue. Come here.', 'You look hungry.'] },
  },
};
/** 그 층 서큐버스의 지역 이름 (1~12층 관문 · 13층 아래 배급) */
export const succRegion = (floor: number): 'gate' | 'ration' => (floor >= 13 ? 'ration' : 'gate');
/** 그 층 서큐버스의 말씨: 1~4층은 제 이름과 말씨 (이름 앞에 지역 이름을 붙인다) · 5~12층 관문 공통 · 13층 아래 배급 */
export function succLines(floor: number, lang: Lang, own: SuccLines[]): SuccLines {
  const X = X170s[lang];
  if (floor >= 13) return X.rationD;
  if (floor >= 1 && floor <= 4 && own[floor - 1]) { const o = own[floor - 1], nm = o.name.split(' · ')[1]; return { ...o, name: nm ? `${X.gate} · ${nm}` : X.gate }; }
  return X.gateD;
}
