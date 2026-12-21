/* Symbolization bank. Each item is an English sentence, a key (what each letter means),
   and one correct answer. Any formula that is logically equivalent to the answer counts,
   so the answer here is only the one shown after a solve. `tip` explains the usual trap. */

const S = (id, s, key, a, tip) => ({ id, s, key, a, tip });

export const SYM_SETS = [
  {
    id: 'sym-basics', title: 'Names and connectives', blurb: 'Sentences about named things, joined with and, or, not, if.',
    items: [
      S('sb1', 'Alice is a doctor.', [['D(x)', 'x is a doctor'], ['a', 'Alice']], 'D(a)', 'A name becomes a constant, a property becomes a predicate letter.'),
      S('sb2', 'Alice is a doctor but Bob is not.', [['D(x)', 'x is a doctor'], ['a', 'Alice'], ['b', 'Bob']], 'D(a) ∧ ¬D(b)', '"But" is just "and" with a contrast.'),
      S('sb3', 'If Carla is tall, then Dan is tall.', [['T(x)', 'x is tall'], ['c', 'Carla'], ['d', 'Dan']], 'T(c) → T(d)', 'The if-part goes on the left of →.'),
      S('sb4', 'Either Alice or Bob is happy.', [['H(x)', 'x is happy'], ['a', 'Alice'], ['b', 'Bob']], 'H(a) ∨ H(b)', 'Split the subject: Alice is happy or Bob is happy.'),
      S('sb5', 'Neither Alice nor Bob is happy.', [['H(x)', 'x is happy'], ['a', 'Alice'], ['b', 'Bob']], '¬H(a) ∧ ¬H(b)', '"Neither A nor B" means not A and not B, or equally ¬(A ∨ B).'),
      S('sb6', 'Bob is happy only if Alice is.', [['H(x)', 'x is happy'], ['a', 'Alice'], ['b', 'Bob']], 'H(b) → H(a)', '"A only if B" is A → B. The part after "only if" goes on the right.'),
      S('sb7', 'Bob passed if Alice did.', [['P(x)', 'x passed'], ['a', 'Alice'], ['b', 'Bob']], 'P(a) → P(b)', '"A if B" is B → A. The part after a plain "if" goes on the left.'),
      S('sb8', 'Alice is happy unless Bob is sad.', [['H(x)', 'x is happy'], ['S(x)', 'x is sad'], ['a', 'Alice'], ['b', 'Bob']], 'H(a) ∨ S(b)', '"A unless B" is A ∨ B, which is the same as ¬B → A.'),
      S('sb9', 'Alice is happy if and only if Bob is.', [['H(x)', 'x is happy'], ['a', 'Alice'], ['b', 'Bob']], 'H(a) ↔ H(b)', '"If and only if" is ↔.'),
      S('sb10', 'Not both Alice and Bob passed.', [['P(x)', 'x passed'], ['a', 'Alice'], ['b', 'Bob']], '¬(P(a) ∧ P(b))', '"Not both" puts the negation outside the "and". Compare "neither".'),
    ],
  },
  {
    id: 'sym-quant', title: 'All, some, no', blurb: 'Quantified sentences about kinds of things.',
    items: [
      S('sq1', 'Everything is physical.', [['P(x)', 'x is physical']], '∀x P(x)'),
      S('sq2', 'Something is red.', [['R(x)', 'x is red']], '∃x R(x)'),
      S('sq3', 'All dogs are mammals.', [['D(x)', 'x is a dog'], ['M(x)', 'x is a mammal']], '∀x(D(x) → M(x))', '"All A are B" uses → inside ∀. With ∧ it would say everything is a dog.'),
      S('sq4', 'Some dogs bark.', [['D(x)', 'x is a dog'], ['B(x)', 'x barks']], '∃x(D(x) ∧ B(x))', '"Some A are B" uses ∧ inside ∃. With → it would be true as soon as one thing isn\'t a dog.'),
      S('sq5', 'No cat is a dog.', [['C(x)', 'x is a cat'], ['D(x)', 'x is a dog']], '∀x(C(x) → ¬D(x))', '"No A is B" is ∀x(A → ¬B), or equally ¬∃x(A ∧ B).'),
      S('sq6', 'Some cats are not friendly.', [['C(x)', 'x is a cat'], ['F(x)', 'x is friendly']], '∃x(C(x) ∧ ¬F(x))'),
      S('sq7', 'Not all birds fly.', [['B(x)', 'x is a bird'], ['F(x)', 'x flies']], '¬∀x(B(x) → F(x))', '"Not all A are B" means some A is not B: ∃x(A ∧ ¬B).'),
      S('sq8', 'Nothing is perfect.', [['P(x)', 'x is perfect']], '¬∃x P(x)'),
      S('sq9', 'There are no friendly tigers.', [['T(x)', 'x is a tiger'], ['F(x)', 'x is friendly']], '¬∃x(T(x) ∧ F(x))'),
      S('sq10', 'Every student who studies passes.', [['S(x)', 'x is a student'], ['T(x)', 'x studies'], ['P(x)', 'x passes']], '∀x((S(x) ∧ T(x)) → P(x))', 'A relative clause ("who studies") joins the subject with ∧.'),
      S('sq11', 'Some student is either lazy or tired.', [['S(x)', 'x is a student'], ['L(x)', 'x is lazy'], ['T(x)', 'x is tired']], '∃x(S(x) ∧ (L(x) ∨ T(x)))'),
      S('sq12', 'All apples and oranges are fruit.', [['A(x)', 'x is an apple'], ['O(x)', 'x is an orange'], ['F(x)', 'x is fruit']], '∀x((A(x) ∨ O(x)) → F(x))', 'Nothing is both an apple and an orange. The "and" here means apples are fruit and oranges are fruit, which is (A ∨ O) → F.'),
      S('sq13', 'Every dog that barks is loud or annoying.', [['D(x)', 'x is a dog'], ['B(x)', 'x barks'], ['L(x)', 'x is loud'], ['N(x)', 'x is annoying']], '∀x((D(x) ∧ B(x)) → (L(x) ∨ N(x)))'),
      S('sq14', 'If everything is red, then Alice is red.', [['R(x)', 'x is red'], ['a', 'Alice']], '∀x R(x) → R(a)', 'The ∀ covers only the if-part here.'),
    ],
  },
  {
    id: 'sym-tricky', title: 'Tricky words', blurb: 'Only, any, a, none but, all and only.',
    items: [
      S('st1', 'Only students may vote.', [['S(x)', 'x is a student'], ['V(x)', 'x may vote']], '∀x(V(x) → S(x))', '"Only A are B" is ∀x(B → A). It reverses "All A are B".'),
      S('st2', 'None but the brave deserve the fair.', [['B(x)', 'x is brave'], ['D(x)', 'x deserves the fair']], '∀x(D(x) → B(x))', '"None but A are B" is the same as "Only A are B".'),
      S('st3', 'Only dogs and cats are allowed.', [['D(x)', 'x is a dog'], ['C(x)', 'x is a cat'], ['L(x)', 'x is allowed']], '∀x(L(x) → (D(x) ∨ C(x)))', 'Anything allowed is a dog or a cat. Nothing is both, so ∧ would be wrong.'),
      S('st4', 'All and only mammals nurse their young.', [['M(x)', 'x is a mammal'], ['N(x)', 'x nurses its young']], '∀x(M(x) ↔ N(x))', '"All and only" gives both directions, so ↔.'),
      S('st5', 'A whale is a mammal.', [['W(x)', 'x is a whale'], ['M(x)', 'x is a mammal']], '∀x(W(x) → M(x))', 'A generic "a" talks about every whale.'),
      S('st6', 'Any student can pass.', [['S(x)', 'x is a student'], ['P(x)', 'x can pass']], '∀x(S(x) → P(x))', 'Outside an if-part, "any" means every.'),
      S('st7', 'If anything is broken, Alice is upset.', [['B(x)', 'x is broken'], ['U(x)', 'x is upset'], ['a', 'Alice']], '∃x B(x) → U(a)', 'Inside an if-part, "anything" means something: if there is a broken thing.'),
      S('st8', 'If something is broken, it gets fixed.', [['B(x)', 'x is broken'], ['F(x)', 'x gets fixed']], '∀x(B(x) → F(x))', '"It" points back to the broken thing, so the quantifier must cover both parts. That makes it every broken thing.'),
      S('st9', 'Students pass only if they study.', [['S(x)', 'x is a student'], ['P(x)', 'x passes'], ['T(x)', 'x studies']], '∀x(S(x) → (P(x) → T(x)))', 'For each student, passing → studying.'),
      S('st10', 'Not every student is lazy, but some are.', [['S(x)', 'x is a student'], ['L(x)', 'x is lazy']], '¬∀x(S(x) → L(x)) ∧ ∃x(S(x) ∧ L(x))'),
    ],
  },
  {
    id: 'sym-rel', title: 'Relations', blurb: 'Two-place predicates and quantifier order.',
    items: [
      S('sr1', 'Alice loves Bob.', [['L(x, y)', 'x loves y'], ['a', 'Alice'], ['b', 'Bob']], 'L(a, b)', 'The order of the slots matters: the lover first.'),
      S('sr2', 'Bob is loved by Alice.', [['L(x, y)', 'x loves y'], ['a', 'Alice'], ['b', 'Bob']], 'L(a, b)', 'Passive voice: the one doing the loving still goes first.'),
      S('sr3', 'Alice loves herself.', [['L(x, y)', 'x loves y'], ['a', 'Alice']], 'L(a, a)'),
      S('sr4', 'Everyone loves Alice.', [['L(x, y)', 'x loves y'], ['a', 'Alice']], '∀x L(x, a)', 'Treat everything in the domain as a person.'),
      S('sr5', 'Alice loves someone.', [['L(x, y)', 'x loves y'], ['a', 'Alice']], '∃x L(a, x)'),
      S('sr6', 'Nobody loves Bob.', [['L(x, y)', 'x loves y'], ['b', 'Bob']], '¬∃x L(x, b)'),
      S('sr7', 'Everyone loves someone.', [['L(x, y)', 'x loves y']], '∀x∃y L(x, y)', 'Each person may love a different someone, so ∀ comes first.'),
      S('sr8', 'Someone loves everyone.', [['L(x, y)', 'x loves y']], '∃x∀y L(x, y)'),
      S('sr9', 'There is someone whom everyone loves.', [['L(x, y)', 'x loves y']], '∃y∀x L(x, y)', 'One person is loved by all, so ∃ comes first. Compare "Everyone loves someone".'),
      S('sr10', 'Everyone is loved by someone.', [['L(x, y)', 'x loves y']], '∀x∃y L(y, x)'),
      S('sr11', 'Everyone who loves Alice loves Bob.', [['L(x, y)', 'x loves y'], ['a', 'Alice'], ['b', 'Bob']], '∀x(L(x, a) → L(x, b))'),
      S('sr12', 'Every student admires some teacher.', [['S(x)', 'x is a student'], ['T(x)', 'x is a teacher'], ['A(x, y)', 'x admires y']], '∀x(S(x) → ∃y(T(y) ∧ A(x, y)))', '"All A are B" outside, "some A are B" inside.'),
      S('sr13', 'Some teacher is admired by every student.', [['S(x)', 'x is a student'], ['T(x)', 'x is a teacher'], ['A(x, y)', 'x admires y']], '∃y(T(y) ∧ ∀x(S(x) → A(x, y)))'),
      S('sr14', 'Love is always returned.', [['L(x, y)', 'x loves y']], '∀x∀y(L(x, y) → L(y, x))', 'Whenever x loves y, y loves x.'),
      S('sr15', 'Every dog chases some cat that chases it back.', [['D(x)', 'x is a dog'], ['C(x)', 'x is a cat'], ['H(x, y)', 'x chases y']], '∀x(D(x) → ∃y(C(y) ∧ H(x, y) ∧ H(y, x)))'),
      S('sr16', 'Anyone who helps everyone is helped by everyone.', [['H(x, y)', 'x helps y']], '∀x(∀y H(x, y) → ∀y H(y, x))'),
    ],
  },
  {
    id: 'sym-id', title: 'Identity and counting', blurb: 'Is, other than, only, at least, at most, exactly.',
    items: [
      S('si1', 'Clark Kent is Superman.', [['c', 'Clark Kent'], ['s', 'Superman']], 'c = s', 'The "is" of identity becomes =.'),
      S('si2', 'Alice is not Bob.', [['a', 'Alice'], ['b', 'Bob']], '¬(a = b)'),
      S('si3', 'Alice loves someone other than herself.', [['L(x, y)', 'x loves y'], ['a', 'Alice']], '∃x(L(a, x) ∧ ¬(x = a))'),
      S('si4', 'Everyone other than Alice is happy.', [['H(x)', 'x is happy'], ['a', 'Alice']], '∀x(¬(x = a) → H(x))'),
      S('si5', 'Only Alice is happy.', [['H(x)', 'x is happy'], ['a', 'Alice']], 'H(a) ∧ ∀x(H(x) → x = a)', 'Two claims: Alice is happy, and anything happy is Alice.'),
      S('si6', 'There are at least two dogs.', [['D(x)', 'x is a dog']], '∃x∃y(D(x) ∧ D(y) ∧ ¬(x = y))', 'Two variables can name the same object, so say they differ.'),
      S('si7', 'There is at most one dog.', [['D(x)', 'x is a dog']], '∀x∀y((D(x) ∧ D(y)) → x = y)', 'Any two dogs are the same dog. This is true when there are no dogs.'),
      S('si8', 'There is exactly one dog.', [['D(x)', 'x is a dog']], '∃x(D(x) ∧ ∀y(D(y) → y = x))', 'At least one, and every dog is that one.'),
      S('si9', 'Alice is the only student who passed.', [['S(x)', 'x is a student'], ['P(x)', 'x passed'], ['a', 'Alice']], 'S(a) ∧ P(a) ∧ ∀x((S(x) ∧ P(x)) → x = a)'),
      S('si10', 'There are exactly two moons.', [['M(x)', 'x is a moon']], '∃x∃y(M(x) ∧ M(y) ∧ ¬(x = y) ∧ ∀z(M(z) → (z = x ∨ z = y)))', 'At least two different moons, and every moon is one of them.'),
    ],
  },
];

export const SYM_ALL = SYM_SETS.flatMap((s) => s.items.map((it, i) => ({ ...it, set: s.id, setTitle: s.title, idx: i, total: s.items.length })));

/* Common patterns, for the Learn tab */
export const PATTERNS = [
  ['All A are B', '∀x(A(x) → B(x))'],
  ['Some A are B', '∃x(A(x) ∧ B(x))'],
  ['No A are B', '∀x(A(x) → ¬B(x))'],
  ['Not all A are B', '∃x(A(x) ∧ ¬B(x))'],
  ['Only A are B', '∀x(B(x) → A(x))'],
  ['P only if Q', 'P → Q'],
  ['P unless Q', 'P ∨ Q'],
  ['At least two A', '∃x∃y(A(x) ∧ A(y) ∧ ¬(x = y))'],
  ['At most one A', '∀x∀y((A(x) ∧ A(y)) → x = y)'],
  ['Exactly one A', '∃x(A(x) ∧ ∀y(A(y) → y = x))'],
];
