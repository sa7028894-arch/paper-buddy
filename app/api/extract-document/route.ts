import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { imageUrl, docType } = await req.json()

  const imgRes = await fetch(imageUrl)
  const imgBuffer = await imgRes.arrayBuffer()
  const base64Image = Buffer.from(imgBuffer).toString('base64')

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: `This is a scanned ${docType}. Extract all fields as strict JSON only, no preamble, no markdown fences. Use null for unreadable fields.` },
            { inline_data: { mime_type: 'image/jpeg', data: base64Image } }
          ]
        }]
      })
    }
  )

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}'
  const clean = text.replace(/```json|```/g, '').trim()

  try {
    const extracted = JSON.parse(clean)
    return NextResponse.json({ extracted })
  } catch {
    return NextResponse.json({ error: 'parse_failed', raw: text }, { status: 500 })
  }
}