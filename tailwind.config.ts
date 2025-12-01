import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
       fontFamily: {
        sariaReg: 'Saria',
        sariaBold: "SariaBold",
        montserratReg: "MontserratReg" ,
        montserratMed: "MontserratMed",
        montserratBold: "MontserratBold"
      },
    },
  },
  plugins: [],
} satisfies Config;
