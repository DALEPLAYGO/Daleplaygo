import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://supabase.co'
const supabaseKey = 'sb_publishable_ZOxqwhqPTPEQXtC7Ew7fig_YycG3qL-'

export const supabase = createClient(supabaseUrl, supabaseKey)
