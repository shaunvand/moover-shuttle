"""Cow spots like the ones on the van: a few overlapping circles melted together, then traced as a smooth path."""
import cv2, json, math, random, numpy as np
def blob(seed, k):
    R = random.Random(seed); N = 600; m = np.zeros((N, N), np.float32)
    x = y = 300.; a = R.uniform(0, 6.28)
    for i in range(k):
        r = R.uniform(52, 92); cv2.circle(m, (int(x), int(y)), int(r), 1, -1)
        a += R.uniform(-1.5, 1.5); d = r * R.uniform(1.0, 1.45); x += math.cos(a) * d; y += math.sin(a) * d
        x = min(max(x, 130), 470); y = min(max(y, 130), 470)
    m = cv2.GaussianBlur(m, (0, 0), 19)
    c = max(cv2.findContours((m > .5).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0, :].astype(float)
    n = 22; P = c[np.linspace(0, len(c), n, endpoint=False).astype(int)]
    lo, hi = P.min(0), P.max(0); P = (P - (lo + hi) / 2) * (100 / (hi - lo).max())
    d = f'M{P[0][0]:.1f} {P[0][1]:.1f}'
    for i in range(n):
        p, q, r, s = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]; u = q + (r - p) / 6; v = r - (s - q) / 6
        d += f'C{u[0]:.1f} {u[1]:.1f} {v[0]:.1f} {v[1]:.1f} {r[0]:.1f} {r[1]:.1f}'
    return d + 'Z'
A = json.load(open('assets.json'))
A['blobs'] = [blob(s, k) for s, k in ((5, 5), (12, 4), (23, 6), (31, 3), (44, 4), (52, 5), (67, 3), (73, 2))]
json.dump(A, open('assets.json', 'w'))
