import { createContext, useContext, type ComponentProps } from "react";
import { ToastAndroid, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Button } from "./ui/button";
import { Text } from "./ui/text";
import { Input } from "./ui/input";
import { copy } from "../copy";
import { cn } from "../lib/utils";

export const Display = createContext({ rtl: false, dark: false, fonts: false });
export function useDisplay() {
  const options = useContext(Display);
  return {
    ...options,
    t: options.rtl ? copy.ar : copy.en,
    locale: options.rtl ? "ar-SY" : "en-GB",
    ink: options.dark ? "#b1e8eb" : "#07585f",
  };
}
export function Label({
  className,
  strong = false,
  ...props
}: ComponentProps<typeof Text> & { strong?: boolean }) {
  const { rtl, fonts } = useDisplay();
  // Android aligns to the start edge of the inherited layout direction.
  // Forcing text-right here would mirror RTL paragraphs a second time.
  return (
    <Text
      {...props}
      className={cn("leading-7", className)}
      style={
        fonts
          ? { fontFamily: (rtl ? "Plex" : "Latin") + (strong ? "Bold" : "") }
          : undefined
      }
    />
  );
}
export function Field({
  label,
  ...props
}: ComponentProps<typeof Input> & { label: string }) {
  const { rtl } = useDisplay();
  return (
    <View className="gap-1">
      <Label strong>{label}</Label>
      <Input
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
  ...props
}: ComponentProps<typeof Button> & {
  icon: ComponentProps<typeof Feather>["name"];
  label: string;
}) {
  const { ink } = useDisplay();
  return (
    <Button
      variant="ghost"
      size="icon"
      accessibilityLabel={label}
      onLongPress={() => ToastAndroid.show(label, ToastAndroid.SHORT)}
      {...props}
    >
      <Feather name={icon} size={22} color={ink} />
    </Button>
  );
}
export function Action({
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "children"> & { children: string }) {
  return (
    <Button {...props}>
      <Label strong className="shrink text-center">
        {children}
      </Label>
    </Button>
  );
}
