import fs from 'fs'
import path from 'path'

async function createTestFiles() {
  console.log('📁 Creating test files for RAG debugging...\n')
  
  const testDir = path.join(process.cwd(), 'test-files')
  
  // Ensure test directory exists
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir)
  }
  
  // Create a comprehensive TXT file for testing
  const comprehensiveTxtContent = `# Global Nonprofits Guide Test Document

This is a comprehensive test document for the RAG system testing.

## Introduction
This document contains various types of content that should be properly extracted and processed by the RAG system. It includes:

### Features to Test:
1. **Text formatting** - Bold, italic, and other formatting
2. **Lists and bullets** - Both numbered and bulleted lists
3. **Special characters** - Unicode: é, ñ, 中文, العربية
4. **Numbers and dates** - 2024, $1,000, 25.5%

### Technical Content
The RAG (Retrieval-Augmented Generation) system should be able to:
- Extract text from multiple file formats
- Process the content into meaningful chunks
- Generate embeddings for similarity search
- Store processed data in the database

### Sample Data
Organization: Global Health Initiative
Founded: 2010
Budget: $2.5 million annually
Focus Areas: Healthcare, Education, Environmental Conservation

This document serves as a test case to ensure that all text processing functionality works correctly across different file formats including TXT, PDF, and DOCX files.

### Conclusion
If you can read this text after uploading any version of this document (TXT, PDF, or DOCX), then the file processing is working correctly for that format.

Last updated: ${new Date().toISOString()}
Test ID: TEST-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

  // Write comprehensive TXT file
  const txtPath = path.join(testDir, 'comprehensive-test.txt')
  fs.writeFileSync(txtPath, comprehensiveTxtContent)
  console.log(`✅ Created: comprehensive-test.txt (${(fs.statSync(txtPath).size / 1024).toFixed(2)} KB)`)
  
  // Create instructions for manual file creation
  const instructionsPath = path.join(testDir, 'HOW-TO-CREATE-TEST-FILES.md')
  const instructions = `# How to Create Test Files for RAG Debugging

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
\`\`\`bash
npx tsx scripts/debug-file-processing.ts
\`\`\`

## Expected Results
- ✅ TXT: Should extract ~1500+ characters
- ✅ PDF: Should extract similar content as TXT
- ✅ DOCX: Should extract similar content as TXT

If any format fails, check the error messages for specific issues.
`

  fs.writeFileSync(instructionsPath, instructions)
  console.log(`📋 Created: HOW-TO-CREATE-TEST-FILES.md`)
  
  console.log('\n🎯 Next Steps:')
  console.log('1. Follow the instructions in HOW-TO-CREATE-TEST-FILES.md')
  console.log('2. Create PDF and DOCX versions of comprehensive-test.txt')
  console.log('3. Run the debug script: npx tsx scripts/debug-file-processing.ts')
  console.log('4. Upload actual files through the admin interface at /admin/reports')
  
  return testDir
}

// Export for use in other scripts
export { createTestFiles }

// Run if called directly
if (require.main === module) {
  createTestFiles()
    .then((testDir) => {
      console.log(`\n✨ Test files setup completed in: ${testDir}`)
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n💥 Failed to create test files:', error)
      process.exit(1)
    })
} 