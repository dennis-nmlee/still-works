"""Compare two sets of stereo renders from audio14-render.cjs, including v15 and v16.

With v14 as reference, defaults measure the v15 step. With v15 as reference,
use --scale 1.15 --delay-ms 0 to measure the effects-only v16 step. Keep the same sample
rate and variation count on both runs. This test compares the actual samples,
including their channel balance and timing, without normalizing the inputs.
"""
from pathlib import Path
import argparse
import json
import numpy as np


def compare(before, after, scale=1.5, delay_ms=6):
    gains, errors, peaks = [], [], [0., 0.]
    for job in range(1, 21):
        m, n = (json.loads((root / f'{job}.json').read_text()) for root in (before, after))
        for key in ('id', 'events', 'times', 'hz', 'key', 'kind', 'length', 'profile',
                    'smooth', 'intimate', 'reps', 'rate', 'spacing'):
            if m[key] != n[key]:
                raise ValueError(f'Job {job} differs in {key}')
        for i, run in enumerate((m, n)):
            if run['invalid'] or not 0 < run['peak'] < 1:
                raise ValueError(f'Job {job} invalid, silent or clipped in build {i}')
            peaks[i] = max(peaks[i], run['peak'])
        hz = m['hz']
        # The extra Web Audio peak guard buffers 6 ms before the master mute.
        lag = int(delay_ms * hz / 1000)
        for state in ('good', 'bad'):
            x, y = (np.fromfile(root / f'{job}-{state}.s16', dtype='<i2').reshape(-1, 2)
                    .astype(np.float64) for root in (before, after))
            if len(x) != len(y) or len(m['times']) != m['reps']:
                raise ValueError(f'Job {job} {state} has inconsistent lengths')
            for time in m['times']:
                start = round(time * hz)
                end = start + round((m['length'] + .70) * hz)
                if end + lag > len(y):
                    raise ValueError(f'Job {job} {state} has a truncated take')
                a, b = x[start:end], y[start+lag:end+lag]
                old, new = np.sum(a*a), np.sum(b*b)
                if not old or not new:
                    raise ValueError(f'Job {job} {state} is silent')
                gain = 10 * np.log10(new/old)
                # Allow independent rounding to 16-bit PCM on both sides.
                residual = np.sqrt(np.sum((b - scale*a)**2) / new)
                if abs(gain - 20*np.log10(scale)) > .01 or residual > .005:
                    raise ValueError(f'Job {job} {state} at {time}s: {gain:.4f} dB, residual {residual:.4%}')
                gains.append(gain)
                errors.append(residual)
    print(f'PASS {len(gains)} matched stereo takes, {min(gains):.4f} to {max(gains):.4f} dB')
    print(f'Peaks {20*np.log10(peaks[0]):.3f} to {20*np.log10(peaks[1]):.3f} dBFS, '
          f'largest RMS residual {max(errors):.3%}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path)
    parser.add_argument('after', type=Path)
    parser.add_argument('--scale', type=float, default=1.5)
    parser.add_argument('--delay-ms', type=float, default=6)
    args = parser.parse_args()
    if not np.isfinite([args.scale, args.delay_ms]).all() or args.scale <= 0 or args.delay_ms < 0:
        parser.error('Expected a positive scale and a nonnegative delay')
    compare(args.before, args.after, args.scale, args.delay_ms)
