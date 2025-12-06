# HiRank CRM

A fully dynamic, multi-niche CRM system built with React, TypeScript, TailwindCSS, and Supabase.

## Features

### Dynamic Architecture
- **Unlimited Niches**: Create separate business verticals (Real Estate, SaaS, E-commerce, etc.)
- **Unlimited Sheets**: Each niche can have unlimited custom sheets (Leads, Clients, Projects, etc.)
- **Unlimited Fields**: Each sheet supports unlimited custom fields with various types
- **No Schema Changes**: Everything is dynamic - no database migrations needed for new fields

### Field Types Supported
- Text
- Long Text (textarea)
- Number
- Boolean (checkbox)
- Date
- Dropdown/Enum (with custom options)
- URL

### Built-in Features
- **Dynamic Table Renderer**: Automatically renders tables based on field definitions
- **Dynamic Form Generator**: Forms are generated automatically from field definitions
- **Follow-up Highlights**: Rows with follow-up dates are automatically highlighted
  - Yellow: Follow-up today
  - Red: Overdue follow-ups
- **CSV Export**: Export any sheet to CSV format
- **Field Management**: Add, edit, and delete fields on the fly
- **Full CRUD**: Create, Read, Update, Delete operations on all entities

### Default Setup
When you create a new niche, 5 default sheets are automatically created:

1. **Leads**: Track prospects with quality scoring and status
2. **Outreach**: Daily outreach metrics and tracking
3. **Call Notes**: Store detailed call information and follow-ups
4. **Scripts**: Message templates for different platforms
5. **Clients**: Manage active clients, trials, and renewals

Each sheet comes pre-configured with relevant fields, but you can modify everything.

## Getting Started

1. Create a new niche from the sidebar
2. Select the niche to view its sheets
3. Click on a sheet tab to view its data
4. Use "Manage Fields" to add custom fields
5. Use "Add Row" to create new records
6. Export data using the "Export CSV" button

## Database Schema

The system uses an EAV (Entity-Attribute-Value) pattern for maximum flexibility:

- **niches**: Top-level business verticals
- **sheets**: Tables within each niche
- **sheet_fields**: Field definitions (metadata)
- **sheet_rows**: Individual records
- **sheet_row_values**: Actual data values

This architecture allows unlimited customization without database schema changes.

## Technology Stack

- **Frontend**: React 18, TypeScript, TailwindCSS
- **Backend**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Build Tool**: Vite

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
