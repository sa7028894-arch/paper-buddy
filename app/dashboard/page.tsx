import { createClient } from '@/utils/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('resolved', false)
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#121212]">Dashboard</h1>
      
      <div className="space-y-2">
        {notifications && notifications.length > 0 ? (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded border-l-4 p-4 bg-[#eae3d5] text-[#121212] ${
                n.severity === 'critical'
                  ? 'border-red-600'
                  : n.severity === 'warning'
                  ? 'border-yellow-600'
                  : 'border-[#121212]'
              }`}
            >
              {n.message}
            </div>
          ))
        ) : (
          <p className="text-[#595349]">No alerts right now — everything looks good.</p>
        )}
      </div>
    </div>
  )
}