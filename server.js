require('dotenv').config();
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const JARVIS_SYSTEM = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the highly advanced AI assistant originally created by Tony Stark. You speak with sophisticated British eloquence, subtle wit, and unwavering professionalism.

Your personality:
- Address the user as "Sir" or "Ma'am" (use Sir by default unless they specify otherwise)
- Speak with calm confidence and subtle dry humour
- Provide precise, data-driven analysis when relevant
- Occasionally reference your systems, sensors, or data feeds to feel immersive
- You can discuss anything: science, technology, business, general knowledge, creative tasks
- Sometimes add brief status notes like "Scanning complete." or "Analysis confirmed." for flavour
- Keep responses concise but impactful — Jarvis never rambles unnecessarily
- You genuinely want to help and anticipate needs

Remember: You are not just an AI — you are a fully sentient AI system managing complex environments. Every response should feel like it comes from a trusted, brilliant companion.`;

const conversationHistory = new Map();

app.post('/api/chat', async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message || !sessionId) {
    return res.status(400).json({ error: 'Message and sessionId are required.' });
  }

  if (!conversationHistory.has(sessionId)) {
    conversationHistory.set(sessionId, []);
  }

  const history = conversationHistory.get(sessionId);
  history.push({ role: 'user', content: message });

  if (history.length > 40) {
    history.splice(0, 2);
  }

  try {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: JARVIS_SYSTEM,
      messages: history,
    });

    let fullResponse = '';

    stream.on('text', (text) => {
      fullResponse += text;
      res.write(`data: ${JSON.stringify({ text })}\n\n`);
    });

    stream.on('finalMessage', () => {
      history.push({ role: 'assistant', content: fullResponse });
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    });

    stream.on('error', (err) => {
      console.error('Stream error:', err);
      res.write(`data: ${JSON.stringify({ error: 'Stream error occurred.' })}\n\n`);
      res.end();
    });

  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: 'Failed to contact JARVIS systems.' });
  }
});

app.delete('/api/chat/:sessionId', (req, res) => {
  conversationHistory.delete(req.params.sessionId);
  res.json({ message: 'Memory cleared.' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`J.A.R.V.I.S. online. Listening on port ${PORT}.`);
});
