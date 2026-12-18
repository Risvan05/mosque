// Supabase Edge Function: send-sms
// Deploy via: Supabase Dashboard → Edge Functions → New Function
// Or via CLI: supabase functions deploy send-sms

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, title, type, phoneNumbers: customNumbers } = await req.json()

    if (!message) {
      return new Response(JSON.stringify({ error: 'message is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let rawPhoneList: string[] = []

    if (customNumbers && Array.isArray(customNumbers) && customNumbers.length > 0) {
      rawPhoneList = customNumbers
    } else {
      // Initialize Supabase with service role key (to read members and profiles)
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )

      // Fetch phone numbers from members table (full_name, phone)
      const { data: members, error: membersError } = await supabase
        .from('members')
        .select('phone, full_name')
        .not('phone', 'is', null)
        .neq('phone', '')

      if (membersError) {
        console.error('Error fetching members:', membersError.message)
      } else if (members) {
        rawPhoneList.push(...members.map((m: { phone?: string }) => m.phone || ''))
      }

      // Fetch phone numbers from profiles table (for app users)
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('phone, full_name')
        .not('phone', 'is', null)
        .neq('phone', '')

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError.message)
      } else if (profiles) {
        rawPhoneList.push(...profiles.map((p: { phone?: string }) => p.phone || ''))
      }
    }

    // Extract and clean phone numbers (remove +91 prefix, spaces, dashes)
    const phoneNumbers = Array.from(new Set(
      rawPhoneList
        .map(p => p.replace(/[\s\-\+]/g, '').replace(/^91/, '').slice(-10))
        .filter(p => p && p.length === 10)
    ))

    if (phoneNumbers.length === 0) {
      return new Response(JSON.stringify({ 
        success: true, 
        sent: 0,
        message: 'No valid 10-digit phone numbers found'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const FAST2SMS_KEY = Deno.env.get('FAST2SMS_API_KEY')
    if (!FAST2SMS_KEY) {
      return new Response(JSON.stringify({ error: 'FAST2SMS_API_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Build SMS text (max 160 chars for single SMS)
    const prefix = type === 'event' ? '🕌 Event' : type === 'announcement' ? '📢 Notice' : '🔔 Alert'
    const smsText = `${prefix} - ${title ? title + ': ' : ''}${message}`.slice(0, 155) + ' -Masjid'

    // Send via Fast2SMS Bulk API
    const fast2smsResponse = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        'Authorization': FAST2SMS_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'q',           // Quick SMS route (no DLT template needed for testing)
        message: smsText,
        numbers: phoneNumbers.join(','),
        flash: 0,
      }),
    })

    const fast2smsResult = await fast2smsResponse.json()
    console.log('Fast2SMS response:', JSON.stringify(fast2smsResult))

    if (!fast2smsResult.return) {
      return new Response(JSON.stringify({ 
        error: 'SMS sending failed', 
        details: fast2smsResult 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ 
      success: true, 
      sent: phoneNumbers.length,
      message: `SMS sent to ${phoneNumbers.length} members`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (err) {
    console.error('Edge function error:', err)
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
