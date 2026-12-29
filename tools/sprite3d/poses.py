"""동작 정의. 각 장면 = {뼈: [(축, 각도)]}, 축은 처음 자세 기준 세계축 (앞 = -Y, 왼쪽 = +X).
X 음수 = 앞으로 듦, Z 양수 = 왼쪽으로 돎. 'pitch' = 몸 전체를 뒤로 눕히는 각도 (쓰러짐)."""
import math

def walk(t, mode='u'):
    s, c = math.sin(2 * math.pi * t), math.cos(2 * math.pi * t)
    kl = 8 + 44 * max(0, c) ** 1.5; kr = 8 + 44 * max(0, -c) ** 1.5
    tl, tr = -28 * s, 28 * s
    P = {
        'thigh.L': [('X', tl)], 'thigh.R': [('X', tr)],
        'shin.L': [('X', kl)], 'shin.R': [('X', kr)],
        'foot.L': [('X', -(tl + kl) * .8)], 'foot.R': [('X', -(tr + kr) * .8)],
        'hips': [('Z', -4 * s)], 'spine': [('X', -4), ('Z', 7 * s)], 'head': [('Z', -5 * s)],
        'upper_arm.L': [('X', 22 * s), ('Y', -6)], 'upper_arm.R': [('X', -22 * s), ('Y', 6)],
        'forearm.L': [('X', -(10 + 16 * max(0, -s)))], 'forearm.R': [('X', -(10 + 16 * max(0, s)))],
    }
    if mode == 'm':
        P['upper_arm.R'] = [('X', -8 * s - 8), ('Y', 8)]; P['forearm.R'] = [('X', -38)]
    elif mode == 'g':
        P['upper_arm.R'] = [('X', -6 * s - 10), ('Y', 8)]; P['forearm.R'] = [('X', -30)]
    return P

def idle(mode='u'):
    P = walk(0, mode)
    P.update({'thigh.L': [('X', 0)], 'thigh.R': [('X', 0)], 'shin.L': [('X', 4)], 'shin.R': [('X', 4)],
              'foot.L': [('X', -4)], 'foot.R': [('X', -4)], 'spine': [('X', -2)], 'hips': [], 'head': []})
    P['upper_arm.L'] = [('X', 2), ('Y', -6)]; P['forearm.L'] = [('X', -12)]
    if mode == 'u': P['upper_arm.R'] = [('X', 2), ('Y', 6)]; P['forearm.R'] = [('X', -12)]
    return P

STANCE = {'thigh.L': [('X', -16)], 'shin.L': [('X', 14)], 'thigh.R': [('X', 10)], 'shin.R': [('X', 12)], 'foot.L': [('X', 2)], 'foot.R': [('X', -20)]}

def _st(**kw):
    P = dict(STANCE); P.update({k.replace('__', '.'): v for k, v in kw.items()}); return P

# 39차: 한손 무기 — 더 크게 들어 올려 몸을 비틀며 아래 끝까지 베어 내린다 (반경이 넓고 무게가 실린다).
# 왼팔은 방패를 든 채 함께 휘두르지 않는다: 가슴 앞에서 막고 있다가, 베고 난 뒤 앞으로 밀어낸다
SWING = [  # 겨눔 · 크게 치켜듦 · 내리기 시작 · 베어 내림(맞힘) · 아래 끝까지 · 방패 밀며 돌아옴
    # 40차: 치켜들 때 허리를 뒤로 젖히던 것(맞고 고개가 넘어가는 것처럼 보였다)을 앞으로 숙인 채 어깨만 틀어 올리게.
    # 몸을 틀고 숙여도 고개는 늘 상대를 본다 (머리를 몸과 반대로 돌리고, 숙인 만큼 턱을 든다)
    _st(spine=[('X', -6), ('Z', -16)], hips=[('Z', -6)], head=[('Z', 10)], upper_arm__R=[('X', -62), ('Y', 22)], forearm__R=[('X', -72)], hand__R=[('X', -10)],
        upper_arm__L=[('X', -58), ('Y', 12)], forearm__L=[('X', -78)]),
    _st(spine=[('X', -5), ('Z', -36)], hips=[('Z', -14)], head=[('X', -6), ('Z', 26)], thigh__L=[('X', -8)], shin__L=[('X', 8)], thigh__R=[('X', 16)], shin__R=[('X', 16)],
        upper_arm__R=[('X', -176), ('Y', 40)], forearm__R=[('X', -100)], hand__R=[('X', -18)], upper_arm__L=[('X', -66), ('Y', 14)], forearm__L=[('X', -62)]),
    _st(spine=[('X', -10), ('Z', -24)], hips=[('Z', -10)], head=[('X', -2), ('Z', 18)], thigh__L=[('X', -30)], shin__L=[('X', 18)], thigh__R=[('X', 20)], shin__R=[('X', 14)],
        upper_arm__R=[('X', -168), ('Y', 18)], forearm__R=[('X', -38)], hand__R=[('X', 24)], upper_arm__L=[('X', -66), ('Y', 12)], forearm__L=[('X', -62)]),
    _st(spine=[('X', -26), ('Z', 14)], hips=[('Z', 8)], head=[('X', 12), ('Z', -8)], thigh__L=[('X', -44)], shin__L=[('X', 28)], thigh__R=[('X', 28)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -96), ('Y', -6)], forearm__R=[('X', -4)], hand__R=[('X', 58)], upper_arm__L=[('X', -38), ('Y', 26)], forearm__L=[('X', -84)]),
    _st(spine=[('X', -34), ('Z', 36)], hips=[('Z', 16)], head=[('X', 16), ('Z', -20)], thigh__L=[('X', -46)], shin__L=[('X', 30)], thigh__R=[('X', 30)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -14), ('Y', -34)], forearm__R=[('X', -8)], hand__R=[('X', 72)], upper_arm__L=[('X', -70), ('Y', 10)], forearm__L=[('X', -14)]),
    _st(spine=[('X', -14), ('Z', 10)], hips=[('Z', 4)], head=[('X', 6), ('Z', -6)], thigh__L=[('X', -24)], shin__L=[('X', 16)], thigh__R=[('X', 14)], shin__R=[('X', 12)],
        upper_arm__R=[('X', -40), ('Y', 12)], forearm__R=[('X', -58)], hand__R=[('X', 6)], upper_arm__L=[('X', -78), ('Y', 10)], forearm__L=[('X', -40)]),
]
# 39차: 단검·식칼·레이피어는 찌른다 — 허리춤으로 당겼다가 앞발을 내디디며 곧게 뻗는다 (왼팔은 뒤로 빼 균형)
STAB = [  # 겨눔 · 당김 · 찌름(맞힘) · 끝까지 · 돌아옴  (손목 각도 45° = 칼끝이 앞으로 곧게)
    _st(spine=[('X', -6), ('Z', -18)], hips=[('Z', -6)], upper_arm__R=[('X', -34), ('Y', -6)], forearm__R=[('X', -96)], hand__R=[('X', 20)],
        upper_arm__L=[('X', -60), ('Y', 18)], forearm__L=[('X', -60)]),
    _st(spine=[('X', 0), ('Z', -34)], hips=[('Z', -12)], thigh__R=[('X', 16)], shin__R=[('X', 16)],
        upper_arm__R=[('X', -8), ('Y', -12)], forearm__R=[('X', -120)], hand__R=[('X', 34)], upper_arm__L=[('X', -76), ('Y', 16)], forearm__L=[('X', -36)]),
    _st(spine=[('X', -20), ('Z', 22)], hips=[('Z', 10)], thigh__L=[('X', -46)], shin__L=[('X', 28)], thigh__R=[('X', 30)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -92), ('Y', 2)], forearm__R=[('X', -2)], hand__R=[('X', 46)], upper_arm__L=[('X', -12), ('Y', 30)], forearm__L=[('X', -60)]),
    _st(spine=[('X', -26), ('Z', 26)], hips=[('Z', 12)], thigh__L=[('X', -48)], shin__L=[('X', 30)], thigh__R=[('X', 30)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -96), ('Y', 0)], forearm__R=[('X', 0)], hand__R=[('X', 48)], upper_arm__L=[('X', -6), ('Y', 32)], forearm__L=[('X', -56)]),
    _st(spine=[('X', -10), ('Z', -6)], hips=[('Z', -2)], thigh__L=[('X', -20)], shin__L=[('X', 14)],
        upper_arm__R=[('X', -40), ('Y', -6)], forearm__R=[('X', -88)], hand__R=[('X', 28)], upper_arm__L=[('X', -56), ('Y', 18)], forearm__L=[('X', -60)]),
]
PUNCH = [  # 막기 · 당김 · 뻗음 · 돌아옴
    _st(spine=[('X', -6), ('Z', -10)], upper_arm__L=[('X', -45), ('Y', 14)], forearm__L=[('X', -110)], upper_arm__R=[('X', -38), ('Y', -6)], forearm__R=[('X', -118)]),
    _st(spine=[('X', -4), ('Z', -26)], hips=[('Z', -8)], upper_arm__L=[('X', -50), ('Y', 14)], forearm__L=[('X', -108)], upper_arm__R=[('X', -18), ('Y', -4)], forearm__R=[('X', -125)]),
    _st(spine=[('X', -12), ('Z', 22)], hips=[('Z', 8)], thigh__L=[('X', -24)], shin__L=[('X', 18)], upper_arm__L=[('X', -40), ('Y', 16)], forearm__L=[('X', -105)],
        upper_arm__R=[('X', -88), ('Y', 4)], forearm__R=[('X', -6)]),
    _st(spine=[('X', -6), ('Z', 0)], upper_arm__L=[('X', -42), ('Y', 14)], forearm__L=[('X', -100)], upper_arm__R=[('X', -40), ('Y', -4)], forearm__R=[('X', -100)]),
]
SHOOT = [  # 겨눔 · 쏨(반동) · 내림
    _st(spine=[('X', -4), ('Z', -8)], upper_arm__R=[('X', -84), ('Y', 2)], forearm__R=[('X', -4)], upper_arm__L=[('X', -72), ('Y', 26)], forearm__L=[('X', -36)]),
    _st(spine=[('X', 4), ('Z', -8)], upper_arm__R=[('X', -96), ('Y', 2)], forearm__R=[('X', -10)], upper_arm__L=[('X', -80), ('Y', 26)], forearm__L=[('X', -40)], head=[('X', 6)]),
    _st(spine=[('X', -2), ('Z', -4)], upper_arm__R=[('X', -62), ('Y', 4)], forearm__R=[('X', -20)], upper_arm__L=[('X', -45), ('Y', 18)], forearm__L=[('X', -40)]),
]

