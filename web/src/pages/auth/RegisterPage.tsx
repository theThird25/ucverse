import { useState } from "react";

import {
  FormProvider,
  useForm,
  type FieldPath,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

import type { User } from "firebase/auth";

import { Button } from "@/components/ui/button";

import RegistrationProgress from
  "@/components/auth/registration/RegistrationProgress";

import PersonalInformationStep from
  "@/components/auth/registration/PersonalInformationStep";

import AddressInformationStep from
  "@/components/auth/registration/AddressInformationStep";

import AccountSecurityStep from
  "@/components/auth/registration/AccountSecurityStep";

import {
  registerSchema,
  type RegisterFormValues,
} from "@/schemas/auth.schema";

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
  [
    "location",
  ],
  [
    "password",
    "confirmPassword",
    "privacyConsent",
  ],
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

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleBack() {
    setServerError(null);

    setCurrentStep((previous) =>
      Math.max(previous - 1, 0)
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);

    let stage = "authentication";

    try {
      let firebaseUser = createdUser;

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

      if (auth.currentUser?.uid !== firebaseUser.uid) {
        throw new Error("Registration session changed.");
      }

      stage = "display-name";

      await authService.updateDisplayName(
        firebaseUser,
        values
      );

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

      stage = "verification";

      await authService.verifyEmail(firebaseUser);

      navigate("/verify-email", {
        replace: true,
      });
    } catch (error) {
      console.error("Registration failed:", stage, error);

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
    <div className="mx-auto w-full max-w-[520px] py-8">
      {/* Heading */}
      <div className="mb-8 space-y-3">
        <p className="text-xs font-semibold uppercase
                      tracking-widest text-muted-foreground">
          UCverse membership
        </p>

        <h1 className="text-4xl font-black leading-tight
                       tracking-tighter sm:text-5xl">
          Become a UCverse member.
        </h1>

        <p className="text-sm leading-relaxed
                      text-muted-foreground">
          Create your account and discover merchandise
          that represents your university pride.
        </p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <RegistrationProgress
          currentStep={currentStep}
        />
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
                      (field) =>
                        field in errors
                    )
                );

                if (invalidStep >= 0 && !createdUser) {
                  setCurrentStep(invalidStep);
                }
              }
            )(event);
          }}
          className="space-y-8"
        >
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border
                         border-destructive/30
                         bg-destructive/5 p-4
                         text-sm text-destructive"
            >
              {serverError}
            </div>
          )}

          <fieldset
            disabled={isSubmitting || Boolean(createdUser)}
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

          {/* Navigation buttons */}
          <div className="flex items-center gap-3">
            {currentStep > 0 && !createdUser && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleBack}
                className="h-12 rounded-full px-6"
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>
            )}

            {currentStep < 2 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="h-12 flex-1 rounded-full"
              >
                Continue
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 flex-1 rounded-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating account...
                  </>
                ) : createdUser ? (
                  "Retry registration"
                ) : (
                  "Create account"
                )}
              </Button>
            )}
          </div>
        </form>
      </FormProvider>

      {/* Existing account */}
      {!createdUser && (
        <p className="mt-8 text-center text-sm
                      text-muted-foreground">
          Already a UCverse member?{" "}
          <Link
            to="/login"
            className="font-semibold text-foreground
                       underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      )}
    </div>
  );
}