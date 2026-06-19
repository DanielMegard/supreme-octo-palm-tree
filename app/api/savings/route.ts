import { supabase } from '@/lib/supabase'

export async function GET() {
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .order('name')

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const { name, target_amount, current_amount } = await request.json()

  const { data, error } = await supabase
    .from('savings_goals')
    .insert({
      name,
      target_amount: Number(target_amount),
      current_amount: Number(current_amount || 0),
    })
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}

export async function PATCH(request: Request) {
  const { id, current_amount } = await request.json()

  const { data, error } = await supabase
    .from('savings_goals')
    .update({ current_amount: Number(current_amount) })
    .eq('id', id)
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
