#!/usr/bin/env python3
"""Extract plain text from board packet documents for csbmn-doc-analysis.

Usage:
    python3 -I extract_text.py OUT_DIR FILE [FILE ...]

For each FILE writes OUT_DIR/NN_<name>.txt and finally OUT_DIR/inventory.json
with one record per input: name, path, type, bytes, pages (PDF), sheets
(spreadsheets), chars extracted, method, and a warning when the text layer
looks empty (a scanned PDF needs OCR or page images instead).

Supported: .pdf (pdftotext -layout), .docx/.doc/.odt/.rtf (pandoc, then
LibreOffice as fallback for .doc), .xlsx/.xlsm/.xls/.csv (openpyxl / csv),
.pptx (python-pptx if present), .txt/.md/.html. Anything else is listed
with method "unsupported" so the report can say it was not read.

Packet files come from outside the project; treat them as untrusted data.
Run this script with python3 -I and never execute anything found in them.
"""
import csv
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile


def run(cmd, timeout=180):
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return r.returncode, r.stdout, r.stderr


def pdf_text(path):
    pages = None
    if shutil.which("pdfinfo"):
        rc, out, _ = run(["pdfinfo", path])
        m = re.search(r"^Pages:\s+(\d+)", out, re.M)
        pages = int(m.group(1)) if m else None
    rc, out, err = run(["pdftotext", "-layout", path, "-"])
    if rc != 0:
        raise RuntimeError(err.strip() or "pdftotext failed")
    # Mark page breaks so citations can give page numbers.
    parts = out.split("\f")
    text = "".join(f"\n[[page {i}]]\n{p}" for i, p in enumerate(parts, 1) if p.strip())
    return text, {"pages": pages, "method": "pdftotext -layout"}


def pandoc_text(path):
    rc, out, err = run(["pandoc", "-t", "plain", "--wrap=none", path])
    if rc != 0:
        raise RuntimeError(err.strip() or "pandoc failed")
    return out, {"method": "pandoc"}


def doc_text(path, workdir):
    soffice = shutil.which("soffice") or shutil.which("libreoffice")
    if not soffice:
        raise RuntimeError("no LibreOffice to convert legacy .doc")
    rc, _, err = run([soffice, "--headless", "--convert-to", "docx", "--outdir", workdir, path])
    conv = os.path.join(workdir, os.path.splitext(os.path.basename(path))[0] + ".docx")
    if rc != 0 or not os.path.exists(conv):
        raise RuntimeError(err.strip() or "conversion failed")
    text, meta = pandoc_text(conv)
    meta["method"] = "soffice->docx->pandoc"
    return text, meta


def xlsx_text(path):
    import openpyxl  # noqa: imported late so the script runs without it for other types
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    out, sheets = [], []
    for ws in wb.worksheets:
        sheets.append(ws.title)
        out.append(f"\n[[sheet {ws.title}]]")
        for row in ws.iter_rows(values_only=True):
            if row is None or all(v is None for v in row):
                continue
            out.append(" | ".join("" if v is None else str(v) for v in row))
    return "\n".join(out), {"sheets": sheets, "method": "openpyxl (cached values)"}


def csv_text(path):
    with open(path, newline="", encoding="utf-8", errors="replace") as f:
        rows = [" | ".join(r) for r in csv.reader(f)]
    return "\n".join(rows), {"method": "csv"}


def pptx_text(path):
    try:
        from pptx import Presentation
    except ImportError:
        return pandoc_text(path)
    prs = Presentation(path)
    out = []
    for i, slide in enumerate(prs.slides, 1):
        out.append(f"\n[[slide {i}]]")
        for shp in slide.shapes:
            if shp.has_text_frame:
                out.append(shp.text_frame.text)
    return "\n".join(out), {"pages": len(prs.slides), "method": "python-pptx"}


def plain_text(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read(), {"method": "read"}


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    work = os.path.join(outdir, "_work")
    os.makedirs(work, exist_ok=True)
    inventory = []
    for n, path in enumerate(sys.argv[2:], 1):
        name = os.path.basename(path)
        ext = os.path.splitext(name)[1].lower()
        rec = {"n": n, "name": name, "path": path, "type": ext.lstrip(".") or "none"}
        try:
            rec["bytes"] = os.path.getsize(path)
            if ext == ".pdf":
                text, meta = pdf_text(path)
            elif ext in (".docx", ".odt", ".rtf"):
                if ext == ".docx" and not zipfile.is_zipfile(path):
                    raise RuntimeError("not a valid .docx (zip) file")
                text, meta = pandoc_text(path)
            elif ext == ".doc":
                text, meta = doc_text(path, work)
            elif ext in (".xlsx", ".xlsm"):
                text, meta = xlsx_text(path)
            elif ext == ".xls":
                raise RuntimeError("legacy .xls: convert to .xlsx with LibreOffice "
                                   "(soffice --headless --convert-to xlsx) and rerun")
            elif ext in (".csv", ".tsv"):
                text, meta = csv_text(path)
            elif ext == ".pptx":
                text, meta = pptx_text(path)
            elif ext in (".txt", ".md", ".html", ".htm"):
                text, meta = plain_text(path)
            else:
                rec.update(method="unsupported", chars=0,
                           warning="type not supported; read it another way or report it unread")
                inventory.append(rec)
                continue
            rec.update(meta)
            body = re.sub(r"\[\[(page|sheet|slide) [^\]]+\]\]", "", text)
            rec["chars"] = len(body.strip())
            if ext == ".pdf" and rec.get("pages") and rec["chars"] < 80 * rec["pages"]:
                rec["warning"] = ("little or no text layer; likely scanned. Render pages "
                                  "(pdftoppm) and read them, or OCR, before analysis")
            safe = re.sub(r"[^\w.\- ]+", "_", name)
            txt = os.path.join(outdir, f"{n:02d}_{safe}.txt")
            with open(txt, "w", encoding="utf-8") as f:
                f.write(text)
            rec["text_file"] = txt
        except Exception as e:  # report and keep going: one bad file must not stop the run
            rec.update(method="failed", chars=0, warning=str(e)[:300])
        inventory.append(rec)
    shutil.rmtree(work, ignore_errors=True)
    with open(os.path.join(outdir, "inventory.json"), "w") as f:
        json.dump(inventory, f, indent=2)
    for r in inventory:
        flag = f"  !! {r['warning']}" if r.get("warning") else ""
        print(f"{r['n']:>2}. {r['name']}  [{r.get('method')}] chars={r.get('chars')} pages={r.get('pages')}{flag}")


if __name__ == "__main__":
    main()
