// Categories, suggested budgets and the seed ledger for the Rivera household.
// Every figure is invented example data so the site opens with a lived-in,
// realistic month already in place. Nothing here is copied from anywhere else.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1e4d3b' },
  { id: 'groceries', name: 'Groceries', color: '#7a9b57' },
  { id: 'dining', name: 'Dining out', color: '#e9a13b' },
  { id: 'transport', name: 'Transport', color: '#4a7fa5' },
  { id: 'utilities', name: 'Utilities', color: '#8a7fb8' },
  { id: 'kids', name: 'Kids & school', color: '#d95d39' },
  { id: 'health', name: 'Health', color: '#c96a8b' },
  { id: 'entertainment', name: 'Entertainment', color: '#5ba8a0' },
  { id: 'shopping', name: 'Shopping', color: '#b08968' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#6c7a89' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary' },
  { id: 'freelance', name: 'Freelance' },
  { id: 'refund', name: 'Refund' },
  { id: 'other-income', name: 'Other income' },
];

export const SUGGESTED_BUDGETS = {
  housing: 1900,
  groceries: 720,
  dining: 260,
  transport: 310,
  utilities: 290,
  kids: 340,
  health: 180,
  entertainment: 120,
  shopping: 200,
  subscriptions: 68,
};

export const HOUSEHOLD = {
  name: 'Rivera Household',
  members: [
    { name: 'Maya Rivera', role: 'Parent · works full time' },
    { name: 'Jon Rivera', role: 'Parent · works full time' },
    { name: 'Sofia Rivera', role: 'Age 9 · 4th grade' },
    { name: 'Leo Rivera', role: 'Age 6 · 1st grade' },
  ],
  currency: 'USD',
  payday: 1,
};

// Recurring lines that appear every month, so the six-month history is coherent.
function recurring(year, month) {
  const m = String(month).padStart(2, '0');
  const days = (d) => `${year}-${m}-${String(d).padStart(2, '0')}`;
  return [
    { date: days(1), type: 'expense', category: 'housing', note: 'Rent — Maple Street apartment', amount: 1850 },
    { date: days(1), type: 'income', category: 'salary', note: 'Maya — monthly salary', amount: 3420 },
    { date: days(3), type: 'expense', category: 'subscriptions', note: 'Streaming bundle', amount: 24.99 },
    { date: days(5), type: 'expense', category: 'utilities', note: 'Electric bill', amount: 96.4 },
    { date: days(7), type: 'expense', category: 'groceries', note: 'Weekly shop — Green Market', amount: 148.2 },
    { date: days(9), type: 'expense', category: 'transport', note: 'Metro card top-up', amount: 68 },
    { date: days(12), type: 'expense', category: 'utilities', note: 'Internet + mobile', amount: 112 },
    { date: days(14), type: 'expense', category: 'groceries', note: 'Weekly shop — Green Market', amount: 162.75 },
    { date: days(15), type: 'income', category: 'salary', note: 'Jon — monthly salary', amount: 3180 },
    { date: days(18), type: 'expense', category: 'subscriptions', note: 'Cloud storage + music', amount: 19.98 },
    { date: days(21), type: 'expense', category: 'groceries', note: 'Weekly shop — Green Market', amount: 139.5 },
    { date: days(24), type: 'expense', category: 'transport', note: 'Fuel — family car', amount: 52.3 },
    { date: days(28), type: 'expense', category: 'groceries', note: 'Weekly shop — Green Market', amount: 171.9 },
  ];
}

