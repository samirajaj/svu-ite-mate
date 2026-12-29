import { createContext, useContext, type ComponentProps } from "react";
import { ToastAndroid, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Button } from "./ui/button";
import { Text } from "./ui/text";
import { Input } from "./ui/input";
import { copy } from "../copy";
import { ink } from "../theme";
import { cn } from "../lib/utils";

export const Display = createContext({ rtl: false, dark: false, fonts: false });
export function useDisplay() {
  const options = useContext(Display);
  return {
    ...options,
    t: options.rtl ? copy.ar : copy.en,
    locale: options.rtl ? "ar-SY" : "en-GB",
    ink: ink(options.dark),
  };
}
export function Label({
  className,
  strong = false,
  display = false,
  brand = false,
  ...props
}: ComponentProps<typeof Text> & {
  strong?: boolean;
  display?: boolean;
  brand?: boolean;
}) {
  const { rtl, fonts } = useDisplay();
  const language = rtl && !brand ? "Arabic" : "Latin";
  const family =
    language + (brand || display ? "Heading" : strong ? "Bold" : "");
  // Android aligns to the start edge of the inherited layout direction.
  // Forcing text-right here would mirror RTL paragraphs a second time.
  return (
    <Text
      {...props}
      className={cn("leading-7", className)}
      style={fonts ? { fontFamily: family } : undefined}
    />
  );
}
export function Field({
  label,
  ...props
}: ComponentProps<typeof Input> & { label: string }) {
  const { rtl, fonts } = useDisplay();
  return (
    <View className="gap-1">
      <Label strong>{label}</Label>
      <Input
        style={fonts ? { fontFamily: rtl ? "Arabic" : "Latin" } : undefined}
        accessibilityLabel={label}
        autoCorrect={false}
        textAlign={rtl ? "right" : "left"}
        {...props}
      />
    </View>
  );
}
export function IconAction({
  icon,
  label,
  inverse = false,
  ...props
}: ComponentProps<typeof Button> & {
  inverse?: boolean;
  icon: ComponentProps<typeof Feather>["name"];
  label: string;
}) {
  const { ink } = useDisplay();
  return (
    <Button
      variant="ghost"
      size="icon"
      className={inverse ? "active:bg-ocean" : undefined}
      accessibilityLabel={label}
      onLongPress={() => ToastAndroid.show(label, ToastAndroid.SHORT)}
      {...props}
    >
      <Feather name={icon} size={21} color={inverse ? "#ffffff" : ink} />
    </Button>
  );
}
export function Action({
  children,
  icon,
  ...props
}: Omit<ComponentProps<typeof Button>, "children"> & {
  children: string;
  icon?: ComponentProps<typeof Feather>["name"];
}) {
  const { ink, dark } = useDisplay();
  const iconColor =
    !props.variant || props.variant === "default"
      ? dark
        ? "#052337"
        : "#ffffff"
      : ink;
  return (
    <Button accessibilityLabel={children} {...props}>
      {icon && (
        <Feather name={icon} size={19} color={iconColor} accessible={false} />
      )}
      <Label strong className="shrink text-center">
        {children}
      </Label>
    </Button>
  );
}
