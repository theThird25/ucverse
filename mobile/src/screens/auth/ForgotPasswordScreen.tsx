import { useState } from "react";
import { ScrollView, View } from "react-native";

import {
    ArrowLeft,
    CheckCircle,
    Mail,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

interface Props {
  accountEmail?: string;
  onBack: () => void;
}

export default function ForgotPasswordScreen({
  onBack, accountEmail,
}: Props) {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState(accountEmail ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleReset() {
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      await resetPassword(email.trim());
      setSuccess(true);
    } catch (err) {
      const firebaseError = err as {
        code?: string;
        message?: string;
      };

      if (firebaseError.code === "auth/user-not-found") {
        setSuccess(true);
      } else {
        setError(
          firebaseError.message ||
          "Unable to send password reset email."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 24 }}
    >
      <Button
        variant="ghost"
        onPress={onBack}
        className="mb-6 self-start"
      >
        <ArrowLeft size={18} color="#142B52" />
        <Text>{accountEmail ? "Back to account" : "Back to sign in"}</Text>
      </Button>

      <View className="mb-6 items-center gap-4">
        <View className="rounded-full bg-muted p-6">
          {success ? (
            <CheckCircle size={44} color="#16A34A" />
          ) : (
            <Mail size={44} color="#142B52" />
          )}
        </View>

        <Text className="text-center text-2xl font-bold text-primary">
          {success ? "Check your email" : "Reset your password"}
        </Text>

        <Text className="text-center text-muted-foreground">
          {success
            ? "If an account exists for this email, you will receive a password reset link."
            : "Enter your registered email address to receive a password reset link."}
        </Text>
      </View>

      <Card className="gap-4 p-5">
        {!success ? (
          <>
            <Label>Email address</Label>

            <Input
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Enter your email"
              editable={!accountEmail && !submitting}
            />

            {error ? (
              <Text className="text-sm text-destructive">
                {error}
              </Text>
            ) : null}

            <Button
              onPress={handleReset}
              disabled={submitting}
            >
              <Text>
                {submitting ? "Sending..." : "Send reset link"}
              </Text>
            </Button>
          </>
        ) : (
          <Button onPress={onBack}>
            <Text>{accountEmail ? "Return to account" : "Return to sign in"}</Text>
          </Button>
        )}
      </Card>
    </ScrollView>
  );
}