# 121차 활: 총처럼 들어 올리며 쏘던 것을 — 활을 든 오른팔은 곧게 과녁을 겨누고, 왼손이 시위를 뺨까지 빠르게 당겼다가 놓는다.
# 허리는 왼쪽으로 틀어 오른 어깨가 과녁을 향하게, 머리는 그만큼 되돌려 쏠 때와 같은 쪽(SHOOT 첫 장면)을 본다
# (머리카락 · 투구 · 다리 쪽 그림은 SHOOT 첫 장면을 그대로 쓴다 — 머리 · 다리 자세가 같다)
# '_bow': 'drawn' = 당긴 시위 · 메긴 화살 (bake.py가 장면마다 만든다) / 'loose' = 놓은 뒤 곧은 시위
def _bw(tw, ua_r, fa_r, ua_l, fa_l, hand_l=(), bow='drawn'):
    P = _st(spine=[('X', -4), ('Z', tw)], neck=[('Z', -(tw + 8))], upper_arm__R=ua_r, forearm__R=fa_r, upper_arm__L=ua_l, forearm__L=fa_l)
    if hand_l: P['hand.L'] = list(hand_l)
    P['_bow'] = bow
    return P
BOW = [  # 시위 걸기(왼손이 활 앞) · 당기는 중 · 만작(뺨) · 놓음(손이 귀 뒤로 튐) · 거둠
    _bw(12, [('X', -84), ('Y', 14)], [('X', -2)], [('X', -86), ('Y', 46)], [('X', -14)]),
    _bw(20, [('X', -86), ('Y', 18)], [('X', -2)], [('X', -90), ('Y', 34)], [('X', -78)]),
    _bw(24, [('X', -88), ('Y', 20)], [('X', 0)], [('X', -92), ('Y', 10)], [('X', -140)]),
    _bw(24, [('X', -88), ('Y', 20)], [('X', 0)], [('X', -86), ('Y', -44)], [('X', -58)], bow='loose'),
    _bw(16, [('X', -72), ('Y', 14)], [('X', -12)], [('X', -40), ('Y', 0)], [('X', -60)], bow='loose'),
]

def _mod(base, **kw):
    P = {k: list(v) for k, v in base.items()}
    for k, v in kw.items():
        k = k.replace('__', '.'); P[k] = P.get(k, []) + v
    return P

def hit(mode='u'):
    b = idle(mode)
    return [_mod(b, spine=[('X', 14)], head=[('X', 16)], upper_arm__L=[('Y', -16)], upper_arm__R=[('Y', 16)], shin__L=[('X', 10)], shin__R=[('X', 10)]),
            _mod(b, spine=[('X', 6)], head=[('X', 6)], shin__L=[('X', 5)], shin__R=[('X', 5)])]

def fall(mode='u'):
    b = idle(mode)
    out = []
    for k, (pitch, kn, arm) in enumerate(((-18, 26, 30), (-48, 32, 45), (-76, 16, 55), (-90, 6, 62))):
        P = _mod(b, shin__L=[('X', kn)], shin__R=[('X', kn + 6)], thigh__L=[('X', -kn * .5)], thigh__R=[('X', -kn * .3)],
                 upper_arm__L=[('Y', -arm), ('X', -arm * .4)], upper_arm__R=[('Y', arm), ('X', -arm * .3)], head=[('X', 10 if pitch < -70 else 4)])
        if mode != 'u':   # 무기를 쥔 손은 옆으로 떨어뜨려 무기가 땅에 눕게
            P['upper_arm.R'] = [('Y', 40 + k * 14)]; P['forearm.R'] = [('X', -5)]; P['hand.R'] = [('X', 20 + k * 15)]
        P['pitch'] = pitch
        out.append(P)
    return out

