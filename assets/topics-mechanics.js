/* mechanics question generators for kinematics, forces, moments and energy */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, polyTex, ratSum, int, pick } = U;
const G = 9.8;
const S = (x, n) => sig(x, n || 3);
// exactly 3 significant figures, keeping trailing zeros (e.g. 43 -> 43.0)
function sf3(x) {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0.00';
  const s = Number(x).toPrecision(3);
  if (/e/i.test(s)) return String(Number(s));
  return s.indexOf('.') < 0 ? s + '.0' : s;
}
const rad = deg => deg * Math.PI / 180;
function vline(x, label) { return { x, label }; }
function pts(list) { return list.map(p => ({ x: p[0], y: p[1], cls: p[2] || 2, label: p[3] || '' })); }

// constant acceleration (suvat)
topic({
  id: 'suvat', area: 'mechanics', group: 'Kinematics', order: 10,
  name: 'Constant acceleration (SUVAT)', blurb: 'Use the equations of motion for constant acceleration.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // accelerate then cruise, find total distence and average speed
        const u = int(r, 4, 12), a = pick(r, [1, 2, 3]), t1 = pick(r, [3, 4, 5, 6]);
        const v = u + a * t1, s1 = (u + v) * t1 / 2, t2 = pick(r, [4, 5, 6, 8]), s2 = v * t2;
        const D = s1 + s2, T = t1 + t2;
        return mk({
          hint: 'Split the journey into two stages. Use $v=u+at$ to find the speed at the end of the acceleration stage, then add the two distances and divide by the total time $' + T + '$ s.',
          prompt: 'A delivery van travelling at $' + u + '$ m s⁻¹ accelerates uniformly at $' + a + '$ m s⁻² for $' + t1 + '$ s. It then travels at the speed it has reached for a further $' + t2 + '$ s. Find the total distance travelled and the average speed for the whole journey.',
          answerTex: 'D = ' + fmt(D, 2) + '\\text{ m}, \\qquad \\text{average speed} = ' + fmt(D / T, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: false,
          steps: [
            step('Find the speed at the end of the acceleration stage', 'v = u + at = ' + u + ' + (' + a + ')(' + t1 + ') = ' + v + '\\text{ m s}^{-1}'),
            step('Distance while accelerating (area of trapezium)', 's_1 = \\frac{1}{2}(u + v)t_1 = \\frac{1}{2}(' + u + ' + ' + v + ')(' + t1 + ') = ' + fmt(s1, 2) + '\\text{ m}'),
            step('Distance while cruising at constant speed', 's_2 = vt_2 = (' + v + ')(' + t2 + ') = ' + fmt(s2, 2) + '\\text{ m}'),
            step('Add the distances and divide by the total time', 'D = ' + fmt(s1, 2) + ' + ' + fmt(s2, 2) + ' = ' + fmt(D, 2) + '\\text{ m};\\quad \\bar v = \\frac{' + fmt(D, 2) + '}{' + T + '} \\approx ' + fmt(D / T, 3) + '\\text{ m s}^{-1}'),
          ],
          solutionGraph: {
            type: 'plot', xmin: 0, xmax: T + 1, ymin: 0, ymax: v + 3, aria: 'Velocity-time graph for the two-stage journey', xlabel: 't (s)', ylabel: 'v (m/s)',
            curves: [{ fn: t => t <= t1 ? u + a * t : v, cls: 1, label: 'velocity', from: 0, to: T }],
            points: pts([[0, u, 2, 'u'], [t1, v, 3, 'v'], [T, v, 2, '']]),
          },
        });
      }
      // braking to rest, find the starting speed and stopping distance
      const a = pick(r, [2, 3, 4, 5]), t = pick(r, [3, 4, 5, 6]), u = a * t, s = u * t / 2;
      return mk({
        hint: 'Take the direction of motion as positive. You know $v=0$, $a=-' + a + '$ and $t=' + t + '$. Use $v=u+at$ for the starting speed, then $s=\\frac{1}{2}(u+v)t$ for the distance.',
        prompt: 'A cyclist braking on a straight road decelerates uniformly at $' + a + '$ m s⁻² and comes to rest after $' + t + '$ s. Find the cyclist\'s speed at the start of braking and the distance travelled while braking.',
        answerTex: 'u = ' + fmt(u, 2) + '\\text{ m s}^{-1}, \\qquad s = ' + fmt(s, 2) + '\\text{ m}', difficulty: 1, calc: false,
        steps: [
          step('Take the direction of motion as positive. At the end $v = 0$ and $a = -' + a + '$', '0 = u - ' + a + 't \\;\\Rightarrow\\; u = ' + a + '\\times ' + t + ' = ' + fmt(u, 2) + '\\text{ m s}^{-1}'),
          step('Use the average speed for uniform acceleration', 's = \\frac{1}{2}(u + 0)t = \\frac{1}{2}(' + fmt(u, 2) + ')(' + t + ') = ' + fmt(s, 2) + '\\text{ m}'),
          step('Check with $v^2 = u^2 + 2as$', '0 = ' + fmt(u * u, 2) + ' + 2(-' + a + ')s \\;\\Rightarrow\\; s = ' + fmt(s, 2) + '\\text{ m}'),
        ],
      });
    }

    if (level === 2) {
      if (r() < 0.5) {
        // read gradient and area from the velocity time graph
        const a1 = pick(r, [1.5, 2, 2.5]), t1 = pick(r, [6, 8, 10]), vmax = a1 * t1, t2 = pick(r, [4, 6, 8]), t3 = pick(r, [5, 6, 8]);
        const a2 = vmax / t3, T = t1 + t2 + t3;
        const dist = 0.5 * vmax * t1 + vmax * t2 + 0.5 * vmax * t3;
        return mk({
          hint: 'Acceleration is the gradient of each sloping section and distance is the area under the whole graph. Use $a_1 = ' + fmt(vmax, 2) + '/' + t1 + '$ and $a_2 = -' + fmt(vmax, 2) + '/' + t3 + '$, then add a triangle, a rectangle and a triangle.',
          prompt: 'The velocity–time graph shows a train accelerating uniformly from rest, travelling at constant speed, then decelerating uniformly to rest. Use the graph to find the acceleration during the first stage, the deceleration during the last stage, and the total distance travelled.',
          answerTex: 'a_1 = ' + fmt(a1, 2) + '\\text{ m s}^{-2}, \\qquad a_2 = -' + S(a2, 3) + '\\text{ m s}^{-2}, \\qquad D = ' + fmt(dist, 1) + '\\text{ m}', difficulty: 2, calc: false,
          steps: [
            step('The gradient of a velocity–time graph is acceleration', 'a_1 = \\frac{' + fmt(vmax, 2) + ' - 0}{' + t1 + '} = ' + fmt(a1, 2) + '\\text{ m s}^{-2}'),
            step('For the final stage the velocity falls from $' + fmt(vmax, 2) + '$ to $0$ in $' + t3 + '$ s', 'a_2 = \\frac{0 - ' + fmt(vmax, 2) + '}{' + t3 + '} \\approx -' + S(a2, 3) + '\\text{ m s}^{-2}'),
            step('Distance is the area under the graph: two triangles and a rectangle', 'D = \\frac{1}{2}(' + t1 + ')(' + fmt(vmax, 2) + ') + (' + t2 + ')(' + fmt(vmax, 2) + ') + \\frac{1}{2}(' + t3 + ')(' + fmt(vmax, 2) + ')'),
            step('Evaluate the area', 'D = ' + fmt(dist, 1) + '\\text{ m}'),
          ],
          questionGraph: {
            type: 'plot', xmin: 0, xmax: T + 1, ymin: 0, ymax: vmax * 1.25, aria: 'Velocity-time graph: acceleration, constant speed, deceleration', xlabel: 'time (s)', ylabel: 'velocity (m/s)',
            segments: [
              { x1: 0, y1: 0, x2: t1, y2: vmax, cls: 1 }, { x1: t1, y1: vmax, x2: t1 + t2, y2: vmax, cls: 1 }, { x1: t1 + t2, y1: vmax, x2: T, y2: 0, cls: 1 },
            ],
            points: pts([[0, 0, 2, 'O'], [t1, vmax, 3, '(' + t1 + ', ' + fmt(vmax, 2) + ')'], [t1 + t2, vmax, 3, '(' + (t1 + t2) + ', ' + fmt(vmax, 2) + ')'], [T, 0, 2, '']]),
          },
        });
      }
      // train between two posts, use v^2 = u^2 + 2as then v = u + at
      const u = pick(r, [4, 6, 8, 10]), a = pick(r, [0.5, 1, 1.5, 2]), d = pick(r, [60, 80, 100, 120]);
      const v2 = u * u + 2 * a * d, v = Math.sqrt(v2);
      const vv = Math.round(v * 1000) / 1000;
      // work from the stated (rounded) final speed so the answer matches the question data
      const aUsed = (vv * vv - u * u) / (2 * d);
      const t = (vv - u) / aUsed;
      return mk({
        hint: 'You have $u=' + u + '$, $v=' + fmt(vv, 3) + '$ and $s=' + d + '$ with time unknown. Use $v^2=u^2+2as$ to find the acceleration, then $v=u+at$ for the time.',
        prompt: 'A train passes signal post A at $' + u + '$ m s⁻¹ and signal post B, which is $' + d + '$ m further along the straight track, at $' + fmt(vv, 3) + '$ m s⁻¹. Assuming constant acceleration, find the acceleration and the time taken from A to B.',
        answerTex: 'a = ' + fmt(aUsed, 3) + '\\text{ m s}^{-2}, \\qquad t = ' + S(t, 3) + '\\text{ s}', difficulty: 2, calc: true,
        steps: [
          step('Use the equation that does not contain time', 'v^2 = u^2 + 2as \\;\\Rightarrow\\; a = \\frac{' + fmt(vv, 3) + '^2 - ' + u + '^2}{2\\times ' + d + '} = ' + fmt(aUsed, 3) + '\\text{ m s}^{-2}'),
          step('Use $v = u + at$ to find the time', 't = \\frac{v - u}{a} = \\frac{' + fmt(vv, 3) + ' - ' + u + '}{' + fmt(aUsed, 3) + '} \\approx ' + S(t, 3) + '\\text{ s}'),
          step('Check with $s = u t + \\frac{1}{2}at^2$', 's \\approx ' + u + '(' + S(t, 3) + ') + 0.5(' + fmt(aUsed, 3) + ')(' + S(t, 3) + ')^2 \\approx ' + d + '\\text{ m}'),
        ],
      });
    }

    // level 3
    if (r() < 0.5) {
      // catch up problem, q passes o a little later
      let u1, a1, delay, u2, a2;
      do {
        u1 = pick(r, [0, 2, 4, 6]); a1 = pick(r, [1, 2, 3]); delay = pick(r, [1, 2, 3]);
        u2 = pick(r, [8, 10, 12, 14, 16]); a2 = 0;
      } while (!(u2 > u1));
      // p has u1*t + 0.5 a1 t^2, q has u2 (t delay), so solve the quadratic in t
      const A = 0.5 * a1, B = u1 - u2, C = u2 * delay;
      const disc = B * B - 4 * A * C;
      if (disc >= 0) {
        const t = (-B + Math.sqrt(disc)) / (2 * A), D = u2 * (t - delay), v1 = u1 + a1 * t;
        if (t > delay && D > 0) {
          return mk({
            hint: 'Let $T$ be the time after P passes $O$. At the meeting point the distances are equal: $' + u1 + 'T + ' + fmt(A, 2) + 'T^2 = ' + u2 + '(T - ' + delay + ')$. Rearrange into a quadratic and take the larger root, where P is moving faster than Q.',
            prompt: 'A car P passes point $O$ with speed $' + u1 + '$ m s⁻¹ and accelerates uniformly at $' + a1 + '$ m s⁻². A second car Q passes $O$ ' + delay + ' s later, moving in the same direction at a constant speed of $' + u2 + '$ m s⁻¹. Find the time after P passes $O$, and the distance from $O$, at which P catches Q.',
            answerTex: 'T = ' + S(t, 3) + '\\text{ s}, \\qquad D = ' + S(D, 3) + '\\text{ m}', difficulty: 3, calc: true,
            steps: [
              step('Let $T$ be the time after P passes $O$. P has travelled $' + u1 + 'T + \\frac{1}{2}(' + a1 + ')T^2$; Q has travelled $' + u2 + '(T - ' + delay + ')$', (u1 === 0 ? '' : (u1 === 1 ? 'T' : u1 + 'T') + ' + ') + (A === 1 ? '' : fmt(A, 2)) + 'T^2 = ' + u2 + '(T - ' + delay + ')'),
              step('Rearrange into a quadratic in $T$', (A === 1 ? '' : fmt(A, 2)) + 'T^2 - ' + (u2 - u1) + 'T + ' + C + ' = 0'),
              step('Apply the quadratic formula and take the larger root, where P is faster than Q', 'T = ' + (2 * A === 1 ? '' : '\\frac{') + (u2 - u1) + ' + \\sqrt{' + fmt(disc, 2) + '}' + (2 * A === 1 ? '' : '}{' + fmt(2 * A, 2) + '}') + ' \\approx ' + S(t, 3) + '\\text{ s}'),
              step('Q has then been moving for $T - ' + delay + '$ seconds', 't_Q \\approx ' + S(t - delay, 3) + '\\text{ s}'),
              step('Find the common distance from $O$ using Q', 'D = ' + u2 + '(' + S(t - delay, 3) + ') \\approx ' + S(D, 3) + '\\text{ m}'),
              step('Check P\'s speed at the meeting point', 'v_P = ' + u1 + ' + ' + a1 + 'T \\approx ' + S(v1, 3) + '\\text{ m s}^{-1} > ' + u2 + '\\text{ m s}^{-1}'),
            ],
          });
        }
      }
    }
    // accelerate then brake, find max speed and total time
    const a1 = pick(r, [1, 2, 2.5]), a2 = pick(r, [2, 2.5, 4, 5]), D = pick(r, [300, 360, 420, 480, 540, 600]);
    const vmax = Math.sqrt(2 * D * (a1 * a2) / (a1 + a2));
    const t1 = vmax / a1, t2 = vmax / a2, T = t1 + t2;
    return mk({
      hint: 'Let $v$ be the maximum speed. The distance while accelerating is $v^2/(2a_1)$ and while braking is $v^2/(2a_2)$; their sum is $' + D + '$ m. Solve for $v$, then add $v/a_1$ and $v/a_2$.',
      prompt: 'A train starts from rest at station A and accelerates uniformly at $' + a1 + '$ m s⁻². At its maximum speed it brakes uniformly at $' + a2 + '$ m s⁻² and stops at station B, $' + D + '$ m from A. Find the maximum speed reached and the total journey time.',
      answerTex: 'v_{\\max} \\approx ' + S(vmax, 3) + '\\text{ m s}^{-1}, \\qquad T \\approx ' + S(T, 3) + '\\text{ s}', difficulty: 3, calc: true,
      steps: [
        step('Let $v$ be the maximum speed. The acceleration distance plus the braking distance equals $' + D + '$ m', '\\frac{v^2}{2a_1} + \\frac{v^2}{2a_2} = ' + D),
        step('Factorise and solve for $v$', 'v^2\\left(\\frac{1}{2(' + a1 + ')} + \\frac{1}{2(' + a2 + ')}\\right) = ' + D + ' \\;\\Rightarrow\\; v \\approx ' + S(vmax, 3) + '\\text{ m s}^{-1}'),
        step('Time accelerating and time braking', 't_1 = \\frac{v}{a_1} \\approx ' + S(t1, 3) + '\\text{ s}, \\qquad t_2 = \\frac{v}{a_2} \\approx ' + S(t2, 3) + '\\text{ s}'),
        step('Add the times', 'T = t_1 + t_2 \\approx ' + S(T, 3) + '\\text{ s}'),
      ],
    });
  },
});

