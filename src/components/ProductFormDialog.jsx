import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import api from "../api/axios";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_IMAGES = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const emptyForm = {
  name: "",
  price: "",
  stock: "",
  category_id: "",
  description: "",
};

const getInitialForm = (product) =>
  product
    ? {
        name: product.name ?? "",
        price: String(product.price ?? ""),
        stock: String(product.stock ?? ""),
        category_id: String(product.category_id ?? ""),
        description: product.description ?? "",
      }
    : emptyForm;

function ImageTile({ src, isCover, onRemove }) {
  return (
    <Box
      sx={{
        position: "relative",
        width: 84,
        height: 84,
        borderRadius: 2,
        overflow: "hidden",
        backgroundColor: "#e2e8f0",
        border: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        component="img"
        src={src}
        alt="Product"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
      {isCover && (
        <Typography
          variant="caption"
          sx={{
            position: "absolute",
            left: 0,
            bottom: 0,
            px: 0.75,
            backgroundColor: "rgba(0,0,0,0.7)",
            color: "#fff",
            fontWeight: "bold",
            borderTopRightRadius: 6,
          }}
        >
          Cover
        </Typography>
      )}
      <IconButton
        size="small"
        aria-label="Remove image"
        onClick={onRemove}
        sx={{
          position: "absolute",
          top: 2,
          right: 2,
          p: 0.25,
          backgroundColor: "rgba(255,255,255,0.9)",
          "&:hover": { backgroundColor: "#fff" },
        }}
      >
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>
  );
}

function ProductForm({ product, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialForm(product));
  const [existingImages, setExistingImages] = useState(() =>
    Array.isArray(product?.images) ? product.images : []
  );
  const [removedIds, setRemovedIds] = useState([]);
  const [legacyImage, setLegacyImage] = useState(() => {
    const hasGallery = Array.isArray(product?.images) && product.images.length > 0;
    return product && !hasGallery && product.image ? product.image : "";
  });
  const [newFiles, setNewFiles] = useState([]);
  const [newUrls, setNewUrls] = useState([]);
  const [urlInput, setUrlInput] = useState("");
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const previewsRef = useRef([]);
  const idRef = useRef(0);

  useEffect(() => {
    let active = true;
    api
      .get("/categories")
      .then((response) => {
        const data = response.data?.data ?? response.data;
        if (active) setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const previews = previewsRef;
    return () => {
      previews.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const totalImages =
    (legacyImage ? 1 : 0) +
    existingImages.length +
    newFiles.length +
    newUrls.length;

  const setImageError = (message) =>
    setErrors((current) => ({ ...current, image: message }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const handleAddUrl = () => {
    const value = urlInput.trim();
    if (!value) return;

    if (!/^https?:\/\/\S+$/i.test(value)) {
      setImageError("Enter a valid link that starts with http:// or https://");
      return;
    }
    if (totalImages >= MAX_IMAGES) {
      setImageError(`A product can have up to ${MAX_IMAGES} images.`);
      return;
    }
    const alreadyAdded =
      newUrls.includes(value) ||
      existingImages.some((item) => item.url === value) ||
      legacyImage === value;
    if (alreadyAdded) {
      setImageError("That link is already added.");
      return;
    }

    setNewUrls((current) => [...current, value]);
    setUrlInput("");
    setImageError("");
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const slots = MAX_IMAGES - totalImages;
    const accepted = [];
    let message = "";

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        message = "Use JPG, PNG or WEBP images only.";
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        message = "Each image must be 2 MB or smaller.";
        continue;
      }
      if (accepted.length >= slots) {
        message = `A product can have up to ${MAX_IMAGES} images.`;
        break;
      }
      const preview = URL.createObjectURL(file);
      previewsRef.current.push(preview);
      idRef.current += 1;
      accepted.push({ id: idRef.current, file, preview });
    }

    setImageError(message);
    if (accepted.length > 0) setNewFiles((current) => [...current, ...accepted]);
  };

  const removeNewFile = (id) => {
    setNewFiles((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((item) => item.id !== id);
    });
    setImageError("");
  };

  const removeNewUrl = (value) => {
    setNewUrls((current) => current.filter((item) => item !== value));
    setImageError("");
  };

  const removeExistingImage = (imageId) => {
    setExistingImages((current) => current.filter((item) => item.image_id !== imageId));
    setRemovedIds((current) => [...current, imageId]);
    setImageError("");
  };

  const removeLegacyImage = () => {
    setLegacyImage("");
    setImageError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim()) nextErrors.name = "Product name is required.";
    if (form.price === "" || !Number.isFinite(price) || price < 0) {
      nextErrors.price = "Enter a valid price of zero or more.";
    }
    if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
      nextErrors.stock = "Enter a whole number of zero or more.";
    }
    if (!form.category_id) nextErrors.category_id = "Select a category.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = new FormData();
    body.append("category_id", String(Number(form.category_id)));
    body.append("name", form.name.trim());
    body.append("description", form.description.trim());
    body.append("price", String(price));
    body.append("stock", String(stock));
    newFiles.forEach((item) => body.append("images[]", item.file));
    newUrls.forEach((value) => body.append("image_urls[]", value));
    removedIds.forEach((id) => body.append("remove_image_ids[]", String(id)));
    if (product?.image && !product?.images?.length && !legacyImage) {
      body.append("image_url", "");
    }

    setSaving(true);
    setSubmitError("");
    const errorMessage = await onSave(body);
    if (errorMessage) {
      setSubmitError(errorMessage);
      setSaving(false);
    }
  };

  const tiles = [];
  if (legacyImage) {
    tiles.push({ key: "legacy", src: legacyImage, onRemove: removeLegacyImage });
  }
  existingImages.forEach((item) => {
    tiles.push({
      key: `existing-${item.image_id}`,
      src: item.url,
      onRemove: () => removeExistingImage(item.image_id),
    });
  });
  newFiles.forEach((item) => {
    tiles.push({
      key: `file-${item.id}`,
      src: item.preview,
      onRemove: () => removeNewFile(item.id),
    });
  });
  newUrls.forEach((value) => {
    tiles.push({
      key: `url-${value}`,
      src: value,
      onRemove: () => removeNewUrl(value),
    });
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogTitle>{product ? "Edit Product" : "Add Product"}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
        {submitError && <Alert severity="error">{submitError}</Alert>}
        <TextField
          label="Product Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={Boolean(errors.name)}
          helperText={errors.name}
          fullWidth
          required
          autoFocus
        />
        <TextField
          label="Price (PHP)"
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          error={Boolean(errors.price)}
          helperText={errors.price}
          slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
          fullWidth
          required
        />
        <TextField
          label="Stock"
          name="stock"
          type="number"
          value={form.stock}
          onChange={handleChange}
          error={Boolean(errors.stock)}
          helperText={errors.stock}
          slotProps={{ htmlInput: { min: 0, step: 1 } }}
          fullWidth
          required
        />
        <TextField
          select
          label="Category"
          name="category_id"
          value={categories.length ? form.category_id : ""}
          onChange={handleChange}
          error={Boolean(errors.category_id)}
          helperText={errors.category_id}
          fullWidth
          required
        >
          {categories.map((category) => (
            <MenuItem key={category.category_id} value={String(category.category_id)}>
              {category.category_name}
            </MenuItem>
          ))}
        </TextField>

        <Box sx={{ display: "grid", gap: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="subtitle2" fontWeight="bold">
              Product images
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {totalImages} of {MAX_IMAGES}
            </Typography>
          </Box>

          {tiles.length > 0 && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {tiles.map((tile, index) => (
                <ImageTile
                  key={tile.key}
                  src={tile.src}
                  isCover={index === 0}
                  onRemove={tile.onRemove}
                />
              ))}
            </Box>
          )}

          <Box sx={{ display: "flex", gap: 1 }}>
            <TextField
              label="Image URL"
              placeholder="https://example.com/photo.jpg"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setImageError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              size="small"
              fullWidth
              disabled={totalImages >= MAX_IMAGES}
            />
            <Button
              variant="contained"
              onClick={handleAddUrl}
              disabled={totalImages >= MAX_IMAGES || !urlInput.trim()}
              sx={{ flexShrink: 0 }}
            >
              Add
            </Button>
          </Box>

          <Box>
            <Button
              component="label"
              variant="outlined"
              size="small"
              disabled={totalImages >= MAX_IMAGES}
            >
              Or upload files
              <input
                type="file"
                hidden
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFilesChange}
              />
            </Button>
          </Box>

          {errors.image && (
            <Typography variant="caption" color="error">
              {errors.image}
            </Typography>
          )}
          <Typography variant="caption" color="text.secondary">
            Add up to {MAX_IMAGES} images by link or upload (JPG, PNG or WEBP, 2 MB each). The first
            image is the cover shown in the catalog.
          </Typography>
        </Box>

        <TextField
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          multiline
          minRows={3}
          fullWidth
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? "Saving..." : product ? "Save Changes" : "Add Product"}
        </Button>
      </DialogActions>
    </form>
  );
}

export default function ProductFormDialog({ open, product, onClose, onSave }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <ProductForm product={product} onClose={onClose} onSave={onSave} />
    </Dialog>
  );
}