// 외형 고르기 창: 따로 확대한 그림 없이, 방 안(또는 거리)의 캐릭터가 바로 바뀐다
// 98차: 맨 위에 국적(이 게임의 클래스 — 겉모습은 그대로) · 상의 · 하의는 처음 옷(물건)으로 고른다 · 아래에 국적이 이 도시에서 뜻하는 것 한 줄
import { HAIR_STYLES, SKIN_COLORS, HAIR_COLORS, TOP_COLORS, BOTTOM_COLORS, BUILD_COUNT, type Look, type Outfit } from './character.ts';
import { t, lang } from './i18n.ts';
import { X262 } from './i262.ts';

export interface Region {
  id: string;
  label: string;
  ready: boolean;
}
/** 98차 처음 옷 하나: 물건 키 · 이름 · 몸에 보일 빛 (치마면 몸에 입힐 방어구 층) */
export interface WearOpt { key: string; label: string; col: string; armor?: string }
export interface LookPick { nation?: string; top?: string; legs?: string }
export interface LookPanelOpts {
  title: string;
  confirm: string;
  outfits?: Outfit[]; // 고를 수 있는 차림 (둘 이상일 때만 줄이 생긴다)
  regions?: Region[];
  /** 98차 국적 (이름) — 고른 국적에 모국 도시가 있으면 지역도 그 도시로 */
  nations?: { id: string; label: string; home?: string; /** 262차 찾기에 쓰는 다른 이름들 (세 언어 · 코드) */ alt?: string }[];
  nation?: string;
  tops?: WearOpt[];
  bottoms?: WearOpt[];
  /** 처음에 보일 옷 (물건 키) */
  wear?: LookPick;
  /** 고른 국적 · 지역이 뜻하는 것 한 줄 (지역을 고르지 않는 창이면 region은 없다) */
  note?: (nation: string, region: string | undefined, outfit: Outfit) => string;
  onChange: (look: Look, armor: string[]) => void;
  onTurn: () => void;
  onDone: (look: Look, region?: string, pick?: LookPick) => void;
  cancel?: string; // 34차: 환생 상담에서 그만두기
  /** 163차 헤럴드 성형: 몸(체형 · 피부 · 머리 · 머리색)만 — 성별 · 옷 · 차림 줄은 없다 */
  bodyOnly?: boolean;
  onCancel?: () => void;
}

