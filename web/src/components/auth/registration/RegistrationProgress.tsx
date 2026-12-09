
import { Check } from "lucide-react";

interface RegistrationProgressProps {
  currentStep: number;
}

const steps = [
  {
    title: "Personal",
    description: "Your information",
  },
  {
    title: "Address",
    description: "Your location",
  },
  {
    title: "Security",
    description: "Your password",
  },
];

export default function RegistrationProgress({
  currentStep,
}: RegistrationProgressProps) {
  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest">
          Registration progress
        </p>

        <p className="text-xs text-muted-foreground">
          Step {currentStep + 1} of {steps.length}
        </p>
      </div>

      {/* Overall progress */}
      <div
        role="progressbar"
        aria-label="Registration progress"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={currentStep + 1}
        className="h-1.5 overflow-hidden rounded-full bg-secondary"
      >
        <div
          className="h-full rounded-full bg-foreground transition-all duration-300"
          style={{
            width: `${
              ((currentStep + 1) / steps.length) * 100
            }%`,
          }}
        />
      </div>

      {/* Individual steps */}
      <ol className="grid grid-cols-3 gap-3">

        {steps.map((step, index) => {
          const completed = index < currentStep;
          const active = index === currentStep;

          return (
            <li
              key={step.title}
              aria-current={active ? "step" : undefined}
              className={`rounded-lg border p-3 transition-colors sm:p-4 ${
                active
                  ? "border-foreground bg-secondary/50"
                  : completed
                    ? "border-border"
                    : "border-border opacity-60"
              }`}
            >
              <div
                className={`mb-3 flex size-8 items-center justify-center rounded-full text-xs font-semibold ${
                  active || completed
                    ? "bg-foreground text-background"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {completed ? (
                  <Check className="size-4" />
                ) : (
                  `0${index + 1}`
                )}
              </div>

              <p className="text-xs font-semibold sm:text-sm">
                {step.title}
              </p>

              <p className="mt-1 hidden text-[11px] leading-relaxed text-muted-foreground sm:block">
                {step.description}
              </p>
            </li>
          );
        })}

      </ol>

    </div>
  );
}
