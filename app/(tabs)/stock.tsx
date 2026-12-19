import { MaterialIcons } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useMemo, useState } from "react";
import { Modal, Platform, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { colors, SectionLabel, StatusPill, SurfaceCard, TipBanner } from "@/components/erp-ui";
import type { Row as ErpRow } from "@/lib/erp-engine";
import { useStock } from "@/lib/erp-store";

const num = (value: unknown) => Number(value ?? 0) || 0;
const kg = (value: unknown) => `${num(value).toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`;
const bags = (value: unknown) => `${num(value).toLocaleString(undefined, { maximumFractionDigits: 0 })} bags`;

export default function StockScreen() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"YARN" | "GREIGE">("YARN");
  const [yarnPage, setYarnPage] = useState<"stock" | "buy" | "running" | "fabric" | "contracts" | "more">("stock");
  const [yarnReportOpen, setYarnReportOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const query = useStock({ query: search || undefined });
  const source = query.data;
  const rows = useMemo(() => {
    const base = view === "YARN" ? source.yarn : source.greige;
    return base.filter((row: any) => {
      const matchesSearch = `${row.poNo ?? ""} ${row.yarnCount ?? ""} ${row.brand ?? ""} ${row.buyer ?? ""} ${row.fabricType ?? ""}`.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch || view !== "YARN") return matchesSearch;
      const balance = num(row.balanceBags);
      if (yarnPage === "buy") return num(row.contractBalance) > 0 || (num(row.balanceBags) === 0 && num(row.contractBags) > 0);
      if (yarnPage === "running") return balance <= 10;
      if (yarnPage === "contracts") return num(row.contractBags) > 0 || num(row.contractBalance) !== 0;
      return true;
    });
  }, [source, view, yarnPage, search]);
  const yarnReportRows = useMemo(() => source.yarn.filter((row: any) => row.yarnCount || row.brand), [source]);

  return <ScreenContainer><ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => { void query.refetch(); }} tintColor={colors.copper} />} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}><View><Text style={{ color: colors.copper, fontSize: 10, letterSpacing: 1.5, fontWeight: "900" }}>MATERIAL CONTROL</Text><Text style={{ color: colors.navy, fontSize: 28, fontWeight: "900", marginTop: 4 }}>Stock position</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 5 }}>Yarn readiness and greige balance.</Text></View><View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: colors.navy, justifyContent: "center", alignItems: "center" }}><MaterialIcons name="inventory-2" size={22} color="#D8E8F7" /></View></View>
    <View style={{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", paddingHorizontal: 13, marginBottom: 14 }}><MaterialIcons name="search" size={21} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search yarn, brand, PO..." placeholderTextColor={colors.muted} style={{ flex: 1, marginLeft: 8, color: colors.ink, fontSize: 14 }} /></View>
    <TipBanner id="stock">Yarn has simple work views: see what is in stock, what to buy, what is running out, how it compares with fabric, and contracts.</TipBanner>
    <View style={{ flexDirection: "row", padding: 4, borderRadius: 14, backgroundColor: "#E9EEF3", marginBottom: 14 }}><Tab label="YARN" active={view === "YARN"} onPress={() => setView("YARN")} /><Tab label="GREIGE" active={view === "GREIGE"} onPress={() => setView("GREIGE")} /></View>
    {view === "YARN" ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingBottom: 14 }}><YarnTab label="Stock" active={yarnPage === "stock"} onPress={() => setYarnPage("stock")} /><YarnTab label="What to buy" active={yarnPage === "buy"} onPress={() => setYarnPage("buy")} /><YarnTab label="Running out" active={yarnPage === "running"} onPress={() => setYarnPage("running")} /><YarnTab label="Vs fabric" active={yarnPage === "fabric"} onPress={() => setYarnPage("fabric")} /><YarnTab label="Contracts" active={yarnPage === "contracts"} onPress={() => setYarnPage("contracts")} /><YarnTab label="More..." active={yarnPage === "more"} onPress={() => setYarnPage("more")} /></ScrollView> : null}
    {view === "YARN" ? <Pressable onPress={() => setYarnReportOpen(true)} style={({ pressed }) => ({ marginBottom: 20, backgroundColor: colors.copper, borderRadius: 14, paddingVertical: 14, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, opacity: pressed ? 0.82 : 1 })}><MaterialIcons name="print" size={20} color="#FFFFFF" /><Text style={{ color: "#FFFFFF", fontWeight: "900" }}>Open Yarn Stock Report</Text></Pressable> : null}
    {view === "YARN" && yarnPage === "fabric" ? <SurfaceCard accent={colors.teal}><Text style={{ color: colors.navy, fontSize: 14, fontWeight: "900" }}>Yarn vs fabric readiness</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }}>Use this view with Greige to compare yarn balance against fabric production, dyeing issue and return balances. The source workbook keeps these as separate operational ledgers so no raw values are changed.</Text></SurfaceCard> : null}
    {view === "YARN" && yarnPage === "more" ? <SurfaceCard accent={colors.copper}><Text style={{ color: colors.navy, fontSize: 14, fontWeight: "900" }}>Rarely used Yarn screens</Text><Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }}>Yarn Ledger, Yarn Requirements, Stock on Date and Stock History remain available from the imported workbook and database source. Use the primary Stock, What to buy, Running out and Contracts views for daily work.</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 12 }}>{["Yarn Ledger", "Yarn Requirements", "Stock on Date", "Stock History"].map((label) => <View key={label} style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.copperSoft }}><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900" }}>{label}</Text></View>)}</View></SurfaceCard> : null}
    <SectionLabel eyebrow={`${rows.length} visible items`} title={view === "YARN" ? "Yarn availability" : "Greige queue"} />
    <View style={{ gap: 10 }}>{rows.map((row: any, index: number) => <SurfaceCard key={`${row.poNo ?? row.yarnCount}-${row.brand ?? row.buyer}-${index}`} onPress={() => setSelected({ ...row, _view: view })}><View style={{ flexDirection: "row", alignItems: "flex-start" }}><View style={{ width: 39, height: 39, borderRadius: 12, backgroundColor: view === "YARN" ? colors.copperSoft : "#EAF0F6", alignItems: "center", justifyContent: "center", marginRight: 11 }}><MaterialIcons name={view === "YARN" ? "gesture" : "layers"} size={19} color={view === "YARN" ? colors.copper : colors.navy} /></View><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontSize: 14, fontWeight: "900" }}>{view === "YARN" ? row.yarnCount ?? "Yarn count pending" : row.poNo}</Text><Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>{view === "YARN" ? row.brand ?? "Brand pending" : `${row.buyer ?? "Buyer pending"}  ·  ${row.fabricType ?? "Fabric pending"}`}</Text></View><StatusPill value={row.status ?? (view === "YARN" ? "AVAILABLE" : "IN GREIGE STOCK")} compact /></View><View style={{ height: 1, backgroundColor: colors.line, marginVertical: 12 }} />{view === "YARN" ? <View style={{ flexDirection: "row", gap: 28 }}><Stat label="BALANCE" value={bags(row.balanceBags)} /><Stat label="STOCK" value={kg(row.stockKg)} /><Stat label="ISSUED" value={bags(row.issuedBags)} /></View> : <View style={{ flexDirection: "row", gap: 28 }}><Stat label="GREIGE" value={kg(row.balanceKg)} /><Stat label="PRODUCED" value={`${Math.round(num(row.productionPct) * 100)}%`} /><Stat label="DYED" value={`${Math.round(num(row.issuedPct) * 100)}%`} /></View>}</SurfaceCard>)}</View>
    {!rows.length ? <View style={{ padding: 28, alignItems: "center" }}><MaterialIcons name="inventory" size={30} color={colors.copper} /><Text style={{ color: colors.navy, fontWeight: "800", marginTop: 9 }}>No stock rows found</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Try a different count, brand, or PO.</Text></View> : null}
  </ScrollView>
  <YarnStockReportModal visible={yarnReportOpen} rows={yarnReportRows} onClose={() => setYarnReportOpen(false)} /><Modal visible={Boolean(selected)} animationType="slide" transparent onRequestClose={() => setSelected(null)}><View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(10,25,43,0.48)" }}><View style={{ backgroundColor: colors.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 34 }}><View style={{ flexDirection: "row", justifyContent: "space-between" }}><View><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }}>{selected?._view === "YARN" ? "YARN STOCK HISTORY" : "GREIGE STOCK HISTORY"}</Text><Text style={{ color: colors.navy, fontSize: 23, fontWeight: "900", marginTop: 4 }}>{selected?._view === "YARN" ? selected?.yarnCount : selected?.poNo}</Text></View><Pressable onPress={() => setSelected(null)}><MaterialIcons name="close" size={24} color={colors.muted} /></Pressable></View><View style={{ height: 1, backgroundColor: colors.line, marginVertical: 15 }} /><View style={{ gap: 11 }}>{selected?._view === "YARN" ? <><Detail label="Brand" value={selected?.brand} /><Detail label="Balance / issued" value={`${bags(selected?.balanceBags)} · ${bags(selected?.issuedBags)}`} /><Detail label="Stock kg" value={kg(selected?.stockKg)} /><Detail label="Contracts" value={`${bags(selected?.contractBags)} · balance ${bags(selected?.contractBalance)}`} /><Detail label="Status" value={selected?.status ?? "AVAILABLE"} /></> : <><Detail label="Buyer / fabric" value={`${selected?.buyer ?? "—"} · ${selected?.fabricType ?? "—"}`} /><Detail label="Greige balance" value={kg(selected?.balanceKg)} /><Detail label="Produced / dyed" value={`${Math.round(num(selected?.productionPct) * 100)}% · ${Math.round(num(selected?.issuedPct) * 100)}%`} /><Detail label="Status" value={selected?.status ?? "IN GREIGE STOCK"} /></>}</View></View></View></Modal>
  </ScreenContainer>;
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10, backgroundColor: active ? colors.surface : "transparent" }}><Text style={{ color: active ? colors.navy : colors.muted, fontSize: 11, fontWeight: "900" }}>{label}</Text></Pressable>; }
function YarnTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: active ? colors.navy : colors.surface, borderWidth: 1, borderColor: active ? colors.navy : colors.line }}><Text style={{ color: active ? "#FFFFFF" : colors.muted, fontSize: 10, fontWeight: "900" }}>{label}</Text></Pressable>; }
function Stat({ label, value }: { label: string; value: string }) { return <View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800" }}>{label}</Text><Text style={{ color: colors.ink, fontSize: 13, fontWeight: "900", marginTop: 3 }}>{value}</Text></View>; }
function Detail({ label, value }: { label: string; value?: unknown }) { return <View><Text style={{ color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 0.5 }}>{label.toUpperCase()}</Text><Text style={{ color: colors.ink, fontSize: 14, fontWeight: "700", marginTop: 3 }}>{String(value ?? "—")}</Text></View>; }

function YarnStockReportModal({ visible, rows, onClose }: { visible: boolean; rows: any[]; onClose: () => void }) {
  const totals = rows.reduce((sum, row) => ({
    balanceBags: sum.balanceBags + num(row.balanceBags),
    issuedBags: sum.issuedBags + num(row.issuedBags),
    contractBags: sum.contractBags + num(row.contractBags),
    contractBalance: sum.contractBalance + num(row.contractBalance),
  }), { balanceBags: 0, issuedBags: 0, contractBags: 0, contractBalance: 0 });

  async function printReport() {
    const html = buildYarnStockPrintHtml(rows, totals);
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        const printWindow = window.open("", "_blank", "noopener,noreferrer,width=900,height=1200");
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
          printWindow.focus();
          printWindow.print();
        }
      }
      return;
    }
    await Print.printAsync({ html });
  }

  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}><View style={{ flex: 1, backgroundColor: "#E9EDF1" }}><View style={{ paddingTop: Platform.OS === "web" ? 18 : 52, paddingHorizontal: 18, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.navy }}><View><Text style={{ color: "#AFC2D5", fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }}>MASTER FORMAT · YARN STOCK</Text><Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "900", marginTop: 3 }}>Yarn Stock Report</Text></View><Pressable onPress={onClose}><MaterialIcons name="close" size={25} color="#FFFFFF" /></Pressable></View><ScrollView horizontal contentContainerStyle={{ padding: 18 }}><View style={{ width: 760, backgroundColor: "#FFFFFF", padding: 20, minHeight: 650 }}><View style={{ borderBottomWidth: 2, borderBottomColor: colors.copper, paddingBottom: 10, marginBottom: 12 }}><Text style={{ color: colors.navy, fontSize: 18, fontWeight: "900" }}>MORTEX INTERNATIONAL</Text><Text style={{ color: colors.copper, fontSize: 10, fontWeight: "900", letterSpacing: 1.2, marginTop: 3 }}>YARN STOCK REPORT</Text><Text style={{ color: colors.muted, fontSize: 10, marginTop: 3 }}>FREQUENTLY USEABLE YARN · {new Date().toISOString().slice(0, 10)}</Text></View><View style={{ flexDirection: "row", backgroundColor: colors.navy, paddingVertical: 9, paddingHorizontal: 7 }}><ReportHead text="Yarn Count" flex={1.45} /><ReportHead text="Brand" flex={1.15} /><ReportHead text="Balance Bags\n(No. of Bags)" /><ReportHead text="Total Bags\nIssued" /><ReportHead text="Contract\nBags" /><ReportHead text="Contract\nBalance" /></View>{rows.map((row, index) => <View key={`${row.yarnCount}-${row.brand}-${index}`} style={{ flexDirection: "row", paddingVertical: 8, paddingHorizontal: 7, borderBottomWidth: 1, borderBottomColor: colors.line }}><ReportCell text={row.yarnCount ?? ""} flex={1.45} /><ReportCell text={row.brand ?? ""} flex={1.15} /><ReportCell text={fmt(row.balanceBags)} /><ReportCell text={fmt(row.issuedBags)} /><ReportCell text={fmt(row.contractBags)} /><ReportCell text={fmt(row.contractBalance)} /></View>)}<View style={{ flexDirection: "row", paddingVertical: 10, paddingHorizontal: 7, backgroundColor: "#F5F7F9", borderTopWidth: 2, borderTopColor: colors.navy }}><ReportCell text="GRAND TOTAL" flex={2.6} strong /><ReportCell text={fmt(totals.balanceBags)} strong /><ReportCell text={fmt(totals.issuedBags)} strong /><ReportCell text={fmt(totals.contractBags)} strong /><ReportCell text={fmt(totals.contractBalance)} strong /></View><Text style={{ color: colors.muted, fontSize: 9, marginTop: 14 }}>Hidden source columns remain hidden: Stock in KGs, Total Bags Received, Status, and Received vs Contract.</Text></View></ScrollView><Pressable onPress={() => { void printReport(); }} style={{ margin: 18, backgroundColor: colors.copper, borderRadius: 14, paddingVertical: 14, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}><MaterialIcons name="print" size={20} color="#FFFFFF" /><Text style={{ color: "#FFFFFF", fontWeight: "900" }}>Print / Save A4 Report</Text></Pressable></View></Modal>;
}

