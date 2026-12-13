import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FormProvider,
  useForm,
} from "react-hook-form";

import type { User } from "firebase/auth";
import type { FieldPath } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import AuthHeading from "@/components/auth/AuthHeading";

import AccountSecurityStep from "@/components/auth/registration/AccountSecurityStep";
import AddressInformationStep from "@/components/auth/registration/AddressInformationStep";
import PersonalInformationStep from "@/components/auth/registration/PersonalInformationStep";
import RegistrationProgress from "@/components/auth/registration/RegistrationProgress";

import type { RegisterFormValues } from "@/schemas/auth.schema";
import { registerSchema } from "@/schemas/auth.schema";

import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";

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

  const {
    user,
    loading: authLoading,
    error: authError,
  } = useAuth();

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

  const [student, setStudent] = useState(false);
  const [studentNumber, setStudentNumber] = useState("");

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    if (student && !studentNumber.trim()) {
      setServerError("Enter your UC student ID number.");
      return;
    }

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
        throw new Error(
          "Registration session changed."
        );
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
          studentNumber: student ? studentNumber.trim() : undefined,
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
        setServerError(
          getAuthErrorMessage(error)
        );
      }
    }
  }

  // Wait for Firebase authentication initialization.
  if (
    authLoading &&
    !createdUser &&
    !isSubmitting
  ) {
    return (
      <div
        role="status"
        className="flex min-h-60 flex-col items-center justify-center gap-3"
      >

        <Loader2 className="size-7 animate-spin" />

        <p className="text-sm text-muted-foreground">
          Checking your account...
        </p>

      </div>
    );
  }

  // Handle authentication initialization errors.
  if (
    authError &&
    !createdUser &&
    !isSubmitting
  ) {
    return (
      <div className="space-y-6">

        <AuthHeading
          eyebrow="UCverse membership"
          title="Unable to check your account."
          description="Please try again before continuing your registration."
        />

        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >

          <CircleAlert className="mt-0.5 size-4 shrink-0" />

          <span>{authError}</span>

        </div>

        <Button
          type="button"
          onClick={() => window.location.reload()}
          className="h-14 w-full rounded-lg"
        >
          Try again
        </Button>

      </div>
    );
  }

  // Existing authenticated users must continue
  // through the protected customer account route.
  if (
    user &&
    !createdUser &&
    !isSubmitting
  ) {
    return (
      <div className="space-y-6">

        <AuthHeading
          eyebrow="UCverse membership"
          title="Welcome back."
          description="You already have an authenticated account. Continue to your account to complete any remaining registration requirements."
        />

        <Link
          to={
            user.role === "ADMIN"
              ? "/admin/dashboard"
              : "/account/dashboard"
          }
          className="flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-foreground text-sm font-semibold text-background"
        >

          Continue to your account

          <ArrowRight className="size-4" />

        </Link>

      </div>
    );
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

          {/* Registration recovery information */}

          {createdUser && !profileSaved && (
            <div className="rounded-lg border bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">

              Your authentication account has been
              created. Retry registration to finish
              saving your customer profile.

            </div>
          )}

          {createdUser && profileSaved && serverError && (
            <div className="rounded-lg border bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">

              Your customer profile has already been
              saved. Retry registration to complete
              email verification.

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

          {currentStep === 2 && !profileSaved && (
            <section className="space-y-3 rounded-xl border p-5">
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={student} onChange={event => setStudent(event.target.checked)} />
                I am a UC student
              </label>
              {student && (
                <label className="block text-sm">
                  UC student ID number
                  <input required maxLength={50} className="mt-2 block w-full rounded-lg border p-3"
                    value={studentNumber} onChange={event => setStudentNumber(event.target.value)} />
                  <span className="text-xs text-muted-foreground">Pickup only until an administrator verifies your request.</span>
                </label>
              )}
            </section>
          )}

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
                disabled={isSubmitting}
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

                    {createdUser
                      ? "Completing registration..."
                      : "Creating account..."}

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

          {/* Alternative registration recovery */}

          {createdUser && serverError && !isSubmitting && (
            <Link
              to="/account/dashboard"
              className="flex h-12 w-full items-center justify-center rounded-lg border text-sm font-medium transition-colors hover:bg-secondary"
            >
              Continue to your account
            </Link>
          )}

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