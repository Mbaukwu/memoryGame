import * as yup from "yup";

export const formSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(20, "Name must not exceed 20 characters")
    .matches(
      /^[a-zA-Z0-9\s-]+$/,
      "Name can only contain letters, numbers, spaces, and hyphens"
    ),
  difficulty: yup
    .string()
    .oneOf(["easy", "medium", "hard"] as const, "Please select a valid difficulty")
    .required("Difficulty is required"),
  generation: yup
    .string()
    .oneOf(["gen1", "gen2", "gen3", "all"] as const, "Please select a Pokémon generation")
    .required("Generation is required"),
  soundEnabled: yup.boolean().required().default(true),
  musicEnabled: yup.boolean().required().default(true),
});