// vertical motion
topic({
  id: 'vertical-motion', area: 'mechanics', group: 'Kinematics', order: 20,
  name: 'Vertical motion', blurb: 'Solve vertical projection problems under gravity.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // ball thrown up from a cliff, time to land and speed on impact
        const h = pick(r, [5, 10, 15, 20, 25, 30]), u = pick(r, [4.9, 9.8, 14.7, 19.6]);
        const disc = u * u + 2 * G * h, T = (u + Math.sqrt(disc)) / G, v = Math.sqrt(disc);
        return mk({
          hint: 'Take upwards as positive with $a=-9.8$. Use $s=-' + h + '$ in $s=ut-4.9t^2$ and take the positive root for $T$. For the landing speed use $v^2=u^2+2(-9.8)(-' + h + ')$ and take the downward (negative) root.',
          prompt: 'A ball is thrown vertically upwards with speed $' + fmt(u, 1) + '$ m s⁻¹ from the top of a cliff that is $' + h + '$ m high. Find the time taken for the ball to reach the ground below and its speed just before it lands. Use $g = 9.8$ m s⁻².',
          answerTex: 'T \\approx ' + S(T, 3) + '\\text{ s}, \\qquad v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
          steps: [
            step('Take upwards as positive, so $a = -9.8$ m s⁻² and the final displacement is $s = -' + h + '$ m', '- ' + h + ' = ' + fmt(u, 1) + 'T - 4.9T^2'),
            step('Rearrange and solve the quadratic (positive root)', '4.9T^2 - ' + fmt(u, 1) + 'T - ' + h + ' = 0 \\;\\Rightarrow\\; T \\approx ' + S(T, 3) + '\\text{ s}'),
            step('Use $v^2 = u^2 + 2as$ with $s = -' + h + '$', 'v^2 = ' + fmt(u * u, 2) + ' + 2(-9.8)(-' + h + ') = ' + fmt(disc, 2)),
            step('Take the negative square root because the ball is moving downwards', 'v \\approx -' + S(v, 3) + '\\text{ m s}^{-1}, \\quad \\text{speed} \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
          ],
          solutionGraph: {
            type: 'plot', xmin: 0, xmax: T * 1.08, ymin: -h * 1.08, ymax: Math.max(0, u * u / (2 * G)) * 1.2 + 1, aria: 'Displacement-time graph for the ball', xlabel: 't (s)', ylabel: 's (m)',
            curves: [{ fn: t => u * t - 4.9 * t * t, cls: 1, label: 'displacement from cliff top', from: 0, to: T }],
            points: pts([[0, 0, 2, 'launch'], [u / G, u * u / (2 * G), 3, 'highest'], [T, -h, 2, 'ground']]),
          },
        });
      }
      // stone dropped from rest, also find the distance in the last second
      const m = pick(r, [2, 3, 4, 5]), h = 4.9 * m * m, T = m, v = G * m;
      return mk({
        hint: 'Use $h=\\frac{1}{2}gt^2$ to find the total fall time. For the last second, subtract the distance fallen in the first $T-1$ seconds from the full height.',
        prompt: 'A stone is released from rest from the top of a tower $' + fmt(h, 1) + '$ m high. Find the total time to reach the ground and the distance fallen during the final second of its fall. Use $g = 9.8$ m s⁻².',
        answerTex: 'T = ' + fmt(T, 2) + '\\text{ s}, \\qquad \\text{last-second distance} = ' + fmt(h - 4.9 * (T - 1) * (T - 1), 2) + '\\text{ m}', difficulty: 1, calc: false,
        steps: [
          step('Take downwards as positive. Use $s = \\frac{1}{2}gt^2$', fmt(h, 1) + ' = 4.9T^2 \\;\\Rightarrow\\; T = ' + fmt(T, 2) + '\\text{ s}'),
          step('Find the distance fallen in the first $' + fmt(T - 1, 1) + '$ s', 's_1 = 4.9(' + fmt(T - 1, 1) + ')^2 = ' + fmt(4.9 * (T - 1) * (T - 1), 2) + '\\text{ m}'),
          step('Subtract from the full height to get the last-second distance', 'h - s_1 = ' + fmt(h, 1) + ' - ' + fmt(4.9 * (T - 1) * (T - 1), 2) + ' = ' + fmt(h - 4.9 * (T - 1) * (T - 1), 2) + '\\text{ m}'),
        ],
      });
    }

    if (level === 2) {
      // ball thrown up, time spent above a given height
      const k = pick(r, [3, 4, 5]), u = G * k, H = 4.9 * k * k, h = pick(r, [4.9, 9.8, 14.7, 19.6]);
      if (h < H) {
        // solve 4.9 t^2 minus u t plus h = 0 for the two times
        const disc = u * u - 4 * 4.9 * h, sq = Math.sqrt(disc);
        const t1 = (u - sq) / G, t2 = (u + sq) / G, dur = t2 - t1;
        return mk({
          hint: 'Set $' + fmt(u, 1) + 't - 4.9t^2 = ' + fmt(h, 1) + '$ (the ball reaches this height twice). Solve the quadratic for the two times and subtract them.',
          prompt: 'A ball is projected vertically upwards from ground level with speed $' + fmt(u, 1) + '$ m s⁻¹. For how long is the ball at least $' + fmt(h, 1) + '$ m above the ground? Use $g = 9.8$ m s⁻² and give your answer to 3 significant figures.',
          answerTex: '\\Delta t \\approx ' + sf3(dur) + '\\text{ s}', difficulty: 2, calc: true,
          steps: [
            step('Use $s = ut - \\frac{1}{2}gt^2$ with $s = ' + fmt(h, 1) + '$ m', '4.9t^2 - ' + fmt(u, 1) + 't + ' + fmt(h, 1) + ' = 0'),
            step('Solve the quadratic for the two times when the ball is at height $' + fmt(h, 1) + '$ m', 't = \\frac{' + fmt(u, 1) + ' \\pm \\sqrt{' + fmt(disc, 2) + '}}{9.8} \\;\\Rightarrow\\; t_1 \\approx ' + S(t1, 3) + '\\text{ s},\\; t_2 \\approx ' + S(t2, 3) + '\\text{ s}'),
            step('The time spent at or above this height is $t_2 - t_1$', '\\Delta t \\approx ' + S(t2, 3) + ' - ' + S(t1, 3) + ' \\approx ' + sf3(dur) + '\\text{ s}'),
            step('Check: the ball is above ' + fmt(h, 1) + ' m between these two times', '\\text{maximum height} = \\frac{u^2}{2g} \\approx ' + S(H, 3) + '\\text{ m} > ' + fmt(h, 1) + '\\text{ m}'),
          ],
          solutionGraph: {
            type: 'plot', xmin: 0, xmax: 2 * k * 1.08, ymin: 0, ymax: H * 1.2, aria: 'Height-time graph with the interval above the given height', xlabel: 't (s)', ylabel: 'height (m)',
            curves: [{ fn: t => u * t - 4.9 * t * t, cls: 1, label: 'height', from: 0, to: 2 * k }],
            hlines: [{ y: h, cls: 4 }],
            points: pts([[t1, h, 2, 'enters'], [t2, h, 2, 'leaves']]),
          },
        });
      }
    }

    // thrown up from a building, time of flight and speed on landing
    const h = pick(r, [10, 20, 30, 40, 50]), u = pick(r, [9.8, 14.7, 19.6, 24.5]);
    const disc = u * u + 2 * G * h, T = (u + Math.sqrt(disc)) / G, v = Math.sqrt(disc);

    if (level === 2) {
      return mk({
        hint: 'The stone rises an extra $u^2/(2g)$ above the window, so add that to the window height. For the flight time solve $-h=ut-4.9t^2$ and take the positive root.',
        prompt: 'A stone is thrown vertically upwards with speed $' + fmt(u, 1) + '$ m s⁻¹ from a window $' + h + '$ m above the ground. Find the greatest height above the ground reached by the stone and the total time until it hits the ground. Use $g = 9.8$ m s⁻².',
        answerTex: 'H_{\\max} \\approx ' + S(h + u * u / (2 * G), 3) + '\\text{ m}, \\qquad T \\approx ' + S(T, 3) + '\\text{ s}', difficulty: 2, calc: true,
        steps: [
          step('At the highest point the velocity is zero; height gained above the window', 'h_1 = \\frac{u^2}{2g} = \\frac{' + fmt(u * u, 2) + '}{19.6} \\approx ' + S(u * u / (2 * G), 3) + '\\text{ m}'),
          step('Add the height of the window', 'H_{\\max} = ' + h + ' + ' + S(u * u / (2 * G), 3) + ' \\approx ' + S(h + u * u / (2 * G), 3) + '\\text{ m}'),
          step('Take upwards as positive; displacement at ground level is $-' + h + '$ m', '- ' + h + ' = ' + fmt(u, 1) + 'T - 4.9T^2'),
          step('Solve the quadratic and take the positive root', '4.9T^2 - ' + fmt(u, 1) + 'T - ' + h + ' = 0 \\;\\Rightarrow\\; T \\approx ' + S(T, 3) + '\\text{ s}'),
        ],
      });
    }

    // two stones, the second one leaves later, find when and where they meet
    const k = pick(r, [4, 5, 6]), u1 = G * k, delay = 3, k2 = k - 1;
    const u2 = G * k2;
    // set the two displacements equal, the t^2 terms cancel and it is linear in t
    const denom = u2 + G * delay - u1;
    if (denom > 0 && u2 > 0) {
      const tMeet = (u2 * delay + 4.9 * delay * delay) / denom;
      if (tMeet > delay) {
        const sMeet = u1 * tMeet - 4.9 * tMeet * tMeet;
        const v1 = u1 - G * tMeet, v2 = u2 - G * (tMeet - delay);
        if (sMeet > 0) {
          return mk({
            hint: 'Let $t$ be the time after A is launched, so B has flown for $t-' + delay + '$ s. Set $s_A=s_B$; the $t^2$ terms cancel and leave a linear equation for $t$. Substitute $t$ back into $s_A$ for the height.',
            prompt: 'Stone A is projected vertically upwards from ground level with speed $' + fmt(u1, 1) + '$ m s⁻¹. Exactly $' + delay + '$ s later, stone B is projected vertically upwards from the same point with speed $' + fmt(u2, 1) + '$ m s⁻¹. Find the time after A is launched at which the stones meet, and the height at which they meet. Use $g = 9.8$ m s⁻².',
            answerTex: 't \\approx ' + S(tMeet, 3) + '\\text{ s after A is launched}, \\qquad h \\approx ' + S(sMeet, 3) + '\\text{ m}', difficulty: 3, calc: true,
            steps: [
              step('Let $t$ be the time after A is launched. B has then been in flight for $t - ' + delay + '$ s', 's_A = ' + fmt(u1, 1) + 't - 4.9t^2'),
              step('Write the displacement of B at the same instant', 's_B = ' + fmt(u2, 1) + '(t - ' + delay + ') - 4.9(t - ' + delay + ')^2'),
              step('The stones meet when $s_A = s_B$. Expand and collect terms', fmt(G * delay + u2 - u1, 1) + 't = ' + fmt(u2 * delay + 4.9 * delay * delay, 2)),
              step('Solve for $t$', 't = \\frac{' + fmt(u2 * delay + 4.9 * delay * delay, 2) + '}{' + fmt(G * delay + u2 - u1, 2) + '} \\approx ' + S(tMeet, 3) + '\\text{ s}'),
              step('Substitute into $s_A$ to find the height', 'h \\approx ' + fmt(u1, 1) + '(' + S(tMeet, 3) + ') - 4.9(' + S(tMeet, 3) + ')^2 \\approx ' + S(sMeet, 3) + '\\text{ m}'),
              step('Check the velocities at the meeting point', 'v_A \\approx ' + S(v1, 3) + '\\text{ m s}^{-1}, \\qquad v_B \\approx ' + S(v2, 3) + '\\text{ m s}^{-1}'),
            ],
            solutionGraph: {
              type: 'plot', xmin: 0, xmax: tMeet * 1.15 + delay, ymin: 0, ymax: Math.max(u1 * u1 / (2 * G), u2 * u2 / (2 * G)) * 1.2, aria: 'Height-time graphs for the two stones showing where they meet', xlabel: 't (s)', ylabel: 'height (m)',
              curves: [
                { fn: t => u1 * t - 4.9 * t * t, cls: 1, label: 'stone A', from: 0, to: tMeet },
                { fn: t => t < delay ? NaN : u2 * (t - delay) - 4.9 * (t - delay) * (t - delay), cls: 2, label: 'stone B', from: delay, to: tMeet },
              ],
              points: pts([[tMeet, sMeet, 3, 'meet']]),
            },
          });
        }
      }
    }
    // fallback, total distance while the ball goes up then comes back down
    const totalT = 2 * k, upT = k, H = 4.9 * k * k, obs = pick(r, [k + 1, k + 2]);
    const sObs = u1 * obs - 4.9 * obs * obs, dist = H + (H - sObs);
    return mk({
      hint: 'Find the time to the highest point $u/g=' + fmt(upT, 1) + '$ s and the greatest height $H=' + fmt(H, 1) + '$ m. Then find the displacement at $t=' + obs + '$ s and add the upward distance to the distance come back down.',
      prompt: 'A ball is projected vertically upwards from ground level with speed $' + fmt(u1, 1) + '$ m s⁻¹. Find the total distance travelled by the ball during the first $' + obs + '$ s of its motion. Use $g = 9.8$ m s⁻².',
      answerTex: '\\text{distance} \\approx ' + S(dist, 3) + '\\text{ m}', difficulty: 3, calc: true,
      steps: [
        step('Time to the highest point and the greatest height', 't_{\\text{up}} = \\frac{u}{g} = ' + fmt(upT, 1) + '\\text{ s}, \\qquad H = \\frac{u^2}{2g} = ' + fmt(H, 1) + '\\text{ m}'),
        step('At $t = ' + obs + '$ s the displacement from the ground is', 's = ' + fmt(u1, 1) + '(' + obs + ') - 4.9(' + obs + ')^2 = ' + fmt(sObs, 1) + '\\text{ m}'),
        step('The ball has gone up $' + fmt(H, 1) + '$ m and come down $' + fmt(H - sObs, 1) + '$ m. Add these distances', '\\text{distance} = ' + fmt(H, 1) + ' + ' + fmt(H - sObs, 1) + ' = ' + fmt(dist, 1) + '\\text{ m}'),
      ],
    });
  },
});

