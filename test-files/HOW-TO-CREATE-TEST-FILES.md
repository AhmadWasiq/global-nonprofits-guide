# How to Create Test Files for RAG Debugging

## TXT Files ✅
- Already created: comprehensive-test.txt
- This file is working correctly

## PDF Files 📄
To test PDF processing:
1. Copy the content from comprehensive-test.txt
2. Paste it into any document editor (Word, Google Docs, etc.)
3. Save/Export as PDF with filename: comprehensive-test.pdf
4. Place it in this test-files directory

## DOCX Files 📝
To test DOCX processing:
1. Copy the content from comprehensive-test.txt
2. Paste it into Microsoft Word or Google Docs
3. Add some formatting (bold headers, bullet points)
4. Save as .docx with filename: comprehensive-test.docx
5. Place it in this test-files directory

## Testing
Once you have all three files, run:
```bash
npx tsx scripts/debug-file-processing.ts
```

## Expected Results
- ✅ TXT: Should extract ~1500+ characters
- ✅ PDF: Should extract similar content as TXT
- ✅ DOCX: Should extract similar content as TXT

If any format fails, check the error messages for specific issues.
