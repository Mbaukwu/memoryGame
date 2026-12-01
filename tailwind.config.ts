import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Chakra Petch"', "SairaBold", "system-ui", "sans-serif"],
        sans: ["Inter", "MontserratReg", "system-ui", "sans-serif"],
        sairaReg: "Saira",
        sairaBold: "SairaBold",
        montserratReg: "MontserratReg",
        montserratMed: "MontserratMed",
        montserratBold: "MontserratBold",
      },
    },
  },
  plugins: [],
} satisfies Config;
