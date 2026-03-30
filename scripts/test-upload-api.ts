import fs from 'fs'
import path from 'path'

async function testUploadAPI() {
  console.log('🔧 Testing RAG Upload API Directly...\n')
  
  const testDir = path.join(process.cwd(), 'test-files')
  
  if (!fs.existsSync(testDir)) {
    console.log('❌ Test files directory not found. Run: npx tsx scripts/create-test-files.ts')
    return
  }
  
  const testFiles = fs.readdirSync(testDir).filter(f => 
    f.endsWith('.txt') || f.endsWith('.pdf') || f.endsWith('.docx')
  )
  
  if (testFiles.length === 0) {
    console.log('❌ No test files found. Create some PDF/DOCX files in test-files directory.')
    return
  }
  
  console.log(`Found ${testFiles.length} test files to upload:\n`)
  
  for (const filename of testFiles) {
    console.log(`\n🔄 Testing upload: ${filename}`)
    console.log('=' .repeat(50))
    
    try {
      const filepath = path.join(testDir, filename)
      const buffer = fs.readFileSync(filepath)
      const stats = fs.statSync(filepath)
      
      // Determine MIME type
      let mimeType: string
      const ext = path.extname(filename).toLowerCase()
      
      switch (ext) {
        case '.pdf':
          mimeType = 'application/pdf'
          break
        case '.docx':
          mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          break
        case '.txt':
          mimeType = 'text/plain'
          break
        default:
          console.log(`⚠️  Skipping unknown file type: ${ext}`)
          continue
      }
      
      console.log(`📄 File: ${filename}`)
      console.log(`📏 Size: ${(stats.size / 1024).toFixed(2)} KB`)
      console.log(`🏷️  MIME: ${mimeType}`)
      
      // Create FormData equivalent for API testing
      const formData = new FormData()
      const file = new File([buffer], filename, { type: mimeType })
      formData.append('file', file)
      formData.append('title', `Test Upload - ${filename}`)
      formData.append('userId', 'test-user-id') // Mock user ID
      
      console.log('📤 Sending upload request...')
      
      // Test the upload API
      const response = await fetch('http://localhost:3000/api/admin/reports/upload', {
        method: 'POST',
        body: formData
      })
      
      const responseText = await response.text()
      
      if (response.ok) {
        console.log('✅ Upload successful!')
        try {
          const result = JSON.parse(responseText)
          console.log(`📊 Report ID: ${result.report?.id}`)
          console.log(`📋 Title: ${result.report?.title}`)
          console.log(`⏳ Status: ${result.report?.status}`)
        } catch {
          console.log('📄 Response:', responseText)
        }
      } else {
        console.log(`❌ Upload failed (${response.status})`)
        console.log('📄 Error:', responseText)
        
        // Try to parse error details
        try {
          const errorResult = JSON.parse(responseText)
          if (errorResult.error) {
            console.log(`🔍 Detailed error: ${errorResult.error}`)
          }
        } catch {
          // Response is not JSON
        }
      }
      
    } catch (error) {
      console.log(`💥 Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
  
  console.log('\n' + '='.repeat(60))
  console.log('🎯 UPLOAD API TEST SUMMARY')
  console.log('=' .repeat(60))
  console.log('\nIf uploads failed, check:')
  console.log('1. 🌐 Development server is running (npm run dev)')
  console.log('2. 🗄️  Database connection is working')
  console.log('3. 🔑 OpenAI API key is configured')
  console.log('4. 📁 File processing logic is correct')
  
  console.log('\nTo test manually:')
  console.log('1. 🌐 Go to http://localhost:3000/admin/reports')
  console.log('2. 📤 Upload files from test-files directory')
  console.log('3. 👀 Check browser console for errors')
  console.log('4. 📊 Monitor server logs for processing details')
}

// Export for use in other scripts
export { testUploadAPI }

// Run if called directly
if (require.main === module) {
  testUploadAPI()
    .then(() => {
      console.log('\n✨ API testing completed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n💥 API testing failed:', error)
      process.exit(1)
    })
} 