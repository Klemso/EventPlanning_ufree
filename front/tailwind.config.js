/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        mono: ['NovaMono_400Regular'],
      },
      colors: {
        // Primary mint palette
        mint: {
          50:  "#F5FFFB",
          100: "#E6FFF7",
          200: "#CCFFED",
          500: "#3EB489",
          600: "#38A57D",
        },
        // Complementary coral accent
        coral: {
          50:  "#FFF5F2",
          100: "#FFE6E1",
          500: "#B4593E",
          600: "#A14733",
        },
        // Neutral grays for text/borders/icons
        gray: {
          50:  "#F8F9FA",
          100: "#F1F3F4",
          200: "#E9ECEF",
          500: "#666666",
          800: "#333333",
        },
        // Semantic aliases
        background: {
          light:   "#F5FFFB", // mint.50
          DEFAULT: "#F5FFFB",
          dark:    "#002816", // deep for dark mode
        },
        text: {
          light: "#1F2F23",  // dark green on light bg
          dark:  "#DFF4EC",  // pale mint on dark bg
        },
        border: {
          DEFAULT: "#E9ECEF", // gray.200
          dark:    "#333333", // gray.800
        },
        accent: {
          DEFAULT: "#3EB489", // mint.500
          coral:   "#B4593E",
        },
      },
    },
  },
  plugins: [],
};
