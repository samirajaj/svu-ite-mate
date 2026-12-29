import { vars } from "nativewind";

export const ink = (dark: boolean) => (dark ? "#8ad9ff" : "#005a82");

export function colors(dark: boolean) {
  const surface = dark ? "19 50 69" : "231 244 250";
  const text = dark ? "242 248 252" : "9 44 66";
  return vars({
    "--background": dark ? "6 26 40" : "251 253 255",
    "--foreground": text,
    "--primary": dark ? "138 217 255" : "0 90 130",
    "--primary-foreground": dark ? "5 35 55" : "255 255 255",
    "--secondary": surface,
    "--secondary-foreground": text,
    "--muted": surface,
    "--muted-foreground": dark ? "178 205 221" : "72 98 116",
    "--accent": surface,
    "--accent-foreground": text,
    "--border": dark ? "68 99 120" : "167 193 207",
    "--destructive": dark ? "255 174 167" : "168 37 44",
    "--gold": dark ? "235 208 134" : "115 90 23",
  });
}
