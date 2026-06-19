import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('income')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const { amount, source, notes } = await request.json()

  const { data, error } = await supabase
    .from('income')
    .insert({ amount: Number(amount), source, notes: notes || null })
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
