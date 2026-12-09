
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { BadgeCheck } from "lucide-react";

import type {
  CheckoutContactInformation,
} from "@/types/checkout.types";

interface CheckoutContactProps {
  contact: CheckoutContactInformation;

  onChange: (
    contact: CheckoutContactInformation
  ) => void;
}

export default function CheckoutContact({
  contact,
  onChange,
}: CheckoutContactProps) {
  return (
    <section className="space-y-6">

      {/* Section heading */}
      <div>
        <p className="eyebrow mb-3">
          01 / Contact information
        </p>

        <h2 className="text-2xl font-bold tracking-tight">
          Your information.
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Provide your contact information for
          order updates and collection.
        </p>
      </div>

      {/* Full name */}
      <div className="space-y-3">
        <Label htmlFor="checkoutName">
          Full name
        </Label>

        <Input
          id="checkoutName"
          required
          autoComplete="name"
          placeholder="Enter your full name"
          value={contact.fullName}
          onChange={(event) =>
            onChange({
              ...contact,
              fullName: event.target.value,
            })
          }
          className="h-14 rounded-lg px-4"
        />
      </div>

      {/* Verified email */}
      <div className="space-y-3">

        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="checkoutEmail">
            Email address
          </Label>

          <span className="flex items-center gap-1.5 text-xs text-green-700">
            <BadgeCheck className="size-4" />
            Verified
          </span>
        </div>

        <Input
          id="checkoutEmail"
          type="email"
          value={contact.email}
          readOnly
          className="h-14 rounded-lg bg-secondary/50 px-4"
        />

        <p className="text-xs text-muted-foreground">
          Your order updates will be associated
          with your registered email address.
        </p>

      </div>

      {/* Contact number */}
      <div className="space-y-3">

        <Label htmlFor="checkoutPhone">
          Contact number
        </Label>

        <Input
          id="checkoutPhone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="09XX XXX XXXX"
          value={contact.contactNumber}
          onChange={(event) =>
            onChange({
              ...contact,
              contactNumber: event.target.value,
            })
          }
          className="h-14 rounded-lg px-4"
        />

        <p className="text-xs text-muted-foreground">
          Enter a valid Philippine mobile number.
        </p>

      </div>

    </section>
  );
}
