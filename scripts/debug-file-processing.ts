import fs from 'fs'
import path from 'path'
import { extractTextFromFile } from '../lib/services/rag'

interface TestResult {
  filename: string
  fileType: string
  fileSize: number
  success: boolean
  textLength?: number
  error?: string
  preview?: string
}

async function debugFileProcessing() {
  console.log('🔍 Starting RAG File Processing Debug Session...\n')
  
  const testResults: TestResult[] = []
  
  // Test with sample files if they exist in a test directory
  const testDir = path.join(process.cwd(), 'test-files')
  
  if (!fs.existsSync(testDir)) {
    console.log('📁 Creating test-files directory for debugging...')
    fs.mkdirSync(testDir)
    
    // Create a sample TXT file for testing
    const sampleTxtContent = `This is a sample text file for testing the RAG system.
It contains multiple lines of text that should be processed correctly.
The system should extract this text without any issues.

This file is used to verify that TXT file processing works as expected.
It includes various characters and formatting to test robustness.`
    
    fs.writeFileSync(path.join(testDir, 'sample.txt'), sampleTxtContent)
    console.log('✅ Created sample.txt for testing')
  }
  
  // Get all files in test directory
  const testFiles = fs.readdirSync(testDir)
  
  if (testFiles.length === 0) {
    console.log('⚠️  No test files found. Please add PDF, DOCX, and TXT files to the test-files directory.')
    return
  }
  
  console.log(`Found ${testFiles.length} test files:\n`)
  
  for (const filename of testFiles) {
    const filepath = path.join(testDir, filename)
    const stats = fs.statSync(filepath)
    
    if (stats.isFile()) {
      console.log(`\n🔄 Testing: ${filename}`)
      console.log(`📏 Size: ${(stats.size / 1024).toFixed(2)} KB`)
      
      try {
        // Read file as buffer
        const buffer = fs.readFileSync(filepath)
        
        // Determine file type based on extension and content
        let fileType: string
        const ext = path.extname(filename).toLowerCase()
        
        switch (ext) {
          case '.pdf':
            fileType = 'application/pdf'
            break
          case '.docx':
            fileType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            break
          case '.txt':
            fileType = 'text/plain'
            break
          default:
            fileType = 'unknown'
        }
        
        console.log(`📄 File type: ${fileType}`)
        
        // Test extraction
        const startTime = Date.now()
        const extractedText = await extractTextFromFile(buffer, fileType, filename)
        const endTime = Date.now()
        
        const preview = extractedText.substring(0, 200) + (extractedText.length > 200 ? '...' : '')
        
        console.log(`✅ SUCCESS - Extracted ${extractedText.length} characters in ${endTime - startTime}ms`)
        console.log(`📖 Preview: "${preview}"`)
        
        testResults.push({
          filename,
          fileType,
          fileSize: stats.size,
          success: true,
          textLength: extractedText.length,
          preview
        })
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.log(`❌ FAILED: ${errorMessage}`)
        
        testResults.push({
          filename,
          fileType: 'unknown',
          fileSize: stats.size,
          success: false,
          error: errorMessage
        })
      }
    }
  }
  
  // Summary report
  console.log('\n' + '='.repeat(60))
  console.log('📊 DEBUGGING SUMMARY')
  console.log('='.repeat(60))
  
  const successful = testResults.filter(r => r.success)
  const failed = testResults.filter(r => !r.success)
  
  console.log(`\n✅ Successful: ${successful.length}`)
  successful.forEach(result => {
    console.log(`   - ${result.filename} (${result.textLength} chars)`)
  })
  
  console.log(`\n❌ Failed: ${failed.length}`)
  failed.forEach(result => {
    console.log(`   - ${result.filename}: ${result.error}`)
  })
  
  // Recommendations
  console.log('\n🔧 RECOMMENDATIONS:')
  
  if (failed.some(r => r.filename.endsWith('.pdf'))) {
    console.log('📄 PDF files are currently disabled. Need to implement pdf-parse integration.')
  }
  
  if (failed.some(r => r.filename.endsWith('.docx'))) {
    console.log('📝 DOCX files need proper parsing. Install mammoth or docx-parser package.')
  }
  
  if (successful.length === 0) {
    console.log('⚠️  No files processed successfully. Check file formats and content.')
  }
  
  console.log('\n🎯 Next steps:')
  console.log('1. Fix PDF parsing by implementing pdf-parse')
  console.log('2. Fix DOCX parsing by implementing proper DOCX extraction')
  console.log('3. Test with actual files from your uploads')
  
  return testResults
}

// Export for use in other scripts
export { debugFileProcessing }

// Run if called directly
if (require.main === module) {
  debugFileProcessing()
    .then(() => {
      console.log('\n✨ Debug session completed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n💥 Debug session failed:', error)
      process.exit(1)
    })
} 