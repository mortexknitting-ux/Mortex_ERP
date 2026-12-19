import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { colors, SectionLabel, StatusPill, SurfaceCard } from "@/components/erp-ui";
import { trpc } from "@/lib/trpc";
import { startOAuthLogin } from "@/constants/oauth";

export default function TeamScreen() {
  const router = useRouter();
  const me = trpc.auth.me.useQuery();
  const directory = trpc.team.directory.useQuery(undefined, { enabled: Boolean(me.data) });
  const [loginBusy, setLoginBusy] = useState(false);

  async function signIn() {
    try {
      setLoginBusy(true);
      await startOAuthLogin();
    } finally {
      setLoginBusy(false);
    }
  }

  return <ScreenContainer><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}><Pressable onPress={() => router.back()} hitSlop={12} style={{ marginRight: 12 }}><MaterialIcons name="arrow-back" size={24} color={colors.navy} /></Pressable><View><Text style={{ color: colors.copper, fontSize: 10, letterSpacing: 1.5, fontWeight: "900" }}>MULTI-USER ACCESS</Text><Text style={{ color: colors.navy, fontSize: 27, fontWeight: "900", marginTop: 3 }}>Team & permissions</Text></View></View>
    <SurfaceCard accent={colors.copper}><View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" }}><MaterialIcons name="admin-panel-settings" size={24} color="#D8E8F7" /></View><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontSize: 15, fontWeight: "900" }}>{me.data ? `Signed in as ${me.data.name ?? me.data.email ?? "team member"}` : "Sign in to manage team access"}</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{me.data ? `${me.data.email ?? "Account email hidden"} · ${me.data.role === "admin" ? "Owner / admin" : "Team user"}` : "Every team member uses their own Manus account. The ERP persists a separate user record and role for each login."}</Text></View></View>{!me.data ? <Pressable onPress={() => { void signIn(); }} style={{ marginTop: 16, backgroundColor: colors.copper, borderRadius: 13, paddingVertical: 13, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}>{loginBusy ? <ActivityIndicator color="#FFFFFF" /> : <MaterialIcons name="login" size={19} color="#FFFFFF" />}<Text style={{ color: "#FFFFFF", fontWeight: "900" }}>Sign in with Manus</Text></Pressable> : <View style={{ marginTop: 15, flexDirection: "row", alignItems: "center", gap: 7 }}><MaterialIcons name="verified-user" size={18} color={colors.teal} /><Text style={{ color: colors.teal, fontSize: 12, fontWeight: "800" }}>Authenticated session · role enforced by backend</Text></View>}</SurfaceCard>

    <View style={{ marginTop: 25 }}><SectionLabel eyebrow="Saved accounts" title="Login directory" /><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: 12 }}>Owner/admin accounts can review the directory below. Additional users appear automatically after their first successful sign-in.</Text>{me.data ? <View style={{ gap: 9 }}>{directory.isLoading ? <ActivityIndicator color={colors.copper} /> : directory.data?.map((user: any) => <SurfaceCard key={user.id}><View style={{ flexDirection: "row", alignItems: "center" }}><View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: user.role === "admin" ? colors.copperSoft : "#EAF0F6", justifyContent: "center", alignItems: "center", marginRight: 10 }}><Text style={{ color: user.role === "admin" ? colors.copper : colors.navy, fontWeight: "900" }}>{String(user.name ?? user.email ?? "U").slice(0, 1).toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontWeight: "900", fontSize: 14 }}>{user.name ?? "Unnamed user"}</Text><Text style={{ color: colors.muted, fontSize: 11, marginTop: 3 }}>{user.email ?? "Email not available"} · {user.loginMethod ?? "Manus OAuth"}</Text></View><StatusPill value={user.role === "admin" ? "ADMIN" : "TEAM USER"} compact /></View></SurfaceCard>)}</View> : <View style={{ padding: 20, borderRadius: 16, backgroundColor: "#F5F7F9", alignItems: "center" }}><MaterialIcons name="group" size={28} color={colors.copper} /><Text style={{ color: colors.navy, fontWeight: "800", marginTop: 8 }}>Sign in to see team accounts</Text></View>}</View>

    <View style={{ marginTop: 24, padding: 14, borderRadius: 15, backgroundColor: colors.tealSoft, flexDirection: "row", gap: 9 }}><MaterialIcons name="lock" size={19} color={colors.teal} /><Text style={{ flex: 1, color: colors.teal, fontSize: 12, lineHeight: 17, fontWeight: "700" }}>ERP data queries are readable in the operational preview. Team directory access is protected, and the starter backend keeps the role check server-side.</Text></View>
  </ScrollView></ScreenContainer>;
}
