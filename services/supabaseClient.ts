import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://iknyqhmygqwadzuljivf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrbnlxaG15Z3F3YWR6dWxqaXZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5MTU3MzAsImV4cCI6MjA4MTQ5MTczMH0.k_MGB9dXtkkMA2-V1SCYunk3palbqhmJtrQXxAjoiiU';

export const supabase = createClient(supabaseUrl, supabaseKey);