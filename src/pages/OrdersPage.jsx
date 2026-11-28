import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { cancelOrder, getOrders } from "../api/orderApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(price));

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

const statusColor = (status) => {
  if (status === "Delivered") return "success";
  if (status === "Cancelled") return "error";
  if (status === "Shipped") return "info";
  return "warning";
};

export default function OrdersPage() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [notice, setNotice] = useState({ message: "", severity: "success" });

  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      try {
        const body = await getOrders();
        const data = body?.data ?? body;
        if (active) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setError("Unable to load your orders. Check the API connection.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async () => {
    if (!cancelling) return;
    setCancelBusy(true);
    try {
      const body = await cancelOrder(cancelling.order_id);
      const updated = body?.data ?? body;
      setOrders((current) =>
        current.map((order) => (order.order_id === updated.order_id ? updated : order))
      );
      setNotice({ message: `Order ${updated.order_number} cancelled.`, severity: "success" });
    } catch (err) {
      const errors = err.response?.data?.errors;
      const message = errors
        ? Object.values(errors).flat().join(" ")
        : err.response?.data?.message || "Unable to cancel the order.";
      setNotice({ message, severity: "error" });
    } finally {
      setCancelBusy(false);
      setCancelling(null);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        My Orders
      </Typography>

      {location.state?.placed && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Order {location.state.placed} placed successfully.
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", my: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      {!loading && !error && orders.length === 0 && (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/products">
              Shop now
            </Button>
          }
        >
          You have no orders yet.
        </Alert>
      )}

      {!loading && !error && orders.length > 0 && (
        <Box sx={{ display: "grid", gap: 2 }}>
          {orders.map((order) => (
            <Paper key={order.order_id} sx={{ p: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Box>
                  <Typography fontWeight="bold">{order.order_number}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(order.created_at)}
                  </Typography>
                </Box>
                <Chip label={order.status} color={statusColor(order.status)} size="small" />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: "grid", gap: 0.5 }}>
                {order.items.map((item) => (
                  <Box
                    key={`${order.order_id}-${item.product_id}-${item.size ?? ""}`}
                    sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
                  >
                    <Typography variant="body2">
                      {item.name}
                      {item.size ? ` (${item.size})` : ""} x {item.quantity}
                    </Typography>
                    <Typography variant="body2">{formatPrice(item.price * item.quantity)}</Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {order.shipping.address}, {order.shipping.city}
                  <br />
                  Payment: {order.payment_method}
                </Typography>
                <Box sx={{ textAlign: "right" }}>
                  <Typography variant="h6" fontWeight="bold">
                    {formatPrice(order.subtotal)}
                  </Typography>
                  {order.status === "Pending" && (
                    <Button
                      color="error"
                      size="small"
                      onClick={() => setCancelling(order)}
                    >
                      Cancel order
                    </Button>
                  )}
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      <Dialog open={Boolean(cancelling)} onClose={() => !cancelBusy && setCancelling(null)}>
        <DialogTitle>Cancel this order?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Order {cancelling?.order_number} will be cancelled and the items returned to stock.
            This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCancelling(null)} color="inherit" disabled={cancelBusy}>
            Keep order
          </Button>
          <Button onClick={handleCancel} color="error" variant="contained" disabled={cancelBusy}>
            {cancelBusy ? "Cancelling..." : "Cancel order"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notice.message)}
        autoHideDuration={3000}
        onClose={() => setNotice((n) => ({ ...n, message: "" }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setNotice((n) => ({ ...n, message: "" }))}
          severity={notice.severity}
          variant="filled"
        >
          {notice.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}