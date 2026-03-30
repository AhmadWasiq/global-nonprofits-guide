# Testing the Upload Link System

## Overview
This guide helps you test the new token-based upload system to ensure:
1. Unconfirmed reports don't appear in search results
2. Expired upload links are rejected
3. Admin confirmation workflow works properly

## Test Steps

### 1. Database Setup
First, run the SQL script in Supabase:
```sql
-- Run the contents of scripts/create-upload-links-table.sql
```

### 2. Create Upload Link
1. Go to `/admin/reports`
2. Click "Create Upload Link"
3. Fill in:
   - Title: "Test Upload Link"
   - Description: "Testing the system"
   - Expires In: 1 (day)
   - Max Uploads: 5
4. Copy the generated link

### 3. Test External Upload
1. Open the upload link in an incognito window
2. Upload a test document with title "Test Document - Do Not Confirm"
3. Verify upload success message
4. Note: Document should NOT appear in main search yet

### 4. Verify Search Isolation
1. Go to `/chat` page
2. Search for content related to your test document
3. **Expected**: The test document should NOT appear in results
4. **This confirms unconfirmed reports are isolated**

### 5. Test Admin Confirmation
1. Go to `/admin/reports`
2. Switch to "Pending Confirmation" tab
3. Find your test document
4. Click "Approve"
5. Switch to "Confirmed Reports" tab
6. Verify document now appears there

### 6. Verify Search Integration
1. Go back to `/chat` page
2. Search for content from your test document
3. **Expected**: Document should NOW appear in search results
4. **This confirms confirmation workflow works**

### 7. Test Link Expiration
1. In Supabase SQL editor, manually expire a link:
   ```sql
   UPDATE upload_links 
   SET expires_at = NOW() - INTERVAL '1 day' 
   WHERE title = 'Test Upload Link';
   ```
2. Try to access the upload link
3. **Expected**: Should show "Upload link has expired" error

### 8. Test Link Deactivation
1. In admin panel, find the upload link
2. Click "Deactivate"
3. Try to access the upload link
4. **Expected**: Should show "Invalid or expired upload link" error

## Success Criteria
✅ Unconfirmed reports are invisible to search
✅ Expired links are rejected
✅ Deactivated links are rejected
✅ Admin can approve/reject reports
✅ Approved reports appear in search
✅ Upload limits are enforced

## Database Verification Queries

Check unconfirmed reports don't appear in search:
```sql
-- This should only return confirmed reports
SELECT r.title, r.is_confirmed 
FROM reports r
INNER JOIN document_chunks dc ON r.id = dc.report_id
WHERE r.is_confirmed = true;
```

Check upload link status:
```sql
SELECT title, is_active, expires_at, current_uploads, max_uploads
FROM upload_links;
```

Check report confirmation status:
```sql
SELECT title, is_confirmed, confirmed_by, confirmed_at, upload_link_id
FROM reports
ORDER BY created_at DESC;
``` 