import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import { deleteReview, getReviews, saveReview } from "../api/reviewApi";
import { useAuth } from "../context/useAuth";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const getMessage = (err, fallback) => {
  const errors = err.response?.data?.errors;
  if (errors) return Object.values(errors).flat().join(" ");
  return err.response?.data?.message || fallback;
};

export default function ProductReviews({ productId }) {
  const { user, isAdmin, isAuthenticated } = useAuth();
  const location = useLocation();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 0, count: 0 });
  const [canReview, setCanReview] = useState(false);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [ratingDraft, setRatingDraft] = useState(null);
  const [commentDraft, setCommentDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ text: "", severity: "success" });

  useEffect(() => {
    let active = true;

    async function fetchReviews() {
      try {
        const body = await getReviews(productId);
        if (active) {
          setReviews(Array.isArray(body.data) ? body.data : []);
          setSummary(body.summary ?? { average: 0, count: 0 });
          setCanReview(Boolean(body.can_review));
          setMyReview(body.my_review ?? null);
          setLoadError("");
        }
      } catch (err) {
        if (active && err.response?.status !== 401) {
          setLoadError("Unable to load reviews. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchReviews();
    return () => {
      active = false;
    };
  }, [productId, reloadKey, isAuthenticated]);

  const reload = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  };

  const ratingValue = ratingDraft ?? myReview?.rating ?? 0;
  const commentValue = commentDraft ?? myReview?.comment ?? "";

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (ratingValue < 1) {
      setAlert({ text: "Please choose a star rating.", severity: "error" });
      return;
    }

    setSaving(true);
    setAlert({ text: "", severity: "success" });
    try {
      await saveReview(productId, {
        rating: ratingValue,
        comment: commentValue.trim(),
      });
      setRatingDraft(null);
      setCommentDraft(null);
      setAlert({
        text: myReview ? "Review updated." : "Thank you for your review!",
        severity: "success",
      });
      reload();
    } catch (err) {
      setAlert({
        text: getMessage(err, "Unable to save your review. Please try again."),
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (review) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReview(review.review_id);
      setRatingDraft(null);
      setCommentDraft(null);
      setAlert({ text: "Review deleted.", severity: "success" });
      reload();
    } catch (err) {
      setAlert({
        text: getMessage(err, "Unable to delete the review. Please try again."),
        severity: "error",
      });
    }
  };

  return (
    <Box sx={{ mt: 5 }}>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>
        Ratings & Reviews
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <Rating value={summary.average} precision={0.1} readOnly />
        <Typography variant="body2" color="text.secondary">
          {summary.count > 0
            ? `${summary.average.toFixed(1)} out of 5 (${summary.count} review${summary.count === 1 ? "" : "s"})`
            : "No reviews yet"}
        </Typography>
      </Box>

      {alert.text && (
        <Alert severity={alert.severity} sx={{ mb: 2 }}>
          {alert.text}
        </Alert>
      )}

      {isAuthenticated && !isAdmin && canReview && (
        <Paper
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{ p: 2, mb: 3, display: "flex", flexDirection: "column", gap: 1.5 }}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            {myReview ? "Edit your review" : "Write a review"}
          </Typography>
          <Rating
            value={ratingValue}
            onChange={(_, value) => setRatingDraft(value ?? 0)}
          />
          <TextField
            label="Your comment (optional)"
            value={commentValue}
            onChange={(e) => setCommentDraft(e.target.value)}
            multiline
            minRows={3}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            fullWidth
          />
          <Box>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving..." : myReview ? "Update review" : "Submit review"}
            </Button>
          </Box>
        </Paper>
      )}

      {!isAuthenticated && (
        <Alert
          severity="info"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              component={RouterLink}
              to="/login"
              state={{ from: location }}
            >
              Log in
            </Button>
          }
        >
          Log in and buy this product to leave a review.
        </Alert>
      )}

      {isAuthenticated && !isAdmin && !canReview && !loading && !loadError && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Only customers who bought this product can leave a review.
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", my: 3 }}>
          <CircularProgress size={28} />
        </Box>
      )}

      {loadError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reload}>
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      {!loading && !loadError && reviews.length > 0 && (
        <Box>
          {reviews.map((review, index) => {
            const canDelete = isAdmin || (isAuthenticated && review.user_id === user?.user_id);
            return (
              <Box key={review.review_id}>
                {index > 0 && <Divider sx={{ my: 2 }} />}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {review.reviewer}
                    </Typography>
                    <Rating value={review.rating} size="small" readOnly />
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      {formatDate(review.created_at)}
                    </Typography>
                    {review.comment && (
                      <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: "pre-wrap" }}>
                        {review.comment}
                      </Typography>
                    )}
                  </Box>
                  {canDelete && (
                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleDelete(review)}
                    >
                      Delete
                    </Button>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}