function fmt(value: unknown) { return num(value).toLocaleString(undefined, { maximumFractionDigits: 1 }); }
function ReportHead({ text, flex = 1 }: { text: string; flex?: number }) { return <Text style={{ flex, color: "#FFFFFF", fontSize: 9, lineHeight: 11, fontWeight: "900" }}>{text}</Text>; }
function ReportCell({ text, flex = 1, strong = false }: { text: string; flex?: number; strong?: boolean }) { return <Text style={{ flex, color: strong ? colors.navy : colors.ink, fontSize: 9, lineHeight: 11, fontWeight: strong ? "900" : "600" }}>{text}</Text>; }

function buildYarnStockPrintHtml(rows: any[], totals: { balanceBags: number; issuedBags: number; contractBags: number; contractBalance: number }) {
  const body = rows.map((row) => `<tr><td>${row.yarnCount ?? ""}</td><td>${row.brand ?? ""}</td><td>${fmt(row.balanceBags)}</td><td>${fmt(row.issuedBags)}</td><td>${fmt(row.contractBags)}</td><td>${fmt(row.contractBalance)}</td></tr>`).join("");
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:A4 portrait;margin:10mm}body{font-family:Arial,sans-serif;color:#17212B}h1{font-size:18px;margin:0;color:#10263F}h2{font-size:11px;letter-spacing:1px;color:#C77B45;margin:5px 0 2px}p{font-size:9px;color:#6D7A86;margin:3px 0 12px}table{width:100%;border-collapse:collapse;font-size:8px}th{text-align:left;background:#10263F;color:white;padding:6px}td{border-bottom:1px solid #E3E8ED;padding:6px}tfoot td{font-weight:bold;background:#F5F7F9;border-top:2px solid #10263F}footer{margin-top:12px;color:#6D7A86;font-size:8px}</style></head><body><h1>MORTEX INTERNATIONAL</h1><h2>YARN STOCK REPORT</h2><p>FREQUENTLY USEABLE YARN · ${new Date().toISOString().slice(0, 10)}</p><table><thead><tr><th>Yarn Count</th><th>Brand</th><th>Balance Bags<br>(No. of Bags)</th><th>Total Bags<br>Issued</th><th>Contract<br>Bags</th><th>Contract<br>Balance</th></tr></thead><tbody>${body}</tbody><tfoot><tr><td colspan="2">GRAND TOTAL</td><td>${fmt(totals.balanceBags)}</td><td>${fmt(totals.issuedBags)}</td><td>${fmt(totals.contractBags)}</td><td>${fmt(totals.contractBalance)}</td></tr></tfoot></table><footer>Hidden source columns remain hidden: Stock in KGs, Total Bags Received, Status, and Received vs Contract.</footer></body></html>`;
}
