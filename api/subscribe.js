// api/subscribe.js
// Adds a pre-launch lead to a dedicated Kit (ConvertKit) form, kept
// separate from the actual app's post-signup welcome form so pre-launch
// interest can be tracked and tagged on its own.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const { email } = req.body

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' })
    }

    const apiKey = process.env.CONVERTKIT_API_KEY
    const formId = process.env.CONVERTKIT_PRELAUNCH_FORM_ID

    if (!apiKey || !formId) {
      console.error('Kit not configured — missing CONVERTKIT_API_KEY or CONVERTKIT_PRELAUNCH_FORM_ID')
      return res.status(500).json({ error: 'Signup is temporarily unavailable. Please try again shortly.' })
    }

    const response = await fetch(
      `https://api.convertkit.com/v3/forms/${formId}/subscribe`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          email,
          fields: { source: 'govconlab.com coming soon page' },
          tags: ['govcon-lab', 'pre-launch'],
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      console.error('Kit error:', data)
      return res.status(500).json({ error: 'Signup is temporarily unavailable. Please try again shortly.' })
    }

    return res.status(200).json({ message: 'Successfully subscribed' })
  } catch (err) {
    console.error('Subscribe error:', err)
    return res.status(500).json({ error: 'Something went wrong. Please try again.' })
  }
}
