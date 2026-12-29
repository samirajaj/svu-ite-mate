import { useState, type ComponentProps } from "react";
import { Keyboard, Modal, ScrollView, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { cn } from "../lib/utils";
import { colors } from "../theme";
import { IconAction, Label, useDisplay } from "./controls";
import { Button } from "./ui/button";

export type Choice<T extends string> = {
  value: T;
  label: string;
  icon: ComponentProps<typeof Feather>["name"];
  description?: string;
};

type ChoiceFieldProps<T extends string> = {
  label: string;
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function ChoiceField<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceFieldProps<T>) {
  const { rtl, dark, ink } = useDisplay();
  const [open, setOpen] = useState(false);
  const current = options.find((item) => item.value === value);
  if (!current)
    throw new Error("The selected value must appear in the list of options.");

  function close() {
    setOpen(false);
  }

  return (
    <>
      <Button
        variant="outline"
        role="combobox"
        className="gap-3 rounded-xl px-4 py-3"
        accessibilityLabel={label + " · " + current.label}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
      >
        <Feather name={current.icon} size={21} color={ink} accessible={false} />
        <View className="flex-1">
          <Label className="text-sm leading-6 text-muted-foreground">
            {label}
          </Label>
          <Label strong className="text-lg leading-7">
            {current.label}
          </Label>
        </View>
        <Feather name="chevron-down" size={20} color={ink} accessible={false} />
      </Button>
      <Modal
        transparent
        visible={open}
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}
      >
        <SafeAreaProvider>
          <View
            className="flex-1 justify-end"
            style={[colors(dark), { direction: rtl ? "rtl" : "ltr" }]}
          >
            <Button
              variant="ghost"
              accessible={false}
              focusable={false}
              importantForAccessibility="no"
              className="absolute inset-0 rounded-none bg-deep/50 active:bg-deep/50"
              onPress={close}
            />
            <SafeAreaView
              edges={["left", "right", "bottom"]}
              className="mx-auto max-h-[90%] w-full max-w-2xl rounded-t-3xl bg-background"
              accessibilityViewIsModal
              onAccessibilityEscape={close}
            >
              <View className="mx-5 flex-row items-center border-b border-brass py-3">
                <Label
                  display
                  role="heading"
                  className="flex-1 text-2xl leading-10 text-primary"
                >
                  {label}
                </Label>
                <IconAction
                  icon="x"
                  label={rtl ? "إغلاق" : "Close"}
                  onPress={close}
                />
              </View>
              <ScrollView
                className="grow-0"
                keyboardShouldPersistTaps="handled"
              >
                <View
                  role="radiogroup"
                  accessibilityLabel={label}
                  className="gap-1 p-3"
                >
                  {options.map((item) => {
                    const checked = item.value === value;
                    return (
                      <Button
                        key={item.value}
                        variant="ghost"
                        role="radio"
                        accessibilityLabel={item.label}
                        accessibilityHint={item.description}
                        accessibilityState={{ checked }}
                        className={cn(
                          "gap-3 rounded-xl px-3 py-4",
                          checked && "bg-secondary",
                        )}
                        onPress={() => {
                          close();
                          if (!checked) onChange(item.value);
                        }}
                      >
                        <Feather
                          name={item.icon}
                          size={21}
                          color={ink}
                          accessible={false}
                        />
                        <View className="flex-1">
                          <Label
                            strong
                            className="text-lg leading-7 text-primary"
                          >
                            {item.label}
                          </Label>
                          {item.description && (
                            <Label className="text-sm leading-6 text-muted-foreground">
                              {item.description}
                            </Label>
                          )}
                        </View>
                        {checked && (
                          <Feather
                            name="check"
                            size={22}
                            color={ink}
                            accessible={false}
                          />
                        )}
                      </Button>
                    );
                  })}
                </View>
              </ScrollView>
            </SafeAreaView>
          </View>
        </SafeAreaProvider>
      </Modal>
    </>
  );
}
