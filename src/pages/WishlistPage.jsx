import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { getProducts } from "../api/productApi";
import { getRatingSummaries } from "../api/reviewApi";
import { useWishlist } from "../context/useWishlist";
import ProductCard from "../components/ProductCard";

const unwrap = (body) => body?.data ?? body;

export default function WishlistPage() {
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const [body, ratingMap] = await Promise.all([
          getProducts(),
          getRatingSummaries().catch(() => ({})),
        ]);
        const data = unwrap(body);
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
          setRatings(ratingMap ?? {});
          setError("");
        }
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setError("Unable to load your wishlist. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const wishlisted = products.filter((p) => wishlistIds.includes(p.product_id));

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 0.5 }}>
        My Wishlist
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {!loading && !error
          ? `${wishlisted.length} saved item${wishlisted.length === 1 ? "" : "s"}`
          : ""}
      </Typography>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", my: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retry}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && wishlisted.length === 0 && (
        <Box sx={{ textAlign: "center", my: 6 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Your wishlist is empty.
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Tap the heart on any product to save it here.
          </Typography>
          <Button variant="contained" component={RouterLink} to="/products">
            Browse products
          </Button>
        </Box>
      )}

      {!loading && !error && wishlisted.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 3,
          }}
        >
          {wishlisted.map((product) => (
            <Box key={product.product_id} sx={{ minWidth: 0 }}>
              <ProductCard
                product={product}
                canManage={false}
                rating={ratings[product.product_id]}
              />
            </Box>
          ))}
        </Box>
      )}
    </Container>
  );
}