# 16차: 양손 무기 내려찍기 (휘두름보다 크게 들어 올려 땅까지 내려친다) · 앉아 쉬는 자세
HEAVY = [  # 어깨에 멤 · 머리 위로 · 정점 · 내려찍음(맞힘) · 땅에 박힘 · 돌아옴
    _st(spine=[('X', 4), ('Z', -30)], hips=[('Z', -10)], upper_arm__R=[('X', -120), ('Y', 20)], forearm__R=[('X', -110)], upper_arm__L=[('X', -100), ('Y', 40)], forearm__L=[('X', -100)]),
    _st(spine=[('X', 3), ('Z', -12)], hips=[('Z', -4)], head=[('X', -9)], thigh__L=[('X', -10)], shin__L=[('X', 8)], thigh__R=[('X', 14)], shin__R=[('X', 12)],
        upper_arm__R=[('X', -164), ('Y', 12)], forearm__R=[('X', -58)], upper_arm__L=[('X', -160), ('Y', 26)], forearm__L=[('X', -60)]),
    _st(spine=[('X', -2), ('Z', -6)], thigh__L=[('X', -24)], shin__L=[('X', 14)], thigh__R=[('X', 18)], shin__R=[('X', 12)],
        upper_arm__R=[('X', -158), ('Y', 6)], forearm__R=[('X', -30)], hand__R=[('X', 20)], upper_arm__L=[('X', -152), ('Y', 24)], forearm__L=[('X', -32)]),
    _st(spine=[('X', -32), ('Z', 4)], hips=[('Z', 2)], thigh__L=[('X', -42)], shin__L=[('X', 28)], thigh__R=[('X', 26)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -64), ('Y', -6)], forearm__R=[('X', -4)], hand__R=[('X', 66)], upper_arm__L=[('X', -62), ('Y', 30)], forearm__L=[('X', -10)]),
    _st(spine=[('X', -38), ('Z', 6)], hips=[('Z', 2)], thigh__L=[('X', -42)], shin__L=[('X', 30)], thigh__R=[('X', 26)], shin__R=[('X', 18)],
        upper_arm__R=[('X', -58), ('Y', -4)], forearm__R=[('X', -2)], hand__R=[('X', 72)], upper_arm__L=[('X', -56), ('Y', 30)], forearm__L=[('X', -6)]),
    _st(spine=[('X', -14), ('Z', -4)], thigh__L=[('X', -22)], shin__L=[('X', 16)], thigh__R=[('X', 14)], shin__R=[('X', 12)],
        upper_arm__R=[('X', -46), ('Y', 8)], forearm__R=[('X', -50)], upper_arm__L=[('X', -50), ('Y', 30)], forearm__L=[('X', -60)]),
]

def sit():
    """24차: 땅바닥에 무릎을 세우고 앉아 두 팔로 무릎을 감싸 안고 고개를 떨군 자세 (모닥불 앞의 지친 영혼).
    예전에는 두 팔을 앞으로 내밀어 좀비처럼 보였다"""
    return {'thigh.L': [('X', -108), ('Y', -6)], 'shin.L': [('X', 124)], 'foot.L': [('X', -20)],
            'thigh.R': [('X', -102), ('Y', 6)], 'shin.R': [('X', 118)], 'foot.R': [('X', -18)],
            'hips': [], 'spine': [('X', 24)], 'head': [('X', 22)],
            'upper_arm.L': [('X', -62), ('Y', 16)], 'forearm.L': [('X', -34)], 'hand.L': [('X', 10)],
            'upper_arm.R': [('X', -60), ('Y', -16)], 'forearm.R': [('X', -36)], 'hand.R': [('X', 10)]}

def lotus():
    """24차: 가부좌 — 두 무릎을 옆으로 벌려 바닥에 눕히고 정강이를 앞에서 엇걸어, 허리를 곧게 세우고 손을 무릎 위에 (경계의 세계의 완성자들)"""
    return {'thigh.L': [('X', -84), ('Z', -48)], 'shin.L': [('X', 150), ('Z', 26)], 'foot.L': [('X', -30)],
            'thigh.R': [('X', -84), ('Z', 48)], 'shin.R': [('X', 150), ('Z', -26)], 'foot.R': [('X', -30)],
            'hips': [], 'spine': [('X', 2)], 'head': [('X', 6)],
            'upper_arm.L': [('X', -16), ('Y', 14), ('Z', -10)], 'forearm.L': [('X', -48)], 'hand.L': [('X', 20)],
            'upper_arm.R': [('X', -16), ('Y', -14), ('Z', 10)], 'forearm.R': [('X', -48)], 'hand.R': [('X', 20)]}

def lotus_m():
    """290차: 남자의 땅바닥 앉기 — 가부좌(lotus)는 여자 몸에 맞았다. 남자는 왼다리를 접어 바닥에 눕히고 오른 무릎을 높이 세워,
    세운 무릎 위에 팔뚝을 걸치고 손목을 늘어뜨린다 · 왼손은 접은 다리 무릎께에 · 허리는 조금 숙이고 고개는 살짝 비스듬히 (거리의 사내가 쉬는 자리).
    세운 다리는 발이 엉덩이와 같은 높이에 닿게 (허벅지 60° 들고 정강이를 거의 곧게 내린다 — 아니면 엉덩이가 떠 허공 의자가 된다)"""
    return {'thigh.L': [('X', -84), ('Z', -54)], 'shin.L': [('X', 150), ('Z', 28)], 'foot.L': [('X', -30)],
            'thigh.R': [('X', -146), ('Z', 10)], 'shin.R': [('X', 118)], 'foot.R': [('X', 26)],
            'hips': [], 'spine': [('X', 12), ('Z', 5)], 'head': [('X', 6), ('Z', -8)],
            'upper_arm.L': [('X', -10), ('Y', 20), ('Z', -14)], 'forearm.L': [('X', -46)], 'hand.L': [('X', 20)],
            'upper_arm.R': [('X', -58), ('Y', -10), ('Z', 4)], 'forearm.R': [('X', -30)], 'hand.R': [('X', 44)]}

# 19차: 양손 무기를 싸우지 않을 때도 두 손으로 든다 — 오른손이 아래, 왼손이 위를 잡고 칼끝은 앞 위로 비스듬히 (중단 겨눔)
HOLD2 = {'upper_arm.R': [('X', -28), ('Y', -14)], 'forearm.R': [('X', -62)], 'hand.R': [('X', -26)],
         'upper_arm.L': [('X', -36), ('Y', 24)], 'forearm.L': [('X', -70)]}

