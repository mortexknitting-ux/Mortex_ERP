import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { colors, SectionLabel, SurfaceCard } from "@/components/erp-ui";

const steps = [
  ["Start at Home", "Four numbers show today, month, yarn and open P.O. activity."],
  ["Do an entry", "Use Entry to open the production ledger and review shift records."],
  ["Check Yarn", "Stock is the daily yarn control screen; use plain-language views for buying and running out."],
  ["Open Orders", "Search a P.O. by number, buyer, fabric or status."],
  ["Read Reports", "Choose daily, weekly, mid-monthly or monthly wages and production."],
  ["Print A4", "Open a report preview, then use Print / Save PDF on mobile or web."],
  ["Use More", "Less frequent screens, team access and help are grouped in More."],
  ["Ask for access", "Team & permissions uses secure sign-in; admins can review the directory."],
];

export default function HowToUseScreen() {
  const router = useRouter();
  return <ScreenContainer><ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 30 }}><Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 18 }}><MaterialIcons name="arrow-back" size={19} color={colors.copper} /><Text style={{ color: colors.copper, fontWeight: "900", fontSize: 12 }}>BACK TO MORE</Text></Pressable><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.5 }}>TEAM GUIDE</Text><Text style={{ color: colors.navy, fontSize: 29, fontWeight: "900", marginTop: 4 }}>How to use Mortex</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, marginBottom: 22 }}>Eight short steps for the daily textile-export workflow.</Text><SectionLabel eyebrow="Start here" title="The simple route" /><View style={{ gap: 10 }}>{steps.map(([title, detail], index) => <SurfaceCard key={title}><View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}><View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: index === 0 ? colors.copper : colors.navy, alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#FFFFFF", fontWeight: "900" }}>{index + 1}</Text></View><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontSize: 14, fontWeight: "900" }}>{title}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{detail}</Text></View></View></SurfaceCard>)}</View></ScrollView></ScreenContainer>;
}
