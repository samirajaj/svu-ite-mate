import { Image, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Label, useDisplay } from "./controls";

export function Wordmark() {
  const { dark } = useDisplay();
  return (
    <View
      accessibilityLabel="SVU ITE Mate"
      accessible
      className="flex-1 flex-row items-center gap-2"
    >
      <View className={dark ? "rounded-md bg-white p-1" : "p-1"}>
        <Image
          source={require("../../assets/brand/signature.png")}
          className="h-11 w-10"
          resizeMode="contain"
          accessible={false}
        />
      </View>
      <Label brand className="shrink text-lg leading-7 text-primary">
        ITE Mate
      </Label>
    </View>
  );
}

export function Detail({
  icon,
  children,
  featured = false,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  children: string;
  featured?: boolean;
}) {
  const { ink } = useDisplay();
  return (
    <View className="flex-row items-center gap-3">
      <Feather
        name={icon}
        size={16}
        color={featured ? "#ebd086" : ink}
        accessible={false}
      />
      <Label
        className={
          featured ? "flex-1 text-frost" : "flex-1 text-muted-foreground"
        }
      >
        {children}
      </Label>
    </View>
  );
}
