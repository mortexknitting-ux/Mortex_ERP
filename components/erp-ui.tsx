import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { useColors } from "@/hooks/use-colors";

export const colors = {
  navy: "#10263F",
  navyDark: "#0A192B",
  copper: "#C77B45",
  copperSoft: "#F5E5D7",
  teal: "#147D74",
  tealSoft: "#DCF4EF",
  amber: "#B56B17",
  amberSoft: "#FFF0D4",
  rose: "#B33A54",
  roseSoft: "#FBE5EA",
  ink: "#17212B",
  muted: "#6D7A86",
  canvas: "#F4F6F8",
  surface: "#FFFFFF",
  line: "#E3E8ED",
};

export function SectionLabel({ eyebrow, title, action, onAction }: { eyebrow?: string; title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12 }}>
      <View>
        {eyebrow ? <Text style={{ fontSize: 10, letterSpacing: 1.4, fontWeight: "800", color: colors.copper, marginBottom: 4 }}>{eyebrow.toUpperCase()}</Text> : null}
        <Text style={{ fontSize: 20, lineHeight: 24, fontWeight: "800", color: colors.navy }}>{title}</Text>
      </View>
      {action ? <Pressable onPress={onAction} hitSlop={12}><Text style={{ color: colors.copper, fontWeight: "800", fontSize: 12 }}>{action}</Text></Pressable> : null}
    </View>
  );
}

export function MetricCard({ icon, label, value, detail, tone = "navy" }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; value: string; detail?: string; tone?: "navy" | "copper" | "teal" | "amber" | "rose" }) {
  const toneMap = {
    navy: { bg: colors.navy, icon: "#B9D0E8" },
    copper: { bg: colors.copper, icon: "#FFE5D2" },
    teal: { bg: colors.teal, icon: "#C6F3EC" },
    amber: { bg: colors.amber, icon: "#FFE9BC" },
    rose: { bg: colors.rose, icon: "#FFD2DC" },
  } as const;
  const chosen = toneMap[tone];
  return (
    <View style={{ width: 156, minHeight: 126, borderRadius: 18, backgroundColor: chosen.bg, padding: 16, marginRight: 10, justifyContent: "space-between" }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "800", color: "#FFFFFF", opacity: 0.88, maxWidth: 112 }}>{label.toUpperCase()}</Text>
        <MaterialIcons name={icon} size={19} color={chosen.icon} />
      </View>
      <View>
        <Text style={{ color: "#FFFFFF", fontSize: 28, lineHeight: 32, fontWeight: "900", letterSpacing: -0.7 }}>{value}</Text>
        {detail ? <Text style={{ color: "#FFFFFF", opacity: 0.72, fontSize: 11, marginTop: 4 }}>{detail}</Text> : null}
      </View>
    </View>
  );
}

export function StatusPill({ value, compact = false }: { value?: string | null; compact?: boolean }) {
  const colorsByState = (value ?? "PENDING").toUpperCase();
  const tone = colorsByState.includes("COMPLETE") || colorsByState.includes("AVAILABLE") || colorsByState.includes("ON TRACK") || colorsByState.includes("GREIGE STOCK")
    ? { bg: colors.tealSoft, fg: colors.teal }
    : colorsByState.includes("REVIEW") || colorsByState.includes("RISK") || colorsByState.includes("LOW") || colorsByState.includes("PARTIAL")
      ? { bg: colors.amberSoft, fg: colors.amber }
      : colorsByState.includes("ERROR") || colorsByState.includes("OVER")
        ? { bg: colors.roseSoft, fg: colors.rose }
        : { bg: "#EAF0F6", fg: colors.navy };
  return <View style={{ alignSelf: "flex-start", backgroundColor: tone.bg, borderRadius: 999, paddingHorizontal: compact ? 8 : 10, paddingVertical: compact ? 4 : 6 }}><Text style={{ color: tone.fg, fontSize: compact ? 10 : 11, fontWeight: "800", letterSpacing: 0.25 }}>{(value ?? "PENDING").replaceAll("⏳ ", "").replaceAll("📦 ", "")}</Text></View>;
}

export function SurfaceCard({ children, accent, onPress }: { children: React.ReactNode; accent?: string; onPress?: () => void }) {
  const content = <View style={{ backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, overflow: "hidden" }}><View style={{ borderLeftWidth: accent ? 3 : 0, borderLeftColor: accent ?? colors.copper, padding: 15 }}>{children}</View></View>;
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}>{content}</Pressable> : content;
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  const palette = useColors();
  return <View style={{ padding: 28, alignItems: "center", borderRadius: 16, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface }}><MaterialIcons name="inbox" size={30} color={colors.copper} /><Text style={{ color: colors.navy, fontWeight: "800", fontSize: 16, marginTop: 9 }}>{title}</Text><Text style={{ color: colors.muted, textAlign: "center", fontSize: 12, lineHeight: 18, marginTop: 4 }}>{detail}</Text></View>;
}

export function TipBanner({ id, children }: { id: string; children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    void AsyncStorage.multiGet(["mortex.hideTips", `mortex.tip.${id}`]).then((entries) => {
      const hidden = entries.some(([, value]) => value === "1");
      setVisible(!hidden);
    });
  }, [id]);
  if (!visible) return null;
  return <View style={{ marginBottom: 16, padding: 12, borderRadius: 14, backgroundColor: "#EAF0F6", borderWidth: 1, borderColor: "#D4E0EB", flexDirection: "row", alignItems: "flex-start", gap: 9 }}><MaterialIcons name="lightbulb" size={18} color={colors.copper} /><Text style={{ flex: 1, color: colors.navy, fontSize: 11, lineHeight: 16 }}>{children}</Text><Pressable onPress={() => { setVisible(false); void AsyncStorage.setItem(`mortex.tip.${id}`, "1"); }} hitSlop={10}><MaterialIcons name="close" size={16} color={colors.muted} /></Pressable></View>;
}

export function ActionTile({ icon, label, detail, tone = "navy", onPress }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; detail: string; tone?: "navy" | "copper" | "teal" | "amber" | "rose"; onPress: () => void }) {
  const palette = { navy: colors.navy, copper: colors.copper, teal: colors.teal, amber: colors.amber, rose: colors.rose }[tone];
  return <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, minHeight: 104, padding: 13, borderRadius: 18, backgroundColor: palette, opacity: pressed ? 0.86 : 1, transform: [{ scale: pressed ? 0.97 : 1 }], shadowColor: "#0A192B", shadowOpacity: 0.18, shadowRadius: 7, shadowOffset: { width: 0, height: 4 }, elevation: 4 })}><View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.35)" }}><MaterialIcons name={icon} size={19} color="#FFFFFF" /></View><Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "900", marginTop: 10 }}>{label}</Text><Text style={{ color: "#FFFFFF", opacity: 0.76, fontSize: 10, marginTop: 3 }}>{detail}</Text></Pressable>;
}

export async function setTipsHidden(hidden: boolean) {
  await AsyncStorage.setItem("mortex.hideTips", hidden ? "1" : "0");
}
