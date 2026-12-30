/**
 * 346차 권갑과 글러브 — 두 손에 끼는 무기 두 갈래 (한곳에서 셈한다)
 *   밧줄 권갑('muay' · 까드 츠억): 주먹과 발차기를 섞는다. 공격속도 1.56 · 힘만 탄다 · 발차기(열에 네댓)는 45% 더 아프다.
 *   권투 글러브('box'): 주먹만, 두 손을 번갈아. 공격속도 1.82 — 이 세계에서 가장 빠르다 · 힘과 민첩을 똑같이 탄다.
 * 한 대는 가볍다: 스탯 몫이 한손 무기의 6할(권갑) · 절반(글러브 — 두 스탯을 더하니까). 그래서
 *   - 맨살 · 옷가지뿐인 것(방어가 얇은 것)과 '맨손' 약점에는 한손 무기보다 세고,
 *   - 갑옷에는 약하다 (한 대가 작을수록 방어에 더 많이 먹힌다 — rules.ts armored).
 * 초당 스탯 몫: 한손 1.00 · 양손 0.84 · 쌍검 1.28 · 권갑 1.12 · 글러브 0.91 (힘 + 민첩의 합으로) — 13층 악마에게 초당: 힘 60 · 민첩 20이면 한손 143 · 쌍검 172 · 글러브 142, 반반이면 106 · 126 · 142.
 * 두 손을 다 쓰니 방패는 들 수 없다. 방어에 붙는 약점은 '맨손'. 쇳조각 · 파편을 바른 것(edge)은 '날붙이' 약점도 함께 본다.
 * 몽콘 · 쁘라찌앗 · 와이크루의 공격력은 3분의 1만 얹힌다 (맨손의 덤을 그대로 주면 한 대가 두 배로 자주 더해진다). 얼음공장의 문지기는 이 둘만은 맡기지 않아도 들여보낸다.
 */
import type { Lang } from './i18n.ts';
export type GloveKind = 'muay' | 'box';
/** 간격 배수 (공격속도 1.00 = 0.62초) */
export const GLOVE_GAP: Record<GloveKind, number> = { muay: 0.64, box: 0.55 };
/** 스탯이 한 대에 더하는 몫 (한손 근접 = 힘 × 1.3) */
export const GLOVE_STAT: Record<GloveKind, number> = { muay: 0.6, box: 0.5 };
export function gloveStat(k: GloveKind, s: { str: number; agi: number }): number { return Math.round((k === 'box' ? s.str + s.agi : s.str) * 1.3 * GLOVE_STAT[k]); }
/** 권갑의 발차기: 섞이는 몫 · 더 아픈 몫 */
export const GLOVE_KICK_P = 0.45, GLOVE_KICK = 1.45;
/** 한 대의 평균 배수 (초당 피해 · 자리를 비운 몸) */
export const gloveAvg = (k: GloveKind | undefined) => (k === 'muay' ? 1 + GLOVE_KICK_P * (GLOVE_KICK - 1) : 1);
/** 맨손 장신구(몽콘 · 쁘라찌앗)와 와이크루의 공격력이 얹히는 몫 */
export const GLOVE_FIST = 0.35;
/** 몸에 그리는 조각 */
export const GLOVE_ART: Record<GloveKind, string> = { muay: 'ropewrap', box: 'boxmitt' };
export const GLOVE_TX: Record<Lang, { muay: string; box: string; edge: string; fist: string; tag: Record<GloveKind, string> }> = {
  ko: { muay: '양손 · 주먹과 발차기 · 힘 · 발차기는 45% 더 아프다', box: '양손 · 주먹만 · 가장 빠르다 · 힘과 민첩이 함께 공격력이 된다', edge: '날붙이 약점에도 통한다', fist: '권갑 · 글러브를 끼면 3분의 1만', tag: { muay: '밧줄 권갑', box: '권투 글러브' } },
  th: { muay: 'สองมือ · หมัดและเตะ · ใช้พลัง · ลูกเตะแรงขึ้น 45%', box: 'สองมือ · หมัดอย่างเดียว · เร็วที่สุด · พลังและความคล่องแคล่วเพิ่มพลังโจมตีเท่ากัน', edge: 'ได้ผลกับตัวที่แพ้ของมีคมด้วย', fist: 'ถ้าสวมคาดเชือกหรือนวม ได้แค่หนึ่งในสาม', tag: { muay: 'คาดเชือก', box: 'นวมชกมวย' } },
  en: { muay: 'Two hands · punches and kicks · Strength · kicks hit 45% harder', box: 'Two hands · punches only · the fastest of all · Strength and Agility both add damage', edge: 'Also counts against a weakness to blades', fist: 'only a third while wearing wraps or gloves', tag: { muay: 'Rope wraps', box: 'Boxing gloves' } },
};
