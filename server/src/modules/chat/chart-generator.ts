// ---------------------------------------------------------------------------
// Server-side SVG chart generator for insurance chat responses.
// All monetary values are in **cents** and are divided by 100 for display.
// The returned strings are self-contained SVG markup safe for embedding via
// React's dangerouslySetInnerHTML.
// ---------------------------------------------------------------------------

const BRAND = "#7c3aed";

const PALETTE = [
  "#7c3aed", // purple (brand)
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // orange
  "#8b5cf6", // light purple
  "#06b6d4", // cyan
  "#ec4899", // pink
  "#6366f1", // indigo
];

const STATUS_COLORS: Record<string, string> = {
  reported: "#3b82f6",
  review: "#eab308",
  estimation: "#f59e0b",
  approved: "#10b981",
  denied: "#ef4444",
  paid: "#7c3aed",
  closed: "#6b7280",
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  paid: "#10b981",
  pending: "#eab308",
  overdue: "#ef4444",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDollars(cents: number): string {
  const dollars = cents / 100;
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Convert polar coordinates to cartesian for SVG arc paths.
 */
function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/**
 * Build an SVG arc path string for a donut slice.
 */
function describeArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
}

// ---------------------------------------------------------------------------
// 1. Coverage Breakdown – Donut Chart
// ---------------------------------------------------------------------------

export function generateCoverageBreakdownChart(
  coverages: Array<{ name: string; limitAmount: number }>,
): string {
  const total = coverages.reduce((sum, c) => sum + c.limitAmount, 0);
  if (total === 0 || coverages.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="300" viewBox="0 0 300 80">
      <text x="150" y="45" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#6b7280">No coverage data available</text>
    </svg>`;
  }

  const cx = 150;
  const cy = 130;
  const outerR = 100;
  const innerR = 60;

  // Build slices
  let currentAngle = 0;
  const slices: string[] = [];

  coverages.forEach((cov, i) => {
    const fraction = cov.limitAmount / total;
    const sliceAngle = fraction * 360;

    // Avoid rendering a 0-degree slice
    if (sliceAngle < 0.5) return;

    // For a nearly-full circle, clamp to avoid SVG arc issues
    const endAngle = currentAngle + Math.min(sliceAngle, 359.99);
    const color = PALETTE[i % PALETTE.length];

    slices.push(
      `<path d="${describeArc(cx, cy, outerR, innerR, currentAngle, endAngle)}" fill="${color}" stroke="white" stroke-width="2"/>`,
    );

    currentAngle += sliceAngle;
  });

  // Center label
  const centerLabel = `
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" fill="#6b7280">Total</text>
    <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="600" fill="${BRAND}">${escapeXml(formatDollars(total))}</text>
  `;

  // Legend
  const legendStartY = cy + outerR + 30;
  const legendItems = coverages.map((cov, i) => {
    const color = PALETTE[i % PALETTE.length];
    const y = legendStartY + i * 24;
    return `
      <rect x="20" y="${y - 10}" width="14" height="14" rx="3" fill="${color}"/>
      <text x="42" y="${y + 2}" font-family="system-ui,sans-serif" font-size="13" fill="#374151">${escapeXml(cov.name)}</text>
      <text x="280" y="${y + 2}" text-anchor="end" font-family="system-ui,sans-serif" font-size="13" font-weight="500" fill="#374151">${escapeXml(formatDollars(cov.limitAmount))}</text>
    `;
  });

  const totalHeight = legendStartY + coverages.length * 24 + 10;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" viewBox="0 0 300 ${totalHeight}" style="font-family:system-ui,sans-serif">
  <rect width="300" height="${totalHeight}" rx="12" fill="#faf5ff" />
  <text x="150" y="24" text-anchor="middle" font-size="15" font-weight="600" fill="${BRAND}">Coverage Breakdown</text>
  ${slices.join("\n  ")}
  ${centerLabel}
  ${legendItems.join("\n  ")}
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. Payment Timeline – Horizontal Bar Chart
// ---------------------------------------------------------------------------

export function generatePaymentTimelineChart(
  payments: Array<{
    dueDate: string;
    amount: number;
    status: string;
    paidDate?: string;
  }>,
): string {
  // Take the last 12 payments (or fewer)
  const visible = payments.slice(-12);

  if (visible.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="320" viewBox="0 0 320 80">
      <text x="160" y="45" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#6b7280">No payment data available</text>
    </svg>`;
  }

  const maxAmount = Math.max(...visible.map((p) => p.amount));
  const barHeight = 28;
  const barGap = 8;
  const topPadding = 40;
  const leftLabel = 90;
  const barAreaWidth = 320 - leftLabel - 16;
  const totalHeight = topPadding + visible.length * (barHeight + barGap) + 16;

  const bars = visible.map((p, i) => {
    const y = topPadding + i * (barHeight + barGap);
    const barWidth = maxAmount > 0 ? (p.amount / maxAmount) * barAreaWidth : 0;
    const color =
      PAYMENT_STATUS_COLORS[p.status.toLowerCase()] || "#6b7280";

    // Format the date label as MM/DD
    const dateLabel = (() => {
      try {
        const d = new Date(p.dueDate);
        return `${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getDate().toString().padStart(2, "0")}`;
      } catch {
        return p.dueDate;
      }
    })();

    return `
      <text x="${leftLabel - 8}" y="${y + barHeight / 2 + 5}" text-anchor="end" font-family="system-ui,sans-serif" font-size="12" fill="#6b7280">${escapeXml(dateLabel)}</text>
      <rect x="${leftLabel}" y="${y}" width="${Math.max(barWidth, 4)}" height="${barHeight}" rx="6" fill="${color}" opacity="0.85"/>
      <text x="${leftLabel + Math.max(barWidth, 4) + 6}" y="${y + barHeight / 2 + 5}" font-family="system-ui,sans-serif" font-size="12" font-weight="500" fill="#374151">${escapeXml(formatDollars(p.amount))}</text>
    `;
  });

  // Legend
  const legendY = totalHeight - 4;
  const legendItems = [
    { label: "Paid", color: PAYMENT_STATUS_COLORS.paid },
    { label: "Pending", color: PAYMENT_STATUS_COLORS.pending },
    { label: "Overdue", color: PAYMENT_STATUS_COLORS.overdue },
  ];

  const legend = legendItems
    .map((item, i) => {
      const lx = 20 + i * 100;
      return `
        <rect x="${lx}" y="${legendY}" width="12" height="12" rx="3" fill="${item.color}"/>
        <text x="${lx + 18}" y="${legendY + 10}" font-family="system-ui,sans-serif" font-size="11" fill="#6b7280">${item.label}</text>
      `;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" viewBox="0 0 320 ${totalHeight + 20}" style="font-family:system-ui,sans-serif">
  <rect width="320" height="${totalHeight + 20}" rx="12" fill="#faf5ff"/>
  <text x="160" y="26" text-anchor="middle" font-size="15" font-weight="600" fill="${BRAND}">Payment Timeline</text>
  ${bars.join("")}
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. Claim Status Distribution – Horizontal Bars
// ---------------------------------------------------------------------------

export function generateClaimStatusChart(
  claims: Array<{ status: string }>,
): string {
  if (claims.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="320" viewBox="0 0 320 80">
      <text x="160" y="45" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#6b7280">No claims data available</text>
    </svg>`;
  }

  // Tally counts per status
  const counts: Record<string, number> = {};
  for (const c of claims) {
    const key = c.status.toLowerCase();
    counts[key] = (counts[key] || 0) + 1;
  }

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(...entries.map(([, v]) => v));

  const barHeight = 30;
  const barGap = 10;
  const topPadding = 44;
  const leftLabel = 100;
  const barAreaWidth = 320 - leftLabel - 50;
  const totalHeight = topPadding + entries.length * (barHeight + barGap) + 12;

  const bars = entries.map(([status, count], i) => {
    const y = topPadding + i * (barHeight + barGap);
    const barWidth =
      maxCount > 0 ? (count / maxCount) * barAreaWidth : 0;
    const color = STATUS_COLORS[status] || "#6b7280";
    const displayName = status.charAt(0).toUpperCase() + status.slice(1);

    return `
      <text x="${leftLabel - 8}" y="${y + barHeight / 2 + 5}" text-anchor="end" font-family="system-ui,sans-serif" font-size="13" fill="#374151">${escapeXml(displayName)}</text>
      <rect x="${leftLabel}" y="${y}" width="${Math.max(barWidth, 6)}" height="${barHeight}" rx="6" fill="${color}" opacity="0.85"/>
      <text x="${leftLabel + Math.max(barWidth, 6) + 8}" y="${y + barHeight / 2 + 5}" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="${color}">${count}</text>
    `;
  });

  // Summary line
  const summaryY = totalHeight - 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" viewBox="0 0 320 ${totalHeight + 20}" style="font-family:system-ui,sans-serif">
  <rect width="320" height="${totalHeight + 20}" rx="12" fill="#faf5ff"/>
  <text x="160" y="26" text-anchor="middle" font-size="15" font-weight="600" fill="${BRAND}">Claim Status</text>
  ${bars.join("")}
  <text x="160" y="${summaryY + 10}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" fill="#6b7280">${claims.length} total claim${claims.length !== 1 ? "s" : ""}</text>
</svg>`;
}
