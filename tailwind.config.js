const pair = (name) => ({
  DEFAULT: "rgb(var(--" + name + ") / <alpha-value>)",
  foreground: "rgb(var(--" + name + "-foreground) / <alpha-value>)",
});
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.tsx"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        gold: "rgb(var(--gold) / <alpha-value>)",
        sand: "#ebd086",
        brass: "#b2a260",
        ocean: "#005a82",
        deep: "#072d47",
        frost: "#d4edf9",
        primary: pair("primary"),
        secondary: pair("secondary"),
        accent: pair("accent"),
        muted: pair("muted"),
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        input: "rgb(var(--border) / <alpha-value>)",
        destructive: "rgb(var(--destructive) / <alpha-value>)",
      },
    },
  },
};