// kinematics with calculus
topic({
  id: 'kinematics-calculus', area: 'mechanics', group: 'Kinematics', order: 30,
  name: 'Variable acceleration', blurb: 'Use differentiation and integration to find velocity and acceleration.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // given s(t), find v and a at a time
        const a = pick(r, [1, 2]), b = pick(r, [-4, -3, -2, 2, 3]), c = pick(r, [4, 6, 8, 10]), t0 = int(r, 2, 5);
        const s = t => a * t * t * t + b * t * t + c * t, v = t => 3 * a * t * t + 2 * b * t + c, acc = t => 6 * a * t + 2 * b;
        const st = polyTex([[a, 3], [b, 2], [c, 1]], 't'), vt = polyTex([[3 * a, 2], [2 * b, 1], [c, 0]], 't'), at = polyTex([[6 * a, 1], [2 * b, 0]], 't');
        const v0 = v(t0), a0 = acc(t0);
        return mk({
          hint: 'Differentiate $s$ once using the power rule to get $v(t)$, then differentiate again to get $a(t)$. Substitute $t=' + t0 + '$ into both.',
          prompt: 'The displacement $s$ metres of a particle from a fixed point $O$ after $t$ seconds is $s = ' + st + '$. Find the velocity and the acceleration of the particle when $t = ' + t0 + '$ s.',
          answerTex: 'v = ' + fmt(v0, 2) + '\\text{ m s}^{-1}, \\qquad a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}', difficulty: 1, calc: false,
          steps: [
            step('Differentiate displacement to get velocity', 'v = \\frac{ds}{dt} = ' + vt),
            step('Differentiate velocity to get acceleration', 'a = \\frac{dv}{dt} = ' + at),
            step('Substitute $t = ' + t0 + '$', 'v = ' + fmt(v0, 2) + '\\text{ m s}^{-1}, \\qquad a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}'),
          ],
          solutionGraph: {
            type: 'plot', xmin: 0, xmax: t0 + 2, ymin: Math.min(0, v(0), v(t0 + 2)) - 2, ymax: Math.max(0, v(0), v(t0 + 2), v(t0)) + 3, aria: 'Velocity-time graph', xlabel: 't (s)', ylabel: 'v (m/s)',
            curves: [{ fn: v, cls: 1, label: 'v(t)', from: 0, to: t0 + 2 }], points: pts([[t0, v0, 3, 't = ' + t0]]),
          },
        });
      }
      // given v(t), find the acceleration and when it is zero
      const p = pick(r, [1, 2]), q = pick(r, [-6, -4, -3, -2]), c = pick(r, [4, 6, 8, 12]), t0 = int(r, 1, 4);
      const v = t => p * t * t + q * t + c, acc = t => 2 * p * t + q, a0 = acc(t0);
      const vt = polyTex([[p, 2], [q, 1], [c, 0]], 't'), at = polyTex([[2 * p, 1], [q, 0]], 't');
      return mk({
        hint: 'Differentiate $v$ term by term to get $a(t)=2\\times' + p + 't ' + (q < 0 ? '- ' + (-q) : '+ ' + q) + '$. Put $t=' + t0 + '$ into $a$ for the first part, then solve $a(t)=0$ for $t$.',
        prompt: 'A particle moves in a straight line with velocity $v = ' + vt + '$ m s⁻¹ after $t$ seconds, where $t \\ge 0$. Find the acceleration when $t = ' + t0 + '$ s and the time at which the acceleration is zero.',
        answerTex: 'a(' + t0 + ') = ' + fmt(a0, 2) + '\\text{ m s}^{-2}, \\qquad t = ' + fmt(-q / (2 * p), 2) + '\\text{ s}', difficulty: 1, calc: false,
        steps: [
          step('Differentiate velocity to get acceleration', 'a = \\frac{dv}{dt} = ' + at),
          step('Substitute $t = ' + t0 + '$', 'a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}'),
          step('Set the acceleration equal to zero', at + ' = 0 \\;\\Rightarrow\\; t = \\frac{' + (-q) + '}{' + (2 * p) + '} = ' + fmt(-q / (2 * p), 2) + '\\text{ s}'),
        ],
      });
    }

    if (level === 2) {
      // velocity changes sign, find displacement and total distance
      const p = pick(r, [1, 2]), roots = pick(r, [[1, 4], [2, 4], [1, 3], [2, 5]]);
      const r1 = roots[0], r2 = roots[1], sum = r1 + r2, prod = r1 * r2;
      const v = t => p * (t - r1) * (t - r2), V = t => p * (t * t * t / 3 - sum * t * t / 2 + prod * t);
      const T = r2 + 2, sT = V(T), dist = Math.abs(V(r1) - V(0)) + Math.abs(V(r2) - V(r1)) + Math.abs(V(T) - V(r2));
      const vt = p === 1 ? 't^2 - ' + sum + 't + ' + prod : p + 't^2 - ' + p * sum + 't + ' + p * prod;
      return mk({
        hint: 'Integrate $v$ with $s(0)=0$. Find when $v=0$ ($t=' + r1 + '$ and $t=' + r2 + '$), evaluate $s$ at those times and at $t=' + T + '$, then add the absolute size of each displacement.',
        prompt: 'A particle moving along a straight line has velocity $v = ' + vt + '$ m s⁻¹ at time $t$ seconds. Find the displacement of the particle from its starting point at $t = ' + T + '$ s, and the total distance travelled in the first $' + T + '$ s.',
        answerTex: '\\text{displacement} = ' + S(sT, 3) + '\\text{ m}, \\qquad \\text{distance} = ' + S(dist, 3) + '\\text{ m}', difficulty: 2, calc: false,
        steps: [
          step('Integrate velocity to get displacement: $s = \\int v\\,dt$ (taking $s(0)=0$)', 's(t) = ' + ratSum([{ n: p, d: 3, p: 3 }, { n: -p * sum, d: 2, p: 2 }, { n: p * prod, d: 1, p: 1 }], 't')),
          step('Evaluate the displacement at $t = ' + T + '$', 's(' + T + ') = ' + S(sT, 3) + '\\text{ m}'),
          step('Velocity is zero when $v = 0$: $t = ' + r1 + '$ and $t = ' + r2 + '$. The particle changes direction at these times', 's(' + r1 + ') = ' + S(V(r1), 3) + '\\text{ m}, \\quad s(' + r2 + ') = ' + S(V(r2), 3) + '\\text{ m}'),
          step('Add the sizes of the separate displacements', '\\text{distance} = |s(' + r1 + ') - s(0)| + |s(' + r2 + ') - s(' + r1 + ')| + |s(' + T + ') - s(' + r2 + ')| \\approx ' + S(dist, 3) + '\\text{ m}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: T + 0.5, ymin: Math.min(0, v(0), v(r1), v(r2), v((r1 + r2) / 2), v(T)) - 2, ymax: Math.max(0, v(0), v(r1), v(r2), v((r1 + r2) / 2), v(T)) + 2, aria: 'Velocity-time graph showing where the particle changes direction', xlabel: 't (s)', ylabel: 'v (m/s)',
          curves: [{ fn: v, cls: 1, label: 'v(t)', from: 0, to: T }], points: pts([[r1, 0, 3, 't = ' + r1], [r2, 0, 3, 't = ' + r2]]),
        },
      });
    }

    // acceleration depends on t, find when the particle returns to o
    if (r() < 0.5) {
      const k = pick(r, [2, 3, 4]), u0 = 0;
      // integrate twice, it returns to o when t = 6
      const a = t => 4 * k - 2 * k * t, v = t => 4 * k * t - k * t * t, s = t => 2 * k * t * t - k * t * t * t / 3;
      const aT = a(6), vT = v(6);
      return mk({
        hint: 'Integrate $a(t)=' + 4 * k + '-' + 2 * k + 't$ twice using $v(0)=0$ and $s(0)=0$. Set $s=0$, factor out $t^2$ and take the positive root $t=6$. Then substitute $t=6$ into $v$ and $a$.',
        prompt: 'A particle starts from rest at a fixed point $O$ and moves along a straight line with acceleration $a = ' + 4 * k + ' - ' + 2 * k + 't$ m s⁻² at time $t$ seconds. Show that the particle returns to $O$ when $t = 6$ s, and find its velocity and acceleration at that instant.',
        answerTex: 'v = ' + fmt(vT, 2) + '\\text{ m s}^{-1}, \\qquad a = ' + fmt(aT, 2) + '\\text{ m s}^{-2}', difficulty: 3, calc: false,
        steps: [
          step('Integrate acceleration to find velocity, using $v(0)=0$', 'v = \\int a\\,dt = ' + (4 * k) + 't - ' + k + 't^2'),
          step('Integrate velocity to find displacement, using $s(0)=0$', 's = \\int v\\,dt = ' + (2 * k) + 't^2 - \\frac{' + k + '}{3}t^3'),
          step('Set $s = 0$ and solve for $t > 0$', 't^2\\left(' + (2 * k) + ' - \\frac{' + k + '}{3}t\\right) = 0 \\;\\Rightarrow\\; t = 6\\text{ s}'),
          step('Substitute $t = 6$ into $v$ and $a$', 'v = ' + (4 * k) + '(6) - ' + k + '(36) = ' + fmt(vT, 2) + '\\text{ m s}^{-1}; \\qquad a = ' + (4 * k) + ' - ' + (2 * k) + '(6) = ' + fmt(aT, 2) + '\\text{ m s}^{-2}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: 6.4, ymin: vT * 1.15, ymax: 4 * k * 2 + 2, aria: 'Velocity-time graph with the particle momentarily at rest at t = 4', xlabel: 't (s)', ylabel: 'v (m/s)',
          curves: [{ fn: v, cls: 1, label: 'v(t)', from: 0, to: 6 }], points: pts([[0, 0, 2, 'O'], [4, 0, 3, 'turns'], [6, vT, 2, 'returns to O']]),
        },
      });
    }
    // 2d vector calculus
    const p = pick(r, [2, 3]), q = int(r, 1, 4), t0 = pick(r, [2, 3]);
    const vx = 3 * p * t0 * t0 - 2 * q * t0, vy = 4 * t0 + q;
    const ax = 6 * p * t0 - 2 * q, ay = 4, magA = Math.sqrt(ax * ax + ay * ay), magV = Math.sqrt(vx * vx + vy * vy);
    return mk({
      hint: 'Differentiate each component of $\\mathbf{v}$ to get $\\mathbf{a}(t)$, then put $t=' + t0 + '$. Find $|\\mathbf{a}|=\\sqrt{a_x^2+a_y^2}$ and the angle $\\tan^{-1}(a_y/a_x)$ with the $\\mathbf{i}$-direction.',
      prompt: 'A particle moves in a plane so that its velocity at time $t$ seconds is $\\mathbf{v} = (' + 3 * p + 't^2 - ' + 2 * q + 't)\\mathbf{i} + (' + 4 + 't + ' + q + ')\\mathbf{j}$ m s⁻¹. Find the magnitude and direction of its acceleration when $t = ' + t0 + '$ s.',
      answerTex: '|\\mathbf{a}| \\approx ' + S(magA, 3) + '\\text{ m s}^{-2}, \\qquad \\theta \\approx ' + S(Math.atan2(ay, ax) * 180 / Math.PI, 3) + '^\\circ \\text{ to } \\mathbf{i}', difficulty: 3, calc: true,
      steps: [
        step('Differentiate each component of velocity to get acceleration', '\\mathbf{a} = (' + 6 * p + 't - ' + 2 * q + ')\\mathbf{i} + 4\\mathbf{j}'),
        step('Substitute $t = ' + t0 + '$', '\\mathbf{a} = ' + ax + '\\mathbf{i} + 4\\mathbf{j}'),
        step('Find the magnitude', '|\\mathbf{a}| = \\sqrt{' + ax + '^2 + 4^2} \\approx ' + S(magA, 3) + '\\text{ m s}^{-2}'),
        step('Find the angle with the positive $\\mathbf{i}$-direction', '\\theta = \\tan^{-1}\\left(\\frac{4}{' + ax + '}\\right) \\approx ' + S(Math.atan2(ay, ax) * 180 / Math.PI, 3) + '^\\circ'),
        step('Check: the speed at this instant is $|\\mathbf{v}| \\approx ' + S(magV, 3) + '$ m s⁻¹, so state the acceleration as', '\\mathbf{a} \\approx ' + S(magA, 3) + '\\text{ m s}^{-2} \\text{ at } ' + S(Math.atan2(ay, ax) * 180 / Math.PI, 3) + '^\\circ \\text{ to } \\mathbf{i}'),
      ],
    });
  },
});

