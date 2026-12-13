'use server'

import { createClient } from '@/lib/supabase/server'

interface ContactMessageInput {
  full_name: string
  email: string
  subject: string
  message: string
}

export async function submitContactMessage(input: unknown) {
  if (!input || typeof input !== 'object') {
    return { success: false, error: 'Please check the form and try again.' }
  }

  const data = input as Partial<ContactMessageInput>
  const fullName = typeof data.full_name === 'string' ? data.full_name.trim() : ''
  const email = typeof data.email === 'string' ? data.email.trim() : ''
  const subject = typeof data.subject === 'string' ? data.subject.trim() : ''
  const message = typeof data.message === 'string' ? data.message.trim() : ''

  if (!fullName || !email || !message) {
    return { success: false, error: 'Please fill in your name, email and message.' }
  }

  if (fullName.length > 120 || email.length > 254 || subject.length > 160 || message.length > 5000) {
    return { success: false, error: 'One or more fields exceed the allowed length.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address.' }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.from('contact_messages').insert({
      full_name: fullName,
      email,
      subject: subject || null,
      message,
      status: 'unread',
    })

    if (error) {
      console.error('Contact form insert failed:', error.message)
      return { success: false, error: 'The message could not be sent. Please try again later.' }
    }

    return { success: true, message: 'Message sent successfully.' }
  } catch {
    console.error('Contact form submission failed.')
    return { success: false, error: 'The message could not be sent. Please try again later.' }
  }
}
