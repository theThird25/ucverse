interface RegistrationProgressProps {
  currentStep: number;
}

const steps = [
  "Personal",
  "Address",
  "Security",
];

export default function RegistrationProgress({
  currentStep,
}: RegistrationProgressProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {steps.map((step, index) => (
        <div key={step} className="space-y-2">
          <div
            className={`h-1 rounded-full transition-colors ${
              index <= currentStep
                ? "bg-foreground"
                : "bg-muted"
            }`}
          />

          <p
            className={`text-xs sm:text-sm ${
              index === currentStep
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            }`}
          >
            {index + 1}. {step}
          </p>
        </div>
      ))}
    </div>
  );
}