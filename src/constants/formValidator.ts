import * as yup from "yup";


export const formSchema = yup.object({
    name: yup.string().required("Name is required").min(4, "Name must be at least 4 characters").max(20, "Name must not exceed 20 characters").matches(/^[a-zA-Z]+$/, "Player Name can only contain letters"),
    difficulty: yup.string().oneOf(['easy', 'medium', 'hard'], "please select a valid difficulty").required('Difficulty is required'),
    // soundEnabled?: yup.boolean().default(true)
})