def idle2():
    P = idle('m'); P.update({k: list(v) for k, v in HOLD2.items()}); return P

def walk2(t):
    P = walk(t, 'm'); s = math.sin(2 * math.pi * t)
    P.update({k: list(v) for k, v in HOLD2.items()})
    P['upper_arm.R'] = [('X', -28 - 3 * s), ('Y', -14)]; P['upper_arm.L'] = [('X', -36 - 3 * s), ('Y', 24)]
    return P

# ── 42차: 주요 인물의 고유 동작 (gest) — 서 있다가 가끔 한 번 ──
def _g(**kw):
    P = idle('u'); P.update({k.replace('__', '.'): v for k, v in kw.items()}); return P
GEST = {
    # 파샤르: 왼팔에 든 장부를 가슴께로 들어 깃펜으로 적는다 (펜 끝이 짧게 오간다)
    'write': [_g(upper_arm__L=[('X', -38), ('Y', 14)], forearm__L=[('X', -84)], upper_arm__R=[('X', -30 - 4 * (k % 2)), ('Y', -10), ('Z', 6 * ((k % 3) - 1))], forearm__R=[('X', -92 + 6 * (k % 2))], hand__R=[('X', 10 * ((k + 1) % 2))], head=[('X', 14)])
              for k in range(6)],
    # 루엔: 등불을 천천히 들어 앞을 비춘다 (들었다가 내린다)
    'lantern': [_g(upper_arm__L=[('X', -a), ('Y', 8)], forearm__L=[('X', -20 - a * 0.3)], head=[('X', -a * 0.08)]) for a in (20, 50, 80, 95, 80, 40)],
    # 할아버지: 오른손으로 안경을 고쳐 쓴다 (고개를 살짝 숙였다 든다)
    'glasses': [_g(upper_arm__R=[('X', -a), ('Y', -12)], forearm__R=[('X', -a * 1.45)], hand__R=[('X', -10)], head=[('X', 8 - a * 0.1)], spine=[('X', 6)]) for a in (20, 45, 62, 66, 60, 30)],
    # 불다: 랩 한 소절 — 오른팔을 내리찍듯 박자를 타고 고개를 끄덕인다
    'rap': [_g(upper_arm__R=[('X', -60 + 30 * (k % 2)), ('Y', -20)], forearm__R=[('X', -70 + 40 * (k % 2))], hand__R=[('X', 20 * (k % 2))],
               upper_arm__L=[('X', -20), ('Y', 14)], forearm__L=[('X', -40)], head=[('X', 10 * (k % 2))], spine=[('Z', 6 * (1 if k % 4 < 2 else -1))])
            for k in range(6)],
    # 43차 황색날개: 두 손을 가슴에 모았다가 천천히 펼쳐 맞이한다
    'welcome': [_g(upper_arm__L=[('X', -a), ('Y', b)], upper_arm__R=[('X', -a), ('Y', -b)], forearm__L=[('X', -c)], forearm__R=[('X', -c)], head=[('X', -4)])
                for a, b, c in ((20, -4, 60), (34, -10, 96), (36, -10, 100), (40, 30, 50), (36, 52, 26), (20, 18, 20))],
    # 마스크 소녀: 바구니를 앞으로 들어 보인다 (고개를 갸웃)
    'offer': [_g(upper_arm__L=[('X', -a), ('Y', 6)], forearm__L=[('X', -30 - a * .4)], head=[('Z', b), ('X', 6)]) for a, b in ((10, 0), (34, 6), (52, 10), (56, 10), (44, 6), (18, 0))],
    # 칼드렉: 망치를 높이 들었다가 모루 위로 내려친다 (내려칠 때 허리가 굽는다)
    'hammer': [_g(upper_arm__R=[('X', -a), ('Y', -14)], forearm__R=[('X', -b)], spine=[('X', c)], head=[('X', c * .5)])
               for a, b, c in ((40, 60, 0), (110, 70, -6), (150, 40, -8), (70, 20, 14), (40, 30, 18), (30, 50, 6))],
    # 오볼로: 두 손을 앞에 모으고 동전을 세듯 오른손 끝을 튕긴다 (고개를 숙여 본다)
    'count': [_g(upper_arm__L=[('X', -26), ('Y', 8)], forearm__L=[('X', -78)], upper_arm__R=[('X', -28), ('Y', -8)], forearm__R=[('X', -84 + 8 * (k % 2))], hand__R=[('X', 22 * (k % 2))], head=[('X', 16)])
              for k in range(6)],
    # 노을: 장검을 얼굴 앞에 세워 경례하고 내린다
    'blade': [_g(upper_arm__R=[('X', -a), ('Y', -6)], forearm__R=[('X', -b)], hand__R=[('X', c)], head=[('X', -2)])
              for a, b, c in ((14, 20, 0), (40, 80, -40), (56, 112, -70), (58, 116, -74), (40, 70, -30), (16, 22, 0))],
    # 마리: 두 손을 들어 실을 당긴다 — 손가락 끝이 번갈아 까딱인다
    'strings': [_g(upper_arm__L=[('X', -48), ('Y', 10)], forearm__L=[('X', -40)], hand__L=[('X', 24 * (k % 2))],
                   upper_arm__R=[('X', -52), ('Y', -10)], forearm__R=[('X', -36)], hand__R=[('X', 24 * ((k + 1) % 2))], head=[('Z', 8 * ((k % 3) - 1))])
                for k in range(6)],
}
# ── 83차: 무에타이 — 오른발 돌려차기 (가드 · 무릎 접어 올림 · 골반을 돌리며 정강이로 후림(맞힘) · 끝까지 · 다시 접음 · 가드) ──
#   축 발(왼발)은 살짝 굽혀 버티고, 차는 쪽 팔(오른팔)은 아래 뒤로 뿌려 균형을, 왼팔은 얼굴을 막는다. 고개는 늘 상대를 본다
_GUARD = dict(upper_arm__L=[('X', -48), ('Y', 14)], forearm__L=[('X', -112)], upper_arm__R=[('X', -40), ('Y', -6)], forearm__R=[('X', -118)])
KICK = [
    _st(spine=[('X', -6), ('Z', -8)], **_GUARD),
    _st(spine=[('X', 4), ('Z', 10)], hips=[('Z', 14)], head=[('Z', -8)], thigh__L=[('X', -8)], shin__L=[('X', 14)], foot__L=[('X', -4)],
        thigh__R=[('X', -78)], shin__R=[('X', 98)], foot__R=[('X', 24)], **_GUARD),
    _st(spine=[('X', 12), ('Y', -14), ('Z', 22)], hips=[('Z', 36)], head=[('X', -6), ('Z', -24)], thigh__L=[('X', -6)], shin__L=[('X', 12)], foot__L=[('X', -4)],
        thigh__R=[('X', -80), ('Y', 44)], shin__R=[('X', 8)], foot__R=[('X', 34)],
        upper_arm__L=[('X', -54), ('Y', 16)], forearm__L=[('X', -112)], upper_arm__R=[('X', 28), ('Y', 30)], forearm__R=[('X', -26)]),
    _st(spine=[('X', 10), ('Y', -10), ('Z', 30)], hips=[('Z', 44)], head=[('X', -4), ('Z', -30)], thigh__L=[('X', -6)], shin__L=[('X', 12)], foot__L=[('X', -4)],
        thigh__R=[('X', -62), ('Y', 38)], shin__R=[('X', 26)], foot__R=[('X', 30)],
        upper_arm__L=[('X', -54), ('Y', 16)], forearm__L=[('X', -112)], upper_arm__R=[('X', 34), ('Y', 26)], forearm__R=[('X', -30)]),
    _st(spine=[('X', 2), ('Z', 10)], hips=[('Z', 14)], head=[('Z', -8)], thigh__L=[('X', -8)], shin__L=[('X', 14)],
        thigh__R=[('X', -62), ('Y', 10)], shin__R=[('X', 100)], foot__R=[('X', 22)], **_GUARD),
    _st(spine=[('X', -6), ('Z', -6)], **_GUARD),
]

