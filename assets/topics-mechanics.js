/* Mechanics: kinematics, forces, moments and energy */
(function (root) {
'use strict';
const MC = root.MC, U = MC.U, topic = MC.topic, mk = U.q, step = U.step;
const { rng, fmt, fixed, sig, rat, ratTex, polyTex, linear, txt, int, nz, pick, wpick } = U;
const G = 9.8;

// =====================================================================
// SUVAT
// =====================================================================
topic({
  id: 'suvat', area: 'mechanics', group: 'Kinematics', order: 10,
  name: 'Constant acceleration (SUVAT)', blurb: 'Use the equations of motion for constant acceleration.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: one equation, direct speed ----
    if (level === 1) {
      const u = int(r, 3, 18), a = int(r, 1, 5), t = int(r, 2, 8), v = u + a * t;
      return mk({
        prompt: 'A cyclist moving in a straight line at $u$ m s⁻¹ speeds up with constant acceleration $a$ m s⁻². Find the speed of the cyclist after $t$ seconds.',
        tex: 'u = ' + u + '\\text{ m s}^{-1}, \\quad a = ' + a + '\\text{ m s}^{-2}, \\quad t = ' + t + '\\text{ s}', answerTex: 'v = ' + fmt(v, 2) + '\\text{ m s}^{-1}', difficulty: 1, calc: false,
        steps: [
          step('List the known values and what is wanted', 'u = ' + u + ', \\; a = ' + a + ', \\; t = ' + t + '; \\qquad \\text{find } v'),
          step('Use v = u + at', 'v = ' + u + ' + (' + a + ')(' + t + ') = ' + fmt(v, 2) + '\\text{ m s}^{-1}'),
          step('State the answer with units', 'v = ' + fmt(v, 2) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    // ---- Level 3: stopping problem, two unknowns ----
    if (level === 3) {
      const a = pick(r, [2, 4, 6]), t = pick(r, [2, 3, 4, 5, 6]), u = a * t, s = 0.5 * a * t * t;
      return mk({
        prompt: 'A particle decelerates uniformly from ' + u + ' m s⁻¹ to rest in a distance of ' + s + ' m. Find the magnitude of the deceleration and the time taken.',
        tex: 'u = ' + u + '\\text{ m s}^{-1}, \\qquad s = ' + s + '\\text{ m}', answerTex: 'a = ' + a + '\\text{ m s}^{-2} \\text{ (deceleration)}, \\qquad t = ' + t + '\\text{ s}', difficulty: 3, calc: false,
        steps: [
          step('List the known values. Take the direction of motion as positive, so a is negative', 'u = ' + u + ', \\; v = 0, \\; s = ' + s + '; \\qquad \\text{find } a \\text{ and } t'),
          step('Use v² = u² + 2as with v = 0', '0 = ' + u + '^{2} + 2a(' + s + ') \\;\\Rightarrow\\; a = -\\frac{' + (u * u) + '}{2 \\times ' + s + '} = -' + a + '\\text{ m s}^{-2}'),
          step('So the deceleration has magnitude ' + a + ' m s⁻². Use v = u + at to find the time', '0 = ' + u + ' - ' + a + 't \\;\\Rightarrow\\; t = \\frac{' + u + '}{' + a + '} = ' + t + '\\text{ s}'),
          step('State both answers', '\\text{deceleration} = ' + a + '\\text{ m s}^{-2}, \\qquad t = ' + t + '\\text{ s}'),
        ],
      });
    }
    // ---- Level 2: two-stage standard question ----
    const kind = wpick(r, [['distance', 2], ['find-a', 2]]);
    if (kind === 'find-a') {
      const u = int(r, 4, 15), a = pick(r, [1, 2, 3, 4, 5]), t = int(r, 2, 8), v = u + a * t, s = (u + v) * t / 2;
      return mk({
        prompt: 'A car accelerates uniformly from ' + u + ' m s⁻¹ to ' + v + ' m s⁻¹ in ' + t + ' seconds. Find its acceleration and the distance travelled in this time.',
        tex: 'u = ' + u + '\\text{ m s}^{-1}, \\quad v = ' + v + '\\text{ m s}^{-1}, \\quad t = ' + t + '\\text{ s}', answerTex: 'a = ' + fmt(a, 2) + '\\text{ m s}^{-2}, \\qquad s = ' + fmt(s, 2) + '\\text{ m}', difficulty: 2, calc: false,
        steps: [
          step('List the known values and what is wanted', 'u = ' + u + ', \\; v = ' + v + ', \\; t = ' + t + '; \\qquad \\text{find } a \\text{ and } s'),
          step('Use v = u + at', 'a = \\frac{v - u}{t} = \\frac{' + v + ' - ' + u + '}{' + t + '} = ' + fmt(a, 2) + '\\text{ m s}^{-2}'),
          step('Use s = ½(u + v)t', 's = \\frac{1}{2}(' + u + ' + ' + v + ')(' + t + ') = ' + fmt(s, 2) + '\\text{ m}'),
        ],
      });
    }
    const u = int(r, 2, 15), a = int(r, 1, 5), t = int(r, 2, 8);
    const v = u + a * t, s = (u + v) * t / 2;
    return mk({
      prompt: 'A particle moves in a straight line with constant acceleration. It passes point A with speed $u$ and reaches point B after $t$ seconds. Find its speed at B and the distance AB.',
      tex: 'a = ' + a + '\\text{ m s}^{-2}, \\quad u = ' + u + '\\text{ m s}^{-1}, \\quad t = ' + t + '\\text{ s}', answerTex: 'v = ' + fmt(v, 2) + '\\text{ m s}^{-1}, \\qquad s = ' + fmt(s, 2) + '\\text{ m}', difficulty: 2, calc: false,
      steps: [
        step('List the known values and what is wanted', 'u = ' + u + ', \\; a = ' + a + ', \\; t = ' + t + '; \\qquad \\text{find } v \\text{ and } s'),
        step('Use v = u + at', 'v = ' + u + ' + (' + a + ')(' + t + ') = ' + fmt(v, 2) + '\\text{ m s}^{-1}'),
        step('Use s = ½(u + v)t', 's = \\frac{1}{2}(' + u + ' + ' + fmt(v, 2) + ')(' + t + ') = ' + fmt(s, 2) + '\\text{ m}'),
      ],
    });
  },
});

// =====================================================================
// Vertical motion
// =====================================================================
topic({
  id: 'vertical-motion', area: 'mechanics', group: 'Kinematics', order: 20,
  name: 'Vertical motion', blurb: 'Solve vertical projection problems under gravity.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: dropped from rest ----
    if (level === 1) {
      const m = int(r, 2, 7), h = 4.9 * m * m, T = m, v = G * m;
      const y = t => h - 4.9 * t * t;
      return mk({
        prompt: 'A stone is dropped from rest from the top of a cliff of height $h$ metres. Find the time it takes to reach the ground and its speed just before it lands. Use $g = 9.8$ m s⁻².',
        tex: 'h = ' + fmt(h, 2) + '\\text{ m}, \\qquad u = 0', answerTex: 't = ' + fmt(T, 2) + '\\text{ s}, \\qquad v = ' + fmt(v, 2) + '\\text{ m s}^{-1}', difficulty: 1, calc: false,
        steps: [
          step('Take downwards as positive. Use s = ut + ½gt² with u = 0 and s = h', fmt(h, 2) + ' = 4.9t^{2} \\;\\Rightarrow\\; t^{2} = ' + fmt(h / 4.9, 2) + ' \\;\\Rightarrow\\; t = ' + fmt(T, 2) + '\\text{ s}'),
          step('Use v = u + gt to find the speed on landing', 'v = 0 + 9.8(' + fmt(T, 2) + ') = ' + fmt(v, 2) + '\\text{ m s}^{-1}'),
          step('State both answers', 't = ' + fmt(T, 2) + '\\text{ s}, \\qquad v = ' + fmt(v, 2) + '\\text{ m s}^{-1}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: T + 0.4, ymin: 0, ymax: h * 1.15, aria: 'Height above the ground against time for the falling stone', xlabel: 'time (s)', ylabel: 'height (m)',
          curves: [{ fn: y, cls: 1, label: 'height above ground', from: 0, to: T }],
          points: [{ x: 0, y: h, cls: 2, label: 'dropped' }, { x: T, y: 0, cls: 3, label: 'lands' }],
        },
      });
    }
    // ---- Level 2: projected upwards from the ground ----
    if (level === 2) {
      const k = pick(r, [2, 3, 4, 5]), u = 4.9 * 2 * k, T = 2 * k, maxH = 4.9 * k * k;
      const y = t => u * t - 4.9 * t * t;
      return mk({
        prompt: 'A ball is projected vertically upwards from ground level with speed $u$. Find the greatest height reached and the total time of flight. Use $g = 9.8$ m s⁻².',
        tex: 'u = ' + fmt(u, 2) + '\\text{ m s}^{-1}', answerTex: '\\text{height} = ' + fmt(maxH, 2) + '\\text{ m}, \\qquad T = ' + fmt(T, 2) + '\\text{ s}', difficulty: 2, calc: false,
        steps: [
          step('At the greatest height the velocity is zero. Use v = u − gt', '0 = ' + fmt(u, 2) + ' - 9.8t \\;\\Rightarrow\\; t = ' + k + '\\text{ s}'),
          step('Use s = ut − ½gt² for the height above the ground', 'H = (' + fmt(u, 2) + ')(' + k + ') - 4.9(' + k + ')^{2} = ' + fmt(maxH, 2) + '\\text{ m}'),
          step('The ball returns to the ground when s = 0. Use s = ut − ½gt²', '0 = ' + fmt(u, 2) + 't - 4.9t^{2} \\;\\Rightarrow\\; t = \\frac{2u}{g} = ' + fmt(T, 2) + '\\text{ s}'),
          step('State both answers', '\\text{height} = ' + fmt(maxH, 2) + '\\text{ m}, \\qquad T = ' + fmt(T, 2) + '\\text{ s}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: T + 0.4, ymin: 0, ymax: maxH * 1.2, aria: 'Height against time for the ball', xlabel: 'time (s)', ylabel: 'height (m)',
          curves: [{ fn: y, cls: 1, label: 'height above ground', from: 0, to: T }],
          points: [{ x: 0, y: 0, cls: 2, label: 'launch' }, { x: k, y: maxH, cls: 3, label: 'maximum height' }, { x: T, y: 0, cls: 2, label: 'lands' }],
        },
      });
    }
    // ---- Level 3: projected upwards from a height ----
    const o = pick(r, [{ k: 1, m: 3, T: 3 }, { k: 1, m: 8, T: 4 }, { k: 1, m: 15, T: 5 }, { k: 1, m: 24, T: 6 }, { k: 2, m: 5, T: 5 }, { k: 2, m: 12, T: 6 }, { k: 2, m: 21, T: 7 }, { k: 3, m: 7, T: 7 }, { k: 3, m: 16, T: 8 }, { k: 4, m: 9, T: 9 }, { k: 4, m: 20, T: 10 }]);
    const k = o.k, m = o.m, u = 4.9 * 2 * k, h = 4.9 * m, maxH = 4.9 * (m + k * k), T = o.T;
    const y = t => h + u * t - 4.9 * t * t, ymax = Math.max(maxH, h) * 1.2;
    return mk({
      prompt: 'A ball is projected vertically upwards with speed $u$ from a point $h$ metres above horizontal ground. Find the greatest height above the ground and the time until the ball hits the ground. Use $g = 9.8$ m s⁻².',
      tex: 'u = ' + fmt(u, 2) + '\\text{ m s}^{-1}, \\qquad h = ' + fmt(h, 2) + '\\text{ m}', answerTex: '\\text{height} = ' + fmt(maxH, 2) + '\\text{ m}, \\qquad T = ' + fmt(T, 2) + '\\text{ s}', difficulty: 3, calc: false,
      steps: [
        step('At the greatest height the velocity is zero. Use v = u − gt', '0 = ' + fmt(u, 2) + ' - 9.8t \\;\\Rightarrow\\; t = ' + k + '\\text{ s}'),
        step('Greatest height: s = ut − ½gt² above the launch point', 's = (' + fmt(u, 2) + ')(' + k + ') - 4.9(' + k + ')^{2} = ' + fmt(4.9 * k * k, 2) + '\\text{ m}'),
        step('Add the height of the launch point', 'H = ' + fmt(h, 2) + ' + ' + fmt(4.9 * k * k, 2) + ' = ' + fmt(maxH, 2) + '\\text{ m}'),
        step('When the ball hits the ground, displacement from launch point is −h', '-' + fmt(h, 2) + ' = ' + fmt(u, 2) + 't - 4.9t^{2}'),
        step('Divide by 4.9 and rearrange', 't^{2} - ' + (2 * k) + 't - ' + m + ' = 0 \\;\\Rightarrow\\; t = ' + k + ' \\pm \\sqrt{' + (k * k + m) + '} = ' + k + ' \\pm ' + (T - k)),
        step('Take the positive root', 'T = ' + fmt(T, 2) + '\\text{ s}'),
      ],
      solutionGraph: {
        type: 'plot', xmin: 0, xmax: T + 0.4, ymin: 0, ymax, aria: 'Height against time for the ball', xlabel: 'time (s)', ylabel: 'height (m)',
        curves: [{ fn: y, cls: 1, label: 'height above ground', from: 0, to: T }],
        points: [{ x: 0, y: h, cls: 2, label: 'launch' }, { x: k, y: maxH, cls: 3, label: 'maximum height' }, { x: T, y: 0, cls: 2, label: 'hits ground' }],
      },
    });
  },
});

// =====================================================================
// Kinematics with calculus
// =====================================================================
topic({
  id: 'kinematics-calculus', area: 'mechanics', group: 'Kinematics', order: 30,
  name: 'Variable acceleration', blurb: 'Use differentiation to find velocity and acceleration.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: velocity given, differentiate once for acceleration ----
    if (level === 1) {
      const a = pick(r, [1, 2]), b = int(r, -4, 4), c = int(r, 1, 8), t0 = int(r, 1, 4);
      const v = t => a * t * t + b * t + c, acc = t => 2 * a * t + b;
      const a0 = acc(t0), vt = polyTex([[a, 2], [b, 1], [c, 0]], 't'), at = polyTex([[2 * a, 1], [b, 0]], 't');
      const tmax = 6, vals = [v(0), v(tmax / 3), v(tmax)], ymin = Math.min.apply(null, vals.concat([0])) - 3, ymax = Math.max.apply(null, vals.concat([0])) + 4;
      return mk({
        prompt: 'The velocity $v$ m s⁻¹ of a particle moving along a straight line after $t$ seconds is given by the equation below. Find the acceleration of the particle when $t = ' + t0 + '$ seconds.',
        tex: 'v = ' + vt, answerTex: 'a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}', difficulty: 1, calc: false,
        steps: [
          step('Differentiate velocity to get acceleration', 'a = \\frac{dv}{dt} = ' + at),
          step('Substitute t = ' + t0 + ' into a', 'a = ' + at.replace(/t/g, '(' + t0 + ')') + ' = ' + fmt(a0, 2) + '\\text{ m s}^{-2}'),
          step('State the answer with units', 'a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: tmax, ymin, ymax, aria: 'Velocity-time graph', xlabel: 't (s)', ylabel: 'v (m/s)',
          curves: [{ fn: v, cls: 1, label: 'v = ' + vt, from: 0, to: tmax }], points: [{ x: t0, y: v(t0), cls: 2, label: 't = ' + t0 }],
        },
      });
    }
    // ---- Level 3: times at rest and acceleration ----
    if (level === 3) {
      const p = int(r, 1, 5), q = p + int(r, 1, 4), S = p + q, P = p * q;
      const v = t => t * t - S * t + P, vt = polyTex([[1, 2], [-S, 1], [P, 0]], 't'), a0 = 2 * p - S;
      const tmax = q + 2, vals = [v(0), v((p + q) / 2), v(tmax), v(tmax / 4), v(3 * tmax / 4)], ymin = Math.min.apply(null, vals.concat([0])) - 3, ymax = Math.max.apply(null, vals.concat([0])) + 4;
      return mk({
        prompt: 'The velocity $v$ m s⁻¹ of a particle moving along a straight line after $t$ seconds is given by the equation below. Find the times when the particle is instantaneously at rest, and find its acceleration at the first of these times.',
        tex: 'v = ' + vt, answerTex: 't = ' + p + ' \\text{ or } t = ' + q + '; \\qquad a = ' + a0 + '\\text{ m s}^{-2} \\text{ at } t = ' + p, difficulty: 3, calc: false,
        steps: [
          step('The particle is instantaneously at rest when v = 0', vt + ' = 0'),
          step('Factorise the quadratic', '(t - ' + p + ')(t - ' + q + ') = 0 \\;\\Rightarrow\\; t = ' + p + ' \\text{ or } t = ' + q),
          step('Differentiate v to find the acceleration', 'a = \\frac{dv}{dt} = ' + polyTex([[2, 1], [-S, 0]], 't')),
          step('Substitute the first time t = ' + p, 'a = 2(' + p + ') - ' + S + ' = ' + a0 + '\\text{ m s}^{-2}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: tmax, ymin, ymax, aria: 'Velocity-time graph with the times at rest marked', xlabel: 't (s)', ylabel: 'v (m/s)',
          curves: [{ fn: v, cls: 1, label: 'v = ' + vt, from: 0, to: tmax }],
          points: [{ x: p, y: 0, cls: 2, label: 't = ' + p }, { x: q, y: 0, cls: 3, label: 't = ' + q }],
        },
      });
    }
    // ---- Level 2: velocity and acceleration at a time ----
    const a = pick(r, [1, 2]), b = int(r, -4, 4), c = int(r, 1, 8), t0 = int(r, 1, 4);
    const v = t => 3 * a * t * t + 2 * b * t + c, acc = t => 6 * a * t + 2 * b;
    const v0 = v(t0), a0 = acc(t0), st = polyTex([[a, 3], [b, 2], [c, 1]], 't'), vt = polyTex([[3 * a, 2], [2 * b, 1], [c, 0]], 't');
    const tmax = t0 + 2, vals = [v(0), v(t0), v(tmax), v(1), v(tmax / 2)], ymin = Math.min.apply(null, vals.concat([0])) - 3, ymax = Math.max.apply(null, vals.concat([0])) + 4;
    return mk({
      prompt: 'The displacement $s$ metres of a particle from a point $O$ after $t$ seconds is given by the equation below. Find the velocity and the acceleration at $t = ' + t0 + '$ seconds.',
      tex: 's = ' + st, answerTex: 'v = ' + fmt(v0, 2) + '\\text{ m s}^{-1}, \\qquad a = ' + fmt(a0, 2) + '\\text{ m s}^{-2}', difficulty: 2, calc: false,
      steps: [
        step('Differentiate displacement to get velocity', 'v = \\frac{ds}{dt} = ' + vt),
        step('Differentiate velocity to get acceleration', 'a = \\frac{dv}{dt} = ' + polyTex([[6 * a, 1], [2 * b, 0]], 't')),
        step('Substitute t = ' + t0 + ' into v', 'v = ' + vt.replace(/t/g, '(' + t0 + ')') + ' = ' + fmt(v0, 2) + '\\text{ m s}^{-1}'),
        step('Substitute t = ' + t0 + ' into a', 'a = ' + (6 * a) + '(' + t0 + ')' + (2 * b >= 0 ? ' + ' + (2 * b) : ' - ' + (-2 * b)) + ' = ' + fmt(a0, 2) + '\\text{ m s}^{-2}'),
      ],
      solutionGraph: {
        type: 'plot', xmin: 0, xmax: tmax, ymin, ymax, aria: 'Velocity-time graph with the point at t = ' + t0, xlabel: 't (s)', ylabel: 'v (m/s)',
        curves: [{ fn: v, cls: 1, label: 'v = ' + vt, from: 0, to: tmax }], points: [{ x: t0, y: v0, cls: 2, label: '(' + t0 + ', ' + fmt(v0, 2) + ')' }],
      },
    });
  },
});

// =====================================================================
// Projectiles
// =====================================================================
topic({
  id: 'projectiles', area: 'mechanics', group: 'Kinematics', order: 40,
  name: 'Projectiles', blurb: 'Resolve velocity and find time of flight and range.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), k = pick(r, [2, 3, 4, 5]), theta = pick(r, [30, 45, 60]), rad = theta * Math.PI / 180, U = G * k;
    const ux = U * Math.cos(rad), uy = U * Math.sin(rad), T = 2 * uy / G, R = ux * T, H = uy * uy / (2 * G);
    const y = x => x * Math.tan(rad) - G * x * x / (2 * ux * ux);
    const TS = sig(T, 3), RS = sig(R, 3), HS = sig(H, 3), tUp = uy / G;
    // ---- Level 1: resolve the initial velocity ----
    if (level === 1) {
      return mk({
        prompt: 'A ball is projected from ground level with initial speed $U$ at an angle $\\theta$ above the horizontal. Find the horizontal and vertical components of its initial velocity. Give your answers to 3 significant figures.',
        tex: 'U = ' + fmt(U, 2) + '\\text{ m s}^{-1}, \\qquad \\theta = ' + theta + '^\\circ', answerTex: 'u_x \\approx ' + sig(ux, 3) + '\\text{ m s}^{-1}, \\qquad u_y \\approx ' + sig(uy, 3) + '\\text{ m s}^{-1}', difficulty: 1, calc: true,
        steps: [
          step('Resolve horizontally', 'u_x = U\\cos\\theta = ' + fmt(U, 2) + '\\cos ' + theta + '^\\circ \\approx ' + sig(ux, 3) + '\\text{ m s}^{-1}'),
          step('Resolve vertically', 'u_y = U\\sin\\theta = ' + fmt(U, 2) + '\\sin ' + theta + '^\\circ \\approx ' + sig(uy, 3) + '\\text{ m s}^{-1}'),
          step('State both components to 3 significant figures', 'u_x \\approx ' + sig(ux, 3) + '\\text{ m s}^{-1}, \\qquad u_y \\approx ' + sig(uy, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    // ---- Level 2: greatest height and time to reach it ----
    if (level === 2) {
      return mk({
        prompt: 'A ball is projected from ground level with initial speed $U$ at an angle $\\theta$ above the horizontal. Find the greatest height reached and the time taken to reach it. Use $g = 9.8$ m s⁻² and give your answers to 3 significant figures.',
        tex: 'U = ' + fmt(U, 2) + '\\text{ m s}^{-1}, \\qquad \\theta = ' + theta + '^\\circ', answerTex: 'H \\approx ' + HS + '\\text{ m}, \\qquad t \\approx ' + sig(tUp, 3) + '\\text{ s}', difficulty: 2, calc: true,
        steps: [
          step('Resolve the initial velocity vertically', 'u_y = U\\sin\\theta = ' + fmt(U, 2) + '\\sin ' + theta + '^\\circ \\approx ' + fmt(uy, 4) + '\\text{ m s}^{-1}'),
          step('At the greatest height the vertical velocity is zero', 'v_y = u_y - gt = 0 \\;\\Rightarrow\\; t = \\frac{u_y}{g} \\approx \\frac{' + fmt(uy, 4) + '}{9.8} \\approx ' + sig(tUp, 3) + '\\text{ s}'),
          step('Use v_y² = u_y² − 2gH with v_y = 0', 'H = \\frac{u_y^{2}}{2g} = \\frac{(' + fmt(uy, 4) + ')^{2}}{2 \\times 9.8} \\approx ' + HS + '\\text{ m}'),
          step('State both answers to 3 significant figures', 'H \\approx ' + HS + '\\text{ m}, \\qquad t \\approx ' + sig(tUp, 3) + '\\text{ s}'),
        ],
        solutionGraph: {
          type: 'plot', xmin: 0, xmax: R * 1.06, ymin: 0, ymax: H * 1.3, aria: 'Projectile trajectory', xlabel: 'x (m)', ylabel: 'y (m)',
          curves: [{ fn: y, cls: 1, label: 'trajectory', from: 0, to: R }],
          points: [{ x: 0, y: 0, cls: 2, label: 'start' }, { x: R / 2, y: H, cls: 3, label: 'highest point' }],
        },
      });
    }
    // ---- Level 3: time of flight, range and landing speed ----
    const speed = Math.sqrt(ux * ux + uy * uy);
    return mk({
      prompt: 'A ball is projected from ground level with initial speed $U$ at an angle $\\theta$ above the horizontal. Find the time of flight, the horizontal range, and the speed of the ball just before it lands. Use $g = 9.8$ m s⁻² and give your answers to 3 significant figures.',
      tex: 'U = ' + fmt(U, 2) + '\\text{ m s}^{-1}, \\qquad \\theta = ' + theta + '^\\circ', answerTex: 'T \\approx ' + TS + '\\text{ s}, \\qquad R \\approx ' + RS + '\\text{ m}, \\qquad v \\approx ' + sig(speed, 3) + '\\text{ m s}^{-1}', difficulty: 3, calc: true,
      steps: [
        step('Resolve the initial velocity', 'u_x = U\\cos\\theta = ' + fmt(U, 2) + '\\cos ' + theta + '^\\circ = ' + fmt(ux, 4) + '\\text{ m s}^{-1}'),
        step('', 'u_y = U\\sin\\theta = ' + fmt(U, 2) + '\\sin ' + theta + '^\\circ = ' + fmt(uy, 4) + '\\text{ m s}^{-1}'),
        step('Vertically, the ball returns to ground level (s = 0)', '0 = u_y T - \\frac{1}{2}gT^{2} \\;\\Rightarrow\\; T = \\frac{2u_y}{g} = \\frac{2(' + fmt(uy, 4) + ')}{9.8} = ' + TS + '\\text{ s}'),
        step('Horizontally, speed is constant', 'R = u_x T = ' + fmt(ux, 4) + ' \\times ' + fmt(T, 4) + ' \\approx ' + RS + '\\text{ m}'),
        step('Just before landing the vertical velocity is −u_y (same size as on launch) and the horizontal velocity is u_x', 'v = \\sqrt{u_x^{2} + u_y^{2}} = U \\approx ' + sig(speed, 3) + '\\text{ m s}^{-1}'),
        step('State all three answers to 3 significant figures', 'T \\approx ' + TS + '\\text{ s}, \\qquad R \\approx ' + RS + '\\text{ m}, \\qquad v \\approx ' + sig(speed, 3) + '\\text{ m s}^{-1}'),
      ],
      solutionGraph: {
        type: 'plot', xmin: 0, xmax: R * 1.06, ymin: 0, ymax: H * 1.3, aria: 'Projectile trajectory', xlabel: 'x (m)', ylabel: 'y (m)',
        curves: [{ fn: y, cls: 1, label: 'trajectory', from: 0, to: R }],
        points: [{ x: 0, y: 0, cls: 2, label: 'start' }, { x: R, y: 0, cls: 2, label: 'land' }, { x: R / 2, y: H, cls: 3, label: 'highest point' }],
      },
    });
  },
});

// =====================================================================
// Newton's second law
// =====================================================================
topic({
  id: 'newton-laws', area: 'mechanics', group: 'Dynamics & forces', order: 10,
  name: "Newton's second law", blurb: 'Apply F = ma on a horizontal surface or in a lift.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: smooth horizontal floor, find acceleration ----
    if (level === 1) {
      const m = pick(r, [2, 4, 5, 8, 10]), a = pick(r, [1.5, 2, 2.5, 3, 4, 5]), F = m * a;
      return mk({
        prompt: 'A box of mass $m$ kg rests on a smooth horizontal floor. A horizontal force of $F$ N is applied to the box. Find the acceleration of the box.',
        tex: 'm = ' + m + '\\text{ kg}, \\qquad F = ' + F + '\\text{ N}', answerTex: 'a = ' + fmt(a, 3) + '\\text{ m s}^{-2}', difficulty: 1, calc: false,
        steps: [
          step('The floor is smooth, so there is no friction. The resultant force is the applied force', 'F_{\\text{net}} = F = ' + F + '\\text{ N}'),
          step("Apply Newton's second law, F = ma", F + ' = ' + m + 'a \\;\\Rightarrow\\; a = \\frac{' + F + '}{' + m + '} = ' + fmt(a, 3) + '\\text{ m s}^{-2}'),
        ],
      });
    }
    // ---- Level 3: rough floor, find acceleration and speed ----
    if (level === 3) {
      const m = pick(r, [2, 4, 5, 6, 8, 10]), mu = pick(r, [0.2, 0.3, 0.4, 0.5]), mg = m * G, fr = mu * mg;
      const F = Math.ceil(fr) + int(r, 6, 26), a = (F - fr) / m, t = pick(r, [2, 3, 4, 5]), v = a * t;
      return mk({
        prompt: 'A crate of mass $m$ kg lies on a rough horizontal floor. The coefficient of friction between the crate and the floor is $\\mu$. A horizontal force of $F$ N is applied and the crate starts from rest. Find the acceleration of the crate and its speed after $t$ seconds. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\quad \\mu = ' + mu + ', \\quad F = ' + F + '\\text{ N}, \\quad t = ' + t + '\\text{ s}', answerTex: 'a \\approx ' + sig(a, 3) + '\\text{ m s}^{-2}, \\qquad v \\approx ' + sig(v, 3) + '\\text{ m s}^{-1}', difficulty: 3, calc: true,
        steps: [
          step('Vertically, the normal reaction balances the weight', 'R = mg = ' + m + ' \\times 9.8 = ' + fmt(mg, 2) + '\\text{ N}'),
          step('The crate is moving, so friction takes its limiting value', 'F_r = \\mu R = ' + mu + ' \\times ' + fmt(mg, 2) + ' = ' + fmt(fr, 3) + '\\text{ N}'),
          step("Apply Newton's second law horizontally", 'F - F_r = ma \\;\\Rightarrow\\; a = \\frac{' + F + ' - ' + fmt(fr, 3) + '}{' + m + '} \\approx ' + sig(a, 3) + '\\text{ m s}^{-2}'),
          step('Use v = u + at with u = 0, using the unrounded acceleration', 'v = 0 + \\frac{' + F + ' - ' + fmt(fr, 3) + '}{' + m + '} \\times ' + t + ' \\approx ' + sig(v, 3) + '\\text{ m s}^{-1}'),
          step('State both answers to 3 significant figures', 'a \\approx ' + sig(a, 3) + '\\text{ m s}^{-2}, \\qquad v \\approx ' + sig(v, 3) + '\\text{ m s}^{-1}'),
        ],
      });
    }
    // ---- Level 2: lift scale reading ----
    const m = int(r, 10, 18) * 5, a = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), R = m * (G + a);
    return mk({
      prompt: 'A person of mass $m$ kg stands on a weighing scale in a lift. The lift accelerates upwards at $a$ m s⁻². Find the reading on the scale (the normal reaction from the scale). Use $g = 9.8$ m s⁻².',
      tex: 'm = ' + m + '\\text{ kg}, \\qquad a = ' + a + '\\text{ m s}^{-2}', answerTex: 'R = ' + fmt(R, 2) + '\\text{ N}', difficulty: 2, calc: false,
      steps: [
        step('The forces on the person are the normal reaction R (up) and weight mg (down)', 'R - mg = ma'),
        step("Apply Newton's second law upwards", 'R = m(g + a) = ' + m + '(9.8 + ' + a + ')'),
        step('Evaluate', 'R = ' + fmt(R, 2) + '\\text{ N}'),
      ],
    });
  },
});

// =====================================================================
// Connected particles
// =====================================================================
topic({
  id: 'connected-particles', area: 'mechanics', group: 'Dynamics & forces', order: 20,
  name: 'Connected particles', blurb: 'Find acceleration and tension for masses over a smooth pulley.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: acceleration only on a smooth horizontal surface ----
    if (level === 1) {
      const mA = int(r, 2, 8), mB = int(r, 2, 8), F = pick(r, [12, 18, 24, 30, 36, 42, 48, 60]);
      const a = F / (mA + mB), aS = sig(a, 3);
      return mk({
        prompt: 'Two particles A and B, of masses $m_A$ kg and $m_B$ kg, are connected by a light inextensible string. They rest on a smooth horizontal surface, and a horizontal force of $F$ N pulls B directly away from A. Find the acceleration of the particles.',
        tex: 'm_A = ' + mA + '\\text{ kg}, \\quad m_B = ' + mB + '\\text{ kg}, \\quad F = ' + F + '\\text{ N}', answerTex: 'a \\approx ' + aS + '\\text{ m s}^{-2}', difficulty: 1, calc: true,
        steps: [
          step('Treat the two particles as a single system of mass m_A + m_B', 'm_{\\text{total}} = ' + mA + ' + ' + mB + ' = ' + (mA + mB) + '\\text{ kg}'),
          step("Apply Newton's second law to the whole system", 'F = (m_A + m_B)a \\;\\Rightarrow\\; a = \\frac{' + F + '}{' + (mA + mB) + '} \\approx ' + aS + '\\text{ m s}^{-2}'),
        ],
      });
    }
    // ---- Level 3: pulley with two hanging masses ----
    if (level === 3) {
      const pr = pick(r, [[2, 3], [3, 5], [2, 5], [1, 4], [4, 6], [3, 6], [1, 3], [2, 4], [5, 7], [5, 9], [2, 6]]), m1 = pr[0], m2 = pr[1];
      const a = (m2 - m1) * G / (m1 + m2), T = 2 * m1 * m2 * G / (m1 + m2), aS = sig(a, 3), TS = sig(T, 3);
      return mk({
        prompt: 'Particles of masses $m_1$ kg and $m_2$ kg are connected by a light inextensible string passing over a smooth fixed pulley. The particles are released from rest. Find the acceleration of the system and the tension in the string. Use $g = 9.8$ m s⁻².',
        tex: 'm_1 = ' + m1 + '\\text{ kg}, \\qquad m_2 = ' + m2 + '\\text{ kg}', answerTex: 'a \\approx ' + aS + '\\text{ m s}^{-2}, \\qquad T \\approx ' + TS + '\\text{ N}', difficulty: 3, calc: true,
        steps: [
          step('The heavier particle (' + m2 + ' kg) moves down and the lighter one (' + m1 + ' kg) moves up. Write an equation for each particle', 'm_2 g - T = m_2 a \\qquad (1)'),
          step('', 'T - m_1 g = m_1 a \\qquad (2)'),
          step('Add the two equations to eliminate T', '(m_2 - m_1)g = (m_1 + m_2)a'),
          step('Substitute and solve for a', 'a = \\frac{(' + m2 + ' - ' + m1 + ')(9.8)}{' + m1 + ' + ' + m2 + '} = \\frac{' + fmt((m2 - m1) * G, 3) + '}{' + (m1 + m2) + '} \\approx ' + aS + '\\text{ m s}^{-2}'),
          step('Substitute a into (2) to find T', 'T = m_1(g + a) \\approx ' + m1 + '(9.8 + ' + aS + ') \\approx ' + TS + '\\text{ N}'),
        ],
      });
    }
    // ---- Level 2: horizontal surface, find acceleration and tension ----
    const mA = int(r, 2, 8), mB = int(r, 2, 8), F = pick(r, [12, 18, 24, 30, 36, 42, 48, 60]);
    const a = F / (mA + mB), T = mA * a, aS = sig(a, 3), TS = sig(T, 3);
    return mk({
      prompt: 'Two particles A and B, of masses $m_A$ kg and $m_B$ kg, are connected by a light inextensible string. They rest on a smooth horizontal surface, and a horizontal force of $F$ N pulls B directly away from A. Find the acceleration of the particles and the tension in the string.',
      tex: 'm_A = ' + mA + '\\text{ kg}, \\quad m_B = ' + mB + '\\text{ kg}, \\quad F = ' + F + '\\text{ N}', answerTex: 'a \\approx ' + aS + '\\text{ m s}^{-2}, \\qquad T \\approx ' + TS + '\\text{ N}', difficulty: 2, calc: true,
      steps: [
        step('Treat the two particles as a single system of mass m_A + m_B', 'F = (m_A + m_B)a \\;\\Rightarrow\\; a = \\frac{' + F + '}{' + mA + ' + ' + mB + '} = \\frac{' + F + '}{' + (mA + mB) + '} \\approx ' + aS + '\\text{ m s}^{-2}'),
        step("Apply Newton's second law to A alone. The only horizontal force on A is the tension", 'T = m_A a = \\frac{' + F + ' \\times ' + mA + '}{' + (mA + mB) + '} \\approx ' + TS + '\\text{ N}'),
        step('State the answers to 3 significant figures', 'a \\approx ' + aS + '\\text{ m s}^{-2}, \\qquad T \\approx ' + TS + '\\text{ N}'),
      ],
    });
  },
});

// =====================================================================
// Friction
// =====================================================================
topic({
  id: 'friction', area: 'mechanics', group: 'Dynamics & forces', order: 30,
  name: 'Friction', blurb: 'Use F = μR to find friction and acceleration.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: find the normal reaction and friction force ----
    if (level === 1) {
      const m = pick(r, [2, 4, 5, 8, 10]), mu = pick(r, [0.2, 0.3, 0.4, 0.5]), mg = m * G, fr = mu * mg;
      return mk({
        prompt: 'A block of mass $m$ kg lies on a rough horizontal floor. The coefficient of friction between the block and the floor is $\\mu$. Find the normal reaction on the block and the frictional force acting on it when the block slides. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\qquad \\mu = ' + mu, answerTex: 'R = ' + fmt(mg, 2) + '\\text{ N}, \\qquad F_r \\approx ' + sig(fr, 3) + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('Vertically, the normal reaction balances the weight', 'R = mg = ' + m + ' \\times 9.8 = ' + fmt(mg, 2) + '\\text{ N}'),
          step('When the block slides, friction takes its limiting value F_r = μR', 'F_r = ' + mu + ' \\times ' + fmt(mg, 2) + ' \\approx ' + sig(fr, 3) + '\\text{ N}'),
          step('State both answers', 'R = ' + fmt(mg, 2) + '\\text{ N}, \\qquad F_r \\approx ' + sig(fr, 3) + '\\text{ N}'),
        ],
      });
    }
    // ---- Level 3: reverse problem, find the coefficient of friction ----
    if (level === 3) {
      const m = pick(r, [2, 4, 5, 8, 10]), mu = pick(r, [0.2, 0.3, 0.4, 0.5]), a = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]);
      const mg = m * G, fr = mu * mg, F = m * a + fr, FS = fmt(F, 2);
      return mk({
        prompt: 'A block of mass $m$ kg is pulled along a rough horizontal floor by a horizontal force of $F$ N. The block accelerates at $a$ m s⁻². Find the coefficient of friction between the block and the floor. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\quad F = ' + FS + '\\text{ N}, \\quad a = ' + a + '\\text{ m s}^{-2}', answerTex: '\\mu = ' + mu, difficulty: 3, calc: false,
        steps: [
          step('Vertically, the normal reaction balances the weight', 'R = mg = ' + m + ' \\times 9.8 = ' + fmt(mg, 2) + '\\text{ N}'),
          step("Apply Newton's second law horizontally to find the friction", 'F - F_r = ma \\;\\Rightarrow\\; F_r = ' + FS + ' - ' + m + '(' + a + ') = ' + fmt(fr, 3) + '\\text{ N}'),
          step('Use F_r = μR', '\\mu = \\frac{F_r}{R} = \\frac{' + fmt(fr, 3) + '}{' + fmt(mg, 2) + '} = ' + mu),
          step('State the coefficient of friction', '\\mu = ' + mu),
        ],
      });
    }
    // ---- Level 2: find friction and acceleration ----
    const m = pick(r, [2, 4, 5, 6, 8, 10]), mu = pick(r, [0.2, 0.3, 0.4, 0.5]), mg = m * G, fr = mu * mg;
    const F = Math.ceil(fr) + int(r, 6, 26), a = (F - fr) / m;
    return mk({
      prompt: 'A block of mass $m$ kg lies on a rough horizontal floor. The coefficient of friction between the block and the floor is $\\mu$. A horizontal force of $F$ N is applied and the block accelerates along the floor. Find the frictional force and the acceleration of the block. Use $g = 9.8$ m s⁻².',
      tex: 'm = ' + m + '\\text{ kg}, \\quad \\mu = ' + mu + ', \\quad F = ' + F + '\\text{ N}', answerTex: 'F_r \\approx ' + sig(fr, 3) + '\\text{ N}, \\qquad a \\approx ' + sig(a, 3) + '\\text{ m s}^{-2}', difficulty: 2, calc: true,
      steps: [
        step('Vertically, the normal reaction balances the weight', 'R = mg = ' + m + ' \\times 9.8 = ' + fmt(mg, 2) + '\\text{ N}'),
        step('The block is moving, so friction takes its limiting value', 'F_r = \\mu R = ' + mu + ' \\times ' + fmt(mg, 2) + ' = ' + fmt(fr, 3) + '\\text{ N}'),
        step("Apply Newton's second law horizontally", 'F - F_r = ma'),
        step('Solve for a', 'a = \\frac{' + F + ' - ' + fmt(fr, 3) + '}{' + m + '} \\approx ' + sig(a, 3) + '\\text{ m s}^{-2}'),
      ],
    });
  },
});

// =====================================================================
// Inclined planes
// =====================================================================
topic({
  id: 'inclined-planes', area: 'mechanics', group: 'Dynamics & forces', order: 40,
  name: 'Inclined planes', blurb: 'Resolve forces on smooth and rough slopes.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed), theta = pick(r, [30, 45, 60]), rad = theta * Math.PI / 180;
    // ---- Level 1: smooth plane, normal reaction and acceleration ----
    if (level === 1) {
      const m = int(r, 2, 9), R = m * G * Math.cos(rad), a = G * Math.sin(rad), aS = sig(a, 3);
      return mk({
        prompt: 'A block of mass $m$ kg slides down a smooth plane inclined at $\\theta$ to the horizontal. Find the normal reaction on the block and its acceleration down the plane. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\qquad \\theta = ' + theta + '^\\circ', answerTex: 'R \\approx ' + sig(R, 3) + '\\text{ N}, \\qquad a \\approx ' + aS + '\\text{ m s}^{-2}', difficulty: 1, calc: true,
        steps: [
          step('Resolve the weight perpendicular to the plane', 'R = mg\\cos\\theta = ' + m + ' \\times 9.8 \\times \\cos ' + theta + '^\\circ \\approx ' + sig(R, 3) + '\\text{ N}'),
          step('The plane is smooth, so the only force along the plane is mg sin θ', 'ma = mg\\sin\\theta'),
          step('The mass cancels', 'a = g\\sin\\theta = 9.8\\sin ' + theta + '^\\circ \\approx ' + aS + '\\text{ m s}^{-2}'),
        ],
      });
    }
    // ---- Level 3: reverse rough-plane problem, find the coefficient of friction ----
    if (level === 3) {
      const mu = pick(r, [0.2, 0.3, 0.4]);
      const a = G * (Math.sin(rad) - mu * Math.cos(rad)), aS = sig(a, 3), m = int(r, 2, 9);
      return mk({
        prompt: 'A block of mass $m$ kg slides down a rough plane inclined at $\\theta$ to the horizontal. The block has acceleration $a$ m s⁻² down the plane. Find the coefficient of friction between the block and the plane. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\quad \\theta = ' + theta + '^\\circ, \\quad a \\approx ' + aS + '\\text{ m s}^{-2}', answerTex: '\\mu \\approx ' + mu, difficulty: 3, calc: true,
        steps: [
          step('Resolve the weight along and perpendicular to the plane', '\\text{down the plane: } mg\\sin\\theta; \\qquad \\text{into the plane: } mg\\cos\\theta'),
          step('The normal reaction is R = mg cos θ, so friction is F_r = μmg cos θ acting up the plane', 'F_r = \\mu mg\\cos\\theta'),
          step("Apply Newton's second law down the plane", 'ma = mg\\sin\\theta - \\mu mg\\cos\\theta'),
          step('Divide by m and rearrange to make μ the subject', '\\mu = \\frac{g\\sin\\theta - a}{g\\cos\\theta} = \\frac{9.8\\sin ' + theta + '^\\circ - ' + aS + '}{9.8\\cos ' + theta + '^\\circ}'),
          step('Evaluate', '\\mu \\approx ' + mu),
        ],
      });
    }
    // ---- Level 2: rough plane, friction force and acceleration ----
    const smooth = r() < 0.45, mu = smooth ? 0 : pick(r, [0.2, 0.3, 0.4]);
    const m = int(r, 2, 9), a = G * (Math.sin(rad) - mu * Math.cos(rad)), aS = sig(a, 3);
    return mk({
      prompt: 'A block of mass $m$ kg slides down a ' + (smooth ? 'smooth' : 'rough') + ' plane inclined at $\\theta$ to the horizontal.' + (smooth ? '' : ' The coefficient of friction between the block and the plane is $\\mu$.') + ' Find the acceleration of the block down the plane. Use $g = 9.8$ m s⁻².',
      tex: 'm = ' + m + '\\text{ kg}, \\quad \\theta = ' + theta + '^\\circ' + (smooth ? '' : ', \\quad \\mu = ' + mu), answerTex: 'a \\approx ' + aS + '\\text{ m s}^{-2}', difficulty: 2, calc: true,
      steps: [
        step('Resolve the weight along and perpendicular to the plane', '\\text{down the plane: } mg\\sin\\theta; \\qquad \\text{into the plane: } mg\\cos\\theta'),
        step('The normal reaction is R = mg cos θ', 'R = ' + m + ' \\times 9.8 \\times \\cos ' + theta + '^\\circ = ' + fmt(m * G * Math.cos(rad), 3) + '\\text{ N}'),
        smooth ? step('The plane is smooth, so there is no friction', 'F_r = 0')
          : step('Friction acts up the plane, opposing the motion', 'F_r = \\mu R = \\mu mg\\cos\\theta = ' + mu + ' \\times ' + m + ' \\times 9.8 \\times \\cos ' + theta + '^\\circ = ' + fmt(mu * m * G * Math.cos(rad), 3) + '\\text{ N}'),
        step("Apply Newton's second law down the plane", 'ma = mg\\sin\\theta - F_r'),
        smooth ? step('The mass cancels', 'a = g\\sin\\theta = 9.8\\sin ' + theta + '^\\circ \\approx ' + aS + '\\text{ m s}^{-2}')
          : step('Divide by m (m cancels)', 'a = g(\\sin\\theta - \\mu\\cos\\theta) = 9.8(\\sin ' + theta + '^\\circ - ' + mu + '\\cos ' + theta + '^\\circ) \\approx ' + aS + '\\text{ m s}^{-2}'),
      ],
    });
  },
});

// =====================================================================
// Moments
// =====================================================================
topic({
  id: 'moments', area: 'mechanics', group: 'Statics & energy', order: 10,
  name: 'Moments', blurb: 'Take moments about a support to find an unknown reaction.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: moment of a single force ----
    if (level === 1) {
      const F = pick(r, [10, 15, 20, 25, 30, 40, 50]), d = pick(r, [0.5, 1, 1.5, 2, 2.5, 3, 4]), M = F * d;
      return mk({
        prompt: 'A force of $F$ N acts at a point $d$ metres from a pivot on a light rod. The force is perpendicular to the rod. Find the moment of the force about the pivot.',
        tex: 'F = ' + F + '\\text{ N}, \\qquad d = ' + fmt(d, 2) + '\\text{ m}', answerTex: 'M = ' + fmt(M, 2) + '\\text{ N m}', difficulty: 1, calc: false,
        steps: [
          step('The moment of a force about a point is force × perpendicular distance', 'M = Fd'),
          step('Substitute the values', 'M = ' + F + ' \\times ' + fmt(d, 2) + ' = ' + fmt(M, 2) + '\\text{ N m}'),
          step('State the moment with units', 'M = ' + fmt(M, 2) + '\\text{ N m}'),
        ],
      });
    }
    // ---- Level 2: uniform plank on supports at A and B, load at B ----
    if (level === 2) {
      const L = pick(r, [3, 4, 5, 6]), M = pick(r, [10, 15, 20, 25, 30, 40]), m = pick(r, [5, 10, 15, 20, 25, 30]);
      const RB = G * (M / 2 + m), RA = G * (M / 2), totalW = G * (M + m);
      return mk({
        prompt: 'A uniform plank $AB$ has length $L$ metres and mass $M$ kg. It rests horizontally on supports at $A$ and at $B$. A load of mass $m$ kg is placed at $B$. Find the normal reactions at $A$ and at $B$. Use $g = 9.8$ m s⁻².',
        tex: 'L = ' + L + '\\text{ m}, \\quad M = ' + M + '\\text{ kg}, \\quad m = ' + m + '\\text{ kg}', answerTex: 'R_A \\approx ' + sig(RA, 3) + '\\text{ N}, \\qquad R_B \\approx ' + sig(RB, 3) + '\\text{ N}', difficulty: 2, calc: true,
        steps: [
          step('The weight of the uniform plank acts at its midpoint, L/2 from A', 'W_{\\text{plank}} = ' + M + 'g, \\qquad W_{\\text{load}} = ' + m + 'g'),
          step('Take moments about A. In equilibrium, clockwise moments = anticlockwise moments', 'R_B \\times ' + L + ' = ' + M + 'g \\times ' + fmt(L / 2, 1) + ' + ' + m + 'g \\times ' + L),
          step('Divide both sides by L and substitute g = 9.8', 'R_B = 9.8\\left(\\frac{' + M + '}{2} + ' + m + '\\right) \\approx ' + sig(RB, 3) + '\\text{ N}'),
          step('Resolve vertically: R_A + R_B = (M + m)g', 'R_A = ' + fmt(totalW, 2) + ' - ' + sig(RB, 3) + ' \\approx ' + sig(RA, 3) + '\\text{ N}'),
          step('State both reactions to 3 significant figures', 'R_A \\approx ' + sig(RA, 3) + '\\text{ N}, \\qquad R_B \\approx ' + sig(RB, 3) + '\\text{ N}'),
        ],
      });
    }
    // ---- Level 3: plank on supports at A and C, load at B ----
    let L, d, M, m, Rc, Ra;
    do {
      L = pick(r, [4, 5, 6, 8]); d = int(r, Math.floor(L / 2) + 1, L - 1); M = pick(r, [10, 15, 20, 25, 30, 40]); m = pick(r, [5, 10, 15, 20, 25, 30]);
      Rc = G * (M * L / 2 + m * L) / d; Ra = G * (M + m) - Rc;
    } while (Ra <= 1 || d >= L);
    const totalW = G * (M + m), RcS = sig(Rc, 3);
    return mk({
      prompt: 'A uniform plank $AB$ has length $L$ metres and mass $M$ kg. It rests horizontally on supports at $A$ and at $C$, where $AC = d$ metres. A load of mass $m$ kg is placed at $B$. Find the normal reaction at $C$. Use $g = 9.8$ m s⁻².',
      tex: 'L = ' + L + '\\text{ m}, \\quad AC = d = ' + d + '\\text{ m}, \\quad M = ' + M + '\\text{ kg}, \\quad m = ' + m + '\\text{ kg}', answerTex: 'R_C \\approx ' + RcS + '\\text{ N}', difficulty: 3, calc: true,
      steps: [
        step('The weight of a uniform plank acts at its midpoint, ' + (L / 2) + ' m from A', 'W_{\\text{plank}} = ' + M + 'g, \\qquad W_{\\text{load}} = ' + m + 'g'),
        step('Take moments about A to eliminate the reaction at A. In equilibrium, clockwise moments = anticlockwise moments', 'R_C \\times ' + d + ' = ' + M + 'g \\times ' + (L / 2) + ' + ' + m + 'g \\times ' + L),
        step('Substitute g = 9.8 and evaluate the right-hand side', 'R_C \\times ' + d + ' = 9.8\\left(' + M + ' \\times ' + (L / 2) + ' + ' + m + ' \\times ' + L + '\\right) = ' + fmt(Rc * d, 2)),
        step('Solve for R_C', 'R_C = \\frac{' + fmt(Rc * d, 2) + '}{' + d + '} \\approx ' + RcS + '\\text{ N} \\quad (3 \\text{ s.f.})'),
        step('Check: reaction at A completes equilibrium', 'R_A = ' + fmt(totalW, 1) + ' - ' + RcS + ' \\approx ' + sig(Ra, 3) + '\\text{ N} > 0 \\;\\checkmark'),
      ],
    });
  },
});

// =====================================================================
// Work, energy and power
// =====================================================================
topic({
  id: 'work-energy-power', area: 'mechanics', group: 'Statics & energy', order: 20,
  name: 'Work, energy & power', blurb: 'Use work, energy and power in real contexts.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: crane, work and average power ----
    if (level === 1) {
      const m = pick(r, [200, 300, 400, 500, 600, 800]), h = pick(r, [5, 8, 10, 12, 15, 20]), t = pick(r, [5, 8, 10, 12, 20]);
      const W = m * G * h, P = W / t;
      return mk({
        prompt: 'A crane lifts a load of mass $m$ kg vertically through a height of $h$ m in $t$ seconds at a constant speed. Find the work done against gravity and the average power developed. Use $g = 9.8$ m s⁻².',
        tex: 'm = ' + m + '\\text{ kg}, \\quad h = ' + h + '\\text{ m}, \\quad t = ' + t + '\\text{ s}', answerTex: 'W \\approx ' + sig(W, 3) + '\\text{ J}, \\qquad P \\approx ' + sig(P, 3) + '\\text{ W}', difficulty: 1, calc: true,
        steps: [
          step('Work done against gravity = gain in gravitational potential energy', 'W = mgh = ' + m + ' \\times 9.8 \\times ' + h + ' = ' + fmt(W, 2) + '\\text{ J}'),
          step('Average power = work done ÷ time', 'P = \\frac{W}{t} = \\frac{' + fmt(W, 2) + '}{' + t + '} = ' + fmt(P, 2) + '\\text{ W}'),
          step('To 3 significant figures', 'W \\approx ' + sig(W, 3) + '\\text{ J}, \\qquad P \\approx ' + sig(P, 3) + '\\text{ W}'),
        ],
      });
    }
    // ---- Level 2: braking force from the work-energy principle ----
    if (level === 2) {
      const m = pick(r, [800, 1000, 1200, 1500]), u = pick(r, [10, 12, 15, 20]), d = pick(r, [20, 25, 30, 40, 50]);
      const ke = 0.5 * m * u * u, F = ke / d;
      return mk({
        prompt: 'A car of mass $m$ kg is travelling along a straight horizontal road at $u$ m s⁻¹. The brakes are applied and the car comes to rest in a distance of $d$ metres. Find the average braking force.',
        tex: 'm = ' + m + '\\text{ kg}, \\quad u = ' + u + '\\text{ m s}^{-1}, \\quad d = ' + d + '\\text{ m}', answerTex: 'F \\approx ' + sig(F, 3) + '\\text{ N}', difficulty: 2, calc: true,
        steps: [
          step('Find the loss in kinetic energy as the car stops', '\\Delta KE = \\frac{1}{2}mu^{2} = \\frac{1}{2}(' + m + ')(' + u + ')^{2} = ' + fmt(ke, 2) + '\\text{ J}'),
          step('The work done by the braking force over distance d equals the loss in kinetic energy', 'Fd = \\frac{1}{2}mu^{2}'),
          step('Solve for the braking force', 'F = \\frac{' + fmt(ke, 2) + '}{' + d + '} = ' + fmt(F, 2) + '\\text{ N} \\approx ' + sig(F, 3) + '\\text{ N}'),
        ],
      });
    }
    // ---- Level 3: van, work by engine and average power ----
    const m = pick(r, [1000, 1200, 1500, 1800, 2000]), u = pick(r, [5, 8, 10, 12]), v = pick(r, [15, 18, 20, 25]), R = pick(r, [200, 300, 400, 500]), d = pick(r, [50, 80, 100, 150, 200]), t = pick(r, [10, 12, 15, 20, 25]);
    const dke = 0.5 * m * (v * v - u * u), wr = R * d, W = dke + wr, P = W / t;
    return mk({
      prompt: 'A van of mass $m$ kg accelerates from $u$ m s⁻¹ to $v$ m s⁻¹ along a straight horizontal road. A constant resistance force of $R$ N acts on the van over the whole distance of $d$ m, and the change in speed takes $t$ seconds. Find the total work done by the engine and the average power developed by the engine.',
      tex: 'm = ' + m + '\\text{ kg}, \\quad u = ' + u + '\\text{ m s}^{-1}, \\quad v = ' + v + '\\text{ m s}^{-1}, \\quad R = ' + R + '\\text{ N}, \\quad d = ' + d + '\\text{ m}, \\quad t = ' + t + '\\text{ s}', answerTex: 'W_{\\text{engine}} \\approx ' + sig(W, 3) + '\\text{ J}, \\qquad P \\approx ' + sig(P, 3) + '\\text{ W}', difficulty: 3, calc: true,
      steps: [
        step('Find the gain in kinetic energy', '\\Delta KE = \\frac{1}{2}m(v^{2} - u^{2}) = \\frac{1}{2}(' + m + ')(' + v + '^{2} - ' + u + '^{2}) = ' + fmt(dke, 2) + '\\text{ J}'),
        step('Find the work done against the resistance force', 'W_R = R \\times d = ' + R + ' \\times ' + d + ' = ' + fmt(wr, 2) + '\\text{ J}'),
        step('Work-energy principle: work by engine = gain in KE + work against resistance', 'W_{\\text{engine}} = ' + fmt(dke, 2) + ' + ' + fmt(wr, 2) + ' = ' + fmt(W, 2) + '\\text{ J}'),
        step('To 3 significant figures', 'W_{\\text{engine}} \\approx ' + sig(W, 3) + '\\text{ J} \\approx ' + sig(W / 1000, 3) + '\\text{ kJ}'),
        step('Average power = work done ÷ time', 'P = \\frac{W_{\\text{engine}}}{t} = \\frac{' + fmt(W, 2) + '}{' + t + '} = ' + fmt(P, 2) + '\\text{ W} \\approx ' + sig(P, 3) + '\\text{ W}'),
      ],
    });
  },
});

// =====================================================================
// Momentum and impulse
// =====================================================================
topic({
  id: 'momentum-impulse', area: 'mechanics', group: 'Dynamics & forces', order: 50,
  name: 'Momentum & impulse', blurb: 'Use conservation of momentum and the impulse-momentum equation.',
  gen(seed, level) {
    level = (level === 1 || level === 3) ? level : 2;
    const r = rng(seed);
    // ---- Level 1: impulse and average force on a struck ball ----
    if (level === 1) {
      const m = pick(r, [0.1, 0.15, 0.2, 0.25, 0.4, 0.5]), u = int(r, 4, 12), t = pick(r, [0.02, 0.04, 0.05, 0.08, 0.1]);
      const I = m * u, F = I / t, IS = sig(I, 3), FS = sig(F, 3);
      return mk({
        prompt: 'A ball of mass $m$ kg, initially at rest, is struck by a bat. The ball leaves the bat horizontally with speed $u$ m s⁻¹, and the contact lasts $t$ seconds. Find the impulse on the ball and the average force exerted by the bat.',
        tex: 'm = ' + m + '\\text{ kg}, \\quad u = ' + u + '\\text{ m s}^{-1}, \\quad t = ' + t + '\\text{ s}', answerTex: 'I \\approx ' + IS + '\\text{ N s}, \\qquad F \\approx ' + FS + '\\text{ N}', difficulty: 1, calc: true,
        steps: [
          step('Find the impulse as the change in momentum', 'I = mu - m(0) = ' + m + ' \\times ' + u + ' = ' + IS + '\\text{ N s}'),
          step('Impulse is also equal to average force × time', 'I = Ft \\;\\Rightarrow\\; F = \\frac{I}{t} = \\frac{' + IS + '}{' + t + '} \\approx ' + FS + '\\text{ N}'),
          step('State both answers to 3 significant figures', 'I \\approx ' + IS + '\\text{ N s}, \\qquad F \\approx ' + FS + '\\text{ N}'),
        ],
      });
    }
    // ---- Level 3: inelastic collision, common speed and impulse on one trolley ----
    if (level === 3) {
      const m1 = int(r, 2, 6), m2 = int(r, 2, 6), u1 = int(r, 5, 12), u2 = int(r, 1, u1 - 1);
      const v = (m1 * u1 + m2 * u2) / (m1 + m2), vS = sig(v, 3), total = m1 * u1 + m2 * u2;
      const J = m1 * (u1 - v), JS = sig(J, 3);
      return mk({
        prompt: 'A trolley of mass $m_1$ kg moves along a smooth horizontal track at $u_1$ m s⁻¹ and collides with a trolley of mass $m_2$ kg moving in the same direction at $u_2$ m s⁻¹. The trolleys stick together after the collision. Find their common speed after the collision, and the magnitude of the impulse exerted on the first trolley during the collision.',
        tex: 'm_1 = ' + m1 + '\\text{ kg}, \\quad m_2 = ' + m2 + '\\text{ kg}, \\quad u_1 = ' + u1 + '\\text{ m s}^{-1}, \\quad u_2 = ' + u2 + '\\text{ m s}^{-1}', answerTex: 'v \\approx ' + vS + '\\text{ m s}^{-1}, \\qquad J \\approx ' + JS + '\\text{ N s}', difficulty: 3, calc: true,
        steps: [
          step('Take the direction of motion as positive. Find the total momentum before the collision', 'p_{\\text{before}} = m_1u_1 + m_2u_2 = (' + m1 + ')(' + u1 + ') + (' + m2 + ')(' + u2 + ') = ' + total + '\\text{ kg m s}^{-1}'),
          step('After they stick together, the total mass is m₁ + m₂', 'p_{\\text{after}} = (m_1 + m_2)v = ' + (m1 + m2) + 'v'),
          step('Conservation of momentum: total momentum before = total momentum after', (m1 + m2) + 'v = ' + total + ' \\;\\Rightarrow\\; v = \\frac{' + total + '}{' + (m1 + m2) + '} \\approx ' + vS + '\\text{ m s}^{-1}'),
          step('The impulse on the first trolley equals its change in momentum', 'J = m_1(u_1 - v) = ' + m1 + '\\left(' + u1 + ' - \\frac{' + total + '}{' + (m1 + m2) + '}\\right) \\approx ' + JS + '\\text{ N s}'),
          step('State both answers to 3 significant figures', 'v \\approx ' + vS + '\\text{ m s}^{-1}, \\qquad J \\approx ' + JS + '\\text{ N s}'),
        ],
      });
    }
    // ---- Level 2: wall rebound or spring separation ----
    const kind = wpick(r, [['wall', 3], ['explode', 2]]);
    if (kind === 'wall') {
      const m = pick(r, [0.1, 0.15, 0.2, 0.25, 0.4, 0.5]), u = int(r, 3, 10), v = int(r, 2, 8), J = m * (u + v), JS = sig(J, 3);
      return mk({
        prompt: 'A ball of mass $m$ kg hits a vertical wall horizontally with speed $u$ m s⁻¹ and rebounds horizontally with speed $v$ m s⁻¹. Find the magnitude of the impulse exerted by the wall on the ball, and state its direction.',
        tex: 'm = ' + m + '\\text{ kg}, \\quad u = ' + u + '\\text{ m s}^{-1}, \\quad v = ' + v + '\\text{ m s}^{-1}', answerTex: 'J \\approx ' + JS + '\\text{ N s}, \\quad \\text{away from the wall}', difficulty: 2, calc: true,
        steps: [
          step('Take the direction away from the wall as positive', '\\text{velocity before} = -' + u + '\\text{ m s}^{-1}, \\qquad \\text{velocity after} = +' + v + '\\text{ m s}^{-1}'),
          step('Impulse = change in momentum = m(v − u)', 'J = m\\left(' + v + ' - (-' + u + ')\\right) = ' + m + '(' + (u + v) + ') = ' + JS + '\\text{ N s}'),
          step('The impulse is positive, so it acts away from the wall', 'J \\approx ' + JS + '\\text{ N s}, \\quad \\text{away from the wall}'),
        ],
      });
    }
    const m1 = int(r, 2, 6), m2 = int(r, 2, 6), v1 = int(r, 2, 8), v2 = m1 * v1 / m2, v2S = sig(v2, 3);
    return mk({
      prompt: 'Two particles A and B, of masses $m_1$ kg and $m_2$ kg, are initially at rest in contact on a smooth horizontal surface. A compressed spring pushes them apart. Immediately after they separate, A moves at $v_1$ m s⁻¹. Find the speed of B and state its direction relative to A.',
      tex: 'm_1 = ' + m1 + '\\text{ kg}, \\quad m_2 = ' + m2 + '\\text{ kg}, \\quad v_1 = ' + v1 + '\\text{ m s}^{-1}', answerTex: 'v_B \\approx ' + v2S + '\\text{ m s}^{-1}, \\quad \\text{opposite to A}', difficulty: 2, calc: true, altAnswers: ['v_B = \\frac{' + (m1 * v1) + '}{' + m2 + '}\\text{ m s}^{-1} \\; (\\text{speed})'],
      steps: [
        step('The total momentum before separation is zero', 'p_{\\text{before}} = 0'),
        step('Take the direction of A as positive. Let v_B be the signed velocity of B', 'm_1v_1 + m_2v_B = 0'),
        step('Solve for the signed velocity of B', 'v_B = -\\frac{m_1v_1}{m_2} = -\\frac{' + m1 + ' \\times ' + v1 + '}{' + m2 + '} \\approx -' + v2S + '\\text{ m s}^{-1}'),
        step('The negative sign means B moves in the opposite direction to A', '\\text{speed of B} \\approx ' + v2S + '\\text{ m s}^{-1}, \\quad \\text{opposite to A}'),
      ],
    });
  },
});

})(typeof window !== 'undefined' ? window : globalThis);
