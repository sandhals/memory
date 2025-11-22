const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Enable CORS for the React app
app.use(cors());
app.use(express.json());

// Ensure the data directory exists
const dataDir = path.join(__dirname, 'timeline-data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Endpoint to save the timeline markdown file
app.post('/api/save-timeline', (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'No content provided' });
    }

    const filePath = path.join(dataDir, 'life-timeline.md');
    fs.writeFileSync(filePath, content, 'utf8');

    res.json({
      success: true,
      message: 'Timeline saved successfully',
      path: filePath
    });
  } catch (error) {
    console.error('Error saving timeline:', error);
    res.status(500).json({ error: 'Failed to save timeline' });
  }
});

// Endpoint to read the timeline file
app.get('/api/load-timeline', (req, res) => {
  try {
    const filePath = path.join(dataDir, 'life-timeline.md');

    if (!fs.existsSync(filePath)) {
      return res.json({ exists: false, content: null });
    }

    const content = fs.readFileSync(filePath, 'utf8');
    res.json({ exists: true, content });
  } catch (error) {
    console.error('Error loading timeline:', error);
    res.status(500).json({ error: 'Failed to load timeline' });
  }
});

app.listen(PORT, () => {
  console.log(`Timeline server running on http://localhost:${PORT}`);
  console.log(`Timeline files stored in: ${dataDir}`);
});
