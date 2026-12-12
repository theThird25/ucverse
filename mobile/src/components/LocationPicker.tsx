import { useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    View,
} from "react-native";

import {
    Check,
    ChevronDown,
    X,
} from "lucide-react-native";

import {
    SafeAreaView,
} from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import type {
    LocationOption,
} from "@/types/location.types";

interface Props {
  label: string;
  value: string;
  options: LocationOption[];
  placeholder?: string;
  loading?: boolean;
  disabled?: boolean;
  onChange: (option: LocationOption) => void;
}

export default function LocationPicker({
  label,
  value,
  options,
  placeholder = "Select an option",
  loading = false,
  disabled = false,
  onChange,
}: Props) {
  const [visible, setVisible] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const selected = options.find(
    (item) => item.code === value
  );

  const filtered = options.filter(
    (item) =>
      item.name.toLowerCase().includes(
        search.trim().toLowerCase()
      )
  );

  function close() {
    setVisible(false);
    setSearch("");
  }

  return (
    <View className="gap-2">

      <Label>{label}</Label>

      <Button
        variant="outline"
        disabled={disabled || loading}
        className="justify-between"
        onPress={() => setVisible(true)}
      >
        <Text
          numberOfLines={1}
          className="flex-1 text-left"
        >
          {loading
            ? "Loading..."
            : selected?.name || placeholder}
        </Text>

        {loading ? (
          <ActivityIndicator color="#142B52" />
        ) : (
          <ChevronDown
            size={18}
            color="#64748B"
          />
        )}
      </Button>

      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={close}
      >
        <SafeAreaView className="flex-1 bg-background">

          <View className="gap-4 border-b border-border p-4">

            <View className="flex-row items-center justify-between">

              <Text className="text-xl font-bold text-primary">
                {label}
              </Text>

              <Button
                variant="ghost"
                size="icon"
                onPress={close}
              >
                <X size={24} color="#142B52" />
              </Button>

            </View>

            <Input
              placeholder={`Search ${label.toLowerCase()}...`}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
            />

          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                className="flex-row items-center justify-between border-b border-border px-5 py-4"
                onPress={() => {
                  onChange(item);
                  close();
                }}
              >
                <Text className="flex-1">
                  {item.name}
                </Text>

                {value === item.code && (
                  <Check
                    size={20}
                    color="#16A34A"
                  />
                )}
              </Pressable>
            )}
            ListEmptyComponent={
              <View className="items-center p-8">
                <Text className="text-muted-foreground">
                  No locations found.
                </Text>
              </View>
            }
          />

        </SafeAreaView>
      </Modal>

    </View>
  );
}