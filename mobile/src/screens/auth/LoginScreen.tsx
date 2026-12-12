import { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    View,
} from "react-native";

import { ShoppingBag } from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

interface Props {
  onRegister: () => void;
  onForgotPassword: () => void;
  onBrowse: () => void;
}

export default function LoginScreen({
  onRegister,
  onForgotPassword,
  onBrowse,
}: Props) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: 24,
        flexGrow: 1,
        justifyContent: "center",
      }}
    >
      <View className="mb-8 items-center gap-3">
        <View className="rounded-2xl bg-primary p-5">
          <ShoppingBag size={36} color="#F4C430" />
        </View>

        <Text className="text-3xl font-black text-primary">
          UCverse
        </Text>

        <Text className="text-muted-foreground">
          Welcome back to your campus store
        </Text>
      </View>

      <Card className="gap-5 p-5">
        <Text className="text-2xl font-bold">
          Sign in
        </Text>

        <View className="gap-2">
          <Label>Email address</Label>

          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!submitting}
          />
        </View>

        <View className="gap-2">
          <Label>Password</Label>

          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            editable={!submitting}
          />

          <Button
            variant="ghost"
            size="sm"
            onPress={() => setShowPassword(!showPassword)}
            className="self-end"
          >
            <Text className="text-primary">
              {showPassword ? "Hide password" : "Show password"}
            </Text>
          </Button>
        </View>

        <Button
          variant="ghost"
          onPress={onForgotPassword}
          disabled={submitting}
          className="self-end"
        >
          <Text className="text-primary">
            Forgot password?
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
          onPress={handleLogin}
          disabled={submitting}
        >
          {submitting && (
            <ActivityIndicator color="#FFFFFF" />
          )}

          <Text>
            {submitting ? "Signing in..." : "Sign in"}
          </Text>
        </Button>

        <Text className="text-center text-muted-foreground">
          Don't have an account?
        </Text>

        <Button
          variant="outline"
          onPress={onRegister}
          disabled={submitting}
        >
          <Text>Create account</Text>
        </Button>
      </Card>

      <Button
        variant="ghost"
        onPress={onBrowse}
        className="mt-4"
      >
        <Text className="text-primary">
          Continue browsing
        </Text>
      </Button>
    </ScrollView>
  );
}