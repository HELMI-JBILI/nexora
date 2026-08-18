/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#070B14",
          900: "#0B1220",
          800: "#111A2E",
          700: "#1A2740",
        },
        brand: {
          400: "#5B8CFF",
          500: "#3E6BFF",
          600: "#2A4FE0",
          700: "#1E3A8A",
        },
        accent: {
          400: "#5EE6D0",
          500: "#2FD4B8",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 20%, rgba(62,107,255,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(47,212,184,0.12), transparent 40%)",
      },
    },
  },
  plugins: [],
};
