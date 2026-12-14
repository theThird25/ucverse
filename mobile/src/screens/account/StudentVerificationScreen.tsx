import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    View,
} from "react-native";

import {
    ArrowLeft,
    CheckCircle,
    Clock,
    GraduationCap,
    Lock,
    ShoppingBag,
    Truck,
} from "lucide-react-native";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

import {
    verificationService,
} from "@/services/verification.service";

import type {
    VerificationRecord,
} from "@/types/verification.types";

interface Props {
  onBack: () => void;
}

export default function StudentVerificationScreen({
  onBack,
}: Props) {
  const { user } = useAuth();

  const [record, setRecord] =
    useState<VerificationRecord | null>(null);

  const [studentNumber, setStudentNumber] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const uid = user?.uid;
  const lock = useRef(false);
  useForegroundRefresh(() => {
    if (!lock.current) refresh();
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadVerification() {
      setLoading(true);
      setError("");

      try {
        const data =
          await verificationService.getMyVerification(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setRecord(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load verification status."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (uid) {
      void loadVerification();
    }

    return () => controller.abort();

  }, [uid, revision]);

  function refresh() {
    setRevision((value) => value + 1);
  }

  const status =
    record?.status || "NOT_REQUESTED";

  const verified = status === "VERIFIED";
  const pending = status === "PENDING";
  const rejected = status === "REJECTED";

  const canSubmit =
    !!user?.emailVerified &&
    !verified &&
    !pending &&
    !loading &&
    !submitting &&
    !error;

  async function handleSubmit() {
    if (!canSubmit || lock.current) return;

    const number = studentNumber.trim();

    if (number.length > 50 || !/^[0-9]+(-[0-9]+)*$/.test(number)) {
      Alert.alert(
        "Invalid student ID",
        "Enter a valid student ID number using digits and hyphens."
      );
      return;
    }

    lock.current = true;
    setSubmitting(true);
    setError("");

    try {
      const result =
        await verificationService.submit(number);

      setRecord(result);
      setStudentNumber("");

      Alert.alert(
        "Request submitted",
        "Your student verification request is awaiting administrator review."
      );

      refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit verification request."
      );
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  }

  function statusLabel() {
    switch (status) {
      case "VERIFIED":
        return "Verified";
      case "PENDING":
        return "Pending review";
      case "REJECTED":
        return "Rejected";
      default:
        return "Not requested";
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 32,
      }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
        />
      }
    >

      <Button
        variant="ghost"
        className="mb-4 self-start"
        onPress={onBack}
      >
        <ArrowLeft size={18} color="#142B52" />
        <Text>Back to account</Text>
      </Button>

      <View className="mb-6 items-center gap-3">

        <View className="rounded-full bg-primary p-6">
          <GraduationCap
            size={48}
            color="#F4C430"
          />
        </View>

        <Text className="text-center text-2xl font-black text-primary">
          UC Student Verification
        </Text>

        <Text className="text-center text-muted-foreground">
          Verify your UC student ID to become
          eligible for delivery.
        </Text>

      </View>

      {loading ? (
        <View className="items-center gap-3 py-8">

          <ActivityIndicator
            size="large"
            color="#142B52"
          />

          <Text>Checking verification status...</Text>

        </View>
      ) : (
        <Card className="gap-4 p-5">

          <View className="flex-row items-center justify-between">

            <Text className="font-bold">
              Verification status
            </Text>

            <Badge
              className={
                verified
                  ? "bg-green-100"
                  : pending
                    ? "bg-amber-100"
                    : rejected
                      ? "bg-red-100"
                      : "bg-muted"
              }
            >
              <Text
                className={
                  verified
                    ? "text-green-700"
                    : pending
                      ? "text-amber-700"
                      : rejected
                        ? "text-red-700"
                        : "text-foreground"
                }
              >
                {statusLabel()}
              </Text>
            </Badge>

          </View>

          {record?.studentNumber && (
            <View className="gap-1">

              <Text className="text-sm text-muted-foreground">
                Student ID number
              </Text>

              <Text className="font-semibold">
                {record.studentNumber}
              </Text>

            </View>
          )}

          {record?.submittedAt && (
            <View className="gap-1">

              <Text className="text-sm text-muted-foreground">
                Submitted
              </Text>

              <Text>
                {new Date(
                  record.submittedAt
                ).toLocaleString()}
              </Text>

            </View>
          )}

          {record?.remarks && (
            <View className="gap-1">

              <Text className="text-sm text-muted-foreground">
                Administrator remarks
              </Text>

              <Text>{record.remarks}</Text>

            </View>
          )}

          <Separator />

          <View className="flex-row items-center gap-3">

            <ShoppingBag
              size={22}
              color="#16A34A"
            />

            <View className="flex-1">

              <Text className="font-semibold">
                Campus pickup
              </Text>

              <Text className="text-sm text-muted-foreground">
                Available to all customers
              </Text>

            </View>

            <CheckCircle
              size={20}
              color="#16A34A"
            />

          </View>

          <View className="flex-row items-center gap-3">

            <Truck
              size={22}
              color={
                verified
                  ? "#16A34A"
                  : "#64748B"
              }
            />

            <View className="flex-1">

              <Text className="font-semibold">
                Delivery
              </Text>

              <Text className="text-sm text-muted-foreground">
                {verified
                  ? "You are eligible for delivery"
                  : "Requires student verification"}
              </Text>

            </View>

            {verified ? (
              <CheckCircle
                size={20}
                color="#16A34A"
              />
            ) : (
              <Lock
                size={18}
                color="#64748B"
              />
            )}

          </View>

        </Card>
      )}

      {pending && !loading && (
        <Card className="mt-4 gap-3 border-amber-200 bg-amber-50 p-5">

          <View className="flex-row items-center gap-2">

            <Clock size={22} color="#B45309" />

            <Text className="font-bold text-amber-800">
              Awaiting administrator review
            </Text>

          </View>

          <Text className="text-sm text-amber-800">
            Your request has been submitted.
            You can refresh this page to check
            whether it has been approved.
          </Text>

        </Card>
      )}

      {verified && !loading && (
        <Card className="mt-4 gap-3 border-green-200 bg-green-50 p-5">

          <CheckCircle
            size={30}
            color="#16A34A"
          />

          <Text className="font-bold text-green-800">
            Student verification approved
          </Text>

          <Text className="text-sm text-green-800">
            You may select campus pickup or delivery
            when placing an order.
          </Text>

        </Card>
      )}

      {!verified && !pending && !loading && (
        <Card className="mt-4 gap-4 p-5">

          <Text className="text-lg font-bold">
            {rejected
              ? "Resubmit verification"
              : "Submit student verification"}
          </Text>

          <View className="gap-2">

            <Label>Student ID number</Label>

            <Input
              value={studentNumber}
              onChangeText={setStudentNumber}
              placeholder="Enter your UC student ID"
              maxLength={50}
              editable={!submitting}
              autoCorrect={false}
            />

          </View>

          <Text className="text-sm text-muted-foreground">
            Enter your official UC student ID number.
            No document upload is required.
          </Text>

          <Button
            onPress={handleSubmit}
            disabled={
              !canSubmit ||
              !studentNumber.trim()
            }
          >
            <Text>
              {submitting
                ? "Submitting..."
                : "Submit verification"}
            </Text>
          </Button>

        </Card>
      )}

      {error ? (
        <Card className="mt-4 gap-3 p-4">

          <Text className="text-sm text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={refresh}
          >
            <Text>Retry</Text>
          </Button>

        </Card>
      ) : null}

      <Button
        variant="outline"
        className="mt-5"
        onPress={refresh}
        disabled={loading || submitting}
      >
        <Text>Refresh verification status</Text>
      </Button>

    </ScrollView>
  );
}