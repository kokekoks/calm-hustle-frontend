import { useMemo, useState } from "react";
import { Box, Paper, Typography } from "@mui/material";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(Number(value));

const dayKey = (date) => date.toLocaleDateString("en-CA");

const orderTotal = (order) => Number(order.total ?? order.subtotal ?? 0);

const STATUS_COLORS = {
  Pending: "warning.main",
  Processing: "info.main",
  Shipped: "primary.main",
  Delivered: "success.main",
  Completed: "success.main",
  Cancelled: "error.main",
};

function ChartCard({ title, subtitle, children, sx }) {
  return (
    <Paper sx={{ p: 2.5, ...sx }}>
      <Typography variant="h6" fontWeight="bold">
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {subtitle}
        </Typography>
      )}
      {children}
    </Paper>
  );
}

function HorizontalBars({ rows, formatValue }) {
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {rows.map((row) => (
        <Box key={row.label}>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, mb: 0.5 }}>
            <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
              {row.label}
            </Typography>
            <Typography variant="body2" fontWeight="bold">
              {formatValue(row.value)}
            </Typography>
          </Box>
          <Box sx={{ height: 10, borderRadius: 5, backgroundColor: "action.hover" }}>
            <Box
              sx={{
                height: "100%",
                width: `${(row.value / max) * 100}%`,
                minWidth: row.value > 0 ? 6 : 0,
                borderRadius: 5,
                backgroundColor: row.color ?? "primary.main",
              }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function DashboardCharts({ orders = [] }) {
  const [today] = useState(() => new Date());

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== "Cancelled"),
    [orders]
  );

  const daily = useMemo(() => {
    const map = new Map();
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      map.set(dayKey(date), {
        label: date.toLocaleDateString("en-PH", { month: "short", day: "numeric" }),
        revenue: 0,
        orders: 0,
      });
    }
    activeOrders.forEach((order) => {
      const entry = map.get(dayKey(new Date(order.created_at)));
      if (entry) {
        entry.revenue += orderTotal(order);
        entry.orders += 1;
      }
    });
    return [...map.values()];
  }, [activeOrders, today]);

  const statusRows = useMemo(() => {
    const counts = new Map();
    orders.forEach((order) => {
      const status = order.status || "Unknown";
      counts.set(status, (counts.get(status) ?? 0) + 1);
    });
    return [...counts.entries()].map(([label, value]) => ({
      label,
      value,
      color: STATUS_COLORS[label] ?? "text.secondary",
    }));
  }, [orders]);

  const topProducts = useMemo(() => {
    const totals = new Map();
    activeOrders.forEach((order) => {
      (order.items ?? []).forEach((item) => {
        const name = item.name || "Unknown product";
        totals.set(name, (totals.get(name) ?? 0) + Number(item.quantity ?? 0));
      });
    });
    return [...totals.entries()]
      .map(([label, value]) => ({ label, value, color: "secondary.main" }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [activeOrders]);

  const maxRevenue = Math.max(...daily.map((day) => day.revenue), 1);
  const weekRevenue = daily.reduce((sum, day) => sum + day.revenue, 0);
  const weekOrders = daily.reduce((sum, day) => sum + day.orders, 0);

  return (
    <Box
      sx={{
        display: "grid",
        gap: 3,
        mb: 4,
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
      }}
    >
      <ChartCard
        title="Last 7 days"
        subtitle={`${formatPrice(weekRevenue)} from ${weekOrders} order${weekOrders === 1 ? "" : "s"} (cancelled orders excluded)`}
        sx={{ gridColumn: { md: "1 / -1" } }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: { xs: 0.5, sm: 2 },
            alignItems: "end",
            height: 200,
          }}
        >
          {daily.map((day) => (
            <Box
              key={day.label}
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                height: "100%",
                minWidth: 0,
              }}
            >
              <Typography variant="caption" color="text.secondary" noWrap>
                {day.revenue > 0 ? formatPrice(day.revenue) : ""}
              </Typography>
              <Box
                sx={{
                  width: "70%",
                  height: `${Math.max((day.revenue / maxRevenue) * 140, 3)}px`,
                  borderRadius: "6px 6px 0 0",
                  backgroundColor: day.revenue > 0 ? "primary.main" : "action.disabledBackground",
                }}
              />
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: { xs: 0.5, sm: 2 },
            mt: 1,
          }}
        >
          {daily.map((day) => (
            <Typography
              key={day.label}
              variant="caption"
              color="text.secondary"
              align="center"
              noWrap
            >
              {day.label}
            </Typography>
          ))}
        </Box>
      </ChartCard>

      <ChartCard title="Orders by status" subtitle={`${orders.length} total`}>
        {statusRows.length > 0 ? (
          <HorizontalBars rows={statusRows} formatValue={(value) => String(value)} />
        ) : (
          <Typography color="text.secondary">No orders yet.</Typography>
        )}
      </ChartCard>

      <ChartCard title="Top selling products" subtitle="By units sold">
        {topProducts.length > 0 ? (
          <HorizontalBars rows={topProducts} formatValue={(value) => `${value} sold`} />
        ) : (
          <Typography color="text.secondary">No sales yet.</Typography>
        )}
      </ChartCard>
    </Box>
  );
}