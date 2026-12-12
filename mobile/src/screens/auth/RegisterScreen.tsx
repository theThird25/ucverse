import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    View,
} from "react-native";

import { ArrowLeft, UserPlus } from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

interface Props {
  onBack: () => void;
}

export default function RegisterScreen({
  onBack,
}: Props) {
  const { register } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister() {
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account."
      );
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
        disabled={submitting}
        className="mb-5 self-start"
      >
        <ArrowLeft size={18} color="#142B52" />
        <Text>Back to sign in</Text>
      </Button>

      <View className="mb-6 items-center gap-3">
        <View className="rounded-2xl bg-primary p-5">
          <UserPlus size={34} color="#F4C430" />
        </View>

        <Text className="text-3xl font-black text-primary">
          Join UCverse
        </Text>

        <Text className="text-center text-muted-foreground">
          Create your customer account
        </Text>
      </View>

      <Card className="gap-5 p-5">
        <View className="gap-2">
          <Label>Email address</Label>

          <Input
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Enter your email"
            editable={!submitting}
          />
        </View>

        <View className="gap-2">
          <Label>Password</Label>

          <Input
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="At least 8 characters"
            editable={!submitting}
          />
        </View>

        <View className="gap-2">
          <Label>Confirm password</Label>

          <Input
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            placeholder="Repeat your password"
            editable={!submitting}
          />
        </View>

        <Button
          variant="ghost"
          size="sm"
          onPress={() => setShowPassword(!showPassword)}
          className="self-end"
        >
          <Text>
            {showPassword ? "Hide passwords" : "Show passwords"}
          </Text>
        </Button>

        {error ? (
          <View className="rounded-lg bg-red-50 p-3">
            <Text className="text-sm text-destructive">
              {error}
            </Text>
          </View>
        ) : null}

        <Button
          onPress={handleRegister}
          disabled={submitting}
        >
          {submitting && (
            <ActivityIndicator color="#FFFFFF" />
          )}

          <Text>
            {submitting ? "Creating account..." : "Create account"}
          </Text>
        </Button>

        <Text className="text-center text-xs text-muted-foreground">
          You will need to verify your email and complete
          your customer profile before placing an order.
        </Text>
      </Card>

      <Button
        variant="ghost"
        onPress={onBack}
        disabled={submitting}
        className="mt-4"
      >
        <Text className="text-primary">
          Already have an account? Sign in
        </Text>
      </Button>
    </ScrollView>
  );
}