// projectiles
topic({
  id: 'projectiles', area: 'mechanics', group: 'Kinematics', order: 40,
  name: 'Projectiles', blurb: 'Resolve velocity and solve projectile problems in a vertical plane.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // horizontal projection from a height
        const k = pick(r, [2, 3, 4, 5]), h = 4.9 * k * k, u = pick(r, [6, 8, 10, 12, 15]);
        const T = k, R = u * T, vy = G * T, v = Math.sqrt(u * u + vy * vy);
        return mk({
          hint: 'Vertically the ball falls from rest from height $' + fmt(h, 1) + '$ m: use $h=\\frac{1}{2}gT^2$. Horizontally $R=uT$, and the landing speed is $\\sqrt{u^2+(gT)^2}$.',
          prompt: 'A ball is thrown horizontally with speed $' + u + '$ m s⁻¹ from the top of a cliff $' + fmt(h, 1) + '$ m high. Find the time it takes to reach the ground, the horizontal distance from the foot of the cliff at which it lands, and its speed just before landing. Use $g = 9.8$ m s⁻².',
          answerTex: 'T = ' + fmt(T, 2) + '\\text{ s}, \\qquad R = ' + fmt(R, 2) + '\\text{ m}, \\qquad v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
          steps: [
            step('Vertically the ball falls from rest: $h = \\frac{1}{2}gT^2$', 'T = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2(' + fmt(h, 1) + ')}{9.8}} = ' + fmt(T, 2) + '\\text{ s}'),
            step('Horizontally the speed is constant', 'R = uT = ' + u + '\\times ' + fmt(T, 2) + ' = ' + fmt(R, 2) + '\\text{ m}'),
            step('Vertical component of velocity on landing', 'v_y = gT = 9.8\\times ' + fmt(T, 2) + ' = ' + fmt(vy, 2) + '\\text{ m s}^{-1}'),
            step('Combine the horizontal and vertical components', 'v = \\sqrt{' + u + '^2 + ' + fmt(vy, 2) + '^2} \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
          ],
        });
      }
      // angled projection, range and max height
      const k = pick(r, [2, 3, 4, 5]), U = G * k, theta = pick(r, [30, 45, 60]), th = rad(theta);
      const ux = U * Math.cos(th), uy = U * Math.sin(th), H = uy * uy / (2 * G), T = 2 * uy / G, R = ux * T;
      return mk({
        hint: 'Resolve first: $u_x=' + fmt(U, 1) + '\\cos ' + theta + '^\\circ$ and $u_y=' + fmt(U, 1) + '\\sin ' + theta + '^\\circ$. Then use $H=u_y^2/(2g)$, $T=2u_y/g$ and $R=u_xT$.',
        prompt: 'A projectile is launched from ground level with speed $' + fmt(U, 1) + '$ m s⁻¹ at an angle of $' + theta + '^\\circ$ above the horizontal. Find the greatest height reached and the horizontal range. Use $g = 9.8$ m s⁻².',
        answerTex: 'H \\approx ' + S(H, 3) + '\\text{ m}, \\qquad R \\approx ' + S(R, 3) + '\\text{ m}', difficulty: 1, calc: true,
        steps: [
          step('Resolve the initial velocity into horizontal and vertical components', 'u_x = ' + fmt(U, 1) + '\\cos ' + theta + '^\\circ \\approx ' + S(ux, 4) + ',\\qquad u_y = ' + fmt(U, 1) + '\\sin ' + theta + '^\\circ \\approx ' + S(uy, 4) + '\\text{ m s}^{-1}'),
          step('At the highest point the vertical velocity is zero: $v_y^2 = u_y^2 - 2gH$', 'H = \\frac{u_y^2}{2g} \\approx \\frac{' + S(uy, 4) + '^2}{19.6} \\approx ' + S(H, 3) + '\\text{ m}'),
          step('Time of flight from $0 = u_y - g(T/2)$', 'T = \\frac{2u_y}{g} \\approx ' + S(T, 4) + '\\text{ s}'),
          step('Horizontal range', 'R = u_xT \\approx ' + S(ux, 4) + '\\times ' + S(T, 4) + ' \\approx ' + S(R, 3) + '\\text{ m}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: R * 1.06, ymin: 0, ymax: H * 1.3, aria: 'Projectile trajectory', xlabel: 'x (m)', ylabel: 'y (m)',
          curves: [{ fn: x => x * Math.tan(th) - G * x * x / (2 * ux * ux), cls: 1, label: 'trajectory', from: 0, to: R }],
          points: pts([[0, 0, 2, 'launch'], [R / 2, H, 3, 'highest'], [R, 0, 2, 'land']]),
        },
      });
    }

    if (level === 2) {
      // projected at an angle from a cliff
      const U = pick(r, [10, 12, 15, 18, 20]), theta = pick(r, [20, 30, 35, 45]), th = rad(theta), h = pick(r, [15, 20, 25, 30, 40]);
      const ux = U * Math.cos(th), uy = U * Math.sin(th);
      const T = (uy + Math.sqrt(uy * uy + 2 * G * h)) / G, R = ux * T;
      const vy = uy - G * T, v = Math.sqrt(ux * ux + vy * vy);
      return mk({
        hint: 'Resolve the initial velocity into $u_x$ and $u_y$. Take upwards as positive and solve $-h=u_yT-4.9T^2$ for the positive root $T$. Then use $R=u_xT$ and combine $u_x$ with $v_y=u_y-9.8T$.',
        prompt: 'A ball is projected from the top of a vertical cliff that is $' + h + '$ m high, with initial speed $' + U + '$ m s⁻¹ at an angle of $' + theta + '^\\circ$ above the horizontal. Find the time of flight, the horizontal distance from the base of the cliff at which it lands, and its speed just before landing. Use $g = 9.8$ m s⁻² and give your answers to 3 significant figures.',
        answerTex: 'T \\approx ' + sf3(T) + '\\text{ s}, \\qquad R \\approx ' + sf3(R) + '\\text{ m}, \\qquad v \\approx ' + sf3(v) + '\\text{ m s}^{-1}', difficulty: 2, calc: true,
        steps: [
          step('Resolve the initial velocity', 'u_x = ' + U + '\\cos ' + theta + '^\\circ \\approx ' + S(ux, 4) + ',\\qquad u_y = ' + U + '\\sin ' + theta + '^\\circ \\approx ' + S(uy, 4) + '\\text{ m s}^{-1}'),
          step('Vertically, take upwards as positive with $a = -9.8$ and final displacement $-' + h + '$ m', '- ' + h + ' = ' + S(uy, 4) + 'T - 4.9T^2'),
          step('Solve the quadratic for the positive root', '4.9T^2 - ' + S(uy, 4) + 'T - ' + h + ' = 0 \\;\\Rightarrow\\; T \\approx ' + sf3(T) + '\\text{ s}'),
          step('Horizontal distance is constant speed × time', 'R = u_xT \\approx ' + S(ux, 4) + '\\times ' + sf3(T) + ' \\approx ' + sf3(R) + '\\text{ m}'),
          step('Find the vertical velocity on landing: $v_y = u_y - 9.8T$', 'v_y \\approx ' + S(vy, 3) + '\\text{ m s}^{-1} \\;\\Rightarrow\\; v = \\sqrt{u_x^2 + v_y^2} \\approx ' + sf3(v) + '\\text{ m s}^{-1}'),
        ],
      });
    }

    // level 3
    if (r() < 0.5) {
      // reverse problem, find the angle and speed from range and height
      const k = pick(r, [4, 5, 6]), U = G * k, R = U * U / G, H = R / 4;
      return mk({
        hint: 'Use $H=U^2\\sin^2\\theta/(2g)$ and $R=U^2\\sin 2\\theta/g$. Dividing $4H$ by $R$ gives $\\tan\\theta$; find $\\theta$, then use $U=\\sqrt{gR/\\sin 2\\theta}$.',
        prompt: 'A projectile is launched from ground level and lands on the same horizontal plane. Its horizontal range is $' + fmt(R, 1) + '$ m and its greatest height above the ground is $' + fmt(H, 1) + '$ m. Find the angle of projection and the initial speed. Use $g = 9.8$ m s⁻².',
        answerTex: '\\theta = 45^\\circ, \\qquad U \\approx ' + S(U, 3) + '\\text{ m s}^{-1}', difficulty: 3, calc: true,
        steps: [
          step('For projection from ground level, the trajectory has greatest height $H = \\frac{U^2\\sin^2\\theta}{2g}$ and range $R = \\frac{U^2\\sin 2\\theta}{g}$', 'H = \\frac{U^2\\sin^2\\theta}{2g}, \\qquad R = \\frac{U^2\\sin 2\\theta}{g}'),
          step('Divide $4H$ by $R$ and use $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$', '\\frac{4H}{R} = \\frac{4(' + fmt(H, 1) + ')}{' + fmt(R, 1) + '} = 1 = \\tan\\theta'),
          step('So the angle of projection is $45^\\circ$. Use the range formula', 'R = \\frac{U^2\\sin 90^\\circ}{g} = \\frac{U^2}{g} \\;\\Rightarrow\\; U = \\sqrt{gR} \\approx ' + S(U, 3) + '\\text{ m s}^{-1}'),
          step('Check the greatest height', 'H = \\frac{U^2\\sin^2 45^\\circ}{2g} = \\frac{R}{4} = ' + fmt(H, 1) + '\\text{ m}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: R * 1.06, ymin: 0, ymax: H * 1.35, aria: 'Symmetric projectile trajectory reaching greatest height H and range R', xlabel: 'x (m)', ylabel: 'y (m)',
          curves: [{ fn: x => x - G * x * x / (U * U), cls: 1, label: 'trajectory', from: 0, to: R }],
          points: pts([[0, 0, 2, 'launch'], [R / 2, H, 3, 'highest'], [R, 0, 2, 'land']]),
        },
      });
    }
    // does it clear the wall, by how much, and its speed at the wall
    const U = pick(r, [18, 20, 24, 25]), theta = 45, th = rad(theta), d = pick(r, [15, 20, 25, 30]);
    const yWall = d * Math.tan(th) - G * d * d / (2 * U * U * Math.cos(th) * Math.cos(th));
    const wall = Math.floor(yWall - pick(r, [1, 2, 3]));
    if (wall > 0) {
      const tw = d / (U * Math.cos(th)), vy = U * Math.sin(th) - G * tw, speed = Math.sqrt(Math.pow(U * Math.cos(th), 2) + vy * vy);
      return mk({
        hint: 'The time to the wall is $t=' + d + '/(U\\cos 45^\\circ)$. Use $y=U\\sin45^\\circ\\,t-4.9t^2$ to check the height at the wall; for the speed use $v_y=U\\sin45^\\circ-9.8t$ and combine with $u_x=U\\cos45^\\circ$.',
        prompt: 'A ball is projected from ground level with speed $' + U + '$ m s⁻¹ at $45^\\circ$ above the horizontal, towards a vertical wall that is $' + d + '$ m away. The wall is $' + wall + '$ m high. Show that the ball clears the top of the wall, and find its speed at the instant it passes over the wall. Use $g = 9.8$ m s⁻².',
        answerTex: 'y \\approx ' + S(yWall, 3) + '\\text{ m} > ' + wall + '\\text{ m, so it clears by } \\approx ' + S(yWall - wall, 3) + '\\text{ m}; \\qquad v \\approx ' + S(speed, 3) + '\\text{ m s}^{-1}', difficulty: 3, calc: true,
        steps: [
          step('Horizontal velocity is constant; find the time to reach the wall', 'u_x = ' + U + '\\cos 45^\\circ \\approx ' + S(U * Math.cos(th), 4) + '; \\quad t = \\frac{d}{u_x} = \\frac{' + d + '}{' + S(U * Math.cos(th), 4) + '} \\approx ' + S(tw, 4) + '\\text{ s}'),
          step('Use the trajectory equation to find the height at horizontal distance $x = ' + d + '$ m', 'y = x\\tan\\theta - \\frac{gx^2}{2U^2\\cos^2\\theta} = ' + d + ' - \\frac{9.8(' + d + ')^2}{2(' + U + ')^2\\cos^2 45^\\circ}'),
          step('Evaluate the height and compare with the height of the wall', 'y \\approx ' + S(yWall, 3) + '\\text{ m} > ' + wall + '\\text{ m}; \\quad \\text{clearance} \\approx ' + S(yWall - wall, 3) + '\\text{ m} \\;\\checkmark'),
          step('Find the vertical velocity at the wall: $v_y = U\\sin 45^\\circ - gt$', 'v_y \\approx ' + S(U * Math.sin(th), 4) + ' - 9.8(' + S(tw, 4) + ') \\approx ' + S(vy, 4) + '\\text{ m s}^{-1}'),
          step('Combine the components to find the speed at the wall', 'v = \\sqrt{u_x^2 + v_y^2} \\approx ' + S(speed, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    // fallback, same reverse question with clean numbers
    const k2 = 5, U2 = G * k2, R2 = U2 * U2 / G, H2 = R2 / 4;
    return mk({
      hint: 'Use $H=U^2\\sin^2\\theta/(2g)$ and $R=U^2\\sin 2\\theta/g$. Dividing $4H$ by $R$ gives $\\tan\\theta$; find $\\theta$, then use $R=U^2\\sin 2\\theta/g$ to find $U$.',
      prompt: 'A projectile launched from ground level has horizontal range $' + fmt(R2, 1) + '$ m and greatest height $' + fmt(H2, 1) + '$ m above the ground. Find the angle of projection and the initial speed. Use $g = 9.8$ m s⁻².',
      answerTex: '\\theta = 45^\\circ, \\qquad U \\approx ' + S(U2, 3) + '\\text{ m s}^{-1}', difficulty: 3, calc: true,
      steps: [
        step('Use $H = U^2\\sin^2\\theta/(2g)$ and $R = U^2\\sin 2\\theta/g$', '\\frac{4H}{R} = \\tan\\theta = \\frac{4(' + fmt(H2, 1) + ')}{' + fmt(R2, 1) + '} = 1'),
        step('So $\\theta = 45^\\circ$', 'R = U^2/g \\;\\Rightarrow\\; U = \\sqrt{gR} \\approx ' + S(U2, 3) + '\\text{ m s}^{-1}'),
      ],
    });
  },
});

// newtons second law
topic({
  id: 'newton-laws', area: 'mechanics', group: 'Dynamics & forces', order: 10,
  name: "Newton's second law", blurb: 'Apply F = ma on a horizontal surface, at an angle or in a lift.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // smooth floor, force at an angle
        const m = pick(r, [4, 5, 6, 8, 10]), F = pick(r, [20, 24, 30, 36, 40, 48]), theta = pick(r, [30, 60]), th = rad(theta);
        const R = m * G - F * Math.sin(th), a = F * Math.cos(th) / m;
        if (R > 0) {
          return mk({
            hint: 'Resolve vertically: the applied force has an upward component $F\\sin\\theta$, so $R=mg-F\\sin\\theta$. Resolve horizontally: only $F\\cos\\theta$ accelerates the box, so $a=F\\cos\\theta/m$.',
            prompt: 'A box of mass $' + m + '$ kg rests on a smooth horizontal floor. A force of $' + F + '$ N is applied to the box at $' + theta + '^\\circ$ above the horizontal. Find the normal reaction from the floor and the acceleration of the box. Use $g = 9.8$ m s⁻².',
            answerTex: 'R \\approx ' + S(R, 3) + '\\text{ N}, \\qquad a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 1, calc: true,
            steps: [
              step('Resolve vertically. The floor is smooth, so there is no vertical friction', 'R + F\\sin\\theta = mg \\;\\Rightarrow\\; R = ' + m + '(9.8) - ' + F + '\\sin ' + theta + '^\\circ \\approx ' + S(R, 3) + '\\text{ N}'),
              step('Resolve horizontally. Only the horizontal component of the applied force acts', 'F\\cos\\theta = ma \\;\\Rightarrow\\; a = \\frac{' + F + '\\cos ' + theta + '^\\circ}{' + m + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
            ],
          });
        }
      }
      // lift moving down and slowing, find the scale reading
      const m = pick(r, [50, 60, 70, 75, 80]), a = pick(r, [1.5, 2, 2.5, 3, 4]), R = m * (G + a);
      return mk({
        hint: 'Moving down and slowing means the acceleration points upwards. With upwards positive, use $R-mg=ma$, so $R=m(g+a)$.',
        prompt: 'A student of mass $' + m + '$ kg stands on a weighing scale inside a lift. The lift is moving downwards and decelerating at $' + a + '$ m s⁻². Find the reading on the scale (the normal reaction from the scale). Use $g = 9.8$ m s⁻².',
        answerTex: 'R \\approx ' + S(R, 3) + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('Moving down and decelerating means the acceleration is upwards. Take upwards as positive', 'R - mg = ma'),
          step('Make $R$ the subject and substitute', 'R = m(g + a) = ' + m + '(9.8 + ' + a + ') \\approx ' + S(R, 3) + '\\text{ N}'),
          step('This is greater than the student\'s weight $mg \\approx ' + S(m * G, 3) + '$ N, as expected in an upward acceleration', 'R \\approx ' + S(R, 3) + '\\text{ N}'),
        ],
      });
    }

    if (level === 2) {
      if (r() < 0.5) {
        // car towing a trailer, acceleration and tension
        const m1 = pick(r, [1200, 1400, 1500, 1600, 1800]), m2 = pick(r, [300, 400, 500, 600]), F = pick(r, [4000, 4500, 5000, 6000]), R1 = pick(r, [500, 600, 700, 800]), R2 = pick(r, [200, 250, 300, 400]);
        const a = (F - R1 - R2) / (m1 + m2), T = R2 + m2 * a;
        if (a > 0) {
          return mk({
            hint: 'Treat car and trailer as one system to find $a=(' + F + '-' + R1 + '-' + R2 + ')/(' + m1 + '+' + m2 + ')$. Then apply $F=ma$ to the trailer alone: $T-' + R2 + '=' + m2 + 'a$.',
            prompt: 'A car of mass $' + m1 + '$ kg is towing a trailer of mass $' + m2 + '$ kg along a straight level road. The car\'s engine provides a forward driving force of $' + F + '$ N, and resistance forces of $' + R1 + '$ N on the car and $' + R2 + '$ N on the trailer act against the motion. Treat the car and trailer as particles connected by a light rigid tow bar. Find the acceleration of the system and the tension in the tow bar.',
            answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad T \\approx ' + S(T, 4) + '\\text{ N}', difficulty: 2, calc: true,
            steps: [
              step('For the whole system, the total mass is $' + m1 + ' + ' + m2 + '$ kg and the resultant forward force is $' + F + ' - ' + R1 + ' - ' + R2 + '$ N', 'F_{\\text{net}} = (' + m1 + ' + ' + m2 + ')a'),
              step('Solve for the acceleration', 'a = \\frac{' + F + ' - ' + R1 + ' - ' + R2 + '}{' + (m1 + m2) + '} = \\frac{' + (F - R1 - R2) + '}{' + (m1 + m2) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
              step('Now apply Newton\'s second law to the trailer alone. The tow bar tension $T$ pulls it forward and resistance $' + R2 + '$ N acts backwards', 'T - ' + R2 + ' = ' + m2 + 'a \\;\\Rightarrow\\; T = ' + R2 + ' + ' + m2 + '(' + S(a, 4) + ') \\approx ' + S(T, 4) + '\\text{ N}'),
            ],
          });
        }
      }
      // rough floor, force at an angle
      let m, F, mu, theta, th, R, fr, a;
      do {
        m = pick(r, [4, 5, 6, 8, 10]); F = pick(r, [30, 36, 40, 48, 50, 60]); mu = pick(r, [0.2, 0.25, 0.3, 0.35]); theta = pick(r, [30, 45]); th = rad(theta);
        R = m * G - F * Math.sin(th); fr = mu * R; a = (F * Math.cos(th) - fr) / m;
      } while (R <= 0 || a <= 0.2);
      return mk({
        hint: 'Resolve vertically first: $R=mg-F\\sin\\theta$. Then use limiting friction $F_r=\\mu R$, and resolve horizontally with $F\\cos\\theta-F_r=ma$.',
        prompt: 'A crate of mass $' + m + '$ kg sits on a rough horizontal floor where the coefficient of friction is $' + mu + '$. A force of $' + F + '$ N is applied to the crate at $' + theta + '^\\circ$ above the horizontal. Find the normal reaction, the frictional force and the acceleration of the crate. Use $g = 9.8$ m s⁻².',
        answerTex: 'R \\approx ' + S(R, 3) + '\\text{ N}, \\qquad F_r \\approx ' + S(fr, 3) + '\\text{ N}, \\qquad a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 2, calc: true,
        steps: [
          step('Resolve vertically. The vertical component of the applied force reduces the normal reaction', 'R = mg - F\\sin\\theta = ' + m + '(9.8) - ' + F + '\\sin ' + theta + '^\\circ \\approx ' + S(R, 3) + '\\text{ N}'),
          step('The crate moves, so limiting friction acts: $F_r = \\mu R$', 'F_r = ' + mu + '\\times ' + S(R, 4) + ' \\approx ' + S(fr, 3) + '\\text{ N}'),
          step('Apply Newton\'s second law horizontally', 'F\\cos\\theta - F_r = ma'),
          step('Solve for the acceleration', 'a = \\frac{' + F + '\\cos ' + theta + '^\\circ - ' + S(fr, 4) + '}{' + m + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
        ],
      });
    }

    // level 3
    if (r() < 0.5) {
      // block held against a rough wall, find the smallest push
      const m = pick(r, [2, 3, 4, 5, 6, 8]), mu = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]), Fmin = m * G / mu;
      return mk({
        hint: 'The wall pushes back with normal reaction $R=P$. At the minimum push, friction is limiting and balances the weight: $\\mu P=mg$.',
        prompt: 'A block of mass $' + m + '$ kg is held at rest against a rough vertical wall by a horizontal force of magnitude $P$ newtons. The coefficient of static friction between the block and the wall is $' + mu + '$. Find the minimum value of $P$ needed to prevent the block from sliding down. Use $g = 9.8$ m s⁻².',
        answerTex: 'P_{\\min} = ' + S(Fmin, 3) + '\\text{ N}', difficulty: 3, calc: true,
        steps: [
          step('Horizontally the wall pushes back on the block with normal reaction $R = P$', 'R = P'),
          step('For equilibrium vertically, the upward friction must balance the weight. At the minimum push, friction is limiting', 'F_r = \\mu R = \\mu P = mg'),
          step('Make $P$ the subject', 'P_{\\min} = \\frac{mg}{\\mu} = \\frac{' + m + '(9.8)}{' + mu + '} \\approx ' + S(Fmin, 3) + '\\text{ N}'),
          step('If $P$ is larger, the limiting friction $\\mu P$ exceeds $mg$, so equilibrium is possible', 'P \\ge ' + S(Fmin, 3) + '\\text{ N}'),
        ],
      });
    }
    // lift with a person inside, cable tension and scale reading
    const M = pick(r, [400, 500, 600, 800]), m = pick(r, [60, 70, 75, 80]), a = pick(r, [0.8, 1.2, 1.5, 2, 2.5]), T = (M + m) * (G + a), R = m * (G + a);
    return mk({
      hint: 'Treat cage and person as one system for the cable tension: $T-(M+m)g=(M+m)a$. For the floor reaction on the person alone use $R-mg=ma$.',
      prompt: 'A lift cage of mass $' + M + '$ kg contains a person of mass $' + m + '$ kg. The lift accelerates upwards at $' + a + '$ m s⁻². Find the tension in the supporting cable and the normal reaction from the lift floor on the person. Use $g = 9.8$ m s⁻².',
      answerTex: 'T \\approx ' + S(T, 4) + '\\text{ N}, \\qquad R \\approx ' + S(R, 4) + '\\text{ N}', difficulty: 3, calc: true,
      steps: [
        step('Treat the cage and person as one system of mass $' + (M + m) + '$ kg. The cable tension acts up and the total weight acts down', 'T - (M + m)g = (M + m)a'),
        step('Solve for the cable tension', 'T = (M + m)(g + a) = ' + (M + m) + '(9.8 + ' + a + ') \\approx ' + S(T, 4) + '\\text{ N}'),
        step('For the person alone, the normal reaction $R$ acts up and their weight $mg$ acts down', 'R - mg = ma \\;\\Rightarrow\\; R = m(g + a) = ' + m + '(9.8 + ' + a + ') \\approx ' + S(R, 4) + '\\text{ N}'),
        step('Compare with the person\'s true weight $mg \\approx ' + S(m * G, 3) + '$ N: the scale reads higher during upward acceleration', 'R \\approx ' + S(R, 4) + '\\text{ N} > mg'),
      ],
    });
  },
});

// connected particles
topic({
  id: 'connected-particles', area: 'mechanics', group: 'Dynamics & forces', order: 20,
  name: 'Connected particles', blurb: 'Find acceleration, tension and contact forces for connected particles.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);

    if (level === 1) {
      if (r() < 0.5) {
        // two blocks pushed together on a smooth floor
        const mA = int(r, 2, 6), mB = int(r, 2, 6), F = pick(r, [12, 18, 24, 30, 36, 42, 48]);
        const a = F / (mA + mB), P = mB * a;
        return mk({
          hint: 'Find $a$ from the whole system: $a=' + F + '/(' + mA + '+' + mB + ')$. The push $P$ is the only horizontal force on B, so $P=m_Ba$.',
          prompt: 'Two blocks A and B, of masses $' + mA + '$ kg and $' + mB + '$ kg, are in contact on a smooth horizontal floor. A horizontal force of $' + F + '$ N is applied to A, pushing both blocks along the floor. Find the acceleration of the blocks and the force that A exerts on B.',
          answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad P \\approx ' + S(P, 3) + '\\text{ N}', difficulty: 1, calc: true,
          steps: [
            step('For the whole system, the total mass is $' + (mA + mB) + '$ kg', 'F = (m_A + m_B)a \\;\\Rightarrow\\; a = \\frac{' + F + '}{' + (mA + mB) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
            step('Apply Newton\'s second law to B alone. The only horizontal force on B is the push $P$ from A', 'P = m_B a = ' + mB + '\\left(\\frac{' + F + '}{' + (mA + mB) + '}\\right) \\approx ' + S(P, 3) + '\\text{ N}'),
          ],
        });
      }
      // two masses over a pulley, find acceleration and tension
      const pr = pick(r, [[2, 3], [3, 5], [2, 5], [1, 4], [4, 6], [3, 6], [1, 3], [2, 4], [5, 7]]), m1 = pr[0], m2 = pr[1];
      const a = (m2 - m1) * G / (m1 + m2), T = 2 * m1 * m2 * G / (m1 + m2);
      return mk({
        hint: 'Write $m_2g-T=m_2a$ and $T-m_1g=m_1a$ (the $' + m2 + '$ kg particle moves down). Add them to get $a$, then substitute back to get $T$.',
        prompt: 'Two particles of masses $' + m1 + '$ kg and $' + m2 + '$ kg are connected by a light inextensible string passing over a smooth fixed pulley. The system is released from rest. Find the acceleration of each particle and the tension in the string. Use $g = 9.8$ m s⁻².',
        answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad T \\approx ' + S(T, 4) + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('The heavier $' + m2 + '$ kg particle moves down and the lighter one moves up', 'm_2g - T = m_2a, \\qquad T - m_1g = m_1a'),
          step('Add the equations to eliminate $T$', '(m_2 - m_1)g = (m_1 + m_2)a \\;\\Rightarrow\\; a = \\frac{' + (m2 - m1) + '(9.8)}{' + (m1 + m2) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
          step('Substitute into the lighter particle\'s equation', 'T = m_1(g + a) \\approx ' + m1 + '(9.8 + ' + S(a, 4) + ') \\approx ' + S(T, 4) + '\\text{ N}'),
        ],
      });
    }

    if (level === 2) {
      // particle on a smooth table linked to a hanging mass
      const mT = int(r, 2, 8), mH = int(r, 2, 7), a = mH * G / (mT + mH), T = mT * a, t = pick(r, [2, 3, 4]), v = a * t;
      return mk({
        hint: 'For B moving down: $m_Bg-T=m_Ba$. For A on the smooth table: $T=m_Aa$. Add them to get $a=m_Bg/(m_A+m_B)$, then $T=m_Aa$ and $v=at$.',
        prompt: 'A particle A of mass $' + mT + '$ kg rests on a smooth horizontal table. It is connected by a light inextensible string passing over a smooth pulley at the table edge to a particle B of mass $' + mH + '$ kg hanging vertically below the pulley. The system is released from rest. Find the acceleration, the tension in the string and the speed of B after $' + t + '$ s. Use $g = 9.8$ m s⁻².',
        answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad T \\approx ' + S(T, 3) + '\\text{ N}, \\qquad v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 2, calc: true,
        steps: [
          step('For B, which moves down: $m_Bg - T = m_Ba$; for A on the smooth table: $T = m_Aa$', 'm_Bg - m_Aa = m_Ba'),
          step('Solve for $a$', 'a = \\frac{m_Bg}{m_A + m_B} = \\frac{' + mH + '(9.8)}{' + (mT + mH) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
          step('Find the tension from A\'s equation', 'T = m_Aa = ' + mT + '(' + S(a, 4) + ') \\approx ' + S(T, 3) + '\\text{ N}'),
          step('Both particles have the same speed. Use $v = u + at$ with $u = 0$', 'v = \\frac{' + mH + '(9.8)}{' + (mT + mH) + '}\\times ' + t + ' \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }

    // level 3
    if (r() < 0.5) {
      // rough table and hanging mass
      const mT = pick(r, [4, 5, 6, 8]), mH = pick(r, [3, 4, 5, 6]), mu = pick(r, [0.2, 0.25, 0.3, 0.4]);
      const a = (mH - mu * mT) * G / (mT + mH);
      if (a > 0.2) {
        const T = mT * (a + mu * G), Fr = mu * mT * G;
        return mk({
          hint: 'Friction on A is $\\mu m_Ag$ opposing motion. Write $T-\\mu m_Ag=m_Aa$ and $m_Bg-T=m_Ba$, add them to get $a$, then find $T$ from A\'s equation.',
          prompt: 'Particle A of mass $' + mT + '$ kg lies on a rough horizontal table and is connected by a light inextensible string over a smooth pulley at the table edge to particle B of mass $' + mH + '$ kg hanging vertically. The coefficient of friction between A and the table is $' + mu + '$. The system is released from rest. Find the acceleration of the system and the tension in the string. Use $g = 9.8$ m s⁻².',
          answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad T \\approx ' + S(T, 4) + '\\text{ N}', difficulty: 3, calc: true,
          steps: [
            step('A moves horizontally. Its normal reaction is $m_Ag$, so limiting friction is $F_r = \\mu m_Ag$', 'R = ' + mT + '(9.8), \\quad F_r = ' + mu + 'R \\approx ' + S(Fr, 3) + '\\text{ N}'),
            step('Write an equation of motion for each particle', 'T - F_r = m_Aa, \\qquad m_Bg - T = m_Ba'),
            step('Add the equations to eliminate $T$', '(m_B - \\mu m_A)g = (m_A + m_B)a'),
            step('Substitute and solve for $a$', 'a = \\frac{(' + mH + ' - ' + mu + '\\times ' + mT + ')(9.8)}{' + (mT + mH) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
            step('Use A\'s equation to find $T$', 'T = m_A(a + \\mu g) = ' + mT + '(' + S(a, 4) + ' + ' + mu + '\\times 9.8) \\approx ' + S(T, 4) + '\\text{ N}'),
          ],
        });
      }
    }
    // smooth plane linked to a hanging mass over a pulley
    let mP, mH, theta, th;
    do {
      theta = pick(r, [30, 45, 60]); th = rad(theta); mP = pick(r, [2, 3, 4, 5, 6]); mH = pick(r, [3, 4, 5, 6, 7]);
    } while (mH <= mP * Math.sin(th) + 0.5);
    const a = G * (mH - mP * Math.sin(th)) / (mP + mH), T = mH * (G - a);
    return mk({
      hint: 'The component of P\'s weight down the plane is $m_Pg\\sin ' + theta + '^\\circ$. Add $m_Qg-T=m_Qa$ and $T-m_Pg\\sin\\theta=m_Pa$ to find $a$, then use $T=m_Q(g-a)$.',
      prompt: 'A particle P of mass $' + mP + '$ kg rests on a smooth plane inclined at $' + theta + '^\\circ$ to the horizontal. A light inextensible string runs from P up the plane, over a smooth pulley at the top, to a particle Q of mass $' + mH + '$ kg hanging vertically. The system is released from rest with Q moving downwards. Find the acceleration of the system and the tension in the string. Use $g = 9.8$ m s⁻².',
      answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad T \\approx ' + S(T, 4) + '\\text{ N}', difficulty: 3, calc: true,
      steps: [
        step('Resolve P\'s weight along the plane. The component down the plane is $m_Pg\\sin\\theta$', 'm_Pg\\sin ' + theta + '^\\circ \\approx ' + S(mP * G * Math.sin(th), 3) + '\\text{ N}'),
        step('Write equations of motion: for Q moving down, and for P moving up the plane', 'm_Qg - T = m_Qa, \\qquad T - m_Pg\\sin\\theta = m_Pa'),
        step('Add the equations to eliminate $T$', '(m_Q - m_P\\sin\\theta)g = (m_P + m_Q)a'),
        step('Solve for $a$', 'a = \\frac{(' + mH + ' - ' + mP + '\\sin ' + theta + '^\\circ)(9.8)}{' + (mP + mH) + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
        step('Use Q\'s equation to find $T$', 'T = m_Q(g - a) = ' + mH + '(9.8 - ' + S(a, 4) + ') \\approx ' + S(T, 4) + '\\text{ N}'),
      ],
    });
  },
});



// friction
topic({
  id: 'friction', area: 'mechanics', group: 'Dynamics & forces', order: 30,
  name: 'Friction', blurb: 'Use limiting friction, the model F = μR and motion on rough surfaces.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const m = int(r, 4, 12), mu = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]), F = pick(r, [20, 30, 40, 50, 60]);
        const R = m * G, Flim = mu * R, a = Math.max(0, (F - Flim) / m);
        return mk({
          hint: 'Find $R=mg$ and the limiting friction $\\mu R=' + S(Flim, 3) + '$ N. The friction force is the smaller of the applied force and the limit. If the force exceeds the limit, use $a=(F-F_r)/m$.',
          prompt: 'A box of mass $' + m + '$ kg rests on a rough horizontal floor. The coefficient of friction between the box and the floor is $' + mu + '$. A horizontal force of $' + F + '$ N is applied to the box. Find the friction force acting on the box and its acceleration. Use $g = 9.8$ m s⁻².',
          answerTex: 'F_r \\approx ' + S(Math.min(F, Flim), 3) + '\\text{ N}, \\qquad a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 1, calc: true,
          steps: [
            step('The normal reaction equals the weight', 'R = mg = ' + m + '(9.8) = ' + S(R, 3) + '\\text{ N}'),
            step('The limiting friction is $\\mu R$', 'F_{\\lim} = ' + mu + '\\times ' + S(R, 3) + ' \\approx ' + S(Flim, 3) + '\\text{ N}'),
            step('If the applied force is less than the limit, friction matches it; otherwise the box accelerates', 'F_r = \\min(' + F + ', ' + S(Flim, 3) + ') \\approx ' + S(Math.min(F, Flim), 3) + '\\text{ N}'),
            step('Apply Newton\'s second law horizontally', 'a = \\frac{' + F + ' - F_r}{' + m + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
          ],
        });
      }
      const m = int(r, 5, 15), mu = pick(r, [0.2, 0.25, 0.3, 0.4]), u = pick(r, [8, 10, 12, 15]);
      const a = mu * G, s = u * u / (2 * a);
      return mk({
        hint: 'Friction gives a deceleration of $\\mu g=' + S(a, 3) + '$ m s⁻². Use $v^2=u^2+2as$ with final speed $0$ to find the distance $s=u^2/(2\\mu g)$.',
        prompt: 'A particle of mass $' + m + '$ kg is sliding across a rough horizontal floor with initial speed $' + u + '$ m s⁻¹. The coefficient of friction is $' + mu + '$. Find the deceleration and the distance travelled before the particle comes to rest. Use $g = 9.8$ m s⁻².',
        answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}, \\qquad s \\approx ' + S(s, 3) + '\\text{ m}', difficulty: 1, calc: true,
        steps: [
          step('The normal reaction is $mg$, so the friction force is $\\mu mg$', 'F_r = ' + mu + '\\times ' + m + '\\times 9.8 \\approx ' + S(mu * m * G, 3) + '\\text{ N}'),
          step('Apply Newton\'s second law', 'a = -\\frac{F_r}{m} = -' + mu + '\\times 9.8 \\approx -' + S(a, 3) + '\\text{ m s}^{-2}'),
          step('Use $v^2 = u^2 + 2as$ with final speed $0$', '0 = ' + u + '^2 + 2(-' + S(a, 3) + ')s \\;\\Rightarrow\\; s \\approx ' + S(s, 3) + '\\text{ m}'),
        ],
      });
    }
    if (level === 2) {
      let m, mu, theta, th, R, Flim, Wp, aDown;
      do {
        m = int(r, 4, 10); mu = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]); theta = pick(r, [20, 25, 30, 35, 40]); th = rad(theta);
        R = m * G * Math.cos(th); Flim = mu * R; Wp = m * G * Math.sin(th);
        aDown = G * (Math.sin(th) - mu * Math.cos(th));
      } while (aDown <= 0.2);
      return mk({
        hint: 'Resolve: $R=mg\\cos\\theta$ and the weight component down the plane is $mg\\sin\\theta$. At the point of slipping $F_r=\\mu R$, then $ma=mg\\sin\\theta-\\mu mg\\cos\\theta$.',
        prompt: 'A box of mass $' + m + '$ kg is placed on a plane inclined at $' + theta + '^\\circ$ to the horizontal. The coefficient of friction is $' + mu + '$. Find the friction force when the box is on the point of slipping, and the acceleration if it is released from rest. Use $g = 9.8$ m s⁻².',
        answerTex: 'F_r \\approx ' + S(Flim, 3) + '\\text{ N}, \\qquad a \\approx ' + S(aDown, 3) + '\\text{ m s}^{-2}', difficulty: 2, calc: true,
        steps: [
          step('Resolve the weight into components parallel and perpendicular to the plane', 'W_{\\parallel} = mg\\sin\\theta \\approx ' + S(Wp, 3) + '\\text{ N}, \\qquad R = mg\\cos\\theta \\approx ' + S(R, 3) + '\\text{ N}'),
          step('At the point of slipping, friction is limiting', 'F_r = \\mu R \\approx ' + mu + '\\times ' + S(R, 3) + ' \\approx ' + S(Flim, 3) + '\\text{ N}'),
          step('If released, apply Newton\'s second law down the plane', 'ma = mg\\sin\\theta - \\mu mg\\cos\\theta'),
          step('Solve for $a$', 'a = g(\\sin ' + theta + '^\\circ - ' + mu + '\\cos ' + theta + '^\\circ) \\approx ' + S(aDown, 3) + '\\text{ m s}^{-2}'),
        ],
      });
    }
    let m, mu, F, theta, th, R, Flim, a;
    do {
      m = int(r, 5, 12); mu = pick(r, [0.2, 0.25, 0.3, 0.4]); F = pick(r, [40, 50, 60, 80]); theta = pick(r, [20, 30, 40]); th = rad(theta);
      R = m * G - F * Math.sin(th); Flim = mu * R; a = (F * Math.cos(th) - Flim) / m;
    } while (R <= 0 || a <= 0.2);
    return mk({
      hint: 'Resolve vertically first: $R=mg-F\\sin\\theta$. The limiting friction is $\\mu R$, and horizontally $F\\cos\\theta-\\mu R=ma$.',
      prompt: 'A box of mass $' + m + '$ kg rests on a rough horizontal floor. A force of $' + F + '$ N is applied to the box at an angle of $' + theta + '^\\circ$ above the horizontal. The coefficient of friction is $' + mu + '$. Find the normal reaction, the limiting friction and the acceleration of the box. Use $g = 9.8$ m s⁻².',
      answerTex: 'R \\approx ' + S(R, 3) + '\\text{ N}, \\qquad F_{\\lim} \\approx ' + S(Flim, 3) + '\\text{ N}, \\qquad a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 3, calc: true,
      steps: [
        step('Resolve the applied force. Vertically, $R + F\\sin\\theta = mg$', 'R = mg - F\\sin ' + theta + '^\\circ \\approx ' + m + '(9.8) - ' + F + '\\sin ' + theta + '^\\circ \\approx ' + S(R, 3) + '\\text{ N}'),
        step('The limiting friction is $\\mu R$', 'F_{\\lim} = ' + mu + '\\times ' + S(R, 3) + ' \\approx ' + S(Flim, 3) + '\\text{ N}'),
        step('Horizontally, the applied component is $F\\cos\\theta$', 'F\\cos ' + theta + '^\\circ \\approx ' + S(F * Math.cos(th), 3) + '\\text{ N}'),
        step('Apply Newton\'s second law', 'a = \\frac{F\\cos\\theta - \\mu R}{m} \\approx \\frac{' + S(F * Math.cos(th), 3) + ' - ' + S(Flim, 3) + '}{' + m + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
      ],
    });
  },
});

// inclined planes
topic({
  id: 'inclined-planes', area: 'mechanics', group: 'Dynamics & forces', order: 40,
  name: 'Inclined planes', blurb: 'Resolve weight and friction on a plane inclined to the horizontal.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const m = int(r, 2, 8), theta = pick(r, [20, 25, 30, 35, 40, 45]), th = rad(theta);
        const a = G * Math.sin(th);
        return mk({
          hint: 'Resolve along the plane: the only force down the plane is the weight component $mg\\sin\\theta$. The mass cancels, giving $a=g\\sin\\theta$.',
          prompt: 'A particle of mass $' + m + '$ kg slides down a smooth plane inclined at $' + theta + '^\\circ$ to the horizontal. Find its acceleration down the plane. Use $g = 9.8$ m s⁻².',
          answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 1, calc: true,
          steps: [
            step('Resolve the weight into components parallel and perpendicular to the plane', 'mg\\sin ' + theta + '^\\circ, \\qquad R = mg\\cos ' + theta + '^\\circ'),
            step('Apply Newton\'s second law down the plane', 'ma = mg\\sin ' + theta + '^\\circ'),
            step('The mass cancels', 'a = g\\sin ' + theta + '^\\circ \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
          ],
        });
      }
      const m = int(r, 3, 10), theta = pick(r, [20, 30, 40, 50]), th = rad(theta), u = pick(r, [5, 6, 8, 10]);
      const a = G * Math.sin(th), s = u * u / (2 * a), T = u / a;
      return mk({
        hint: 'Up the smooth plane the deceleration is $g\\sin\\theta=' + S(a, 3) + '$ m s⁻². Use $v=u-at$ with $v=0$ for the time and $v^2=u^2-2as$ for the distance.',
        prompt: 'A particle is projected up a smooth plane inclined at $' + theta + '^\\circ$ to the horizontal with speed $' + u + '$ m s⁻¹. Find the distance travelled up the plane before it stops and the time taken. Use $g = 9.8$ m s⁻².',
        answerTex: 's \\approx ' + S(s, 3) + '\\text{ m}, \\qquad T \\approx ' + S(T, 3) + '\\text{ s}', difficulty: 1, calc: true,
        steps: [
          step('The deceleration up the plane is $g\\sin\\theta$', 'a = -g\\sin ' + theta + '^\\circ \\approx -' + S(a, 3) + '\\text{ m s}^{-2}'),
          step('Use $v = u + at$ with final speed $0$', 'T = \\frac{' + u + '}{' + S(a, 3) + '} \\approx ' + S(T, 3) + '\\text{ s}'),
          step('Use $v^2 = u^2 + 2as$', 's = \\frac{' + u + '^2}{2(' + S(a, 3) + ')} \\approx ' + S(s, 3) + '\\text{ m}'),
        ],
      });
    }
    if (level === 2) {
      const m = int(r, 4, 10), theta = pick(r, [25, 30, 35, 40]), th = rad(theta), mu = pick(r, [0.2, 0.25, 0.3, 0.4]);
      const aDown = G * (Math.sin(th) - mu * Math.cos(th)), aUp = -G * (Math.sin(th) + mu * Math.cos(th));
      return mk({
        hint: 'Resolve along the plane with $R=mg\\cos\\theta$. Sliding down: friction acts up the plane, so $ma=mg\\sin\\theta-\\mu mg\\cos\\theta$. Sliding up: weight and friction both act down the plane, so $ma=-mg\\sin\\theta-\\mu mg\\cos\\theta$.',
        prompt: 'A particle of mass $' + m + '$ kg is on a rough plane inclined at $' + theta + '^\\circ$ to the horizontal, where the coefficient of friction is $' + mu + '$. Find its acceleration when it is (a) sliding down the plane and (b) sliding up the plane, taking the direction of motion as positive in each case. Use $g = 9.8$ m s⁻².',
        answerTex: 'a_{\\text{down}} \\approx ' + S(aDown, 3) + '\\text{ m s}^{-2}, \\qquad a_{\\text{up}} \\approx ' + S(aUp, 3) + '\\text{ m s}^{-2}', difficulty: 2, calc: true,
        parts: [
          { hint: 'Sliding down: friction acts up the plane. Resolve along the plane: $ma = mg\\sin\\theta - \\mu mg\\cos\\theta$. The mass cancels.', answerTex: 'a_{\\text{down}} \\approx ' + S(aDown, 3) + '\\text{ m s}^{-2}' },
          { hint: 'Sliding up: weight and friction both act down the plane. Resolve along the plane: $ma = -mg\\sin\\theta - \\mu mg\\cos\\theta$.', answerTex: 'a_{\\text{up}} \\approx ' + S(aUp, 3) + '\\text{ m s}^{-2}' },
        ],
        steps: [
          step('Resolve weight: component down the plane is $mg\\sin\\theta$, normal reaction is $mg\\cos\\theta$', 'R = ' + m + '(9.8)\\cos ' + theta + '^\\circ'),
          step('Sliding down: friction acts up the plane', 'ma_{\\text{down}} = mg\\sin\\theta - \\mu mg\\cos\\theta'),
          step('Sliding up: friction also acts down the plane', 'ma_{\\text{up}} = -mg\\sin\\theta - \\mu mg\\cos\\theta'),
          step('Cancel $m$ and evaluate', 'a_{\\text{down}} \\approx ' + S(aDown, 3) + '\\text{ m s}^{-2}, \\quad a_{\\text{up}} \\approx ' + S(aUp, 3) + '\\text{ m s}^{-2}'),
        ],
      });
    }
    const m = int(r, 4, 9), theta = pick(r, [25, 30, 35]), th = rad(theta), mu = pick(r, [0.2, 0.25, 0.3]), u = pick(r, [8, 10, 12]);
    const aUp = G * (Math.sin(th) + mu * Math.cos(th)), s = u * u / (2 * aUp), T = u / aUp;
    return mk({
      hint: 'Going up, gravity and friction both act down the plane, so the deceleration is $g(\\sin\\theta+\\mu\\cos\\theta)$. Use $v^2=u^2-2as$ for the distance and $v=u-at$ for the time. Sliding down, $a=g(\\sin\\theta-\\mu\\cos\\theta)$.',
      prompt: 'A particle is projected up a rough plane inclined at $' + theta + '^\\circ$ to the horizontal with speed $' + u + '$ m s⁻¹. The coefficient of friction is $' + mu + '$. Find the distance travelled up the plane before it stops, the time taken and the acceleration with which it then slides back down. Use $g = 9.8$ m s⁻².',
      answerTex: 's \\approx ' + S(s, 3) + '\\text{ m}, \\qquad T \\approx ' + S(T, 3) + '\\text{ s}, \\qquad a_{\\text{down}} \\approx ' + S(G * (Math.sin(th) - mu * Math.cos(th)), 3) + '\\text{ m s}^{-2}', difficulty: 3, calc: true,
      steps: [
        step('Going up, both gravity and friction act down the plane', 'a_{\\text{up}} = g(\\sin ' + theta + '^\\circ + ' + mu + '\\cos ' + theta + '^\\circ) \\approx ' + S(aUp, 3) + '\\text{ m s}^{-2}'),
        step('Use $v^2 = u^2 + 2as$ with final speed $0$', 's = \\frac{' + u + '^2}{2(' + S(aUp, 3) + ')} \\approx ' + S(s, 3) + '\\text{ m}'),
        step('Use $v = u + at$', 'T = \\frac{' + u + '}{' + S(aUp, 3) + '} \\approx ' + S(T, 3) + '\\text{ s}'),
        step('Sliding down, friction acts up the plane', 'a_{\\text{down}} = g(\\sin ' + theta + '^\\circ - ' + mu + '\\cos ' + theta + '^\\circ) \\approx ' + S(G * (Math.sin(th) - mu * Math.cos(th)), 3) + '\\text{ m s}^{-2}'),
      ],
    });
  },
});

// moments
topic({
  id: 'moments', area: 'mechanics', group: 'Statics & energy', order: 10,
  name: 'Moments', blurb: 'Use moments for equilibrium of rigid bodies and simple structures.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const m1 = int(r, 2, 8), d1 = pick(r, [1, 2, 3, 4]), d2 = pick(r, [1, 2, 3, 4]);
        const m2 = m1 * d1 / d2;
        return mk({
          hint: 'Take moments about the pivot: $' + m1 + '(9.8)(' + d1 + ')=m(9.8)(' + d2 + ')$. Cancel $g$ and make $m$ the subject.',
          prompt: 'A light rod is balanced horizontally about a pivot. A mass of $' + m1 + '$ kg hangs $' + d1 + '$ m to the left of the pivot. Find the mass that must hang $' + d2 + '$ m to the right of the pivot for equilibrium. Use $g = 9.8$ m s⁻².',
          answerTex: 'm \\approx ' + S(m2, 3) + '\\text{ kg}', difficulty: 1, calc: true,
          steps: [
            step('Take moments about the pivot. Clockwise moment equals anticlockwise moment', '' + m1 + '(9.8)(' + d1 + ') = m(9.8)(' + d2 + ')'),
            step('Cancel $g$ and solve for $m$', 'm = \\frac{' + m1 + '\\times ' + d1 + '}{' + d2 + '} \\approx ' + S(m2, 3) + '\\text{ kg}'),
          ],
        });
      }
      const m = int(r, 2, 6), L = pick(r, [4, 5, 6, 8]), x = pick(r, [1, 1.5, 2, 2.5]);
      const Rright = m * G / 2 + 2 * m * G * x / L;
      return mk({
        hint: 'Take moments about the left support. The beam\'s weight $' + m + 'g$ acts at its midpoint $' + (L / 2) + '$ m and the load at $' + x + '$ m. Then $R\\times ' + L + '$ equals the sum of the two moments.',
        prompt: 'A uniform beam of mass $' + m + '$ kg and length $' + L + '$ m is supported at its ends. A load of $' + (m * 2) + '$ kg is placed $' + x + '$ m from the left-hand support. Find the reaction at the right-hand support. Use $g = 9.8$ m s⁻².',
        answerTex: 'R \\approx ' + S(Rright, 3) + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('Take moments about the left-hand support', 'R(' + L + ') = ' + m + '(9.8)(' + (L / 2) + ') + ' + (m * 2) + '(9.8)(' + x + ')'),
          step('Solve for $R$', 'R = \\frac{' + m + '(9.8)(' + (L / 2) + ') + ' + (m * 2) + '(9.8)(' + x + ')}{' + L + '} \\approx ' + S(Rright, 3) + '\\text{ N}'),
        ],
      });
    }
    if (level === 2) {
      const L = pick(r, [4, 5, 6]), theta = pick(r, [50, 55, 60, 65, 70]), m = int(r, 40, 80);
      const mu = 0.5 / Math.tan(rad(theta));
      return mk({
        hint: 'Take moments about the foot of the ladder: the wall reaction at the top balances the weight at the midpoint, giving $R_W L\\sin\\theta = mg(L/2)\\cos\\theta$. Vertically the ground reaction is $mg$, and friction must balance $R_W$, so $\\mu=R_W/(mg)$.',
        prompt: 'A uniform ladder of mass $' + m + '$ kg and length $' + L + '$ m rests with its foot on rough horizontal ground and its top against a smooth vertical wall. The ladder makes an angle of $' + theta + '^\\circ$ with the ground. Find the minimum coefficient of friction between the ladder and the ground needed for equilibrium. Use $g = 9.8$ m s⁻².',
        answerTex: '\\mu_{\\min} \\approx ' + S(mu, 3), difficulty: 2, calc: true,
        steps: [
          step('The wall is smooth, so it exerts only a horizontal reaction $R$. Take moments about the foot of the ladder', 'R(' + L + '\\sin ' + theta + '^\\circ) = ' + m + '(9.8)(' + (L / 2) + '\\cos ' + theta + '^\\circ)'),
          step('Solve for $R$', 'R = \\frac{' + m + '(9.8)(' + (L / 2) + '\\cos ' + theta + '^\\circ)}{' + L + '\\sin ' + theta + '^\\circ} \\approx ' + S(m * G * 0.5 / Math.tan(rad(theta)), 3) + '\\text{ N}'),
          step('Vertically, the ground reaction equals the weight. Horizontally, friction must balance R', '\\mu_{\\min} = \\frac{R}{' + m + '(9.8)} \\approx ' + S(mu, 3)),
        ],
      });
    }
    const m1 = int(r, 2, 6), m2 = int(r, 2, 6), d1 = pick(r, [1, 2, 3]), d2 = pick(r, [1, 2, 3, 4]);
    const x = (m1 * d1 + m2 * d2) / (m1 + m2);
    return mk({
      hint: 'Let the pivot be $x$ m from the end. For balance the total moment about the pivot is zero: $(m_1+m_2)gx = m_1g(' + d1 + ')+m_2g(' + d2 + ')$. Cancel $g$ and solve for $x$.',
      prompt: 'A light rod carries masses of $' + m1 + '$ kg and $' + m2 + '$ kg at distances $' + d1 + '$ m and $' + d2 + '$ m from one end. Find the distance of the pivot from that end for equilibrium.',
      answerTex: 'x \\approx ' + S(x, 3) + '\\text{ m}', difficulty: 3, calc: true,
      steps: [
        step('Take moments about the chosen end and let the pivot be $x$ m from it', '(' + (m1 + m2) + ')g x = ' + m1 + 'g(' + d1 + ') + ' + m2 + 'g(' + d2 + ')'),
        step('Cancel $g$ and solve for $x$', 'x = \\frac{' + m1 + '\\times ' + d1 + ' + ' + m2 + '\\times ' + d2 + '}{' + (m1 + m2) + '} \\approx ' + S(x, 3) + '\\text{ m}'),
      ],
    });
  },
});

// work, energy and power
topic({
  id: 'work-energy-power', area: 'mechanics', group: 'Statics & energy', order: 20,
  name: 'Work, energy and power', blurb: 'Use work, kinetic energy, potential energy and power.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const m = int(r, 2, 8), F = pick(r, [20, 30, 40, 50]), d = pick(r, [5, 8, 10, 12]);
        const v = Math.sqrt(2 * F * d / m);
        return mk({
          hint: 'Use work and energy: the work done by the force $Fd$ equals the gain in kinetic energy $\\frac{1}{2}mv^2$. Make $v$ the subject.',
          prompt: 'A constant force of $' + F + '$ N acts on a particle of mass $' + m + '$ kg on a smooth horizontal surface over a distance of $' + d + '$ m in the direction of motion. The particle starts from rest. Find its speed at the end of this distance.',
          answerTex: 'v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
          steps: [
            step('Work done by the force equals the gain in kinetic energy', 'Fd = \\frac{1}{2}mv^2'),
            step('Solve for $v$', 'v = \\sqrt{\\frac{2Fd}{m}} = \\sqrt{\\frac{2(' + F + ')(' + d + ')}{' + m + '}} \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
          ],
        });
      }
      const m = int(r, 2, 6), h = pick(r, [5, 8, 10, 12, 15]);
      const v = Math.sqrt(2 * G * h);
      return mk({
        hint: 'Loss in potential energy $mgh$ equals gain in kinetic energy $\\frac{1}{2}mv^2$. The mass cancels, so $v=\\sqrt{2gh}$.',
        prompt: 'A particle of mass $' + m + '$ kg is dropped from rest from a height of $' + h + '$ m. Find its speed just before it reaches the ground. Use $g = 9.8$ m s⁻².',
        answerTex: 'v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
        steps: [
          step('Loss in gravitational potential energy equals gain in kinetic energy', 'mgh = \\frac{1}{2}mv^2'),
          step('The mass cancels', 'v = \\sqrt{2gh} = \\sqrt{2(9.8)(' + h + ')} \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    if (level === 2) {
      const m = int(r, 3, 8), theta = pick(r, [25, 30, 35, 40]), th = rad(theta), h = pick(r, [6, 8, 10, 12]), mu = pick(r, [0.1, 0.15, 0.2]);
      const s = h / Math.sin(th), v = Math.sqrt(2 * G * h * (1 - mu / Math.tan(th)));
      return mk({
        hint: 'The plane length is $s=h/\\sin\\theta$ and friction does work $\\mu mg\\cos\\theta\\times s$. Use $mgh=\\frac{1}{2}mv^2+\\mu mgh\\cot\\theta$, which gives $v=\\sqrt{2gh(1-\\mu\\cot\\theta)}$.',
        prompt: 'A particle of mass $' + m + '$ kg starts from rest and slides down a rough plane inclined at $' + theta + '^\\circ$ to the horizontal. The vertical height lost is $' + h + '$ m and the coefficient of friction is $' + mu + '$. Find the speed of the particle at the bottom. Use $g = 9.8$ m s⁻².',
        answerTex: 'v \\approx ' + S(v, 3) + '\\text{ m s}^{-1}', difficulty: 2, calc: true,
        steps: [
          step('The distance travelled down the plane is $h/\\sin\\theta$', 's = \\frac{' + h + '}{\\sin ' + theta + '^\\circ} \\approx ' + S(s, 3) + '\\text{ m}'),
          step('Work done by friction is $\\mu mg\\cos\\theta \\times s$', 'W_f = \\mu mg\\cos\\theta \\cdot \\frac{h}{\\sin\\theta} = \\mu mgh\\cot\\theta'),
          step('Apply work and energy: loss in PE equals gain in KE plus work against friction', 'mgh = \\frac{1}{2}mv^2 + \\mu mgh\\cot\\theta'),
          step('Solve for $v$', 'v = \\sqrt{2gh(1 - \\mu \\cot ' + theta + '^\\circ)} \\approx ' + S(v, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    let P, m, R, v, a;
    do { P = pick(r, [20000, 30000, 40000, 50000]); m = int(r, 800, 1500); R = pick(r, [300, 400, 500, 600]); v = pick(r, [20, 25, 30, 40]); a = (P / v - R) / m; } while (a <= 0.05);
    return mk({
      hint: 'Find the driving force from $P=Fv$. The net force is $F-R$, then the acceleration is $a=(F-R)/m$.',
      prompt: 'A car of mass $' + m + '$ kg is travelling at $' + v + '$ m s⁻¹. The engine is developing $' + P + '$ W of power and the total resistance to motion is $' + R + '$ N. Find the acceleration of the car at this instant.',
      answerTex: 'a \\approx ' + S(a, 3) + '\\text{ m s}^{-2}', difficulty: 3, calc: true,
      steps: [
        step('Power equals driving force times speed', 'P = Fv \\;\\Rightarrow\\; F = \\frac{P}{v} = \\frac{' + P + '}{' + v + '} \\approx ' + S(P / v, 3) + '\\text{ N}'),
        step('The net force is the driving force minus resistance', 'F_{\\text{net}} = \\frac{P}{v} - R \\approx ' + S(P / v - R, 3) + '\\text{ N}'),
        step('Apply Newton\'s second law', 'a = \\frac{F_{\\text{net}}}{m} \\approx \\frac{' + S(P / v - R, 3) + '}{' + m + '} \\approx ' + S(a, 3) + '\\text{ m s}^{-2}'),
      ],
    });
  },
});

// momentum and impulse
topic({
  id: 'momentum-impulse', area: 'mechanics', group: 'Dynamics & forces', order: 50,
  name: 'Momentum and impulse', blurb: 'Use conservation of momentum, collisions and impulse.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      if (r() < 0.5) {
        const m1 = int(r, 2, 6), m2 = int(r, 2, 6), u1 = pick(r, [4, 5, 6, 8]), u2 = pick(r, [0, 1, 2]);
        const V = (m1 * u1 + m2 * u2) / (m1 + m2);
        return mk({
          hint: 'Conserve momentum: $m_1u_1+m_2u_2=(m_1+m_2)V$. Substitute $' + m1 + '(' + u1 + ')+' + m2 + '(' + u2 + ')$ and divide by the total mass.',
          prompt: 'Two particles of masses $' + m1 + '$ kg and $' + m2 + '$ kg move in the same direction with speeds $' + u1 + '$ m s⁻¹ and $' + u2 + '$ m s⁻¹. They collide and coalesce. Find their common speed after the collision.',
          answerTex: 'V \\approx ' + S(V, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
          steps: [
            step('Momentum is conserved in the collision', 'm_1u_1 + m_2u_2 = (m_1 + m_2)V'),
            step('Solve for the common speed', 'V = \\frac{' + m1 + '(' + u1 + ') + ' + m2 + '(' + u2 + ')}{' + (m1 + m2) + '} \\approx ' + S(V, 3) + '\\text{ m s}^{-1}'),
          ],
        });
      }
      const m = int(r, 2, 8), u = pick(r, [5, 6, 8, 10]), v = pick(r, [12, 15, 18, 20]), t = pick(r, [0.05, 0.1, 0.2, 0.25]);
      const I = m * (v - u), F = I / t;
      return mk({
        hint: 'Impulse is the change in momentum: $I=m(v-u)$. Average force is $F=I/t$.',
        prompt: 'A particle of mass $' + m + '$ kg has its velocity changed from $' + u + '$ m s⁻¹ to $' + v + '$ m s⁻¹ in the same direction by a constant force acting for $' + t + '$ s. Find the impulse and the average force.',
        answerTex: 'I \\approx ' + S(I, 3) + '\\text{ N s}, \\qquad F \\approx ' + S(F, 3) + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('Impulse equals change in momentum', 'I = m(v - u) = ' + m + '(' + v + ' - ' + u + ') \\approx ' + S(I, 3) + '\\text{ N s}'),
          step('Average force is impulse divided by time', 'F = \\frac{I}{t} = \\frac{' + S(I, 3) + '}{' + t + '} \\approx ' + S(F, 3) + '\\text{ N}'),
        ],
      });
    }
    if (level === 2) {
      const m1 = int(r, 2, 5), m2 = int(r, 2, 5), u = pick(r, [6, 8, 10]), e = pick(r, [0.4, 0.5, 0.6, 0.8]);
      const v1 = (m1 - e * m2) * u / (m1 + m2), v2 = (1 + e) * m1 * u / (m1 + m2);
      return mk({
        hint: 'Write momentum conservation $' + m1 + '(' + u + ')=' + m1 + 'v_1+' + m2 + 'v_2$ and restitution $v_2-v_1=e\\times ' + u + '$. Solve the two equations for $v_1$ and $v_2$.',
        prompt: 'A particle of mass $' + m1 + '$ kg moving at $' + u + '$ m s⁻¹ collides directly with a particle of mass $' + m2 + '$ kg initially at rest. The coefficient of restitution is $' + e + '$. Find the velocities of both particles after the collision.',
        answerTex: 'v_1 \\approx ' + S(v1, 3) + '\\text{ m s}^{-1}, \\qquad v_2 \\approx ' + S(v2, 3) + '\\text{ m s}^{-1}', difficulty: 2, calc: true,
        steps: [
          step('Conservation of momentum', '' + m1 + '(' + u + ') = ' + m1 + 'v_1 + ' + m2 + 'v_2'),
          step('Coefficient of restitution', 'e = \\frac{v_2 - v_1}{' + u + ' - 0} \\;\\Rightarrow\\; v_2 - v_1 = ' + fmt(e * u, 3)),
          step('Solve the two equations simultaneously', 'v_1 \\approx ' + S(v1, 3) + '\\text{ m s}^{-1}, \\qquad v_2 \\approx ' + S(v2, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    const m1 = int(r, 2, 6), m2 = int(r, 3, 7), u1 = pick(r, [5, 6, 8]), u2 = pick(r, [-2, -1, 0, 1, 2]);
    const V = (m1 * u1 + m2 * u2) / (m1 + m2), loss = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2 - 0.5 * (m1 + m2) * V * V;
    return mk({
      hint: 'Find the common velocity $V$ from momentum conservation. Then compute the total kinetic energy before and after, and subtract: $\\text{loss}=\\frac{1}{2}m_1u_1^2+\\frac{1}{2}m_2u_2^2-\\frac{1}{2}(m_1+m_2)V^2$.',
      prompt: 'Two particles of masses $' + m1 + '$ kg and $' + m2 + '$ kg, moving in the same straight line with velocities $' + u1 + '$ m s⁻¹ and $' + u2 + '$ m s⁻¹, collide and coalesce. Find their common velocity and the loss in kinetic energy.',
      answerTex: 'V \\approx ' + S(V, 3) + '\\text{ m s}^{-1}, \\qquad \\text{loss} \\approx ' + S(loss, 3) + '\\text{ J}', difficulty: 3, calc: true,
      steps: [
        step('Momentum is conserved', '' + m1 + '(' + u1 + ') + ' + m2 + '(' + u2 + ') = (' + (m1 + m2) + ')V'),
        step('Solve for the common velocity', 'V \\approx ' + S(V, 3) + '\\text{ m s}^{-1}'),
        step('Initial kinetic energy', 'KE_i = \\frac{1}{2}(' + m1 + ')(' + u1 + ')^2 + \\frac{1}{2}(' + m2 + ')(' + u2 + ')^2'),
        step('Final kinetic energy', 'KE_f = \\frac{1}{2}(' + (m1 + m2) + ')(' + S(V, 3) + ')^2'),
        step('Subtract to find the loss', '\\text{loss} = KE_i - KE_f \\approx ' + S(loss, 3) + '\\text{ J}'),
      ],
    });
  },
});



topic({
  id: 'distance-time-graphs', area: 'mechanics', group: 'Kinematics', order: 5,
  name: 'Distance-time graphs', blurb: 'Read displacement, velocity and acceleration from distance-time graphs.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    if (level === 1) {
      const v = pick(r, [2, 3, 4, 5]), t = pick(r, [4, 5, 6, 8]);
      const s = v * t;
      return mk({
        hint: 'On a displacement-time graph the velocity is the gradient of the line. Divide the displacement by the time.',
        prompt: 'The displacement-time graph is a straight line through the origin. At time $t = ' + t + '$ s the displacement is $' + s + '$ m. Find the velocity.',
        answerTex: 'v = ' + v + '\\text{ m s}^{-1}', difficulty: 1, calc: false,
        steps: [step('Velocity is the gradient of a displacement-time graph', 'v = \\frac{s}{t} = \\frac{' + s + '}{' + t + '} = ' + v + '\\text{ m s}^{-1}')],
        questionGraph: { type: 'plot', xmin: 0, xmax: t + 1, ymin: 0, ymax: s + 2, aria: 'Displacement-time graph', xlabel: 't (s)', ylabel: 's (m)',
          segments: [{ x1: 0, y1: 0, x2: t, y2: s, cls: 1 }],
          points: pts([[0, 0, 2, 'O'], [t, s, 3, '(' + t + ', ' + s + ')']]) },
      });
    }
    if (level === 2) {
      const v1 = pick(r, [2, 3, 4]), t1 = pick(r, [3, 4, 5]);
      const s1 = v1 * t1;
      const v2 = pick(r, [-1, -2, -3]), t2 = pick(r, [2, 3, 4]);
      const s2 = v2 * t2;
      const T = t1 + t2, S = s1 + s2;
      return mk({
        hint: 'Find the gradient of each straight section separately (displacement change ÷ time). For the average velocity use total displacement $' + S + '$ m divided by total time $' + T + '$ s, keeping the sign.',
        prompt: 'A particle moves along a straight line. Its displacement-time graph consists of two straight sections: from $(0,0)$ to $(' + t1 + ', ' + s1 + ')$ and then to $(' + T + ', ' + (s1 + s2) + ')$. Find the velocity in each section and the average velocity over the whole motion.',
        answerTex: 'v_1 = ' + v1 + '\\text{ m s}^{-1}, \\quad v_2 = ' + v2 + '\\text{ m s}^{-1}, \\quad \\bar v = ' + (Math.round(S / T * 1000) / 1000) + '\\text{ m s}^{-1}', difficulty: 2, calc: false,
        steps: [
          step('Gradient of first section', 'v_1 = \\frac{' + s1 + '}{' + t1 + '} = ' + v1),
          step('Gradient of second section', 'v_2 = \\frac{' + s2 + '}{' + t2 + '} = ' + v2),
          step('Average velocity = total displacement / total time', '\\bar v = \\frac{' + S + '}{' + T + '} \\approx ' + (Math.round(S / T * 1000) / 1000)),
        ],
        questionGraph: { type: 'plot', xmin: 0, xmax: T + 1, ymin: Math.min(0, S) - 2, ymax: Math.max(s1, S) + 2, aria: 'Displacement-time graph with two sections', xlabel: 't (s)', ylabel: 's (m)',
          segments: [{ x1: 0, y1: 0, x2: t1, y2: s1, cls: 1 }, { x1: t1, y1: s1, x2: T, y2: s1 + s2, cls: 1 }],
          points: pts([[0, 0, 2, 'O'], [t1, s1, 3, 'A'], [T, s1 + s2, 3, 'B']]) },
      });
    }
    const a = pick(r, [1, 2]), b = pick(r, [1, 2, 3]);
    const t0 = pick(r, [2, 3, 4]);
    const s0 = a * t0 * t0 + b * t0;
    const vInst = 2 * a * t0 + b;
    const T = t0 + pick(r, [2, 3]);
    const sT = a * T * T + b * T;
    const avg = sT / T;
    return mk({
      hint: 'Put $t=' + t0 + '$ into $s$ for the displacement. Differentiate $s$ to get $v=' + (2 * a) + 't+' + b + '$, then put $t=' + t0 + '$. For the average velocity use $s(' + T + ')/' + T + '$.',
      prompt: 'The displacement of a particle is given by $s = ' + polyTex([[a, 2], [b, 1]], 't') + '$. Find (a) the displacement and instantaneous velocity when $t = ' + t0 + '$ s, and (b) the average velocity over the first $' + T + '$ s.',
      answerTex: 's(' + t0 + ') = ' + s0 + '\\text{ m}, \\quad v(' + t0 + ') = ' + vInst + '\\text{ m s}^{-1}, \\quad \\bar v = ' + (Math.round(avg * 1000) / 1000) + '\\text{ m s}^{-1}', difficulty: 3, calc: false,
      parts: [
        { hint: 'Put t = ' + t0 + ' into s. To get the velocity, differentiate s with respect to t, then put t = ' + t0 + ' into v.', answerTex: 's(' + t0 + ') = ' + s0 + '\\text{ m}, \\quad v(' + t0 + ') = ' + vInst + '\\text{ m s}^{-1}' },
        { hint: 'Average velocity = total displacement ÷ total time. Find s(' + T + ') first, then divide by ' + T + '.', answerTex: '\\bar v = ' + (Math.round(avg * 1000) / 1000) + '\\text{ m s}^{-1}' },
      ],
      steps: [
        step('Substitute t = ' + t0, 's = ' + a + '(' + t0 + ')^2 + ' + b + '(' + t0 + ') = ' + s0 + '\\text{ m}'),
        step('Differentiate to get velocity', 'v = \\frac{ds}{dt} = ' + (2 * a) + 't + ' + b),
        step('Evaluate at t = ' + t0, 'v = ' + (2 * a) + '(' + t0 + ') + ' + b + ' = ' + vInst + '\\text{ m s}^{-1}'),
        step('Average velocity = s(T)/T', '\\bar v = \\frac{' + sT + '}{' + T + '} \\approx ' + (Math.round(avg * 1000) / 1000) + '\\text{ m s}^{-1}'),
      ],
      solutionGraph: { type: 'plot', xmin: 0, xmax: T + 1, ymin: 0, ymax: sT + 2, aria: 'Curved displacement-time graph', xlabel: 't (s)', ylabel: 's (m)',
        curves: [{ fn: t => a * t * t + b * t, cls: 1, label: 's(t)', from: 0, to: T }],
        points: pts([[t0, s0, 3, 'P'], [T, sT, 2, '']]) },
    });
  },
});


})(typeof window !== 'undefined' ? window : globalThis);
