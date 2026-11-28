import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Snackbar,
  Typography,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  ShoppingCart as ShoppingCartIcon,
  FlashOn as FlashOnIcon,
} from "@mui/icons-material";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import ProductReviews from "../components/ProductReviews";

const FALLBACK_IMAGE = "https://placehold.co/600x600?text=No+Image";
const availableSizes = ["S", "M", "L", "XL", "2XL"];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
    Number(price)
  );

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin, isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState("M");
  const [activeImage, setActiveImage] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(`/products/${id}`);
        const data = response.data?.data ?? response.data;
        if (active) {
          setProduct(data);
          setActiveImage(0);
        }
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setProduct(null);
          setError(
            err.response?.status === 404
              ? "Product not found."
              : err.response?.status === 403
              ? "You are not allowed to view this product."
              : "Unable to load this product. Check the API connection."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="md" sx={{ py: 6, textAlign: "center" }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error || "Product not found."}
        </Alert>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/products")}
        >
          Back to Products
        </Button>
      </Container>
    );
  }

  const inStock = Number(product.stock) > 0;

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.map((item) => item.url)
      : product.image
      ? [product.image]
      : [];
  const currentIndex = Math.min(activeImage, Math.max(gallery.length - 1, 0));
  const mainImage = gallery[currentIndex] || FALLBACK_IMAGE;

  const requireLogin = () => {
    if (isAuthenticated) return false;
    navigate("/login", { state: { from: location } });
    return true;
  };
  const selectedImageUrl = gallery[currentIndex] || product.image;

  const handleAddToCart = () => {
    if (requireLogin()) return;
    addItem({ ...product, image: selectedImageUrl }, 1, selectedSize);
    setNotice(`${product.name} (${selectedSize}) added to cart.`);
  };

  const handleBuyNow = () => {
    if (requireLogin()) return;
    addItem({ ...product, image: selectedImageUrl }, 1, selectedSize);
    navigate("/checkout");
  };
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/products")}
        sx={{ mb: 3, textTransform: "none" }}
      >
        Back
      </Button>

      <Card
        sx={{
          borderRadius: 4,
          boxShadow: 2,
          overflow: "hidden",
          backgroundColor: "#fff",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                flexGrow: 1,
                height: { xs: "300px", md: "auto" },
                minHeight: { md: "450px" },
                backgroundColor: "#e2e8f0",
              }}
            >
              <Box
                key={mainImage}
                component="img"
                src={mainImage}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </Box>

            {gallery.length > 1 && (
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  flexWrap: "wrap",
                  p: 1.5,
                  backgroundColor: "#fff",
                }}
              >
                {gallery.map((url, index) => {
                  const selected = index === currentIndex;
                  return (
                    <ButtonBase
                      key={`${url}-${index}`}
                      onClick={() => setActiveImage(index)}
                      aria-label={`Show image ${index + 1}`}
                      aria-current={selected}
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 1,
                        overflow: "hidden",
                        border: "2px solid",
                        borderColor: selected ? "text.primary" : "transparent",
                        backgroundColor: "#e2e8f0",
                        opacity: selected ? 1 : 0.8,
                        "&:hover": { opacity: 1 },
                      }}
                    >
                      <Box
                        component="img"
                        src={url}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </ButtonBase>
                  );
                })}
              </Box>
            )}
          </Box>

          <Box
            sx={{
              p: { xs: 3, md: 5 },
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
            }}
          >
            <Box sx={{ mb: 1 }}>
              {product.category?.category_name && (
                <Chip
                  label={product.category.category_name}
                  size="small"
                  sx={{
                    backgroundColor: "action.hover",
                    color: "text.secondary",
                    fontWeight: 600,
                    borderRadius: "6px",
                  }}
                />
              )}
            </Box>

            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
              {product.name}
            </Typography>
            <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
              {formatPrice(product.price)}
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Chip
                label={inStock ? "In stock" : "Out of stock"}
                size="small"
                color={inStock ? "success" : "error"}
                sx={{ fontWeight: "bold", borderRadius: "12px" }}
              />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Available Stock: <strong>{product.stock ?? 0} pcs</strong>
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                Select Size:
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {availableSizes.map((size) => {
                  const selected = selectedSize === size;
                  return (
                    <Button
                      key={size}
                      variant={selected ? "contained" : "outlined"}
                      onClick={() => setSelectedSize(size)}
                      sx={{
                        minWidth: "45px",
                        height: "40px",
                        borderRadius: "8px",
                        fontWeight: "bold",
                        borderColor: "divider",
                        backgroundColor: selected ? "primary.main" : "transparent",
                        color: selected ? "primary.contrastText" : "text.primary",
                        "&:hover": {
                          backgroundColor: selected ? "primary.dark" : "action.hover",
                        },
                      }}
                    >
                      {size}
                    </Button>
                  );
                })}
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ flexGrow: 1, mb: 4 }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
                About this item
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {product.description || "No description available for this product."}
              </Typography>
            </Box>

            {!isAdmin && (
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <Button
                  variant="outlined"
                  startIcon={<ShoppingCartIcon />}
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    px: 3,
                    py: 1.2,
                    fontWeight: "bold",
                  }}
                >
                  ADD TO CART
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<FlashOnIcon />}
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    px: 3,
                    py: 1.2,
                    fontWeight: "bold",
                  }}
                >
                  BUY NOW
                </Button>
              </Box>
            )}

            {!isAdmin && !isAuthenticated && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5 }}>
                You will be asked to log in before adding to cart or buying.
              </Typography>
            )}
          </Box>
        </Box>
      </Card>

      <ProductReviews productId={product.product_id} />

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3000}
        onClose={() => setNotice("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={() => setNotice("")} severity="success" variant="filled">
          {notice}
        </Alert>
      </Snackbar>
    </Container>
  );
}