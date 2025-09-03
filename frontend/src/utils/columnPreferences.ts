import { Column } from '../components/columnModal';

// Frontend storage key
const COLUMN_PREFERENCES_KEY = 'column_preferences';

// Interface for stored preferences
interface StoredPreferences {
  [page: string]: {
    [columnId: string]: boolean;
  };
}

// Get column preferences from localStorage
export const getColumnPreferences = (page: string): { [columnId: string]: boolean } => {
  try {
    const stored = localStorage.getItem(COLUMN_PREFERENCES_KEY);
    if (stored) {
      const preferences: StoredPreferences = JSON.parse(stored);
      return preferences[page] || {};
    }
  } catch (error) {
    console.error('Error reading column preferences from localStorage:', error);
  }
  return {};
};

// Save column preferences to localStorage
export const saveColumnPreferences = (page: string, columnVisibility: { [columnId: string]: boolean }): void => {
  try {
    const stored = localStorage.getItem(COLUMN_PREFERENCES_KEY);
    const preferences: StoredPreferences = stored ? JSON.parse(stored) : {};
    
    preferences[page] = columnVisibility;
    localStorage.setItem(COLUMN_PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving column preferences to localStorage:', error);
  }
};

// Apply stored preferences to columns
export const applyColumnPreferences = (columns: Column[], page: string): Column[] => {
  const preferences = getColumnPreferences(page);
  
  return columns.map(column => ({
    ...column,
    isVisible: preferences[column.id] !== undefined ? preferences[column.id] : column.isVisible
  }));
};

// Backend integration functions (optional)
export const saveColumnPreferencesToBackend = async (
  userId: string,
  page: string,
  columnVisibility: { [columnId: string]: boolean }
): Promise<void> => {
  try {
    const response = await fetch('http://localhost:8080/api/user-preferences/column-visibility', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        page,
        columnVisibility,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to save column preferences to backend');
    }

    console.log('Column preferences saved to backend successfully');
  } catch (error) {
    console.error('Error saving column preferences to backend:', error);
    // Fallback to localStorage only
    saveColumnPreferences(page, columnVisibility);
  }
};

export const getColumnPreferencesFromBackend = async (
  userId: string,
  page: string
): Promise<{ [columnId: string]: boolean }> => {
  try {
    const response = await fetch(`http://localhost:8080/api/user-preferences/${userId}/${page}/column-visibility`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch column preferences from backend');
    }

    const data = await response.json();
    return data.data || {};
  } catch (error) {
    console.error('Error fetching column preferences from backend:', error);
    // Fallback to localStorage
    return getColumnPreferences(page);
  }
};

// Combined function to update preferences (frontend + optional backend)
export const updateColumnPreferences = async (
  columns: Column[],
  page: string,
  userId?: string
): Promise<void> => {
  const columnVisibility = columns.reduce((acc, column) => {
    acc[column.id] = column.isVisible;
    return acc;
  }, {} as { [columnId: string]: boolean });

  // Always save to localStorage
  saveColumnPreferences(page, columnVisibility);

  // Optionally save to backend if userId is provided
  if (userId) {
    await saveColumnPreferencesToBackend(userId, page, columnVisibility);
  }
};
