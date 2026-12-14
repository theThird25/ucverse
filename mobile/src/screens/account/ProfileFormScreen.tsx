import { useRef, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    ScrollView,
    View,
} from "react-native";

import {
    ArrowLeft,
    MapPin,
    Save,
    UserRound,
} from "lucide-react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import LocationForm, {
    EMPTY_LOCATION,
} from "@/components/LocationForm";

import { useAuth } from "@/hooks/useAuth";

import {
    customerService,
} from "@/services/customer.service";

import {
    validateProfile,
} from "@/utils/profile-validation";

import type {
    CreateProfileRequest,
    CustomerProfile,
} from "@/types/auth.types";

interface Props {
  profile?: CustomerProfile;
  onBack: () => void;
  onSaved: () => void;
}

export default function ProfileFormScreen({
  profile,
  onBack,
  onSaved,
}: Props) {
  const { user } = useAuth();

  const editing = !!profile;
  const lock = useRef(false);
  const [student, setStudent] = useState(false);
  const [studentNumber, setStudentNumber] = useState("");

  const [form, setForm] =
    useState<CreateProfileRequest>({
      firstName: profile?.firstName || "",
      middleName: profile?.middleName || "",
      lastName: profile?.lastName || "",
      username: profile?.username || "",
      contactNumber: profile?.contactNumber || "",
      dateOfBirth: profile?.dateOfBirth || "",
      gender: profile?.gender || "",
      genderDescription:
        profile?.genderDescription || "",
      location: {
        ...EMPTY_LOCATION,
        ...profile?.location,
      },
      privacyConsent: editing,
    });

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  function update<
    K extends keyof CreateProfileRequest
  >(
    key: K,
    value: CreateProfileRequest[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSave() {
    if (!user?.emailVerified || lock.current) {
      return;
    }

    setError("");

    const data: CreateProfileRequest = {
      ...form,
      firstName: form.firstName.trim(),
      middleName: (form.middleName || "").trim(),
      lastName: form.lastName.trim(),
      username: form.username.trim(),
      contactNumber: form.contactNumber.trim(),
      location: {
        ...form.location,
        streetAddress:
          form.location.streetAddress.trim(),
      },
    };

    const validation = validateProfile(data);

    if (validation) {
      setError(validation);
      return;
    }

    lock.current = true;
    setSubmitting(true);

    try {
      if (editing) {
        const {
          username,
          privacyConsent,
          ...updateData
        } = data;

        void username;
        void privacyConsent;

        await customerService.updateProfile(
          updateData
        );
      } else {
        if (student && !/^[0-9]+(-[0-9]+)*$/.test(studentNumber.trim())) {
          setError("Enter your student ID using digits separated by optional hyphens.");
          return;
        }
        await customerService.createProfile({
          ...data,
          studentNumber: student ? studentNumber.trim() : undefined,
        });
      }

      Alert.alert(
        "Success",
        editing
          ? "Your profile has been updated."
          : "Your customer profile is complete."
      );

      onSaved();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your profile."
      );
    } finally {
      lock.current = false;
      setSubmitting(false);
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
    >

      <Button
        variant="ghost"
        onPress={onBack}
        disabled={submitting}
        className="mb-4 self-start"
      >
        <ArrowLeft size={18} color="#142B52" />
        <Text>Back to account</Text>
      </Button>

      <Text className="text-2xl font-black text-primary">
        {editing
          ? "Edit profile"
          : "Complete your profile"}
      </Text>

      <Text className="mb-5 mt-2 text-muted-foreground">
        Provide your customer information
        for order processing and fulfillment.
      </Text>

      <Card className="gap-4 p-5">

        <View className="flex-row items-center gap-2">
          <UserRound size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Personal information
          </Text>
        </View>

        <View className="gap-2">
          <Label>Email address</Label>

          <Input
            value={user?.email || ""}
            editable={false}
            className="bg-muted"
          />
        </View>

        <View className="gap-2">
          <Label>First name *</Label>

          <Input
            value={form.firstName}
            maxLength={100}
            onChangeText={(value) =>
              update("firstName", value)
            }
          />
        </View>

        <View className="gap-2">
          <Label>Middle name</Label>

          <Input
            value={form.middleName || ""}
            maxLength={100}
            onChangeText={(value) =>
              update("middleName", value)
            }
          />
        </View>

        <View className="gap-2">
          <Label>Last name *</Label>

          <Input
            value={form.lastName}
            maxLength={100}
            onChangeText={(value) =>
              update("lastName", value)
            }
          />
        </View>

        <View className="gap-2">
          <Label>Username *</Label>

          <Input
            value={form.username}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!editing && !submitting}
            maxLength={30}
            className={editing ? "bg-muted" : ""}
            onChangeText={(value) =>
              update("username", value)
            }
          />
        </View>

        <View className="gap-2">
          <Label>Contact number *</Label>

          <Input
            value={form.contactNumber}
            keyboardType="phone-pad"
            maxLength={20}
            placeholder="09XXXXXXXXX"
            onChangeText={(value) =>
              update("contactNumber", value)
            }
          />
        </View>

        <View className="gap-2">
          <Label>Date of birth (optional)</Label>

          <Input
            value={form.dateOfBirth || ""}
            placeholder="YYYY-MM-DD"
            maxLength={10}
            onChangeText={(value) =>
              update("dateOfBirth", value)
            }
          />
        </View>

        <View className="gap-2">

          <Label>Gender (optional)</Label>

          <View className="flex-row flex-wrap gap-2">

            {[
              "Male",
              "Female",
              "Prefer not to say",
              "Other",
            ].map((gender) => (
              <Button
                key={gender}
                size="sm"
                variant={
                  form.gender === gender
                    ? "default"
                    : "outline"
                }
                onPress={() =>
                  setForm((current) => ({
                    ...current,
                    gender:
                      current.gender === gender
                        ? ""
                        : gender,
                    genderDescription: "",
                  }))
                }
              >
                <Text>{gender}</Text>
              </Button>
            ))}

          </View>

          {form.gender === "Other" && (
            <Input
              value={form.genderDescription || ""}
              maxLength={100}
              placeholder="Please specify (optional)"
              onChangeText={(value) =>
                update("genderDescription", value)
              }
            />
          )}

        </View>

      </Card>

      <Card className="mt-4 gap-4 p-5">

        <View className="flex-row items-center gap-2">
          <MapPin size={23} color="#142B52" />

          <Text className="text-lg font-bold">
            Address information
          </Text>
        </View>

        <LocationForm
          value={form.location}
          onChange={(location) =>
            update("location", location)
          }
        />

      </Card>

      {!editing && (
        <Card className="mt-4 gap-3 p-5">

          <View className="flex-row items-center gap-3">
            <Checkbox checked={student} onCheckedChange={setStudent} />
            <Text>I am a UC student</Text>
          </View>
          {student && (
            <>
              <Label>UC student ID number</Label>
              <Input value={studentNumber} onChangeText={setStudentNumber} maxLength={50} />
              <Text className="text-sm">Pickup only until an administrator verifies your request.</Text>
            </>
          )}
          <Text className="font-bold">
            Privacy consent
          </Text>

          <View className="flex-row items-start gap-3">

            <Checkbox
              checked={form.privacyConsent}
              onCheckedChange={(checked) =>
                update("privacyConsent", checked)
              }
            />

            <Text className="flex-1 text-sm">
              I consent to the processing of my
              customer information for account
              management, order processing,
              fulfillment and student verification
              when requested.
            </Text>

          </View>

        </Card>
      )}

      {error ? (
        <View className="mt-4 rounded-lg bg-red-50 p-4">

          <Text className="text-sm text-destructive">
            {error}
          </Text>

        </View>
      ) : null}

      <Button
        className="mt-5"
        onPress={handleSave}
        disabled={submitting || !user?.emailVerified}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Save size={18} color="#FFFFFF" />
        )}

        <Text>
          {submitting
            ? "Saving..."
            : editing
              ? "Save changes"
              : "Complete profile"}
        </Text>
      </Button>

    </ScrollView>
  );
}