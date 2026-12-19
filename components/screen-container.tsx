import { Pressable, Text, View, type ViewProps } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { cn } from "@/lib/utils";

export interface ScreenContainerProps extends ViewProps {
  /**
   * SafeArea edges to apply. Defaults to ["top", "left", "right"].
   * Bottom is typically handled by Tab Bar.
   */
  edges?: Edge[];
  /**
   * Tailwind className for the content area.
   */
  className?: string;
  /**
   * Additional className for the outer container (background layer).
   */
  containerClassName?: string;
  /**
   * Additional className for the SafeAreaView (content layer).
   */
  safeAreaClassName?: string;
}

/**
 * A container component that properly handles SafeArea and background colors.
 *
 * The outer View extends to full screen (including status bar area) with the background color,
 * while the inner SafeAreaView ensures content is within safe bounds.
 *
 * Usage:
 * ```tsx
 * <ScreenContainer className="p-4">
 *   <Text className="text-2xl font-bold text-foreground">
 *     Welcome
 *   </Text>
 * </ScreenContainer>
 * ```
 */
export function ScreenContainer({
  children,
  edges = ["top", "left", "right"],
  className,
  containerClassName,
  safeAreaClassName,
  style,
  ...props
}: ScreenContainerProps) {
  const router = useRouter();
  return (
    <View
      className={cn(
        "flex-1",
        "bg-background",
        containerClassName
      )}
      {...props}
    >
      <SafeAreaView
        edges={edges}
        className={cn("flex-1", safeAreaClassName)}
        style={style}
      >
        <View className={cn("flex-1", className)}>
          <Pressable onPress={() => router.replace("/")} hitSlop={8} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 6, opacity: pressed ? 0.72 : 1 })}>
            <View style={{ width: 29, height: 29, borderRadius: 10, backgroundColor: "#10263F", alignItems: "center", justifyContent: "center", borderBottomWidth: 2, borderBottomColor: "#C77B45" }}><Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "900" }}>M</Text></View>
            <Text style={{ color: "#10263F", fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }}>MORTEX INTERNATIONAL</Text>
          </Pressable>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
