"use client"
import { PermissionGuard } from '@/components/permission-guard'
import { Separator } from '@/components/ui/separator'
import React, { useEffect, useState } from 'react'

import { DataTable } from '@/components/ui/data-table'
import { Program } from '@/types'
import { columns } from './columns'
import LoadingComponent from '@/components/ui/loading'
import { toast } from 'sonner'
import { AnyARecord } from 'dns'

const Page = () => {
  const [programs, setPrograms] = useState<Program[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await fetch('/api/programs')
        const data = await response.json()
        setPrograms(Array.isArray(data?.data) ? (data.data as Program[]) : [])
      } catch (error) {
        console.error('Error fetching programs:', error)
        toast.error('Failed to load programs')
      } finally {
        setLoading(false)
      }
    }
    fetchPrograms()
  }, [])

  const handleBulkDelete = async (selectedRows: Program[]) => {
    if (selectedRows.length === 0) return

    // Confirm before deleting
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedRows.length} program(s)? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      const ids = selectedRows.map((row) => row._id)

      const response = await fetch('/api/programs/bulk', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids })
      })

      const data = await response.json()

      if (data.success) {
        setPrograms(programs.filter((program) => !ids.includes(program._id)))
        toast.success(`Successfully deleted ${ids.length} program(s)`)
        window.location.reload()
      } else {
        toast.error(data.message || 'Failed to delete programs')
      }
    } catch (error) {
      console.error('Error deleting programs:', error)
      toast.error('An error occurred while deleting programs')
    }
  }

  return (
    <PermissionGuard requiredPermissions={['programs.read']}>
      <div>
        <div>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Programs</h1>
            <p className="text-neutral-600">View and manage academic programs</p>
          </div>
        </div>
        <Separator />
        <div className="mt-8">
          {loading ? (
            <LoadingComponent size='10' />
          ) : (
            <DataTable<any,any>
              columns={columns}
              data={programs}
              searchableColumns={['programName']}
              selectKeysAndValues={{
                semester: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
                section: ['A', 'B', 'C', 'D', 'E', 'F'],
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: handleBulkDelete
                }
              ]}
            />
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default Page