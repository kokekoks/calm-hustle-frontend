import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";
import api from "../api/axios";
import { getProducts } from "../api/productApi";
import { getRatingSummaries } from "../api/reviewApi";
import { useAuth } from "../context/useAuth";
import ProductCard from "../components/ProductCard";

const unwrap = (body) => body?.data ?? body;

function SectionHeader({ title, subtitle, to, linkLabel }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        gap: 2,
        mb: 2,
      }}
    >
      <Box>
        <Typography variant="h5" component="h2" fontWeight="bold">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {to && (
        <Button component={RouterLink} to={to} size="small" sx={{ textTransform: "none", flexShrink: 0 }}>
          {linkLabel}
        </Button>
      )}
    </Box>
  );
}

function ProductRow({ products, ratings }) {
  return (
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
      {products.map((product) => (
        <Box key={product.product_id} sx={{ minWidth: 0 }}>
          <ProductCard
            product={product}
            canManage={false}
            rating={ratings[product.product_id]}
          />
        </Box>
      ))}
    </Box>
  );
}

export default function HomePage() {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const [productsBody, categoriesResponse, ratingMap] = await Promise.all([
          getProducts(),
          api.get("/categories"),
          getRatingSummaries().catch(() => ({})),
        ]);
        const productData = unwrap(productsBody);
        const categoryData = unwrap(categoriesResponse.data);
        if (active) {
          setProducts(Array.isArray(productData) ? productData : []);
          setCategories(Array.isArray(categoryData) ? categoryData : []);
          setRatings(ratingMap ?? {});
          setError("");
        }
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setError("Unable to load the shop. Check the API connection and try again.");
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

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const newArrivals = [...products]
    .sort((a, b) => Number(b.product_id) - Number(a.product_id))
    .slice(0, 4);

  const topRated = products
    .filter((p) => (ratings[p.product_id]?.count ?? 0) > 0)
    .sort(
      (a, b) =>
        ratings[b.product_id].average - ratings[a.product_id].average ||
        ratings[b.product_id].count - ratings[a.product_id].count
    )
    .slice(0, 4);

  const brandCards = categories
    .map((category) => ({
      id: category.category_id,
      name: category.category_name,
      count: products.filter(
        (p) => p.category?.category_name === category.category_name
      ).length,
    }))
    .filter((brand) => brand.count > 0);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          borderRadius: 4,
          px: { xs: 3, md: 8 },
          py: { xs: 6, md: 10 },
          mb: 6,
          color: "primary.contrastText",
          background: "linear-gradient(135deg, #111111 0%, #2b2b2b 60%, #3a3a3a 100%)",
        }}
      >
        {user?.first_name && (
          <Typography variant="body1" sx={{ opacity: 0.8, mb: 1 }}>
            Hi, {user.first_name}!
          </Typography>
        )}
        <Typography
          variant="h2"
          component="h1"
          fontWeight="800"
          sx={{ fontSize: { xs: "2.2rem", md: "3.5rem" }, lineHeight: 1.1, mb: 2 }}
        >
          Calm Hustle Co.
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.85, fontWeight: 400, mb: 4, maxWidth: 520 }}>
          Everyday wear for a calmer hustle. Simple pieces you can wear all day.
        </Typography>
        <Button
          component={RouterLink}
          to="/products"
          variant="contained"
          color="secondary"
          size="large"
          sx={{ fontWeight: "bold", px: 4, borderRadius: 2 }}
        >
          Shop now
        </Button>
      </Box>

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

      {!loading && !error && brandCards.length > 0 && (
        <Box sx={{ mb: 6 }}>
          <SectionHeader title="Shop by brand" subtitle="Find your favorite labels" />
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(4, 1fr)",
              },
            }}
          >
            {brandCards.map((brand) => (
              <Card key={brand.id} sx={{ borderRadius: 3, boxShadow: 2 }}>
                <CardActionArea
                  component={RouterLink}
                  to={`/products?brand=${encodeURIComponent(brand.name)}`}
                  sx={{ p: 1 }}
                >
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight="bold" noWrap>
                      {brand.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {brand.count} product{brand.count === 1 ? "" : "s"}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      {!loading && !error && newArrivals.length > 0 && (
        <Box sx={{ mb: 6 }}>
          <SectionHeader
            title="New arrivals"
            subtitle="Fresh in the shop"
            to="/products"
            linkLabel="View all"
          />
          <ProductRow products={newArrivals} ratings={ratings} />
        </Box>
      )}

      {!loading && !error && topRated.length > 0 && (
        <Box sx={{ mb: 6 }}>
          <SectionHeader
            title="Top rated"
            subtitle="Loved by our customers"
            to="/products"
            linkLabel="View all"
          />
          <ProductRow products={topRated} ratings={ratings} />
        </Box>
      )}

      {!loading && !error && products.length === 0 && (
        <Alert severity="info">No products yet. Please check back soon.</Alert>
      )}

      {!loading && !error && products.length > 0 && (
        <Box sx={{ textAlign: "center" }}>
          <Button
            component={RouterLink}
            to="/products"
            variant="outlined"
            size="large"
            sx={{ px: 5, borderRadius: 2 }}
          >
            View all products
          </Button>
        </Box>
      )}
    </Container>
  );
}