const ALL = [...G, ANA, ...DL, ...SP];
const lh = (e) => (DL.some((t) => t.id === e) ? dayScreen() : hub(e));
