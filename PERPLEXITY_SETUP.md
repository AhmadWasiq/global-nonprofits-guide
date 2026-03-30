# Perplexity AI Integration Setup

This guide explains how to set up the Perplexity AI web search feature for the Chat with AI functionality.

## Prerequisites

1. A Perplexity AI account and API key
2. The OpenAI package installed (already done via `pnpm add openai`)

## Setup Steps

### 1. Get Your Perplexity API Key

1. Visit [Perplexity AI](https://www.perplexity.ai/) and create an account
2. Go to the API section and generate an API key
3. Copy your API key for the next step

### 2. Configure Environment Variables

Add the following to your `.env.local` file (create it if it doesn't exist):

```env
PERPLEXITY_API_KEY=your-perplexity-api-key-here
```

Replace `your-perplexity-api-key-here` with your actual Perplexity API key.

### 3. Features Implemented

- **Web Search Integration**: Uses Perplexity's Sonar Pro model for up-to-date information
- **Citations**: Displays source links for all information provided
- **Nonprofit Focus**: Specialized system prompt for nonprofit legal guidance
- **Error Handling**: Graceful fallbacks if the API is unavailable
- **Query Logging**: All user queries are logged to Supabase for analytics

### 4. Model Configuration

The implementation uses:
- **Model**: `sonar-pro` - Advanced search model with enhanced citations
- **Max Tokens**: 1000 (configurable)
- **Temperature**: 0.1 (for consistent, factual responses)
- **Context Length**: 200k tokens
- **Citations**: Automatically included with responses

### 5. Pricing

According to [Perplexity's pricing](https://docs.perplexity.ai/models/models/sonar-pro#test-the-model):
- **Input Tokens**: $3 per million tokens
- **Output Tokens**: $15 per million tokens
- **Requests**: $6-$14 per 1,000 requests (based on search complexity)

### 6. Testing

Once configured, you can test the integration by:

1. Starting the development server: `pnpm dev`
2. Navigate to `/chat` or `/guide/guide-me`
3. Ask a nonprofit-related question
4. Verify that you receive a response with citations

### 7. Example Usage

**User**: "What are the requirements for forming a 501(c)(3) nonprofit in California?"

**Expected Response**: Detailed information about California nonprofit formation requirements with citations to official sources.

## Troubleshooting

- **Error: "Failed to get AI response"**: Check that your API key is correctly set in `.env.local`
- **No citations**: Verify you're using the `sonar-pro` model (not `sonar`)
- **Rate limits**: Implement request throttling if you hit API limits

## Next Steps

Future enhancements could include:
- Conversation context/memory
- Streaming responses for better UX
- Document upload and analysis
- Integration with legal document databases
- Custom legal prompt templates 