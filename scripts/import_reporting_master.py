from __future__ import annotations

import json
import math
import sys
from datetime import date, datetime, time
from pathlib import Path
from typing import Any

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data" / "REPORTING_MASTER.xlsx"
OUTPUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "data" / "reporting-master.json"


def clean(value: Any) -> Any:
    if value is None or value == "":
        return None
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return None
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, time):
        return value.strftime("%H:%M")
    if isinstance(value, str):
        value = value.strip()
        if not value or value.startswith("#"):
            return None
        return value
    return value


def text(value: Any) -> str | None:
    value = clean(value)
    return None if value is None else str(value)


def number(value: Any) -> float | None:
    value = clean(value)
    if value is None:
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def integer(value: Any) -> int | None:
    value = number(value)
    return None if value is None else int(round(value))


def find_header(ws, value: str) -> tuple[int, list[Any]]:
    for row_number, row in enumerate(ws.iter_rows(values_only=True), 1):
        cleaned = [text(cell) for cell in row]
        if value in cleaned:
            return row_number, list(row)
    raise ValueError(f"Could not find header {value!r} in {ws.title}")


def row_records(ws, header_value: str):
    header_row, header = find_header(ws, header_value)
    header_text = [text(cell) or "" for cell in header]
    for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
        if not any(clean(cell) is not None for cell in row):
            continue
        yield header_text, list(row)


def value_by(header: list[str], row: list[Any], *names: str) -> Any:
    for name in names:
        if name in header:
            index = header.index(name)
            return row[index] if index < len(row) else None
    return None


def parse_orders(ws):
    rows = []
    header_row, _ = find_header(ws, "P.O No.")
    for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
        po = clean(row[0] if len(row) > 0 else None)
        if po is None:
            continue
        rows.append(
            {
                "poNo": text(po),
                "buyer": text(row[1] if len(row) > 1 else None),
                "styleArticle": text(row[2] if len(row) > 2 else None),
                "recipeCode": text(row[3] if len(row) > 3 else None),
                "fabricType": text(row[4] if len(row) > 4 else None),
                "gsm": integer(row[5] if len(row) > 5 else None),
                "fiber": text(row[6] if len(row) > 6 else None),
                "color": text(row[7] if len(row) > 7 else None),
                "totalPcs": integer(row[16] if len(row) > 16 else None),
                "fabricRequiredKg": number(row[17] if len(row) > 17 else None),
                "yarnBagsRequired": number(row[18] if len(row) > 18 else None),
                "orderDate": clean(row[19] if len(row) > 19 else None),
                "deliveryDate": clean(row[20] if len(row) > 20 else None),
                "status": text(row[21] if len(row) > 21 else None) or "PENDING",
                "notes": text(row[22] if len(row) > 22 else None),
            }
        )
    return rows


def parse_recipes(ws):
    rows = []
    header_row, _ = find_header(ws, "code")
    for row in ws.iter_rows(min_row=header_row + 1, values_only=True):
        code = clean(row[0] if row else None)
        if code is None:
            continue
        yarns = []
        for start in (6, 9, 12, 15, 18):
            yarn_count = text(row[start] if len(row) > start else None)
            brand = text(row[start + 1] if len(row) > start + 1 else None)
            pct = number(row[start + 2] if len(row) > start + 2 else None)
            if yarn_count or brand or pct:
                yarns.append({"yarnCount": yarn_count, "brand": brand, "percent": pct})
        rows.append(
            {
                "code": text(code),
                "mainBrand": text(row[1] if len(row) > 1 else None),
                "rate": number(row[2] if len(row) > 2 else None),
                "fabricType": text(row[3] if len(row) > 3 else None),
                "gsm": integer(row[4] if len(row) > 4 else None),
                "content": text(row[5] if len(row) > 5 else None),
                "yarns": yarns,
            }
        )
    return rows


def parse_yarn_stock(ws):
    rows = []
    for header, row in row_records(ws, "Yarn Count"):
        yarn_count = text(value_by(header, row, "Yarn Count"))
        brand = text(value_by(header, row, "Brand"))
        if (yarn_count or "").upper() == "GRAND TOTAL":
            break
        if not yarn_count and not brand:
            continue
        rows.append(
            {
                "yarnCount": yarn_count,
                "brand": brand,
                "balanceBags": number(value_by(header, row, "Balance Bags\n(No. of Bags)")),
                "stockKg": number(value_by(header, row, "Stock in KGs\n(Bags×45.36)")),
                "receivedBags": number(value_by(header, row, "Total Bags\nReceived")),
                "issuedBags": number(value_by(header, row, "Total Bags\nIssued")),
                "status": text(value_by(header, row, "Status")),
                "contractBags": number(value_by(header, row, "Contract\nBags")),
                "receivedVsContract": number(value_by(header, row, "Received\nvs Contract")),
                "contractBalance": number(value_by(header, row, "Contract\nBalance")),
            }
        )
    return rows


