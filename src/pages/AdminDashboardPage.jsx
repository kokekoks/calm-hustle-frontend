import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import api from "../api/axios";
import { getOrders, updateOrderStatus } from "../api/orderApi";
import DashboardCharts from "../components/DashboardCharts";

const LOW_STOCK_LIMIT = 5;
const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(price));

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });

const unwrap = (body) => body?.data ?? body;

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h4" fontWeight="bold">
        {value}
      </Typography>
    </Paper>
  );
}

export default function AdminDashboardPage() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState({ message: "", severity: "success" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const [productsResponse, ordersBody] = await Promise.all([
          api.get("/products"),
          getOrders(),
        ]);
        const productData = unwrap(productsResponse.data);
        const orderData = unwrap(ordersBody);
        if (active) {
          setProducts(Array.isArray(productData) ? productData : []);
          setOrders(Array.isArray(orderData) ? orderData : []);
          setError("");
        }
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setError("Unable to load the dashboard. Check the API connection.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleStatusChange = async (orderId, status) => {
    try {
      const body = await updateOrderStatus(orderId, status);
      const updated = unwrap(body);
      setOrders((current) =>
        current.map((order) => (order.order_id === orderId ? updated : order))
      );
      setNotice({ message: "Order status updated.", severity: "success" });
      setReloadKey((key) => key + 1);
    } catch (err) {
      const errors = err.response?.data?.errors;
      const message = errors
        ? Object.values(errors).flat().join(" ")
        : err.response?.data?.message || "Unable to update the order status.";
      setNotice({ message, severity: "error" });
    }
  };

  const revenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.subtotal), 0);

  const pendingCount = orders.filter((order) => order.status === "Pending").length;

  const lowStock = products
    .filter((product) => Number(product.stock) <= LOW_STOCK_LIMIT)
    .sort((a, b) => Number(a.stock) - Number(b.stock));

  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Admin Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 2,
          mb: 4,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
        }}
      >
        <StatCard label="Products" value={products.length} />
        <StatCard label="Orders" value={orders.length} />
        <StatCard label="Pending orders" value={pendingCount} />
        <StatCard label="Revenue" value={formatPrice(revenue)} />
      </Box>

      <DashboardCharts orders={orders} />

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Low stock ({LOW_STOCK_LIMIT} or fewer)
      </Typography>
      {lowStock.length === 0 ? (
        <Alert severity="success" sx={{ mb: 4 }}>
          All products have enough stock.
        </Alert>
      ) : (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 4 }}>
          {lowStock.map((product) => (
            <Chip
              key={product.product_id}
              label={`${product.name}: ${product.stock} left`}
              color={Number(product.stock) === 0 ? "error" : "warning"}
            />
          ))}
        </Box>
      )}

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Orders
      </Typography>
      {orders.length === 0 ? (
        <Alert severity="info">No orders yet.</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Items</TableCell>
                <TableCell>Payment</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.order_id}>
                  <TableCell>{order.order_number}</TableCell>
                  <TableCell>
                    {order.customer_name}
                    <Typography variant="caption" color="text.secondary" display="block">
                      {order.shipping.address}, {order.shipping.city}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatDate(order.created_at)}</TableCell>
                  <TableCell>
                    {order.items
                      .map((item) => `${item.name}${item.size ? ` (${item.size})` : ""} x ${item.quantity}`)
                      .join(", ")}
                  </TableCell>
                  <TableCell>{order.payment_method}</TableCell>
                  <TableCell align="right">{formatPrice(order.subtotal)}</TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.order_id, e.target.value)}
                    >
                      {STATUSES.map((status) => (
                        <MenuItem key={status} value={status}>
                          {status}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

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