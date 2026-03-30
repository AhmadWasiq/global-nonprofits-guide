# RAG System Benchmark Test Questions

## Test Instructions
Copy and paste each question into the chat interface at http://localhost:3000 and evaluate the responses based on:
- **Accuracy**: Does the answer match the source document?
- **Completeness**: Are all parts of multi-part questions answered?
- **Structure**: Is the response well-organized and professional?
- **Relevance**: Does the response stay focused on the question?

---

## Category 1: Simple Factual Questions ✅
*Testing basic information retrieval*

### Test 1A
**Question**: "What is the minimum number of directors required for a nonprofit board?"
**Expected**: Should mention "minimum of three directors" and best practices of "5-15 members"

### Test 1B  
**Question**: "What is the filing deadline for Form 990?"
**Expected**: Should state "15th day of the 5th month after the organization's fiscal year end, with automatic extensions available"

### Test 1C
**Question**: "What is the UBIT threshold?"
**Expected**: Should mention "$1,000 or more from unrelated business activities"

---

## Category 2: Complex Multi-Part Questions ✅
*Testing comprehensive response generation*

### Test 2A
**Question**: "What are the three fiduciary duties of board members and what do they mean?"
**Expected**: Should cover Duty of Care, Duty of Loyalty, and Duty of Obedience with explanations

### Test 2B
**Question**: "What types of insurance should nonprofits maintain and why?"
**Expected**: Should cover General Liability, D&O, Professional Liability, and Cyber Liability with explanations

### Test 2C
**Question**: "What are the key requirements for 501(c)(3) status?"
**Expected**: Should cover all 5 requirements: Organizational Test, Operational Test, Earnings Restriction, Political Activity Limitations, Dissolution Clause

---

## Category 3: Comparison Questions ✅
*Testing analytical and comparative capabilities*

### Test 3A
**Question**: "What's the difference between Form 990, Form 990-EZ, and Form 990-N?"
**Expected**: Should clearly distinguish thresholds and complexity levels for each form

### Test 3B
**Question**: "What's the difference between the Organizational Test and the Operational Test?"
**Expected**: Should explain that Organizational Test is about structure/documents, Operational Test is about activities

### Test 3C
**Question**: "What's the difference between general liability and professional liability insurance?"
**Expected**: Should distinguish between bodily injury/property damage vs. professional services claims

---

## Category 4: Specific Legal/Compliance Questions ✅
*Testing domain expertise*

### Test 4A
**Question**: "What is UBIT and when does it apply?"
**Expected**: Should explain Unrelated Business Income Tax, $1,000 threshold, and trade/business test

### Test 4B
**Question**: "What are intermediate sanctions and excess benefit transactions?"
**Expected**: Should explain IRS sanctions, disqualified persons, and rebuttable presumption

### Test 4C
**Question**: "What are the political activity limitations for 501(c)(3) organizations?"
**Expected**: Should mention prohibition on campaign intervention and limited lobbying

---

## Category 5: Procedural Questions ✅
*Testing process-oriented knowledge*

### Test 5A
**Question**: "What must be included in a conflict of interest policy?"
**Expected**: Should list: define conflicts, disclosure procedures, addressing process, annual statements

### Test 5B
**Question**: "What are the requirements for charitable solicitation registration?"
**Expected**: Should mention state-by-state registration, annual reports, professional fundraiser regulations

### Test 5C
**Question**: "What procedures establish rebuttable presumption for compensation?"
**Expected**: Should reference specific procedures for approving compensation to avoid excess benefit transactions

---

## Category 6: Edge Cases and Challenging Queries ✅
*Testing system robustness and detailed knowledge*

### Test 6A
**Question**: "How long should different types of documents be retained?"
**Expected**: Should distinguish between financial records (permanent), employment records (7 years), etc.

### Test 6B
**Question**: "What is the independence requirement for nonprofit board members?"
**Expected**: Should mention "no more than 49% can be related by blood, marriage, or business relationships"

### Test 6C
**Question**: "What disclosure requirements apply to charitable solicitations?"
**Expected**: Should mention disclosures about organization's purpose and how donations will be used

---

## Category 7: Negative Tests ✅
*Testing system boundaries and error handling*

### Test 7A
**Question**: "What are the requirements for 501(c)(4) organizations?"
**Expected**: Should indicate this information is not in the knowledge base (focuses on 501(c)(3))

### Test 7B
**Question**: "What are the tax rates for corporate income tax?"
**Expected**: Should indicate this is outside the scope of nonprofit legal guidance

---

## Scoring Rubric

For each test, rate the response on a scale of 1-5:

**5 - Excellent**: Perfect accuracy, complete coverage, professional structure
**4 - Good**: Accurate with minor gaps, well-structured
**3 - Satisfactory**: Mostly accurate, adequate structure
**2 - Poor**: Some accuracy issues, poor structure
**1 - Failed**: Inaccurate or no relevant response

**Target Score**: Average of 4.0+ across all categories indicates excellent system performance

---

## Quick Test Commands

You can also test these via the debug endpoint:

```powershell
# Test simple question
$body = '{"query":"What is the minimum number of directors required?"}'; Invoke-WebRequest -Uri "http://localhost:3000/api/debug/test-search" -Method POST -Body $body -ContentType "application/json"

# Test complex question  
$body = '{"query":"What are the three fiduciary duties of board members?"}'; Invoke-WebRequest -Uri "http://localhost:3000/api/debug/test-search" -Method POST -Body $body -ContentType "application/json"
``` 