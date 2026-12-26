/* The map of linear algebra, calculus, probability and statistics. Same rules as stops.js: ids are part of saved progress and never change. track 'ma' puts these lines into the mathematics section, and part names the piece of mathematics a line belongs to. */
(function (root) {
'use strict';
const api = root.STOPS ? { LINES: root.LINES, STOPS: root.STOPS } : require('./stops-dm.js'), { LINES, STOPS } = api, A = 'Linear algebra', B = 'Calculus', C = 'Probability and statistics';
if (!LINES.some(l => l.id === 'lmat')) LINES.push(
  { id: 'lmat', track: 'ma', part: A, name: 'Matrices', c: 'blue', sub: 'Tables of numbers that you can add, multiply and undo.', stops: ['mats', 'det', 'inv'] },
  { id: 'leq', track: 'ma', part: A, name: 'Systems of equations', c: 'green', sub: 'Many equations at once, and what a matrix does to a vector.', stops: ['rank', 'lineq', 'eig', 'lu'] },
  { id: 'cfun', track: 'ma', part: B, name: 'Limits and slopes', c: 'red', sub: 'What a curve comes near to, and how steep it is.', stops: ['curve', 'limit', 'cont', 'deriv'] },
  { id: 'cuse', track: 'ma', part: B, name: 'Peaks and areas', c: 'gold', sub: 'The highest point, and the area under a curve.', stops: ['maxim', 'mvt', 'integ'] },
  { id: 'pbas', track: 'ma', part: C, name: 'Chance', c: 'plum', sub: 'What you know changes what you expect.', stops: ['cond', 'bayes', 'rv', 'spread'] },
  { id: 'pdist', track: 'ma', part: C, name: 'Distributions', c: 'teal', sub: 'Five patterns that chance follows again and again.', stops: ['bino', 'pois', 'cuni', 'cexp', 'norm'] });
Object.assign(STOPS, {
/* ---- matrices ---- */
  mats: { n: 'Matrices', full: 'Matrices and their products', sec: 75, need: [], play: 'Tap a place in the product and see which row and which column make it.', r: [
    ['Rows first, then columns', 'A 2 × 3 matrix has 2 rows and 3 columns. a<sub>23</sub> stands in row 2, column 3.'],
    ['Row times column', 'Entry (i, j) of AB = row i of A times column j of B, multiplied place by place and added.'],
    ['The inner sizes must agree', '(m × <b>n</b>) times (<b>n</b> × p) gives m × p.'],
    ['The order counts', 'AB and BA are usually different. Never swap them.'],
    ['Transpose turns the order round', '(AB)<sup>T</sup> = B<sup>T</sup>A<sup>T</sup>.'],
    ['Symmetric and skew-symmetric', 'A<sup>T</sup> = A is a mirror image at the diagonal. A<sup>T</sup> = −A has only zeros on the diagonal.']] },
  det: { n: 'Determinant', full: 'Determinants', sec: 90, need: ['mats'], play: 'Move the corners of a parallelogram. Its area is the determinant.', r: [
    ['Two by two', 'Main diagonal minus the other one: ad − bc.'],
    ['Triangle: multiply the diagonal', 'If all entries below (or above) the diagonal are 0.'],
    ['Three row steps', 'Swap two rows: the sign changes. Multiply a row by k: det times k. Add a multiple of another row: nothing changes.'],
    ['det(kA) = k<sup>n</sup> det(A)', 'All n rows are multiplied, so k comes out n times.'],
    ['Products are easy, sums are not', 'det(AB) = det(A) det(B). For A + B there is no rule.'],
    ['det = 0 means singular', 'The rows are dependent, there is no inverse.']] },
  inv: { n: 'Inverse', full: 'The inverse of a matrix', sec: 90, need: ['det'], play: 'Send a shape through A and bring it back with the inverse.', r: [
    ['The inverse undoes A', 'A<sup>−1</sup>A = AA<sup>−1</sup> = I.'],
    ['It exists only for det ≠ 0', 'And only for square matrices.'],
    ['Two by two in one step', 'Swap a and d, change the signs of b and c, divide by the determinant.'],
    ['The order turns round', '(AB)<sup>−1</sup> = B<sup>−1</sup>A<sup>−1</sup>.'],
    ['Solve on the right side', 'AX = B gives X = A<sup>−1</sup>B. XA = B gives X = BA<sup>−1</sup>.'],
    ['Inverse from an equation', 'A<sup>2</sup> − 5A + 2I = 0: bring I alone to one side and take out A.']] },
/* ---- systems of equations ---- */
  rank: { n: 'Rank', full: 'Rank and independent vectors', sec: 90, need: ['mats', 'det'], play: 'Do the row steps yourself and watch the staircase appear.', r: [
    ['Rank = number of steps', 'Bring the matrix into staircase form and count the rows that are not all 0.'],
    ['Rows and columns agree', 'The rank is never larger than the smaller side.'],
    ['Dependent = one is a mix of the others', 'For two vectors: one is a multiple of the other.'],
    ['Square matrix: use det', 'det ≠ 0 means full rank n.'],
    ['Rank + nullity = number of columns', 'The nullity counts the free unknowns of Ax = 0.'],
    ['Products cannot gain rank', 'rank(AB) ≤ rank(A) and ≤ rank(B).']] },
  lineq: { n: 'Equations', full: 'Systems of linear equations', sec: 100, need: ['rank'], play: 'Turn and move two lines. They meet once, never, or everywhere.', r: [
    ['None, one, or infinitely many', 'Other numbers of solutions are not possible.'],
    ['Compare two ranks', 'rank(A) &lt; rank(A | b): no solution. Equal: at least one.'],
    ['Equal ranks and = number of unknowns', 'Exactly one solution. Smaller: infinitely many.'],
    ['0 = 5 or 0 = 0', 'A last row 0 = 5 kills the system. A row 0 = 0 only gives you freedom.'],
    ['Ax = 0 always has x = 0', 'The question is whether there are more.'],
    ['Square and det ≠ 0', 'One solution, whatever stands on the right.']] },
  eig: { n: 'Eigenvalues', full: 'Eigenvalues and eigenvectors', sec: 110, need: ['lineq', 'inv'], play: 'Turn an arrow until the matrix no longer bends it.', r: [
    ['Av = λv', 'The matrix only stretches v by the factor λ. v must not be 0.'],
    ['det(A − λI) = 0', 'Its solutions are the eigenvalues.'],
    ['Sum = trace, product = det', 'For 2 × 2: λ<sup>2</sup> − trace · λ + det = 0.'],
    ['Triangle: read the diagonal', 'The eigenvalues stand there.'],
    ['Do the same to λ', 'A<sup>2</sup> has λ<sup>2</sup>, A<sup>−1</sup> has 1/λ, A + 3I has λ + 3.'],
    ['Symmetric means real', 'And eigenvectors of different eigenvalues are at right angles.']] },
  lu: { n: 'LU', full: 'LU decomposition', sec: 110, need: ['lineq'], play: 'Walk through the elimination and see how L collects the multipliers.', r: [
    ['L remembers, U is left over', 'U is the staircase after elimination. L holds the multipliers.'],
    ['Where the multiplier goes', 'Row 3 minus 4 times row 1: l<sub>31</sub> = 4. The sign is the one after “minus”.'],
    ['det(A) = product of the diagonal of U', 'if L has 1s on its diagonal.'],
    ['Two easy systems', 'Solve Ly = b from the top, then Ux = y from the bottom.'],
    ['A zero pivot stops it', 'Then rows must be swapped first: PA = LU.'],
    ['Check the convention', 'Doolittle: 1s in L. Crout: 1s in U. Cholesky: A = CC<sup>T</sup> for symmetric A.']] },
/* ---- limits and slopes ---- */
  curve: { n: 'Functions', full: 'Functions and their graphs', sec: 60, need: [], play: 'Move, stretch and flip a curve and watch its formula.', r: [
    ['A function is a machine', 'One x goes in, exactly one f(x) comes out.'],
    ['Put brackets around x', 'f(−3) for −x<sup>2</sup>: −(−3)<sup>2</sup> = −9.'],
    ['Outside moves up, inside moves against you', 'f(x) + 2 goes up 2. f(x + 2) goes <b>left</b> 2.'],
    ['Inside out', 'g(f(x)): first f, then g.'],
    ['log asks for the exponent', 'log<sub>2</sub> 8 = 3, because 2<sup>3</sup> = 8. Products become sums.'],
    ['Sum and product of the two solutions', 'ax<sup>2</sup> + bx + c = 0: sum −b/a, product c/a.']] },
  limit: { n: 'Limits', full: 'Limits', sec: 90, need: ['curve'], play: 'Walk towards the critical place from both sides and read the values.', r: [
    ['Put it in first', 'If a normal number comes out, that is the limit.'],
    ['0 ÷ 0 means: work', 'Cut the common factor, or use L’Hôpital.'],
    ['L’Hôpital', 'For 0 ÷ 0 or ∞ ÷ ∞: derivative of the top ÷ derivative of the bottom.'],
    ['For x → ∞ the strongest term wins', 'ln x &lt; powers of x &lt; e<sup>x</sup>.'],
    ['Three to know for x → 0', 'sin x ÷ x → 1, (e<sup>x</sup> − 1) ÷ x → 1, (1 + kx)<sup>1/x</sup> → e<sup>k</sup>.'],
    ['Left and right must agree', 'If they differ, there is no limit.']] },
  cont: { n: 'No jumps', full: 'Continuous and differentiable', sec: 90, need: ['limit'], play: 'Join two pieces of a curve: first without a jump, then without a corner.', r: [
    ['Continuous: three numbers agree', 'Left limit, right limit and f(a).'],
    ['Differentiable: also no corner', 'The slopes from the left and from the right agree.'],
    ['Smooth gives unbroken', 'Differentiable means continuous. Not the other way round.'],
    ['Two pieces, two equations', 'Equal values give one equation, equal slopes the other.'],
    ['|x| has a corner at 0', 'In general |g(x)| has one where g crosses 0 with a slope.'],
    ['No jump, no secret', 'A continuous function that goes from − to + is 0 somewhere.']] },
  deriv: { n: 'Slopes', full: 'Derivatives', sec: 75, need: ['limit'], play: 'Bring two points of a curve together and watch the line become a tangent.', r: [
    ['Slope of the curve', 'f′(a) is the slope of the line that touches the curve at a.'],
    ['Powers', 'x<sup>n</sup> becomes n x<sup>n − 1</sup>.'],
    ['Product', '(fg)′ = f′g + fg′.'],
    ['Quotient', '(f/g)′ = (f′g − fg′) ÷ g<sup>2</sup>.'],
    ['Chain', 'Outer derivative times inner derivative.'],
    ['Four that you know by heart', 'e<sup>x</sup> → e<sup>x</sup>, ln x → 1/x, sin x → cos x, cos x → −sin x.']] },
/* ---- peaks and areas ---- */
  maxim: { n: 'Peaks', full: 'Maxima and minima', sec: 100, need: ['deriv'], play: 'Slide along a curve and watch the slope change its sign at the peaks.', r: [
    ['First f′(x) = 0', 'These places are only candidates.'],
    ['Then look at the sign', 'f′ from + to −: maximum. From − to +: minimum. No change: neither.'],
    ['Or use f″', 'f″ &lt; 0: maximum. f″ &gt; 0: minimum. f″ = 0: it says nothing.'],
    ['Closed interval', 'Compare the values at the candidates <b>and</b> at both ends.'],
    ['Corners count too', '|x| has a minimum at 0 without a slope.'],
    ['Inflection point', 'f″ changes its sign there.']] },
  mvt: { n: 'Mean value', full: 'The mean value theorem', sec: 100, need: ['cont', 'maxim'], play: 'Choose two points of a curve and find the place with the same slope.', r: [
    ['Average slope is reached', 'f′(c) = (f(b) − f(a)) ÷ (b − a) for some c between a and b.'],
    ['Check the two conditions', 'Continuous on [a, b], differentiable between.'],
    ['Rolle', 'Equal values at both ends: somewhere the slope is 0.'],
    ['Limits for the slope are limits for the growth', 'm ≤ f′ ≤ M gives m(b − a) ≤ f(b) − f(a) ≤ M(b − a).'],
    ['Count solutions', 'Between two zeros of f lies a zero of f′. Changes of sign give you zeros of f.'],
    ['Mean value of a function', 'Area ÷ width.']] },
  integ: { n: 'Areas', full: 'Integrals', sec: 100, need: ['deriv'], play: 'Fill the area under a curve with thin strips and make them thinner.', r: [
    ['Backwards derivative', 'x<sup>n</sup> becomes x<sup>n + 1</sup> ÷ (n + 1), and 1/x becomes ln |x|.'],
    ['Top minus bottom', 'Integral from a to b = F(b) − F(a).'],
    ['Below the axis counts minus', 'For a real area split at the zeros.'],
    ['Substitution', 'Name the inside u. Change dx <b>and</b> the limits.'],
    ['By parts', '∫ u v′ = uv − ∫ u′ v. Take ln x or x as u.'],
    ['Look for symmetry', 'Odd function from −a to a: 0. And x may be replaced by a + b − x.']] },
/* ---- chance ---- */
  cond: { n: 'If you know', full: 'Conditional probability and independence', sec: 75, need: ['prob'], play: 'Colour a square of 36 dice throws and see what is left when you know something.', r: [
    ['The world shrinks', 'P(A | B) = P(A and B) ÷ P(B). Only the cases in B still count.'],
    ['Along the path: multiply', 'P(A and B) = P(B) × P(A | B).'],
    ['Independent', 'P(A and B) = P(A) × P(B). Knowing one changes nothing for the other.'],
    ['At least one', '= 1 − none.'],
    ['Either or', 'P(A or B) = P(A) + P(B) − P(A and B).'],
    ['Cannot happen together ≠ independent', 'If one happens, the other is out. That is strong dependence.']] },
  bayes: { n: 'Causes', full: 'Total probability and Bayes’ rule', sec: 100, need: ['cond'], play: 'Test 1000 people and see who is behind a positive test.', r: [
    ['Imagine 1000 people', 'Whole numbers are easier than fractions of fractions.'],
    ['Total: add all paths', 'P(E) = sum of P(cause) × P(E | cause).'],
    ['Bayes: one path ÷ all paths', 'P(cause | E) = its path ÷ the sum.'],
    ['Do not forget how rare it is', 'A rare illness with a good test still gives many false alarms.'],
    ['Do not turn it round', 'P(positive | ill) is not P(ill | positive).'],
    ['Seen twice', 'Independent results: use each one along the path, so its chance squared.']] },
  rv: { n: 'On average', full: 'Random variables, mean and variance', sec: 90, need: ['cond', 'integ'], play: 'Move the weights on a beam. The beam balances at the mean.', r: [
    ['All probabilities give 1', 'For a density: the whole area is 1.'],
    ['Mean', 'E(X) = sum of value × probability.'],
    ['Variance', 'E(X<sup>2</sup>) − (E(X))<sup>2</sup>. Never below 0.'],
    ['Means always add', 'E(X + Y) = E(X) + E(Y), even if X and Y depend on each other.'],
    ['Var(aX + b) = a<sup>2</sup> Var(X)', 'Moving changes nothing. A factor comes out squared.'],
    ['Count with 0 and 1', 'Mean of a number of hits = sum of the single chances.']] },
  spread: { n: 'Data', full: 'Mean, median, mode and standard deviation', sec: 60, need: ['rv'], play: 'Move the points of a small list and see which middle follows.', r: [
    ['Mean', 'Sum ÷ how many. Sum = mean × how many.'],
    ['Median', 'Sort first, then take the middle. Two in the middle: their mean.'],
    ['Mode', 'The value that comes most often. There can be several.'],
    ['Variance', 'Mean of the squares − square of the mean. Its root is the standard deviation.'],
    ['Add b: only the middle moves', 'Times a: mean × a, deviation × |a|, variance × a<sup>2</sup>.'],
    ['Two groups', 'Add the sums, not the means.']] },
/* ---- distributions ---- */
  bino: { n: 'Successes', full: 'Bernoulli and binomial distribution', sec: 90, need: ['rv', 'perm'], play: 'Choose how often you try and how good you are, and see the likely results.', r: [
    ['When is it binomial?', 'Fixed number of tries, same chance each time, independent.'],
    ['Exactly k', 'C(n, k) p<sup>k</sup> (1 − p)<sup>n − k</sup>.'],
    ['At least one', '1 − (1 − p)<sup>n</sup>.'],
    ['Mean np, variance np(1 − p)', 'Variance ÷ mean = 1 − p gives p back.'],
    ['Until the first success', 'P(try k) = (1 − p)<sup>k − 1</sup> p. Mean 1/p.'],
    ['Without putting back it is not binomial', 'The chance changes from draw to draw.']] },
  pois: { n: 'Events', full: 'Poisson distribution', sec: 90, need: ['bino', 'limit'], play: 'Choose how many calls come on average and see how the number varies.', r: [
    ['Counts events in a time', 'P(X = k) = e<sup>−λ</sup> λ<sup>k</sup> ÷ k!'],
    ['First fit λ to the time', '6 in an hour are 3 in half an hour.'],
    ['Mean = variance = λ', 'The standard deviation is √λ.'],
    ['None at all', 'P(X = 0) = e<sup>−λ</sup>.'],
    ['From one to the next', 'P(k) = P(k − 1) × λ ÷ k.'],
    ['Sums and rare cases', 'Independent: the λ add up. Many tries with a small p: λ = np.']] },
  cuni: { n: 'Evenly spread', full: 'Uniform distribution', sec: 75, need: ['rv', 'integ'], play: 'Choose a stretch on a line, or a strip in a square, and read the chance.', r: [
    ['Chance = length ÷ length', 'Good part ÷ whole interval.'],
    ['Density 1/(b − a)', 'So that the whole area is 1.'],
    ['Mean and variance', 'Mean (a + b)/2, variance (b − a)<sup>2</sup>/12.'],
    ['Two variables: area ÷ area', 'Draw the square and colour the good part.'],
    ['With a condition it stays uniform', 'Only the interval gets shorter.'],
    ['Largest of n on [0, 1]', 'Mean n/(n + 1). The smallest: 1/(n + 1).']] },
  cexp: { n: 'Waiting times', full: 'Exponential distribution', sec: 90, need: ['cuni', 'pois'], play: 'Move the time and see how the chance to wait longer melts away.', r: [
    ['Longer than t', 'P(X &gt; t) = e<sup>−λt</sup>. Start every question here.'],
    ['Mean 1/λ, variance 1/λ<sup>2</sup>', 'Mean 5 minutes means λ = 1/5 per minute.'],
    ['No memory', 'P(X &gt; s + t | X &gt; s) = P(X &gt; t).'],
    ['The first of two', 'The rates add up: λ + μ.'],
    ['Who is first?', 'X before Y with λ ÷ (λ + μ).'],
    ['Twin of Poisson', 'Number of events: Poisson. Time between them: exponential.']] },
  norm: { n: 'The bell', full: 'Normal distribution', sec: 90, need: ['spread', 'cuni'], play: 'Move the bell and its width and read the shaded part.', r: [
    ['Turn x into z', 'z = (x − mean) ÷ standard deviation.'],
    ['68, 95, 99.7', 'So many percent lie within 1, 2, 3 standard deviations.'],
    ['Mirror', 'Φ(−z) = 1 − Φ(z). And P(Z &gt; z) = 1 − Φ(z).'],
    ['Between two values', 'Φ(right) − Φ(left).'],
    ['Variances add, deviations do not', 'Independent X ± Y: σ<sup>2</sup> = σ<sub>X</sub><sup>2</sup> + σ<sub>Y</sub><sup>2</sup>. Also for minus.'],
    ['Mean of n values', 'Its deviation is σ ÷ √n.']] },
});
if (typeof module !== 'undefined' && module) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
