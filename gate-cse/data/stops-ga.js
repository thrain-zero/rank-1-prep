/* The map of the general aptitude part. Same rules as stops.js: ids are part of saved progress and never change. track 'ga' keeps these lines apart from the computer science lines. */
(function (root) {
'use strict';
const api = root.STOPS ? { LINES: root.LINES, STOPS: root.STOPS } : require('./stops.js'), { LINES, STOPS } = api;
if (!LINES.some(l => l.track)) { LINES.forEach(l => { l.track = 'cs'; }); LINES.push(
  { id: 'verbal', track: 'ga', name: 'Verbal', c: 'red', sub: 'Correct English, words, and reading.', stops: ['verbs', 'small', 'gram', 'words', 'idiom', 'read', 'order'] },
  { id: 'numb', track: 'ga', name: 'Numbers', c: 'blue', sub: 'Arithmetic from the ground up.', stops: ['num', 'pct', 'ratio', 'rate', 'expo', 'eqn'] },
  { id: 'chance', track: 'ga', name: 'Series and chance', c: 'gold', sub: 'Patterns, counting, probability, averages.', stops: ['series', 'comb', 'prob', 'stat'] },
  { id: 'shape', track: 'ga', name: 'Shape and data', c: 'green', sub: 'Geometry, areas, charts and graphs.', stops: ['geo', 'mens', 'chart', 'plot'] },
  { id: 'reason', track: 'ga', name: 'Reasoning', c: 'plum', sub: 'What follows, and what does not.', stops: ['deduce', 'argue', 'analog', 'relate', 'venn', 'seat'] },
  { id: 'space', track: 'ga', name: 'Space', c: 'teal', sub: 'Turning, folding, fitting, cubes.', stops: ['turn', 'fold', 'fit', 'cube', 'figs'] }); }
Object.assign(STOPS, {
/* ---- verbal ---- */
  verbs: { n: 'Verbs', full: 'Tenses and agreement', sec: 45, need: [], play: 'Choose a subject and a time. See which form of the verb belongs there.', r: [
    ['Find the real subject', 'Cross out everything between the subject and the verb. “The box <s>of old books</s> <b>is</b> heavy.”'],
    ['One: is, has, goes', 'Each, every, either, neither, one of, everyone and nobody count as one.'],
    ['Or, nor: look at the nearer one', '“Neither the boys nor the <b>teacher was</b> there.” With “and”, two make a plural.'],
    ['With, along with, as well as', 'They do not change the number. Only the first noun counts.'],
    ['Time word first, tense second', 'Yesterday: did. Since 2020: has done. Now: is doing. By next year: will have done.'],
    ['If + past, would', 'If I <b>knew</b>, I <b>would</b> tell. If I <b>had known</b>, I <b>would have</b> told. Never “would” in the if part.']] },
  small: { n: 'Small words', full: 'Articles, prepositions, joining words', sec: 45, need: [], play: 'Put each small word where it belongs. Every answer comes with its reason.', r: [
    ['A or an? Listen, do not look', '<b>An</b> hour, <b>a</b> university. The first sound decides, not the first letter.'],
    ['The = you know which one', 'First time: <b>a</b> dog. After that: <b>the</b> dog. The only one: <b>the</b> sun.'],
    ['In, on, at: from big to exact', '<b>In</b> 2026, <b>in</b> May, <b>on</b> Monday, <b>at</b> six. <b>In</b> a city, <b>on</b> a road, <b>at</b> a door.'],
    ['Since a point, for a length', '<b>Since</b> Monday, <b>for</b> three days.'],
    ['Learn the pairs', 'Good at, afraid of, depend on, agree with, capable of, different from.'],
    ['Although stands alone', 'Not “although … but”. Not “because … so”. One joining word joins two parts.']] },
  gram: { n: 'Sentences', full: 'Correct sentences', sec: 60, need: ['verbs', 'small'], play: 'Find the broken part of the sentence and see it repaired.', r: [
    ['Same job, same form', 'She likes reading, writing and <b>swimming</b>. Not “and to swim”.'],
    ['Who is doing it?', '“Walking home, <b>I</b> saw a fox.” The one who walks has to come right after the comma.'],
    ['I or me? Remove the other person', '“She called Ravi and <b>me</b>”, because she called me.'],
    ['Than: compare like with like', 'The roads of Delhi are wider than <b>those of</b> Agra.'],
    ['One comparison is enough', 'Better, not “more better”. Prefer tea <b>to</b> coffee, not “than”.'],
    ['Not only … but also', 'Both halves need the same kind of word after them.']] },
  words: { n: 'Words', full: 'Vocabulary and word pairs', sec: 40, need: [], play: 'Turn the card, say the meaning aloud, and then check.', r: [
    ['The sentence knows the answer', 'Say your own word for the gap first. Then look for it in the options.'],
    ['Find the turning word', 'But, although, yet, despite: the gap goes against the rest. And, so, because: it goes along.'],
    ['Good or bad?', 'Decide first if the word must be friendly or unfriendly. That often leaves two options.'],
    ['Take words apart', 'Bene- is good, mal- is bad, -phobia is fear, omni- is all, in- and un- are not.'],
    ['Look-alikes', 'Affect is the verb, effect the noun. Principal is the main one, principle is a rule.'],
    ['Put it back in', 'Read the whole sentence with your answer in it before you go on.']] },
  idiom: { n: 'Idioms', full: 'Idioms and phrases', sec: 40, need: [], play: 'Read the saying and say its meaning aloud. Then turn the card. The ones you do not know come back.', r: [
    ['Never word by word', 'To <b>break the ice</b> has nothing to do with ice. It means to make strangers feel at ease.'],
    ['Ask what the scene is about', 'Is it easy or hard, quick or slow, honest or false? Let the story choose the meaning.'],
    ['The fixed form stays fixed', '“A piece of cake” is an idiom. “A slice of cake” is only food.'],
    ['Small word, new meaning', 'Put <b>off</b>: delay. Put <b>up with</b>: bear. Put <b>out</b>: stop a fire.'],
    ['Three a day', 'Idioms are learned, not worked out. Three a day are about ninety in a month.']] },
  read: { n: 'Reading', full: 'Short passages', sec: 100, need: ['words'], play: 'Tap a statement. See the exact words in the text that prove it, or that break it.', r: [
    ['Only the text counts', 'Not what you know, and not what is likely. Put your finger on the line that proves it.'],
    ['All, only, never, must', 'Strong words need strong proof. They are the usual sign of a wrong option.'],
    ['Must be true, not could be', '“Can be inferred” means that the text leaves no way out.'],
    ['Main idea = the whole text', 'An option that covers one sentence is too small. One that covers the world is too big.'],
    ['Read the question first', 'Then you know what to look for, and you read the passage only once.'],
    ['Throw out, do not pick', 'Give each option a reason to go. The one without a reason is your answer.']] },
  order: { n: 'Order', full: 'Put sentences in order', sec: 90, need: ['read'], play: 'Move the sentences until the story works. Then check each join.', r: [
    ['The opener stands alone', 'It names people and things in full. It does not start with he, this, but or therefore.'],
    ['This, it, they point back', 'The sentence before must say who or what is meant.'],
    ['Find one sure pair', 'Two sentences that must touch often throw out two or three options.'],
    ['First a, then the', '“A farmer found a bird” comes before “the bird”.'],
    ['Follow the clock', 'First, then, later, at last, the next morning.'],
    ['Test the options, not all orders', 'Four sentences have 24 orders, but you only have to read four.']] },
/* ---- numbers ---- */
  num: { n: 'Numbers', full: 'Divisibility and remainders', sec: 60, need: [], play: 'Choose two numbers. See their building blocks, the HCF and the LCM.', r: [
    ['Digit sum: 3 and 9', 'Divide the digit sum by 3 or 9. The remainder is the same as for the number.'],
    ['Last digits: 2, 5, 10 · 4 · 8', 'For 4 look at the last two digits, for 8 at the last three.'],
    ['HCF × LCM = a × b', 'For two numbers. Largest equal pieces: HCF. When do they meet again: LCM.'],
    ['Last digits go round', 'The last digit of 2, 4, 8, 16, 32 repeats after 4 steps. Divide the power by 4 and use the remainder.'],
    ['Remainders add and multiply', 'Replace each number by its remainder first, and then calculate.'],
    ['Zeros of n! : count the fives', 'n ÷ 5, plus n ÷ 25, plus n ÷ 125. Each time drop the fraction.']] },
  pct: { n: 'Percent', full: 'Percent, profit, interest', sec: 60, need: [], play: 'Move the two changes. See why up 20% and down 20% is not back to the start.', r: [
    ['Percent of what?', 'Find the base first. The change is always divided by the <b>old</b> value.'],
    ['Up 20% = × 1.2', 'Down 20% = × 0.8. One after another: multiply. 1.2 × 0.8 = 0.96, so 4% are lost.'],
    ['To go back, divide', 'After + 25% the price is 500. Before it was 500 ÷ 1.25 = 400.'],
    ['Profit is on cost', 'Discount is on the marked price. Two different bases.'],
    ['10% first', '10% is one tenth. 5% is half of it, 1% a tenth of it. So 16% = 10% + 5% + 1%.'],
    ['Compound: × (1 + r)<sup>n</sup>', 'Simple interest adds the same amount every year. Compound interest also grows on the interest.']] },
  ratio: { n: 'Ratio', full: 'Ratio, shares, mixtures, averages', sec: 70, need: ['pct'], play: 'Pour two mixtures together and watch where the average lands.', r: [
    ['3 : 5 means 8 equal parts', 'Find the size of one part. Everything follows from it.'],
    ['Join ratios at the shared one', 'a : b = 2 : 3 and b : c = 4 : 5. Make b equal: 8 : 12 : 15.'],
    ['Average × number = total', 'Change every average into a total. Totals may be added, averages may not.'],
    ['Mixture: the distances swap', 'From 20% and 50% to 30%: distances 10 and 20, so the amounts are 20 : 10 = 2 : 1.'],
    ['Taken out and refilled: multiply', 'Take 10% out and refill with water, three times: 0.9 × 0.9 × 0.9 of the milk is left.'],
    ['Partners: money × time', 'Profit is shared in the ratio of these products.']] },
  rate: { n: 'Speed, work', full: 'Speed, time, work', sec: 75, need: ['ratio'], play: 'Let two trains run, or two people work. See what each does in one hour.', r: [
    ['Distance = speed × time', 'km/h to m/s: × 5/18. Back: × 18/5.'],
    ['Average speed = all km ÷ all hours', 'There at 40, back at 60: 48, not 50. The slow half takes longer.'],
    ['Towards: add. Same way: subtract', 'The gap between the two closes at this speed.'],
    ['A train passes with its length', 'A pole: its own length. A platform or another train: both lengths together.'],
    ['Work: add the parts per day', '6 days and 12 days: 1/6 + 1/12 = 1/4 a day, so 4 days together. A leak is subtracted.'],
    ['Same work: people × days × hours', 'Stays the same. More people, fewer days.']] },
  expo: { n: 'Powers, logs', full: 'Powers, roots, logarithms', sec: 60, need: [], play: 'Move the slider. The same fact, once as a power and once as a log.', r: [
    ['Same base: add, subtract, multiply', 'a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>, a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup>, (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup>.'],
    ['Minus turns over, a fraction is a root', 'a<sup>−n</sup> = 1 ÷ a<sup>n</sup>. a<sup>1/2</sup> = √a. a<sup>0</sup> = 1.'],
    ['Make the bases equal', '8<sup>x</sup> = 32 means 2<sup>3x</sup> = 2<sup>5</sup>. Then 3x = 5.'],
    ['log<sub>b</sub> x asks: b to what power is x?', 'log<sub>2</sub> 32 = 5, because 2<sup>5</sup> = 32.'],
    ['log of a product = sum of logs', 'Quotient: difference. Power: comes to the front. A log of a sum cannot be split.'],
    ['Digits: drop the fraction, add 1', 'log<sub>10</sub> of the number is 15.05: it has 16 digits.']] },
  eqn: { n: 'Equations', full: 'Equations and inequalities', sec: 75, need: ['expo'], play: 'Move the curve up and down and watch where it meets the line of zero.', r: [
    ['One letter per unknown', 'Write each sentence of the question as one equation.'],
    ['Look before you solve', 'Often you only need x + y, not x and y. Add or subtract the equations.'],
    ['ax² + bx + c = 0', 'The sum of the roots is −b/a, their product is c/a.'],
    ['b² − 4ac tells how many', 'Positive: two real roots. Zero: one. Negative: none.'],
    ['x + 1/x = k', 'Then x² + 1/x² = k² − 2. Square, and take away 2.'],
    ['Times a minus: turn the sign', '−2x &lt; 6 becomes x &gt; −3.']] },
/* ---- series and chance ---- */
  series: { n: 'Series', full: 'Number and letter series', sec: 60, need: [], play: 'Build a series, and see its differences below it.', r: [
    ['Write the differences', 'Then the differences of the differences. Most series show themselves here.'],
    ['Growing fast? Divide', 'If the steps explode, look for × 2, × 3 or × 2 + 1.'],
    ['Two series in one', 'If the numbers jump up and down, read every second term.'],
    ['AP: first + (n − 1) × step', 'Sum: number of terms × (first + last) ÷ 2.'],
    ['GP: first × ratio<sup>n−1</sup>', 'If the ratio is between −1 and 1, the endless sum is first ÷ (1 − ratio).'],
    ['Letters are numbers', 'A = 1, E = 5, J = 10, O = 15, T = 20, Z = 26.']] },
  comb: { n: 'Counting', full: 'Arrangements and choices', sec: 80, need: [], play: 'Fill the places one by one. Watch the number of choices shrink.', r: [
    ['Fill places, multiply', 'How many choices for the first place, how many for the next? Start where the rule is strictest.'],
    ['Does order matter?', 'Yes, arrange: n! ÷ (n − r)!. No, choose: divide by r! as well.'],
    ['Equal letters: divide', 'LEVEL has two L and two E: 5! ÷ (2! × 2!) = 30.'],
    ['Together: tie them up', 'Treat them as one thing, and then multiply by their order inside.'],
    ['Not together: all − together', 'For more than two people: seat the others first and use the gaps.'],
    ['Round table: (n − 1)!', 'One person sits down first. Only then do seats differ.']] },
  prob: { n: 'Probability', full: 'Probability', sec: 80, need: ['comb'], play: 'Draw from the bag many times. The share comes closer and closer to the probability.', r: [
    ['Wanted ÷ all', 'All cases must be equally likely. Two dice have 36 cases, not 21 and not 11.'],
    ['And: multiply. Or: add', 'Add only if both cannot happen together. If they can, subtract both at once.'],
    ['At least one = 1 − none', '“None” is one case. “At least one” is many.'],
    ['Not put back: one less', 'Both numbers of the fraction change at the second draw.'],
    ['Given that: a new “all”', 'Throw out all cases that do not fit the news. Count again among the rest.'],
    ['Expected value', 'Each value times its probability, added up. It need not be a possible value.']] },
  stat: { n: 'Averages', full: 'Mean, median, mode, spread', sec: 70, need: [], play: 'Drag one number far away. The mean follows it, the median stays.', r: [
    ['Mean = sum ÷ number', 'Turn it round: sum = mean × number. This solves most questions.'],
    ['Median: sort first', 'The middle one. With an even number, the mean of the two in the middle.'],
    ['Mode: the most frequent', 'There can be more than one.'],
    ['Joined groups', 'Add the totals and divide by all people. Do not average the two averages.'],
    ['+ 5 to each: mean + 5, spread same', '× 3 to each: mean × 3, standard deviation × 3, variance × 9.'],
    ['Variance', 'Mean of the squares minus the square of the mean. The standard deviation is its root.']] },
/* ---- shape and data ---- */
  geo: { n: 'Geometry', full: 'Lines, angles, triangles, circles', sec: 80, need: [], play: 'Move a corner of the triangle. The angles change, but their sum does not.', r: [
    ['Triangle: 180°', 'An outside angle equals the two inside angles far from it.'],
    ['n corners: (n − 2) × 180°', 'All the outside angles together are always 360°.'],
    ['a² + b² = c²', 'Right angle only. Learn 3-4-5, 5-12-13, 8-15-17, 7-24-25.'],
    ['Similar: length k, area k²', 'And volume k³. Twice as long is four times the area.'],
    ['Any two sides beat the third', 'The third side lies between the difference and the sum of the other two.'],
    ['Circle: centre = 2 × rim', 'An angle over a diameter is 90°. A line from the centre cuts a chord in half at 90°.']] },
  mens: { n: 'Area, volume', full: 'Area, surface, volume', sec: 80, need: ['geo'], play: 'Change the radius and the height. See which one counts double.', r: [
    ['Circle: πr² and 2πr', 'Area has a square, length has none. Is the radius given, or the diameter?'],
    ['Dark part = whole − light part', 'Look for full, half and quarter circles that join.'],
    ['Straight up: base × height', 'Box, cylinder, prism. With a point on top (cone, pyramid): one third of it.'],
    ['Sphere: 4/3 πr³, surface 4πr²', 'Cone: side area πr × slant. Cylinder: side area 2πrh.'],
    ['Melted: volume stays', 'The surface does not. Many small balls have more skin.'],
    ['Units: 1 m² = 10,000 cm²', '1 m³ = 1000 litres. 1 litre = 1000 cm³.']] },
  chart: { n: 'Charts', full: 'Bar, line and pie charts, tables', sec: 100, need: ['pct', 'ratio'], play: 'Change the numbers and see the same data as bars, as a line and as a pie.', r: [
    ['Read the frame first', 'Title, unit, scale, what each colour means. Then the question, then the bars.'],
    ['Growth in % = change ÷ old', 'The highest bar is not the fastest growth.'],
    ['Pie: 1% = 3.6°', '25% is 90°. Percent times total gives the amount.'],
    ['Two pies, two totals', 'A smaller slice of a bigger pie can be more.'],
    ['Average of a row', 'Add the bars and divide by how many. Or guess a middle and even out the differences.'],
    ['Round off, if the options are far apart', '31% of 1980 is a little over 600.']] },
  plot: { n: 'Graphs', full: 'Graphs, maps, 3D plots', sec: 90, need: ['chart'], play: 'Drive along the line. Steep means fast, flat means standing still.', r: [
    ['Slope = up ÷ across', 'On a distance graph the slope is the speed. A flat piece means rest.'],
    ['y = mx + c', 'c is where the line cuts the y-axis, m is the slope.'],
    ['Lines close together: steep', 'On a map with height lines each line is the same height all the way.'],
    ['Find north first', 'North is not always up. Then turn the page in your head.'],
    ['Running total: subtract neighbours', '“Below 40” minus “below 30” gives those from 30 to 40.'],
    ['Area under the graph', 'Speed times time is distance. Cut it into rectangles and triangles.']] },
/* ---- reasoning ---- */
  deduce: { n: 'Deduction', full: 'What must be true', sec: 80, need: [], play: 'Choose two statements. The model draws every possible world and tests the conclusion in all of them.', r: [
    ['Must be true = true in every picture', 'If you can draw one picture where it fails, it does not follow.'],
    ['All A are B', 'Does not mean that all B are A. Not A may still be B.'],
    ['If P then Q = if not Q then not P', '“If Q then P” and “if not P then not Q” do not follow.'],
    ['Some + some = nothing', 'Some A are B and some B are C: no conclusion about A and C.'],
    ['Only A are B = all B are A', '“Only if” points the other way than “if”.'],
    ['Not all = at least one is not', 'The opposite of “all” is not “none”.']] },
  argue: { n: 'Arguments', full: 'Assumptions and conclusions', sec: 90, need: ['deduce'], play: 'Take a brick out of the argument. If it falls down, the brick was an assumption.', r: [
    ['Conclusion: ask “so what?”', 'Everything else in the text is there to support it.'],
    ['Assumption = the missing brick', 'Say the opposite. If the argument falls apart, it was assumed.'],
    ['Strengthen or weaken the join', 'Attack the step from reason to conclusion, not the facts.'],
    ['Together is not because', 'Both may have a third cause, or it may be the other way round, or chance.'],
    ['Some is not all', 'A few cases, or special cases, do not speak for everyone.'],
    ['Stay with the topic', 'A true sentence about something else does nothing.']] },
  analog: { n: 'Analogy', full: 'Word pairs and odd one out', sec: 45, need: ['words'], play: 'Say the bridge sentence, then test it on the next pair.', r: [
    ['Say it as a sentence', '“A <b>pen</b> is a tool to <b>write</b> with.” Then put the other pair into the same sentence.'],
    ['Make the sentence exact', 'If two options fit, your sentence is too loose. Add one detail.'],
    ['Keep the direction', 'Part to whole is not whole to part. Read both pairs the same way round.'],
    ['Same kind of word', 'If the first pair is a noun and a verb, the second is too.'],
    ['Odd one out: name the group', 'Say what three of them share. A reason for only one word is not enough.'],
    ['Usual bridges', 'Tool and use, part and whole, cause and effect, degree, opposite, worker and place, young and adult.']] },
  relate: { n: 'Codes', full: 'Codes, clocks, number puzzles', sec: 80, need: ['series'], play: 'Turn the letter wheel and see how the code changes.', r: [
    ['Write A to Z with 1 to 26', 'EJOTY are 5, 10, 15, 20, 25. The opposite letter: 27 minus the place.'],
    ['Test the rule on every example', 'A rule that fits one line is a guess. It must fit all of them.'],
    ['Made-up sign: replace, then calculate', 'a ⊕ b = a² − b means: put your numbers there. Brackets first.'],
    ['Clock: 6° and 0.5° a minute', 'Angle = |30 × hours − 5.5 × minutes|. If it is over 180, take it from 360.'],
    ['Days: divide by 7', 'Only the remainder counts. A normal year moves the day by 1, a leap year by 2.'],
    ['Letter sums: start with the carry', 'The front digit of a longer result can only be 1 when two numbers are added.']] },
  venn: { n: 'Sets', full: 'Sets and Venn diagrams', sec: 75, need: [], play: 'Change the sizes. See which part is counted twice.', r: [
    ['Either = A + B − both', 'Those in both were counted twice, so take them away once.'],
    ['Fill from the inside out', 'First the middle, then the pairs, then the singles.'],
    ['Three: singles − pairs + all three', 'A + B + C − AB − BC − CA + ABC.'],
    ['Only A = A − both', '“Likes tea” includes those who like both. “Likes only tea” does not.'],
    ['Least overlap: A + B − all', 'If it is negative, the least is 0. The most is the smaller group.'],
    ['Outside = all − at least one', 'Do not forget those who are in no circle.']] },
  seat: { n: 'Seating', full: 'Order, seating, directions, family', sec: 110, need: [], play: 'Place the people one clue at a time, and watch how few orders are left.', r: [
    ['Draw it. Always', 'A row, a circle, a small map or a family tree. Never in your head.'],
    ['Start with the fixed clue', '“At the left end” before “next to”. “Not” clues come last.'],
    ['Two cases? Draw both', 'Go on with both until one breaks.'],
    ['Facing the centre: left is clockwise', 'Your left hand points clockwise. Facing outside it is the other way round.'],
    ['From top + from bottom − 1', '= all people, because the person was counted twice.'],
    ['Walks: add east and north apart', 'The straight way home is then a² + b² = c².']] },
/* ---- space ---- */
  turn: { n: 'Turning', full: 'Turning, mirroring, scaling', sec: 60, need: [], play: 'Turn and mirror the figure with the buttons. Find out what order does.', r: [
    ['Follow one corner', 'Pick the oddest corner. Where does it go? Then check its neighbour.'],
    ['Turning keeps the hand', 'Mirroring changes it. No turn makes a mirror image from an L.'],
    ['Upright mirror: left and right swap', 'Level mirror: top and bottom swap. Both together are a half turn.'],
    ['Clock in the mirror: 12:00 − time', '3:20 in the mirror is really 8:40.'],
    ['Order matters', 'First turn then mirror is not the same as first mirror then turn.'],
    ['Scale k: length × k, area × k²', 'The angles stay the same.']] },
  fold: { n: 'Folding', full: 'Paper folding and cutting', sec: 75, need: ['turn'], play: 'Fold, punch, and open it one step at a time.', r: [
    ['Open backwards', 'Undo the last fold first.'],
    ['Each opening is a mirror', 'Every hole gets a partner at the same distance on the other side of the fold.'],
    ['Count: holes × layers', 'One fold 2 layers, two folds 4, three folds 8. This throws out options quickly.'],
    ['On the fold: one hole, not two', 'A cut on the fold line opens to a single shape.'],
    ['Near the fold: near the middle', 'Near the open edge it lands near the border of the sheet.']] },
  fit: { n: 'Fitting', full: 'Fitting pieces and patterns', sec: 75, need: ['turn'], play: 'Lay the pieces on the board. Turn them until they fill it.', r: [
    ['Count the squares first', 'The areas must match. Sometimes this alone gives the answer.'],
    ['Start at the tightest corner', 'Where only one position works, you have no choice. That is good.'],
    ['Turned or turned over?', 'Read what is allowed. A turned-over L is a different piece.'],
    ['Colour it like a chessboard', 'A domino always covers one dark and one light square.'],
    ['One line, no lifting', 'Count the points where an odd number of lines meet. 0 or 2: possible. More: not.'],
    ['Count by size', 'All 1 × 1 squares, then all 2 × 2, then 3 × 3. An n × n grid has 1² + 2² + … + n².']] },
  cube: { n: 'Cubes', full: 'Cubes, nets, views', sec: 85, need: ['turn'], play: 'Fold the net step by step and see which faces meet.', r: [
    ['In a row: skip one, opposite', 'Two faces of a net with one between them in a straight line are opposite.'],
    ['Opposite faces never show together', 'This throws out most wrong cubes.'],
    ['Then go around a corner', 'Three faces around one corner, clockwise on the net and on the cube: same order.'],
    ['Painted n × n × n', '3 faces: 8. 2 faces: 12(n − 2). 1 face: 6(n − 2)². None: (n − 2)³.'],
    ['A view shows the highest stack', 'Of each line you only see the tallest. Most cubes: the smaller of both views in each field.'],
    ['Count by columns', 'Write the height on each top and add. Hidden cubes are then counted too.']] },
  figs: { n: 'Figures', full: 'Figure series and matrices', sec: 75, need: ['turn'], play: 'Choose the steps yourself and see what series comes out.', r: [
    ['One thing at a time', 'Place, turn, number, filling, size. Follow one and forget the rest.'],
    ['Each sign has its own step', 'The dot may move by 2 and the square by 3. Use one to throw out options.'],
    ['Matrix: along the row, down the column', 'What stays the same? What changes? Each kind once in every row?'],
    ['Lay one on the other', 'Third figure = first plus second, or only what they share, or only what they do not share.'],
    ['Odd one out: count, mirror, join', 'Number of parts, mirror lines, in one piece or not.']] },
});
if (typeof module !== 'undefined' && module) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
