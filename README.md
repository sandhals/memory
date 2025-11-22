# Life Timeline - Autobiographer

A React-based life timeline and biography application that helps you organize and document your life story through chapters and memories.

## Features

- **Timeline Visualization**: Horizontal timeline from your birthday to present with colored chapter bars
- **Chapter Management**: Create, edit, and delete life chapters with custom names, dates, and colors
- **Memory System**: Add detailed memories within each chapter on a vertical timeline
- **Automatic Data Persistence**:
  - Browser localStorage for instant access
  - Auto-saved markdown file in the `timeline-data` folder
- **Import/Export**: Markdown files with YAML frontmatter for portability
- **Smart Navigation**: Seamless navigation between chapters with context-aware controls

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

### Option 1: React App Only (localStorage only)
```bash
npm start
```
This runs only the React app. Your data will be saved to browser localStorage but not to a file.

### Option 2: With File Auto-Save (Recommended for local use)
```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the React app
npm start
```

Or run both together (requires installing concurrently):
```bash
npm install -g concurrently
npm run dev
```

## How It Works

### Data Storage

**Browser localStorage**: Your timeline data is automatically saved to your browser's localStorage whenever you make changes. This allows instant loading when you return to the app.

**File Storage** (when server is running):
- A `timeline-data` folder is automatically created in the application directory
- Your timeline is auto-saved to `timeline-data/life-timeline.md` whenever you make changes
- This markdown file contains your complete timeline and can be:
  - Backed up manually
  - Shared with others
  - Imported on another device
  - Edited in any text editor

### Import/Export

**Export**: Click the "Export" button to manually download your timeline as a markdown file.

**Import**:
- On first launch, choose "Import Existing Timeline" to load a previously exported file
- After setup, use the "Import" button to load a timeline file
- Imported files must be in the correct format (exported from this application)

## File Format

The application uses markdown files with YAML frontmatter:

```markdown
---
birthday: YYYY-MM-DD
---

# Life Timeline

## Chapter Name
- **Color**: #HEXCODE
- **Start Date**: YYYY-MM-DD
- **End Date**: YYYY-MM-DD or Present
- **Ongoing**: true/false

### Memories

#### Memory Title
- **Date**: YYYY-MM-DD

Memory details here...

---
```

## Project Structure

```
memory/
├── src/
│   ├── App.jsx              # Main application component
│   ├── ChapterView.jsx      # Individual chapter view
│   ├── DraggableDateInput.jsx  # Custom date input component
│   └── index.js             # React entry point
├── public/
│   └── index.html
├── server.js                # Express server for file storage
├── timeline-data/           # Auto-created folder for timeline files
│   └── life-timeline.md     # Your auto-saved timeline
└── package.json
```

## Technical Details

- **Frontend**: React 18 with hooks (useState, useEffect)
- **Backend**: Express.js for file system operations
- **Storage**: localStorage + filesystem
- **File Format**: Markdown with YAML frontmatter

## Notes

- The backend server runs on `http://localhost:3001`
- The React app runs on `http://localhost:3000`
- If the server is not running, the app will continue to work using only localStorage
- Your data is safe in both localStorage and the file system (when server is running)
