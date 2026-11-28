import { useEffect, useState } from "react";
import {
  AppBar,
  Badge,
  Box,
  Divider,
  IconButton,
  InputBase,
  ListSubheader,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  AccountCircle,
  Favorite,
  Menu as MenuIcon,
  Search as SearchIcon,
  ShoppingCart,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";

export default function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [anchorEl, setAnchorEl] = useState(null);
  const [draft, setDraft] = useState(null);
  const [brands, setBrands] = useState([]);
  const [brandsKey, setBrandsKey] = useState(0);

  const query = searchParams.get("q") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const searchValue = draft ?? query;

  useEffect(() => {
    let active = true;

    async function loadBrands() {
      try {
        const response = await api.get("/categories");
        const data = response.data?.data ?? response.data;
        if (active) setBrands(Array.isArray(data) ? data : []);
      } catch {
        return;
      }
    }

    loadBrands();
    return () => {
      active = false;
    };
  }, [brandsKey]);

  useEffect(() => {
    const handleBrandsChanged = () => setBrandsKey((key) => key + 1);
    window.addEventListener("brands:changed", handleBrandsChanged);
    return () => window.removeEventListener("brands:changed", handleBrandsChanged);
  }, []);

  const closeMenu = () => setAnchorEl(null);

  const goToCatalog = (term, brand) => {
    const params = new URLSearchParams();
    if (term) params.set("q", term);
    if (brand) params.set("brand", brand);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : "/products");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    goToCatalog(searchValue.trim(), activeBrand);
    setDraft(null);
  };

  const handleBrandSelect = (brand) => {
    goToCatalog(query, brand);
    closeMenu();
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <AppBar position="sticky" elevation={1} color="primary">
      <Toolbar sx={{ width: "min(1200px, 100%)", mx: "auto", gap: { xs: 0.5, sm: 1.5 } }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          noWrap
          sx={{
            color: "inherit",
            textDecoration: "none",
            fontWeight: 800,
            fontSize: { xs: "0.95rem", sm: "1.25rem" },
            flexShrink: 0,
          }}
        >
          Calm Hustle Co.
        </Typography>

        <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "center", minWidth: 0 }}>
          <Box
            component="form"
            onSubmit={handleSearch}
            role="search"
            sx={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              maxWidth: 480,
              backgroundColor: "rgba(255,255,255,0.15)",
              borderRadius: 2,
              pl: 1.5,
              "&:focus-within": { backgroundColor: "rgba(255,255,255,0.25)" },
            }}
          >
            <InputBase
              value={searchValue}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search products..."
              inputProps={{ "aria-label": "Search products" }}
              sx={{ color: "inherit", flex: 1, minWidth: 0 }}
            />
            <IconButton type="submit" color="inherit" size="small" aria-label="Search">
              <SearchIcon />
            </IconButton>
          </Box>
        </Box>

        {!isAdmin && (
          <>
            <IconButton
              component={RouterLink}
              to="/wishlist"
              color="inherit"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Badge badgeContent={wishlistCount} color="secondary">
                <Favorite />
              </Badge>
            </IconButton>
            <IconButton
              component={RouterLink}
              to="/cart"
              color="inherit"
              aria-label="Cart"
              title="Cart"
            >
              <Badge badgeContent={totalItems} color="secondary">
                <ShoppingCart />
              </Badge>
            </IconButton>
          </>
        )}

        <IconButton
          component={RouterLink}
          to={isAuthenticated ? "/profile" : "/login"}
          color="inherit"
          aria-label={isAuthenticated ? "My profile" : "Log in"}
          title={
            isAuthenticated
              ? user?.name
                ? `${user.name} (My profile)`
                : "My profile"
              : "Log in"
          }
        >
          <AccountCircle />
        </IconButton>

        <IconButton
          color="inherit"
          aria-label="Open menu"
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          <MenuIcon />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={closeMenu}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: { maxHeight: 480, minWidth: 230 } } }}
        >
          {isAuthenticated && (
            <MenuItem disabled sx={{ "&.Mui-disabled": { opacity: 1 } }}>
              <Typography variant="body2" fontWeight="bold" noWrap>
                {user?.name}
              </Typography>
            </MenuItem>
          )}
          {isAuthenticated && <Divider />}

          <MenuItem component={RouterLink} to="/" onClick={closeMenu}>
            Home
          </MenuItem>
          <MenuItem component={RouterLink} to="/products" onClick={closeMenu}>
            Products
          </MenuItem>
          {isAuthenticated && isAdmin && (
            <MenuItem component={RouterLink} to="/admin" onClick={closeMenu}>
              Dashboard
            </MenuItem>
          )}
          {isAuthenticated && !isAdmin && (
            <MenuItem component={RouterLink} to="/orders" onClick={closeMenu}>
              Orders
            </MenuItem>
          )}

          <Divider />
          <ListSubheader sx={{ lineHeight: "32px" }}>Brands</ListSubheader>
          <MenuItem selected={activeBrand === ""} onClick={() => handleBrandSelect("")}>
            All brands
          </MenuItem>
          {brands.map((brand) => (
            <MenuItem
              key={brand.category_id}
              selected={activeBrand === brand.category_name}
              onClick={() => handleBrandSelect(brand.category_name)}
            >
              {brand.category_name}
            </MenuItem>
          ))}

          <Divider />
          {isAuthenticated && <MenuItem onClick={handleLogout}>Logout</MenuItem>}
          {!isAuthenticated && (
            <MenuItem component={RouterLink} to="/login" onClick={closeMenu}>
              Login
            </MenuItem>
          )}
          {!isAuthenticated && (
            <MenuItem component={RouterLink} to="/register" onClick={closeMenu}>
              Register
            </MenuItem>
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  );
}