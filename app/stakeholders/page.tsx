import { StakeholderView } from "@/components/dashboard/stakeholder-view"

export default function StakeholdersPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-emerald-800">Stakeholder Views</h1>
          <p className="text-emerald-600 mt-2">Customized dashboards for different user roles</p>
        </div>
        <StakeholderView />
      </div>
    </div>
  )
}
