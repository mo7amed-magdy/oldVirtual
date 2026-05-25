# Firestore Setup Guide

When deploying to a **new Firebase project**, you may encounter query errors like:

```
Error: 9 FAILED_PRECONDITION: The query requires an index.
```

This happens because Firestore composite indexes aren't automatically created. Here's how to handle it:

## Quick Fix

Deploy the indexes defined in `firestore.indexes.json`:

```bash
firebase deploy --only firestore:indexes --project <your-project-id>
```

Example:
```bash
firebase deploy --only firestore:indexes --project virtual-tracker-test
```

## Adding New Indexes

If you add new queries that filter + order on different fields, you'll need a new composite index.

### Option 1: Use the error link

The error message includes a direct link to create the index in Firebase Console. Click it and deploy.

### Option 2: Add manually to firestore.indexes.json

```json
{
  "indexes": [
    {
      "collectionGroup": "your_collection",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "field1", "order": "ASCENDING" },
        { "fieldPath": "field2", "order": "ASCENDING" }
      ]
    }
  ]
}
```

Then deploy:
```bash
firebase deploy --only firestore:indexes --project <your-project-id>
```

## Required Files

- `firebase.json` - Firebase CLI configuration
- `firestore.indexes.json` - Index definitions

Both are already included in this project.
