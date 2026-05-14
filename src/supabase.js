import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ycusbhameqlszladdcfn.supabase.co'
const supabaseKey = 'sb_publishable_SkpKZll_om2e6Hu0kJWW6Q_IdVtQGiz'

export const supabase = createClient(supabaseUrl, supabaseKey)