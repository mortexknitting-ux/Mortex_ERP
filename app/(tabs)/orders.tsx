import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Modal, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { colors, SectionLabel, StatusPill, SurfaceCard, TipBanner } from "@/components/erp-ui";
import type { Row as ErpRow } from "@/lib/erp-engine";
import { useOrders } from "@/lib/erp-store";

const num = (value: unknown) => Number(value ?? 0) || 0;
const kg = (value: unknown) => `${num(value).toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`;

export default function OrdersScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [selected, setSelected] = useState<ErpRow | null>(null);
  const query = useOrders({ query: search || undefined, status: status === "ALL" ? undefined : status });
  const sourceRows = query.data;
  const orders = useMemo(() => sourceRows.filter((row: any) => {
    const text = `${row.poNo ?? ""} ${row.buyer ?? ""} ${row.fabricType ?? ""}`.toLowerCase();
    return !search || text.includes(search.toLowerCase());
  }).filter((row: any) => status === "ALL" || String(row.status ?? "").toUpperCase() === status), [sourceRows, search, status]);

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => { void query.refetch(); }} tintColor={colors.copper} />} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><View><Text style={{ color: colors.copper, fontSize: 10, letterSpacing: 1.5, fontWeight: "900" }}>ORDER REQUIREMENTS</Text><Text style={{ color: colors.navy, fontSize: 28, fontWeight: "900", marginTop: 4 }}>PO control room</Text></View><View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: colors.navy, justifyContent: "center", alignItems: "center" }}><MaterialIcons name="receipt-long" size={22} color="#D8E8F7" /></View></View>
        <TipBanner id="orders">Search by P.O., buyer or fabric. Tap a line to see its requirement, pieces, GSM, recipe and status.</TipBanner>
        <View style={{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", paddingHorizontal: 13, marginBottom: 14 }}><MaterialIcons name="search" size={21} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search PO, buyer, fabric..." placeholderTextColor={colors.muted} style={{ flex: 1, marginLeft: 8, color: colors.ink, fontSize: 14 }} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 5, marginBottom: 18 }}>{["ALL", "PENDING", "IN PROD", "COMPLETE"].map((item) => <Pressable key={item} onPress={() => setStatus(item)} style={{ borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: status === item ? colors.navy : colors.surface, borderWidth: 1, borderColor: status === item ? colors.navy : colors.line }}><Text style={{ color: status === item ? "#FFFFFF" : colors.muted, fontSize: 11, fontWeight: "800" }}>{item}</Text></Pressable>)}</ScrollView>

        <SectionLabel eyebrow={`${orders.length} visible lines`} title="Order pipeline" />
        <View style={{ gap: 10 }}>{orders.map((order: any, index: number) => <SurfaceCard key={`${order.poNo}-${order.id ?? index}`} onPress={() => setSelected(order)}><View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontWeight: "900", fontSize: 15 }}>{order.poNo}</Text><Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{order.buyer ?? "Buyer pending"}  ·  {order.color ?? "Color pending"}</Text></View><StatusPill value={order.status} compact /></View><View style={{ flexDirection: "row", marginTop: 13, gap: 22 }}><View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800" }}>FABRIC</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: "800", marginTop: 3 }}>{kg(order.fabricRequiredKg)}</Text></View><View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800" }}>PIECES</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: "800", marginTop: 3 }}>{num(order.totalPcs).toLocaleString() || "—"}</Text></View><View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800" }}>GSM</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: "800", marginTop: 3 }}>{order.gsm ?? "—"}</Text></View></View></SurfaceCard>)}</View>
        {!orders.length ? <View style={{ padding: 28, alignItems: "center" }}><MaterialIcons name="search-off" size={30} color={colors.copper} /><Text style={{ color: colors.navy, fontWeight: "800", marginTop: 9 }}>No order lines found</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Try a different PO, buyer, or status filter.</Text></View> : null}
      </ScrollView>
      <Modal visible={Boolean(selected)} animationType="slide" transparent onRequestClose={() => setSelected(null)}><View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(10,25,43,0.48)" }}><View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 34 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}><View><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.3 }}>PO DETAIL</Text><Text style={{ color: colors.navy, fontSize: 24, fontWeight: "900", marginTop: 5 }}>{selected?.poNo}</Text></View><Pressable onPress={() => setSelected(null)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><View style={{ height: 1, backgroundColor: colors.line, marginVertical: 16 }} /><View style={{ gap: 12 }}><Detail label="Buyer" value={selected?.buyer} /><Detail label="Fabric type" value={selected?.fabricType} /><Detail label="Recipe" value={selected?.recipeCode} /><Detail label="Fiber / color" value={`${selected?.fiber ?? "—"}  ·  ${selected?.color ?? "—"}`} /><Detail label="Requirement" value={`${kg(selected?.fabricRequiredKg)}  ·  ${num(selected?.totalPcs).toLocaleString()} pcs`} /><Detail label="Status" value={selected?.status} /></View><Pressable onPress={() => setSelected(null)} style={{ marginTop: 20, backgroundColor: colors.navy, paddingVertical: 14, borderRadius: 13, alignItems: "center" }}><Text style={{ color: "#FFFFFF", fontWeight: "800" }}>Close detail</Text></Pressable></View></View></Modal>
    </ScreenContainer>
  );
}

function Detail({ label, value }: { label: string; value?: unknown }) { return <View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 0.5 }}>{label.toUpperCase()}</Text><Text style={{ color: colors.ink, fontSize: 14, fontWeight: "700", marginTop: 3 }}>{String(value ?? "—")}</Text></View>; }
