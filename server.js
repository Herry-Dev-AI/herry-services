const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// AI 对话接口（服务演示）
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages required' });
  }
  try {
    const apiRes = await fetch(`${process.env.API_BASE_URL}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.API_MODEL || 'deepseek-chat',
        max_tokens: 2048,
        stream: false,
        messages,
      }),
    });
    const data = await apiRes.json();
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ error: data.error?.message || 'API error' });
    }
    res.json({ reply: data.content?.[0]?.text || data.content?.toString() || '' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// 联系表单提交
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  // 这里可以接入邮件通知（暂存日志）
  console.log(`[Contact] ${name} (${email}): ${message}`);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
