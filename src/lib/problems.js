/* Problem library. Every argument here is invalid; the test script checks that
   a countermodel exists for each one. `t` is the trick it teaches, `d` difficulty 1-3. */

export const TRICKS = {
  vacuous: { name: 'Vacuous truth', tip: 'A conditional with a false if-part is true. Make the antecedent empty and a "∀x(… → …)" premise comes true for free.' },
  witness: { name: 'Separate witnesses', tip: 'Two "there exists" premises can be made true by two different objects. Nothing forces them to be the same one.' },
  scope: { name: 'Quantifier order', tip: '∀x∃y says each x has its own y. ∃y∀x says one y works for every x. Give each object a different partner.' },
  constants: { name: 'Constants', tip: 'A premise about one named object says nothing about others, and two names can point to the same object.' },
  relations: { name: 'Relations', tip: 'A relation has only the properties the premises force on it. Check symmetry, reflexivity and transitivity one pair at a time.' },
  identity: { name: 'Counting with =', tip: 'Formulas with = count objects. "∃x∃y ¬(x = y)" means at least two things. Pick the domain size first.' },
  connectives: { name: 'Connectives', tip: 'Split "or" cases across different objects, and remember ↔ is false when its sides differ.' },
};

const P = (id, t, d, p, c) => ({ id, t, d, p, c });

export const SETS = [
  {
    id: 'practice', title: 'Practice set', blurb: 'Ten warm-ups covering every core trick.', hue: 'iris',
    items: [
      P('p1', 'vacuous', 1, ['∀x(F(x) → G(x))', '∃x G(x)'], '∃x F(x)'),
      P('p2', 'witness', 1, ['∃x P(x)', '∃x Q(x)'], '∃x(P(x) ∧ Q(x))'),
      P('p3', 'connectives', 2, ['∀x(H(x) ∨ K(x))'], '∀x H(x) ∨ ∀x K(x)'),
      P('p4', 'vacuous', 2, ['∃x(M(x) → N(x))'], '∃x(M(x) ∧ N(x))'),
      P('p5', 'relations', 1, ['R(a, b)', 'R(b, c)'], 'R(a, c)'),
      P('p6', 'scope', 2, ['∀x∃y S(x, y)'], '∃y∀x S(x, y)'),
      P('p7', 'relations', 2, ['∀x(W(x) → ∃y L(x, y))', 'W(a)'], 'L(a, a)'),
      P('p8', 'relations', 2, ['∀x∀y(R(x, y) → R(y, x))', '∃x R(x, a)'], 'R(a, a)'),
      P('p9', 'connectives', 3, ['∀x(F(x) ↔ G(x)) → ∃x H(x)', '¬∃x F(x)'], '∃x H(x)'),
      P('p10', 'identity', 2, ['∃x∃y ¬(x = y)'], '∃x∃y∃z(¬(x = y) ∧ ¬(y = z) ∧ ¬(x = z))'),
    ],
  },
  {
    id: 'course', title: 'Course set', blurb: 'The ten questions from your problem sheet.', hue: 'mint',
    items: [
      P('q1', 'vacuous', 1, ['∀x(A(x) → B(x))'], '∃x B(x)'),
      P('q2', 'vacuous', 1, ['∀x(R(x) → D(x))', '∀x(R(x) → F(x))'], '∃x(D(x) ∧ F(x))'),
      P('q3', 'vacuous', 1, ['∃x(P(x) → Q(x))'], '∃x P(x)'),
      P('q4', 'constants', 1, ['N(a) ∧ N(b) ∧ N(c)'], '∀x N(x)'),
      P('q5', 'relations', 2, ['R(d, e)', '∃x R(x, d)'], 'R(e, d)'),
      P('q6', 'witness', 2, ['∃x(E(x) ∧ F(x))', '∃x F(x) → ∃x G(x)'], '∃x(E(x) ∧ G(x))'),
      P('q7', 'relations', 2, ['∀x O(x, c)', '∀x O(c, x)'], '∀x O(x, x)'),
      P('q8', 'witness', 2, ['∃x(J(x) ∧ K(x))', '∃x ¬K(x)', '∃x ¬J(x)'], '∃x(¬J(x) ∧ ¬K(x))'),
      P('q9', 'constants', 3, ['L(a, b) → ∀x L(x, b)', '∃x L(x, b)'], 'L(b, b)'),
      P('q10', 'identity', 2, ['∀x(D(x) → ∃y T(y, x))'], '∃y∃z ¬(y = z)'),
    ],
  },
  {
    id: 'drills', title: 'Drills', blurb: 'Sixteen more, from classic fallacies to transitivity traps.', hue: 'amber',
    items: [
      P('d1', 'constants', 1, ['∀x(P(x) → Q(x))', 'Q(a)'], 'P(a)'),
      P('d2', 'constants', 1, ['∀x(P(x) → Q(x))', '¬P(a)'], '¬Q(a)'),
      P('d3', 'witness', 1, ['∃x P(x)'], '∀x P(x)'),
      P('d4', 'connectives', 2, ['∀x(P(x) ∨ Q(x))', '∃x ¬P(x)'], '∀x Q(x)'),
      P('d5', 'witness', 2, ['∃x(P(x) ∧ Q(x))', '∃x(Q(x) ∧ R(x))'], '∃x(P(x) ∧ R(x))'),
      P('d6', 'scope', 2, ['∀x∃y L(x, y)'], '∃x L(x, x)'),
      P('d7', 'vacuous', 2, ['∀x∀y(L(x, y) → L(y, x))'], '∀x L(x, x)'),
      P('d8', 'relations', 3, ['∀x∀y∀z((R(x, y) ∧ R(y, z)) → R(x, z))', '∃x∃y R(x, y)'], '∃x R(x, x)'),
      P('d9', 'relations', 2, ['∀x(F(x) → ∃y(G(y) ∧ R(x, y)))', 'F(a)'], 'G(a)'),
      P('d10', 'connectives', 2, ['¬∀x(P(x) → Q(x))'], '∀x(P(x) ∧ ¬Q(x))'),
      P('d11', 'scope', 3, ['∀y∃x R(x, y)'], '∃x∀y R(x, y)'),
      P('d12', 'identity', 2, ['a = b ∨ a = c'], 'b = c'),
      P('d13', 'identity', 2, ['∀x(x = a ∨ x = b)'], '¬(a = b)'),
      P('d14', 'identity', 3, ['∃x∃y(F(x) ∧ F(y) ∧ ¬(x = y))'], '∀x F(x)'),
      P('d15', 'connectives', 2, ['∀x(P(x) ↔ ¬Q(x))'], '∃x P(x)'),
      P('d16', 'constants', 1, ['∀x(H(x) → (S(x) ∨ T(x)))', 'H(a)'], 'S(a)'),
    ],
  },
];

export const ALL = SETS.flatMap((s) => s.items.map((it, i) => ({ ...it, set: s.id, num: i + 1 })));
export const byId = Object.fromEntries(ALL.map((p) => [p.id, p]));
