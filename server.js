
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "youtube-proxy"
  });
});

// YouTube search
app.get("/api/search", async (req, res) => {
  const query = req.query.q;

  if (!query || !query.trim()) {
    return res.status(400).json({
      error: "Search query is required"
    });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "YouTube API key is not configured"
    });
  }

  try {
    const url = new URL(
      "https://www.googleapis.com/youtube/v3/search"
    );

    url.search = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: "10",
      key: apiKey
    }).toString();

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("YouTube API request failed");
    }

    const data = await response.json();

    res.json({
      results: data.items.map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.medium.url
      }))
    });

  } catch (error) {
    console.error("Search error:", error.message);

    res.status(502).json({
      error: "Could not retrieve YouTube results"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
