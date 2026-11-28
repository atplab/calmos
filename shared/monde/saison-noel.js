const xmasOn = () => {
  const e = new Date(),
    t = e.getMonth();
  return UNL() || "#noel" === location.hash || 11 === t || (0 === t && e.getDate() < 9);
};
let xOpen = !1;
