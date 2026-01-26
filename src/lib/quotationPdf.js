"use client";

import jsPDF from "jspdf";

/**
 * Load an image and return a promise that resolves with the image data URL
 */
function loadImageAsDataUrl(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL("image/png");
                resolve(dataUrl);
            } catch (err) {
                reject(err);
            }
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = src;
    });
}

/**
 * Generate a simple TDAP-style quotation/invoice PDF
 * based on a single booking and its vehicles.
 */
export async function generateBookingQuotationPdf({ booking, vehicles, renter }) {
    if (!booking || !Array.isArray(vehicles) || vehicles.length === 0) {
        return;
    }

    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // Helper to center text
    const centerText = (text, y, options = {}) => {
        const textWidth = doc.getTextWidth(text);
        const x = (pageWidth - textWidth) / 2;
        doc.text(text, x, y, options);
    };

    // Load and add TDAP logo
    try {
        const logoDataUrl = await loadImageAsDataUrl("/images/tdap-logo.png");
        // Add logo at top left (adjust size as needed - 20mm width, auto height)
        const logoWidth = 20;
        const logoHeight = 20;
        doc.addImage(logoDataUrl, "PNG", 10, 8, logoWidth, logoHeight);
    } catch (err) {
        console.warn("Failed to load TDAP logo:", err);
        // Continue without logo if it fails to load
    }

    // Header area (very approximate match to reference image)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    centerText(
        "Trade Development Authority of Pakistan",
        12
    );
    doc.setFontSize(9);
    centerText("Motor Transportation Section", 22);

    // Basic reference info (moved down below logo - logo is 20mm tall ending at y=28)
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("FTN / NTN No. 9033400-7", 10, 31);
    doc.text("Tel: 021-99201512", 10, 35);
    doc.text("UAN: 111-444-111-445", 10, 39);
    const quotationNo = booking.id ? String(booking.id).padStart(4, "0") : "0000";
    doc.text(`Quotation No. ${quotationNo}/MT`, 10, 43);

    const createdAt = booking.created_at
        ? new Date(booking.created_at).toLocaleDateString("en-GB")
        : "";
    if (createdAt) {
        doc.text(`Dated: ${createdAt}`, 10, 47);
    }

    // Recipient block
    const renterName =
        renter?.organization ||
        renter?.full_name ||
        renter?.name ||
        booking.applicant_name ||
        "Applicant";
    const renterCity = renter?.office_address || "";

    doc.text("To:", 10, 51);
    doc.text(renterName, 20, 51);
    if (renterCity) {
        doc.text(renterCity, 20, 55);
    }

    // Quotation title (moved down to accommodate logo and text)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    centerText("QUOTATION", 60);

    // Table header
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");

    const startY = 67;
    let y = startY;

    const cols = [
        { key: "sno", label: "S #", width: 8 },
        { key: "vehicleType", label: "Vehicle Type", width: 35 },
        { key: "vehicleNo", label: "Vehicle No.", width: 22 },
        { key: "from", label: "From", width: 18 },
        { key: "to", label: "To", width: 18 },
        { key: "days", label: "Total Days", width: 15 },
        { key: "rate12", label: "Rate per 12 hours", width: 24 },
        { key: "rateTotal", label: "Rate for Total days", width: 30 },
        { key: "ratePerExtra", label: "Rate per extra hour", width: 26 },
        { key: "tax", label: "Tax (08%)", width: 18 },
        { key: "amount", label: "Total Amount (Rs.)", width: 28 },
    ];

    let x = 10;
    cols.forEach((col) => {
        doc.rect(x, y - 4, col.width, 8); // header cell
        doc.text(col.label, x + 1, y);
        x += col.width;
    });

    // Table rows
    doc.setFont("helvetica", "normal");
    y += 8;

    let grandTotal = 0;

    vehicles.forEach((v, idx) => {
        if (y > 180) {
            // add new page if near bottom
            doc.addPage();
            y = 20;
        }

        const bookedDaysArr = (() => {
            if (Array.isArray(v.booked_days)) return v.booked_days;
            if (typeof v.booked_days === "string") {
                try {
                    const parsed = JSON.parse(v.booked_days);
                    return Array.isArray(parsed) ? parsed : [];
                } catch {
                    return [];
                }
            }
            return [];
        })();

        const sortedDays = [...bookedDaysArr].sort();
        const fromDay = sortedDays[0] || "";
        const toDay = sortedDays[sortedDays.length - 1] || "";
        const days = v.total_days || bookedDaysArr.length || 0;
        const rate12 = Number(v.daily_rent || 0);
        const rateTotal = rate12 * days;
        const ratePerExtra = Number(v.late_charges || 0);
        const subTotal = rateTotal;
        const tax = subTotal * 0.08;
        const amount = subTotal + tax;
        grandTotal += amount;

        const row = {
            sno: `${idx + 1}.`,
            vehicleType: v.vehicle_name || "Bulletproof Vehicle",
            vehicleNo: v.vehicle_number || v.vehicle_no || "",
            from: fromDay,
            to: toDay,
            days: days ? String(days).padStart(2, "0") : "",
            rate12: rate12 ? `Rs.${rate12.toLocaleString()}` : "-",
            rateTotal: rateTotal ? `Rs.${rateTotal.toLocaleString()}` : "-",
            ratePerExtra: ratePerExtra
                ? `Rs.${ratePerExtra.toLocaleString()}`
                : "-",
            tax: tax ? `Rs.${Math.round(tax).toLocaleString()}` : "-",
            amount: amount ? `Rs.${Math.round(amount).toLocaleString()}` : "-",
        };

        x = 10;
        cols.forEach((col) => {
            doc.rect(x, y - 4, col.width, 8); // body cell
            const text = row[col.key] ?? "";
            doc.text(String(text), x + 1, y);
            x += col.width;
        });

        y += 8;
    });

    // Grand total row
    doc.setFont("helvetica", "bold");
    doc.rect(10, y - 4, pageWidth - 55, 8);
    doc.text("Total:", pageWidth - 95, y);
    doc.text(
        `Rs.${Math.round(grandTotal || booking.total_cost || 0).toLocaleString()}`,
        pageWidth - 65,
        y
    );

    // Notes
    y += 14;
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Note", 10, y);

    const notes = [
        "Above mentioned amount is excluding applicable tax (unless explicitly shown).",
        "Drivers food and fuel will be borne by the client.",
        "After 12 hours, extra hour rate will be applicable as per approved SOPs.",
        "All other terms and conditions are mentioned in SOPs attached with the online application form.",
    ];

    doc.setFont("helvetica", "normal");
    let noteY = y + 6;
    notes.forEach((note, index) => {
        doc.text(`${index + 1}- ${note}`, 12, noteY);
        noteY += 5;
    });

    // Signature footer (simple)
    const signer = "MTO TDAP HQs, Karachi";
    doc.setFont("helvetica", "bold");
    doc.text(signer, pageWidth - doc.getTextWidth(signer) - 10, noteY + 20);

    const fileName = `TDAP_Quotation_Booking_${booking.id || "quotation"}.pdf`;
    doc.save(fileName);
}

