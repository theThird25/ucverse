
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FormProvider,
  useForm,
} from "react-hook-form";

import type { FieldPath } from "react-hook-form";
import type { User } from "firebase/auth";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  CircleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import AuthHeading from "@/components/auth/AuthHeading";

import RegistrationProgress from "@/components/auth/registration/RegistrationProgress";
import PersonalInformationStep from "@/components/auth/registration/PersonalInformationStep";
import AddressInformationStep from "@/components/auth/registration/AddressInformationStep";
import AccountSecurityStep from "@/components/auth/registration/AccountSecurityStep";

import { registerSchema } from "@/schemas/auth.schema";
import type { RegisterFormValues } from "@/schemas/auth.schema";

import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";
import { getAuthErrorMessage } from "@/lib/auth-errors";

const stepFields: FieldPath<RegisterFormValues>[][] = [
  [
    "firstName",
    "middleName",
    "lastName",
    "email",
    "contactNumber",
    "username",
    "dateOfBirth",
    "gender",
    "genderDescription",
  ],
  ["location"],
  [
    "password",
    "confirmPassword",
    "privacyConsent",
  ],
];

const stepDescriptions = [
  "Enter your personal information to create your UCverse membership.",
  "Provide your address and location information.",
  "Secure your account and review the privacy notice.",
];

export default function RegisterPage() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);

  const [serverError, setServerError] =
    useState<string | null>(null);

  const [createdUser, setCreatedUser] =
    useState<User | null>(null);

  const [profileSaved, setProfileSaved] =
    useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    mode: "onTouched",

    shouldUnregister: false,

    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",

      email: "",
      contactNumber: "",
      username: "",

      dateOfBirth: "",
      gender: undefined,
      genderDescription: "",

      location: {
        country: "Philippines",

        regionCode: "",
        regionName: "",

        provinceCode: "",
        provinceName: "",

        cityCode: "",
        cityName: "",

        barangayCode: "",
        barangayName: "",

        streetAddress: "",
        zipCode: "",
      },

      password: "",
      confirmPassword: "",

      privacyConsent: false,
    },
  });

  const {
    trigger,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleNext() {
    setServerError(null);

    const valid = await trigger(
      stepFields[currentStep],
      { shouldFocus: true }
    );

    if (!valid) return;

    setCurrentStep((previous) =>
      Math.min(previous + 1, 2)
    );

    scrollToTop();
  }

  function handleBack() {
    setServerError(null);

    setCurrentStep((previous) =>
      Math.max(previous - 1, 0)
    );

    scrollToTop();
  }

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);

    let stage = "authentication";

    try {
      let firebaseUser = createdUser;

      // Create Firebase authentication account.
      if (!firebaseUser) {
        if (auth.currentUser) {
          setServerError(
            "Please sign out of your existing account " +
            "before creating a new one."
          );

          return;
        }

        firebaseUser = await authService.register(values);

        setCreatedUser(firebaseUser);
      }

      if (!firebaseUser) {
        throw new Error(
          "Registration failed. No authenticated user found."
        );
      }

      if (auth.currentUser?.uid !== firebaseUser.uid) {
        throw new Error("Registration session changed.");
      }

      // Update Firebase display name.
      stage = "display-name";

      await authService.updateDisplayName(
        firebaseUser,
        values
      );

      // Create customer profile.
      if (!profileSaved) {
        stage = "profile";

        await customerService.createProfile({
          firstName: values.firstName,

          middleName:
            values.middleName?.trim() || undefined,

          lastName: values.lastName,

          username: values.username.toLowerCase(),

          contactNumber:
            values.contactNumber.startsWith("09")
              ? `+63${values.contactNumber.slice(1)}`
              : values.contactNumber,

          dateOfBirth:
            values.dateOfBirth || undefined,

          gender: values.gender,

          genderDescription:
            values.gender === "SELF_DESCRIBED"
              ? values.genderDescription
              : undefined,

          location: values.location,

          privacyConsent: values.privacyConsent,
        });

        setProfileSaved(true);
      }

      // Send email verification.
      stage = "verification";

      await authService.verifyEmail(firebaseUser);

      navigate("/verify-email", {
        replace: true,
      });

    } catch (error) {
      console.error(
        "Registration failed:",
        stage,
        error
      );

      if (stage === "profile") {
        setServerError(
          "Your authentication account was created, " +
          "but we couldn't save your customer profile. " +
          "Please try again."
        );
      } else if (stage === "verification") {
        setServerError(
          "Your profile was saved, but the verification " +
          "email could not be sent. Please try again."
        );
      } else {
        setServerError(getAuthErrorMessage(error));
      }
    }
  }

  return (
    <div className="w-full space-y-8">

      {/* Heading */}
      <AuthHeading
        eyebrow="UCverse membership"
        title="Become a UCverse member."
        description="Create your account and discover merchandise that represents your university pride."
      />

      {/* Registration progress */}
      <RegistrationProgress
        currentStep={currentStep}
      />

      <div className="border-t pt-6">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {stepDescriptions[currentStep]}
        </p>
      </div>

      {/* Registration form */}
      <FormProvider {...form}>
        <form
          noValidate
          onSubmit={(event) => {
            if (currentStep < 2) {
              event.preventDefault();
              void handleNext();
              return;
            }

            void handleSubmit(
              onSubmit,
              (errors) => {
                const invalidStep = stepFields.findIndex(
                  (fields) =>
                    fields.some(
                      (field) => field in errors
                    )
                );

                if (
                  invalidStep >= 0 &&
                  !createdUser
                ) {
                  setCurrentStep(invalidStep);
                  scrollToTop();
                }
              }
            )(event);
          }}
          className="space-y-8"
        >

          {/* Server errors */}
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" />

              <span>
                {serverError}
              </span>
            </div>
          )}

          {/* Current registration step */}
          <fieldset
            disabled={
              isSubmitting || Boolean(createdUser)
            }
            className="min-w-0"
          >
            {currentStep === 0 && (
              <PersonalInformationStep />
            )}

            {currentStep === 1 && (
              <AddressInformationStep />
            )}

            {currentStep === 2 && (
              <AccountSecurityStep />
            )}
          </fieldset>

          {/* Navigation */}
          <div className="flex items-center gap-3 border-t pt-6">

            {currentStep > 0 && !createdUser && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleBack}
                className="h-14 rounded-lg px-6"
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>
            )}

            {currentStep < 2 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="h-14 flex-1 rounded-lg font-semibold"
              >
                Continue
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-14 flex-1 rounded-lg font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating account...
                  </>
                ) : createdUser ? (
                  "Retry registration"
                ) : (
                  <>
                    Create account
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            )}

          </div>

        </form>
      </FormProvider>

      {/* Existing account */}
      {!createdUser && (
        <div className="space-y-4 border-t pt-6">

          <p className="text-center text-sm text-muted-foreground">
            Already a UCverse member?
          </p>

          <Link
            to="/login"
            className="flex h-14 w-full items-center justify-center gap-3 rounded-lg border text-sm font-semibold transition-colors hover:bg-secondary"
          >
            Sign in to your account
            <ArrowRight className="size-4" />
          </Link>

        </div>
      )}

    </div>
  );
}
