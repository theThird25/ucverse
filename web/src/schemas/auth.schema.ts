import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address."),

  password: z
    .string()
    .min(1, "Password is required."),

  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name.")
      .max(100, "Name is too long."),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address."),

    contactNumber: z
      .string()
      .trim()
      .regex(
        /^(09\d{9}|\+639\d{9})$/,
        "Enter a valid Philippine mobile number."
      ),

    password: z
      .string()
      .min(8, "Use at least 8 characters."),

    confirmPassword: z.string(),

    location: z.object({
      regionCode: z.string().min(1, "Select a region."),
      regionName: z.string().min(1),

      provinceCode: z.string().optional(),
      provinceName: z.string().optional(),

      cityCode: z
        .string()
        .min(1, "Select a city or municipality."),

      cityName: z.string().min(1),

      barangayCode: z
        .string()
        .min(1, "Select a barangay."),

      barangayName: z.string().min(1),
    }),

    privacyConsent: z
      .boolean()
      .refine(
        (value) => value,
        "You must agree to the Privacy Policy."
      ),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  );

export type LoginFormValues =
  z.infer<typeof loginSchema>;

export type RegisterFormValues =
  z.infer<typeof registerSchema>;