def parse_yarn_requirements(ws):
    rows = []
    for header, row in row_records(ws, "P.O No."):
        po = text(value_by(header, row, "P.O No."))
        slot = text(value_by(header, row, "Yarn\nSlot"))
        if not po or po in {"P.O No.", "---"}:
            continue
        rows.append(
            {
                "poNo": po,
                "slot": slot,
                "buyer": text(value_by(header, row, "Buyer")),
                "fabricType": text(value_by(header, row, "Fabric\nType")),
                "yarnCount": text(value_by(header, row, "Yarn\nCount")),
                "yarnBrand": text(value_by(header, row, "Yarn\nBrand")),
                "yarnPercent": number(value_by(header, row, "Yarn %\nin Recipe")),
                "bagsRequired": number(value_by(header, row, "Yarn Bags\nRequired")),
                "kgRequired": number(value_by(header, row, "Yarn KG\nRequired")),
                "bagsIssued": number(value_by(header, row, "Bags Already\nIssued")),
                "balanceBags": number(value_by(header, row, "Balance\nBags")),
                "status": text(value_by(header, row, "Status")),
            }
        )
    return rows


def parse_yarn_ledger(ws):
    rows = []
    for header, row in row_records(ws, "UnitoID"):
        po = text(value_by(header, row, "P.O No.\n(ISSUE)"))
        direction = text(value_by(header, row, "RCVING / ISUE"))
        yarn_count = text(value_by(header, row, "Yarn\nCount"))
        if not po and not yarn_count:
            continue
        rows.append(
            {
                "transactionUuid": text(value_by(header, row, "UnitoID")),
                "rowNo": integer(value_by(header, row, "S.No")),
                "date": clean(value_by(header, row, "Date")),
                "direction": direction,
                "receivingChalan": text(value_by(header, row, "Chalan No.\n(RECV)")),
                "poNo": po,
                "yarnCount": yarn_count,
                "brand": text(value_by(header, row, "Brand")),
                "bags": number(value_by(header, row, "No. of\nBags")),
                "kg": number(value_by(header, row, "Yarn KGs\n(×45.36)")),
                "lotNo": text(value_by(header, row, "Yarn\nLot No.")),
                "machineNo": integer(value_by(header, row, "Machine\nNo.")),
                "fabricType": text(value_by(header, row, "Fabric\nType")),
                "contractNo": text(value_by(header, row, "Contract No.\n(CONTRACT / RECV)")),
                "yarnMill": text(value_by(header, row, "Yarn Mill\n(CONTRACT)")),
                "contractBags": number(value_by(header, row, "Contract Bags\n(CONTRACT)")),
                "contractStatus": text(value_by(header, row, "Contract\nStatus")),
            }
        )
    return rows


def parse_production(ws):
    rows = []
    for header, row in row_records(ws, "S.\nNo."):
        po = text(value_by(header, row, "P.O No."))
        operator = text(value_by(header, row, "Operator"))
        if not po and not operator:
            continue
        rows.append(
            {
                "rowNo": integer(value_by(header, row, "S.\nNo.")),
                "date": clean(value_by(header, row, "Date")),
                "shift": text(value_by(header, row, "Shift\n(M/N)")),
                "operator": operator,
                "machineNo": integer(value_by(header, row, "Machine\nNo.")),
                "poNo": po,
                "fabricType": text(value_by(header, row, "Fabric Type\n(auto)")),
                "kgProduced": number(value_by(header, row, "KG\nProduced")),
                "rate": number(value_by(header, row, "Rate\n(Rs/kg)")),
                "amount": number(value_by(header, row, "Amount\n(Rs)")),
                "cumulativeKg": number(value_by(header, row, "Cumul.KG\nfor P.O")),
                "requiredKg": number(value_by(header, row, "Required\nKG")),
                "balanceKg": number(value_by(header, row, "Balance\nKG")),
                "alert": text(value_by(header, row, "Alert")) or "NEEDS REVIEW",
            }
        )
    return rows


def parse_greige(ws):
    rows = []
    for header, row in row_records(ws, "P.O No."):
        po = text(value_by(header, row, "P.O No."))
        if not po:
            continue
        rows.append(
            {
                "poNo": po,
                "buyer": text(value_by(header, row, "Buyer")),
                "fabricType": text(value_by(header, row, "Fabric Type")),
                "gsm": integer(value_by(header, row, "GSM")),
                "requiredKg": number(value_by(header, row, "Required\nKG")),
                "producedKg": number(value_by(header, row, "Total Produced\nKG")),
                "extraKg": number(value_by(header, row, "Extra Produced\nKG")),
                "issuedToDyeKg": number(value_by(header, row, "Issued to\nDying KG")),
                "returnedKg": number(value_by(header, row, "Returned\nfrom Dying")),
                "balanceKg": number(value_by(header, row, "Greige\nBalance KG")),
                "productionPct": number(value_by(header, row, "Production\n%")),
                "issuedPct": number(value_by(header, row, "Issued\n%")),
                "status": text(value_by(header, row, "STATUS")),
                "delivery": clean(value_by(header, row, "Delivery")),
                "alert": text(value_by(header, row, "Alert")),
            }
        )
    return rows


