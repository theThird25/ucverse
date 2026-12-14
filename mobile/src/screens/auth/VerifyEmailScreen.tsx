import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { MailCheck } from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

interface Props {
  onBrowse: () => void;
}

export default function VerifyEmailScreen({
  onBrowse,
}: Props) {
  const {
    user,
    sendVerification,
    refreshUser,
    logout,
  } = useAuth();

  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const busy = sending || checking || signingOut;

  useForegroundRefresh(() => {
    if (!busy) void handleCheck();
  });

  async function handleSend() {
    setSending(true);
    setError("");
    setMessage("");

    try {
      await sendVerification();

      setMessage(
        "Verification email sent. Check your inbox and spam folder."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send verification email."
      );
    } finally {
      setSending(false);
    }
  }

  async function handleCheck() {
    setChecking(true);
    setError("");
    setMessage("");

    try {
      await refreshUser();

      setMessage(
        "Verification status refreshed. If this screen remains visible, complete the verification link and try again."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to check verification status."
      );
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    setError("");

    try {
      await logout();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign out."
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 24,
        flexGrow: 1,
        justifyContent: "center",
      }}
    >
      <View className="mb-6 items-center gap-4">
        <View className="rounded-full bg-primary p-6">
          <MailCheck size={48} color="#F4C430" />
        </View>

        <Text className="text-center text-3xl font-black text-primary">
          Verify your email
        </Text>

        <Text className="text-center text-muted-foreground">
          Email verification is required before placing
          an order on UCverse.
        </Text>
      </View>

      <Card className="gap-4 p-5">
        <Text className="text-sm text-muted-foreground">
          Registered email
        </Text>

        <Text className="font-bold">
          {user?.email || "Unknown email"}
        </Text>

        {message ? (
          <View className="rounded-lg bg-green-50 p-3">
            <Text className="text-sm text-green-700">
              {message}
            </Text>
          </View>
        ) : null}

        {error ? (
          <View className="rounded-lg bg-red-50 p-3">
            <Text className="text-sm text-destructive">
              {error}
            </Text>
          </View>
        ) : null}

        <Button
          onPress={handleSend}
          disabled={busy}
        >
          <Text>
            {sending ? "Sending..." : "Send verification email"}
          </Text>
        </Button>

        <Button
          variant="outline"
          onPress={handleCheck}
          disabled={busy}
        >
          <Text>
            {checking ? "Checking..." : "I've verified my email"}
          </Text>
        </Button>
      </Card>

      <Button
        variant="ghost"
        onPress={onBrowse}
        className="mt-4"
      >
        <Text>Continue browsing</Text>
      </Button>

      <Button
        variant="ghost"
        onPress={handleLogout}
        disabled={busy}
      >
        <Text className="text-destructive">
          {signingOut ? "Signing out..." : "Sign out"}
        </Text>
      </Button>
    </ScrollView>
  );
}