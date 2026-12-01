import dayjs from "dayjs"
import { saveAs } from "file-saver"
import { jsPDF as JsPdf } from "jspdf"
import { AnnualCertificateDto, YearReviewStatsDto } from "src/shared/api/YearReviewApiService"
import { MONTSERRAT_BOLD_BOLD } from "src/shared/docs/fonts/Montserrat-Bold-bold"
import { MONTSERRAT_MEDIUM_NORMAL } from "src/shared/docs/fonts/Montserrat-Medium-normal"
import { punchNearBlackToTransparent } from "src/shared/docs/zahvalnica"
import {
    DEFAULT_BACKGROUND,
    DEFAULT_LOGO,
    DEFAULT_SIGNATURE,
    DEFAULT_STAMP,
    MARCK_FONT_URL,
    SIGNATURE_BASE_WIDTH_MM,
    STAMP_BASE_SIZE_MM,
} from "src/shared/docs/zahvalnicaDraft"
import { qrcodegen } from "src/shared/docs/qrcodegen"

const bodySr = (year: number, programName: string) =>
    `Za aktivan doprinos radu udruženja „Ruska dijaspora u Srbiji“ i programa ${programName} tokom ${year}. godine, odgovornost, inicijativu i podršku zajednici.`

const isHoursReason = (value: string) =>
    /\b(sati|sat|часов|часа|час|hours?)\b/i.test(value)

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer)
    let binary = ""
    const chunk = 0x8000
    for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
    }
    return btoa(binary)
}

const loadFontBase64 = async (url: string): Promise<string | null> => {
    try {
        const res = await fetch(url)
        if (!res.ok) return null
        return arrayBufferToBase64(await res.arrayBuffer())
    } catch {
        return null
    }
}

const loadImageElement = async (src: string): Promise<HTMLImageElement | null> => {
    try {
        const url = src.startsWith("data:")
            ? src
            : await (async () => {
                  const res = await fetch(src)
                  if (!res.ok) return null
                  const blob = await res.blob()
                  return await new Promise<string>((resolve, reject) => {
                      const reader = new FileReader()
                      reader.onload = () => resolve(String(reader.result))
                      reader.onerror = reject
                      reader.readAsDataURL(blob)
                  })
              })()
        if (!url) return null
        return await new Promise((resolve, reject) => {
            const img = new Image()
            img.onload = () => resolve(img)
            img.onerror = reject
            img.src = url
        })
    } catch {
        return null
    }
}

const toPngDataUrl = (img: HTMLImageElement, knockoutBlack = false): string => {
    if (knockoutBlack) return punchNearBlackToTransparent(img)
    const canvas = document.createElement("canvas")
    canvas.width = img.width
    canvas.height = img.height
    canvas.getContext("2d")?.drawImage(img, 0, 0)
    return canvas.toDataURL("image/png")
}

const toSquareContainPng = (img: HTMLImageElement, knockoutPaper = false): string => {
    const side = Math.max(img.width, img.height, 1)
    const canvas = document.createElement("canvas")
    canvas.width = side
    canvas.height = side
    const ctx = canvas.getContext("2d")
    if (!ctx) return toPngDataUrl(img, false)
    ctx.clearRect(0, 0, side, side)
    ctx.drawImage(img, (side - img.width) / 2, (side - img.height) / 2)
    if (knockoutPaper) {
        const data = ctx.getImageData(0, 0, side, side)
        const px = data.data
        for (let i = 0; i < px.length; i += 4) {
            if (px[i] <= 28 && px[i + 1] <= 28 && px[i + 2] <= 28) px[i + 3] = 0
            if (px[i] >= 245 && px[i + 1] >= 245 && px[i + 2] >= 245) px[i + 3] = 0
        }
        ctx.putImageData(data, 0, 0)
    }
    return canvas.toDataURL("image/png")
}

