import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email(
    "Enter a valid email address."
  ),

  password: z.string().min(
    1,
    "Password is required."
  ),

  rememberMe: z.boolean(),
});

export const locationSchema = z.object({
  country: z.literal("Philippines"),

  regionCode: z.string().min(
    1,
    "Select your region."
  ),

  regionName: z.string().min(1),

  provinceCode: z.string().optional(),
  provinceName: z.string().optional(),

  cityCode: z.string().min(
    1,
    "Select your city or municipality."
  ),

  cityName: z.string().min(1),

  barangayCode: z.string().min(
    1,
    "Select your barangay."
  ),

  barangayName: z.string().min(1),

  streetAddress: z.string()
    .trim()
    .min(3, "Enter your street address.")
    .max(200),

  zipCode: z.string().regex(
    /^\d{4}$/,
    "Enter a valid four-digit ZIP code."
  ),
});

export const personalInformationSchema = z.object({
  firstName: z.string()
    .trim()
    .min(1, "First name is required.")
    .max(50),

  middleName: z.string()
    .trim()
    .max(50)
    .optional(),

  lastName: z.string()
    .trim()
    .min(1, "Last name is required.")
    .max(50),

  email: z.string()
    .trim()
    .email("Enter a valid email address."),

  contactNumber: z.string()
    .trim()
    .regex(
      /^(09\d{9}|\+639\d{9})$/,
      "Enter a valid Philippine mobile number."
    ),

  username: z.string()
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(20, "Use no more than 20 characters.")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Use only letters, numbers and underscores."
    ),

  dateOfBirth: z.string()
    .refine(
      (value) => {
        if (!value) return true;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return false;
        }

        const date = new Date(value);

        return (
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === value &&
          date <= new Date()
        );
      },
      "Enter a valid date of birth."
    )
    .optional(),

  gender: z.enum([
    "MALE",
    "FEMALE",
    "NON_BINARY",
    "SELF_DESCRIBED",
    "PREFER_NOT_TO_SAY",
  ]).optional(),

  genderDescription: z.string()
    .trim()
    .max(100)
    .optional(),
});

export const registerSchema = personalInformationSchema
  .extend({
    location: locationSchema,

    password: z.string()
      .min(8, "Use at least 8 characters."),

    confirmPassword: z.string(),

    privacyConsent: z.boolean().refine(
      (value) => value,
      "Please acknowledge the privacy notice."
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