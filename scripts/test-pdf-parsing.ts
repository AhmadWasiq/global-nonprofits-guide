import fs from 'fs'
import path from 'path'

async function testPDFParsing() {
  console.log('🔍 Testing PDF Parsing Functionality...\n')
  
  try {
    // Try to import and test pdfreader directly
    console.log('1. Testing pdfreader import...')
    const PdfReader = require('pdfreader').PdfReader
    console.log('✅ pdfreader imported successfully')
    
    // Create a minimal test buffer to see if pdf-parse works at all
    console.log('\n2. Testing with minimal PDF buffer...')
    
    // Let's first check if we have any PDF files to test with
    const testDir = path.join(process.cwd(), 'test-files')
    
    if (fs.existsSync(testDir)) {
      const files = fs.readdirSync(testDir)
      const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'))
      
      if (pdfFiles.length > 0) {
        console.log(`Found ${pdfFiles.length} PDF files to test:`)
        
        for (const pdfFile of pdfFiles) {
          console.log(`\n🔄 Testing: ${pdfFile}`)
          const pdfPath = path.join(testDir, pdfFile)
          const buffer = fs.readFileSync(pdfPath)
          
          console.log(`   Buffer size: ${buffer.length} bytes`)
          console.log(`   Buffer type: ${buffer.constructor.name}`)
          console.log(`   First few bytes: ${Array.from(buffer.slice(0, 10)).map(b => b.toString(16)).join(' ')}`)
          
          try {
            console.log('   Calling pdfreader...')
            
            // Use the same logic as in the main code
            const extractedText = await new Promise<string>((resolve, reject) => {
              let lines: { [key: number]: string } = {}
              
              new PdfReader().parseBuffer(buffer, (err: any, item: any) => {
                if (err) {
                  reject(err)
                  return
                }
                
                if (!item) {
                  // End of document
                  const sortedLines = Object.keys(lines)
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map(y => lines[y])
                    .join('\n')
                  
                  resolve(sortedLines.trim())
                  return
                }
                
                if (item.text) {
                  const y = Math.round(item.y * 100)
                  if (!lines[y]) {
                    lines[y] = ''
                  }
                  lines[y] += item.text + ' '
                }
              })
            })
            
            console.log(`   ✅ SUCCESS - Extracted ${extractedText.length} characters`)
            console.log(`   📖 Preview: "${extractedText.substring(0, 100)}..."`)
          } catch (error: any) {
            console.log(`   ❌ FAILED: ${error.message}`)
            console.log(`   🔍 Error type: ${error.constructor.name}`)
            if (error.stack) {
              console.log(`   📚 Stack trace:`)
              console.log(error.stack.split('\n').slice(0, 5).map((line: string) => `      ${line}`).join('\n'))
            }
          }
        }
      } else {
        console.log('❌ No PDF files found in test-files directory')
        console.log('📝 Please add a PDF file to test with')
      }
    } else {
      console.log('❌ test-files directory not found')
      console.log('📝 Please create test-files directory and add a PDF file')
    }
    
    console.log('\n3. Testing library version and capabilities...')
    try {
      // Test with a very simple approach
      const packageJson = require('pdfreader/package.json')
      console.log(`   📦 pdfreader version: ${packageJson.version}`)
    } catch (e) {
      console.log('   ⚠️  Could not read pdfreader version')
    }
    
  } catch (error: any) {
    console.error('💥 Critical error:', error)
    console.error('This suggests pdf-parse is not properly installed or configured')
  }
  
  console.log('\n🎯 DIAGNOSIS:')
  console.log('If PDF parsing fails:')
  console.log('1. ✅ Check that pdfreader is properly installed')
  console.log('2. 📄 Ensure test PDF file is valid and not corrupted')
  console.log('3. 🔒 Verify PDF is not password-protected')
  console.log('4. 📝 Test with a simple text-based PDF (not scanned images)')
  console.log('5. 🔍 Check server logs for additional error details')
}

// Export for use in other scripts
export { testPDFParsing }

// Run if called directly
if (require.main === module) {
  testPDFParsing()
    .then(() => {
      console.log('\n✨ PDF parsing test completed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n💥 PDF parsing test failed:', error)
      process.exit(1)
    })
} 