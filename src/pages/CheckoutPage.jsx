import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Paper,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { createOrder } from "../api/orderApi";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(price));

const getErrorMessage = (err) => {
  const errors = err.response?.data?.errors;
  if (errors?.items) return errors.items[0];
  if (errors) return Object.values(errors).flat().join(" ");
  return err.response?.data?.message || "Unable to place the order. Please try again.";
};

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, totalItems, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.name ?? "",
    phone: "",
    address: "",
    city: "",
    notes: "",
    payment_method: "Cash on Delivery",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = "Full name is required.";
    if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }
    if (!form.address.trim()) next.address = "Address is required.";
    if (!form.city.trim()) next.city = "City is required.";
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const response = await createOrder({
        items: items.map((item) => ({
          product_id: item.product_id,
          size: item.size,
          quantity: item.quantity,
        })),
        shipping: {
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          notes: form.notes.trim(),
        },
        payment_method: form.payment_method,
      });
      const order = response.data ?? response;
      clearCart();
      navigate("/orders", { replace: true, state: { placed: order.order_number } });
    } catch (err) {
      if (err.response?.status !== 401) setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/products">
              Shop now
            </Button>
          }
        >
          Your cart is empty. Add a product before checking out.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Checkout
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "3fr 2fr" },
          alignItems: "start",
        }}
      >
        <Paper component="form" onSubmit={handleSubmit} noValidate sx={{ p: 3, display: "grid", gap: 2 }}>
          <Typography variant="h6" fontWeight="bold">
            Shipping details
          </Typography>
          <TextField
            label="Full name"
            value={form.full_name}
            onChange={handleChange("full_name")}
            error={Boolean(errors.full_name)}
            helperText={errors.full_name}
          />
          <TextField
            label="Phone number"
            value={form.phone}
            onChange={handleChange("phone")}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
          />
          <TextField
            label="Address"
            value={form.address}
            onChange={handleChange("address")}
            error={Boolean(errors.address)}
            helperText={errors.address}
            multiline
            minRows={2}
          />
          <TextField
            label="City"
            value={form.city}
            onChange={handleChange("city")}
            error={Boolean(errors.city)}
            helperText={errors.city}
          />
          <TextField
            label="Notes (optional)"
            value={form.notes}
            onChange={handleChange("notes")}
            multiline
            minRows={2}
          />

          <FormControl>
            <FormLabel>Payment method</FormLabel>
            <RadioGroup value={form.payment_method} onChange={handleChange("payment_method")}>
              <FormControlLabel value="Cash on Delivery" control={<Radio />} label="Cash on Delivery" />
              <FormControlLabel value="GCash" control={<Radio />} label="GCash" />
            </RadioGroup>
          </FormControl>

          <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", flexWrap: "wrap" }}>
            <Button component={RouterLink} to="/cart" variant="outlined" disabled={saving}>
              Back to cart
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Placing order..." : "Place order"}
            </Button>
          </Box>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Order summary
          </Typography>
          <Box sx={{ display: "grid", gap: 1 }}>
            {items.map((item) => (
              <Box
                key={`${item.product_id}-${item.size ?? ""}`}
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
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography color="text.secondary">
              {totalItems} item{totalItems === 1 ? "" : "s"}
            </Typography>
            <Typography variant="h6" fontWeight="bold">
              {formatPrice(subtotal)}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}