# 83차 주식 아저씨: 두 팔을 머리 위로 들어 표지판을 받친다 (서기 · 걷기 모두 — 표지판은 게임이 손 위에 그린다)
def armsup(P, t=0.0):
    b = 3 * math.sin(2 * math.pi * t)
    P = {k: list(v) for k, v in P.items()}
    P['upper_arm.L'] = [('X', -160 + b), ('Y', 8)]; P['forearm.L'] = [('X', -22)]; P['hand.L'] = [('X', -10)]
    P['upper_arm.R'] = [('X', -160 - b), ('Y', -8)]; P['forearm.R'] = [('X', -22)]; P['hand.R'] = [('X', -10)]
    P['head'] = list(P.get('head', [])) + [('X', -4)]
    return P

GEST.update({
    # 83차 무에타이: 와이크루 — 두 손을 가슴에 모아 합장했다가 이마까지 올리고 고개 숙여 절한다
    'waikru': [_g(upper_arm__L=[('X', -a), ('Y', 16)], upper_arm__R=[('X', -a), ('Y', -16)], forearm__L=[('X', -c)], forearm__R=[('X', -c)], head=[('X', h)], spine=[('X', sp)])
               for a, c, h, sp in ((18, 70, 0, 0), (30, 118, 4, 2), (52, 132, -6, 0), (58, 136, 18, 12), (40, 126, 10, 6), (18, 70, 0, 0))],
    # 83차 주식 아저씨: 표지판을 든 채 위아래로 흔들며 외친다
    'pump': [armsup(_g(head=[('X', -8 + 4 * (k % 2))], spine=[('X', -2 * (k % 2))]), 0) | {'upper_arm.L': [('X', -146 - 18 * (k % 2)), ('Y', 8)], 'upper_arm.R': [('X', -146 - 18 * (k % 2)), ('Y', -8)]}
             for k in range(6)],
})

# ── 88차: 속죄의 회당 사람들 · 3층 흡혈귀 ──
def crouch():
    """쭈그려 앉아 두 팔을 무릎에 걸치고 고개를 푹 숙여 바닥만 본다 (발은 땅에 붙어 있다)"""
    return {'thigh.L': [('X', -120), ('Z', -10)], 'shin.L': [('X', 136)], 'foot.L': [('X', -14)],
            'thigh.R': [('X', -120), ('Z', 10)], 'shin.R': [('X', 136)], 'foot.R': [('X', -14)],
            'hips': [], 'spine': [('X', 30)], 'neck': [('X', 14)], 'head': [('X', 34)],
            'upper_arm.L': [('X', -34), ('Y', 10)], 'forearm.L': [('X', -58)], 'hand.L': [('X', 24)],
            'upper_arm.R': [('X', -30), ('Y', -10)], 'forearm.R': [('X', -62)], 'hand.R': [('X', 24)]}
GEST.update({
    # 사제: 허리 주머니에서 가루를 집어 머리 위로 들어 손끝으로 흩뿌린다 (에틸라 샤워)
    'sprinkle': [_g(upper_arm__R=[('X', -a), ('Y', -b)], forearm__R=[('X', -c)], hand__R=[('X', d)], head=[('X', -a * 0.06)], spine=[('X', -2)])
                 for a, b, c, d in ((14, 10, 36, 0), (30, 14, 70, 10), (96, 18, 40, -10), (132, 14, 22, -34), (124, 16, 30, 28), (60, 12, 50, 0))],
    # 대사제: 오른손을 천천히 들어 축복한다 (고개를 살짝 숙였다 든다)
    'bless': [_g(upper_arm__R=[('X', -a), ('Y', -12)], forearm__R=[('X', -b)], hand__R=[('X', -20)], head=[('X', 6 - a * .06)], spine=[('X', 4)])
              for a, b in ((14, 30), (40, 70), (70, 96), (76, 100), (60, 84), (20, 36))],
    # 흡혈귀: 늘 같은 자세 (움직이지 않는다)
    'crouch': [crouch() for _ in range(2)],
})

def ledge():
    """128차 천국의 왕자: 섬 끝에 걸터앉아 두 다리를 허공에 늘어뜨린 자세 — 허벅지는 앞으로 눕히고 정강이는 곧게 아래로,
    두 손은 엉덩이 옆 바닥을 짚고, 고개를 조금 들어 하늘을 본다"""
    return {'thigh.L': [('X', -86), ('Y', -4)], 'shin.L': [('X', 80)], 'foot.L': [('X', 10)],
            'thigh.R': [('X', -84), ('Y', 4)], 'shin.R': [('X', 92)], 'foot.R': [('X', 6)],
            'hips': [], 'spine': [('X', -6)], 'head': [('X', -14)],
            'upper_arm.L': [('X', 14), ('Y', 26)], 'forearm.L': [('X', -14)], 'hand.L': [('X', 30)],
            'upper_arm.R': [('X', 14), ('Y', -26)], 'forearm.R': [('X', -14)], 'hand.R': [('X', 30)]}

def doze(nod):
    """259차: 땅바닥에 엉덩이를 붙이고 앉아 조는 자세 — 무릎을 세우고 두 팔뚝을 무릎 위에 걸쳐 손은 늘어뜨리고, 등을 조금 말아 고개를 떨군다.
    (155차의 쭈그려 앉기는 엉덩이를 발꿈치 위에 띄운 자세라 오래 있으면 기합 받는 것처럼 보였다 — 사용자)
    nod 0 = 고개가 반쯤 · 1 = 꾸벅 떨어짐"""
    return {'thigh.L': [('X', -128), ('Y', -10)], 'shin.L': [('X', 98)], 'foot.L': [('X', -6)],
            'thigh.R': [('X', -122), ('Y', 10)], 'shin.R': [('X', 92)], 'foot.R': [('X', -4)],
            'hips': [], 'spine': [('X', 30 + 5 * nod)], 'head': [('X', 14 + 28 * nod)],
            'upper_arm.L': [('X', -56 + 4 * nod), ('Y', 14)], 'forearm.L': [('X', -38)], 'hand.L': [('X', 26)],
            'upper_arm.R': [('X', -54 + 4 * nod), ('Y', -14)], 'forearm.R': [('X', -40)], 'hand.R': [('X', 26)]}