// One-off lines that make each month feel different.
const EXTRAS = {
  '2026-06': [
    { date: '2026-06-04', type: 'expense', category: 'dining', note: 'Anniversary dinner — Trattoria Luna', amount: 86.5 },
    { date: '2026-06-08', type: 'expense', category: 'kids', note: 'Summer camp deposit — Sofia', amount: 150 },
    { date: '2026-06-11', type: 'expense', category: 'health', note: 'Dentist check-up — Leo', amount: 85 },
    { date: '2026-06-16', type: 'expense', category: 'entertainment', note: 'Cinema — family movie night', amount: 42 },
    { date: '2026-06-19', type: 'income', category: 'freelance', note: 'Maya — weekend design job', amount: 320 },
    { date: '2026-06-22', type: 'expense', category: 'shopping', note: 'Summer clothes — kids', amount: 118.4 },
    { date: '2026-06-26', type: 'expense', category: 'dining', note: 'Pizza night with neighbours', amount: 38.75 },
  ],
  '2026-07': [
    { date: '2026-07-02', type: 'expense', category: 'kids', note: 'Swimming lessons — both kids', amount: 120 },
    { date: '2026-07-06', type: 'expense', category: 'entertainment', note: 'Day trip — lakeside picnic', amount: 64.2 },
    { date: '2026-07-10', type: 'expense', category: 'dining', note: 'Lunch out — Jon’s birthday', amount: 58.9 },
    { date: '2026-07-15', type: 'expense', category: 'health', note: 'Pharmacy — allergy medicine', amount: 27.5 },
    { date: '2026-07-20', type: 'income', category: 'freelance', note: 'Jon — consulting afternoon', amount: 410 },
    { date: '2026-07-23', type: 'expense', category: 'shopping', note: 'New bike helmet — Sofia', amount: 46.99 },
    { date: '2026-07-29', type: 'expense', category: 'utilities', note: 'Water bill — quarterly', amount: 74.1 },
  ],
  '2026-08': [
    { date: '2026-08-03', type: 'expense', category: 'kids', note: 'School supplies — new term', amount: 96.3 },
    { date: '2026-08-07', type: 'expense', category: 'dining', note: 'Ice cream + burgers — beach day', amount: 47.6 },
    { date: '2026-08-12', type: 'expense', category: 'entertainment', note: 'Zoo tickets — family day', amount: 58 },
    { date: '2026-08-17', type: 'expense', category: 'shopping', note: 'Back-to-school shoes — Leo', amount: 62.5 },
    { date: '2026-08-21', type: 'income', category: 'refund', note: 'Airline refund — cancelled trip', amount: 134 },
    { date: '2026-08-25', type: 'expense', category: 'health', note: 'Eye test — Maya', amount: 45 },
    { date: '2026-08-30', type: 'expense', category: 'transport', note: 'Car service — oil + filters', amount: 189 },
  ],
  '2026-09': [
    { date: '2026-09-02', type: 'expense', category: 'kids', note: 'School lunch plan — September', amount: 110 },
    { date: '2026-09-06', type: 'expense', category: 'dining', note: 'Takeaway Thai — busy week', amount: 43.8 },
    { date: '2026-09-10', type: 'expense', category: 'health', note: 'Flu shots — whole family', amount: 60 },
    { date: '2026-09-14', type: 'income', category: 'freelance', note: 'Maya — logo refresh job', amount: 380 },
    { date: '2026-09-18', type: 'expense', category: 'entertainment', note: 'Board game — family night', amount: 34.99 },
    { date: '2026-09-22', type: 'expense', category: 'shopping', note: 'Rain jackets — kids', amount: 88.2 },
    { date: '2026-09-27', type: 'expense', category: 'utilities', note: 'Gas bill — September', amount: 61.35 },
  ],
  '2026-10': [
    { date: '2026-10-03', type: 'expense', category: 'kids', note: 'Halloween costumes — both kids', amount: 54.6 },
    { date: '2026-10-07', type: 'expense', category: 'dining', note: 'Brunch — grandparents visiting', amount: 72.4 },
    { date: '2026-10-11', type: 'expense', category: 'entertainment', note: 'Pumpkin patch + hayride', amount: 39 },
    { date: '2026-10-15', type: 'expense', category: 'health', note: 'Prescription refill — Jon', amount: 32.8 },
    { date: '2026-10-19', type: 'income', category: 'freelance', note: 'Jon — weekend workshop', amount: 295 },
    { date: '2026-10-23', type: 'expense', category: 'shopping', note: 'Winter coats — on sale', amount: 164.9 },
    { date: '2026-10-29', type: 'expense', category: 'transport', note: 'Car wash + tyre check', amount: 41.5 },
  ],
  '2026-11': [
    { date: '2026-11-02', type: 'expense', category: 'kids', note: 'Piano lessons — Sofia (Nov)', amount: 140 },
    { date: '2026-11-04', type: 'expense', category: 'dining', note: 'Sushi night — date night', amount: 64.2 },
    { date: '2026-11-06', type: 'expense', category: 'health', note: 'Pharmacy — vitamins', amount: 23.6 },
    { date: '2026-11-08', type: 'expense', category: 'entertainment', note: 'Streaming movie rental', amount: 12.99 },
    { date: '2026-11-10', type: 'income', category: 'freelance', note: 'Maya — brochure design', amount: 450 },
    { date: '2026-11-11', type: 'expense', category: 'shopping', note: 'Warm boots — Leo', amount: 74.95 },
    { date: '2026-11-13', type: 'expense', category: 'kids', note: 'School trip — science museum', amount: 38 },
    { date: '2026-11-15', type: 'expense', category: 'dining', note: 'Sunday roast at The Copper Pot', amount: 58.3 },
    { date: '2026-11-17', type: 'expense', category: 'transport', note: 'Parking — hospital visit', amount: 14.5 },
    { date: '2026-11-19', type: 'expense', category: 'health', note: 'Dentist — Jon cleaning', amount: 92 },
    { date: '2026-11-20', type: 'expense', category: 'shopping', note: 'Thanksgiving tableware', amount: 47.2 },
    { date: '2026-11-22', type: 'expense', category: 'entertainment', note: 'Bowling — Leo’s friend party', amount: 36 },
    { date: '2026-11-23', type: 'expense', category: 'kids', note: 'Art supplies — Sofia', amount: 28.75 },
    { date: '2026-11-24', type: 'expense', category: 'dining', note: 'Takeaway — late work night', amount: 41.6 },
  ],
};

export function seedTransactions() {
  const rows = [];
  let n = 0;
  for (const key of Object.keys(EXTRAS)) {
    const [y, m] = key.split('-').map(Number);
    const all = [...recurring(y, m), ...EXTRAS[key]];
    for (const r of all) {
      n += 1;
      rows.push({ id: `seed-${String(n).padStart(3, '0')}`, ...r });
    }
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  return rows;
}

export function seedGoals() {
  return [
    { id: 'goal-emergency', name: 'Emergency fund', target: 6000, saved: 4250, deadline: '2027-06-30', note: 'Three months of rent, for real peace of mind.' },
    { id: 'goal-holiday', name: 'Summer holiday 2027', target: 2800, saved: 1150, deadline: '2027-06-01', note: 'A week by the sea — train tickets and a small cottage.' },
    { id: 'goal-car', name: 'Replace the family car', target: 9000, saved: 1980, deadline: '2027-12-31', note: 'The old hatchback has 148,000 miles on it. Time to plan.' },
    { id: 'goal-bikes', name: 'Bikes for Sofia & Leo', target: 420, saved: 420, deadline: '2026-11-30', note: 'Both bikes bought in October — goal reached!' },
  ];
}

export function seedState() {
  return {
    version: 1,
    household: JSON.parse(JSON.stringify(HOUSEHOLD)),
    budgets: { ...SUGGESTED_BUDGETS },
    transactions: seedTransactions(),
    goals: seedGoals(),
  };
}
