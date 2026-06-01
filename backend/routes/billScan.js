const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

router.use(protect);

// Map scanner categories → Expense model types
const categoryToType = {
  fertilizer: 'Fertilizer',
  seeds: 'Seeds',
  seed: 'Seeds',
  pesticide: 'Pesticides',
  pesticides: 'Pesticides',
  equipment: 'Equipment',
  fuel: 'Other',
  labour: 'Labor',
  labor: 'Labor',
  irrigation: 'Irrigation',
  transportation: 'Transportation',
  other: 'Other',
};

// @route   POST /api/expenses/scan-bill
// @desc    Scan a bill image with Gemini Vision and return extracted JSON
// @access  Private
router.post('/', upload.single('billImage'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided' });
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    // Clean up uploaded file
    fs.unlink(req.file.path, () => {});
    return res.status(500).json({ message: 'Gemini API key not configured. Add GEMINI_API_KEY to backend/.env' });
  }

  try {
    // Read uploaded image as base64
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/jpeg';

    const prompt = `You are a bill scanner for a farm expense tracking app used by Indian farmers.

Analyze the bill or receipt image and extract expense details. Return ONLY a JSON object — no explanation, no markdown.

Rules:
- Extract vendor/shop name if visible
- List all items purchased (combine into a short summary if many)
- Extract the final total amount (look for "Total", "Kul", "Amount Due", "Net Payable", "कुल", "एकूण")
- Detect category from items: fertilizer, seeds, pesticide, equipment, fuel, labour, other
- If a field is not visible or unclear, set it to null
- For amount, return only a number (no currency symbol)
- For date, use ISO format YYYY-MM-DD if found, else null

Return this JSON:
{
  "vendor": "",
  "items": "",
  "amount": null,
  "category": "",
  "date": null,
  "notes": ""
}`;

    // Call Gemini Vision API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Image,
                }
              }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 512,
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API error:', errText);
      fs.unlink(req.file.path, () => {});
      return res.status(502).json({ message: 'Gemini API error', detail: errText });
    }

    const geminiData = await response.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

    // Extract JSON from response (strip markdown code blocks if present)
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      fs.unlink(req.file.path, () => {});
      return res.status(422).json({ message: 'Could not parse bill data from image', raw: rawText });
    }

    let extracted;
    try {
      extracted = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      fs.unlink(req.file.path, () => {});
      return res.status(422).json({ message: 'Invalid JSON from Gemini', raw: rawText });
    }

    // Normalize the category to match Expense model type enum
    const rawCategory = (extracted.category || '').toLowerCase().trim();
    extracted.expenseType = categoryToType[rawCategory] || 'Other';

    // Clean up the temp file after reading
    fs.unlink(req.file.path, () => {});

    res.json({ success: true, data: extracted });

  } catch (err) {
    console.error('Bill scan error:', err);
    fs.unlink(req.file.path, () => {});
    res.status(500).json({ message: 'Server error during bill scan', error: err.message });
  }
});

module.exports = router;