export function openLookPanel(host: HTMLElement, initial: Look, o: LookPanelOpts): () => void {
  const L = t();
  const look: Look = { ...initial };
  const regs = o.regions ?? [];
  const nats = o.nations ?? [];
  const tops = o.tops ?? [], bots = o.bottoms ?? [];
  let regionIdx = 0, natIdx = Math.max(0, nats.findIndex((n) => n.id === o.nation)), topIdx = Math.max(0, tops.findIndex((w) => w.key === o.wear?.top)), botIdx = Math.max(0, bots.findIndex((w) => w.key === o.wear?.legs));
  const ok = document.createElement('button');
  const el = document.createElement('div');
  el.className = 'look-panel';
  const title = document.createElement('h2');
  title.textContent = o.title;
  el.appendChild(title);
  const shows: (() => void)[] = [];

  type Row = { label: string; count: number; get: () => number; set: (v: number) => void; name: (v: number) => string; swatch?: string[]; off?: (v: number) => boolean; both?: boolean; drop?: boolean };
  const rows: Row[] = [];
  if (nats.length) rows.push({ label: L.nation, count: nats.length, get: () => natIdx, set: (v) => {
    natIdx = v;
    const home = nats[v].home, k = regs.findIndex((r) => r.id === home && r.ready);
    if (k >= 0) regionIdx = k; // 모국 도시가 있으면 그 도시에서 태어난다 (지역 줄에서 다시 바꿀 수 있다)
  }, name: (v) => nats[v].label, drop: true }); // 262차: 국적은 스무 나라 — 화살표로 하나씩 넘기던 것을 찾기 되는 드롭다운으로
  if (!o.bodyOnly) rows.push({ label: L.sex, count: 2, get: () => (look.sex === 'f' ? 0 : 1), set: (v) => (look.sex = v === 0 ? 'f' : 'm'), name: (v) => (v === 0 ? L.female : L.male) });
  rows.push(
    { label: L.build, count: BUILD_COUNT, get: () => look.build, set: (v) => (look.build = v), name: (v) => L.builds[v] },
    { label: L.skin, count: SKIN_COLORS.length, get: () => look.skin, set: (v) => (look.skin = v), name: (v) => `${v + 1}`, swatch: SKIN_COLORS },
    { label: L.hair, count: HAIR_STYLES.length, get: () => look.hair, set: (v) => (look.hair = v), name: (v) => L.hairs[v] },
    { label: L.hairColor, count: HAIR_COLORS.length, get: () => look.hairColor, set: (v) => (look.hairColor = v), name: (v) => `${v + 1}`, swatch: HAIR_COLORS },
  );
  // 98차: 상의 · 하의 — 처음 옷이 있으면 물건으로 (이름과 빛), 없으면 예전처럼 빛만
  if (o.bodyOnly) { /* 성형: 옷 줄 없음 */ } else if (tops.length) rows.push({ label: L.top, count: tops.length, get: () => topIdx, set: (v) => (topIdx = v), name: (v) => tops[v].label, swatch: tops.map((w) => w.col), both: true });
  else rows.push({ label: L.top, count: TOP_COLORS.length, get: () => look.top, set: (v) => (look.top = v), name: (v) => `${v + 1}`, swatch: TOP_COLORS });
  if (o.bodyOnly) { /* 성형 */ } else if (bots.length) rows.push({ label: L.bottom, count: bots.length, get: () => botIdx, set: (v) => (botIdx = v), name: (v) => bots[v].label, swatch: bots.map((w) => w.col), both: true });
  else rows.push({ label: L.bottom, count: BOTTOM_COLORS.length, get: () => look.bottom, set: (v) => (look.bottom = v), name: (v) => `${v + 1}`, swatch: BOTTOM_COLORS });
  const outs = o.outfits ?? [];
  if (outs.length > 1 && !o.bodyOnly) rows.push({ label: L.outfit, count: outs.length, get: () => Math.max(0, outs.indexOf(look.outfit ?? 'casual')), set: (v) => (look.outfit = outs[v]), name: (v) => (L.outfits as Record<string, string>)[outs[v]] });
  if (regs.length) rows.push({ label: L.region, count: regs.length, get: () => regionIdx, set: (v) => (regionIdx = v), name: (v) => (regs[v].ready ? regs[v].label : `${regs[v].label} (${L.soon})`), off: (v) => !regs[v].ready });
  const note = document.createElement('p');
  note.className = 'look-note';
  /** 미리 보기: 고른 처음 옷을 입힌 몸 (차림이 우비 · 환자복이면 옷은 가방으로 — 몸에는 차림 그대로) */
  const preview = (): { look: Look; armor: string[] } => {
    const out: Look = { ...look, cols: { ...(look.cols ?? {}) } };
    const armor: string[] = [];
    if ((look.outfit ?? 'casual') === 'casual') {
      const tp = tops[topIdx], bt = bots[botIdx], cols = out.cols as Record<number, string>;
      if (tp) cols[3] = tp.col;
      if (bt?.armor) { armor.push(bt.armor); cols[4] = '#2a2026'; } // 치마 밑은 검은 스타킹 (bodyLook과 같다)
      else if (bt) cols[4] = bt.col;
    }
    return { look: out, armor };
  };
  const refresh = () => {
    for (const f of shows) f();
    const txt = o.note && nats.length ? o.note(nats[natIdx].id, regs.length ? regs[regionIdx]?.id : undefined, look.outfit ?? 'casual') : '';
    note.textContent = txt; note.hidden = !txt;
    const p = preview(); o.onChange(p.look, p.armor);
  };
  for (const r of rows) {
    if (r.drop) { el.appendChild(dropRow(r)); continue; }
    const row = document.createElement('div');
    row.className = 'opt';
    const label = document.createElement('span');
    label.className = 'opt-label';
    label.textContent = r.label;
    const prev = document.createElement('button');
    prev.textContent = '◀';
    prev.setAttribute('aria-label', `${r.label} −`);
    const val = document.createElement('span');
    val.className = 'opt-value';
    const next = document.createElement('button');
    next.textContent = '▶';
    next.setAttribute('aria-label', `${r.label} +`);
    const show = () => {
      const v = r.get();
      val.textContent = '';
      if (r.swatch) {
        const sw = document.createElement('i');
        sw.className = 'swatch';
        sw.style.background = r.swatch[v];
        val.appendChild(sw);
        if (r.both) { const nm = document.createElement('span'); nm.className = 'opt-name'; nm.textContent = r.name(v); val.appendChild(nm); }
      } else val.textContent = r.name(v);
      val.classList.toggle('off', !!r.off?.(v));
      val.classList.toggle('named', !!r.both);
      const blocked = regs.length > 0 && !regs[regionIdx].ready;
      ok.disabled = blocked;
    };
    shows.push(show);
    const change = (d: number) => { r.set((r.get() + d + r.count) % r.count); refresh(); };
    prev.onclick = () => change(-1);
    next.onclick = () => change(1);
    show();
    row.append(label, prev, val, next);
    el.appendChild(row);
  }
  el.appendChild(note);
  /** 262차 드롭다운 줄: 누르면 아래로 목록과 찾기 칸이 열린다 (세 언어 이름 · 나라 코드로 찾는다) · 밖을 누르거나 Esc면 닫힌다 */
  function dropRow(r: Row): HTMLElement {
    const X = X262[lang()];
    const row = document.createElement('div'); row.className = 'opt opt-drop-row';
    const label = document.createElement('span'); label.className = 'opt-label'; label.textContent = r.label;
    const btn = document.createElement('button'); btn.className = 'opt-drop'; btn.type = 'button';
    const shown = () => { btn.textContent = ''; const nm = document.createElement('span'); nm.textContent = r.name(r.get()); const ar = document.createElement('i'); ar.textContent = '▾'; btn.append(nm, ar); };
    shows.push(shown);
    let pop: HTMLElement | null = null;
    const close = () => { pop?.remove(); pop = null; btn.classList.remove('open'); removeEventListener('pointerdown', outside, true); removeEventListener('keydown', key, true); };
    const outside = (e: Event) => { if (pop && !pop.contains(e.target as Node) && e.target !== btn && !btn.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    btn.onclick = () => {
      if (pop) { close(); return; }
      pop = document.createElement('div'); pop.className = 'opt-pop';
      const q = document.createElement('input'); q.type = 'search'; q.placeholder = X.natSearch; q.autocomplete = 'off';
      const list = document.createElement('div'); list.className = 'opt-pop-list';
      const fill = () => {
        list.innerHTML = '';
        const k = q.value.trim().toLowerCase();
        let n = 0;
        for (let v = 0; v < r.count; v++) {
          const hay = `${r.name(v)} ${nats[v]?.alt ?? ''}`.toLowerCase();
          if (k && !hay.includes(k)) continue;
          const it = document.createElement('button'); it.type = 'button'; it.className = 'opt-pop-item' + (v === r.get() ? ' on' : '');
          it.textContent = r.name(v);
          if (nats[v]?.home) { const h = document.createElement('small'); h.textContent = regs.find((g) => g.id === nats[v].home)?.label ?? ''; if (h.textContent) it.appendChild(h); } // 모국 도시가 있는 나라는 그 도시 이름을 곁에
          it.onclick = () => { r.set(v); refresh(); close(); };
          list.appendChild(it); n++;
        }
        if (!n) { const e = document.createElement('p'); e.className = 'opt-pop-none'; e.textContent = X.natNone; list.appendChild(e); }
      };
      q.oninput = fill;
      q.onkeydown = (e) => { if (e.key === 'Enter') { (list.querySelector('.opt-pop-item') as HTMLButtonElement | null)?.click(); } };
      pop.append(q, list);
      row.after(pop);
      btn.classList.add('open');
      fill();
      (list.querySelector('.opt-pop-item.on') as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
      if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => q.focus(), 20); // 휴대폰은 자판이 목록을 가리지 않게
      addEventListener('pointerdown', outside, true); addEventListener('keydown', key, true);
    };
    shown();
    row.append(label, btn);
    return row;
  }
  const actions = document.createElement('div');
  actions.className = 'look-actions';
  const turn = document.createElement('button');
  turn.textContent = L.turn;
  turn.onclick = () => o.onTurn();
  ok.className = 'primary';
  ok.textContent = o.confirm;
  ok.onclick = () => { el.remove(); o.onDone({ ...look }, regs[regionIdx]?.id, { nation: nats[natIdx]?.id, top: tops[topIdx]?.key, legs: bots[botIdx]?.key }); };
  actions.append(turn);
  if (o.cancel && o.onCancel) { const no = document.createElement('button'); no.textContent = o.cancel; no.onclick = () => { el.remove(); o.onCancel!(); }; actions.append(no); }
  actions.append(ok);
  el.appendChild(actions);
  host.appendChild(el);
  // 처음 보이는 국적의 모국 도시를 지역으로 (정해 둔 지역이 따로 있어도 국적이 먼저)
  if (nats.length) { const k = regs.findIndex((r) => r.id === nats[natIdx].home && r.ready); if (k >= 0) regionIdx = k; }
  refresh();
  return () => el.remove();
}

/** 창이 가리는 크기 (넓은 화면은 오른쪽, 좁은 화면은 아래) */
export function lookPanelInsets(): { right: number; bottom: number } {
  return window.innerWidth >= 760 ? { right: 340, bottom: 0 } : { right: 0, bottom: Math.round(window.innerHeight * 0.48) };
}
