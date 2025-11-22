// ChapterView.jsx (Updated: extra + button appears only on hover, does not affect layout spacing)
import React, { useState } from 'react';
import { EditIcon, DeleteIcon, HomeIcon, CloudIcon, SunBehindCloudIcon } from './Icons';
import './ChapterView.css';

export default function ChapterView({ chapter, allChapters, birthday, darkMode, onBackToMain, onNavigateChapter, onUpdateChapter, onDeleteChapter }) {
  const entries = chapter.entries || [];
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('memory');
  const [formData, setFormData] = useState({ title: '', body: '', date: chapter.startDate });
  const [insertAt, setInsertAt] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [showConfirmEntryDelete, setShowConfirmEntryDelete] = useState(null);
  const [editingEntryIndex, setEditingEntryIndex] = useState(null);
  const [showChapterEditModal, setShowChapterEditModal] = useState(false);
  const [chapterEditData, setChapterEditData] = useState({
    name: chapter.name,
    color: chapter.color,
    startDate: chapter.startDate,
    endDate: chapter.endDate,
    ongoing: chapter.ongoing
  });
  const [showFuzzyOptions, setShowFuzzyOptions] = useState(false);
  const [fuzzyData, setFuzzyData] = useState({ certainty: 'exact', season: null, year: null });
  const [showFuzzyBucket, setShowFuzzyBucket] = useState(false);
  const [displayFuzzyInTimeline, setDisplayFuzzyInTimeline] = useState(true);
  const [showSeasonPicker, setShowSeasonPicker] = useState(false);

  const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Helper function to get season start date for a given year
  const getSeasonStartDate = (year, season) => {
    const seasonDates = {
      'Spring': `${year}-03-20`,
      'Summer': `${year}-06-21`,
      'Autumn': `${year}-09-22`,
      'Winter': `${year}-12-21`
    };
    return seasonDates[season];
  };

  // Helper to format date based on certainty level
  const formatDateByCertainty = (entry) => {
    if (!entry.fuzzy || entry.fuzzy.certainty === 'exact') {
      return formatDate(entry.date);
    }

    const fuzzy = entry.fuzzy;
    switch (fuzzy.certainty) {
      case 'approximate':
        return `~${formatDate(entry.date)}`;
      case 'year-season':
        return `${fuzzy.season} ${fuzzy.year}`;
      case 'year':
        return fuzzy.year;
      case 'season':
        return fuzzy.season;
      case 'fuzzy':
        return 'Fuzzy';
      default:
        return formatDate(entry.date);
    }
  };

  // Get season emoji
  const getSeasonEmoji = (season) => {
    switch (season) {
      case 'Spring':
        return '🌸';
      case 'Summer':
        return '☀️';
      case 'Autumn':
        return '🍂';
      case 'Winter':
        return '❄️';
      default:
        return '';
    }
  };


  // Filter entries based on fuzzy settings
  const getDisplayEntries = () => {
    if (displayFuzzyInTimeline) {
      return entries.filter(entry =>
        !entry.fuzzy ||
        entry.fuzzy.certainty === 'exact' ||
        entry.fuzzy.certainty === 'approximate' ||
        entry.fuzzy.certainty === 'year-season'
      );
    }
    return entries.filter(entry => !entry.fuzzy || entry.fuzzy.certainty === 'exact');
  };

  const getFuzzyEntries = () => {
    return entries.filter(entry =>
      entry.fuzzy && (
        entry.fuzzy.certainty === 'year' ||
        entry.fuzzy.certainty === 'season' ||
        entry.fuzzy.certainty === 'fuzzy'
      )
    );
  };

  const sortedEntries = [...getDisplayEntries()].sort((a, b) => new Date(a.date) - new Date(b.date));

  const getNextDay = (dateStr) => {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const handleAddEntry = (type, referenceDate = chapter.startDate) => {
    const nextDate = referenceDate ? getNextDay(referenceDate) : chapter.startDate;
    setFormType(type);
    setFormData({ title: '', body: '', date: nextDate });
    setFuzzyData({ certainty: 'exact', season: null, year: null });
    setShowFuzzyOptions(false);
    setEditingEntryIndex(null);
    setShowForm(true);
  };

  const handleEditEntry = (index) => {
    const entry = sortedEntries[index];
    setFormType(entry.type);
    setFormData({ title: entry.title, body: entry.body || '', date: entry.date });
    setFuzzyData(entry.fuzzy || { certainty: 'exact', season: null, year: null });
    setShowFuzzyOptions(false);
    setEditingEntryIndex(index);
    setShowForm(true);
  };

  // Determine the season from the current date
  const getSeasonFromDate = (monthIndex) => {
    if (monthIndex >= 2 && monthIndex <= 4) return 'Spring';
    if (monthIndex >= 5 && monthIndex <= 7) return 'Summer';
    if (monthIndex >= 8 && monthIndex <= 10) return 'Autumn';
    return 'Winter';
  };

  const handleFuzzyOptionSelect = (certainty) => {
    const currentDate = new Date(formData.date);
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    switch (certainty) {
      case 'exact':
        setFuzzyData({ certainty: 'exact', season: null, year: null });
        break;
      case 'approximate':
        setFuzzyData({ certainty: 'approximate', season: null, year: null });
        break;
      case 'year-season':
        // Set year-season with current year and inferred season
        const season = getSeasonFromDate(month);
        setFuzzyData({ certainty: 'year-season', season, year: year.toString() });
        setFormData({ ...formData, date: getSeasonStartDate(year, season) });
        break;
      case 'year':
        // Set year-only with current year
        setFuzzyData({ certainty: 'year', season: null, year: year.toString() });
        setFormData({ ...formData, date: `${year}-01-01` });
        break;
      case 'season':
        // Set season-only with inferred season
        const currentSeason = getSeasonFromDate(month);
        setFuzzyData({ certainty: 'season', season: currentSeason, year: null });
        setFormData({ ...formData, date: getSeasonStartDate(year, currentSeason) });
        break;
      case 'fuzzy':
        setFuzzyData({ certainty: 'fuzzy', season: null, year: null });
        setFormData({ ...formData, date: `${year}-01-01` });
        break;
      default:
        setFuzzyData({ certainty: 'exact', season: null, year: null });
    }
  };

  const handleSeasonSelect = (season) => {
    if (fuzzyData.certainty === 'year-season' && fuzzyData.year) {
      // Year+season mode
      const seasonDate = getSeasonStartDate(fuzzyData.year, season);
      setFuzzyData({ ...fuzzyData, season });
      setFormData({ ...formData, date: seasonDate });
    } else {
      // Season-only mode
      const currentDate = new Date(formData.date);
      const year = currentDate.getFullYear();
      const defaultSeasonDate = getSeasonStartDate(year, season);
      setFuzzyData({ certainty: 'season', season, year: null });
      setFormData({ ...formData, date: defaultSeasonDate });
    }
    setShowSeasonPicker(false);
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.date) return;
    const newEntry = {
      ...formData,
      type: formType,
      fuzzy: fuzzyData.certainty !== 'exact' ? fuzzyData : undefined
    };
    const updated = [...entries];

    if (editingEntryIndex !== null) {
      // Editing existing entry
      const entryToEdit = sortedEntries[editingEntryIndex];
      const originalIndex = entries.findIndex(e => e === entryToEdit);
      updated[originalIndex] = newEntry;
    } else if (insertAt !== null) {
      // Inserting after specific entry
      updated.splice(insertAt + 1, 0, newEntry);
    } else {
      // Adding new entry
      updated.push(newEntry);
    }

    onUpdateChapter({ ...chapter, entries: updated });
    setShowForm(false);
    setInsertAt(null);
    setEditingEntryIndex(null);
    setFormData({ title: '', body: '', date: chapter.startDate });
    setFuzzyData({ certainty: 'exact', season: null, year: null });
  };

  const handleDeleteEntry = (index) => {
    const updated = [...entries];
    updated.splice(index, 1);
    onUpdateChapter({ ...chapter, entries: updated });
    setShowConfirmEntryDelete(null);
  };

  const handleChapterEdit = () => {
    setChapterEditData({
      name: chapter.name,
      color: chapter.color,
      startDate: chapter.startDate,
      endDate: chapter.endDate,
      ongoing: chapter.ongoing
    });
    setShowChapterEditModal(true);
  };

  const handleChapterEditSubmit = () => {
    if (!chapterEditData.name || !chapterEditData.startDate || (!chapterEditData.ongoing && !chapterEditData.endDate)) return;
    onUpdateChapter({ ...chapter, ...chapterEditData });
    setShowChapterEditModal(false);
  };

  // Sort chapters by start date to find previous/next
  const sortedChapters = [...allChapters].sort((a, b) =>
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
  const currentIndex = sortedChapters.findIndex(ch => ch.id === chapter.id);
  const previousChapter = currentIndex > 0 ? sortedChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < sortedChapters.length - 1 ? sortedChapters[currentIndex + 1] : null;

  // Check if current chapter starts on birthday (is the first possible chapter)
  const startsOnBirthday = birthday && chapter.startDate === birthday;

  // Check if current chapter is ongoing (is the latest chapter)
  const isOngoing = chapter.ongoing;

  const handleNavigateChapter = (targetChapter) => {
    if (targetChapter) {
      onNavigateChapter(targetChapter);
    }
  };

  return (
    <div className={darkMode ? 'chapter-view dark-mode' : 'chapter-view'} style={{ paddingTop: '80px', position: 'relative' }}>
      <button onClick={onBackToMain} className="btn-back-to-timeline" title="Back to Timeline">
        <HomeIcon size={18} color={darkMode ? '#999' : '#666'} />
      </button>

      <div style={{ display: 'flex', alignItems: 'center', marginLeft: '60px', marginBottom: '4px' }}>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: chapter.color,
            marginRight: '12px',
            flexShrink: 0
          }}
        ></div>
        <h1 style={{ fontSize: '24px', margin: 0 }}>{chapter.name}</h1>
        <EditIcon
          size={20}
          color="#aaa"
          onClick={handleChapterEdit}
          style={{ marginLeft: '12px' }}
        />
      </div>

      <div style={{ color: '#777', marginBottom: '16px', marginLeft: '60px' }}>{formatDate(chapter.startDate)} – {chapter.ongoing ? 'Present' : formatDate(chapter.endDate)}</div>

      <div className="chapter-nav">
        {!startsOnBirthday && (
          previousChapter ? (
            <button
              onClick={() => handleNavigateChapter(previousChapter)}
              className="nav-btn"
            >
              <div className="chapter-nav-color-dot" style={{ backgroundColor: previousChapter.color }}></div>
              ← {previousChapter.name}
            </button>
          ) : (
            <button
              onClick={() => alert('Add previous chapter feature coming soon')}
              className="nav-btn-disabled"
            >
              ← Add Previous Chapter
            </button>
          )
        )}

        {!isOngoing && (
          nextChapter ? (
            <button
              onClick={() => handleNavigateChapter(nextChapter)}
              className="nav-btn"
            >
              {nextChapter.name} →
              <div className="chapter-nav-color-dot" style={{ backgroundColor: nextChapter.color, marginLeft: '8px', marginRight: '0' }}></div>
            </button>
          ) : (
            <button
              onClick={() => alert('Add next chapter feature coming soon')}
              className="nav-btn-disabled"
            >
              Add Next Chapter →
            </button>
          )
        )}
      </div>

      {getFuzzyEntries().length > 0 && (
        <div style={{ marginLeft: '60px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setShowFuzzyBucket(!showFuzzyBucket)}
            className="btn-fuzzy-toggle"
            style={{
              padding: '6px 12px',
              fontSize: '13px',
              cursor: 'pointer',
              border: `1px solid ${darkMode ? '#444' : '#ccc'}`,
              backgroundColor: 'transparent',
              color: darkMode ? '#999' : '#666',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <CloudIcon size={14} color={darkMode ? '#999' : '#666'} />
            {showFuzzyBucket ? 'Hide' : 'View'} Hidden Memories ({getFuzzyEntries().length})
          </button>
          <label style={{ fontSize: '13px', color: darkMode ? '#999' : '#666', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={displayFuzzyInTimeline}
              onChange={(e) => setDisplayFuzzyInTimeline(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
            Show fuzzy dates in timeline
          </label>
        </div>
      )}

      {showFuzzyBucket && (
        <div className={darkMode ? 'fuzzy-bucket dark-mode' : 'fuzzy-bucket'} style={{ marginLeft: '60px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: darkMode ? '#bbb' : '#555' }}>
            Hidden Memories (needs more specific dating)
          </h3>
          {getFuzzyEntries().map((entry, index) => (
            <div key={index} className={darkMode ? 'fuzzy-entry dark-mode' : 'fuzzy-entry'}>
              <CloudIcon size={12} color={darkMode ? '#666' : '#999'} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', fontSize: '13px', color: darkMode ? '#e0e0e0' : '#111' }}>{entry.title}</div>
                {entry.body && <div style={{ fontSize: '12px', color: darkMode ? '#999' : '#666', marginTop: '2px' }}>{entry.body}</div>}
              </div>
              <EditIcon
                size={12}
                color={darkMode ? '#666' : '#999'}
                onClick={() => {
                  const originalIndex = entries.findIndex(e => e === entry);
                  handleEditEntry(originalIndex);
                }}
                style={{ opacity: 0.6, cursor: 'pointer' }}
              />
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative', marginLeft: '60px' }}>
        {sortedEntries.length >= 1 && (
          <div className={darkMode ? 'timeline-vertical-line dark-mode' : 'timeline-vertical-line'}></div>
        )}

        <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '40px', position: 'relative' }}>
          <div className={darkMode ? 'timeline-dot dark-mode' : 'timeline-dot'} onClick={() => handleAddEntry('memory')}>
            +
          </div>
          <div style={{ marginLeft: '30px', fontWeight: 'bold', cursor: 'pointer' }} onClick={() => handleAddEntry('memory')}>
            Add Memory
          </div>
        </div>

        {sortedEntries.map((entry, index) => (
          <div key={index} onMouseEnter={() => setHoveredIndex(index)} onMouseLeave={() => setHoveredIndex(null)}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', marginBottom: '40px' }}>
              <div className={darkMode ? 'timeline-bullet dark-mode' : 'timeline-bullet'}>
                {entry.fuzzy && entry.fuzzy.certainty !== 'exact' ? (
                  entry.fuzzy.certainty === 'approximate' ? (
                    <CloudIcon size={10} color={darkMode ? '#666' : '#999'} />
                  ) : entry.fuzzy.certainty === 'year-season' && entry.fuzzy.season ? (
                    <span style={{ fontSize: '10px' }}>{getSeasonEmoji(entry.fuzzy.season)}</span>
                  ) : (
                    <CloudIcon size={10} color={darkMode ? '#666' : '#999'} />
                  )
                ) : (
                  '●'
                )}
              </div>
              <div style={{ marginLeft: '30px' }}>
                <div className="memory-title">
                  <span className={darkMode ? 'memory-title-text dark-mode' : 'memory-title-text'}>{entry.title}</span>
                  <EditIcon size={14} color={darkMode ? '#888' : '#aaa'} onClick={() => handleEditEntry(index)} style={{ opacity: 0.6, transition: 'all 0.2s ease' }} />
                  <DeleteIcon size={14} color={darkMode ? '#888' : '#aaa'} onClick={() => setShowConfirmEntryDelete(index)} style={{ opacity: 0.6, transition: 'all 0.2s ease' }} />
                </div>
                <div className={darkMode ? 'memory-date dark-mode' : 'memory-date'}>{formatDateByCertainty(entry)}</div>
                {entry.type === 'memory' && (
                  <div className={darkMode ? 'memory-body dark-mode' : 'memory-body'}>
                    {entry.body}
                  </div>
                )}
                {showConfirmEntryDelete === index && (
                  <div style={{ marginTop: '10px', backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}>
                    <p style={{ margin: '0 0 8px 0' }}>Delete this entry?</p>
                    <button onClick={() => handleDeleteEntry(index)} style={{ marginRight: '8px' }}>Yes</button>
                    <button onClick={() => setShowConfirmEntryDelete(null)}>Cancel</button>
                  </div>
                )}
              </div>
              {hoveredIndex === index && (
                <div
                  className={darkMode ? 'timeline-hover-plus dark-mode' : 'timeline-hover-plus'}
                  style={{ top: '100%', marginTop: '4px' }}
                  onClick={() => {
                    setInsertAt(index);
                    handleAddEntry('memory', entry.date);
                  }}
                >
                  +
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className={darkMode ? 'entry-form-modal dark-mode' : 'entry-form-modal'}>
          <div className={darkMode ? 'entry-form dark-mode' : 'entry-form'}>
            <button onClick={() => setShowForm(false)} className="form-close-btn">×</button>
            <h2 className="form-title">
              {editingEntryIndex !== null ? 'Edit' : 'New'} {formType === 'memory' ? 'Memory' : 'Event'}
            </h2>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input
                type="text"
                placeholder="Enter title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="form-input-text"
              />
            </div>
            {formType === 'memory' && (
              <div className="form-group">
                <label className="form-label">Details</label>
                <textarea
                  placeholder="Enter memory details"
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  className="form-textarea"
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                Date
                {fuzzyData.certainty === 'exact' ? (
                  <div className="fuzzy-icon-wrapper">
                    <CloudIcon
                      size={14}
                      color={darkMode ? '#888' : '#aaa'}
                      onClick={() => {
                        setShowFuzzyOptions(!showFuzzyOptions);
                        if (!showFuzzyOptions) {
                          // Switch to approximate by default when opening fuzzy options
                          handleFuzzyOptionSelect('approximate');
                        }
                      }}
                      style={{ opacity: 0.7, cursor: 'pointer', transition: 'opacity 0.2s' }}
                    />
                    <span className="tooltip-side">The date is fuzzy</span>
                  </div>
                ) : (
                  <div className="fuzzy-icon-wrapper">
                    <SunBehindCloudIcon
                      size={14}
                      color={darkMode ? '#888' : '#aaa'}
                      onClick={() => {
                        setFuzzyData({ certainty: 'exact', season: null, year: null });
                        setShowFuzzyOptions(false);
                      }}
                      style={{ opacity: 0.7, cursor: 'pointer', transition: 'opacity 0.2s' }}
                    />
                    <span className="tooltip-side">I remember the date!</span>
                  </div>
                )}
              </label>

              {/* Date input display - transforms based on certainty */}
              {fuzzyData.certainty === 'exact' && (
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="form-date-input"
                />
              )}

              {fuzzyData.certainty === 'approximate' && (
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '14px',
                    color: darkMode ? '#999' : '#666',
                    pointerEvents: 'none',
                    zIndex: 1
                  }}>
                    ~
                  </span>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="form-date-input"
                    style={{ paddingLeft: '30px' }}
                  />
                </div>
              )}

              {fuzzyData.certainty === 'year-season' && (
                <div style={{ position: 'relative' }}>
                  <div className="form-date-input fuzzy-date-display">
                    <input
                      type="text"
                      value={fuzzyData.year || ''}
                      onChange={(e) => {
                        const year = e.target.value;
                        if (/^\d{0,4}$/.test(year)) {
                          setFuzzyData({ ...fuzzyData, year });
                          if (year.length === 4 && fuzzyData.season) {
                            const seasonDate = getSeasonStartDate(year, fuzzyData.season);
                            setFormData({ ...formData, date: seasonDate });
                          }
                        }
                      }}
                      placeholder="YYYY"
                      className="fuzzy-year-input"
                    /><span className="fuzzy-separator">.</span><span
                      onClick={() => setShowSeasonPicker(!showSeasonPicker)}
                      className="fuzzy-season-select"
                    >{fuzzyData.season ? fuzzyData.season : '◯Season'}</span>
                  </div>
                  {showSeasonPicker && (
                    <div className="season-picker-tooltip">
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Spring')}
                        className="season-icon-btn"
                        title="Spring"
                      >
                        🌸
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Summer')}
                        className="season-icon-btn"
                        title="Summer"
                      >
                        ☀️
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Autumn')}
                        className="season-icon-btn"
                        title="Autumn"
                      >
                        🍂
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Winter')}
                        className="season-icon-btn"
                        title="Winter"
                      >
                        ❄️
                      </button>
                    </div>
                  )}
                </div>
              )}

              {fuzzyData.certainty === 'year' && (
                <input
                  type="text"
                  value={fuzzyData.year || ''}
                  onChange={(e) => {
                    const year = e.target.value;
                    if (/^\d{0,4}$/.test(year)) {
                      setFuzzyData({ ...fuzzyData, year });
                      if (year.length === 4) {
                        setFormData({ ...formData, date: `${year}-01-01` });
                      }
                    }
                  }}
                  placeholder="YYYY"
                  className="form-date-input fuzzy-year-only-input"
                />
              )}

              {fuzzyData.certainty === 'season' && (
                <div style={{ position: 'relative' }}>
                  <div
                    className="form-date-input fuzzy-date-display"
                    onClick={() => setShowSeasonPicker(!showSeasonPicker)}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="fuzzy-season-select">
                      {fuzzyData.season ? fuzzyData.season : '◯Season'}
                    </span>
                  </div>
                  {showSeasonPicker && (
                    <div className="season-picker-tooltip">
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Spring')}
                        className="season-icon-btn"
                        title="Spring"
                      >
                        🌸
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Summer')}
                        className="season-icon-btn"
                        title="Summer"
                      >
                        ☀️
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Autumn')}
                        className="season-icon-btn"
                        title="Autumn"
                      >
                        🍂
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeasonSelect('Winter')}
                        className="season-icon-btn"
                        title="Winter"
                      >
                        ❄️
                      </button>
                    </div>
                  )}
                </div>
              )}

              {fuzzyData.certainty === 'fuzzy' && (
                <div className="form-date-input fuzzy-date-display" style={{ color: darkMode ? '#999' : '#666' }}>
                  Fuzzy
                </div>
              )}

              {/* Fuzzy options dropdown - stays open, allows shuffling */}
              {showFuzzyOptions && (
                <div className={darkMode ? 'fuzzy-options dark-mode' : 'fuzzy-options'}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: darkMode ? '#bbb' : '#555', flex: 1, textAlign: 'center' }}>
                      I remember...
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowFuzzyOptions(false)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        fontSize: '18px',
                        cursor: 'pointer',
                        color: darkMode ? '#888' : '#aaa',
                        lineHeight: '1',
                        padding: '0 4px'
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <div className="fuzzy-options-grid">
                    <button
                      type="button"
                      onClick={() => handleFuzzyOptionSelect('approximate')}
                      className={fuzzyData.certainty === 'approximate' ? 'fuzzy-option-btn-grid active' : 'fuzzy-option-btn-grid'}
                    >
                      the date approximately
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFuzzyOptionSelect('year-season')}
                      className={fuzzyData.certainty === 'year-season' ? 'fuzzy-option-btn-grid active' : 'fuzzy-option-btn-grid'}
                    >
                      the year and season
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFuzzyOptionSelect('year')}
                      className={fuzzyData.certainty === 'year' ? 'fuzzy-option-btn-grid active' : 'fuzzy-option-btn-grid'}
                    >
                      the year
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFuzzyOptionSelect('season')}
                      className={fuzzyData.certainty === 'season' ? 'fuzzy-option-btn-grid active' : 'fuzzy-option-btn-grid'}
                    >
                      the season
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFuzzyOptionSelect('fuzzy')}
                      className={fuzzyData.certainty === 'fuzzy' ? 'fuzzy-option-btn-grid active' : 'fuzzy-option-btn-grid'}
                    >
                      It's fuzzy
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="form-actions">
              <button
                onClick={handleSubmit}
                disabled={!formData.title || !formData.date}
                className="form-submit-btn"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showChapterEditModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', minWidth: '400px', maxWidth: '500px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'relative' }}>
            <button onClick={() => setShowChapterEditModal(false)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888', lineHeight: '1' }}>×</button>
            <h2 style={{ fontSize: '20px', marginBottom: '12px', color: '#111', textAlign: 'center' }}>Edit Life Chapter</h2>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', marginRight: '12px', flexShrink: 0 }}>
                <input
                  type="color"
                  value={chapterEditData.color}
                  onChange={(e) => setChapterEditData({ ...chapterEditData, color: e.target.value })}
                  style={{ width: '150%', height: '150%', border: 'none', padding: 0, margin: '-25%', cursor: 'pointer', transform: 'scale(1.5)' }}
                />
              </div>
              <input
                placeholder="Chapter name"
                value={chapterEditData.name}
                onChange={(e) => setChapterEditData({ ...chapterEditData, name: e.target.value })}
                style={{ flex: 1, padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>Start Date</label>
              <input
                type="date"
                value={chapterEditData.startDate}
                min={birthday}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setChapterEditData({ ...chapterEditData, startDate: e.target.value })}
                style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
              />
            </div>

            {!chapterEditData.ongoing && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666', fontWeight: '500' }}>End Date</label>
                <input
                  type="date"
                  value={chapterEditData.endDate}
                  min={chapterEditData.startDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setChapterEditData({ ...chapterEditData, endDate: e.target.value })}
                  style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
                />
              </div>
            )}

            <label style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', fontSize: '14px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={chapterEditData.ongoing}
                onChange={(e) => setChapterEditData({ ...chapterEditData, ongoing: e.target.checked })}
                style={{ marginRight: '8px' }}
              />
              Ongoing
            </label>

            <button
              onClick={handleChapterEditSubmit}
              disabled={!chapterEditData.name || !chapterEditData.startDate || (!chapterEditData.ongoing && !chapterEditData.endDate)}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '16px',
                cursor: (chapterEditData.name && chapterEditData.startDate && (chapterEditData.ongoing || chapterEditData.endDate)) ? 'pointer' : 'not-allowed',
                opacity: (chapterEditData.name && chapterEditData.startDate && (chapterEditData.ongoing || chapterEditData.endDate)) ? 1 : 0.5,
                border: 'none',
                backgroundColor: '#007bff',
                color: '#fff',
                borderRadius: '4px'
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