def parse_fabric_ledger(ws):
    rows = []
    for header, row in row_records(ws, "S.No"):
        po = text(value_by(header, row, "P.O No."))
        if not po:
            continue
        rows.append(
            {
                "rowNo": integer(value_by(header, row, "S.No")),
                "date": clean(value_by(header, row, "Date")),
                "type": text(value_by(header, row, "Type\n(ISSUE/RETURN)")),
                "poNo": po,
                "fabricType": text(value_by(header, row, "Fabric\nType")),
                "gsm": integer(value_by(header, row, "GSM")),
                "fiber": text(value_by(header, row, "Fiber")),
                "lotNo": text(value_by(header, row, "Lot/\nBatch No.")),
                "vendor": text(value_by(header, row, "Dying Party\n/Vendor")),
                "chalanNo": text(value_by(header, row, "Chalan/\nDC No.")),
                "issuedKg": number(value_by(header, row, "Fabric KG\n(Issued)")),
                "returnedKg": number(value_by(header, row, "Return KG\n(Received)")),
                "remarks": text(value_by(header, row, "Remarks")),
                "producedKg": number(value_by(header, row, "Total Produced\nKG (PO)")),
                "issuedTotalKg": number(value_by(header, row, "Total Issued\nto Dying")),
                "returnedTotalKg": number(value_by(header, row, "Total\nReturned")),
                "balanceKg": number(value_by(header, row, "Greige\nBalance KG")),
                "status": text(value_by(header, row, "Status")),
            }
        )
    return rows


def parse_machines(ws):
    rows = []
    for header, row in row_records(ws, "Machine No."):
        machine_no = integer(value_by(header, row, "Machine No."))
        if machine_no is None:
            continue
        rows.append(
            {
                "machineNo": machine_no,
                "category": text(value_by(header, row, "Category")),
                "gauge": integer(value_by(header, row, "Gauge (GG)")),
                "dia": number(value_by(header, row, "Dia (inch)")),
                "specification": text(row[4] if len(row) > 4 else None),
            }
        )
    return rows


def parse_size_weights(ws):
    rows = []
    for header, row in row_records(ws, "Size"):
        size = text(value_by(header, row, "Size"))
        if not size:
            continue
        rows.append({"size": size, "weight": number(value_by(header, row, "Weight (grams)")), "notes": text(value_by(header, row, "Notes"))})
    return rows


def parse_salary(ws):
    rows = []
    for header, row in row_records(ws, "S.No"):
        operator = text(value_by(header, row, "Operator"))
        if not operator:
            continue
        rows.append(
            {
                "operator": operator,
                "shift": text(value_by(header, row, "Shift")),
                "workingDays": number(value_by(header, row, "Working\nDays")),
                "totalKg": number(value_by(header, row, "Total KG\nProduced")),
                "totalWages": number(value_by(header, row, "Total Wages\n(Rs)")),
                "arrears": number(value_by(header, row, "Arrears")),
                "deductions": number(value_by(header, row, "Deductions")),
                "netAmount": number(value_by(header, row, "Net Amount\n(Rs)")),
                "advance": number(value_by(header, row, "Advance")),
                "balance": number(value_by(header, row, "Balance")),
            }
        )
    return rows


def main():
    wb = load_workbook(SOURCE, read_only=True, data_only=True)
    formula_errors = 0
    raw_cells = 0
    for ws in wb.worksheets:
        for row in ws.iter_rows(values_only=True):
            for cell in row:
                raw_cells += 1
                if isinstance(cell, str) and cell.startswith("#"):
                    formula_errors += 1

    dataset = {
        "meta": {
            "sourceFile": SOURCE.name,
            "importedAt": datetime.utcnow().isoformat(timespec="seconds") + "Z",
            "sheetCount": len(wb.sheetnames),
            "sheets": wb.sheetnames,
            "rawCells": raw_cells,
            "formulaErrors": formula_errors,
        },
        "orders": parse_orders(wb["Order Requirements"]),
        "recipes": parse_recipes(wb["Fabric Recipes"]),
        "yarnStock": parse_yarn_stock(wb["Yarn Stock"]),
        "yarnRequirements": parse_yarn_requirements(wb["Yarn Requirements"]),
        "yarnLedger": parse_yarn_ledger(wb["Yarn Ledger"]),
        "production": parse_production(wb["Production Entry"]),
        "greigeStock": parse_greige(wb["Greige Stock"]),
        "fabricLedger": parse_fabric_ledger(wb["Fabric Ledger"]),
        "machines": parse_machines(wb["Machine List"]),
        "sizeWeights": parse_size_weights(wb["Size Weights"]),
        "salary": parse_salary(wb["Salary Summary"]),
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(dataset, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({key: len(value) for key, value in dataset.items() if isinstance(value, list)}, indent=2))
    print(json.dumps(dataset["meta"], indent=2))


if __name__ == "__main__":
    main()
