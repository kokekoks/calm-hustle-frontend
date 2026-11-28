import { IconButton, Tooltip } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useWishlist } from "../context/useWishlist";

export default function WishlistButton({ productId }) {
  const { isAdmin, isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  if (isAdmin) return null;

  const active = isAuthenticated && isWishlisted(productId);

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    toggleWishlist(productId);
  };

  const label = !isAuthenticated
    ? "Log in to save to wishlist"
    : active
    ? "Remove from wishlist"
    : "Add to wishlist";

  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        aria-label={label}
        onClick={handleClick}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          zIndex: 2,
          bgcolor: "rgba(255,255,255,0.9)",
          color: active ? "error.main" : "text.secondary",
          "&:hover": { bgcolor: "#fff" },
        }}
      >
        {active ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}