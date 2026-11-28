import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";
import { Add, Delete, Remove } from "@mui/icons-material";
import { useCart } from "../context/useCart";

const FALLBACK_IMAGE = "https://placehold.co/160x160?text=Product";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(price));

export default function CartPage() {
  const { items, totalItems, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Your Cart
      </Typography>

      {items.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/products">
              Shop now
            </Button>
          }
        >
          Your cart is empty.
        </Alert>
      ) : (
        <Box sx={{ display: "grid", gap: 2 }}>
          {items.map((item) => (
            <Paper
              key={`${item.product_id}-${item.size ?? ""}`}
              sx={{ p: 2, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}
            >
              <Box
                component="img"
                src={item.image || FALLBACK_IMAGE}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                sx={{ width: 80, height: 80, objectFit: "cover", borderRadius: 2 }}
              />
              <Box sx={{ flexGrow: 1, minWidth: 140 }}>
                <Typography fontWeight="bold">{item.name}</Typography>
                {item.size && (
                  <Typography variant="body2" color="text.secondary">
                    Size: {item.size}
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                  {formatPrice(item.price)} each
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <IconButton
                  size="small"
                  aria-label="Decrease quantity"
                  onClick={() => updateQuantity(item.product_id, item.size, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  <Remove fontSize="small" />
                </IconButton>
                <Typography sx={{ minWidth: 28, textAlign: "center" }}>{item.quantity}</Typography>
                <IconButton
                  size="small"
                  aria-label="Increase quantity"
                  onClick={() => updateQuantity(item.product_id, item.size, item.quantity + 1)}
                  disabled={item.quantity >= item.stock}
                >
                  <Add fontSize="small" />
                </IconButton>
              </Box>
              <Typography fontWeight="bold" sx={{ minWidth: 90, textAlign: "right" }}>
                {formatPrice(item.price * item.quantity)}
              </Typography>
              <IconButton
                color="error"
                aria-label="Remove item"
                onClick={() => removeItem(item.product_id, item.size)}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Paper>
          ))}

          <Divider />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Button color="inherit" onClick={clearCart}>
              Clear cart
            </Button>
            <Box sx={{ textAlign: "right" }}>
              <Typography variant="body2" color="text.secondary">
                {totalItems} item{totalItems === 1 ? "" : "s"}
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {formatPrice(subtotal)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, flexWrap: "wrap" }}>
            <Button component={RouterLink} to="/products" variant="outlined">
              Continue shopping
            </Button>
            <Button component={RouterLink} to="/checkout" variant="contained">
              Checkout
            </Button>
          </Box>
        </Box>
      )}
    </Container>
  );
}