def doze_squat(nod):
    """155차: 쭈그려 앉아 조는 자세 (259차에 걷음 — 기록으로 남긴다) — 발바닥을 땅에 붙이고 무릎을 가슴께까지 접어 엉덩이를 발꿈치 위에 띄운 채,
    두 팔뚝을 무릎에 걸쳐 손은 앞으로 늘어뜨리고, 등을 둥글게 말아 고개를 떨군다. nod 0 = 고개가 반쯤 · 1 = 꾸벅 떨어짐"""
    return {'thigh.L': [('X', -122), ('Y', -10)], 'shin.L': [('X', 150)], 'foot.L': [('X', -26)],
            'thigh.R': [('X', -120), ('Y', 10)], 'shin.R': [('X', 148)], 'foot.R': [('X', -24)],
            'hips': [], 'spine': [('X', 34 + 4 * nod)], 'head': [('X', 24 + 26 * nod)],
            'upper_arm.L': [('X', -44 + 4 * nod), ('Y', 12)], 'forearm.L': [('X', -28)], 'hand.L': [('X', 26)],
            'upper_arm.R': [('X', -42 + 4 * nod), ('Y', -12)], 'forearm.R': [('X', -30)], 'hand.R': [('X', 26)]}

def sdoze(nod):
    """181차 권속: 선 채로 조는 자세 — 무릎을 살짝 풀고 한쪽에 몸을 싣고, 두 손을 배 앞에 모은 채 고개를 떨군다.
    nod 0 = 고개가 반쯤 · 1 = 꾸벅 떨어짐 (어깨도 함께 처진다)"""
    P = idle('u')
    P.update({'thigh.L': [('X', -3)], 'shin.L': [('X', 9)], 'foot.L': [('X', -6)], 'thigh.R': [('X', 3)], 'shin.R': [('X', 5)], 'foot.R': [('X', -6)],
              'hips': [('Z', 4)], 'spine': [('X', 5 + 5 * nod), ('Z', -3)], 'head': [('X', 22 + 26 * nod), ('Z', 6)],
              'upper_arm.L': [('X', -14 + 3 * nod), ('Y', 9)], 'forearm.L': [('X', -44)], 'hand.L': [('X', 10)],
              'upper_arm.R': [('X', -12 + 3 * nod), ('Y', -9)], 'forearm.R': [('X', -46)], 'hand.R': [('X', 10)]})
    return P

def sleep(b):
    """181차 권속: 옆으로 누워 몸을 웅크리고 잔다 — 무릎을 굽혀 겹치고, 두 손은 얼굴 앞에 모으고, 고개를 가슴 쪽으로.
    b 0 · 1 = 숨 (등이 조금 부풀었다 가라앉는다). 엉덩이를 발 기준점에 두어 몸이 그 칸 가운데에 눕는다"""
    return {'thigh.L': [('X', -62)], 'shin.L': [('X', 84)], 'foot.L': [('X', -10)],
            'thigh.R': [('X', -44), ('Y', -6)], 'shin.R': [('X', 72)], 'foot.R': [('X', -12)],
            'hips': [], 'spine': [('X', 16 + 3 * b)], 'head': [('X', 16 + b)],
            'upper_arm.L': [('X', -64), ('Y', 12)], 'forearm.L': [('X', -72)], 'hand.L': [('X', 16)],
            'upper_arm.R': [('X', -52), ('Y', -10)], 'forearm.R': [('X', -84)], 'hand.R': [('X', 16)],
            'roll': 90, '_center': True}

def situp(k):
    """340차 침대에서 일어나기 — 쪼그려 앉던 것 대신 윗몸만 일으킨다. 두 다리는 이불 밑에 뻗은 그대로다.
    0 팔꿈치로 몸을 받치며 어깨를 든다 · 1 두 손을 뒤로 짚고 반쯤 · 2 허리를 세우고 앉았다(손은 무릎 위) · 3 한 손으로 눈을 비빈다.
    옆으로 웅크려 자던 sleep과 머리 · 발이 같은 쪽에 놓이게 몸을 돌려 둔다(_yaw), 엉덩이가 기준점(_center)"""
    p = (-62, -34, 2, 4)[k]
    th = -(90 + p)
    P = {'pitch': p, '_yaw': -90, '_center': True,
         'thigh.L': [('X', th - (10, 8, 5, 5)[k]), ('Y', -3)], 'shin.L': [('X', (16, 14, 8, 8)[k])], 'foot.L': [('X', 14)],
         'thigh.R': [('X', th - (2, 3, 2, 2)[k]), ('Y', 3)], 'shin.R': [('X', (6, 6, 4, 4)[k])], 'foot.R': [('X', 18)],
         'hips': [], 'spine': [('X', (14, 12, 8, 14)[k])], 'head': [('X', (20, 14, 4, 12)[k])]}
    if k == 0: P.update({'upper_arm.L': [('X', 30), ('Y', 16)], 'forearm.L': [('X', -78)], 'hand.L': [('X', 10)], 'upper_arm.R': [('X', 26), ('Y', -16)], 'forearm.R': [('X', -80)], 'hand.R': [('X', 10)]})
    elif k == 1: P.update({'upper_arm.L': [('X', 80), ('Y', 14)], 'forearm.L': [('X', -20)], 'hand.L': [('X', -34)], 'upper_arm.R': [('X', 76), ('Y', -14)], 'forearm.R': [('X', -22)], 'hand.R': [('X', -34)]})
    else:
        P.update({'upper_arm.L': [('X', -34), ('Y', 6)], 'forearm.L': [('X', -30)], 'hand.L': [('X', 14)]})
        if k == 2: P.update({'upper_arm.R': [('X', -30), ('Y', -6)], 'forearm.R': [('X', -34)], 'hand.R': [('X', 14)]})
        else: P.update({'upper_arm.R': [('X', -58), ('Y', -8), ('Z', 18)], 'forearm.R': [('X', -132)], 'hand.R': [('X', 20)]})
    return P

