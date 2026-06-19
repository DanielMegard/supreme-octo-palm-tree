import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const { amount, category, notes } = await request.json()

  const { data, error } = await supabase
    .from('expenses')
    .insert({ amount: Number(amount), category, notes: notes || null })
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
