import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Modal, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ActionTile, colors, SectionLabel, SurfaceCard, TipBanner } from "@/components/erp-ui";
import { useErpStore } from "@/lib/erp-store";

type EntryType = "order" | "yarnLedger" | "production" | "recipe" | "knitter" | "yarn";
type Field = { key: string; label: string; placeholder: string; keyboard?: "default" | "numeric" };

const forms: Record<EntryType, { title: string; detail: string; icon: keyof typeof MaterialIcons.glyphMap; tone: "copper" | "teal" | "navy" | "amber"; fields: Field[] }> = {
  order: { title: "New order requirement", detail: "P.O., buyer, fabric and requirement", icon: "assignment", tone: "copper", fields: [{ key: "poNo", label: "P.O. number", placeholder: "e.g. 16472 PC RIB" }, { key: "buyer", label: "Buyer", placeholder: "Buyer name" }, { key: "fabricType", label: "Fabric type", placeholder: "Fabric type" }, { key: "gsm", label: "GSM", placeholder: "270", keyboard: "numeric" }, { key: "color", label: "Color", placeholder: "Color" }, { key: "fabricRequiredKg", label: "Fabric required kg", placeholder: "0", keyboard: "numeric" } ] },
  yarnLedger: { title: "New yarn ledger", detail: "Yarn issue or receiving movement", icon: "swap-vert", tone: "teal", fields: [{ key: "date", label: "Date", placeholder: "YYYY-MM-DD" }, { key: "direction", label: "Movement", placeholder: "ISSUE or RECEIVE" }, { key: "poNo", label: "P.O. number", placeholder: "P.O." }, { key: "yarnCount", label: "Yarn count", placeholder: "20/S CVC" }, { key: "brand", label: "Brand", placeholder: "Brand" }, { key: "bags", label: "Bags", placeholder: "0", keyboard: "numeric" }, { key: "kg", label: "Yarn kg", placeholder: "0", keyboard: "numeric" } ] },
  production: { title: "New production entry", detail: "Shift, operator, machine and kg", icon: "precision-manufacturing", tone: "navy", fields: [{ key: "date", label: "Date", placeholder: "YYYY-MM-DD" }, { key: "shift", label: "Shift", placeholder: "Morning or Night" }, { key: "operator", label: "Operator", placeholder: "Operator name" }, { key: "machineNo", label: "Machine no.", placeholder: "0", keyboard: "numeric" }, { key: "poNo", label: "P.O. number", placeholder: "P.O." }, { key: "fabricType", label: "Fabric type", placeholder: "Fabric type" }, { key: "kgProduced", label: "Produced kg", placeholder: "0", keyboard: "numeric" }, { key: "rate", label: "Rate Rs/kg", placeholder: "0", keyboard: "numeric" } ] },
  recipe: { title: "Add new recipe", detail: "Recipe, fabric and yarn mix", icon: "science", tone: "amber", fields: [{ key: "code", label: "Recipe code", placeholder: "Recipe code" }, { key: "mainBrand", label: "Main brand", placeholder: "Brand" }, { key: "fabricType", label: "Fabric type", placeholder: "Fabric type" }, { key: "gsm", label: "GSM", placeholder: "270", keyboard: "numeric" }, { key: "content", label: "Content", placeholder: "e.g. PC 52:48" }, { key: "yarns", label: "Yarns JSON", placeholder: '[{"yarnCount":"20/S","brand":"Zahid","percent":100}]' } ] },
  knitter: { title: "New knitter assignment", detail: "Assign P.O. to knitter and track issue", icon: "groups", tone: "copper", fields: [{ key: "date", label: "Date", placeholder: "YYYY-MM-DD" }, { key: "poNo", label: "P.O. number", placeholder: "P.O." }, { key: "vendor", label: "Knitter / vendor", placeholder: "Knitter name" }, { key: "fabricType", label: "Fabric type", placeholder: "Fabric type" }, { key: "issuedKg", label: "Yarn/fabric issue kg", placeholder: "0", keyboard: "numeric" }, { key: "remarks", label: "Remarks", placeholder: "Assignment notes" } ] },
  yarn: { title: "New yarn count / brand", detail: "Add a yarn master and opening stock", icon: "inventory-2", tone: "teal", fields: [{ key: "yarnCount", label: "Yarn count", placeholder: "20/S CVC" }, { key: "brand", label: "Brand", placeholder: "Brand" }, { key: "balanceBags", label: "Opening balance bags", placeholder: "0", keyboard: "numeric" }, { key: "stockKg", label: "Opening stock kg", placeholder: "0", keyboard: "numeric" }, { key: "contractBags", label: "Contract bags", placeholder: "0", keyboard: "numeric" } ] },
};

