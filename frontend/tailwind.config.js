import defaultTheme from "tailwindcss/defaultTheme";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", ...defaultTheme.fontFamily.sans],
      },
      colors: {
        primary: "#4200FF",
        darkGray: "#404040",
        lightGray: "#C5C5C5",
        secondary: "#6833ff",
      },
    },
  },
  plugins: [],
};
