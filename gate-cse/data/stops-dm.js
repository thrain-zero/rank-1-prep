/* The map of the mathematics part. Same rules as stops.js: ids are part of saved progress and never change. track 'ma' keeps these lines apart from the others, and part names the piece of mathematics a line belongs to. */
(function (root) {
'use strict';
const api = root.STOPS ? { LINES: root.LINES, STOPS: root.STOPS } : require('./stops-ga.js'), { LINES, STOPS } = api, D = 'Discrete mathematics';
if (!LINES.some(l => l.id === 'dlog')) LINES.push(
  { id: 'dlog', track: 'ma', part: D, name: 'Logic', c: 'red', sub: 'And, or, if, for all, there is.', stops: ['prop', 'equiv', 'infer', 'pred', 'quant'] },
  { id: 'dset', track: 'ma', part: D, name: 'Sets and relations', c: 'blue', sub: 'Collections, functions, and who is related to whom.', stops: ['sets', 'maps', 'rel', 'eqv', 'poset', 'latt'] },
  { id: 'dalg', track: 'ma', part: D, name: 'Groups', c: 'green', sub: 'One operation and its rules.', stops: ['alg', 'group', 'sub'] },
  { id: 'dcnt', track: 'ma', part: D, name: 'Counting', c: 'gold', sub: 'How many ways are there?', stops: ['perm', 'dist', 'incl', 'pigeon', 'binom'] },
  { id: 'drec', track: 'ma', part: D, name: 'Recurrences', c: 'plum', sub: 'Each number from the ones before it.', stops: ['recur', 'solve', 'genf'] },
  { id: 'dgra', track: 'ma', part: D, name: 'Graph basics', c: 'teal', sub: 'Points, lines, and what holds together.', stops: ['deg', 'iso', 'conn', 'span'] },
  { id: 'dtour', track: 'ma', part: D, name: 'Tours and colours', c: 'red', sub: 'Round trips, maps, colours, pairs.', stops: ['euler', 'planar', 'color', 'match'] });
Object.assign(STOPS, {
/* ---- logic ---- */
  prop: { n: 'Statements', full: 'Statements and truth tables', sec: 60, need: [], play: 'Choose two statements and switch them on and off. See what and, or, if and exactly-if make of them.', r: [
    ['∧ needs both, ∨ needs one', '“Or” in mathematics also allows both. Only ⊕ means “one, but not both”.'],
    ['If p then q breaks in one case only', 'p true and q false. In every other row p → q is true.'],
    ['False in front, true as a whole', 'If p is false, p → q is true, whatever q says.'],
    ['Only if points forward', '“p if q” is q → p. “p <b>only if</b> q” is p → q.'],
    ['Unless = if not', '“p unless q” is ¬q → p, and that is the same as p ∨ q.'],
    ['n letters, 2<sup>n</sup> rows', 'Three letters need 8 rows, four letters 16.']] },
  equiv: { n: 'Laws', full: 'Equal formulas and normal forms', sec: 75, need: ['prop'], play: 'Build two formulas and compare their truth tables row by row.', r: [
    ['Equal = same last column', 'Two formulas are equal if they agree in every row of the truth table.'],
    ['An arrow is a hidden or', 'p → q = ¬p ∨ q. This step solves most questions.'],
    ['De Morgan', '¬ goes inside and turns the sign round: ¬(p ∧ q) = ¬p ∨ ¬q.'],
    ['Not (if p then q)', '= p ∧ ¬q. It is not another arrow.'],
    ['Only the contrapositive is equal', 'p → q = ¬q → ¬p. The converse q → p is something else.'],
    ['DNF from the true rows, CNF from the false rows', 'One bracket for each row.']] },
  infer: { n: 'Arguments', full: 'Valid arguments', sec: 75, need: ['equiv'], play: 'Take two or three premises and look for a row in which they hold and the conclusion fails.', r: [
    ['Valid = no counterexample', 'There is no row in which all premises are true and the conclusion is false.'],
    ['Forward and backward', 'From p → q and p follows q. From p → q and ¬q follows ¬p.'],
    ['Two famous traps', 'From p → q and q follows nothing about p. From p → q and ¬p follows nothing about q.'],
    ['Chain the arrows', 'p → q and q → r give p → r.'],
    ['Resolution', 'p ∨ q and ¬p ∨ r give q ∨ r. The letter p disappears.'],
    ['Look for the break first', 'Make the conclusion false and try to make all premises true.']] },
  pred: { n: 'All and some', full: 'Predicates and quantifiers', sec: 60, need: ['prop'], play: 'Colour some shapes and see which “all” and “some” sentences become true.', r: [
    ['All goes with →', '“All cats are black”: ∀x (Cat(x) → Black(x)). With ∧ everything would have to be a cat.'],
    ['Some goes with ∧', '“Some cats are black”: ∃x (Cat(x) ∧ Black(x)).'],
    ['To deny all, find one', '¬∀x P(x) = ∃x ¬P(x). And ¬∃x P(x) = ∀x ¬P(x).'],
    ['No cat is black', '= all cats are not black: ∀x (Cat(x) → ¬Black(x)).'],
    ['All of nothing is true', 'If there are no cats, “all cats are black” is true.'],
    ['Only A are B', 'means: all B are A.']] },
  quant: { n: 'Two quantifiers', full: 'Mixed quantifiers', sec: 90, need: ['pred'], play: 'Fill a table of who likes whom and watch the eight sentences with ∀ and ∃ change.', r: [
    ['The order counts', '∀x ∃y: everybody has somebody, maybe a different one. ∃y ∀x: one and the same for all.'],
    ['The strong one gives the weak one', '∃y ∀x P → ∀x ∃y P. Never the other way.'],
    ['Same signs may swap', '∀x ∀y = ∀y ∀x, and ∃x ∃y = ∃y ∃x.'],
    ['¬ walks in and turns every sign', '¬∀x ∃y P = ∃x ∀y ¬P.'],
    ['∀ and ∧ are friends, ∃ and ∨ too', '∀x (P ∧ Q) = ∀x P ∧ ∀x Q. ∃x (P ∨ Q) = ∃x P ∨ ∃x Q.'],
    ['Test with two people', 'A tiny world with two elements is enough to break most false claims.']] },
/* ---- sets and relations ---- */
  sets: { n: 'Sets', full: 'Sets and power sets', sec: 60, need: [], play: 'Tap the regions of the three circles and build a set expression that covers them.', r: [
    ['∈ is listed in, ⊆ is part of', '1 ∈ {1, 2}, but {1} ⊆ {1, 2}.'],
    ['n elements, 2<sup>n</sup> subsets', 'Each element is in or out.'],
    ['∅ is a subset of every set', 'But it is an element only if it is listed.'],
    ['A ⊆ B: 3 choices for each element', 'In both, only in B, or in neither. That makes 3<sup>n</sup> pairs.'],
    ['Test equations region by region', 'Three circles have eight regions. One that differs is enough.'],
    ['A △ B = in exactly one', 'A △ A = ∅, and A △ B = A △ C gives B = C.']] },
  maps: { n: 'Functions', full: 'Functions', sec: 60, need: ['sets'], play: 'Draw arrows from A to B and see if the function is one-to-one or onto.', r: [
    ['One-to-one: no value twice', 'Onto: every value is used. Both together: there is an inverse.'],
    ['How many functions?', '|B|<sup>|A|</sup>. The size of the target stands below.'],
    ['One-to-one from a to b elements', 'b × (b − 1) × … , a factors.'],
    ['Onto: add and take away', 'b<sup>a</sup> − b(b − 1)<sup>a</sup> + C(b, 2)(b − 2)<sup>a</sup> − …'],
    ['f ∘ g: first g, then f', 'If it is onto, f is onto. If it is one-to-one, g is one-to-one.'],
    ['Countable = can be listed', 'Integers, fractions, programs: yes. Real numbers, all subsets of ℕ: no.']] },
  rel: { n: 'Relations', full: 'Relations and closures', sec: 75, need: ['sets'], play: 'Switch pairs on and off and see at once what the relation still lacks.', r: [
    ['Reflexive: the diagonal is full', 'Every (x, x) is there.'],
    ['Symmetric: a mirror', 'With (x, y) also (y, x).'],
    ['Antisymmetric: no two-way street', '(x, y) and (y, x) only for x = y. This is not the opposite of symmetric.'],
    ['Transitive: every detour has a short cut', 'x to y and y to z give x to z. Also for z = x.'],
    ['Count the free places', 'All: 2<sup>n²</sup>. Reflexive: 2<sup>n² − n</sup>. Symmetric: 2<sup>n(n+1)/2</sup>.'],
    ['Transitive closure = reachable', 'Add (x, y) whenever you can walk from x to y.']] },
  eqv: { n: 'Equivalence', full: 'Equivalence relations', sec: 75, need: ['rel'], play: 'Put the elements into boxes. The table shows the relation that belongs to them.', r: [
    ['Same something', 'Reflexive, symmetric and transitive together sort things into classes.'],
    ['Classes never overlap', 'Two classes are equal or have nothing in common.'],
    ['Relation = partition', 'So count partitions: 1, 2, 5, 15, 52, 203 for 1 to 6 elements.'],
    ['Pairs = sum of squares', 'Classes with 3, 2, 1 elements: 9 + 4 + 1 = 14 pairs.'],
    ['Intersection yes, union no', 'The union of two equivalence relations may fail to be transitive.'],
    ['Exactly k classes', 'S(n, k) = S(n − 1, k − 1) + k × S(n − 1, k).']] },
  poset: { n: 'Orders', full: 'Partial orders and Hasse diagrams', sec: 75, need: ['rel'], play: 'Choose a number and see its divisors as a Hasse diagram. Tap two of them.', r: [
    ['Reflexive, antisymmetric, transitive', 'Examples: ≤, ⊆, “divides”.'],
    ['Hasse: only the direct steps', 'Larger stands higher. No loops, no short cuts.'],
    ['Maximal is not greatest', 'Maximal: nothing above it. Greatest: above everything. There may be many maximal ones.'],
    ['Chain and antichain', 'Chain: all can be compared. Antichain: no two can.'],
    ['Rows that keep the order', 'Count them step by step: first one of the minimal elements, then go on.'],
    ['Pairs in an order of subsets', 'A ⊆ B: 3<sup>n</sup>. Lines: n × 2<sup>n−1</sup>.']] },
  latt: { n: 'Lattices', full: 'Lattices and Boolean algebras', sec: 90, need: ['poset'], play: 'Tap two points of a diagram. See their upper and lower bounds and their complements.', r: [
    ['Lattice: every two have both bounds', 'x ∨ y is the least upper bound, x ∧ y the greatest lower bound.'],
    ['Two smallest upper bounds = no lattice', 'Look for an X between two rows.'],
    ['Divisors: lcm and gcd', 'Subsets: ∪ and ∩.'],
    ['Diamond and pentagon', 'If one of them is inside as a sublattice, the lattice is not distributive.'],
    ['Distributive: at most one complement', 'Two complements prove that it is not distributive.'],
    ['Boolean algebra: 2<sup>n</sup> elements', 'The divisors of m form one exactly when no prime divides m twice.']] },
/* ---- groups ---- */
  alg: { n: 'Operations', full: 'Operations and monoids', sec: 60, need: ['maps'], play: 'Choose an operation and see its table. The rules it keeps are marked.', r: [
    ['Climb the ladder', 'Closed, associative: semigroup. With identity: monoid. With inverses: group. Commutative: abelian.'],
    ['Identity: works from both sides', 'a ∗ e = a <b>and</b> e ∗ a = a.'],
    ['Associative is not commutative', 'a² + b² is commutative, not associative. Joining strings is associative, not commutative.'],
    ['One identity, one inverse', 'There is never a second one.'],
    ['Strange rule? Find e first', 'Solve a ∗ e = a. Then solve a ∗ x = e for the inverse.'],
    ['How many operations?', 'n<sup>n²</sup> tables, n<sup>n(n+1)/2</sup> of them commutative.']] },
  group: { n: 'Groups', full: 'Groups', sec: 75, need: ['alg'], play: 'Step through a clock with n hours and see the order of each element.', r: [
    ['Every row holds each element once', 'So you can fill a group table like a Sudoku.'],
    ['The order of a', 'The smallest k ≥ 1 with a<sup>k</sup> = e. It divides the size of the group.'],
    ['In Z<sub>n</sub> with +', 'The order of a is n ÷ gcd(a, n).'],
    ['In a product: lcm', 'The order of (a, b) is the lcm of the two orders.'],
    ['(a ∗ b)<sup>−1</sup> = b<sup>−1</sup> ∗ a<sup>−1</sup>', 'Shoes after socks: undo the last step first.'],
    ['All a² = e makes it abelian', 'And every group with up to 5 elements is abelian. With 6 there is one that is not.']] },
  sub: { n: 'Subgroups', full: 'Subgroups, cyclic groups, Lagrange', sec: 75, need: ['group'], play: 'Pick generators and see the subgroup and its cosets light up.', r: [
    ['Lagrange', 'The size of a subgroup divides the size of the group. The converse can fail.'],
    ['Prime size: cyclic', 'Such a group has only the two trivial subgroups.'],
    ['Cyclic with n elements', 'One subgroup for each divisor of n, and φ(n) generators.'],
    ['Every cyclic group is abelian', 'Not every abelian group is cyclic: Z<sub>2</sub> × Z<sub>2</sub>.'],
    ['Z<sub>m</sub> × Z<sub>n</sub> is cyclic', 'exactly when gcd(m, n) = 1.'],
    ['Huge powers', 'Modulo a prime p the exponent counts only modulo p − 1.']] },
/* ---- counting ---- */
  perm: { n: 'Choosing', full: 'Arranging and choosing', sec: 75, need: [], play: 'Set n and k and compare the four ways to pick: with or without order, with or without repeats.', r: [
    ['And multiplies, or adds', 'First this and then that: ×. This or that: +.'],
    ['Does the order count?', 'Yes: n × (n − 1) × … No: divide by k! to get C(n, k).'],
    ['Equal letters: divide', 'BANANA: 6! ÷ (3! × 2!) = 60.'],
    ['Together: tie them', 'Not together: put the others first and use the gaps.'],
    ['Round table: (n − 1)!', 'Seat one person, then the rest.'],
    ['At least one', '= all − none.']] },
  dist: { n: 'Balls in boxes', full: 'Balls into boxes', sec: 90, need: ['perm'], play: 'Move the bars between the stars and read the solution of x + y + z = n.', r: [
    ['Ask twice', 'Can the balls be told apart? Can the boxes?'],
    ['Different balls, different boxes', 'k<sup>n</sup>. No box empty: count the onto functions.'],
    ['Equal balls, different boxes', 'Stars and bars: C(n + k − 1, k − 1).'],
    ['Minimums first', 'Hand out what is required, then share the rest freely.'],
    ['Sum ≤ n', 'Add one more number for what is missing.'],
    ['Equal boxes', 'Different balls: S(n, k). Equal balls: write n as a sum.']] },
  incl: { n: 'Overlaps', full: 'Inclusion and exclusion', sec: 90, need: ['perm', 'sets'], play: 'Choose three divisors and see how often each number is counted.', r: [
    ['Two sets', '|A ∪ B| = |A| + |B| − |A ∩ B|.'],
    ['Three sets: + − +', 'Add single ones, take away pairs, add the triple again.'],
    ['Divisible by a and by b', 'means divisible by lcm(a, b), not by a × b.'],
    ['Nobody at home: derangements', 'D = 0, 1, 2, 9, 44, 265 for 1 to 6 things.'],
    ['Exactly k at home', 'C(n, k) × D(n − k).'],
    ['No common divisor with n', 'φ(n) = n × (1 − 1/p) for every prime p of n.']] },
  pigeon: { n: 'Pigeonholes', full: 'The pigeonhole principle', sec: 60, need: [], play: 'Draw socks in the dark and see when a pair is certain.', r: [
    ['More pigeons than holes', 'One hole holds at least two.'],
    ['n things in k boxes', 'Some box holds at least n ÷ k, rounded up.'],
    ['Think of the worst luck', 'Take as many as possible without success, then one more.'],
    ['Sure of m of a kind', 'k × (m − 1) + 1 pieces with k kinds.'],
    ['Find the boxes', 'Remainders, pairs with the same sum, neighbours: this is the real work.'],
    ['A kind with too few', 'Then the worst case takes all of it.']] },
  binom: { n: 'Binomials', full: 'Binomial coefficients', sec: 75, need: ['perm'], play: 'Walk through Pascal’s triangle and see each number as the sum of two.', r: [
    ['(x + y)<sup>n</sup>', 'The term x<sup>k</sup>y<sup>n−k</sup> has the coefficient C(n, k).'],
    ['Pascal', 'C(n, k) = C(n − 1, k − 1) + C(n − 1, k).'],
    ['Row sums', 'All: 2<sup>n</sup>. Only even k: 2<sup>n−1</sup>. With changing signs: 0.'],
    ['k · C(n, k) = n · C(n − 1, k − 1)', 'So the sum of k · C(n, k) is n · 2<sup>n−1</sup>.'],
    ['Grid ways', 'C(m + n, n). Through a point: multiply the two parts.'],
    ['Catalan', 'C(2n, n) ÷ (n + 1): brackets, stack orders, binary trees.']] },
  recur: { n: 'Finding a rule', full: 'Setting up recurrences', sec: 90, need: ['perm'], play: 'Build strings bit by bit and see the counts of the last two lengths add up.', r: [
    ['Look at the last step', 'What can stand at the end? What is left in front?'],
    ['The cases must not overlap', 'And together they must cover everything.'],
    ['No two 1s in a row', 'a(n) = a(n − 1) + a(n − 2). Tiles and steps give the same rule.'],
    ['Count good and bad', 'Bad ones can become good: 10<sup>n−1</sup> − a(n − 1).'],
    ['As many start values as steps back', 'a(n − 2) in the rule needs two of them.'],
    ['Test with n = 3', 'Write all cases down by hand and compare.']] },
  solve: { n: 'Solving it', full: 'Solving recurrences', sec: 90, need: ['recur'], play: 'Turn the numbers of the rule and see its roots and the closed form.', r: [
    ['Write out a few terms', 'Often you see the formula at once.'],
    ['Characteristic equation', 'a(n) = p a(n − 1) + q a(n − 2) gives r² = p r + q.'],
    ['Two roots', 'a(n) = A r<sup>n</sup> + B s<sup>n</sup>. Find A and B from a(0) and a(1).'],
    ['Double root', 'a(n) = (A + Bn) r<sup>n</sup>.'],
    ['a(n) = b a(n − 1) + c', 'Find the value that stays the same, and look at the distance to it.'],
    ['Test the options', 'Put in n = 0, 1 and 2. That is faster than any theory.']] },
  genf: { n: 'Gen. functions', full: 'Generating functions', sec: 90, need: ['binom', 'recur'], play: 'Multiply two brackets and see which pairs make each coefficient.', r: [
    ['A sequence as a power series', 'a(0) + a(1)x + a(2)x² + … The coefficient is what counts.'],
    ['1/(1 − x) = 1 + x + x² + …', '1/(1 − 2x) has the coefficients 2<sup>n</sup>.'],
    ['1/(1 − x)<sup>m</sup>', 'has the coefficients C(n + m − 1, m − 1).'],
    ['Multiply = share out', 'One bracket for each kind, the exponent is the number taken.'],
    ['Times x shifts', 'x · A(x) starts one place later.'],
    ['From the rule to the fraction', 'Below stands 1 − px − qx². Above only the first two terms are left.']] },
/* ---- graph basics ---- */
  deg: { n: 'Degrees', full: 'Degrees and special graphs', sec: 60, need: [], play: 'Tap two points to join them, and watch degrees and edges.', r: [
    ['Degrees add up to 2m', 'Every edge has two ends. So the number of odd vertices is even.'],
    ['K<sub>n</sub>: n(n − 1) ÷ 2 edges', 'K<sub>m,n</sub>: m × n edges.'],
    ['Is there such a graph?', 'Strike out the largest degree k, lower the next k by 1, repeat.'],
    ['Smallest ≤ 2m ÷ n ≤ largest', 'The average lies between them.'],
    ['Bipartite: at most n² ÷ 4 edges', 'Not connected: at most (n − 1)(n − 2) ÷ 2.'],
    ['2 to the power of n(n − 1) ÷ 2', 'graphs with n named vertices.']] },
  iso: { n: 'Same graph?', full: 'Isomorphism and bipartite graphs', sec: 75, need: ['deg'], play: 'Tap a vertex on the left, then its partner on the right, until every edge fits.', r: [
    ['Same graph, other names', 'Edges must go to edges, and gaps to gaps.'],
    ['Quick tests', 'Vertices, edges, degrees, triangles, pieces. One difference is enough for “no”.'],
    ['Same degrees prove nothing', 'A cycle with 6 vertices and two triangles.'],
    ['Bipartite = no odd cycle', 'Trees, even cycles, grids and cubes are bipartite.'],
    ['Same as its complement', 'Only with 4k or 4k + 1 vertices.'],
    ['Cycles inside K<sub>n</sub>', 'Choose the vertices, then order them: 3 cycles on 4 points, 12 on 5.']] },
  conn: { n: 'Connected', full: 'Connectivity', sec: 75, need: ['deg'], play: 'Tap an edge or a point to take it away, and see if the graph falls apart.', r: [
    ['At least n − 1 edges', 'A connected graph needs them. They do not guarantee it.'],
    ['Surely connected', 'with more than (n − 1)(n − 2) ÷ 2 edges.'],
    ['Bridge = on no cycle', 'A cut vertex need not belong to a bridge.'],
    ['Forest: edges = n − pieces', 'So a search with n − k tree edges found k pieces.'],
    ['Graph or complement', 'At least one of them is connected.'],
    ['Arrows: go and come back', 'A strongly connected component is a set with round trips between all.']] },
  span: { n: 'Trees', full: 'Trees and spanning trees', sec: 75, need: ['conn'], play: 'Choose edges until all points hang together without a cycle.', r: [
    ['Tree: n − 1 edges', 'Connected and without a cycle. Two of the three facts give the third.'],
    ['At least two leaves', 'Leaves = 2 + sum of (degree − 2) over the others.'],
    ['Cycle with k edges', 'k spanning trees. Cycles that share only a point: multiply.'],
    ['Cayley: n<sup>n−2</sup>', 'spanning trees in K<sub>n</sub>. For K<sub>m,n</sub>: m<sup>n−1</sup> n<sup>m−1</sup>.'],
    ['Take away m − n + 1 edges', 'to get from a connected graph to a spanning tree.'],
    ['Edge out + edge in', 'Trees without the edge plus trees with it.']] },
/* ---- tours and colours ---- */
  euler: { n: 'Round trips', full: 'Euler and Hamilton', sec: 75, need: ['conn'], play: 'Draw a figure in one go. Tap from point to point.', r: [
    ['Euler: every <b>edge</b> once', 'Hamilton: every <b>vertex</b> once.'],
    ['Euler circuit', 'Connected and all degrees even.'],
    ['Euler path', 'Exactly two odd degrees: start and end.'],
    ['Hamilton has no simple test', 'Enough, but not needed: all degrees at least n ÷ 2.'],
    ['To say no to Hamilton', 'A cut vertex, or k vertices whose removal leaves more than k pieces.'],
    ['K<sub>n</sub> has (n − 1)! ÷ 2', 'Hamilton cycles, and n! ÷ 2 Hamilton paths.']] },
  planar: { n: 'Planar', full: 'Planar graphs', sec: 75, need: ['conn'], play: 'Add edges to a drawing without crossings and see Euler’s formula hold.', r: [
    ['n − m + f = 2', 'For a connected drawing without crossings. The outside is a face too.'],
    ['With c pieces', 'n − m + f = 1 + c.'],
    ['At most 3n − 6 edges', 'And 2n − 4 without triangles.'],
    ['K<sub>5</sub> and K<sub>3,3</sub> are not planar', 'Everything not planar has one of them inside.'],
    ['Few edges prove nothing', 'K<sub>3,3</sub> has 9 edges, and 3 × 6 − 6 = 12.'],
    ['Faces × edges per face = 2m', 'Every edge lies at two faces.']] },
  color: { n: 'Colouring', full: 'Colouring', sec: 75, need: ['iso'], play: 'Colour the points so that joined ones differ. Use as few colours as you can.', r: [
    ['Neighbours differ', 'The smallest number of colours is the chromatic number.'],
    ['2 colours = bipartite', 'An odd cycle needs 3, K<sub>n</sub> needs n.'],
    ['Between clique and degree', 'At least the largest clique, at most the largest degree + 1.'],
    ['Greedy depends on the order', 'It can use too many colours.'],
    ['How many colourings with k colours?', 'Tree: k(k − 1)<sup>n−1</sup>. Cycle: (k − 1)<sup>n</sup> ± (k − 1), plus for even n.'],
    ['Colouring edges', 'Largest degree or one more. Bipartite: exactly the largest degree.']] },
  match: { n: 'Matching', full: 'Matching and covering', sec: 75, need: ['color'], play: 'Give the people jobs they can do. Find out why sometimes not everybody can get one.', r: [
    ['Matching: no shared vertex', 'Perfect: every vertex is used. Then n is even.'],
    ['Maximal is not largest', 'Nothing can be added, and still it may be too small.'],
    ['Cover + independent = n', 'Smallest vertex cover and largest independent set.'],
    ['Bipartite: matching = cover', 'König. In a triangle this fails: 1 and 2.'],
    ['Hall: every group knows enough', 'k people together must know at least k jobs.'],
    ['Perfect matchings', 'K<sub>2n</sub>: 1 × 3 × 5 × … × (2n − 1). K<sub>n,n</sub>: n!']] },
});
if (typeof module !== 'undefined' && module) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
