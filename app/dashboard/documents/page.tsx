'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null)
  const [docType, setDocType] = useState('admission_form')
  const [uploading, setUploading] = useState(false)
  const [extracted, setExtracted] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  async function handleUploadAndExtract() {
    if (!file) return
    setUploading(true)
    setError('')
    setExtracted(null)
    setSaved(false)

    try {
      const fileName = `${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName)

      const imageUrl = urlData.publicUrl

      const { data: docRow, error: insertError } = await supabase
        .from('documents')
        .insert({ file_url: imageUrl, doc_type: docType, status: 'pending' })
        .select()
        .single()

      if (insertError) throw insertError

      const res = await fetch('/api/extract-document', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ imageUrl, docType }),
      })

      const result = await res.json()
      if (result.error) {
        setError('Could not extract data. Try a clearer photo.')
      } else {
        setExtracted(result.extracted)
        await supabase
          .from('documents')
          .update({ extracted: result.extracted, status: 'processed' })
          .eq('id', docRow.id)
      }
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong')
    } finally {
      setUploading(false)
    }
  }

  async function handleConfirm() {
    if (!extracted) return

    if (docType === 'admission_form') {
      await supabase.from('students').insert({
        name: extracted.name ?? extracted.student_name ?? 'Unknown',
        roll_no: extracted.roll_no ?? extracted.roll_number ?? null,
        extra: extracted,
      })
    }
    setSaved(true)
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">AI Document Reader</h1>
      <div className="space-y-4 rounded border bg-gray-50 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Document type</label>
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="w-full rounded border px-3 py-2 text-gray-900"
          >
            <option value="admission_form">Admission Form</option>
            <option value="attendance_sheet">Attendance Sheet</option>
            <option value="fee_receipt">Fee Receipt</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Upload scanned form</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-gray-900"
          />
        </div>
        <button
          onClick={handleUploadAndExtract}
          disabled={!file || uploading}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
        >
          {uploading ? 'Reading document...' : 'Upload & Extract'}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {extracted && (
        <div className="mt-6 rounded border bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Extracted data (review & confirm)</h2>
          <div className="space-y-2">
            {Object.entries(extracted).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                <label className="w-40 text-sm text-gray-600">{key}</label>
                <input
                  value={value ?? ''}
                  onChange={(e) =>
                    setExtracted({ ...extracted, [key]: e.target.value })
                  }
                  className="flex-1 rounded border px-2 py-1 text-gray-900"
                />
              </div>
            ))}
          </div>
          <button
            onClick={handleConfirm}
            className="mt-4 rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
          >
            Confirm & Save
          </button>
          {saved && <p className="mt-2 text-sm text-green-700">Saved successfully.</p>}
        </div>
      )}
    </div>
  )
}