export default function EntryScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<EntryType | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSaved, setLastSaved] = useState("");
  const onRefresh = async () => { setRefreshing(true); await new Promise((resolve) => setTimeout(resolve, 350)); setRefreshing(false); };
  return <ScreenContainer><ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.copper} />} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}><View><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.5 }}>DATA ENTRY CENTRE</Text><Text style={{ color: colors.navy, fontSize: 28, fontWeight: "900", marginTop: 4 }}>New entry</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>Choose what you want to record. Swipe down to refresh.</Text></View><Pressable onPress={() => router.back()} hitSlop={10}><MaterialIcons name="arrow-back" size={24} color={colors.navy} /></Pressable></View>
    <TipBanner id="entry">Select a tile, complete the short form, and press Save. Entries are saved on this device and appear in every report.</TipBanner>
    {lastSaved ? <SurfaceCard accent={colors.teal}><Text style={{ color: colors.teal, fontWeight: "900" }}>Saved successfully</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>{lastSaved}</Text></SurfaceCard> : null}
    <SectionLabel eyebrow="Choose an entry" title="Daily operations" />
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>{(Object.keys(forms) as EntryType[]).map((type) => { const item = forms[type]; return <ActionTile key={type} icon={item.icon} label={item.title} detail={item.detail} tone={item.tone} onPress={() => { setLastSaved(""); setSelectedType(type); }} />; })}</View>
  </ScrollView><EntryModal type={selectedType} onClose={() => setSelectedType(null)} onSaved={(message) => { setSelectedType(null); setLastSaved(message); }} /></ScreenContainer>;
}

function EntryModal({ type, onClose, onSaved }: { type: EntryType | null; onClose: () => void; onSaved: (message: string) => void }) {
  const item = type ? forms[type] : null;
  const [values, setValues] = useState<Record<string, string>>({});
  const { addRows } = useErpStore();
  const fields = useMemo(() => item?.fields ?? [], [item]);
  const save = async () => {
    if (!type || !item) return;
    const required = fields.find((field) => !values[field.key]?.trim());
    if (required) { Alert.alert("Missing field", `${required.label} is required.`); return; }
    try {
      const data = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, ["gsm", "fabricRequiredKg", "bags", "kg", "machineNo", "kgProduced", "rate", "issuedKg", "balanceBags", "stockKg", "contractBags"].includes(key) ? Number(value) || 0 : value]));
      const table = ({ order: "orders", yarnLedger: "yarnLedger", production: "production", recipe: "recipes", knitter: "fabricLedger", yarn: "yarnStock" } as const)[type];
      const row: Record<string, any> = { ...data, localEntry: true, enteredAt: new Date().toISOString() };
      if (type === "order") row.status = row.status ?? "PENDING";
      if (type === "production") { row.amount = Number(row.kgProduced || 0) * Number(row.rate || 0); row.alert = "ON TRACK"; }
      if (type === "knitter") row.type = "ISSUE-KNIT";
      if (type === "yarn") row.status = "IN STOCK";
      await addRows(table, [row]);
      onSaved(`${item.title} saved on this device.`);
      setValues({});
    } catch (error) { Alert.alert("Save failed", error instanceof Error ? error.message : "Could not save this entry."); }
  };
  return <Modal visible={Boolean(type)} animationType="slide" onRequestClose={onClose}><View style={{ flex: 1, backgroundColor: "#E9EDF1" }}><View style={{ paddingTop: 18, paddingHorizontal: 18, paddingBottom: 14, backgroundColor: colors.navy, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><View><Text style={{ color: "#AFC2D5", fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }}>MORTEX ENTRY</Text><Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "900", marginTop: 3 }}>{item?.title}</Text></View><Pressable onPress={onClose}><MaterialIcons name="close" size={25} color="#FFFFFF" /></Pressable></View><ScrollView contentContainerStyle={{ padding: 18, gap: 10 }}>{item?.fields.map((field) => <View key={field.key}><Text style={{ color: colors.navy, fontSize: 11, fontWeight: "900", marginBottom: 5 }}>{field.label}</Text><TextInput value={values[field.key] ?? ""} onChangeText={(value) => setValues((current) => ({ ...current, [field.key]: value }))} placeholder={field.placeholder} placeholderTextColor={colors.muted} keyboardType={field.keyboard === "numeric" ? "numeric" : "default"} style={{ height: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 13, color: colors.ink, fontSize: 14 }} /></View>)}<Pressable disabled={false} onPress={() => { void save(); }} style={{ marginTop: 8, backgroundColor: colors.copper, borderRadius: 14, paddingVertical: 14, alignItems: "center", opacity: false ? 0.6 : 1 }}><Text style={{ color: "#FFFFFF", fontWeight: "900" }}>{false ? "Saving..." : "Save entry"}</Text></Pressable><Pressable onPress={onClose} style={{ paddingVertical: 13, alignItems: "center" }}><Text style={{ color: colors.navy, fontWeight: "800" }}>Back without saving</Text></Pressable></ScrollView></View></Modal>;
}
