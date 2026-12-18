/**
 * WhatsApp Helper Utilities for Masjid Management System
 * Enables 100% free, direct messaging and broadcast via WhatsApp
 */

function formatIndianPhone(phone) {
  if (!phone) return ''
  const clean = String(phone).replace(/[\s\-\+]/g, '')
  if (clean.length < 10) return ''
  return clean.startsWith('91') ? clean : `91${clean.slice(-10)}`
}

/**
 * Standard WhatsApp share link
 */
export function getWhatsAppShareUrl({ title = '', message = '', phone = '' }) {
  const parts = []
  if (title) parts.push(`*${title.trim()}*`)
  if (message) parts.push(message.trim())
  parts.push('— Masjid Alert')

  const text = encodeURIComponent(parts.join('\n\n'))
  const formattedPhone = formatIndianPhone(phone)

  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${text}`
  }
  return `https://wa.me/?text=${text}`
}

/**
 * Event WhatsApp share link
 */
export function getEventWhatsAppUrl({ title, eventType, eventDate, startTime, endTime, location, description, phone = '' }) {
  const timeText = startTime
    ? (endTime ? `${startTime} - ${endTime}` : startTime)
    : ''

  const text = encodeURIComponent(
`🕌 *MASJID EVENT INVITATION*
────────────────────
*${title}*
${eventType ? `Type: ${eventType}` : ''}
${eventDate ? `📅 Date: ${eventDate}` : ''}
${timeText ? `⏰ Time: ${timeText}` : ''}
${location ? `📍 Location: ${location}` : ''}
────────────────────
${description ? `${description}\n\n` : ''}All brothers and sisters are cordially invited. Please share with your family and friends. 🤲

— Masjid Administration`
  )

  const formattedPhone = formatIndianPhone(phone)
  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${text}`
  }
  return `https://wa.me/?text=${text}`
}

/**
 * Announcement WhatsApp share link
 */
export function getAnnouncementWhatsAppUrl({ title, content, category, phone = '' }) {
  const text = encodeURIComponent(
`📢 *MASJID ANNOUNCEMENT*
────────────────────
${category ? `[${category}]\n` : ''}*${title}*

${content}
────────────────────
Please share this message with our community members.

— Masjid Administration`
  )

  const formattedPhone = formatIndianPhone(phone)
  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${text}`
  }
  return `https://wa.me/?text=${text}`
}

/**
 * Donation Receipt WhatsApp share link
 */
export function getDonationWhatsAppUrl({ donorName, amount, purpose, date, paymentMethod, phone = '' }) {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0)

  const text = encodeURIComponent(
`🕌 *MASJID DONATION RECEIPT*
────────────────────
*Donor:* ${donorName || 'Generous Donor'}
*Amount:* ${formattedAmount}
*Purpose:* ${purpose || 'General Fund'}
*Date:* ${date || new Date().toISOString().split('T')[0]}
*Payment Method:* ${paymentMethod || 'Cash'}
────────────────────
JazakAllah Khair for your generous contribution. May Allah (SWT) accept your sadaqah and grant barakah in your wealth and family. 🤲

— Masjid Administration`
  )

  const formattedPhone = formatIndianPhone(phone)
  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${text}`
  }
  return `https://wa.me/?text=${text}`
}
