/**
 * Export Utilities — Zero external dependencies
 * 
 * PDF:  Uses the browser's native window.print() API to generate a clean,
 *       LaTeX-styled PDF from a hidden HTML element.
 * DOCX: Generates a valid .docx file using raw Open XML (no npm packages).
 *       The result is a ZIP archive built with Blob API.
 */

// ─── PDF Export ─────────────────────────────────────────────────────────────────

/**
 * Opens a print dialog with a hidden element's content styled like a LaTeX doc.
 * The user can then "Save as PDF" from the browser's print dialog.
 */
export function exportElementToPDF(elementId: string, filename: string) {
  const element = document.getElementById(elementId)
  if (!element) {
    console.error(`Element #${elementId} not found`)
    return
  }

  // Clone the element so we can make it visible for printing
  const clone = element.cloneNode(true) as HTMLElement
  clone.style.display = "block"

  // Open a new window for clean printing
  const printWindow = window.open("", "_blank", "width=800,height=1000")
  if (!printWindow) {
    alert("Please allow popups to export PDF.")
    return
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${filename}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
          font-family: 'EB Garamond', 'Times New Roman', Times, serif;
          font-size: 12pt;
          line-height: 1.6;
          color: #1a1a1a;
          background: #fff;
          padding: 60px 72px;
          text-align: justify;
          max-width: 800px;
          margin: 0 auto;
        }

        h1 {
          font-size: 24pt;
          font-weight: 700;
          text-align: center;
          margin-bottom: 4px;
          letter-spacing: 0.5px;
        }

        h2 {
          font-size: 18pt;
          font-weight: 600;
          text-align: center;
          color: #444;
          margin-bottom: 30px;
        }

        h3 {
          font-size: 14pt;
          font-weight: 700;
          border-bottom: 1px solid #000;
          padding-bottom: 4px;
          margin: 28px 0 12px 0;
        }

        p {
          margin-bottom: 10px;
          text-indent: 0;
        }

        strong { font-weight: 700; }
        em { font-style: italic; }

        table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0 20px 0;
          font-size: 11pt;
        }

        th {
          border: 1px solid #000;
          padding: 8px 10px;
          text-align: left;
          background: #f0f0f0;
          font-weight: 700;
        }

        td {
          border: 1px solid #000;
          padding: 8px 10px;
        }

        ul {
          padding-left: 24px;
          margin: 8px 0 16px 0;
        }

        li {
          margin-bottom: 6px;
        }

        hr {
          border: none;
          border-top: 1px solid #ccc;
          margin: 30px 0;
        }

        .footer {
          margin-top: 40px;
          padding-top: 16px;
          border-top: 1px solid #ccc;
          text-align: center;
          font-size: 10pt;
          color: #777;
          font-style: italic;
        }

        @media print {
          body { padding: 0; }
          @page { margin: 2cm; }
        }
      </style>
    </head>
    <body>
      ${clone.innerHTML}
    </body>
    </html>
  `)
  printWindow.document.close()

  // Wait for fonts to load, then trigger print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }
}


// ─── DOCX Export ────────────────────────────────────────────────────────────────

/**
 * Generates a valid .docx file from Markdown content using raw Open XML.
 * No external packages needed — uses JSZip-like approach via Blob API.
 * 
 * A .docx file is just a ZIP archive containing XML files.
 * We build the minimum required XML structure manually.
 */
export async function exportPolicyToDocx(markdown: string, title: string) {
  // Parse markdown to simple paragraphs
  const bodyXml = markdownToDocxXml(markdown, title)

  // Build the complete document.xml
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
            xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
            xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"
            xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"
            xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
            xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
            mc:Ignorable="w14 wp14">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

  const wordRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`

  // Build ZIP archive manually using the ZIP file format spec
  const files: { path: string; content: string }[] = [
    { path: "[Content_Types].xml", content: contentTypesXml },
    { path: "_rels/.rels", content: relsXml },
    { path: "word/_rels/document.xml.rels", content: wordRelsXml },
    { path: "word/document.xml", content: documentXml },
  ]

  const zipBlob = await buildZip(files)

  // Trigger download
  const safeName = title.replace(/[^a-z0-9]/gi, "_").toLowerCase()
  const link = document.createElement("a")
  link.href = URL.createObjectURL(zipBlob)
  link.download = `${safeName}_policy.docx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function markdownToDocxXml(markdown: string, title: string): string {
  const lines = markdown.split("\n")
  let xml = ""

  // Title
  xml += `<w:p>
    <w:pPr><w:jc w:val="center"/><w:pStyle w:val="Title"/></w:pPr>
    <w:r><w:rPr><w:b/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr>
    <w:t xml:space="preserve">NIST CSF POLICY DOCUMENT</w:t></w:r>
  </w:p>`

  xml += `<w:p>
    <w:pPr><w:jc w:val="center"/></w:pPr>
    <w:r><w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/><w:color w:val="666666"/></w:rPr>
    <w:t xml:space="preserve">${escapeXml(title)}</w:t></w:r>
  </w:p>`

  // Spacer
  xml += `<w:p><w:pPr><w:spacing w:after="400"/></w:pPr></w:p>`

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      xml += `<w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>`
      continue
    }

    if (trimmed.startsWith("# ")) {
      const text = escapeXml(trimmed.slice(2))
      xml += `<w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="400" w:after="200"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr>
        <w:t xml:space="preserve">${text}</w:t></w:r>
      </w:p>`
    } else if (trimmed.startsWith("## ")) {
      const text = escapeXml(trimmed.slice(3))
      xml += `<w:p>
        <w:pPr><w:spacing w:before="300" w:after="150"/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="000000"/></w:pBdr></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>
        <w:t xml:space="preserve">${text}</w:t></w:r>
      </w:p>`
    } else if (trimmed.startsWith("### ")) {
      const text = escapeXml(trimmed.slice(4))
      xml += `<w:p>
        <w:pPr><w:spacing w:before="240" w:after="120"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>
        <w:t xml:space="preserve">${text}</w:t></w:r>
      </w:p>`
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const text = escapeXml(trimmed.slice(2))
      xml += `<w:p>
        <w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="60"/><w:jc w:val="both"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
        <w:t xml:space="preserve">${text}</w:t></w:r>
      </w:p>`
    } else if (trimmed.startsWith("---") || trimmed.startsWith("***")) {
      xml += `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="CCCCCC"/></w:pBdr><w:spacing w:before="200" w:after="200"/></w:pPr></w:p>`
    } else {
      // Normal paragraph — parse bold (**text**)
      xml += `<w:p><w:pPr><w:spacing w:after="120"/><w:jc w:val="both"/></w:pPr>`
      const parts = trimmed.split(/(\*\*.*?\*\*)/g)
      for (const part of parts) {
        if (part.startsWith("**") && part.endsWith("**")) {
          const text = escapeXml(part.slice(2, -2))
          xml += `<w:r><w:rPr><w:b/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr><w:t xml:space="preserve">${text}</w:t></w:r>`
        } else if (part) {
          const text = escapeXml(part)
          xml += `<w:r><w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr><w:t xml:space="preserve">${text}</w:t></w:r>`
        }
      }
      xml += `</w:p>`
    }
  }

  return xml
}


// ─── Minimal ZIP Builder (no dependencies) ──────────────────────────────────────

async function buildZip(files: { path: string; content: string }[]): Promise<Blob> {
  const encoder = new TextEncoder()
  const parts: Uint8Array[] = []
  const centralDir: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const data = encoder.encode(file.content)
    const pathBytes = encoder.encode(file.path)
    const crc = crc32(data)

    // Local file header
    const localHeader = new ArrayBuffer(30 + pathBytes.length)
    const lv = new DataView(localHeader)
    lv.setUint32(0, 0x04034b50, true)  // local file header signature
    lv.setUint16(4, 20, true)           // version needed
    lv.setUint16(6, 0, true)            // general purpose bit flag
    lv.setUint16(8, 0, true)            // compression method (stored)
    lv.setUint16(10, 0, true)           // last mod file time
    lv.setUint16(12, 0, true)           // last mod file date
    lv.setUint32(14, crc, true)         // crc-32
    lv.setUint32(18, data.length, true) // compressed size
    lv.setUint32(22, data.length, true) // uncompressed size
    lv.setUint16(26, pathBytes.length, true) // file name length
    lv.setUint16(28, 0, true)           // extra field length
    new Uint8Array(localHeader).set(pathBytes, 30)

    const localHeaderBytes = new Uint8Array(localHeader)
    parts.push(localHeaderBytes)
    parts.push(data)

    // Central directory entry
    const cdEntry = new ArrayBuffer(46 + pathBytes.length)
    const cv = new DataView(cdEntry)
    cv.setUint32(0, 0x02014b50, true)   // central directory header signature
    cv.setUint16(4, 20, true)            // version made by
    cv.setUint16(6, 20, true)            // version needed
    cv.setUint16(8, 0, true)             // general purpose bit flag
    cv.setUint16(10, 0, true)            // compression method
    cv.setUint16(12, 0, true)            // last mod file time
    cv.setUint16(14, 0, true)            // last mod file date
    cv.setUint32(16, crc, true)          // crc-32
    cv.setUint32(20, data.length, true)  // compressed size
    cv.setUint32(24, data.length, true)  // uncompressed size
    cv.setUint16(28, pathBytes.length, true) // file name length
    cv.setUint16(30, 0, true)            // extra field length
    cv.setUint16(32, 0, true)            // file comment length
    cv.setUint16(34, 0, true)            // disk number start
    cv.setUint16(36, 0, true)            // internal file attributes
    cv.setUint32(38, 0, true)            // external file attributes
    cv.setUint32(42, offset, true)       // relative offset of local header
    new Uint8Array(cdEntry).set(pathBytes, 46)

    centralDir.push(new Uint8Array(cdEntry))
    offset += localHeaderBytes.length + data.length
  }

  const cdOffset = offset
  let cdSize = 0
  for (const cd of centralDir) {
    parts.push(cd)
    cdSize += cd.length
  }

  // End of central directory record
  const eocd = new ArrayBuffer(22)
  const ev = new DataView(eocd)
  ev.setUint32(0, 0x06054b50, true)       // end of central dir signature
  ev.setUint16(4, 0, true)                 // number of this disk
  ev.setUint16(6, 0, true)                 // disk where central dir starts
  ev.setUint16(8, files.length, true)       // entries in central dir on this disk
  ev.setUint16(10, files.length, true)      // total entries in central dir
  ev.setUint32(12, cdSize, true)            // size of central directory
  ev.setUint32(16, cdOffset, true)          // offset of start of central dir
  ev.setUint16(20, 0, true)                // comment length

  parts.push(new Uint8Array(eocd))

  return new Blob(parts, { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })
}

// CRC32 implementation
function crc32(data: Uint8Array): number {
  let crc = 0xFFFFFFFF
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i]
    for (let j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >>> 1) ^ 0xEDB88320
      } else {
        crc = crc >>> 1
      }
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}
