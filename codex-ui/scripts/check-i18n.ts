/* Verifies the two i18n dictionaries carry exactly the same key set.
   Run with plain node (Node 24 strips types): `node scripts/check-i18n.ts`.
   Exits non-zero on any mismatch; prints the per-language key counts. */
import { I18N_EN, I18N_ZH_CN } from "../frontend/src/i18n.ts";

const enKeys = Object.keys(I18N_EN).sort();
const zhKeys = Object.keys(I18N_ZH_CN).sort();
console.log("en keys:", enKeys.length);
console.log("zh-CN keys:", zhKeys.length);
const missingInZh = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N_ZH_CN, k));
const missingInEn = zhKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N_EN, k));
if (missingInZh.length > 0) console.error("missing in zh-CN:", missingInZh);
if (missingInEn.length > 0) console.error("missing in en:", missingInEn);
if (enKeys.length !== zhKeys.length || missingInZh.length > 0 || missingInEn.length > 0) {
  console.error("i18n key sets differ");
  process.exit(1);
}
console.log("i18n key sets match");