# ── 252차: 싸움 동작의 허리 · 고개 방향 바로잡기 ──
# 이 인형은 허리(spine) X가 +면 앞으로 숙이고 −면 뒤로 젖힌다. 고개(head) X도 +면 턱을 당기고(아래) −면 뒤로 젖힌다.
# 휘두르기 · 찌르기 · 주먹 · 쏘기 · 활 · 내려찍기 · 발차기는 반대로 알고 짜서, 칠 때마다 허리가 뒤로 꺾이고 고개가 젖혀져
# 맞는 몸짓처럼 보였다 (사용자: "때리면서 동시에 맞는 것 같은", "모든 전투모션에서 고개가 뒤로 젖혀지는 부분들이 이상해").
# → 허리를 처음 뜻대로 뒤집되 6할만 (공격 쪽으로 숙인다 — 너무 깊으면 절하는 것 같다),
#   허리가 돈 만큼 두 팔을 되돌려 무기가 지나는 길(세상 기준 팔 방향)은 그대로 두고,
#   고개는 숙인 만큼 들어 상대를 본다 — 어느 장에서도 고개가 뒤로 젖혀지지 않는다 (허리 + 고개 ≥ 0)
def _sx(P, bn):
    return sum(d for ax, d in P.get(bn, []) if ax == 'X')
def _setx(P, bn, val):
    """X 값만 바꾼다 (돌리는 순서는 그대로 — 없으면 맨 앞에)"""
    r = list(P.get(bn, []))
    if any(ax == 'X' for ax, _ in r): r = [(ax, val if ax == 'X' else d) for ax, d in r]
    else: r = [('X', val)] + r
    P[bn] = r
def _lean(P, k=.6):
    Q = {kk: (list(v) if isinstance(v, list) else v) for kk, v in P.items()}
    old = _sx(Q, 'spine'); sp = round(-old * k); d = sp - old
    if 'spine' in Q or sp: _setx(Q, 'spine', sp)
    for arm in ('upper_arm.L', 'upper_arm.R'): _setx(Q, arm, _sx(Q, arm) - d)   # 팔이 가리키는 곳(세상 기준)은 그대로
    net = round(sp * .35) if sp > 0 else 2                                       # 고개: 숙였으면 조금 아래(상대) · 젖혔으면 앞으로 되돌림
    _setx(Q, 'head', net - sp)
    return Q
SWING = [_lean(P) for P in SWING]
STAB = [_lean(P) for P in STAB]
PUNCH = [_lean(P) for P in PUNCH]
SHOOT = [_lean(P) for P in SHOOT]
BOW = [_lean(P) for P in BOW]
HEAVY = [_lean(P) for P in HEAVY]
KICK = [_lean(P) for P in KICK]

# 259차 구르마: 길목에 주저앉은 거인 — 엉덩이를 땅에 붙이고 두 다리를 앞으로 벌려 뻗고, 산 같은 배를 다리 사이에 얹은 채
#   두 팔은 몸 옆 땅을 짚는다 (b = 숨 — 어깨가 오르내린다). 휘두르기 · 맞기 · 쓰러지기도 앉은 채로
def gsit(b=0.0):
    return {'thigh.L': [('X', -92), ('Y', -30)], 'shin.L': [('X', 14)], 'foot.L': [('X', -12)],
            'thigh.R': [('X', -90), ('Y', 32)], 'shin.R': [('X', 18)], 'foot.R': [('X', -12)],
            'hips': [], 'spine': [('X', -8 - 3 * b)], 'head': [('X', 10 + 4 * b)],
            'upper_arm.L': [('X', -8 - 4 * b), ('Y', 38)], 'forearm.L': [('X', -34)], 'hand.L': [('X', 26)],
            'upper_arm.R': [('X', -8 - 4 * b), ('Y', -38)], 'forearm.R': [('X', -34)], 'hand.R': [('X', 26)]}
def _gs(b=0.0, **over):
    P = gsit(b)
    for k, v in over.items(): P[k.replace('__', '.')] = v
    return P
GSWEEP = [  # 오른팔을 크게 들어 올렸다가 몸 앞을 가로질러 쓸고 돌아온다 (허리를 틀며)
    _gs(spine=[('X', -10), ('Z', -12)], upper_arm__R=[('X', -110), ('Y', -60)], forearm__R=[('X', -40)]),
    _gs(spine=[('X', -12), ('Z', -22)], upper_arm__R=[('X', -150), ('Y', -50)], forearm__R=[('X', -30)], head=[('X', 4)]),
    _gs(spine=[('X', 0), ('Z', 14)], upper_arm__R=[('X', -88), ('Y', 26)], forearm__R=[('X', -18)], head=[('X', 16)]),
    _gs(spine=[('X', 4), ('Z', 26)], upper_arm__R=[('X', -70), ('Y', 56)], forearm__R=[('X', -24)], head=[('X', 18)]),
    _gs(spine=[('X', -4), ('Z', 10)], upper_arm__R=[('X', -40), ('Y', 10)], forearm__R=[('X', -30)]),
    gsit(0),
]
GHIT = [_gs(spine=[('X', -18)], head=[('X', -10)], upper_arm__L=[('X', -30), ('Y', 46)], upper_arm__R=[('X', -30), ('Y', -46)]), _gs(spine=[('X', -12)], head=[('X', 0)])]
GFALL = [_gs(spine=[('X', -24)], head=[('X', -6)]), _gs(spine=[('X', -46)], head=[('X', -14)], upper_arm__L=[('X', 10), ('Y', 60)], upper_arm__R=[('X', 10), ('Y', -60)]),
         _gs(spine=[('X', -70)], head=[('X', -20)], upper_arm__L=[('X', 30), ('Y', 70)], upper_arm__R=[('X', 30), ('Y', -70)])]

EXTRA = {'gsit': [gsit(0), gsit(1)], 'gsit8': [gsit((1 - math.cos(k / 8 * math.pi * 2)) / 2) for k in range(8)], 'gsweep': GSWEEP, 'ghit': GHIT, 'gfall': GFALL,
         'bow': BOW, 'stab': STAB, 'heavy': HEAVY, 'sit': [sit()], 'lotus': [lotus()], 'rest': [lotus_m()], 'idle2': [idle2()], 'walk2': [walk2(f / 8) for f in range(8)], 'kick': KICK, 'ledge': [ledge()], 'doze': [doze(0), doze(1)], 'sdoze': [sdoze(0), sdoze(1)], 'sleep': [sleep(0), sleep(1)], 'situp': [situp(k) for k in range(4)]}

# 254차 권총: 두 손으로 모아 쥐고 쏜다 (앞으로 나란히 하듯 두 팔을 따로 뻗던 것) — 오른손이 가슴 한가운데 앞에서 총을 쥐고 왼손이 그 손을 감싼다.
# 몸통 · 머리 · 다리는 쏘기(SHOOT)의 같은 장 그대로 — 팔만 바꾼다 (머리카락 · 투구처럼 팔이 없는 층은 SHOOT 장을 그대로 쓴다, sprites.ts)
# 자세는 인형의 손 자리로 찾았다 (왼손 ↔ 오른손 1cm 안 · 총은 곧게 앞 · 쏠 때 총구가 조금 들리고 · 내릴 때 가슴 앞으로)
def _two(k, arms):
    P = {kk: list(v) for kk, v in SHOOT[k].items() if not kk.startswith(('upper_arm', 'forearm', 'hand'))}
    P.update({kk: list(v) for kk, v in arms.items()}); return P
