import { vars } from "nativewind";
export function colors(dark: boolean) {
  const bg = dark ? "13 27 36" : "250 249 245";
  const ink = dark ? "238 245 247" : "18 40 56";
  const surface = dark ? "26 51 62" : "224 239 235";
  return vars({
    "--background": bg,
    "--foreground": ink,
    "--primary": dark ? "141 221 209" : "6 86 91",
    "--primary-foreground": dark ? "10 32 38" : "255 255 255",
    "--secondary": surface,
    "--secondary-foreground": ink,
    "--muted": surface,
    "--muted-foreground": dark ? "176 201 209" : "72 94 104",
    "--accent": surface,
    "--accent-foreground": ink,
    "--border": dark ? "89 117 128" : "160 181 183",
    "--destructive": dark ? "255 147 136" : "172 36 41",
  });
}
