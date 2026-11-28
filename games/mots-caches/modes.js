const MST = "22021112110112212212202111112012112222200221112221101210021022222212";
const CAW = 8;
const CAH = 8;
const CANL = 115;
const CAHARD = 49;
const CAHX = 3;
const caUnl = () => !0;
function caOn() {
  try {
    return "cascade" === st.get("ca:mode", "") && caUnl();
  } catch (e) {
    return !1;
  }
}
function caTier(e) {
  return caOn() ? (e < 16 ? 0 : e < 49 ? 1 : 2) : (e >= 99 && e < 167 && +MST[e - 99]) || 0;
}
