# ColumnModal Component

A reusable modal component for managing table column visibility with hide/unhide functionality.

## Features

- **Hide/Unhide Columns**: Toggle column visibility with a user-friendly interface
- **Select All/None**: Quick selection options for bulk operations
- **Persistent Storage**: Saves preferences to localStorage and optionally to backend
- **Responsive Design**: Works on different screen sizes
- **Accessible**: Proper keyboard navigation and screen reader support

## Usage

### Basic Implementation

```tsx
import ColumnModal, { Column } from '../components/columnModal';

const MyComponent = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'hide' | 'unhide'>('hide');
  const [columns, setColumns] = useState<Column[]>([
    { id: 'name', name: 'Name', isVisible: true },
    { id: 'email', name: 'Email', isVisible: true },
    { id: 'status', name: 'Status', isVisible: false }
  ]);

  const handleUpdateColumns = (updatedColumns: Column[]) => {
    setColumns(updatedColumns);
  };

  return (
    <div>
      <button onClick={() => {
        setModalMode('hide');
        setIsModalOpen(true);
      }}>
        Hide Columns
      </button>
      
      <ColumnModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        columns={columns}
        onUpdateColumns={handleUpdateColumns}
        mode={modalMode}
      />
    </div>
  );
};
```

### With Backend Integration

```tsx
import { updateColumnPreferences } from '../utils/columnPreferences';

const handleUpdateColumns = async (updatedColumns: Column[]) => {
  setColumns(updatedColumns);
  
  // Save to localStorage and backend
  await updateColumnPreferences(updatedColumns, 'myPage', 'user123');
};
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `isOpen` | `boolean` | Yes | Controls modal visibility |
| `onClose` | `() => void` | Yes | Function called when modal is closed |
| `columns` | `Column[]` | Yes | Array of column objects with visibility state |
| `onUpdateColumns` | `(columns: Column[]) => void` | Yes | Callback when columns are updated |
| `mode` | `'hide' \| 'unhide'` | Yes | Determines which columns are shown in the modal |

## Column Interface

```tsx
interface Column {
  id: string;        // Unique identifier for the column
  name: string;      // Display name for the column
  isVisible: boolean; // Current visibility state
}
```

## Styling

The component uses CSS modules with the following key classes:

- `.modalOverlay`: Full-screen overlay with backdrop
- `.createNewCampaign`: Main modal container
- `.expandPlanParent`: Modal header with title and close button
- `.createNewCampaignInner`: Modal content area
- `.createNewCampaignCreateNewCampaignInner`: Modal footer with action button

## Backend Integration

The component works with the provided backend endpoints:

- `GET /api/user-preferences/:userId/:page/column-visibility` - Get column preferences
- `PUT /api/user-preferences/column-visibility` - Update column preferences

## Utility Functions

### `updateColumnPreferences(columns, page, userId?)`

Saves column preferences to localStorage and optionally to backend.

### `applyColumnPreferences(columns, page)`

Applies saved preferences to column definitions.

### `getColumnPreferences(page)`

Retrieves saved preferences from localStorage.

## Example Integration in TaskView

See `frontend/src/pages/TaskView.tsx` for a complete example of how to integrate the ColumnModal component with a data table.

## Customization

You can customize the styling by modifying the CSS classes in `ColumnModal.module.css`. The component follows the design system with:

- Primary color: `#00cc98`
- Background: `#f0faff`
- Border radius: `8px` and `16px`
- Font family: `Poppins` and `DM Sans`
