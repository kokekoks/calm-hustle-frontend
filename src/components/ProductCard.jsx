import {
  Box, Card, CardActions, CardContent, CardMedia, Chip, IconButton, Rating, Typography,
} from "@mui/material";
import { Visibility, Edit, Delete, AddShoppingCart } from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import WishlistButton from "./WishlistButton";

const FALLBACK_IMAGE = "https://placehold.co/600x400?text=Product";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(price));

export default function ProductCard({ product, onEdit, onDelete, canManage = false, rating }) {
  const outOfStock = Number(product.stock ?? 0) <= 0;

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        boxShadow: 2,
        overflow: "hidden",
      }}
    >
      <Box sx={{ position: "relative", width: "100%", height: 180, overflow: "hidden" }}>
        <CardMedia
          component="img"
          image={product.image || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          sx={{ height: "100%", width: "100%", objectFit: "cover" }}
        />
        <Chip
          label={product.category?.category_name || "Uncategorized"}
          size="small"
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            color: "#fff",
            fontWeight: "bold",
          }}
        />
        <WishlistButton productId={product.product_id} />
      </Box>

      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        <Typography variant="h6" noWrap fontWeight="bold">
          {product.name}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
          <Rating value={rating?.average ?? 0} precision={0.1} size="small" readOnly />
          <Typography variant="caption" color="text.secondary">
            {rating?.count ? `(${rating.count})` : "No reviews"}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          {outOfStock ? "Out of stock" : `Stock: ${product.stock}`}
        </Typography>
        <Typography variant="subtitle1" color="primary" fontWeight="bold">
          {formatPrice(product.price)}
        </Typography>
      </CardContent>

      <CardActions sx={{ justifyContent: "space-between", px: 2, pb: 2, pt: 0 }}>
        <IconButton
          component={RouterLink}
          to={`/products/${product.product_id}`}
          color="primary"
          title="View Details"
          aria-label="View details"
        >
          <Visibility fontSize="small" />
        </IconButton>

        {!canManage && (
          <IconButton
            component={RouterLink}
            to={`/products/${product.product_id}`}
            color="primary"
            disabled={outOfStock}
            title="Choose size"
            aria-label="Choose size and add to cart"
          >
            <AddShoppingCart fontSize="small" />
          </IconButton>
        )}
        {canManage && (
          <Box>
            <IconButton
              color="secondary"
              onClick={() => onEdit(product)}
              title="Edit Product"
              aria-label="Edit product"
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              color="error"
              onClick={() => onDelete(product)}
              title="Delete Product"
              aria-label="Delete product"
            >
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        )}
      </CardActions>
    </Card>
  );
}