SHOOT2 = [
    _two(0, {'upper_arm.R': [('X', -79), ('Z', 71)], 'forearm.R': [('X', -32)], 'hand.R': [('Z', 12), ('X', 27)], 'upper_arm.L': [('X', -81), ('Z', 11), ('Y', 30)], 'forearm.L': [('X', 0)]}),
    _two(1, {'upper_arm.R': [('X', -87), ('Z', 71)], 'forearm.R': [('X', -32)], 'hand.R': [('Z', 12), ('X', 37)], 'upper_arm.L': [('X', -89), ('Z', 11), ('Y', 30)], 'forearm.L': [('X', 0)]}),
    _two(2, {'upper_arm.R': [('X', -49), ('Z', 71)], 'forearm.R': [('X', -42)], 'hand.R': [('Z', 12), ('X', 21)], 'upper_arm.L': [('X', -51), ('Z', 11), ('Y', 30)], 'forearm.L': [('X', -10)]}),
]
EXTRA['shoot2'] = SHOOT2

# 261차 헬스장 벤치프레스: 벤치에 등을 대고 누워(pitch −90) 바벨을 가슴 앞에서 위로 민다 — 무릎을 굽혀 두 발은 바닥에 (발이 가장 낮은 곳이라
#   몸통이 정강이 길이만큼 떠서 벤치 높이가 된다). b 0 = 바벨이 가슴께 (팔꿈치를 옆으로 벌려 굽힘) · 1 = 팔을 곧게 뻗어 위로
def bench(b=0.0):
    return {'thigh.L': [('X', -6), ('Y', 10)], 'shin.L': [('X', 84)], 'foot.L': [('X', -14)],
            'thigh.R': [('X', -6), ('Y', -10)], 'shin.R': [('X', 84)], 'foot.R': [('X', -14)],
            'hips': [], 'spine': [('X', -2)], 'head': [('X', -6)],
            'upper_arm.L': [('X', -30 - 58 * b), ('Y', 46 * (1 - b) + 8 * b)], 'forearm.L': [('X', -96 * (1 - b) - 4 * b)], 'hand.L': [('X', 6)],
            'upper_arm.R': [('X', -30 - 58 * b), ('Y', -46 * (1 - b) - 8 * b)], 'forearm.R': [('X', -96 * (1 - b) - 4 * b)], 'hand.R': [('X', 6)],
            'pitch': -90, '_center': True, '_bar': True}
EXTRA['bench'] = [bench(0), bench(1)]

def anims(mode):
    A = {'idle': [idle(mode)], 'walk': [walk(f / 8, mode) for f in range(8)], 'hit': hit(mode), 'fall': fall(mode)}
    if mode == 'u': A['punch'] = PUNCH
    if mode == 'm': A['swing'] = SWING
    if mode == 'g': A['shoot'] = SHOOT
    return A

# ── 261차 구르마 리모델: 다리 없는 녹색 망령 — 두 팔을 몸 밖으로 벌려 앞으로 뻗고(손톱이 아래로 처진다) 둥실 떠 다닌다 ──
def ghov(b=0.0, sway=0.0, swing=0.0):
    return {'thigh.L': [], 'thigh.R': [], 'shin.L': [], 'shin.R': [], 'foot.L': [], 'foot.R': [],
            'hips': [('Z', -3 * sway)], 'spine': [('X', -7 - 3 * b), ('Z', 6 * sway)], 'head': [('X', -3 + 4 * b)],
            'upper_arm.L': [('X', -52 - 6 * b + 12 * swing), ('Y', -38)], 'forearm.L': [('X', -30 - 6 * b)], 'hand.L': [('X', 34 + 6 * b)],
            'upper_arm.R': [('X', -52 - 6 * b - 12 * swing), ('Y', 38)], 'forearm.R': [('X', -30 - 6 * b)], 'hand.R': [('X', 34 + 6 * b)]}
def _gh(P, **over):
    P = {k: list(v) if isinstance(v, list) else v for k, v in P.items()}
    for k, v in over.items(): P[k.replace('__', '.')] = v
    return P
EXTRA['ghov'] = [ghov(0), ghov(1)]
EXTRA['gglide'] = [ghov((1 - math.cos(k / 8 * math.tau)) / 2, math.sin(k / 8 * math.tau), math.sin(k / 8 * math.tau)) for k in range(8)]
EXTRA['gclaw'] = [   # 오른손을 높이 쳐들었다가 몸 앞을 비스듬히 할퀴어 내린다
    _gh(ghov(0), spine=[('X', -4), ('Z', 16)], upper_arm__R=[('X', -150), ('Y', 40)], forearm__R=[('X', -50)], hand__R=[('X', 10)]),
    _gh(ghov(0), spine=[('X', -14), ('Z', -6)], upper_arm__R=[('X', -96), ('Y', 6)], forearm__R=[('X', -18)], hand__R=[('X', 20)]),
    _gh(ghov(0), spine=[('X', -16), ('Z', -20)], upper_arm__R=[('X', -40), ('Y', -24)], forearm__R=[('X', -10)], hand__R=[('X', 30)]),
    _gh(ghov(.5), spine=[('X', -9), ('Z', -6)])]
EXTRA['ghit2'] = [_gh(ghov(0), spine=[('X', 10)], head=[('X', 14)], upper_arm__L=[('X', -36), ('Y', -52)], upper_arm__R=[('X', -36), ('Y', 52)]),
                  _gh(ghov(0), spine=[('X', 3)], head=[('X', 5)])]
EXTRA['gfall2'] = [_gh(ghov(0), spine=[('X', 8)], upper_arm__L=[('X', -40 + 10 * k), ('Y', -50 - 10 * k)], upper_arm__R=[('X', -40 + 10 * k), ('Y', 50 + 10 * k)], pitch=p)
                   for k, p in enumerate((-14, -40, -66, -84))]

# ── 261차 아쉬갈이 지면 주저앉는다: 땅에 털썩 앉아 고개를 떨구고, 두 팔을 무릎에 걸친 채 거칠게 숨 쉰다 ──
def aslump(b=0.0):
    P = gsit(b)
    P['spine'] = [('X', -20 - 4 * b)]; P['head'] = [('X', 24 + 6 * b)]
    P['upper_arm.L'] = [('X', -34 - 3 * b), ('Y', 14)]; P['forearm.L'] = [('X', -26)]; P['hand.L'] = [('X', 30)]
    P['upper_arm.R'] = [('X', -34 - 3 * b), ('Y', -14)]; P['forearm.R'] = [('X', -26)]; P['hand.R'] = [('X', 30)]
    return P
EXTRA['aslump'] = [aslump(0), aslump(1)]
# 261차 맨손이 된 아쉬갈: 무기 든 몸(m)의 휘두르기는 그대로 쓰되, 서기 · 걷기는 빈손 몸(u)처럼 두 팔을 늘어뜨린다 (오른팔만 무기를 든 듯 앞으로 굽던 것)
EXTRA['uidle'] = [idle('u')]
EXTRA['uwalk'] = [walk(f / 8, 'u') for f in range(8)]
