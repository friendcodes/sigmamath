/* topic-specific marking context for every SigmaMath topic.
   Each entry gives a short focus and a useful next step.
   promptRules refine the wording for the main question types in that topic. */
(function (root) {
'use strict';
const MC = root.MC = root.MC || {};

const PACKS = {
  proof: {
    label: 'Proof',
    focus: 'Check that the algebra works for every case and that the conclusion is stated.',
    hint: 'Start from a general expression using n (or a and b), show each algebraic step clearly, then state what proves the result.',
    promptRules: [
      [/contradiction/, 'Proof by contradiction', 'Check the assumption that leads to the contradiction and that the conclusion follows.', 'Assume the opposite, use a valid algebraic step, and show why the two facts cannot both be true.'],
      [/exhaustion/, 'Proof by exhaustion', 'Check that every possible case has been covered.', 'List every possible remainder or case, test each one, and show the result holds for all of them.'],
      [/disprove/, 'Disproof', 'Check that you found a valid counterexample and evaluated the statement correctly.', 'Substitute one clear counterexample into the original statement and show the calculation.'],
    ],
  },
  'indices-surds': {
    label: 'Indices and surds',
    focus: 'Check the index law or surd simplification at each step.',
    hint: 'Use the index laws, take out the largest square factor from each surd, and check the signs of any powers.',
    promptRules: [
      [/same prime base/, 'Indices equation', 'Write both sides as powers of the same base, then equate the indices carefully.', 'Rewrite each side with one base, use the power of a power rule, then expand and solve the indices.'],
      [/rationalise/, 'Rationalising a denominator', 'Check that you multiplied by the correct conjugate and expanded every term.', 'Multiply top and bottom by the conjugate, expand carefully and simplify the denominator using a^2 - b^2.'],
      [/integer values|surd/, 'Surds', 'Check that you took out the largest square factor and collected like surds.', 'Simplify each surd separately first, then add or subtract the like surd terms.'],
      [/quadratic in/, 'Hidden quadratic indices', 'Check the substitution y = a^x and that both values of y are valid.', 'Use y = a^x to make a quadratic, factorise it, then solve a^x = y for each positive y.'],
    ],
  },
  quadratics: {
    label: 'Quadratics',
    focus: 'Check the discriminant, completing the square, or the factorisation.',
    hint: 'Write down a, b and c (or complete the square carefully), then check every sign.',
    promptRules: [
      [/equal real roots|distinct real roots|positive for all|always positive/, 'Quadratic conditions', 'Check whether you need b^2 - 4ac = 0, > 0 or < 0, and check the sign of the leading coefficient.', 'Use the discriminant b^2 - 4ac. For always positive also check a > 0. Check signs when solving the inequality.'],
      [/form \$a\(x|form \$A - m|minimum point|maximum value/, 'Completing the square', 'Check that you halved the coefficient of x inside the bracket and adjusted the constant outside.', 'Factor out a first, halve the x-coefficient inside the bracket, then balance the constant.'],
      [/tangent/, 'Quadratic and tangent', 'Check that you formed the combined quadratic and set its discriminant to zero.', 'Substitute the line into the curve, write as ax^2 + bx + c = 0, then set b^2 - 4ac = 0.'],
      [/sqrt\{x\}/, 'Hidden quadratic', 'Check that you solved for the square root first and then squared both answers.', 'Let y = sqrt(x), solve the quadratic in y, reject any negative y, then square the remaining values.'],
    ],
  },
  simultaneous: {
    label: 'Simultaneous equations',
    focus: 'Check that you substituted the whole linear equation and kept every solution.',
    hint: 'Substitute one equation into the other, solve the resulting quadratic, then find both values of the other variable.',
    promptRules: [
      [/difference of two squares/, 'Simultaneous with difference of squares', 'Check that you factorised x^2 - y^2 and used x - y to find x + y.', 'Factorise x^2 - y^2 = (x - y)(x + y), divide by the given x - y, then solve the two linear equations.'],
      [/tangent/, 'Tangency condition', 'Check that you set the discriminant to zero after forming the combined quadratic.', 'Substitute the line into the curve, collect terms, then set b^2 - 4ac = 0 and solve for the unknown.'],
      [/coordinate pairs/, 'Line and quadratic intersection', 'Check that you found both roots and substituted each back to get a full pair.', 'Solve the quadratic for x, then substitute both x-values back into the line to get both coordinate pairs.'],
      [/rectangle|positive numbers/, 'Sum and product', 'Check the factors of the product and that they also add to the sum.', 'Write two equations for sum and product, substitute one into the other, then solve and check both values.'],
    ],
  },
  inequalities: {
    label: 'Quadratic inequalities',
    focus: 'Check the critical values, the sign of the interval and whether an inequality sign reverses.',
    hint: 'Find the critical values, sketch or test signs on each interval, then choose the region that satisfies the inequality.',
    promptRules: [
      [/linear inequality|reverse/, 'Linear inequality', 'Check whether you divided by a negative number and reversed the sign.', 'Collect x terms on one side. If you divide by a negative number, reverse the inequality sign.'],
      [/modulus/, 'Modulus inequality', 'Check that you solved both cases of the modulus and combined the intervals correctly.', 'Solve the positive and negative cases of the expression inside the modulus, then combine the valid intervals.'],
      [/denominator/, 'Rational inequality', 'Check the critical values where the numerator or denominator is zero and that the denominator cannot be zero.', 'Find where top and bottom are zero, test each region in a sign table, and exclude the value that makes the denominator zero.'],
    ],
  },
  'factor-theorem': {
    label: 'Polynomials and factor theorem',
    focus: 'Check the substitution f(p) = 0 and the signs when dividing or factorising.',
    hint: 'If (x - p) is a factor, substitute x = p and set f(p) = 0. Watch the sign of p.',
  },
  functions: {
    label: 'Functions',
    focus: 'Check the order of composition, the domain, and that you made y the subject for an inverse.',
    hint: 'For an inverse, swap x and y and rearrange. For a composition, put the inner function in first. Check the domain.',
    promptRules: [
      [/inverse/, 'Inverse function', 'Check that you swapped x and y and then made y the subject again.', 'Write y = f(x), swap x and y, rearrange for y, and state any domain restriction.'],
      [/domain|range/, 'Domain and range', 'Check the restriction on x (for example no negative square root or no zero denominator).', 'Start from the domain of the inner function and check the output values it can produce.'],
      [/composite|gf\(x\)|fg\(x\)/, 'Composite function', 'Check that you substituted the inner function into the correct place.', 'Write the outer function with a blank, put the whole inner function in the blank, then expand or simplify.'],
    ],
  },
  transformations: {
    label: 'Graph transformations',
    focus: 'Check whether each change is inside or outside the bracket and the direction of each shift.',
    hint: 'Changes inside the bracket act on x in the opposite direction; changes outside act on y in the usual direction.',
  },
  'partial-fractions': {
    label: 'Partial fractions',
    focus: 'Check the denominators and that the numerator constants satisfy the original fraction.',
    hint: 'Write the correct form, multiply by the common denominator, then compare coefficients or substitute values for x.',
  },
  'straight-lines': {
    label: 'Straight lines',
    focus: 'Check the gradient formula and that you used the same order in the numerator and denominator.',
    hint: 'Use m = (y2 - y1)/(x2 - x1) with the points in the same order, then use y - y1 = m(x - x1).',
    promptRules: [
      [/perpendicular|parallel/, 'Parallel and perpendicular lines', 'Check that perpendicular gradients are negative reciprocals and parallel gradients are equal.', 'For perpendicular lines use m1*m2 = -1. For parallel lines use the same gradient.'],
      [/distance|midpoint/, 'Distance or midpoint', 'Check that you added (or subtracted) the coordinates in the correct formula.', 'Use the distance formula with squared coordinate differences, or average the coordinates for a midpoint.'],
    ],
  },
  circles: {
    label: 'Circles',
    focus: 'Check the centre and radius after completing the square, and the perpendicular radius-tangent property.',
    hint: 'Complete the square in x and y to find the centre and radius. The tangent is perpendicular to the radius at the point.',
    promptRules: [
      [/tangent/, 'Circle tangent', 'Check that the tangent gradient is the negative reciprocal of the radius gradient.', 'Find the radius gradient from the centre to the point, take its negative reciprocal, then use a straight-line equation.'],
      [/intersect|meets|line/, 'Line and circle', 'Check that you substituted the line fully and expanded the bracket correctly.', 'Substitute the line into the circle equation, expand carefully, then solve the quadratic for x and find the matching y-values.'],
    ],
  },
  parametric: {
    label: 'Parametric equations',
    focus: 'Check the process for eliminating t and the domain restrictions.',
    hint: 'Make t the subject of the simpler equation, substitute it into the other equation, then simplify.',
  },
  binomial: {
    label: 'Binomial expansion',
    focus: 'Check the binomial coefficients, the powers of each term, and whether the powers add to n.',
    hint: 'Write the coefficients from Pascal\'s triangle or nCr, then give the correct powers to both terms. Check the signs for a minus inside the bracket.',
    promptRules: [
      [/ascending|validity|range of values|\(1 \+ ax\)/, 'Binomial with rational index', 'Check the expansion formula for a non-integer power and the validity condition |ax| < 1.', 'Use (1 + u)^n = 1 + nu + n(n-1)u^2/2! + ... and state |u| < 1.'],
      [/coefficient/, 'Binomial coefficient', 'Check that you found the correct term and equated the powers of x correctly.', 'Write the general term, pick the r that gives the required power of x, then solve for the unknown coefficient.'],
    ],
  },
  arithmetic: {
    label: 'Arithmetic sequences',
    focus: 'Check the first term, the common difference, and whether you used n or n - 1.',
    hint: 'Write down a and d, use u_n = a + (n-1)d, and use the correct sum formula for the number of terms.',
  },
  geometric: {
    label: 'Geometric sequences',
    focus: 'Check the common ratio, the number of terms, and whether the sum to infinity condition |r| < 1 is satisfied.',
    hint: 'Find a and r first. Use u_n = ar^(n-1), S_n = a(1-r^n)/(1-r), and check |r| < 1 for a sum to infinity.',
  },
  'radians-sectors': {
    label: 'Arcs and sectors',
    focus: 'Check that angles are in radians and that you used the correct arc or sector formula.',
    hint: 'Convert degrees to radians first. Use s = rθ and A = 1/2 r^2 θ (or A = 1/2 r s), and check any triangle or segment part.',
    promptRules: [
      [/segment/, 'Segment area', 'Check that you used sector area minus triangle area and kept exact values in radians.', 'Find the sector area then subtract the triangle area 1/2 r^2 sin θ.'],
      [/perimeter|arc length/, 'Arc length and perimeter', 'Check that you used θ in radians and included any straight sides for a perimeter.', 'Use s = rθ for the arc, then add any radii or chords if the question asks for perimeter.'],
    ],
  },
  'trig-equations': {
    label: 'Trig equations',
    focus: 'Check the principal value, the period, and that you found every solution in the given range.',
    hint: 'Use the symmetry of the trig graph to list all solutions in the range, then solve for x carefully.',
    promptRules: [
      [/sum of all/, 'Sum of trig solutions', 'Check that you found every solution in the range before adding them.', 'List all solutions in ascending order, check none are outside the range, then add them.'],
      [/in terms of \\pi|radians/, 'Trig equation in radians', 'Check that your solutions are in radians and in the required range.', 'Use radians throughout, find all solutions using the period, then adjust for the inner expression.'],
      [/double-angle/, 'Trig equation with double angle', 'Check the double-angle identity and that you kept or rejected factors correctly.', 'Use sin 2x = 2 sin x cos x, factorise, then solve each factor for all values in the range.'],
    ],
  },
  'trig-identities': {
    label: 'Trig identities',
    focus: 'Check which identity connects the two sides and where each sign comes from.',
    hint: 'Start from the left side, use sin^2 + cos^2 = 1 or a double-angle formula, and show every step.',
  },
  'r-form': {
    label: 'R-form',
    focus: 'Check R = sqrt(a^2 + b^2) and that you matched the correct sine or cosine expansion.',
    hint: 'Expand R sin(x + α) or R cos(x - α), match coefficients, then use tan α = b/a (or a/b) with the correct quadrant.',
    promptRules: [
      [/greatest|least|maximum|minimum/, 'Maximum and minimum of R-form', 'Check that max = R + k and min = -R + k from the rewritten form.', 'Write the expression as R sin(x + α) + k; then max = R + k and min = -R + k.'],
      [/two distinct solutions|values of \$k/, 'R-form range condition', 'Check that the horizontal line k lies strictly between -R and R for two solutions.', 'Find R first. The equation R sin(...) = k has two solutions when -R < k < R.'],
    ],
  },
  logarithms: {
    label: 'Logarithms',
    focus: 'Check which log law applies, the base, and whether any solution makes a logarithm undefined.',
    hint: 'Use log x + log y = log(xy) and log x - log y = log(x/y), check the base, and reject values that make the argument zero or negative.',
    promptRules: [
      [/quadratic in/, 'Hidden quadratic with powers', 'Check the substitution y = a^x and that both positive values of y are used.', 'Let y = a^x, solve the quadratic, reject y <= 0, then take logs to find x.'],
      [/inequality/, 'Log inequality', 'Check the domain restriction and whether the log inequality direction is preserved.', 'State the domain first, combine the logs, rewrite without logs, then keep only values in the domain.'],
    ],
  },
  'exp-modelling': {
    label: 'Exponential modelling',
    focus: 'Check the initial value, the growth or decay constant, and that you took logs correctly.',
    hint: 'Use the model y = Ae^(kt). Substitute the given points to find k, take ln of both sides carefully, and check the units of time.',
    promptRules: [
      [/double/, 'Doubling time', 'Check that you solved e^(kt) = 2 and used ln 2 correctly.', 'Set the model equal to twice the starting value, then solve e^(kt) = 2 using kt = ln 2.'],
      [/continuous|invest/, 'Compound interest with e', 'Check that you used e^(rt), kept the rate as a decimal, and used the correct time.', 'Use V = P e^(rt) with r as a decimal; for doubling solve e^(rt) = 2.'],
    ],
  },
  'diff-essentials': {
    label: 'Standard derivatives',
    focus: 'Check the standard derivative and the inner derivative if there is a linear argument.',
    hint: 'Recall the standard derivative, then apply the chain rule to any inner function.',
  },
  'tangents-normals': {
    label: 'Tangents and normals',
    focus: 'Check the gradient at the point and that the normal gradient is the negative reciprocal.',
    hint: 'Differentiate and substitute the x-value to get the tangent gradient. Use -1/m for the normal, then a straight-line equation.',
  },
  'stationary-points': {
    label: 'Stationary points',
    focus: 'Check that you solved dy/dx = 0 and classified each point correctly.',
    hint: 'Set dy/dx = 0, solve for x and find y. Use d^2y/dx^2 or a sign check to decide maximum or minimum.',
  },
  optimisation: {
    label: 'Optimisation',
    focus: 'Check that the quantity is written in terms of one variable before differentiating.',
    hint: 'Use the constraint to eliminate one variable, write the quantity to optimise in one variable, then set its derivative to zero.',
  },
  'rates-of-change': {
    label: 'Rates of change',
    focus: 'Check the chain-rule relationship between the rates and the sign of any decreasing quantity.',
    hint: 'Write dQ/dt = dQ/dx × dx/dt with all rates shown, then substitute with the correct units and signs.',
  },
  'diff-single-rule': {
    label: 'Differentiation rules',
    focus: 'Check whether you need the chain, product or quotient rule and apply all parts of it.',
    hint: 'Write u and v where needed. Use the chain rule for inner functions, u\'v + uv\' for products and (u\'v - uv\')/v^2 for quotients.',
  },
  'diff-combined-rules': {
    label: 'Combined differentiation rules',
    focus: 'Check each part of the combined rule and that no inner derivative or factor is missing.',
    hint: 'Split the expression into clear factors or a top and bottom, apply the outer rule, then apply the chain rule inside each part.',
  },
  'diff-inverse-trig': {
    label: 'Inverse trig derivatives',
    focus: 'Check the standard inverse trig derivative, its sign, and the inner derivative.',
    hint: 'Use the standard arcsin, arccos or arctan derivative, then multiply by the derivative of the inner function.',
  },
  'parametric-calculus': {
    label: 'Parametric differentiation',
    focus: 'Check that you divided dy/dt by dx/dt and evaluated t at the required point.',
    hint: 'Differentiate x and y with respect to t, then use dy/dx = (dy/dt)/(dx/dt).',
  },
  'diff-implicit': {
    label: 'Implicit differentiation',
    focus: 'Check that every derivative of a y-term is multiplied by dy/dx and that you collected dy/dx terms.',
    hint: 'Differentiate every term with respect to x. For a y-term multiply by dy/dx, then collect dy/dx on one side.',
  },
  'indefinite-integrals': {
    label: 'Indefinite integrals',
    focus: 'Check that you increased the power, divided by the new power, and added + C.',
    hint: 'Rewrite each term as a power, integrate term by term, then add + C.',
  },
  'definite-area': {
    label: 'Definite integrals and area',
    focus: 'Check the limits, the order of substitution, and whether an area below the axis should be positive.',
    hint: 'Integrate first, substitute the upper limit minus the lower limit, and check the sign of any area below the axis.',
  },
  'volumes-revolution': {
    label: 'Volumes of revolution',
    focus: 'Check that you squared y, included the factor pi, and used the correct limits.',
    hint: 'Use V = pi ∫ y^2 dx, square the function before integrating, then substitute the limits.',
  },
  'integration-substitution': {
    label: 'Integration by substitution',
    focus: 'Check the substitution u, du, and that every x and limit was changed.',
    hint: 'Let u be the inner function, find du/dx, replace every x and dx, and change the limits for a definite integral.',
  },
  'integration-parts': {
    label: 'Integration by parts',
    focus: 'Check the choice of u and dv/dx and the signs in uv - ∫v du.',
    hint: 'Choose u to simplify when differentiated, choose dv/dx to integrate, then use uv - ∫v du/dx dx.',
  },
  'integration-partial-fractions': {
    label: 'Integrating partial fractions',
    focus: 'Check the partial-fraction constants and that each integral gives a log with the correct coefficient.',
    hint: 'Split into partial fractions first, then integrate each term as a logarithm with the correct factor and + C.',
  },
  'differential-equations': {
    label: 'Differential equations',
    focus: 'Check that variables are separated correctly and the constant of integration is included.',
    hint: 'Move all y terms to one side and all x terms to the other, integrate both sides, then include + C and use any initial condition.',
  },
  'numerical-methods': {
    label: 'Numerical methods',
    focus: 'Check the iteration formula, the rounding, and the sign change for a root.',
    hint: 'Substitute carefully into the iteration formula, keep full accuracy in each step, and round only at the end.',
  },
  trapezium: {
    label: 'Trapezium rule',
    focus: 'Check the interval width h and that only the middle y-values are doubled.',
    hint: 'Use h/2 [first + last + 2(sum of middle y-values)] with h = (b - a)/n.',
  },
  'vectors-3d': {
    label: '3D vectors',
    focus: 'Check all three components and the correct vector formula.',
    hint: 'Use all x, y and z components in the magnitude, dot product and vector line equation. Check signs.',
  },
  vectors: {
    label: 'Vectors',
    focus: 'Check the component order, signs and whether the question needs magnitude, dot product or direction.',
    hint: 'Write each vector in component form, then use magnitude or dot product carefully with the correct signs.',
  },
  'sampling-methods': {
    label: 'Sampling methods',
    focus: 'Check that the method matches the description and that any reason links to the method.',
    hint: 'Name the method by its defining feature, then give a reason that mentions bias, randomness or representativeness.',
  },
  histograms: {
    label: 'Histograms',
    focus: 'Check frequency density = frequency / class width and use class midpoints for the mean.',
    hint: 'Frequency density is frequency divided by class width. For grouped data use the midpoint of each class, and use linear interpolation for the median.',
  },
  'large-data-set': {
    label: 'Large data set',
    focus: 'Check the data set facts, units, and that missing or cleaned values are excluded.',
    hint: 'Recall the May to October months and the eight locations. Clean entries such as tr and n/a before using formulas.',
  },
  'boxplots-outliers': {
    label: 'Box plots and outliers',
    focus: 'Check the quartiles, the IQR, and the 1.5 × IQR fences.',
    hint: 'Find Q1, Q3 and IQR first. Outliers are below Q1 - 1.5 IQR or above Q3 + 1.5 IQR.',
  },
  'regression-correlation': {
    label: 'Regression and correlation',
    focus: 'Check the regression gradient, the intercept, and that x is the explanatory variable.',
    hint: 'Use b = Sxy/Sxx, then y - ybar = b(x - xbar). The line predicts y from x only.',
  },
  'data-summary': {
    label: 'Mean, median and spread',
    focus: 'Check whether you need mean, median, quartiles, variance or standard deviation.',
    hint: 'Order the data first. For standard deviation use the correct formula and take the square root only at the end.',
    promptRules: [
      [/frequency table|coffees|grouped/, 'Grouped mean and standard deviation', 'Check that you used class midpoints or values with frequencies and divided by the total frequency.', 'Use Σfx / Σf for the mean and Σfx^2 / Σf - mean^2 inside the square root for standard deviation.'],
      [/combined|removed|removing/, 'Combined or changed data', 'Check that you adjusted the totals and the number of values before recalculating.', 'Update Σx and n (and Σx^2 if needed) for the removed or added group, then use the summary formulas.'],
      [/coded/, 'Coded data', 'Check that you converted back using x = dy + c and scaled the standard deviation by d.', 'For y = (x - c)/d, mean x = d mean y + c and standard deviation x = |d| standard deviation y.'],
    ],
  },
  'probability-rules': {
    label: 'Probability rules',
    focus: 'Check whether events overlap or are independent and whether you used the complement.',
    hint: 'Use P(A ∪ B) = P(A) + P(B) - P(A ∩ B). Check independence with P(A ∩ B) = P(A)P(B).',
  },
  'conditional-probability': {
    label: 'Conditional probability and trees',
    focus: 'Check the condition and whether you multiply along branches and divide by the correct total.',
    hint: 'Multiply along branches of a tree. Use P(A|B) = P(A ∩ B)/P(B), so divide by the condition probability.',
  },
  'discrete-random-variables': {
    label: 'Discrete random variables',
    focus: 'Check the probability distribution, E(X) and Var(X) = E(X^2) - [E(X)]^2.',
    hint: 'Check probabilities sum to 1. Use E(X) = ΣxP, E(X^2) = Σx^2P, then Var(X) = E(X^2) - [E(X)]^2.',
  },
  'binomial-distribution': {
    label: 'Binomial distribution',
    focus: 'Check n, p, and whether the question asks for a probability, cumulative probability or the complement.',
    hint: 'Write X ~ B(n, p) first. Use the binomial formula or tables, and use 1 - P(...) for "at least" when easier.',
  },
  'normal-distribution': {
    label: 'Normal distribution',
    focus: 'Check standardisation z = (x - μ)/σ and the direction of the inequality.',
    hint: 'Sketch the normal curve and shade the required area. Standardise with z = (x - μ)/σ, then use the table or calculator carefully.',
  },
  'correlation-hypothesis': {
    label: 'Correlation hypothesis test',
    focus: 'Check the hypotheses, the critical value and whether you reject H0 correctly.',
    hint: 'State H0 and H1, compare |r| with the critical value, then write the conclusion in context.',
  },
  'hypothesis-testing': {
    label: 'Hypothesis testing',
    focus: 'Check the hypotheses, the critical region or p-value, and the conclusion in context.',
    hint: 'State H0 and H1, find the critical region or p-value, compare with the significance level region, then write the conclusion in the context of the question.',
  },
  'distance-time-graphs': {
    label: 'Distance-time graphs',
    focus: 'Check whether the gradient gives velocity and whether displacement and distance travelled are different.',
    hint: 'Gradient of displacement-time gives velocity. Gradient of velocity-time gives acceleration; area under velocity-time gives displacement.',
  },
  suvat: {
    label: 'SUVAT equations',
    focus: 'Check the sign convention and that you chose an equation with only one unknown.',
    hint: 'List s, u, v, a and t. Choose one positive direction, keep the signs consistent, then use the SUVAT equation with one unknown.',
    promptRules: [
      [/two cars|two objects|same time/, 'SUVAT with two objects', 'Check that you set up a separate equation for each object and linked them with the same time or meeting point.', 'Write SUVAT for each object with the same positive direction, then equate the link (time or position).'],
      [/vertical|upwards|height|maximum/, 'Vertical motion', 'Check the direction of positive motion and whether a is +g or -g.', 'Choose up or down as positive at the start. Then g has the matching sign, and at the highest point v = 0.'],
    ],
  },
  'kinematics-calculus': {
    label: 'Variable acceleration',
    focus: 'Check whether you differentiated or integrated and whether you included the constant.',
    hint: 'Differentiate displacement to get velocity and again for acceleration. Integrate to go back the other way and use initial conditions for the constant.',
  },
  'vertical-motion': {
    label: 'Vertical motion',
    focus: 'Check the sign of g, the positive direction and the velocity at the highest point.',
    hint: 'Take one direction as positive and use a = -g if upwards is positive. At the highest point v = 0.',
  },
  projectiles: {
    label: 'Projectiles',
    focus: 'Check that horizontal and vertical motions are separate and that time t is shared.',
    hint: 'Resolve initial velocity into u cos θ horizontally and u sin θ vertically. Horizontal acceleration is 0; vertical acceleration is -g.',
  },
  'newton-laws': {
    label: "Newton's second law",
    focus: 'Check the force diagram, the resolved forces and the direction of positive motion.',
    hint: 'Draw all forces, choose the direction of motion as positive, resolve forces, then use F = ma.',
    promptRules: [
      [/lift|elevator|scale/, 'Forces in a lift', 'Check the normal reaction and whether acceleration is up or down.', 'Use R - mg = ma for upwards positive, or mg - R = ma for downwards positive.'],
      [/connected|pulley|string/, 'Connected particles', 'Check that the acceleration is the same for particles joined by a taut string and the tension acts on both.', 'Write F = ma for each particle separately, then solve the simultaneous equations.'],
    ],
  },
  'inclined-planes': {
    label: 'Inclined planes',
    focus: 'Check the resolution of weight: mg sin θ along the plane and mg cos θ perpendicular to it.',
    hint: 'Draw the plane and resolve weight. Along the plane use mg sin θ; perpendicular to the plane use mg cos θ.',
  },
  'work-energy-power': {
    label: 'Work, energy and power',
    focus: 'Check which energy change is involved and whether work is force times distance along the force.',
    hint: 'Use W = Fs along the direction of the force, KE = 1/2 mv^2, PE = mgh and P = W/t = Fv.',
  },
  'connected-particles': {
    label: 'Connected particles',
    focus: 'Check that both particles have the same acceleration and that tension is internal to the system.',
    hint: 'Write an equation of motion for each particle, with the same acceleration and the same tension, then solve simultaneously.',
  },
  'momentum-impulse': {
    label: 'Momentum and impulse',
    focus: 'Check the direction signs for velocities and that momentum is conserved in a collision.',
    hint: 'Choose a positive direction. Use m1u1 + m2u2 = m1v1 + m2v2 and I = Ft = mv - mu with consistent signs.',
  },
  friction: {
    label: 'Friction',
    focus: 'Check the normal reaction first and use F = μR only at limiting equilibrium.',
    hint: 'Find R by resolving perpendicular to the surface. Use limiting friction F = μR only when the question says limiting or on the point of moving.',
  },
  moments: {
    label: 'Moments',
    focus: 'Check the perpendicular distance from the pivot and that clockwise moments equal anticlockwise moments.',
    hint: 'Choose a pivot to remove an unknown force, multiply each force by its perpendicular distance, then equate clockwise and anticlockwise moments.',
  },
};

MC.TopicMistakePacks = PACKS;

// resolve the best pack for a question, including prompt-based refinement
MC.topicPackFor = function (q) {
  if (!q) return null;
  const base = PACKS[q.topicId];
  if (!base) return null;
  const prompt = String(q.prompt || '');
  const out = {
    topicId: q.topicId,
    label: base.label,
    focus: base.focus,
    hint: base.hint,
  };
  if (Array.isArray(base.promptRules)) {
    for (const rule of base.promptRules) {
      if (rule[0] && rule[0].test(prompt)) {
        out.label = rule[1];
        out.focus = rule[2];
        out.hint = rule[3];
        break;
      }
    }
  }
  return out;
};

})(typeof window !== 'undefined' ? window : globalThis);
