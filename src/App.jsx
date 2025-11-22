import React, { useState, useEffect } from 'react';
import ChapterView from './ChapterView';
import { MoonIcon, SunIcon } from './Icons';
import './App.css';

export default function App() {
  // Pleasant color palette for chapters
  const pleasantColors = [
    '#DAB6FC', '#B6E2FC', '#FFC9B6', '#B6FCD4', '#FFE5B6',
    '#FFB6D9', '#C9B6FF', '#B6F5FF', '#FFD4B6', '#D4FFB6',
    '#FFB6C1', '#B6D4FF', '#FFFAB6', '#E5B6FF', '#B6FFF0'
  ];

  const getNextColor = () => {
    const usedColors = lifeChapters.map(ch => ch.color);
    const availableColors = pleasantColors.filter(c => !usedColors.includes(c));
    return availableColors.length > 0 ? availableColors[0] : pleasantColors[Math.floor(Math.random() * pleasantColors.length)];
  };

  const [birthday, setBirthday] = useState(null);
  const [lifeChapters, setLifeChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [hoveredChapter, setHoveredChapter] = useState(null);
  const [events, setEvents] = useState([]);
  const [memories, setMemories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showBirthdayModal, setShowBirthdayModal] = useState(true);
  const [showFirstChapterModal, setShowFirstChapterModal] = useState(false);
  const [birthdayInput, setBirthdayInput] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [newChapter, setNewChapter] = useState({
    name: '', color: '#cccccc', startDate: '', endDate: '', ongoing: false
  });

  // Load data from localStorage on mount
  useEffect(() => {
    const savedBirthday = localStorage.getItem('lifeTimeline_birthday');
    const savedChapters = localStorage.getItem('lifeTimeline_chapters');
    const savedDarkMode = localStorage.getItem('lifeTimeline_darkMode');

    if (savedBirthday) {
      setBirthday(savedBirthday);
      setBirthdayInput(savedBirthday);
      setShowBirthdayModal(false);
    }

    if (savedChapters) {
      try {
        const chapters = JSON.parse(savedChapters);
        setLifeChapters(chapters);
      } catch (e) {
        console.error('Failed to parse saved chapters:', e);
      }
    }

    if (savedDarkMode === 'true') {
      setDarkMode(true);
    }
  }, []);

  // Save data to localStorage whenever birthday or chapters change
  useEffect(() => {
    if (birthday) {
      localStorage.setItem('lifeTimeline_birthday', birthday);
    }
  }, [birthday]);

  useEffect(() => {
    if (lifeChapters.length > 0) {
      localStorage.setItem('lifeTimeline_chapters', JSON.stringify(lifeChapters));
    }
  }, [lifeChapters]);

  useEffect(() => {
    localStorage.setItem('lifeTimeline_darkMode', darkMode.toString());
  }, [darkMode]);

  // Generate markdown content
  const generateMarkdown = () => {
    if (!birthday) return '';

    let markdown = `---\nbirthday: ${birthday}\n---\n\n# Life Timeline\n\n`;

    const sortedChapters = [...lifeChapters].sort((a, b) =>
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    sortedChapters.forEach(chapter => {
      markdown += `## ${chapter.name}\n`;
      markdown += `- **Color**: ${chapter.color}\n`;
      markdown += `- **Start Date**: ${chapter.startDate}\n`;
      markdown += `- **End Date**: ${chapter.ongoing ? 'Present' : chapter.endDate}\n\n`;

      // Add memories/entries
      if (chapter.entries && chapter.entries.length > 0) {
        markdown += `### Memories\n\n`;
        chapter.entries.forEach(entry => {
          markdown += `#### ${entry.title}\n`;
          markdown += `- **Date**: ${entry.date}\n`;
          if (entry.fuzzy && entry.fuzzy.certainty !== 'exact') {
            markdown += `- **Certainty**: ${entry.fuzzy.certainty}`;
            if (entry.fuzzy.season) {
              markdown += ` (${entry.fuzzy.season})`;
            }
            if (entry.fuzzy.year) {
              markdown += ` (${entry.fuzzy.year})`;
            }
            markdown += `\n`;
          }
          if (entry.body) {
            markdown += `\n${entry.body}\n`;
          }
          markdown += `\n`;
        });
      }

      markdown += `---\n\n`;
    });

    return markdown;
  };

  // Auto-save to server file
  const saveToServer = async () => {
    const markdown = generateMarkdown();
    if (!markdown) return;

    try {
      const response = await fetch('http://localhost:3001/api/save-timeline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: markdown }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Timeline auto-saved to:', data.path);
      }
    } catch (error) {
      // Silently fail if server is not running
      console.log('Server not available for auto-save');
    }
  };

  // Auto-save to server whenever data changes
  useEffect(() => {
    if (birthday && lifeChapters.length > 0) {
      saveToServer();
    }
  }, [birthday, lifeChapters]);

  // Export to Markdown (manual download)
  const exportToMarkdown = () => {
    const markdown = generateMarkdown();
    if (!markdown) return;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'life-timeline.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import from Markdown
  const importFromMarkdown = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;

      // Validate file format
      const frontmatterMatch = content.match(/^---\s*\nbirthday:\s*(\S+)\s*\n---/);
      if (!frontmatterMatch) {
        alert('Invalid file format: This file does not appear to be a valid Life Timeline markdown file. Please ensure the file was exported from this application.');
        return;
      }

      // Parse frontmatter for birthday
      const birthdayDate = frontmatterMatch[1];
      setBirthday(birthdayDate);
      setBirthdayInput(birthdayDate);
      setShowBirthdayModal(false);

      // Parse chapters and their memories
      const chapters = [];
      const chapterSections = content.split(/\n---\n\n/).filter(section => section.trim());

      chapterSections.forEach(section => {
        // Parse chapter metadata
        const nameMatch = section.match(/## (.+)/);
        const colorMatch = section.match(/- \*\*Color\*\*: (#[0-9A-Fa-f]{6})/);
        const startDateMatch = section.match(/- \*\*Start Date\*\*: (\S+)/);
        const endDateMatch = section.match(/- \*\*End Date\*\*: (\S+)/);

        if (nameMatch && colorMatch && startDateMatch && endDateMatch) {
          const endDateValue = endDateMatch[1];
          const isOngoing = endDateValue === 'Present';

          const chapter = {
            id: Date.now() + chapters.length,
            name: nameMatch[1],
            color: colorMatch[1],
            startDate: startDateMatch[1],
            endDate: isOngoing ? new Date().toISOString().split('T')[0] : endDateValue,
            ongoing: isOngoing,
            entries: []
          };

          // Parse memories if they exist
          const memoriesMatch = section.match(/### Memories\n\n([\s\S]+)/);
          if (memoriesMatch) {
            const memoriesContent = memoriesMatch[1];
            const memoryRegex = /#### (.+?)\n- \*\*Date\*\*: (\S+)\n(?:- \*\*Certainty\*\*: ([\w-]+)(?: \(([^)]+)\))?(?: \(([^)]+)\))?\n)?(?:\n([\s\S]+?)(?=\n####|\n*$))?/g;
            let memoryMatch;

            while ((memoryMatch = memoryRegex.exec(memoriesContent)) !== null) {
              const entry = {
                title: memoryMatch[1],
                date: memoryMatch[2],
                body: memoryMatch[6] ? memoryMatch[6].trim() : '',
                type: 'memory'
              };

              // Add fuzzy metadata if present
              if (memoryMatch[3]) {
                const certainty = memoryMatch[3];
                const param1 = memoryMatch[4] || null;
                const param2 = memoryMatch[5] || null;

                entry.fuzzy = {
                  certainty: certainty,
                  season: null,
                  year: null
                };

                // Parse season and year based on certainty type
                if (certainty === 'year-season' || certainty === 'season') {
                  entry.fuzzy.season = param1;
                  if (param2) entry.fuzzy.year = param2;
                } else if (certainty === 'year') {
                  entry.fuzzy.year = param1;
                }
              }

              chapter.entries.push(entry);
            }
          }

          chapters.push(chapter);
        }
      });

      if (chapters.length > 0) {
        setLifeChapters(chapters);
        setShowFirstChapterModal(false);
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      importFromMarkdown(file);
    }
  };

  const handleBirthdaySubmit = () => {
    if (!birthdayInput) return;
    setBirthday(birthdayInput);
    setShowBirthdayModal(false);
    setShowFirstChapterModal(true);
    // Set default dates for first chapter
    const today = new Date().toISOString().split('T')[0];
    setNewChapter({
      name: '',
      color: getNextColor(),
      startDate: birthdayInput,
      endDate: today,
      ongoing: false
    });
  };

  const handleFirstChapterSubmit = () => {
    if (!newChapter.name || !newChapter.startDate || (!newChapter.ongoing && !newChapter.endDate)) return;
    const id = Date.now();
    const chapter = { ...newChapter, id, entries: [] };
    setLifeChapters([...lifeChapters, chapter]);
    setNewChapter({ name: '', color: getNextColor(), startDate: '', endDate: '', ongoing: false });
    setShowFirstChapterModal(false);
  };

  const openNewChapterModal = () => {
    setNewChapter({
      name: '',
      color: getNextColor(),
      startDate: '',
      endDate: '',
      ongoing: false
    });
    setShowModal(true);
  };

  const handleAddChapter = () => {
    const id = Date.now();
    const chapter = { ...newChapter, id, entries: [] };
    setLifeChapters([...lifeChapters, chapter]);
    setNewChapter({ name: '', color: getNextColor(), startDate: '', endDate: '', ongoing: false });
    setShowModal(false);
  };

  const handleGapClick = (gapStart, gapEnd) => {
    const startDate = new Date(gapStart).toISOString().split('T')[0];
    const endDate = new Date(gapEnd).toISOString().split('T')[0];
    setNewChapter({
      name: '',
      color: getNextColor(),
      startDate: startDate,
      endDate: endDate,
      ongoing: false
    });
    setShowModal(true);
  };

  const [hoveredGap, setHoveredGap] = useState(null);
  const [overlapWarning, setOverlapWarning] = useState(null);

  const checkOverlap = (newStart, newEnd, excludeId = null) => {
    const newStartTime = new Date(newStart).getTime();
    const newEndTime = new Date(newEnd).getTime();

    return lifeChapters.filter(ch => ch.id !== excludeId).filter(chapter => {
      const chapterStart = new Date(chapter.startDate).getTime();
      const chapterEnd = chapter.ongoing ? new Date().getTime() : new Date(chapter.endDate).getTime();

      // Check if there's any overlap
      return (newStartTime < chapterEnd && newEndTime > chapterStart);
    });
  };

  const handleAddChapterWithOverlapCheck = (isFirstChapter = false, editingChapterId = null) => {
    if (!newChapter.name || !newChapter.startDate || (!newChapter.ongoing && !newChapter.endDate)) return;

    const endDate = newChapter.ongoing ? new Date().toISOString().split('T')[0] : newChapter.endDate;
    const overlappingChapters = checkOverlap(newChapter.startDate, endDate, editingChapterId);

    if (overlappingChapters.length > 0) {
      // Calculate suggested adjusted dates
      const sortedOverlapping = [...overlappingChapters].sort((a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

      const firstOverlap = sortedOverlapping[0];
      const lastOverlap = sortedOverlapping[sortedOverlapping.length - 1];

      // Calculate one day before first overlap and one day after last overlap
      const adjustedStart = new Date(new Date(firstOverlap.startDate).getTime() - 86400000).toISOString().split('T')[0];
      const adjustedEnd = lastOverlap.ongoing
        ? null
        : new Date(new Date(lastOverlap.endDate).getTime() + 86400000).toISOString().split('T')[0];

      setOverlapWarning({
        newChapter: { ...newChapter },
        overlappingChapters: overlappingChapters,
        isFirstChapter: isFirstChapter,
        editingChapterId: editingChapterId,
        adjustedStart: adjustedStart,
        adjustedEnd: adjustedEnd
      });
      return;
    }

    if (isFirstChapter) {
      handleFirstChapterSubmit();
    } else {
      handleAddChapter();
    }
  };

  const handleOverrideChapters = () => {
    if (!overlapWarning) return;

    // Remove overlapping chapters
    const newChapterList = lifeChapters.filter(ch =>
      !overlapWarning.overlappingChapters.find(oc => oc.id === ch.id)
    );

    // If this is an edit, update the existing chapter
    if (overlapWarning.isEdit) {
      const updatedList = newChapterList.map(ch =>
        ch.id === overlapWarning.newChapter.id ? overlapWarning.newChapter : ch
      );
      // If the chapter wasn't in the list (all were removed), add it
      if (!updatedList.find(ch => ch.id === overlapWarning.newChapter.id)) {
        updatedList.push(overlapWarning.newChapter);
      }
      setLifeChapters(updatedList);
      setSelectedChapter(overlapWarning.newChapter);
      setOverlapWarning(null);
      return;
    }

    // Add new chapter
    const id = Date.now();
    const chapter = { ...overlapWarning.newChapter, id, entries: [] };
    setLifeChapters([...newChapterList, chapter]);

    setNewChapter({ name: '', color: getNextColor(), startDate: '', endDate: '', ongoing: false });
    setShowModal(false);
    setShowFirstChapterModal(false);
    setOverlapWarning(null);
  };

  const handleAdjustDates = (adjustType) => {
    if (!overlapWarning) return;

    const adjusted = { ...overlapWarning.newChapter };

    if (adjustType === 'start') {
      // Adjust end date to one day before the first overlapping chapter
      adjusted.endDate = overlapWarning.adjustedStart;
      adjusted.ongoing = false;
    } else if (adjustType === 'end') {
      // Adjust start date to one day after the last overlapping chapter
      adjusted.startDate = overlapWarning.adjustedEnd;
    }

    // If this is an edit, update the chapter directly
    if (overlapWarning.isEdit) {
      setLifeChapters((prev) => prev.map(ch => ch.id === adjusted.id ? adjusted : ch));
      setSelectedChapter(adjusted);
      setOverlapWarning(null);
      return;
    }

    setNewChapter(adjusted);
    setOverlapWarning(null);

    // Proceed with the creation
    if (overlapWarning.isFirstChapter) {
      handleFirstChapterSubmit();
    } else {
      handleAddChapter();
    }
  };

  const renderTimeline = () => {
    if (!birthday) return null;
    const timelineStart = new Date(birthday);
    const timelineEnd = new Date();
    const totalSpan = timelineEnd.getTime() - timelineStart.getTime();

    // Sort chapters by start date
    const sortedChapters = [...lifeChapters].sort((a, b) =>
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    // Calculate gaps
    const gaps = [];
    let previousEnd = timelineStart.getTime();

    sortedChapters.forEach((chapter) => {
      const chapterStart = new Date(chapter.startDate).getTime();
      if (chapterStart > previousEnd) {
        gaps.push({ start: previousEnd, end: chapterStart });
      }
      const chapterEnd = chapter.ongoing ? timelineEnd.getTime() : new Date(chapter.endDate).getTime();
      previousEnd = Math.max(previousEnd, chapterEnd);
    });

    // Add final gap if there's space after the last chapter
    if (previousEnd < timelineEnd.getTime()) {
      gaps.push({ start: previousEnd, end: timelineEnd.getTime() });
    }

    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: 1024, height: '120px', paddingTop: '80px', paddingBottom: '80px' }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', backgroundColor: '#111', transform: 'translateY(-50%)' }}></div>

        {/* Render clickable gaps */}
        {gaps.map((gap, index) => {
          const left = ((gap.start - timelineStart.getTime()) / totalSpan) * 100;
          const width = ((gap.end - gap.start) / totalSpan) * 100;
          const isHovered = hoveredGap === index;
          return (
            <div
              key={`gap-${index}`}
              onClick={() => handleGapClick(gap.start, gap.end)}
              onMouseEnter={() => setHoveredGap(index)}
              onMouseLeave={() => setHoveredGap(null)}
              style={{
                position: 'absolute',
                top: '50%',
                left: `${left}%`,
                width: `${width}%`,
                height: '20px',
                transform: 'translateY(-50%)',
                cursor: 'pointer'
              }}
            >
              <div style={{
                width: '100%',
                height: '100%',
                backgroundColor: '#007bff',
                borderRadius: '2px',
                opacity: isHovered ? 0.15 : 0,
                transition: 'opacity 0.2s'
              }}></div>
              <div
                style={{
                  position: 'absolute',
                  top: '-40px',
                  left: '50%',
                  transform: isHovered ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(10px)',
                  backgroundColor: '#fff',
                  color: '#111',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  border: '1px solid #ccc',
                  boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
                  opacity: isHovered ? 1 : 0,
                  transition: 'opacity 0.3s ease, transform 0.3s ease',
                  pointerEvents: 'none'
                }}
              >
                Add a Life Chapter
              </div>
            </div>
          );
        })}

        {sortedChapters.map((chapter) => {
          const start = new Date(chapter.startDate);
          const end = chapter.ongoing ? timelineEnd : new Date(chapter.endDate);
          const left = ((start.getTime() - timelineStart.getTime()) / totalSpan) * 100;
          const width = ((end.getTime() - start.getTime()) / totalSpan) * 100;
          const isHovered = hoveredChapter && hoveredChapter.id === chapter.id;
          return (
            <div
              key={chapter.id}
              onClick={() => setSelectedChapter(chapter)}
              onMouseEnter={() => setHoveredChapter(chapter)}
              onMouseLeave={() => setHoveredChapter(null)}
              style={{
                position: 'absolute',
                top: '50%',
                left: `${left}%`,
                width: `${width}%`,
                height: isHovered ? '4px' : '2px',
                backgroundColor: chapter.color,
                transform: 'translateY(-50%)',
                cursor: 'pointer',
                transition: 'height 0.2s ease-in-out'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-20px',
                  left: 0,
                  right: 0,
                  height: '40px',
                  cursor: 'pointer'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '-40px',
                  left: '50%',
                  transform: isHovered ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(10px)',
                  backgroundColor: '#fff',
                  color: '#111',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  border: '1px solid #ccc',
                  boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
                  opacity: isHovered ? 1 : 0,
                  transition: 'opacity 0.3s ease, transform 0.3s ease',
                  pointerEvents: 'none'
                }}
              >
                {chapter.name}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={darkMode ? 'app-container dark-mode' : 'app-container'}>
      {/* Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="dark-mode-toggle"
        title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {darkMode ? <SunIcon size={20} color="#ffd700" /> : <MoonIcon size={20} color="#333" />}
      </button>

      {selectedChapter ? (
        <ChapterView
          chapter={selectedChapter}
          allChapters={lifeChapters}
          birthday={birthday}
          darkMode={darkMode}
          onBackToMain={() => setSelectedChapter(null)}
          onNavigateChapter={(chapter) => setSelectedChapter(chapter)}
          onUpdateChapter={(updated) => {
            // Check for overlaps when editing chapter dates
            const endDate = updated.ongoing ? new Date().toISOString().split('T')[0] : updated.endDate;
            const overlappingChapters = checkOverlap(updated.startDate, endDate, updated.id);

            if (overlappingChapters.length > 0) {
              // Calculate suggested adjusted dates
              const sortedOverlapping = [...overlappingChapters].sort((a, b) =>
                new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
              );

              const firstOverlap = sortedOverlapping[0];
              const lastOverlap = sortedOverlapping[sortedOverlapping.length - 1];

              const adjustedStart = new Date(new Date(firstOverlap.startDate).getTime() - 86400000).toISOString().split('T')[0];
              const adjustedEnd = lastOverlap.ongoing
                ? null
                : new Date(new Date(lastOverlap.endDate).getTime() + 86400000).toISOString().split('T')[0];

              setOverlapWarning({
                newChapter: updated,
                overlappingChapters: overlappingChapters,
                isFirstChapter: false,
                editingChapterId: updated.id,
                adjustedStart: adjustedStart,
                adjustedEnd: adjustedEnd,
                isEdit: true
              });
              return;
            }

            setLifeChapters((prev) => prev.map(ch => ch.id === updated.id ? updated : ch));
            setSelectedChapter(updated);
          }}
          onDeleteChapter={(idToDelete) => {
            setLifeChapters((prev) => prev.filter(ch => ch.id !== idToDelete));
            setSelectedChapter(null);
          }}
        />
      ) : (
        <>
          {birthday && (
            <div className="top-actions">
              <input
                type="file"
                accept=".md,.markdown"
                onChange={handleFileUpload}
                className="hidden-input"
                id="markdown-upload"
              />
              <label htmlFor="markdown-upload" className="btn-import">
                Import
              </label>
              <button onClick={exportToMarkdown} className="btn-export">
                Export
              </button>
            </div>
          )}
          <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, padding: '40px 20px' }}>
            {renderTimeline()}
          </main>
          {showModal && renderModal()}
          {showBirthdayModal && renderBirthdayModal()}
          {showFirstChapterModal && renderFirstChapterModal()}
        </>
      )}
      {overlapWarning && renderOverlapWarning()}
    </div>
  );

  function renderBirthdayModal() {
    const today = new Date().toISOString().split('T')[0];

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
        <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', minWidth: '400px', maxWidth: '500px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '12px', color: '#111', textAlign: 'center' }}>Welcome to Autobiographer</h2>
          <p style={{ fontSize: '14px', marginBottom: '24px', color: '#666', textAlign: 'center' }}>Let's start at the beginning. When is your birthday?</p>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>Birthday</label>
            <input
              type="date"
              value={birthdayInput}
              max={today}
              onChange={(e) => setBirthdayInput(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
          </div>

          <button
            onClick={handleBirthdaySubmit}
            disabled={!birthdayInput}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              cursor: birthdayInput ? 'pointer' : 'not-allowed',
              opacity: birthdayInput ? 1 : 0.5,
              border: 'none',
              backgroundColor: '#007bff',
              color: '#fff',
              borderRadius: '4px',
              marginBottom: '16px'
            }}
          >
            Continue
          </button>

          <div style={{ textAlign: 'center', color: '#999', fontSize: '14px', marginBottom: '12px' }}>or</div>

          <input
            type="file"
            accept=".md,.markdown"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            id="birthday-markdown-upload"
          />
          <label
            htmlFor="birthday-markdown-upload"
            style={{
              display: 'block',
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              cursor: 'pointer',
              border: '1px solid #007bff',
              backgroundColor: '#fff',
              color: '#007bff',
              borderRadius: '4px',
              textAlign: 'center',
              boxSizing: 'border-box'
            }}
          >
            Import Existing Timeline
          </label>
        </div>
      </div>
    );
  }

  function renderFirstChapterModal() {
    const birthdayDate = birthday ? new Date(birthday).toISOString().split('T')[0] : '';
    const today = new Date().toISOString().split('T')[0];

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
        <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', minWidth: '400px', maxWidth: '500px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'relative' }}>
          <button onClick={() => setShowFirstChapterModal(false)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888', lineHeight: '1' }}>×</button>
          <h2 style={{ fontSize: '20px', marginBottom: '12px', color: '#111', textAlign: 'center' }}>Create your first Life Chapter</h2>
          <p style={{ fontSize: '14px', marginBottom: '24px', color: '#666', textAlign: 'center' }}>Chapters help you organize different periods of your life</p>

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', marginRight: '12px', flexShrink: 0 }}>
              <input
                type="color"
                value={newChapter.color}
                onChange={(e) => setNewChapter({ ...newChapter, color: e.target.value })}
                style={{ width: '150%', height: '150%', border: 'none', padding: 0, margin: '-25%', cursor: 'pointer', transform: 'scale(1.5)' }}
              />
            </div>
            <input
              placeholder="Chapter name (e.g., 'Early Childhood', 'University')"
              value={newChapter.name}
              onChange={(e) => setNewChapter({ ...newChapter, name: e.target.value })}
              style={{ flex: 1, padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>Start Date</label>
            <input
              type="date"
              value={newChapter.startDate}
              min={birthdayDate}
              max={today}
              onChange={(e) => setNewChapter({ ...newChapter, startDate: e.target.value })}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          {!newChapter.ongoing && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>End Date</label>
              <input
                type="date"
                value={newChapter.endDate}
                min={newChapter.startDate || birthdayDate}
                max={today}
                onChange={(e) => setNewChapter({ ...newChapter, endDate: e.target.value })}
                style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', fontSize: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={newChapter.ongoing}
              onChange={(e) => setNewChapter({ ...newChapter, ongoing: e.target.checked })}
              style={{ marginRight: '8px' }}
            />
            Ongoing
          </label>

          <button
            onClick={() => handleAddChapterWithOverlapCheck(true)}
            disabled={!newChapter.name || !newChapter.startDate || (!newChapter.ongoing && !newChapter.endDate)}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              cursor: (newChapter.name && newChapter.startDate && (newChapter.ongoing || newChapter.endDate)) ? 'pointer' : 'not-allowed',
              opacity: (newChapter.name && newChapter.startDate && (newChapter.ongoing || newChapter.endDate)) ? 1 : 0.5,
              border: 'none',
              backgroundColor: '#007bff',
              color: '#fff',
              borderRadius: '4px'
            }}
          >
            Create Chapter
          </button>
        </div>
      </div>
    );
  }

  function renderOverlapWarning() {
    if (!overlapWarning) return null;

    const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
        <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', minWidth: '400px', maxWidth: '500px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '12px', color: '#d32f2f', textAlign: 'center' }}>Chapter Overlap Detected</h2>
          <p style={{ fontSize: '14px', marginBottom: '16px', color: '#666', textAlign: 'center' }}>
            The chapter "{overlapWarning.newChapter.name}" overlaps with the following existing chapter(s):
          </p>

          <div style={{ marginBottom: '24px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            {overlapWarning.overlappingChapters.map((ch, idx) => (
              <div key={idx} style={{ marginBottom: idx < overlapWarning.overlappingChapters.length - 1 ? '8px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: ch.color, flexShrink: 0 }}></div>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>{ch.name}</span>
                </div>
                <div style={{ fontSize: '12px', color: '#888', marginLeft: '24px' }}>
                  {new Date(ch.startDate).toLocaleDateString()} - {ch.ongoing ? 'Present' : new Date(ch.endDate).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>

          <p style={{ fontSize: '13px', marginBottom: '16px', color: '#666', textAlign: 'center' }}>
            Choose how to resolve this conflict:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setOverlapWarning(null)}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                cursor: 'pointer',
                border: '1px solid #ccc',
                backgroundColor: '#fff',
                color: '#333',
                borderRadius: '4px',
                textAlign: 'left'
              }}
            >
              Cancel
            </button>

            {overlapWarning.adjustedEnd && (
              <button
                onClick={() => handleAdjustDates('end')}
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  border: '1px solid #007bff',
                  backgroundColor: '#fff',
                  color: '#007bff',
                  borderRadius: '4px',
                  textAlign: 'left'
                }}
              >
                Adjust Start to {formatDate(overlapWarning.adjustedEnd)}
              </button>
            )}

            <button
              onClick={() => handleAdjustDates('start')}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                cursor: 'pointer',
                border: '1px solid #007bff',
                backgroundColor: '#fff',
                color: '#007bff',
                borderRadius: '4px',
                textAlign: 'left'
              }}
            >
              Adjust End to {formatDate(overlapWarning.adjustedStart)}
            </button>

            <button
              onClick={handleOverrideChapters}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                cursor: 'pointer',
                border: 'none',
                backgroundColor: '#d32f2f',
                color: '#fff',
                borderRadius: '4px',
                textAlign: 'left'
              }}
            >
              Override & Delete Conflicting Chapters
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderModal() {
    const birthdayDate = birthday ? new Date(birthday).toISOString().split('T')[0] : '';
    const today = new Date().toISOString().split('T')[0];

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
        <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', minWidth: '400px', maxWidth: '500px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'relative' }}>
          <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888', lineHeight: '1' }}>×</button>
          <h2 style={{ fontSize: '20px', marginBottom: '12px', color: '#111', textAlign: 'center' }}>New Life Chapter</h2>
          <p style={{ fontSize: '14px', marginBottom: '24px', color: '#666', textAlign: 'center' }}>Add another chapter to your timeline</p>

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', marginRight: '12px', flexShrink: 0 }}>
              <input
                type="color"
                value={newChapter.color}
                onChange={(e) => setNewChapter({ ...newChapter, color: e.target.value })}
                style={{ width: '150%', height: '150%', border: 'none', padding: 0, margin: '-25%', cursor: 'pointer', transform: 'scale(1.5)' }}
              />
            </div>
            <input
              placeholder="Chapter name (e.g., 'Early Childhood', 'College Years')"
              value={newChapter.name}
              onChange={(e) => setNewChapter({ ...newChapter, name: e.target.value })}
              style={{ flex: 1, padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>Start Date</label>
            <input
              type="date"
              value={newChapter.startDate}
              min={birthdayDate}
              max={today}
              onChange={(e) => setNewChapter({ ...newChapter, startDate: e.target.value })}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>

          {!newChapter.ongoing && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>End Date</label>
              <input
                type="date"
                value={newChapter.endDate}
                min={newChapter.startDate || birthdayDate}
                max={today}
                onChange={(e) => setNewChapter({ ...newChapter, endDate: e.target.value })}
                style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', fontSize: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={newChapter.ongoing}
              onChange={(e) => setNewChapter({ ...newChapter, ongoing: e.target.checked })}
              style={{ marginRight: '8px' }}
            />
            Ongoing
          </label>

          <button
            onClick={() => handleAddChapterWithOverlapCheck(false)}
            disabled={!newChapter.name || !newChapter.startDate || (!newChapter.ongoing && !newChapter.endDate)}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              cursor: (newChapter.name && newChapter.startDate && (newChapter.ongoing || newChapter.endDate)) ? 'pointer' : 'not-allowed',
              opacity: (newChapter.name && newChapter.startDate && (newChapter.ongoing || newChapter.endDate)) ? 1 : 0.5,
              border: 'none',
              backgroundColor: '#007bff',
              color: '#fff',
              borderRadius: '4px'
            }}
          >
            Create Chapter
          </button>
        </div>
      </div>
    );
  }
}
