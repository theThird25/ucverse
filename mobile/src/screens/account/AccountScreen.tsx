import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import ForgotPasswordScreen from "@/screens/auth/ForgotPasswordScreen";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

import {
  AlertCircle,
  ChevronRight,
  GraduationCap,
  LogOut,
  MapPin,
  Package,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react-native";



import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import ProfileFormScreen from "@/screens/account/ProfileFormScreen";

import StudentVerificationScreen from "@/screens/account/StudentVerificationScreen";

import { useAuth } from "@/hooks/useAuth";

import {
  customerService,
} from "@/services/customer.service";

import type {
  CustomerProfile,
} from "@/types/auth.types";

interface Props {
  onBrowse: () => void;
}

type AccountView =
  | "ACCOUNT"
  | "RESET_PASSWORD"
  | "CREATE_PROFILE"
  | "EDIT_PROFILE"
  | "VERIFICATION";

export default function AccountScreen({
  onBrowse,
}: Props) {
  const { user, logout } = useAuth();

  const [view, setView] =
    useState<AccountView>("ACCOUNT");

  const [profile, setProfile] =
    useState<CustomerProfile | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [missingProfile, setMissingProfile] =
    useState(false);

  const [signingOut, setSigningOut] =
    useState(false);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const uid = user?.uid;

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useForegroundRefresh(() => {
    if (view === "ACCOUNT" && !signingOut) refresh();
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setLoading(true);
      setError("");
      setMissingProfile(false);

      try {
        const data =
          await customerService.getProfile(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setProfile(data);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const apiError = err as {
          status?: number;
          message?: string;
        };

        setProfile(null);

        if (apiError.status === 404) {
          setMissingProfile(true);
        } else {
          setError(
            apiError.message ||
            "Unable to load your customer profile."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (uid) {
      void loadProfile();
    }

    return () => controller.abort();

  }, [uid, revision]);

  function returnToAccount() {
    setView("ACCOUNT");
    refresh();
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

  if (view === "RESET_PASSWORD") {
    return <ForgotPasswordScreen accountEmail={user?.email ?? undefined} onBack={returnToAccount} />;
  }

  if (view === "CREATE_PROFILE") {
    return (
      <ProfileFormScreen
        onBack={returnToAccount}
        onSaved={returnToAccount}
      />
    );
  }

  if (view === "EDIT_PROFILE" && profile) {
    return (
      <ProfileFormScreen
        profile={profile}
        onBack={returnToAccount}
        onSaved={returnToAccount}
      />
    );
  }

  if (view === "VERIFICATION") {
    return (
      <StudentVerificationScreen
        onBack={returnToAccount}
      />
    );
  }

  const verifiedStudent =
    profile?.customerType === "UC_STUDENT" &&
    profile?.verificationStatus === "VERIFIED";

  const displayName =
    profile?.name ||
    user?.name ||
    user?.email ||
    "Customer";

  const address = profile?.location;

  const formattedAddress = address
    ? [
        address.streetAddress,
        address.barangayName,
        address.cityName,
        address.provinceName,
        address.regionName,
        address.zipCode,
        address.country,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <ScrollView
      className="flex-1 bg-background"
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

      <Text className="mb-5 text-2xl font-black text-primary">
        My account
      </Text>

      <Card className="items-center gap-3 p-6">

        <View className="rounded-full bg-primary p-5">
          <UserRound size={42} color="#F4C430" />
        </View>

        <Text className="text-center text-xl font-bold">
          {displayName}
        </Text>

        <Text className="text-center text-muted-foreground">
          {user?.email}
        </Text>

        {user?.emailVerified ? (
          <Badge className="bg-green-100">
            <Text className="text-green-700">
              Email verified
            </Text>
          </Badge>
        ) : (
          <Badge variant="destructive">
            <Text>Email not verified</Text>
          </Badge>
        )}

      </Card>

      {loading && (
        <View className="items-center gap-3 py-10">

          <ActivityIndicator
            size="large"
            color="#142B52"
          />

          <Text className="text-muted-foreground">
            Loading your profile...
          </Text>

        </View>
      )}

      {error ? (
        <Card className="mt-4 gap-3 p-4">

          <Text className="text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={refresh}
          >
            <Text>Try again</Text>
          </Button>

        </Card>
      ) : null}

      {!loading && missingProfile && (
        <Card className="mt-4 gap-3 border-amber-200 bg-amber-50 p-5">

          <View className="flex-row items-center gap-2">

            <AlertCircle
              size={22}
              color="#B45309"
            />

            <Text className="font-bold text-amber-800">
              Complete your profile
            </Text>

          </View>

          <Text className="text-sm text-amber-800">
            Provide your personal information
            and address before placing an order.
          </Text>

          <Button
            onPress={() =>
              setView("CREATE_PROFILE")
            }
          >
            <Text>Complete profile</Text>
          </Button>

        </Card>
      )}

      {profile && !loading && (
        <>

          <Card className="mt-4 gap-4 p-5">

            <View className="flex-row items-center gap-2">

              <ShieldCheck
                size={23}
                color="#142B52"
              />

              <Text className="text-lg font-bold">
                Customer status
              </Text>

            </View>

            <Separator />

            <Text className="text-sm text-muted-foreground">
              Customer type
            </Text>

            <Badge
              className={
                verifiedStudent
                  ? "self-start bg-green-100"
                  : "self-start bg-muted"
              }
            >
              <Text
                className={
                  verifiedStudent
                    ? "text-green-700"
                    : "text-foreground"
                }
              >
                {verifiedStudent
                  ? "Verified UC Student"
                  : "Non-UC Customer"}
              </Text>
            </Badge>

            <Text className="text-sm text-muted-foreground">
              Student verification
            </Text>

            <Text className="font-semibold">
              {profile.verificationStatus.replace(
                /_/g,
                " "
              )}
            </Text>

            <Separator />

            <Text className="text-sm text-muted-foreground">
              Available fulfillment methods
            </Text>

            <Text className="font-semibold">
              {verifiedStudent
                ? "Campus pickup and delivery"
                : "Campus pickup only"}
            </Text>

            <Button
              variant="outline"
              onPress={() =>
                setView("VERIFICATION")
              }
            >
              <GraduationCap
                size={20}
                color="#142B52"
              />

              <Text className="flex-1">
                Student verification
              </Text>

              <ChevronRight
                size={18}
                color="#64748B"
              />
            </Button>

          </Card>

          <Card className="mt-4 gap-4 p-5">

            <View className="flex-row items-center justify-between">

              <Text className="text-lg font-bold">
                Personal information
              </Text>

              <Button
                variant="ghost"
                size="icon"
                onPress={() =>
                  setView("EDIT_PROFILE")
                }
              >
                <Pencil
                  size={20}
                  color="#142B52"
                />
              </Button>

            </View>

            <Separator />

            <Text className="text-sm text-muted-foreground">
              Full name
            </Text>

            <Text className="font-medium">
              {profile.name || "Not provided"}
            </Text>

            <Text className="text-sm text-muted-foreground">
              Username
            </Text>

            <Text className="font-medium">
              {profile.username || "Not provided"}
            </Text>

            <Text className="text-sm text-muted-foreground">
              Contact number
            </Text>

            <Text className="font-medium">
              {profile.contactNumber || "Not provided"}
            </Text>

            <Button
              variant="outline"
              onPress={() =>
                setView("EDIT_PROFILE")
              }
            >
              <Text>Edit profile</Text>
            </Button>

          </Card>

          <Card className="mt-4 gap-3 p-5">

            <View className="flex-row items-center gap-2">

              <MapPin
                size={23}
                color="#142B52"
              />

              <Text className="text-lg font-bold">
                Saved address
              </Text>

            </View>

            <Separator />

            <Text className="leading-6 text-muted-foreground">
              {formattedAddress ||
                "No saved address"}
            </Text>

            <Button
              variant="outline"
              onPress={() =>
                setView("EDIT_PROFILE")
              }
            >
              <Text>Update address</Text>
            </Button>

          </Card>

          <Card className="mt-4 flex-row items-center gap-4 p-5">

            <View className="rounded-xl bg-muted p-3">
              <Package
                size={28}
                color="#142B52"
              />
            </View>

            <View className="flex-1">

              <Text className="text-sm text-muted-foreground">
                Total orders
              </Text>

              <Text className="text-2xl font-black text-primary">
                {profile.orderCount || 0}
              </Text>

            </View>

          </Card>

        </>
      )}

      <Button
        variant="outline"
        onPress={onBrowse}
        className="mt-6"
      >
        <ShoppingBag
          size={18}
          color="#142B52"
        />

        <Text>Browse merchandise</Text>
      </Button>

      <Button variant="outline" className="mt-3" onPress={() => setView("RESET_PASSWORD")}>
        <Text>Reset password</Text>
      </Button>

      <Button
        variant="destructive"
        onPress={handleLogout}
        disabled={signingOut}
        className="mt-3"
      >
        <LogOut size={18} color="#FFFFFF" />

        <Text>
          {signingOut
            ? "Signing out..."
            : "Sign out"}
        </Text>
      </Button>

    </ScrollView>
  );
}