/* Stops on the line, with their one-line rules. r = [big line, one short sentence]. sec = target seconds per question. */
window.LINES = [
  { id: 'quick', name: 'Quick marks', c: 'red', stops: ['ineq', 'syll', 'code', 'series', 'word', 'machine'] },
  { id: 'figure', name: 'Figure it out', c: 'blue', stops: ['dir', 'blood', 'rank', 'ds'] },
  { id: 'puzzle', name: 'Puzzles', c: 'gold', stops: ['row', 'ring', 'stack', 'sched', 'group', 'mix'] },
  { id: 'judge', name: 'Read and judge', c: 'plum', stops: ['assume', 'argue', 'infer', 'action', 'passage'] },
];
window.STOPS = {
  ineq: { n: 'Inequality', full: 'Inequality', sec: 25, play: 'Tap a sign to change it. Tap two letters to compare them.', r: [
    ['A > B ≥ C → A > C', 'Signs pointing the same way join up. One strict sign on the path makes the answer strict.'],
    ['A > B < C → nothing', 'If the signs clash anywhere between two letters, no relation is fixed.'],
    ['A ≥ B = C → A ≥ C', 'Never upgrade ≥ to >. This is the most common trap.'],
    ['Either–or', 'Same two letters, neither certain alone, and together they cover every case left: from A ≥ B, “A > B” or “A = B”.'],
    ['Start from the conclusion', 'Trace only the path between its two letters. Skip the rest of the statement.']] },
  syll: { n: 'Syllogism', full: 'Syllogism', sec: 35, play: 'Change either statement and watch which areas empty out.', r: [
    ['“Only a few A are B”', 'Means some A are B and some A are not B. So “All A are B” is impossible.'],
    ['“Only A are B”', 'Flip it: all B are A.'],
    ['Certain = every picture', 'A normal conclusion must hold in every diagram you can draw. A possibility needs just one.'],
    ['All + All = All', 'All + No = No. Some + All = Some. Some + No = Some not. All + Some and Some + Some give nothing certain.'],
    ['Either–or pairs', '“Some” with “No”, or “All” with “Some not”: same two terms, and neither certain alone.']] },
  code: { n: 'Coding', full: 'Coding and decoding', sec: 45, play: 'Type a word and stack the rules to see how a code is built.', r: [
    ['E J O T Y', '5, 10, 15, 20, 25. Count from the nearest one and you never count from A.'],
    ['Opposites add to 27', 'A–Z, B–Y, C–X … Position + opposite position = 27.'],
    ['Match the footprint', 'In a code language, a word and its code appear in exactly the same lines.'],
    ['Shift by hand', 'Write the gap under each letter. No pattern? Try the word backwards, then opposites.'],
    ['Conditions first', 'With a code table, look only at the first and last letters, pick the condition, then code the middle directly.']] },
  series: { n: 'Series', full: 'Letter, number and symbol series', sec: 35, play: 'Choose a three-in-a-row pattern. Matches light up.', r: [
    ['Same word: subtract', '5th to the left of the 12th from the left = 7th from the left.'],
    ['Different words: add', '5th to the left of the 12th from the right = 17th from the right.'],
    ['Slide a window of three', 'For “preceded by … followed by”, move three elements at a time and check the middle one.'],
    ['Drop first, then count', 'Strike out what is dropped before you count any position.'],
    ['Letter pairs', 'Number the letters. A pair fits when the alphabet gap equals the word gap. Read whether both directions count.']] },
  word: { n: 'Words', full: 'Words, digits and analogies', sec: 40, play: 'Type a word. See what sorting and shifting do to it.', r: [
    ['Write it twice', 'Original on top, new order below. Then compare column by column.'],
    ['Rearrange once, at the end', 'Change every letter first, then sort. Sorting first gives a different answer.'],
    ['Vowels: A E I O U', 'Mark them before you shift anything. Y is a consonant.'],
    ['Four letters, several words', 'Fix the vowel in each place in turn, then try the consonants around it.'],
    ['Analogy = same moves', 'Write the shift for each letter, such as +2, −1, +3. Check it on both given pairs.']] },
  machine: { n: 'Machine', full: 'Machine input and output', sec: 60, play: 'Press Next step. Work out the rule before you reveal it.', r: [
    ['Read the last step first', 'It shows the finished pattern: which end, which order.'],
    ['Then read step I', 'What moved, and to which end? That is the whole rule.'],
    ['Did a number change?', 'Compare numbers with the input. RBI-level sets often add or subtract 1.'],
    ['Jump to step k', 'Place the first k picks, then copy everything else in its old order. Do not write every step.']] },
  dir: { n: 'Direction', full: 'Direction and distance', sec: 40, play: 'Walk around. Distance and direction update as you go.', r: [
    ['Right turn = clockwise', 'North → east → south → west.'],
    ['Cancel, then Pythagoras', 'Subtract south from north and west from east. Two numbers are left.'],
    ['3-4-5 · 5-12-13 · 8-15-17', 'Learn these and 7-24-25, with their multiples.'],
    ['“A from B”', 'Stand at B and look at A. Reading it backwards flips the answer.'],
    ['Shadows', 'Morning shadow points west. Evening shadow points east.']] },
  blood: { n: 'Relations', full: 'Blood relations', sec: 40, play: 'Change the links. The tree and the answer redraw.', r: [
    ['Draw three floors', 'Parents above, children below, couples and siblings side by side.'],
    ['A name has no gender', 'Only words like son, wife or aunt fix it. If nothing does, the answer is “cannot be determined”.'],
    ['Start from “my”', 'In photo questions, solve the innermost phrase first: my father’s only son = me or my brother.'],
    ['In-laws', 'Brother-in-law: spouse’s brother or sister’s husband. Daughter-in-law: son’s wife.']] },
  rank: { n: 'Ranking', full: 'Order and ranking', sec: 35, play: 'Move the sliders and compare the two possible rows.', r: [
    ['Total = left + right − 1', 'For one person, counted from both ends.'],
    ['Between = total − left − right', 'For two people who have not crossed. If they crossed: left + right − total − 2.'],
    ['Max and min', 'With k people between: max = left + right + k, min = left + right − k − 2.'],
    ['Interchange', 'New place from the left + the other person’s old place from the right − 1 = total.'],
    ['Heights', 'Draw a line. “Only two are taller” fixes third place at once.']] },
  ds: { n: 'Sufficiency', full: 'Data sufficiency', sec: 55, play: 'Answer three yes/no questions. The option picks itself.', r: [
    ['I alone. II alone. Then both.', 'Always in this order. Combine only if both fail alone.'],
    ['Enough = one answer', 'A definite “no” is also an answer. Two possible answers means not enough.'],
    ['Do not solve it', 'You need to know whether it can be solved, not the value.'],
    ['Forget statement I', 'The classic slip is using I while testing II.']] },
  row: { n: 'Rows', full: 'Rows: one, two and mixed facing', sec: 80, r: [
    ['Fewest cases first', 'Begin with ends, fixed places and long gaps. They leave the fewest options.'],
    ['South flips hands', 'Facing south, a person’s right is on your left.'],
    ['Link the next clue', 'Pick the clue that shares a name with what is already placed.'],
    ['Two cases? Draw both', 'Carry them side by side until a clue kills one.'],
    ['“Not” clues last', 'They rarely place anyone. Use them to finish.']] },
  ring: { n: 'Tables', full: 'Round and square tables', sec: 80, r: [
    ['Facing in: right = anticlockwise', 'Put anyone at the bottom and start. Rotation does not matter.'],
    ['Facing out: right = clockwise', 'Check facing before every left or right.'],
    ['Opposite = 4 seats away', 'With eight seats. Neighbours of opposites are quick wins.'],
    ['Square table', 'Corner or side first. Corners always sit next to sides, never next to corners.']] },
  stack: { n: 'Floors', full: 'Floors, boxes and flats', sec: 80, r: [
    ['Draw it as it stands', 'Top floor on top. Never flip it in your head.'],
    ['“Between” has two cases', 'Above or below. “Above with two between” has one.'],
    ['As many above as below', 'The two people sit at mirror places.'],
    ['Flats', 'Use “same-lettered flat” and “same floor” clues first. They lock two people together.']] },
  sched: { n: 'Dates', full: 'Days, months, dates and years', sec: 80, r: [
    ['31 days', 'Jan, Mar, May, Jul, Aug, Oct, Dec. Mark them before reading clues.'],
    ['Write the ages first', 'Beside each birth year, write the age. Age clues then become a scan.'],
    ['Blocks', '“Immediately after” makes a pair. Slide the pair through the free places.'],
    ['Count the people, not the days', 'With two dates a month, “two people between” crosses months.']] },
  group: { n: 'Groups', full: 'Groups and unknown rows', sec: 80, r: [
    ['Use the size limits', 'Two or three in each group: once a group has three, it is shut.'],
    ['“Works only with”', 'That makes a group of exactly two. It is the strongest clue in the set.'],
    ['Unknown row length', 'Hang everyone on one person, then use the clues from both ends to get the total.'],
    ['Two detail columns', 'Settle groups first, then match the second detail.']] },
  mix: { n: 'Mixed sets', full: 'Vacant seats, families and three details', sec: 100, r: [
    ['Draw every seat, empty ones too', 'Put a cross on a seat that must be vacant. A count of seats includes it.'],
    ['Read the family first', 'Draw the family tree before the seats. Then swap each relation for a name.'],
    ['Three details: use a table', 'One row for each person, one column for each detail. Fill in, never rewrite.'],
    ['Chain the clues', 'Follow one person through all the columns before you start another.']] },
  assume: { n: 'Assumptions', full: 'Assumptions and arguments', sec: 50, play: 'Flip each assumption to its opposite. Does the argument survive?', r: [
    ['Negation test', 'Make it false. If the argument collapses, it was assumed.'],
    ['Suspect strong words', 'Only, all, never, best, everyone: usually more than the argument needs.'],
    ['A plan assumes it can work', 'Any advice, notice or scheme assumes that it can change something.'],
    ['Strong argument', 'Relevant and shows a real effect. Copying others, slogans and trivial points are weak.']] },
  argue: { n: 'Strengthen', full: 'Strengthen, weaken and flaws', sec: 55, play: 'The claim: the machine cut the queues. Which way does each fact push?', r: [
    ['Find the claim, then the gap', 'Say it in one line: “X happened, so Y.” The right option speaks about the word “so”.'],
    ['Weaken = another cause', 'Something else changed at the same time, or the effect came first.'],
    ['Strengthen = close the gap', 'The same result in a fair comparison, or a rival cause ruled out.'],
    ['Name the flaw', 'Small sample, popular so good, attack on the person, only two choices, order taken as cause.'],
    ['Explain a puzzle', 'The right option makes both facts true together. It never denies one of them.']] },
  infer: { n: 'Inference', full: 'Inference and conclusions', sec: 50, play: 'For each line, ask: could it still be false?', r: [
    ['Must, not may', 'An inference is true every time the passage is true. Likely is not enough.'],
    ['Weaken a cause', 'Look for another cause, a reversed cause, a biased group, or a changed way of counting.'],
    ['Share is not amount', 'A smaller percentage of a bigger total can be a bigger number.'],
    ['EXCEPT', 'Label every option “helps” or “hurts”. The odd one out is the answer.']] },
  action: { n: 'Actions', full: 'Course of action, cause and effect', sec: 45, play: 'Run each step through three filters.', r: [
    ['Three filters', 'Practical? In proportion? Acts on the cause or the harm? Three yeses and it follows.'],
    ['Extreme steps fail', 'Ban, shut down, stop everything: almost never.'],
    ['Both can follow', 'If two good steps can be done together, choose both.'],
    ['Cause comes first', 'Check the dates. If neither causes the other, look for one cause behind both.']] },
  passage: { n: 'Passages', full: 'Short passages', sec: 60, play: 'Read the passage, then test each statement against it.', r: [
    ['Read once, for the skeleton', 'What changed, what did not, and what the writer thinks about it.'],
    ['Main point = the whole text', 'An option that covers one sentence is too small. One that adds advice is too big.'],
    ['Watch “but” and “though”', 'The writer’s own view usually comes right after it.'],
    ['Stay inside the text', 'True in real life is not enough. It must follow from these lines.']] },
};
window.JUDGE = {
  assume: { s: 'The bank should open a branch in Town R, because many people there have no bank account.', b: 'Flip it', items: [
    ['Some people in Town R would use a bank branch.', 'Nobody in Town R would use a bank branch.', 1, 'The plan becomes pointless. It was assumed.'],
    ['Town R has more people than any nearby town.', 'Town R is smaller than a nearby town.', 0, 'The plan still makes sense. Not assumed.'],
    ['Opening a branch there is possible for the bank.', 'The bank cannot open a branch there.', 1, 'The advice falls apart. It was assumed.'],
    ['Every person in Town R wants an account.', 'A few people there do not want one.', 0, 'The rest can still benefit. “Every” was too much.']] },
  infer: { s: 'Every loan above ₹10 lakh is checked by a senior officer. Loan 47 was not checked by a senior officer.', b: 'Could it be false?', items: [
    ['Loan 47 is not above ₹10 lakh.', 'No. If it were, a senior officer would have checked it.', 1, 'Must be true: a valid inference.'],
    ['Loan 47 was never checked by anyone.', 'Yes. A junior officer may have checked it.', 0, 'Only “may be”. Not an inference.'],
    ['Senior officers check only loans above ₹10 lakh.', 'Yes. They may check smaller loans too.', 0, 'The rule runs one way. Not an inference.'],
    ['Loan 47 is a risky loan.', 'Yes. Risk is never mentioned.', 0, 'New information. Not an inference.']] },
  action: { s: 'Several customers fell on the wet floor at a bank’s entrance this week.', b: 'Run the filters', items: [
    ['Put down anti-slip mats and a warning sign.', 'Practical ✓  In proportion ✓  Acts on the cause ✓', 1, 'It follows.'],
    ['Shut the branch until the rainy season ends.', 'Practical ✗  In proportion ✗  Acts on the cause ✗', 0, 'Extreme. It does not follow.'],
    ['Find out where the water comes from and fix it.', 'Practical ✓  In proportion ✓  Acts on the cause ✓', 1, 'It follows. Both good steps can be taken.'],
    ['Ask customers to stop visiting the branch.', 'Practical ✗  In proportion ✗  Acts on the cause ✗', 0, 'It punishes the people who were hurt.']] },
  argue: { s: 'Queues at a branch became shorter in the month after it installed a token machine. So the machine shortened the queues.', b: 'Which way?', items: [
    ['A new branch opened next door in the same month.', 'Weakens', 0, 'Another cause can explain the shorter queues.'],
    ['A similar branch without a machine saw no change in its queues.', 'Strengthens', 1, 'A fair comparison: only the machine differs.'],
    ['The machine prints tokens in two languages.', 'Neither', 0, 'True or not, it says nothing about the queues.'],
    ['The number of customers stayed the same in that month.', 'Strengthens', 1, 'It rules out a rival cause: fewer customers.']] },
  passage: { s: 'A town made its library free for children. Visits by children doubled, but the number of books they borrowed did not change. The librarian calls the scheme a success, because its aim was to give children a quiet place to study.', b: 'Does it follow?', items: [
    ['On average, a child now borrows fewer books per visit.', 'Yes', 1, 'Twice the visits with the same number of books: half as many books a visit.'],
    ['The scheme failed, because borrowing did not rise.', 'No', 0, 'The stated aim was a place to study, not more borrowing.'],
    ['Children in the town read less than before.', 'No', 0, 'They may read inside the library. The text does not say.'],
    ['The librarian judges the scheme by its aim.', 'Yes', 1, 'That is exactly the reason given after “because”.']] },
};