const imageDataUrlWithOpacity = async (
    src: string,
    opacity: number,
    maxPx = 2200
): Promise<{ dataUrl: string; width: number; height: number } | null> => {
    const img = await loadImageElement(src)
    if (!img) return null
    const scale = Math.min(1, maxPx / Math.max(img.width, img.height))
    const w = Math.max(1, Math.round(img.width * scale))
    const h = Math.max(1, Math.round(img.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.clearRect(0, 0, w, h)
    ctx.globalAlpha = Math.min(1, Math.max(0, opacity / 100))
    ctx.drawImage(img, 0, 0, w, h)
    return { dataUrl: canvas.toDataURL("image/png"), width: w, height: h }
}

const coverRect = (pageW: number, pageH: number, imgW: number, imgH: number, scalePct: number) => {
    const cover = Math.max(pageW / imgW, pageH / imgH)
    const s = cover * (Math.min(140, Math.max(40, scalePct)) / 100)
    const w = imgW * s
    const h = imgH * s
    return { x: (pageW - w) / 2, y: (pageH - h) / 2, w, h }
}

const drawQr = (pdf: JsPdf, text: string, x: number, y: number, size: number) => {
    const qr = qrcodegen.QrCode.encodeText(text, qrcodegen.QrCode.Ecc.LOW)
    const quiet = 2
    const cells = qr.size + quiet * 2
    const cell = size / cells
    pdf.setFillColor("#ffffff")
    pdf.rect(x, y, size, size, "F")
    pdf.setFillColor("#000000")
    for (let row = 0; row < qr.size; row++) {
        for (let col = 0; col < qr.size; col++) {
            if (!qr.getModule(col, row)) continue
            pdf.rect(x + (col + quiet) * cell, y + (row + quiet) * cell, cell, cell, "F")
        }
    }
}

export async function generateAnnualZahvalnicaPdf(params: {
    certificate: AnnualCertificateDto
    stats: YearReviewStatsDto
    download?: boolean
}): Promise<Blob> {
    const { certificate, stats } = params
    const pdf = new JsPdf({ orientation: "p", unit: "mm", format: "a4", compress: true })
    pdf.addFileToVFS("Montserrat-Medium-normal.ttf", MONTSERRAT_MEDIUM_NORMAL)
    pdf.addFont("Montserrat-Medium-normal.ttf", "Montserrat-Medium", "normal")
    pdf.addFileToVFS("Montserrat-Bold-bold.ttf", MONTSERRAT_BOLD_BOLD)
    pdf.addFont("Montserrat-Bold-bold.ttf", "Montserrat-Bold", "bold")

    let hasMarck = false
    const marck = await loadFontBase64(MARCK_FONT_URL)
    if (marck) {
        pdf.addFileToVFS("MarckScript-Regular.ttf", marck)
        pdf.addFont("MarckScript-Regular.ttf", "MarckScript", "normal")
        hasMarck = true
    }

    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const marginX = 28
    const contentW = pageW - marginX * 2

    pdf.setFillColor(255, 255, 255)
    pdf.rect(0, 0, pageW, pageH, "F")

    const faded = await imageDataUrlWithOpacity(DEFAULT_BACKGROUND, 100)
    if (faded) {
        try {
            const box = coverRect(pageW, pageH, faded.width, faded.height, 100)
            pdf.addImage(faded.dataUrl, "PNG", box.x, box.y, box.w, box.h, undefined, "FAST")
        } catch {
            /* ignore */
        }
    }

    let y = 28
    const logoImg = await loadImageElement(DEFAULT_LOGO)
    if (logoImg) {
        try {
            const logoData = toPngDataUrl(logoImg, true)
            const logoW = 32
            pdf.addImage(logoData, "PNG", (pageW - logoW) / 2, y, logoW, logoW, undefined, "FAST")
            y += logoW + 8
        } catch {
            y += 4
        }
    }

    pdf.setFont("Montserrat-Bold", "bold")
    pdf.setTextColor(26, 54, 93)
    pdf.setFontSize(11)
    pdf.text("РУСКА ДИЈАСПОРА У СРБИЈИ", pageW / 2, y, { align: "center", maxWidth: contentW })
    y += 14

    if (hasMarck) {
        pdf.setFont("MarckScript", "normal")
        pdf.setFontSize(34)
        pdf.setTextColor(20, 35, 60)
        pdf.text("ЗАХВАЛНИЦА", pageW / 2, y, { align: "center", maxWidth: contentW })
        y += 16
    } else {
        pdf.setFont("Montserrat-Bold", "bold")
        pdf.setFontSize(28)
        pdf.setTextColor(20, 35, 60)
        pdf.text("ЗАХВАЛНИЦА", pageW / 2, y, { align: "center", maxWidth: contentW })
        y += 14
    }

    pdf.setDrawColor(20, 35, 60)
    pdf.setLineWidth(0.35)
    pdf.line(pageW / 2 - 28, y, pageW / 2 + 28, y)
    y += 12

    const name = certificate.recipientFullName || stats.displayName
    pdf.setFont("Montserrat-Bold", "bold")
    pdf.setFontSize(18)
    pdf.setTextColor(26, 54, 93)
    pdf.text(name, pageW / 2, y, { align: "center", maxWidth: contentW })
    y += 12

    const programName =
        stats.programNameSr?.trim() ||
        stats.programNameRu?.trim() ||
        stats.programNameEn?.trim() ||
        "RADIMO"

    pdf.setFont("Montserrat-Medium", "normal")
    pdf.setFontSize(11)
    pdf.setTextColor(20, 35, 60)
    const bodyLines = pdf.splitTextToSize(bodySr(certificate.year, programName), contentW) as string[]
    pdf.text(bodyLines, pageW / 2, y, { align: "center", lineHeightFactor: 1.55 })
    y += bodyLines.length * 6 + 8

    const reasonParts = certificate.qualificationReasons.filter((r) => !isHoursReason(r))
    if (stats.acceptedReports > 0) {
        const reportsLine = `${stats.acceptedReports} prihvaćenih izveštaja`
        if (!reasonParts.some((r) => /отчёт|извешт|izveštaj|report/i.test(r))) {
            reasonParts.unshift(reportsLine)
        }
    }
    const reasons = reasonParts.join(" · ")
    if (reasons) {
        pdf.setFontSize(9)
        pdf.setTextColor(64, 179, 162)
        const reasonLines = pdf.splitTextToSize(reasons, contentW) as string[]
        pdf.text(reasonLines, pageW / 2, y, { align: "center" })
        y += reasonLines.length * 5 + 10
    }

    y = Math.max(y, pageH - 62)
    const signCenterX = pageW / 2

    pdf.setFont("Montserrat-Medium", "normal")
    pdf.setFontSize(10)
    pdf.setTextColor(26, 54, 93)
    pdf.text("Председник удружења", signCenterX, y, { align: "center" })
    y += 4

    const sigScale = 0.35
    let sigBottom = y
    const sig = await loadImageElement(DEFAULT_SIGNATURE)
    if (sig) {
        try {
            const sigData = toPngDataUrl(sig, false)
            const sigW = SIGNATURE_BASE_WIDTH_MM * sigScale
            const sigH = (sig.height / sig.width) * sigW
            const sigX = signCenterX - sigW / 2
            const sigY = y
            pdf.addImage(sigData, "PNG", sigX, sigY, sigW, sigH, undefined, "FAST")
            sigBottom = Math.max(sigBottom, sigY + sigH)
            y = Math.max(y + 2, sigY + sigH + 2)
        } catch {
            y += 2
        }
    }

    pdf.setFont("Montserrat-Bold", "bold")
    pdf.setFontSize(12)
    pdf.setTextColor(26, 54, 93)
    pdf.text("Leonid Stecenko", signCenterX, y, { align: "center" })

    const stamp = await loadImageElement(DEFAULT_STAMP)
    if (stamp) {
        try {
            const stampData = toSquareContainPng(stamp, true)
            const stampSize = STAMP_BASE_SIZE_MM
            const stampX = signCenterX + 18
            const stampY = sigBottom - 8 - stampSize * 0.55
            pdf.addImage(stampData, "PNG", stampX, stampY, stampSize, stampSize, undefined, "FAST")
        } catch {
            /* ignore */
        }
    }

    const origin = typeof window !== "undefined" ? window.location.origin : "https://portal.russian.rs"
    const verifyUrl = `${origin}/verify/certificate/${certificate.verificationToken}`
    const qrSize = 18
    const metaY = pageH - 28
    drawQr(pdf, verifyUrl, marginX, pageH - 24 - qrSize, qrSize)

    pdf.setFont("Montserrat-Medium", "normal")
    pdf.setFontSize(8)
    pdf.setTextColor(20, 35, 60)
    pdf.text("провера", marginX + qrSize / 2, pageH - 20, { align: "center" })
    pdf.setFontSize(9)
    pdf.text(
        `У Новом Саду, ${dayjs(certificate.issuedAt).format("DD.MM.YYYY.")}`,
        marginX + qrSize + 6,
        metaY
    )
    pdf.text(`Број: ${certificate.certificateNumber}`, pageW - marginX, metaY, { align: "right" })

    const blob = pdf.output("blob")
    if (params.download !== false) {
        saveAs(blob, `Zahvalnica_RADIMO_${certificate.year}_${name.replace(/\s+/g, "_")}.pdf`)
    }
    return blob
}
