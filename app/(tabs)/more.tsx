import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ActionTile, colors, SectionLabel, SurfaceCard, TipBanner, setTipsHidden } from "@/components/erp-ui";

export default function MoreScreen() {
  const router = useRouter();
  const [tipsHidden, setHidden] = useState(false);
  return <ScreenContainer><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingBottom: 30 }}>
    <View style={{ marginBottom: 18 }}><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.5 }}>MORTEX LAUNCHER</Text><Text style={{ color: colors.navy, fontSize: 29, fontWeight: "900", marginTop: 4 }}>More tools</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>Everything else, grouped by the work you need to do.</Text></View>
    <TipBanner id="more">Use this launcher for less frequent screens. Your five daily screens stay on the bottom bar.</TipBanner>
    <SectionLabel eyebrow="Daily work" title="Do now" />
    <View style={{ flexDirection: "row", gap: 10, marginBottom: 22 }}><ActionTile icon="precision-manufacturing" label="Production entry" detail="Record a shift" tone="copper" onPress={() => router.push("/production")} /><ActionTile icon="local-shipping" label="Yarn in / out" detail="Open stock control" tone="teal" onPress={() => router.push("/stock")} /></View>
    <View style={{ flexDirection: "row", gap: 10, marginBottom: 24 }}><ActionTile icon="assignment" label="New P.O view" detail="Order requirements" tone="navy" onPress={() => router.push("/orders")} /><ActionTile icon="summarize" label="Today report" detail="Wages & production" tone="amber" onPress={() => router.push("/reports")} /></View>
    <SectionLabel eyebrow="Overviews" title="Look at" />
    <View style={{ gap: 10, marginBottom: 24 }}><LauncherRow icon="inventory-2" title="Yarn stock report" detail="Master-format stock, contracts and low stock" onPress={() => router.push("/stock")} /><LauncherRow icon="layers" title="Greige & fabric" detail="Balances, dyeing issue and returns" onPress={() => router.push("/stock")} /><LauncherRow icon="list-alt" title="Order status" detail="Buyer, PO, fabric and delivery requirements" onPress={() => router.push("/orders")} /></View>
    <SectionLabel eyebrow="Money & export" title="Management" />
    <View style={{ gap: 10, marginBottom: 24 }}><LauncherRow icon="print" title="Printable reports" detail="A4 wages and production reports" onPress={() => router.push("/reports")} /><LauncherRow icon="account-balance" title="Knitter balance" detail="Yarn issue, 1% ghati, fabric received and balance" onPress={() => router.push("/reports")} /><LauncherRow icon="groups" title="Team & permissions" detail="Sign-in, admin and team-user directory" onPress={() => router.push("/team")} /></View>
    <SectionLabel eyebrow="Admin & help" title="Support" />
    <View style={{ gap: 10 }}><LauncherRow icon="menu-book" title="How to use" detail="Eight short steps for the team" onPress={() => router.push("/how-to-use" as never)} /><SurfaceCard><View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><MaterialIcons name="tips-and-updates" size={21} color={colors.copper} /><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontWeight: "900", fontSize: 13 }}>Page tips</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{tipsHidden ? "Hidden for this device" : "Shown on working pages"}</Text></View><Pressable onPress={() => { const next = !tipsHidden; setHidden(next); void setTipsHidden(next); }} style={{ paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999, backgroundColor: tipsHidden ? colors.navy : colors.copper }}><Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "900" }}>{tipsHidden ? "SHOW" : "HIDE"}</Text></Pressable></View></SurfaceCard></View>
  </ScrollView></ScreenContainer>;
}

function LauncherRow({ icon, title, detail, onPress }: { icon: keyof typeof MaterialIcons.glyphMap; title: string; detail: string; onPress: () => void }) { return <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}><SurfaceCard><View style={{ flexDirection: "row", alignItems: "center", gap: 11 }}><View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: colors.copperSoft, alignItems: "center", justifyContent: "center", shadowColor: colors.navy, shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 }}><MaterialIcons name={icon} size={20} color={colors.copper} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontWeight: "900", fontSize: 14 }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{detail}</Text></View><MaterialIcons name="chevron-right" size={21} color={colors.copper} /></View></SurfaceCard></Pressable>; }
