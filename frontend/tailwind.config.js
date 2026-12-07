/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        coral: {
          50: "#FFF1F2",
          100: "#FFE4E6",
          200: "#FECDD3",
          500: "#FF5A5F",
          600: "#E8484D",
          700: "#D1363B",
        },
        limecheck: "#8CC63F",
        navy: {
          900: "#181C25",
          800: "#242A37",
          700: "#374151",
        },
        // Remap blue utility tokens used across secondary pages to the crisp coral accent for 100% visual cohesion
        blue: {
          50: "#FFF1F2",
          100: "#FFE4E6",
          200: "#FECDD3",
          300: "#FDA4AF",
          400: "#FB7185",
          500: "#FF5A5F",
          600: "#FF5A5F",
          700: "#E0484D",
          800: "#BE123C",
          900: "#881337",
        },
      },
      boxShadow: {
        card: "0 2px 10px rgba(24, 28, 37, 0.04), 0 10px 30px -12px rgba(24, 28, 37, 0.08)",
        "card-hover": "0 8px 24px rgba(24, 28, 37, 0.08), 0 18px 40px -14px rgba(255, 90, 95, 0.22)",
        hero: "0 20px 60px -20px rgba(24, 28, 37, 0.14)",
      },
    },
  },
  plugins: [],
};
